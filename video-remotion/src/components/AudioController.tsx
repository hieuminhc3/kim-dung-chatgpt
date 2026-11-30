import React from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';

export interface SpeechInterval {
  startFrame: number;
  endFrame: number;
}

export type SpeechIntervalInput = SpeechInterval | readonly [number, number];

export const SceneSpeechContext = React.createContext<readonly (readonly [number, number])[]>([]);

function normalizeInterval(iv: SpeechIntervalInput): SpeechInterval {
  return Array.isArray(iv)
    ? { startFrame: iv[0], endFrame: iv[1] }
    : (iv as SpeechInterval);
}

export interface SfxCue {
  /** Path relative to public/ (e.g. 'audio/sfx/sfx_sword_clash.wav') */
  src: string;
  /** Local frame when SFX starts */
  frame: number;
  /** Playback duration in frames (default 120) */
  durationInFrames?: number;
  /** Linear volume 0..1 (default 0.85) */
  volume?: number;
  loop?: boolean;
  fadeInFrames?: number;
  fadeOutFrames?: number;
}

export interface AudioControllerProps {
  /** Voiceover WAV path relative to public/ (e.g. 'audio/voiceover/SC-01.wav') */
  voiceoverSrc?: string;
  /** Frame offset to start voiceover (default 0) */
  voiceoverStartFrame?: number;
  /** Optional voiceover sequence duration in frames */
  voiceoverDurationInFrames?: number;
  /** Linear voiceover volume (default 1.0) */
  voiceVolume?: number;
  /** Fallback duration for the voiceover sequence, in frames */
  totalDurationFrames?: number;
  /** Timed sound effects */
  sfxCues?: readonly SfxCue[];
}

/**
 * Helper used by chapters to sync <CharacterRig talking={isSpeechIntervalActive(frame, speechIntervals)} />
 */
export function isSpeechIntervalActive(
  frame: number,
  speechIntervals?: readonly SpeechIntervalInput[]
): boolean {
  if (!speechIntervals || speechIntervals.length === 0) return false;
  return speechIntervals.some((raw) => {
    const iv = normalizeInterval(raw);
    return frame >= iv.startFrame && frame < iv.endFrame;
  });
}

export const AudioController: React.FC<AudioControllerProps> = ({
  voiceoverSrc,
  voiceoverStartFrame = 0,
  voiceoverDurationInFrames,
  voiceVolume = 1.0,
  totalDurationFrames,
  sfxCues = [],
}) => {
  const { fps } = useVideoConfig();
  const speech = React.useContext(SceneSpeechContext);
  const attackFrames = Math.max(1, Math.round(fps * 0.12));
  const releaseFrames = Math.max(1, Math.round(fps * 0.25));

  return (
    <>
      {voiceoverSrc && (
        <Sequence
          from={voiceoverStartFrame}
          durationInFrames={voiceoverDurationInFrames ?? totalDurationFrames ?? 99999}
          premountFor={fps}
        >
          <Audio src={staticFile(voiceoverSrc)} volume={voiceVolume} />
        </Sequence>
      )}

      {sfxCues.map((cue, idx) => {
        const from = Math.max(0, Math.round(cue.frame));
        const duration = cue.durationInFrames ?? 120;
        const fadeIn = cue.fadeInFrames ?? (cue.loop ? Math.round(fps * 0.45) : 0);
        const fadeOut = cue.fadeOutFrames ?? (cue.loop ? Math.round(fps * 0.65) : 0);

        return (
          <Sequence key={`${cue.src}-${cue.frame}-${idx}`} from={from} durationInFrames={duration} premountFor={fps}>
            <Audio
              src={staticFile(cue.src)}
              loop={cue.loop ?? false}
              loopVolumeCurveBehavior="extend"
              volume={(clipFrame) => {
                const sceneFrame = from + clipFrame;
                const speechWeight = speech.reduce((peak, [start, end]) => {
                  const approach = 1 + (sceneFrame - start) / attackFrames;
                  const decay = 1 + (end - sceneFrame) / releaseFrames;
                  return Math.max(peak, Math.min(1, approach, decay));
                }, 0);
                const duck = 1 - speechWeight * (cue.loop ? 0.45 : 0.17);
                const attack = fadeIn ? clipFrame / fadeIn : 1;
                const release = fadeOut ? (duration - clipFrame) / fadeOut : 1;
                return (cue.volume ?? 0.85) * duck * Math.max(0, Math.min(1, attack, release));
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
