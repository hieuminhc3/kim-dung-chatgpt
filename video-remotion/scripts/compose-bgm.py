#!/usr/bin/env python3
"""Dựng nhạc nền stereo từ giai điệu gốc với mô phỏng guzheng và erhu."""

from dataclasses import dataclass
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np


RATE = 48_000
OUT = Path(__file__).resolve().parents[1] / "public/audio/bgm"


@dataclass(frozen=True)
class Theme:
    bpm: int
    root: int
    erhu_gain: float
    guzheng_gain: float
    gong_gain: float
    # (Nhịp bắt đầu, cao độ tương đối, độ dài tính theo nhịp)
    melody: tuple[tuple[float, int, float], ...]
    phrases: int = 4


THEMES = {
    "cold_open": Theme(84, 50, 0.88, 1, 0.16, (
        (0, 0, 1.6), (2, 7, 1.5), (4, 5, 2.7), (7.5, 10, .5), (8, 12, 2.4),
        (11, 7, 1), (12, 5, 1.7), (14, 3, .9), (15, 0, .9),
    )),
    "host_lofi": Theme(80, 57, 0.46, 0.82, 0, (
        (0, 7, 1.3), (1.5, 9, .45), (2, 12, 1.7), (4, 9, 1.2), (6, 7, 1.6),
        (8, 4, 1.4), (10, 2, .95), (11, 4, .7), (12, 7, 1.6), (14.5, 2, 1.3),
    )),
    "xuan_thu": Theme(88, 62, 0.56, 1.02, 0, (
        (0, 0, .7), (1, 2, .7), (2, 7, 1.25), (3.5, 9, .5), (4, 12, 2.3),
        (7, 9, .7), (8, 7, 1.75), (10, 4, .75), (11, 7, .6), (12, 9, 1.4),
        (14, 4, .5), (14.5, 2, .5), (15, 0, 1),
    )),
    "bac_tong_epic": Theme(81, 50, 1, 0.76, 0.19, (
        (0, 0, 2.8), (3, 5, .75), (4, 7, 2.65), (7, 10, .55), (8, 12, 2.8),
        (11, 10, .75), (12, 7, 1.8), (14, 5, .6), (15, 0, 1),
    )),
    "bi_thuong": Theme(67, 55, 1, 0.65, 0, (
        (0, 10, 2.8), (3, 7, 1.55), (5, 5, 1.85), (7, 3, .8), (8, 5, 1.35),
        (10, 7, 1.75), (12, 10, 1.6), (14, 7, .85), (15, 3, 1),
    )),
    "xa_dieu": Theme(92, 55, 0.9, 0.94, 0.15, (
        (0, 0, 1.3), (1.5, 4, .5), (2, 7, 1.8), (4, 12, 1.45), (6, 9, .85),
        (7, 7, .9), (8, 9, 2.2), (11, 7, .7), (12, 12, 1.5), (14, 16, .6),
        (15, 12, 1),
    )),
    "tieu_ngao": Theme(79, 60, 0.7, 1.04, 0, (
        (0, 7, 1.4), (2, 12, .95), (3, 14, .6), (4, 9, 2.7), (7, 7, .85),
        (8, 4, 1.45), (10, 2, .7), (11, 4, .7), (12, 7, 1.4), (14, 12, .9),
        (15, 9, .9),
    )),
    "bi_an_u_toi": Theme(72, 48, 0.81, 0.75, 0.07, (
        (0, 0, 2.25), (3, 3, .75), (4, 10, 2.55), (7, 5, .7), (8, 3, 1.6),
        (10, -2, 1.65), (12, 0, 1.35), (14, 5, .8), (15, 3, .9),
    )),
    "thanh_tri_va_ket": Theme(91, 55, 0.9, 0.87, 0.17, (
        (0, 2, .7), (1, 4, .7), (2, 7, 1.5), (4, 9, 1.25), (6, 7, 1.75),
        (8, 14, 1.45), (10, 12, 1.4), (12, 9, .8), (13, 12, .55), (14, 16, 1.95),
    )),
    "tuyet_son": Theme(70, 50, 1.05, 0.68, 0, (
        (0, 7, 2.7), (3, 10, .8), (4, 12, 3.65), (8, 10, 1.5), (10, 7, 1.65),
        (12, 5, 1.9), (14.5, 3, 1.3),
    )),
    "chu_hiep": Theme(55, 57, 0.85, 0.86, 0, (
        (0, 7, 1.65), (2, 9, .7), (3, 12, 2.1), (5.5, 9, .5), (6, 7, 1.75),
        (8, 4, 1.85), (10, 2, .85), (11, 4, .85), (12, 7, 1.35), (14, 0, 1.9),
    ), phrases=1),
}


def note_hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def guzheng(note, duration, rng, bend):
    time = np.arange(round(duration * RATE)) / RATE
    bend_shape = np.clip((time - 0.16) / 0.17, 0, 1)
    bend_shape *= np.exp(-np.maximum(time - 0.33, 0) / 0.43)
    hz = note_hz(note) * np.exp2(bend * bend_shape / 12)
    phase = np.cumsum(hz) * (2 * np.pi / RATE)
    strike = rng.uniform(0.16, 0.26)
    tone = np.zeros_like(time)
    for harmonic in range(1, 15):
        ratio = harmonic * np.sqrt(1 + 0.00016 * harmonic ** 2)
        gain = np.sin(np.pi * harmonic * strike) / harmonic ** 0.91
        partial = np.sin(ratio * phase + 0.08 * harmonic)
        tone += gain * partial * np.exp(-time * (1.9 + harmonic ** 0.87))
    nail = np.diff(rng.normal(size=len(time) + 1)) * np.exp(-time / 0.005) * 0.022
    bridge = 0.075 * np.sin(2 * np.pi * 688 * time) * np.exp(-time * 29)
    release = np.clip((duration - time) / 0.075, 0, 1)
    return (tone + nail + bridge) * np.minimum(time / 0.003, 1) * release


def erhu(note, duration, rng, slide):
    time = np.arange(round(duration * RATE)) / RATE
    position = time / duration
    hz = note_hz(note)
    drift = np.sin(2 * np.pi * 1.1 * time + rng.uniform(0, 2 * np.pi))
    vibrato = (0.15 + 0.025 * drift) * np.minimum(time / 0.31, 1)
    vibrato *= np.sin(2 * np.pi * rng.uniform(4.9, 5.9) * time)
    glide = slide * np.exp(-time / min(0.085, duration * 0.3))
    phase = np.cumsum(hz * np.exp2((glide + vibrato + 0.025 * drift) / 12)) * (2 * np.pi / RATE)
    tone = np.zeros_like(time)
    for harmonic in range(1, min(21, int(7600 / hz))):
        partial_hz = hz * harmonic
        body = 0.36 + 0.75 * np.exp(-((partial_hz - 970) / 510) ** 2)
        body += 0.34 * np.exp(-((partial_hz - 1950) / 640) ** 2)
        tone += body * np.sin(harmonic * phase + 0.17 * harmonic) / harmonic ** 1.17
    bow = np.diff(rng.normal(size=len(time) + 1)) * (0.014 + 0.018 * np.exp(-time / 0.075))
    attack = np.clip(time / min(duration * 0.29, 0.13), 0, 1)
    release = np.clip((duration - time) / min(duration * 0.38, 0.20), 0, 1)
    envelope = attack ** 1.3 * release ** 1.5 * (0.8 + 0.2 * np.sin(np.pi * position))
    return (tone + bow) * envelope * (0.97 + 0.03 * drift)


def gong(duration):
    time = np.arange(round(duration * RATE)) / RATE
    tone = sum(np.sin(2 * np.pi * frequency * time) * np.exp(-time * decay) * gain
               for frequency, decay, gain in [(76, 2.7, .51), (163, 3.9, .26), (255, 5.1, .11)])
    return tone * np.minimum(time / 0.025, 1) * np.clip((duration - time) / 0.08, 0, 1)


def compose(theme, index):
    beat = 60 / theme.bpm
    rng = np.random.default_rng(4523 + index)
    samples = np.zeros((round(theme.phrases * 16 * beat * RATE), 2), dtype=np.float32)
    looping = theme.phrases > 1

    def place(at, voice, gain, pan):
        origin = round(at * beat * RATE)
        for delay, level, position in [(0, 1, pan), (.041, .13, -pan),
                                       (.103, .085, pan * .4), (.173, .045, -pan * .6)]:
            offset = origin + round(delay * RATE)
            if looping:
                offset %= len(samples)
            elif offset >= len(samples):
                continue
            else:
                offset = max(0, offset)
            size = min(len(voice), len(samples) - offset)
            stereo = voice[:, None] * gain * level * np.sqrt([(1 - position) / 2, (1 + position) / 2])
            samples[offset:offset + size] += stereo[:size]
            if looping:
                samples[:len(voice) - size] += stereo[size:]

    def pluck(at, note, velocity, bend=0):
        voice = guzheng(note, 1.65 if note >= 55 else 2.25, rng, bend)
        place(at, voice, velocity * theme.guzheng_gain * rng.uniform(.9, 1.1), -.34)

    relative = 3 if any(pitch % 12 == 3 for _, pitch, _ in theme.melody) else 9
    bass_line = [0, 7, 0, 5, 0, 7, relative, 0, 0, 5, 7, 0, relative, 5, 7, 0]
    for bar, bass in enumerate(bass_line[:theme.phrases * 4]):
        at = bar * 4
        root = theme.root + bass
        pluck(at, root - 12, .20, .13)
        pluck(at + 1.5, root, .095)
        pluck(at + 2.75, root + 7, .073, .38)
        if bar % 4 in (1, 3):
            pluck(at + 3.25, root + 12, .065)
        if theme.gong_gain and bar % 4 == 0:
            place(at, gong(2.2), theme.gong_gain, .04)

    for phrase in range(theme.phrases):
        for note_index, (at, pitch, length) in enumerate(theme.melody):
            note = theme.root + 12 + pitch
            if phrase == 2 and note_index % 3 == 1:
                note -= 12
            start = phrase * 16 + at + rng.uniform(-.018, .018)
            if phrase != 1 or note_index % 2 == 0:
                pluck(start, note, .23 if phrase == 3 else .32, .42 if note_index % 3 == 0 else .08)
            if phrase == 0 and note_index % 3 == 1:
                continue
            # Long bows answer the plucked theme. Shorter bow strokes add variation in the reprise.
            duration = (length + (.13 if phrase == 1 else 0)) * beat
            slide = (-.72, -.18, .38)[note_index % 3]
            voiced = erhu(note, duration, rng, slide)
            place(start + .055, voiced, theme.erhu_gain * rng.uniform(.24, .32), .28)
            if phrase == 3 and length > 1.4 and note_index % 2 == 0:
                pluck(start + .67, note + 12, .096, .15)

    if not looping:
        samples[-2400:] *= np.linspace(1, 0, 2400)[:, None]
    return samples / max(1, np.max(np.abs(samples)))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUT) as temporary_dir:
        staging = Path(temporary_dir)
        raw = staging / "bgm.wav"
        tracks = []
        for index, (name, theme) in enumerate(THEMES.items()):
            samples = compose(theme, index)
            with wave.open(str(raw), "wb") as wav:
                wav.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
                wav.writeframes((samples * 32767).astype("<i2").tobytes())
            track = staging / f"bgm_{name}.mp3"
            subprocess.run([
                "ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af",
                "highpass=f=55,lowpass=f=7800,equalizer=f=2350:t=o:w=1.6:g=-2,"
                "loudnorm=I=-23.5:TP=-3:LRA=10", "-ar", str(RATE),
                "-codec:a", "libmp3lame", "-b:a", "192k", str(track),
            ], check=True)
            tracks.append(track)
        for track in tracks:
            track.replace(OUT / track.name)
            print(track.name)


if __name__ == "__main__":
    main()
