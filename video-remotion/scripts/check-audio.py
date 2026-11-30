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
    utterances = scene["utterances"]
    starts = [utt["startMs"] / 1000 for utt in utterances] + [size / rate]
    stops = [0] + [utt["endMs"] / 1000 for utt in utterances]
    if len(expected_gaps) != len(starts) or any(abs(start - stop - expected) > 0.00001
            for start, stop, expected in zip(starts, stops, expected_gaps)):
        raise ValueError(f"{name}: sai mốc khoảng nghỉ.")
    for start, end in zip(stops, starts):
        if end - start < 0.25:
            continue
        center = wav[round((start + 0.10) * rate):round((end - 0.04) * rate)]
        if len(center) and np.max(np.abs(center)) > 0.0032:
            raise ValueError(f"{name}: có âm thanh trong vùng ngắt tại {start:.3f}s.")
    integrated, peak = loudness(path)
    return {"scene": name, "samples": size, "durationFrames": scene["durationFrames"],
            "lufs": integrated, "truePeakDbfs": peak, "status": "OK" if -17 <= integrated <= -15 and peak <= -1.4 else "REVIEW"}


def main():
    manifest = json.loads((VOICEOVER / "manifest.json").read_text(encoding="utf-8"))
    script = json.loads((PROJECT / "cache_tts/voiceover-script.json").read_text(encoding="utf-8"))
    with ThreadPoolExecutor(max_workers=4) as pool:
        scenes = list(pool.map(lambda scene: check_scene(scene, script[scene["sceneId"]], manifest["sampleRate"], manifest["fps"]),
                               (scene for scene in manifest["scenes"] if scene["isGenerated"])))
        tracks = list(pool.map(lambda path: {"file": path.name, "lufs": loudness(path)[0]},
                               sorted((PROJECT / "public/audio/bgm").glob("*.mp3"))))
        sfx = list(pool.map(lambda path: {"file": path.name,
                             "peakDbfs": float(re.findall(r"max_volume:\s+(-?[\d.]+) dB", ffmpeg_filter(path, "volumedetect"))[-1])},
                            sorted((PROJECT / "public/audio/sfx").glob("*.wav"))))
    report = {"voiceover": scenes, "bgm": tracks, "sfx": sfx}
    out = PROJECT / "out/audio-qc.json"
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    flagged = [item["scene"] for item in scenes if item["status"] != "OK"]
    print(f"Đã đo {len(scenes)} WAV, {len(tracks)} BGM, {len(sfx)} SFX. Cảnh cần xem lại: {', '.join(flagged) or '0'}")
    return 1 if flagged else 0


if __name__ == "__main__":
    raise SystemExit(main())
