import { Easing, interpolate } from 'remotion';
import { sceneUtterances } from '../config/sceneCues';
import { VIDEO_FPS, type SceneId } from '../config/timings';
import type { CharacterBodyMotion } from './CharacterRig';

export interface HostGesture {
  /** Frame of the spoken beat. The gesture starts just ahead of it. */
  at: number;
  kind: 'explain' | 'point' | 'wave' | 'nod';
}

const gestures = {
  explain: { frames: [12, 4, 21], x: 9, y: -14, rotation: 30, lean: 1.1, nod: 1.8 },
  point: { frames: [10, 6, 22], x: 17, y: -12, rotation: -12, lean: 1.4, nod: 2.4 },
  wave: { frames: [10, 23, 39], x: 8, y: -27, rotation: 4, lean: -0.7, nod: 1.2 },
  nod: { frames: [6, 3, 17], x: 0, y: 0, rotation: 0, lean: 0.55, nod: 5.8 },
} as const;

const clamped = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const smooth = { ...clamped, easing: Easing.inOut(Easing.cubic) };

function sampleGesture(frame: number, cues: readonly HostGesture[], frameRatio: number) {
  let active: { kind: HostGesture['kind']; amount: number; age: number } | undefined;
  for (const { at, kind } of cues) {
    const [lead, hold, settle] = gestures[kind].frames;
    const age = (frame - at) / frameRatio;
    if (age <= -lead || age >= settle) continue;
    const amount = interpolate(age, [-lead, 0, hold, settle], [0, 1, 1, 0], smooth);
    if (!active || amount > active.amount) active = { kind, amount, age };
  }
  return active;
}

function utteranceAt(scene: SceneId, frame: number) {
  return sceneUtterances(scene).find(({ startFrame, endFrame }) => frame >= startFrame && frame < endFrame);
}

export function sampleHostMouth(scene: SceneId, frame: number, fps: number) {
  const rest = { openness: 0, width: 1, origin: '296px 347px' };
  const utterance = utteranceAt(scene, frame);
  if (!utterance) return rest;

  // The cue index also supplies an approximate onset for unaligned words.
  // Find the nearest onsets in time since those estimates can overlap aligned entries.
  let start = -Infinity;
  let end = utterance.endFrame;
  let word = '';
  for (const token of utterance.tokens) {
    if (token.frame >= utterance.startFrame && token.frame <= frame && token.frame >= start) {
      start = token.frame;
      word = token.word;
    } else if (token.frame > frame) {
      end = Math.min(end, token.frame);
    }
  }
  if (!word) return rest;

  const spelling = word.normalize('NFD').replace(/\p{M}/gu, '').replace(/^(qu|gi)(?=[aeiouy])/, '');
  const vowel = spelling.match(/[aeiouy]/)?.[0];
  const rounded = vowel === 'o' || vowel === 'u';
  const height = vowel === 'a' || vowel === 'e' ? 1.28 : rounded ? 1 : 0.83;
  const span = Math.min(end - start, Math.round(fps * 0.37));
  const syllable = interpolate((frame - start + 0.5) / span, [0, 0.27, 0.62, 1],
    [0.12, 1, 0.76, 0], clamped);

  return { ...rest, openness: syllable * height, width: rounded ? 0.78 : 1.05 };
}

export function sampleHostBody(scene: SceneId, frame: number, fps: number, cues: readonly HostGesture[]): CharacterBodyMotion {
  const phrase = utteranceAt(scene, frame);
  const frameRatio = fps / VIDEO_FPS;
  const phraseAge = phrase ? (frame - phrase.startFrame) / frameRatio : 0;
  const phraseEnd = phrase ? (phrase.endFrame - frame) / frameRatio : 0;
  const attack = interpolate(phraseAge, [0, 8, 32], [0, 1, 0], smooth);
  const delivery = Math.min(1, phraseAge / 9, phraseEnd / 9);
  const active = sampleGesture(frame - 2 * frameRatio, cues, frameRatio);
  const weight = active?.amount ?? 0;
  const gesture = active ? gestures[active.kind] : undefined;

  return {
    lift: 2.4 * attack + 1.6 * weight,
    lean: Math.sin(phraseAge * 0.059) * delivery * 0.46 + 0.66 * attack + (gesture?.lean ?? 0) * weight,
    stretch: 0.009 * attack + 0.005 * weight,
    nod: (gesture?.nod ?? 0) * weight + 1.3 * attack,
  };
}

export function sampleHostHand(frame: number, fps: number, cues: readonly HostGesture[]) {
  const active = sampleGesture(frame, cues, fps / VIDEO_FPS);
  if (!active || active.kind === 'nod') return undefined;

  const { kind, amount, age } = active;
  const target = gestures[kind];
  const wave = kind === 'wave' ? Math.sin(age * 0.57) * amount : 0;
  const low = 76;

  return {
    pose: kind === 'point' ? 'point' as const : 'palm' as const,
    motion: {
      x: -9 + (target.x + 9) * amount + wave * 4,
      y: low + (target.y - low) * amount,
      rotation: 15 + (target.rotation - 15) * amount + wave * 16,
      opacity: interpolate(amount, [0.24, 0.57], [0, 1], clamped),
    },
  };
}
