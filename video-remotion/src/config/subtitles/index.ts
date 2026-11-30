// Tự động sinh bởi scripts/generate-tts.py
import type { ChapterId } from '../timings';
import { CH00_SUBTITLES, type SubtitleCue } from './ch00';
import { CH01_SUBTITLES } from './ch01';
import { CH02_SUBTITLES } from './ch02';
import { CH03_SUBTITLES } from './ch03';
import { CH04_SUBTITLES } from './ch04';
import { CH05_SUBTITLES } from './ch05';
import { CH06_SUBTITLES } from './ch06';
import { CH07_SUBTITLES } from './ch07';
import { CH08_SUBTITLES } from './ch08';

export type { SubtitleCue };
export { CH00_SUBTITLES, CH01_SUBTITLES, CH02_SUBTITLES, CH03_SUBTITLES, CH04_SUBTITLES, CH05_SUBTITLES, CH06_SUBTITLES, CH07_SUBTITLES, CH08_SUBTITLES };

export const CHAPTER_SUBTITLES: Record<ChapterId, SubtitleCue[]> = {
  ch00: CH00_SUBTITLES,
  ch01: CH01_SUBTITLES,
  ch02: CH02_SUBTITLES,
  ch03: CH03_SUBTITLES,
  ch04: CH04_SUBTITLES,
  ch05: CH05_SUBTITLES,
  ch06: CH06_SUBTITLES,
  ch07: CH07_SUBTITLES,
  ch08: CH08_SUBTITLES,
};
