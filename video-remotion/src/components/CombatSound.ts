import { VIDEO_FPS } from '../config/timings';
import type { SfxCue } from './AudioController';

const combatClips = {
  draw: { file: 'blade_pass', seconds: 0.36 },
  ring: { file: 'steel_tail', seconds: 0.58 },
  wood: { file: 'bamboo_tap', seconds: 0.24 },
  qi: { file: 'qi_release', seconds: 0.65 },
  debris: { file: 'debris', seconds: 0.60 },
} as const;

export const combatCue = (clip: keyof typeof combatClips, frame: number, volume: number): SfxCue => ({
  src: `audio/sfx/sfx_combat_${combatClips[clip].file}.wav`,
  frame,
  volume,
  durationInFrames: Math.ceil(combatClips[clip].seconds * VIDEO_FPS),
});
