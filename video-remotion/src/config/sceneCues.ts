import manifest from '../../public/audio/voiceover/manifest.json';
import type { SceneId } from './timings';
import wordTimingsJson from './word-timings.json';

type WordTimings = { text: string; startFrame: number; endFrame: number; frames: (number | null)[] };
const wordTimings: Partial<Record<SceneId, WordTimings[]>> = wordTimingsJson;

const words = (text: string): string[] =>
  text.normalize('NFC').toLocaleLowerCase('vi').match(/\p{L}+|\d+(?:[.,/]\d+)*/gu) ?? [];

const speechByScene = new Map(manifest.scenes.map((scene) => {
  const aligned = wordTimings[scene.sceneId as SceneId];
  const utterances = scene.utterances.map((utterance, utteranceIndex) => {
    const spoken = words(utterance.text);
    const timestamps = aligned?.[utteranceIndex];
    const frames = timestamps?.text === utterance.text && timestamps.startFrame === utterance.startFrame &&
      timestamps.endFrame === utterance.endFrame ? timestamps.frames : undefined;
    const tokens = spoken.map((word, index) => {
      const exact = frames?.[index];
      if (exact !== null && exact !== undefined) return { word, frame: exact };
      if (!frames) {
        return {
          word,
          frame: Math.round(utterance.startFrame +
            (utterance.endFrame - utterance.startFrame) * index / spoken.length),
        };
      }
      let prevIdx = -1;
      for (let k = index - 1; k >= 0; k--) {
        if (frames[k] !== null && frames[k] !== undefined) {
          prevIdx = k;
          break;
        }
      }
      let nextIdx = spoken.length;
      for (let k = index + 1; k < spoken.length; k++) {
        if (frames[k] !== null && frames[k] !== undefined) {
          nextIdx = k;
          break;
        }
      }
      const anchorPrevIdx = prevIdx >= 0 ? prevIdx : 0;
      const prevFrame = prevIdx >= 0 ? frames[prevIdx]! : utterance.startFrame;
      const nextFrame = nextIdx < spoken.length ? frames[nextIdx]! : utterance.endFrame;
      const frame = anchorPrevIdx === nextIdx
        ? prevFrame
        : Math.round(prevFrame + (nextFrame - prevFrame) * (index - anchorPrevIdx) / (nextIdx - anchorPrevIdx));
      return { word, frame };
    });
    return { startFrame: utterance.startFrame, endFrame: utterance.endFrame, tokens };
  });
  return [scene.sceneId, { utterances, tokens: utterances.flatMap((utterance) => utterance.tokens) }] as const;
}));

export const sceneUtterances = (sceneId: SceneId) => speechByScene.get(sceneId)?.utterances ?? [];

const cueCache = new Map<string, number>();

function cueStart(tokens: readonly { word: string }[], cue: readonly string[]): number {
  if (cue.length === 0) return -1;
  return tokens.findIndex((_, start) => cue.every((word, offset) => tokens[start + offset]?.word === word));
}

export function cueFrame(sceneId: SceneId, phrase: string, fallback: number): number {
  const key = `${sceneId}:${phrase}`;
  const cached = cueCache.get(key);
  if (cached !== undefined) return cached;
  const cue = words(phrase);
  const tokens = speechByScene.get(sceneId)?.tokens ?? [];
  const match = tokens[cueStart(tokens, cue)];
  if (!match) return fallback;
  cueCache.set(key, match.frame);
  return match.frame;
}

export function cueWordFrames(sceneId: SceneId, phrase: string): number[] | undefined {
  const cue = words(phrase);
  const tokens = speechByScene.get(sceneId)?.tokens ?? [];
  const start = cueStart(tokens, cue);
  if (start < 0) return undefined;
  const frames = tokens.slice(start, start + cue.length).map((token) => token.frame);
  // An estimated onset can otherwise appear after the next aligned word.
  for (let index = frames.length - 2; index >= 0; index--) {
    frames[index] = Math.min(frames[index], frames[index + 1] - 3);
  }
  return frames;
}
