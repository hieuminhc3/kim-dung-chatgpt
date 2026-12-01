import React from 'react';
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from 'remotion';

export type ParallaxLayerMode = 'plate' | 'multilayer';
export type StageParticleType = 'none' | 'snow' | 'embers' | 'bamboo_leaves' | 'mist';

export interface ParallaxStageProps {
  /** 'plate' (2-layer illustrated/procedural) or 'multilayer' (4-layer Host room) */
  layerMode: ParallaxLayerMode;
  /** Folder slug inside public/boi-canh/<slug>/ */
  slug: string;
  /** Preset variant for plate mode ('primary' | 'day' | 'sunset' | 'night' | 'day_siege' | 'burning_fall') */
  variant?: string;
  /** Explicit override path relative to public/ for base plate */
  basePlateSrc?: string;
  /** True when the background asset is 2160x1215 overscan instead of 1920x1080 */
  overscan?: boolean;
  /** Horizontal camera pan in px (positive moves scene right, camera left) */
  panX?: number;
  /** Vertical camera pan in px */
  panY?: number;
  /** Camera zoom factor (default 1) */
  zoom?: number;
  /** Camera micro-shake X in px */
  shakeX?: number;
  /** Camera micro-shake Y in px */
  shakeY?: number;
  /** Transform origin for zoom (default '960px 540px') */
  transformOrigin?: string;
  /** Render 05_fx_lighting.png overlay layer (default true) */
  showFxLayer?: boolean;
  /** Opacity for 05_fx_lighting.png (default 0.78) */
  fxLayerOpacity?: number;
  /** Additional drift offset X/Y for 05_fx_lighting.png */
  fxDriftX?: number;
  fxDriftY?: number;
  /** Deterministic Remotion random(seed) particle overlay */
  particleType?: StageParticleType;
  /** Number of particles (default 44) */
  particleCount?: number;
  /** Deterministic seed prefix (defaults to slug) */
  particleSeed?: string;
  /** Particle layer opacity 0..1 (default 1) */
  particleIntensity?: number;
  /** Wall graphic slot for multilayer mode (Z = 2) */
  wallSlot?: React.ReactNode;
  /** Optional CSS filter (e.g. 'sepia(0.85) contrast(1.08)' for freeze-frame) */
  stageFilter?: string;
  /** Color treatment for the plate only, leaving characters and effects in their own palette. */
  plateFilter?: string;
  /** Optional full-frame color wash / vignette overlay */
  ambientOverlay?: React.ReactNode;
  /** Stage actors, props, and VFX placed at Z = 3 (multilayer) or middle stage (plate) */
  children?: React.ReactNode;
}

const StageParticles: React.FC<{
  type: StageParticleType;
  count: number;
  seedPrefix: string;
  intensity: number;
  frame: number;
}> = ({ type, count, seedPrefix, intensity, frame }) => {
  const mistGradient = React.useId();
  if (type === 'none' || intensity <= 0.01 || count <= 0) return null;

  const items = Array.from({ length: count }, (_, i) => {
    const sx = random(`${seedPrefix}-px-${i}`);
    const sy = random(`${seedPrefix}-py-${i}`);
    const spd = 0.6 + random(`${seedPrefix}-ps-${i}`) * 1.4;
    const sz = random(`${seedPrefix}-psz-${i}`);
    const phase = random(`${seedPrefix}-pp-${i}`) * Math.PI * 2;

    if (type === 'snow') {
      const r = 2.6 + sz * 4.8;
      const fallY = (((sy * 1160 + frame * (2.2 * spd)) % 1160) + 1160) % 1160 - 40;
      const driftX =
        (((sx * 2040 - frame * (0.9 * spd) + Math.sin(frame * 0.04 + phase) * 24) % 2040) +
          2040) %
          2040 -
        60;
      return (
        <circle
          key={i}
          cx={driftX}
          cy={fallY}
          r={r}
          fill="#F6F2E9"
          stroke="#6A788C"
          strokeWidth={0.8}
          opacity={(0.45 + sz * 0.45) * intensity}
        />
      );
    }

    if (type === 'embers') {
      const r = 2.5 + sz * 4.2;
      const riseY = (((sy * 1140 - frame * (2.6 * spd)) % 1140) + 1140) % 1140 - 30;
      const swayX =
        (((sx * 2020 + Math.sin(frame * 0.07 + phase) * 34 + frame * 0.55) % 2020) + 2020) %
          2020 -
        50;
      const flicker = 0.55 + 0.45 * Math.sin(frame * 0.25 + phase);
      return (
        <g key={i} opacity={flicker * intensity}>
          <circle cx={swayX} cy={riseY} r={r * 2.1} fill="#F27B29" opacity={0.28} />
          <circle
            cx={swayX}
            cy={riseY}
            r={r}
            fill={i % 3 === 0 ? '#FFE599' : '#FF9E44'}
            stroke="#3E1D10"
            strokeWidth={0.9}
          />
        </g>
      );
    }

    if (type === 'bamboo_leaves') {
      const fallY = (((sy * 1160 + frame * (1.7 * spd)) % 1160) + 1160) % 1160 - 40;
      const driftX =
        (((sx * 2040 + frame * (1.4 * spd) + Math.sin(frame * 0.05 + phase) * 42) % 2040) +
          2040) %
          2040 -
        60;
      const rot = (frame * (2.2 * spd) + phase * 57) % 360;
      const leafLen = 11 + sz * 9;
      return (
        <g
          key={i}
          transform={`translate(${driftX.toFixed(1)}, ${fallY.toFixed(1)}) rotate(${rot.toFixed(1)})`}
          opacity={(0.65 + sz * 0.3) * intensity}
        >
          <path
            d={`M ${-leafLen} 0 Q 0 ${-leafLen * 0.42} ${leafLen} 0 Q 0 ${leafLen * 0.42} ${-leafLen} 0 Z`}
            fill={i % 2 === 0 ? '#789A58' : '#96B56A'}
            stroke="#3E1D10"
            strokeWidth={1.4}
          />
        </g>
      );
    }

    // mist
    const mistX = (((sx * 2200 + frame * (0.65 * spd)) % 2200) + 2200) % 2200 - 140;
    const mistY = 480 + sy * 460 + Math.sin(frame * 0.02 + phase) * 14;
    const rx = 110 + sz * 150;
    const ry = 22 + sz * 24;
    return (
      <ellipse
        key={i}
        cx={mistX}
        cy={mistY}
        rx={rx}
        ry={ry}
        fill={`url(#${mistGradient})`}
        opacity={(0.13 + sz * 0.19) * intensity}
      />
    );
  });

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {type === 'mist' && (
        <defs>
          <radialGradient id={mistGradient}>
            <stop offset={0} stopColor="#F4ECE0" />
            <stop offset={0.52} stopColor="#E4E4DB" stopOpacity={0.58} />
            <stop offset={1} stopColor="#CBD8D9" stopOpacity={0} />
          </radialGradient>
        </defs>
      )}
      {items}
    </svg>
  );
};

export const ParallaxStage: React.FC<ParallaxStageProps> = ({
  layerMode,
  slug,
  variant = 'primary',
  basePlateSrc,
  overscan = false,
  panX = 0,
  panY = 0,
  zoom = 1,
  shakeX = 0,
  shakeY = 0,
  transformOrigin = '960px 540px',
  showFxLayer = true,
  fxLayerOpacity = 0.78,
  fxDriftX = 0,
  fxDriftY = 0,
  particleType = 'none',
  particleCount = 44,
  particleSeed,
  particleIntensity = 1,
  wallSlot,
  stageFilter,
  plateFilter,
  ambientOverlay,
  children,
}) => {
  const frame = useCurrentFrame();

  // Compute minimum safe scale so pan/shake never reveals black borders outside 1920x1080
  const maxOffsetX = Math.abs(panX) + Math.abs(shakeX);
  const maxOffsetY = Math.abs(panY) + Math.abs(shakeY);
  const marginBufferX = overscan ? 116 : 0;
  const marginBufferY = overscan ? 64 : 0;
  const needX = Math.max(0, maxOffsetX - marginBufferX);
  const needY = Math.max(0, maxOffsetY - marginBufferY);
  const minSafeScale = Math.max(1, 1 + needX / 960, 1 + needY / 540);
  const effectiveZoom = Math.max(zoom, minSafeScale);

  const layerW = overscan ? 2160 : 1920;
  const layerH = overscan ? 1215 : 1080;
  const layerLeft = overscan ? -120 : 0;
  const layerTop = overscan ? -67.5 : 0;

  if (layerMode === 'multilayer') {
    const bgBaseDir = `boi-canh/${slug}/layers`;
    return (
      <AbsoluteFill
        style={{
          backgroundColor: '#1E1B22',
          overflow: 'hidden',
          filter: stageFilter,
        }}
      >
        <AbsoluteFill
          style={{
            transformOrigin,
            transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px) scale(${effectiveZoom.toFixed(4)})`,
          }}
        >
          {/* Z = 0: Static sky/wall backdrop (0.0x parallax) */}
          <Img
            src={staticFile(`${bgBaseDir}/00_sky_backdrop.png`)}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1920,
              height: 1080,
              objectFit: 'cover',
              pointerEvents: 'none',
            }}
          />

          {/* Z = 1: Midground shelves/arch (0.1x subtle parallax) */}
          <Img
            src={staticFile(`${bgBaseDir}/02_midground_arch.png`)}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1920,
              height: 1080,
              objectFit: 'cover',
              transform: `translate(${(panX * 0.1).toFixed(2)}px, ${(panY * 0.1).toFixed(2)}px)`,
              pointerEvents: 'none',
            }}
          />

          {/* Z = 2: Clean wall slot for charts/books/4-rules cards */}
          {wallSlot}

          {/* Z = 3: Host & stage actors */}
          <AbsoluteFill style={{ pointerEvents: 'none' }}>{children}</AbsoluteFill>

          {/* Z = 4: Alpha-cut foreground desk (Y_desk = 753 px) */}
          <Img
            src={staticFile(`${bgBaseDir}/04_fg_frame_or_desk.png`)}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1920,
              height: 1080,
              objectFit: 'cover',
              pointerEvents: 'none',
            }}
          />

          {/* Z = 5: Lamp cone & cup steam FX */}
          {showFxLayer && (
            <Img
              src={staticFile(`${bgBaseDir}/05_fx_lighting.png`)}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 1920,
                height: 1080,
                objectFit: 'cover',
                opacity: fxLayerOpacity,
                transform: `translate(${fxDriftX.toFixed(2)}px, ${fxDriftY.toFixed(2)}px)`,
                pointerEvents: 'none',
              }}
            />
          )}

          {ambientOverlay}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // layerMode === 'plate'
  const resolvedPlateSrc =
    basePlateSrc ??
    (variant && variant !== 'primary' && variant !== 'default'
      ? `boi-canh/${slug}/presets/preview_${variant}.png`
      : `boi-canh/${slug}/layers/00_illustrated_base_plate.png`);

  const fxForegroundShiftX = panX * 1.25 + shakeX + fxDriftX;
  const fxForegroundShiftY = panY * 1.25 + shakeY + fxDriftY;

  const hasBaseTransform =
    Math.abs(panX + shakeX) > 0.01 ||
    Math.abs(panY + shakeY) > 0.01 ||
    Math.abs(effectiveZoom - 1) > 0.0005;
  const hasFxTransform =
    Math.abs(fxForegroundShiftX) > 0.01 ||
    Math.abs(fxForegroundShiftY) > 0.01 ||
    Math.abs(effectiveZoom - 1) > 0.0005;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1E1B22',
        overflow: 'hidden',
        filter: stageFilter,
      }}
    >
      {/* Layer 1: Base Plate + Stage Actors */}
      <AbsoluteFill
        style={{
          transformOrigin: hasBaseTransform ? transformOrigin : undefined,
          transform: hasBaseTransform
            ? `translate(${(panX + shakeX).toFixed(2)}px, ${(panY + shakeY).toFixed(2)}px) scale(${effectiveZoom.toFixed(4)})`
            : undefined,
        }}
      >
        <Img
          src={staticFile(resolvedPlateSrc)}
          style={{
            position: 'absolute',
            left: layerLeft,
            top: layerTop,
            width: layerW,
            height: layerH,
            objectFit: 'cover',
            filter: plateFilter,
            pointerEvents: 'none',
          }}
        />
        {children}
      </AbsoluteFill>

      {/* Layer 2: Separated VFX Lighting + Deterministic Particles (1.25x parallax) */}
      <AbsoluteFill
        style={{
          transformOrigin: hasFxTransform ? transformOrigin : undefined,
          transform: hasFxTransform
            ? `translate(${fxForegroundShiftX.toFixed(2)}px, ${fxForegroundShiftY.toFixed(2)}px) scale(${effectiveZoom.toFixed(4)})`
            : undefined,
          pointerEvents: 'none',
        }}
      >
        {showFxLayer && (
          <Img
            src={staticFile(`boi-canh/${slug}/layers/05_fx_lighting.png`)}
            style={{
              position: 'absolute',
              left: layerLeft,
              top: layerTop,
              width: layerW,
              height: layerH,
              objectFit: 'cover',
              opacity: fxLayerOpacity,
              pointerEvents: 'none',
            }}
          />
        )}
        <StageParticles
          type={particleType}
          count={particleCount}
          seedPrefix={particleSeed ?? slug}
          intensity={particleIntensity}
          frame={frame}
        />
      </AbsoluteFill>

      {ambientOverlay}
    </AbsoluteFill>
  );
};
