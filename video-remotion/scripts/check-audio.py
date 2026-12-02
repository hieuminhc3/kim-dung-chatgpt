#!/usr/bin/env python3
"""Kiểm tra chuẩn WAV, âm lượng và các khoảng nghỉ của lời bình."""

from concurrent.futures import ThreadPoolExecutor
import json
import math
import re
import subprocess
import wave
from pathlib import Path

import numpy as np


PROJECT = Path(__file__).resolve().parent.parent
VOICEOVER = PROJECT / "public/audio/voiceover"


def ffmpeg_filter(path, filter_):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", filter_, "-f", "null", "-"],
                          check=True, capture_output=True, text=True).stderr


def loudness(path):
    log = ffmpeg_filter(path, "ebur128=framelog=verbose:peak=true")
    integrated = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])
    peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", log)[-1])
    return integrated, peak


def probe_audio_stream(path):
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "a:0",
         "-show_entries", "stream=sample_rate,channels", "-of", "json", str(path)],
        capture_output=True, text=True, check=True,
    )
    stream = json.loads(res.stdout)["streams"][0]
    return int(stream["sample_rate"]), int(stream["channels"])


def check_scene(scene, events, sample_rate, fps):
    name = scene["sceneId"]
    path = VOICEOVER / f"{name}.wav"
    with wave.open(str(path), "rb") as file:
        rate, size = file.getframerate(), file.getnframes()
        if (rate, file.getnchannels(), file.getsampwidth()) != (sample_rate, 1, 2):
            raise ValueError(f"{name}: WAV yêu cầu {sample_rate} Hz mono PCM 16-bit.")
        wav = np.frombuffer(file.readframes(size), dtype="<i2").astype(np.float32) / 32768
    if abs(scene["durationMs"] - size * 1000 / rate) > 0.01 or scene["durationFrames"] != math.ceil(size * fps / rate):
        raise ValueError(f"{name}: thời lượng WAV không khớp manifest.")

    utterances = scene["utterances"]
    starts = [utt["startMs"] / 1000 for utt in utterances] + [size / rate]
    stops = [0] + [utt["endMs"] / 1000 for utt in utterances]
    if events is not None:
        expected_gaps = []
        pending_pause = 0
        previous_was_speech = False
        for event in events:
            if event["type"] == "pause":
                pending_pause += event["seconds"]
                previous_was_speech = False
            else:
                expected_gaps.append(pending_pause or (0.35 if previous_was_speech else 0))
                previous_was_speech = True
                pending_pause = 0
        expected_gaps.append(pending_pause)
        if len(expected_gaps) != len(starts) or any(abs(start - stop - expected) > 0.00001
                for start, stop, expected in zip(starts, stops, expected_gaps)):
            raise ValueError(f"{name}: sai mốc khoảng nghỉ.")
    else:
        if any(start < stop - 0.001 for start, stop in zip(starts, stops)):
            raise ValueError(f"{name}: mốc câu thoại chồng lấn trong manifest.")
    for start, end in zip(stops, starts):
        if end - start < 0.25:
            continue
        center = wav[round((start + 0.10) * rate):round((end - 0.04) * rate)]
        if len(center) and np.max(np.abs(center)) > 0.0032:
            raise ValueError(f"{name}: có âm thanh trong vùng ngắt tại {start:.3f}s.")
    integrated, peak = loudness(path)
    return {"scene": name, "samples": size, "durationFrames": scene["durationFrames"],
            "lufs": integrated, "truePeakDbfs": peak, "status": "OK" if -17 <= integrated <= -15 and peak <= -1.4 else "REVIEW"}


def check_bgm(path):
    integrated, peak = loudness(path)
    sr, ch = probe_audio_stream(path)
    status = "OK" if -24.0 <= integrated <= -23.0 and peak <= -3.0 and sr == 48000 and ch == 2 else "REVIEW"
    return {"file": path.name, "sampleRate": sr, "channels": ch,
            "lufs": integrated, "truePeakDbfs": peak, "status": status}


def check_sfx(path):
    with wave.open(str(path), "rb") as file:
        sr, ch = file.getframerate(), file.getnchannels()
    peak = float(re.findall(r"max_volume:\s+(-?[\d.]+) dB", ffmpeg_filter(path, "volumedetect"))[-1])
    warnings = []
    if sr != 48000:
        warnings.append(f"sr={sr}")
    if ch != 1:
        warnings.append(f"ch={ch}")
    if peak > -13.0:
        warnings.append(f"hotPeak={peak:.2f}dBFS")
    return {"file": path.name, "sampleRate": sr, "channels": ch, "peakDbfs": peak, "warnings": warnings}


def main():
    manifest = json.loads((VOICEOVER / "manifest.json").read_text(encoding="utf-8"))
    script_path = PROJECT / "cache_tts/voiceover-script.json"
    script = json.loads(script_path.read_text(encoding="utf-8")) if script_path.exists() else None
    with ThreadPoolExecutor(max_workers=4) as pool:
        scenes = list(pool.map(
            lambda scene: check_scene(scene, script[scene["sceneId"]] if script else None, manifest["sampleRate"], manifest["fps"]),
            (scene for scene in manifest["scenes"] if scene["isGenerated"]),
        ))
        tracks = list(pool.map(check_bgm, sorted((PROJECT / "public/audio/bgm").glob("*.mp3"))))
        sfx = list(pool.map(check_sfx, sorted((PROJECT / "public/audio/sfx").glob("*.wav"))))
    report = {
        "pauseSource": "voiceover-script" if script is not None else "manifest",
        "voiceover": scenes,
        "bgm": tracks,
        "sfx": sfx,
    }
    out = PROJECT / "out/audio-qc.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    flagged_vo = [item["scene"] for item in scenes if item["status"] != "OK"]
    flagged_bgm = [item["file"] for item in tracks if item["status"] != "OK"]
    sfx_warn_count = sum(1 for item in sfx if item["warnings"])
    print(f"Đã đo {len(scenes)} WAV, {len(tracks)} BGM, {len(sfx)} SFX (nguồn pause={report['pauseSource']}). "
          f"VO cần xem lại: {', '.join(flagged_vo) or '0'} | BGM cần xem lại: {', '.join(flagged_bgm) or '0'} | "
          f"SFX cảnh báo chuẩn hóa/kênh: {sfx_warn_count}")
    return 1 if (flagged_vo or flagged_bgm) else 0


if __name__ == "__main__":
    raise SystemExit(main())
