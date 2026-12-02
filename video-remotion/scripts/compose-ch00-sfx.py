"""Generate the ambient beds and foley used by the Ch00 Studio composition."""
from pathlib import Path
import wave

import numpy as np

RATE = 48000
OUT = Path(__file__).resolve().parents[1] / "public" / "audio" / "sfx"
RNG = np.random.default_rng(4731780)


def noise(seconds, low, high):
    """Create a periodic noise bed with soft band edges for seamless looping."""
    count = round(seconds * RATE)
    frequencies = np.fft.rfftfreq(count, 1 / RATE)
    base = np.fft.rfft(RNG.standard_normal(count))
    band = (1 - np.exp(-(frequencies / low) ** 2)) * np.exp(-(frequencies / high) ** 2)
    samples = np.fft.irfft(base * band, n=count)
    return samples / np.std(samples)


def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def save(name, samples, peak_db):
    OUT.mkdir(parents=True, exist_ok=True)
    samples = np.clip(samples / np.max(np.abs(samples)) * (10 ** (peak_db / 20)), -1, 1)
    with wave.open(str(OUT / f"sfx_ch00_{name}.wav"), "wb") as output:
        output.setparams((1, 2, RATE, len(samples), "NONE", "not compressed"))
        output.writeframes((samples * 32767).astype("<i2").tobytes())


t = time(8)
water = noise(8, 180, 1800) * (0.8 + 0.14 * np.sin(t * 2 * np.pi * 0.25))
leaves = noise(8, 610, 4200) * (0.22 + 0.2 * np.sin(t * 2 * np.pi * 0.375 + 0.8))
save("pond", water * 0.66 + leaves, -13)

t = time(9)
gust = 0.58 + 0.32 * np.sin(t * 2 * np.pi * 2 / 9 - 1) + 0.10 * np.sin(t * 2 * np.pi * 7 / 9)
save("summit", gust * (noise(9, 82, 570) + 0.21 * noise(9, 560, 2000)), -12)

for index, tone in enumerate((467, 602, 741), start=1):
    t = time(0.47)
    scrape = noise(0.47, 720, 5200) * (np.exp(-t * 75) + 0.31 * np.exp(-np.abs(t - 0.093) * 92))
    metal = (np.sin(2 * np.pi * tone * t) + 0.43 * np.sin(2 * np.pi * tone * 2.81 * t)) * np.exp(-t * 27)
    save(f"stone_{index}", (scrape * 0.55 + metal) * np.minimum(t * 1200, 1), -5)

t = time(0.78)
flutter = np.sin(t * 2 * np.pi * (8 + 10 * t)) ** 2
edge = np.minimum(t * 36, 1) * np.minimum((0.78 - t) * 9, 1)
save("parchment", noise(0.78, 400, 3600) * (0.45 + flutter * 0.55) * edge, -9)

t = time(1.4)
rise = (t / 1.4) ** 1.6 * np.minimum((1.4 - t) * 36, 1)
hum = np.sin(2 * np.pi * (64 * t + 22 * t ** 2))
overtones = np.sin(2 * np.pi * (128 * t + 44 * t ** 2 + 0.12))
save("palm_charge", (hum + 0.24 * overtones + 0.21 * noise(1.4, 170, 970)) * rise, -8)
