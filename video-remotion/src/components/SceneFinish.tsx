import React from 'react';
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from 'remotion';
import { sceneDirection, shotAccents, type Ambience, type SceneLook } from '../config/sceneDirection';
import { SCENE_DURATIONS, SCENE_SPEECH_INTERVALS, type SceneId } from '../config/timings';
import { AudioController, SceneSpeechContext, type SfxCue } from './AudioController';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const sceneBackground = '#1E1B22';
const overlay: React.CSSProperties = { pointerEvents: 'none' };

const looks: Record<SceneLook, { light: string; shade: string; position: string }> = {
  ink: { light: '#FFD8A01E', shade: '#301F2652', position: '51% 28%' },
  jade: { light: '#D8E6A629', shade: '#22332E62', position: '68% 24%' },
  gold: { light: '#FDC47C2C', shade: '#34243460', position: '34% 30%' },
  steel: { light: '#A8C9EE20', shade: '#1923346B', position: '36% 24%' },
  ember: { light: '#FFB35933', shade: '#351D285F', position: '31% 66%' },
  snow: { light: '#C9E4F62C', shade: '#24354D6E', position: '61% 15%' },
  studio: { light: '#FFCD8C28', shade: '#2323325E', position: '35% 29%' },
};

const ambienceVolumes: Record<Ambience, number> = {
  bamboo: 0.22,
  ridge: 0.19,
  fire: 0.23,
  shore: 0.21,
};

const Accent: React.FC<{ sceneId: SceneId; frame: number; fps: number }> = ({ sceneId, frame, fps }) => {
  const accent = shotAccents[sceneId];
  if (!accent) return null;

  const { frame: start, style, x, y, radius, color } = accent;
  const time = (frame - start) * 30 / fps;
  const length = style === 'light' ? 28 : style === 'rush' ? 17 : 25;
  if (time < -4 || time >= length) return null;

  const progress = Math.max(0, time / length);
  const energy = interpolate(time, [-4, 2, length], [0, 1, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const bloomSize = radius * (0.64 + 0.50 * progress);

  return (
    <AbsoluteFill style={overlay}>
      <AbsoluteFill style={{
        ...overlay,
        opacity: energy * (style === 'light' ? 0.52 : 0.43),
        background: `radial-gradient(ellipse ${bloomSize}px ${bloomSize * 0.64}px at ${x}px ${y}px, ${color}C0, ${color}45 41%, transparent 75%)`,
        mixBlendMode: 'screen',
      }} />
      {style !== 'light' && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
          {style === 'impact' && time >= 0 && (
            <ellipse cx={x} cy={y} rx={26 + progress * radius * 0.68} ry={12 + progress * radius * 0.29}
              fill="none" stroke={color} strokeWidth={3.5 - 2.8 * progress} opacity={0.44 * energy} />
          )}
          {Array.from({ length: style === 'rush' ? 11 : 14 }, (_, index) => {
            const seed = `${sceneId}-accent-${index}`;
            const angle = random(seed) * 2 * Math.PI;
            const spread = random(`${seed}-spread`);
            const distance = (style === 'rush' ? 0.60 : 0.13) + progress * (0.24 + spread * 0.47);
            const dx = Math.cos(angle) * radius;
            const dy = Math.sin(angle) * radius * 0.66;
            const length = (style === 'rush' ? 0.14 : 0.045) + spread * 0.09;
            const tail = y + dy * distance + progress * progress * 30;
            return (
              <line key={seed} x1={x + dx * distance} y1={tail}
                x2={x + dx * (distance + length)} y2={tail + dy * length}
                stroke={color} strokeWidth={1.5 + spread * 2} strokeLinecap="round" opacity={energy * (0.18 + 0.40 * spread)} />
            );
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};

export const SceneFinish: React.FC<React.PropsWithChildren<{ sceneId: SceneId }>> = ({ sceneId, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sharpenId = `wuxia-sharpen-${React.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const duration = SCENE_DURATIONS[sceneId];
  const { look, drift = 0, ambience } = sceneDirection[sceneId];
  const palette = looks[look];

  // Keep stage edges covered and leave room for the original framing and text.
  const move = interpolate(frame, [0, duration - 1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const panX = drift * (move - 0.5);
  const panY = -Math.abs(drift) * 0.24 * move;
  const accent = shotAccents[sceneId];
  const rush = accent?.style === 'rush'
    ? interpolate((frame - accent.frame) * 30 / fps, [-9, -2, 3, 17], [0, 0.022, 0.022, 0], clamp)
    : 0;
  const scale = (drift === 0 ? 1 : 1.012 + Math.abs(drift) * 0.0011 * move) + rush;
  const isIdentityTransform = drift === 0 && rush === 0;
  const glowPan = 1.5 * Math.sin(frame / (fps * 2.7)) * Math.sign(drift);
  const cues: SfxCue[] = [];
  const windows = typeof ambience === 'string' ? [{ sound: ambience }] : ambience ?? [];
  for (const { sound: bed, from = 0, to = duration } of windows) {
    const start = Math.max(0, from);
    const length = Math.min(to, duration) - start;
    if (length <= 0) continue;
    cues.push({
      src: `audio/sfx/ambience_${bed}.wav`,
      frame: start,
      durationInFrames: length,
      volume: ambienceVolumes[bed],
      loop: true,
    });
  }

  return (
    <SceneSpeechContext.Provider value={SCENE_SPEECH_INTERVALS[sceneId]}>
      <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: sceneBackground, isolation: 'isolate' }}>
        {/* sRGB alpha-preserving unsharp mask to keep 2D cel-shaded ink outlines razor sharp */}
        <svg
          width={0}
          height={0}
          style={{ position: 'absolute', pointerEvents: 'none' }}
          aria-hidden
        >
          <defs>
            <filter
              id={sharpenId}
              colorInterpolationFilters="sRGB"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
            >
              <feConvolveMatrix
                order="3"
                kernelMatrix="0 -0.22 0 -0.22 1.88 -0.22 0 -0.22 0"
                preserveAlpha="true"
              />
            </filter>
          </defs>
        </svg>
        <AbsoluteFill style={{
          translate: isIdentityTransform ? undefined : `${panX.toFixed(2)}px ${panY.toFixed(2)}px`,
          scale: isIdentityTransform ? undefined : scale.toFixed(4),
          transformOrigin: accent?.style === 'rush' ? `${accent.x}px ${accent.y}px` : undefined,
          filter: `url(#${sharpenId}) contrast(1.035) saturate(1.025)`,
        }}>
          {children}
        </AbsoluteFill>
        <AbsoluteFill style={{
          ...overlay,
          background: `radial-gradient(ellipse at ${palette.position}, ${palette.light}, transparent 62%), radial-gradient(ellipse at ${50 + glowPan}% 51%, transparent 52%, ${palette.shade} 100%)`,
        }} />
        <Accent sceneId={sceneId} frame={frame} fps={fps} />
        {cues.length > 0 && <AudioController sfxCues={cues} />}
      </AbsoluteFill>
    </SceneSpeechContext.Provider>
  );
};
