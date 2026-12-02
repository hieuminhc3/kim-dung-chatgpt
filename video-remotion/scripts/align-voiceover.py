#!/usr/bin/env python3
"""Đối chiếu lời bình trên WAV và lấy mốc từ phát âm với Faster Whisper (chạy cục bộ)."""

import argparse
import difflib
import json
import re
import subprocess
import unicodedata
from pathlib import Path

from faster_whisper import WhisperModel
import numpy as np


PROJECT = Path(__file__).resolve().parent.parent
VOICEOVER = PROJECT / "public/audio/voiceover"
TIMINGS = PROJECT / "src/config/word-timings.json"
REPORT = PROJECT / "out/voiceover-transcription.json"
PROMPT = ("Từ vựng kiếm hiệp: A Thanh, Tây Tử phủ tâm, Tiêu Phong, Kiều Phong, Lục Mạch Thần Kiếm, "
          "Hàng Long Thập Bát Chưởng, Bát Hoang Lục Hợp Duy Ngã Độc Tôn Công, Tĩnh Khang chi sỉ, "
          "Vũ Mục Di Thư, Thảng Thi Kiếm Pháp, Hồng Y Đại Pháo, Huyền Thiết Trọng Kiếm, Tuyết Sơn Phi Hồ.")


def words(text):
    return re.findall(r"[^\W\d_]+|\d+(?:[.,/]\d+)*", unicodedata.normalize("NFC", text).lower())


def compare_words(word):
    return "".join(char for char in unicodedata.normalize("NFD", word.replace("đ", "d"))
                   if not unicodedata.combining(char))


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(path)


def transcribe_scene(model, samples, utterances):
    # Giữ từng lượt giải mã ngắn và cắt ở ranh giới câu để tránh mất phần cuối cảnh dài.
    boundaries = [0]
    for previous, current in zip(utterances, utterances[1:]):
        start = round(current["startMs"] * 16)
        if start - boundaries[-1] >= 19 * 16000:
            middle = round((previous["endMs"] + current["startMs"]) * 8)
            boundaries.append(middle)
    boundaries.append(len(samples))
    detected = []
    transcript = []
    for start, end in zip(boundaries, boundaries[1:]):
        segments, _ = model.transcribe(samples[start:end], language="vi", beam_size=1, temperature=0.0,
                                       word_timestamps=True, condition_on_previous_text=False, initial_prompt=PROMPT)
        offset = start / 16000
        for segment in segments:
            transcript.append(segment.text.strip())
            for word in segment.words or []:
                detected.extend((token, offset + float(word.start), offset + float(word.end)) for token in words(word.word))
    return detected, " ".join(transcript)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", default="small")
    parser.add_argument("--threads", type=int, default=6)
    parser.add_argument("--scenes", nargs="+")
    parser.add_argument("--skip-existing", action="store_true")
    args = parser.parse_args()
    manifest = json.loads((VOICEOVER / "manifest.json").read_text(encoding="utf-8"))
    scenes = [item for item in manifest["scenes"] if item["isGenerated"]]
    if args.scenes:
        unknown = set(args.scenes) - {scene["sceneId"] for scene in scenes}
        if unknown:
            parser.error(f"Chưa có WAV: {', '.join(sorted(unknown))}")
        scenes = [scene for scene in scenes if scene["sceneId"] in args.scenes]

    model = WhisperModel(args.model, device="cpu", compute_type="int8", cpu_threads=args.threads, local_files_only=True)
    timings = json.loads(TIMINGS.read_text(encoding="utf-8")) if TIMINGS.exists() else {}
    report = json.loads(REPORT.read_text(encoding="utf-8")) if REPORT.exists() else {}
    fps = manifest["fps"]
    for scene in scenes:
        scene_id = scene["sceneId"]
        old = timings.get(scene_id, [])
        keys = ("text", "startFrame", "endFrame")
        if args.skip_existing and scene_id in report and len(old) == len(scene["utterances"]) and all(
            all(previous[key] == current[key] for key in keys)
            for previous, current in zip(old, scene["utterances"])
        ):
            continue
        pcm = subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", str(VOICEOVER / f"{scene_id}.wav"),
                                       "-ar", "16000", "-ac", "1", "-f", "f32le", "-"])
        samples = np.frombuffer(pcm, dtype="<f4")
        detected, transcript = transcribe_scene(model, samples, scene["utterances"])
        utterance_timings = []
        checked_words = matched_words = 0
        for utterance in scene["utterances"]:
            expected = words(utterance["text"])
            start, end = utterance["startMs"] / 1000, utterance["endMs"] / 1000
            heard = [word for word in detected if start - 0.08 <= (word[1] + word[2]) / 2 <= end + 0.08]
            alignment = difflib.SequenceMatcher(None, list(map(compare_words, expected)),
                                                [compare_words(word[0]) for word in heard], autojunk=False)
            frames = [None] * len(expected)
            for block in alignment.get_matching_blocks():
                for index in range(block.size):
                    time = max(start, min(end, heard[block.b + index][1]))
                    frames[block.a + index] = min(utterance["endFrame"] - 1, round(time * fps))
                matched_words += block.size
            checked_words += len(expected)
            utterance_timings.append({"text": utterance["text"], "startFrame": utterance["startFrame"],
                                      "endFrame": utterance["endFrame"], "frames": frames})

        timings[scene_id] = utterance_timings
        ratio = round(matched_words / max(1, checked_words), 3)
        report[scene_id] = {"matchRate": ratio, "recognizedText": transcript}
        write_json(TIMINGS, timings)
        write_json(REPORT, report)
        print(f"{scene_id}: {matched_words}/{checked_words} từ khớp ({ratio:.1%})", flush=True)


if __name__ == "__main__":
    main()
