import React from 'react';
import { random } from 'remotion';

export type ContourQiVariant =
  | 'bamboo_wind'
  | 'dragon_flame'
  | 'six_meridians'
  | 'zen_lotus'
  | 'mountain_qi'
  | 'heavy_surge'
  | 'solar_taiji'
  | 'phantom_claw'
  | 'silk_ribbon'
  | 'nine_swords'
  | 'crimson_threads'
  | 'taixuan_vortex'
  | 'petal_whirl'
  | 'blizzard_saber'
  | 'golden_sword';

export type AuraPalette = {
  inner: string;
  outer: string;
  glow: string;
  accent?: string;
};

export type AuraRenderContext = {
  variant: ContourQiVariant;
  frame: number;
  cx: number;
  cy: number;
  yStand: number;
  scale: number;
  pulse: number;
  phase: number;
  intensity: number;
  palette: AuraPalette;
  seed: string;
  uid: string;
};

const ellipsePerimeter = (rx: number, ry: number): number =>
  Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));

/** Resolve variant automatically from seed if caller did not pass an explicit variant. */
export const resolveAuraVariant = (
  variant: ContourQiVariant | undefined,
  seed: string,
): ContourQiVariant => {
  if (variant) return variant;
  const s = seed.toLowerCase();
  if (s.includes('a-thanh') || s.includes('bamboo')) return 'bamboo_wind';
  if (s.includes('hanglong') || s.includes('kieuphong')) return 'dragon_flame';
  if (s.includes('doan-du') || s.includes('six')) return 'six_meridians';
  if (s.includes('vo-danh') || s.includes('wall') || s.includes('nhat-dang')) return 'zen_lotus';
  if (s.includes('quach-tinh')) return 'mountain_qi';
  if (s.includes('duongqua') || s.includes('duong-qua') || s.includes('sorrow')) return 'heavy_surge';
  if (s.includes('tvk') || s.includes('solar')) return 'solar_taiji';
  if (s.includes('ccn')) return 'phantom_claw';
  if (s.includes('hsnt')) return 'silk_ribbon';
  if (s.includes('lhx')) return 'nine_swords';
  if (s.includes('dpbb')) return 'crimson_threads';
  if (s.includes('tpt')) return 'taixuan_vortex';
  if (s.includes('tgl')) return 'petal_whirl';
  if (s.includes('ho-phi') || s.includes('hophi') || s.includes('ho-nhat-dao')) return 'blizzard_saber';
  if (s.includes('mieu-nhan-phuong')) return 'golden_sword';
  return 'bamboo_wind';
};

/** Optional per-variant contour silhouette drop-shadow filter tuning. */
export const getVariantContourFilter = (
  variant: ContourQiVariant,
  scale: number,
  pulse: number,
  palette: AuraPalette,
): string => {
  const s = scale * pulse;
  switch (variant) {
    case 'dragon_flame':
    case 'solar_taiji':
      return `drop-shadow(0 0 ${(6.5 * s).toFixed(2)}px ${palette.inner}) drop-shadow(0 0 ${(18 * s).toFixed(2)}px ${palette.outer}) drop-shadow(0 -${(4 * s).toFixed(2)}px ${(10 * s).toFixed(2)}px ${palette.accent ?? palette.outer})`;
    case 'zen_lotus':
    case 'silk_ribbon':
      return `drop-shadow(0 0 ${(7 * s).toFixed(2)}px ${palette.inner}) drop-shadow(0 0 ${(16 * s).toFixed(2)}px ${palette.glow})`;
    case 'phantom_claw':
    case 'crimson_threads':
      return `drop-shadow(0 0 ${(4 * s).toFixed(2)}px ${palette.inner}) drop-shadow(0 0 ${(14 * s).toFixed(2)}px ${palette.accent ?? palette.outer})`;
    case 'nine_swords':
    case 'six_meridians':
    case 'golden_sword':
      return `drop-shadow(0 0 ${(4.2 * s).toFixed(2)}px ${palette.inner}) drop-shadow(0 0 ${(12 * s).toFixed(2)}px ${palette.outer})`;
    default:
      return `drop-shadow(0 0 ${(5.5 * s).toFixed(2)}px ${palette.inner}) drop-shadow(0 0 ${(15 * s).toFixed(2)}px ${palette.outer})`;
  }
};

/** Helper: 4-point sharp sparkle path */
const star4Path = (px: number, py: number, size: number, pinch = 0.25) =>
  `M ${px} ${py - size} L ${px + size * pinch} ${py - size * pinch} L ${px + size} ${py} L ${px + size * pinch} ${py + size * pinch} L ${px} ${py + size} L ${px - size * pinch} ${py + size * pinch} L ${px - size} ${py} L ${px - size * pinch} ${py - size * pinch} Z`;

/** Helper: 6-point snow crystal */
const renderSnowflake = (key: number, px: number, py: number, size: number, rot: number, color: string, opacity: number) => (
  <g key={key} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${rot.toFixed(1)})`} opacity={opacity}>
    {[0, 60, 120].map((deg) => (
      <line
        key={deg}
        x1={-size}
        y1={0}
        x2={size}
        y2={0}
        stroke={color}
        strokeWidth={Math.max(1.2, size * 0.22)}
        strokeLinecap="round"
        transform={`rotate(${deg})`}
      />
    ))}
    <circle cx={0} cy={0} r={size * 0.24} fill={color} />
  </g>
);

/** Helper: pointed bamboo leaf */
const renderBambooLeaf = (key: number, px: number, py: number, size: number, rot: number, fill: string, stroke: string, opacity: number) => (
  <path
    key={key}
    d={`M ${-size * 1.35} 0 Q 0 ${-size * 0.52} ${size * 1.35} 0 Q 0 ${size * 0.52} ${-size * 1.35} 0 Z`}
    fill={fill}
    stroke={stroke}
    strokeWidth={1.1}
    opacity={opacity}
    transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${rot.toFixed(1)})`}
  />
);

/** Helper: delicate curved blossom petal */
const renderPetal = (key: number, px: number, py: number, size: number, rot: number, fill: string, stroke: string, opacity: number) => (
  <path
    key={key}
    d={`M 0 ${-size} C ${size * 0.85} ${-size * 0.45} ${size * 0.65} ${size * 0.75} 0 ${size * 0.95} C ${-size * 0.65} ${size * 0.75} ${-size * 0.85} ${-size * 0.45} 0 ${-size} Z`}
    fill={fill}
    stroke={stroke}
    strokeWidth={1}
    opacity={opacity}
    transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${rot.toFixed(1)})`}
  />
);

/** Helper: gently push foreground particles outside the character's central face box so eyes/mouth stay crisp. */
const clearFace = (px: number, py: number, cx: number, yStand: number, scale: number): number => {
  const inFaceY = py > yStand - 340 * scale && py < yStand - 155 * scale;
  const dx = px - cx;
  const minClear = 86 * scale;
  if (inFaceY && Math.abs(dx) < minClear) {
    return cx + (dx >= 0 ? 1 : -1) * (minClear + Math.abs(dx) * 0.45);
  }
  return px;
};

/** Helper: regular polygon points */
const polygonPoints = (sides: number, r: number, rotDeg: number): string =>
  Array.from({ length: sides }, (_, i) => {
    const a = ((i * 360) / sides + rotDeg) * (Math.PI / 180);
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');

/**
 * LAYER 1 (BEHIND CHARACTER): Signature martial-art backdrop geometry for each variant.
 */
export const renderVariantBackLayer = (ctx: AuraRenderContext): React.ReactNode => {
  const { variant, frame, cx, cy, yStand, scale, pulse, phase, intensity, palette, seed, uid } = ctx;
  const eff = Math.min(1.4, intensity);
  const haloGradId = `qi-halo-${uid}`;
  const streakGradId = `qi-streak-${uid}`;
  const accentColor = palette.accent ?? palette.outer;

  const sharedDefs = (
    <defs>
      <radialGradient id={haloGradId} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={palette.inner} stopOpacity={0.32 * eff} />
        <stop offset="56%" stopColor={palette.outer} stopOpacity={0.16 * eff} />
        <stop offset="100%" stopColor={palette.outer} stopOpacity={0} />
      </radialGradient>
      <linearGradient id={streakGradId} gradientUnits="userSpaceOnUse" x1={cx} y1={yStand} x2={cx} y2={yStand - 405 * scale}>
        <stop offset="0%" stopColor={palette.outer} stopOpacity="0" />
        <stop offset="35%" stopColor={palette.glow} stopOpacity="0.88" />
        <stop offset="82%" stopColor={palette.inner} stopOpacity="0.92" />
        <stop offset="100%" stopColor={palette.inner} stopOpacity="0" />
      </linearGradient>
    </defs>
  );

  const softHalo = (rxMult = 152, ryMult = 225, yOff = 205) => (
    <ellipse
      cx={cx}
      cy={yStand - yOff * scale}
      rx={rxMult * scale * pulse}
      ry={ryMult * scale * pulse}
      fill={`url(#${haloGradId})`}
    />
  );

  switch (variant) {
    // 1. A THANH — Việt Nữ Kiếm: sweeping emerald wind-ribbons + razor vertical bamboo-qi needles
    case 'bamboo_wind': {
      const needles = Array.from({ length: 7 }, (_, i) => {
        const u = (i - 3) / 3;
        const nx = cx + u * 168 * scale + Math.sin(frame * 0.08 + i) * 6 * scale;
        const prog = ((frame * (3.1 + (i % 3) * 0.7) + random(`${seed}-bn-${i}`) * 90) % 90) / 90;
        const botY = yStand - (20 + prog * 180) * scale;
        const len = (120 + (i % 2) * 55) * scale;
        const op = Math.sin(prog * Math.PI) * 0.65 * eff;
        return { nx, botY, topY: botY - len, op, i };
      });
      const ribShift = Math.sin(frame * 0.1 + phase) * 26 * scale;
      return (
        <>
          {sharedDefs}
          {softHalo(148, 225)}
          {/* Two S-curve bamboo wind ribbons */}
          {[-1, 1].map((side) => (
            <g key={side} opacity={0.62 * eff}>
              <path
                d={`M ${cx + side * 145 * scale} ${yStand + 4 * scale} C ${cx + side * 215 * scale + ribShift} ${yStand - 125 * scale}, ${cx + side * 75 * scale - ribShift} ${yStand - 255 * scale}, ${cx + side * 155 * scale} ${yStand - 395 * scale}`}
                fill="none"
                stroke={palette.outer}
                strokeWidth={7.5 * scale}
                strokeLinecap="round"
                opacity={0.55}
              />
              <path
                d={`M ${cx + side * 145 * scale} ${yStand + 4 * scale} C ${cx + side * 215 * scale + ribShift} ${yStand - 125 * scale}, ${cx + side * 75 * scale - ribShift} ${yStand - 255 * scale}, ${cx + side * 155 * scale} ${yStand - 395 * scale}`}
                fill="none"
                stroke={palette.inner}
                strokeWidth={2.6 * scale}
                strokeLinecap="round"
              />
            </g>
          ))}
          {/* Sharp vertical bamboo-sword needles */}
          {needles.map((n) => (
            <line
              key={n.i}
              x1={n.nx}
              y1={n.botY}
              x2={n.nx}
              y2={n.topY}
              stroke={`url(#${streakGradId})`}
              strokeWidth={(n.i % 2 === 0 ? 3.2 : 2) * scale}
              strokeLinecap="round"
              opacity={n.op}
            />
          ))}
        </>
      );
    }

    // 2. KIỀU PHONG — Hàng Long Thập Bát Chưởng: roaring jagged dragon flame tongues + ground tremor rings
    case 'dragon_flame': {
      const flames = Array.from({ length: 9 }, (_, i) => {
        const u = (i - 4) / 4; // -1 .. +1
        const fx = cx + u * 168 * scale;
        const wave = Math.sin(frame * 0.28 + i * 1.45 + phase);
        const h = (175 + (1 - Math.abs(u) * 0.48) * 185 + wave * 34) * scale;
        const w = (36 + (1 - Math.abs(u) * 0.3) * 20) * scale;
        const sway = Math.cos(frame * 0.22 + i * 1.9) * 20 * scale;
        const midY = yStand - h * 0.52;
        const tipY = yStand - h;
        return {
          i,
          d: `M ${fx - w * 0.55} ${yStand + 8 * scale} Q ${fx - w * 0.65 + sway * 0.4} ${midY} ${fx + sway} ${tipY} Q ${fx + w * 0.65 + sway * 0.4} ${midY} ${fx + w * 0.55} ${yStand + 8 * scale} Z`,
          op: (0.28 + (1 - Math.abs(u) * 0.4) * 0.3) * eff,
        };
      });
      const shockP = ((frame * 1.8) % 36) / 36;
      return (
        <>
          {sharedDefs}
          {softHalo(175, 250, 210)}
          {/* Ground shockwave tremor rings */}
          <ellipse
            cx={cx}
            cy={yStand - 4 * scale}
            rx={(115 + shockP * 115) * scale}
            ry={(26 + shockP * 32) * scale}
            fill="none"
            stroke={palette.outer}
            strokeWidth={(5.5 - shockP * 4) * scale}
            opacity={(1 - shockP) * 0.72 * eff}
          />
          {/* Roaring flame tongues */}
          {flames.map((fl) => (
            <path
              key={fl.i}
              d={fl.d}
              fill={fl.i % 2 === 0 ? palette.outer : '#F27D35'}
              stroke={palette.inner}
              strokeWidth={1.6 * scale}
              opacity={fl.op}
            />
          ))}
        </>
      );
    }

    // 3. ĐOÀN DỰ — Lục Mạch Thần Kiếm: 6 crisp radiating meridian sword-qi rays + hexagonal crest
    case 'six_meridians': {
      const rayAngles = [-150, -120, -90, -60, -30, -165];
      const hexRot = frame * 0.9;
      return (
        <>
          {sharedDefs}
          {softHalo(160, 225, 200)}
          {/* Faint geometric hexagon meridian crest behind torso */}
          <g transform={`translate(${cx}, ${cy - 18 * scale})`} opacity={0.42 * eff}>
            <polygon
              points={polygonPoints(6, 148 * scale * pulse, hexRot)}
              fill="none"
              stroke={palette.outer}
              strokeWidth={3.5 * scale}
            />
            <polygon
              points={polygonPoints(6, 118 * scale, -hexRot * 0.8)}
              fill="none"
              stroke={palette.inner}
              strokeWidth={1.8 * scale}
              strokeDasharray={`${26 * scale} ${14 * scale}`}
            />
          </g>
          {/* 6 crisp meridian sword-qi fan rays */}
          {rayAngles.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const pulseLen = 210 + Math.sin(frame * 0.24 + idx * 1.1) * 38;
            const r1 = 68 * scale;
            const r2 = pulseLen * scale;
            const x1 = cx + Math.cos(rad) * r1;
            const y1 = cy - 10 * scale + Math.sin(rad) * r1;
            const x2 = cx + Math.cos(rad) * r2;
            const y2 = cy - 10 * scale + Math.sin(rad) * r2;
            const op = (0.48 + 0.34 * Math.sin(frame * 0.21 + idx * 1.4)) * eff;
            return (
              <g key={idx} opacity={op}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={palette.outer} strokeWidth={8 * scale} strokeLinecap="round" opacity={0.45} />
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={palette.inner} strokeWidth={2.8 * scale} strokeLinecap="round" />
              </g>
            );
          })}
        </>
      );
    }

    // 4. VÔ DANH THẦN TĂNG & NHẤT ĐĂNG — Phật Quang Khí Tường: 12-petal rotating lotus dharma halo + unbroken 3-foot dome
    case 'zen_lotus': {
      const headY = yStand - 270 * scale;
      const rot = frame * 0.55;
      const domeRx = 185 * scale * (0.98 + 0.03 * Math.sin(frame * 0.08));
      const domeRy = 232 * scale * (0.98 + 0.03 * Math.sin(frame * 0.08));
      return (
        <>
          {sharedDefs}
          {softHalo(175, 240, 210)}
          {/* Sacred 12-petal lotus dharma mandala behind head */}
          <g transform={`translate(${cx}, ${headY}) rotate(${rot.toFixed(2)})`} opacity={0.62 * eff}>
            <circle cx={0} cy={0} r={118 * scale} fill="none" stroke={palette.outer} strokeWidth={4.5 * scale} />
            <circle cx={0} cy={0} r={104 * scale} fill="none" stroke={palette.inner} strokeWidth={2 * scale} />
            <circle cx={0} cy={0} r={74 * scale} fill="none" stroke={palette.glow} strokeWidth={1.6 * scale} strokeDasharray={`${10 * scale} ${8 * scale}`} />
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d={`M 0 ${-76 * scale} Q ${14 * scale} ${-96 * scale} 0 ${-116 * scale} Q ${-14 * scale} ${-96 * scale} 0 ${-76 * scale} Z`}
                fill={palette.glow}
                stroke={palette.inner}
                strokeWidth={1.3 * scale}
                opacity={0.55}
                transform={`rotate(${i * 30})`}
              />
            ))}
          </g>
          {/* Smooth unbroken 3-foot protective qi dome */}
          <path
            d={`M ${cx - domeRx} ${yStand + 4 * scale} A ${domeRx} ${domeRy} 0 0 1 ${cx + domeRx} ${yStand + 4 * scale}`}
            fill="none"
            stroke={palette.outer}
            strokeWidth={9 * scale}
            opacity={0.34 * eff}
          />
          <path
            d={`M ${cx - domeRx} ${yStand + 4 * scale} A ${domeRx} ${domeRy} 0 0 1 ${cx + domeRx} ${yStand + 4 * scale}`}
            fill="none"
            stroke={palette.inner}
            strokeWidth={2.6 * scale}
            opacity={0.78 * eff}
          />
        </>
      );
    }

    // 5. QUÁCH TĨNH — Hàng Long / Cửu Âm Đại Khí: solid octagonal Bagua frame + 4 steadfast mountain qi pillars
    case 'mountain_qi': {
      const octRot = frame * 0.45;
      const pillars = [-135, -52, 52, 135];
      return (
        <>
          {sharedDefs}
          {softHalo(170, 240, 200)}
          {/* Steadfast octagonal frame behind torso */}
          <g transform={`translate(${cx}, ${cy - 20 * scale})`} opacity={0.52 * eff}>
            <polygon
              points={polygonPoints(8, 162 * scale * pulse, octRot)}
              fill="none"
              stroke={palette.outer}
              strokeWidth={5 * scale}
            />
            <polygon
              points={polygonPoints(8, 136 * scale, -octRot * 0.6)}
              fill="none"
              stroke={palette.inner}
              strokeWidth={2.2 * scale}
            />
          </g>
          {/* 4 vertical towering mountain pillars */}
          {pillars.map((dx, i) => {
            const h = (260 + Math.sin(frame * 0.12 + i * 1.5) * 32) * scale;
            const px = cx + dx * scale;
            return (
              <rect
                key={i}
                x={px - 10 * scale}
                y={yStand - h}
                width={20 * scale}
                height={h}
                rx={10 * scale}
                fill={`url(#${streakGradId})`}
                opacity={0.34 * eff}
              />
            );
          })}
        </>
      );
    }

    // 6. DƯƠNG QUÁ — Huyền Thiết Trọng Kiếm / Ám Nhiên: crashing sea-tide wave arcs + heavy storm streaks
    case 'heavy_surge': {
      const waveShift = (frame * 5.2) % 160;
      return (
        <>
          {sharedDefs}
          {softHalo(175, 240, 200)}
          {/* 3 heavy crashing tidal wave crests behind him */}
          {[0, 1, 2].map((i) => {
            const yBase = yStand - (75 + i * 85) * scale;
            const dir = i % 2 === 0 ? 1 : -1;
            const drift = Math.sin(frame * 0.14 + i * 1.8) * 24 * scale;
            const w = (188 - i * 16) * scale;
            return (
              <g key={i} opacity={(0.62 - i * 0.1) * eff}>
                <path
                  d={`M ${cx - w} ${yBase + 22 * scale} Q ${cx - w * 0.35 + drift} ${yBase - 46 * scale * dir}, ${cx + drift * 0.5} ${yBase} T ${cx + w} ${yBase - 18 * scale}`}
                  fill="none"
                  stroke={palette.outer}
                  strokeWidth={(11 - i * 2) * scale}
                  strokeLinecap="round"
                  opacity={0.55}
                />
                <path
                  d={`M ${cx - w} ${yBase + 22 * scale} Q ${cx - w * 0.35 + drift} ${yBase - 46 * scale * dir}, ${cx + drift * 0.5} ${yBase} T ${cx + w} ${yBase - 18 * scale}`}
                  fill="none"
                  stroke={palette.inner}
                  strokeWidth={(3.2 - i * 0.4) * scale}
                  strokeLinecap="round"
                />
              </g>
            );
          })}
          {/* Diagonal heavy storm-surge streaks */}
          {Array.from({ length: 6 }, (_, i) => {
            const sx = cx + ((i - 2.5) * 66) * scale;
            const prog = ((waveShift + i * 29) % 160) / 160;
            const sy = yStand - prog * 340 * scale;
            return (
              <line
                key={i}
                x1={sx - 36 * scale}
                y1={sy + 48 * scale}
                x2={sx + 36 * scale}
                y2={sy - 48 * scale}
                stroke={palette.glow}
                strokeWidth={3.4 * scale}
                strokeLinecap="round"
                opacity={Math.sin(prog * Math.PI) * 0.52 * eff}
              />
            );
          })}
        </>
      );
    }

    // 7. TRƯƠNG VÔ KỴ — Cửu Dương Thần Công & Càn Khôn: blazing 12-ray sun corona + Taiji dual rings
    case 'solar_taiji': {
      const sunY = yStand - 210 * scale;
      const sunRot = frame * 1.1;
      return (
        <>
          {sharedDefs}
          {softHalo(190, 235, 210)}
          {/* Blazing 12-ray sun corona behind torso */}
          <g transform={`translate(${cx}, ${sunY}) rotate(${sunRot.toFixed(2)})`} opacity={0.62 * eff}>
            <circle cx={0} cy={0} r={108 * scale * pulse} fill="none" stroke={palette.outer} strokeWidth={6 * scale} opacity={0.65} />
            <circle cx={0} cy={0} r={96 * scale * pulse} fill="none" stroke={palette.inner} strokeWidth={2.5 * scale} />
            {Array.from({ length: 12 }, (_, i) => {
              const longRay = i % 2 === 0;
              const tip = (longRay ? 196 : 158) * scale * pulse;
              const base = 104 * scale;
              const w = (longRay ? 16 : 11) * scale;
              return (
                <path
                  key={i}
                  d={`M ${-w} ${-base} L 0 ${-tip} L ${w} ${-base} Z`}
                  fill={longRay ? palette.outer : palette.inner}
                  opacity={longRay ? 0.58 : 0.76}
                  transform={`rotate(${i * 30})`}
                />
              );
            })}
          </g>
        </>
      );
    }

    // 8. CHU CHỈ NHƯỢC — Cửu Âm Bạch Cốt Trảo: eerie curved claw-slash wisps + spectral serpentine smoke
    case 'phantom_claw': {
      const clawWave = Math.sin(frame * 0.22 + phase) * 14 * scale;
      return (
        <>
          {sharedDefs}
          {softHalo(160, 230, 200)}
          {/* 5 curved ghostly claw-slash arcs behind her */}
          {[-2, -1, 0, 1, 2].map((slot) => {
            const side = slot < 0 ? -1 : 1;
            const offset = slot * 46 * scale;
            const op = (0.45 + 0.3 * Math.sin(frame * 0.25 + slot * 1.3)) * eff;
            return (
              <path
                key={slot}
                d={`M ${cx + offset - 55 * scale} ${yStand - 35 * scale} Q ${cx + offset + side * 42 * scale + clawWave} ${yStand - 210 * scale} ${cx + offset + side * 10 * scale} ${yStand - 385 * scale}`}
                fill="none"
                stroke={slot % 2 === 0 ? palette.inner : palette.outer}
                strokeWidth={(slot === 0 ? 5.5 : 3.8) * scale}
                strokeLinecap="round"
                opacity={op}
              />
            );
          })}
          {/* Jagged spectral lightning ring behind */}
          <path
            d={Array.from({ length: 13 }, (_, i) => {
              const t = i / 12;
              const a = Math.PI + t * Math.PI;
              const jag = (i % 2 === 0 ? 14 : -14) * scale * Math.sin(frame * 0.35 + i * 2);
              const px = cx + Math.cos(a) * (162 * scale + jag);
              const py = cy + Math.sin(a) * (140 * scale + jag);
              return `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
            }).join(' ')}
            fill="none"
            stroke={palette.inner}
            strokeWidth={2.6 * scale}
            opacity={0.65 * eff}
          />
        </>
      );
    }

    // 9. HOÀNG SAM NỮ TỬ — Cổ Mộ Phiêu Dải: graceful flowing S-curve silk ribbons + moonlit crescent behind head
    case 'silk_ribbon': {
      const sway1 = Math.sin(frame * 0.09 + phase) * 32 * scale;
      const sway2 = Math.cos(frame * 0.08 + phase) * 26 * scale;
      return (
        <>
          {sharedDefs}
          {softHalo(165, 235, 210)}
          {/* Delicate crescent moon halo behind head */}
          <g transform={`translate(${cx}, ${yStand - 272 * scale})`} opacity={0.55 * eff}>
            <path
              d={`M ${-78 * scale} ${-30 * scale} A ${88 * scale} ${88 * scale} 0 1 0 ${78 * scale} ${-30 * scale} A ${72 * scale} ${72 * scale} 0 1 1 ${-78 * scale} ${-30 * scale} Z`}
              fill={palette.inner}
            />
          </g>
          {/* 2 ultra-graceful wide silk ribbons billowing behind */}
          {[-1, 1].map((side) => (
            <g key={side} opacity={0.72 * eff}>
              <path
                d={`M ${cx - side * 40 * scale} ${yStand - 105 * scale} C ${cx + side * 185 * scale + sway1} ${yStand - 165 * scale}, ${cx + side * 235 * scale - sway2} ${yStand - 295 * scale}, ${cx + side * 115 * scale + sway1 * 0.6} ${yStand - 395 * scale}`}
                fill="none"
                stroke={palette.outer}
                strokeWidth={11 * scale}
                strokeLinecap="round"
                opacity={0.42}
              />
              <path
                d={`M ${cx - side * 40 * scale} ${yStand - 105 * scale} C ${cx + side * 185 * scale + sway1} ${yStand - 165 * scale}, ${cx + side * 235 * scale - sway2} ${yStand - 295 * scale}, ${cx + side * 115 * scale + sway1 * 0.6} ${yStand - 395 * scale}`}
                fill="none"
                stroke={palette.inner}
                strokeWidth={3.2 * scale}
                strokeLinecap="round"
              />
            </g>
          ))}
        </>
      );
    }

    // 10. LỆNH HỒ XUNG — Độc Cô Cửu Kiếm: crisscrossing calligraphic sword-slash strokes (vô chiêu)
    case 'nine_swords': {
      const slashes = [
        { x1: -185, y1: -320, x2: 165, y2: -85 },
        { x1: 180, y1: -340, x2: -170, y2: -105 },
        { x1: -200, y1: -190, x2: 195, y2: -245 },
        { x1: -120, y1: -390, x2: 125, y2: -45 },
        { x1: 135, y1: -385, x2: -135, y2: -55 },
        { x1: -175, y1: -95, x2: 175, y2: -335 },
      ];
      return (
        <>
          {sharedDefs}
          {softHalo(160, 225, 200)}
          {slashes.map((sl, i) => {
            const cycle = 28;
            const prog = ((frame * 1.4 + i * 5) % cycle) / cycle;
            const op = Math.sin(prog * Math.PI) * 0.72 * eff;
            const mx = cx + ((sl.x1 + sl.x2) * 0.5 + (i % 2 ? 18 : -18)) * scale;
            const my = yStand + ((sl.y1 + sl.y2) * 0.5 - 16) * scale;
            const d = `M ${cx + sl.x1 * scale} ${yStand + sl.y1 * scale} Q ${mx} ${my} ${cx + sl.x2 * scale} ${yStand + sl.y2 * scale}`;
            return (
              <g key={i} opacity={op}>
                <path d={d} fill="none" stroke={palette.outer} strokeWidth={7 * scale} strokeLinecap="round" opacity={0.45} />
                <path d={d} fill="none" stroke={palette.inner} strokeWidth={2.4 * scale} strokeLinecap="round" />
              </g>
            );
          })}
        </>
      );
    }

    // 11. ĐÔNG PHƯƠNG BẤT BẠI — Quỳ Hoa Bảo Điển: hyper-fast crisscrossing crimson/magenta needle threads
    case 'crimson_threads': {
      const threadColor = '#FF5B9A';
      const threadCore = '#FFE3F0';
      const threads = Array.from({ length: 8 }, (_, i) => {
        const yA = yStand - (45 + i * 44) * scale;
        const yB = yStand - (375 - i * 40) * scale;
        const jitter = Math.sin(frame * 0.55 + i * 2.3) * 28 * scale;
        const op = (0.42 + 0.42 * Math.abs(Math.sin(frame * 0.35 + i * 1.7))) * eff;
        return {
          i,
          d: `M ${cx - 210 * scale} ${yA} L ${cx + jitter} ${(yA + yB) * 0.5 + jitter * 0.4} L ${cx + 210 * scale} ${yB}`,
          op,
        };
      });
      return (
        <>
          {sharedDefs}
          {softHalo(165, 230, 200)}
          {threads.map((th) => (
            <g key={th.i} opacity={th.op}>
              <path d={th.d} fill="none" stroke={threadColor} strokeWidth={4.2 * scale} strokeLinecap="round" opacity={0.55} />
              <path d={th.d} fill="none" stroke={threadCore} strokeWidth={1.5 * scale} strokeLinecap="round" />
            </g>
          ))}
        </>
      );
    }

    // 12. THẠCH PHÁ THIÊN — Thái Huyền Kinh: rising cosmic double-helix qi vortex + star constellation lines
    case 'taixuan_vortex': {
      const steps = 26;
      const buildHelix = (phaseOff: number) =>
        Array.from({ length: steps }, (_, i) => {
          const t = i / (steps - 1);
          const y = yStand - t * 405 * scale;
          const r = (145 - t * 28) * scale;
          const x = cx + Math.sin(t * Math.PI * 3.4 - frame * 0.16 + phaseOff) * r;
          return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
        }).join(' ');
      const helixA = buildHelix(0);
      const helixB = buildHelix(Math.PI);
      return (
        <>
          {sharedDefs}
          {softHalo(175, 250, 205)}
          {/* Cosmic double helix */}
          <path d={helixA} fill="none" stroke={palette.outer} strokeWidth={9.5 * scale} strokeLinecap="round" opacity={0.45 * eff} />
          <path d={helixA} fill="none" stroke={palette.inner} strokeWidth={3.2 * scale} strokeLinecap="round" opacity={0.85 * eff} />
          <path d={helixB} fill="none" stroke={palette.glow} strokeWidth={7.5 * scale} strokeLinecap="round" opacity={0.38 * eff} />
          <path d={helixB} fill="none" stroke={palette.inner} strokeWidth={2.4 * scale} strokeLinecap="round" opacity={0.72 * eff} />
          {/* Constellation ring around shoulders */}
          <circle
            cx={cx}
            cy={cy - 15 * scale}
            r={164 * scale * pulse}
            fill="none"
            stroke={palette.glow}
            strokeWidth={2 * scale}
            strokeDasharray={`${6 * scale} ${16 * scale}`}
            opacity={0.55 * eff}
          />
        </>
      );
    }

    // 13. TRẦN GIA LẠC — Bách Hoa Thố Quyền: blooming 5-petal floral qi aura + gentle martial wind loops
    case 'petal_whirl': {
      const rot = frame * 0.9;
      return (
        <>
          {sharedDefs}
          {softHalo(160, 225, 200)}
          <g transform={`translate(${cx}, ${cy - 12 * scale}) rotate(${rot.toFixed(1)})`} opacity={0.48 * eff}>
            {Array.from({ length: 5 }, (_, i) => (
              <ellipse
                key={i}
                cx={0}
                cy={-96 * scale}
                rx={42 * scale}
                ry={74 * scale}
                fill="none"
                stroke={palette.outer}
                strokeWidth={4 * scale}
                transform={`rotate(${i * 72})`}
              />
            ))}
          </g>
        </>
      );
    }

    // 14. HỒ PHỈ & HỒ NHẤT ĐAO — Tuyết Sơn Đao Cương: crescent saber-qi blades + diagonal blizzard gusts
    case 'blizzard_saber': {
      const crescents = [
        { dx: -158, dy: -225, r: 92, rot: -32 },
        { dx: 158, dy: -215, r: 88, rot: 148 },
        { dx: -130, dy: -90, r: 74, rot: -55 },
        { dx: 136, dy: -310, r: 76, rot: 122 },
      ];
      return (
        <>
          {sharedDefs}
          {softHalo(168, 232, 200)}
          {/* Diagonal blizzard wind streaks */}
          {Array.from({ length: 6 }, (_, i) => {
            const prog = ((frame * 3.8 + i * 24) % 95) / 95;
            const sx = cx - 220 * scale + prog * 440 * scale;
            const sy = yStand - (40 + i * 62) * scale + prog * 55 * scale;
            return (
              <line
                key={i}
                x1={sx - 56 * scale}
                y1={sy - 18 * scale}
                x2={sx + 56 * scale}
                y2={sy + 18 * scale}
                stroke={palette.inner}
                strokeWidth={2.8 * scale}
                strokeLinecap="round"
                opacity={Math.sin(prog * Math.PI) * 0.62 * eff}
              />
            );
          })}
          {/* Sharp crescent saber-qi arcs */}
          {crescents.map((c, i) => {
            const bob = Math.sin(frame * 0.18 + i * 1.6) * 10 * scale;
            const r = c.r * scale;
            return (
              <path
                key={i}
                d={`M ${-r * 0.7} ${-r * 0.65} Q ${r * 0.35} 0 ${-r * 0.7} ${r * 0.65} Q ${r * 0.05} 0 ${-r * 0.7} ${-r * 0.65} Z`}
                fill={palette.inner}
                stroke={palette.outer}
                strokeWidth={2.5 * scale}
                opacity={(0.52 + 0.25 * Math.sin(frame * 0.2 + i)) * eff}
                transform={`translate(${(cx + c.dx * scale).toFixed(1)}, ${(yStand + c.dy * scale + bob).toFixed(1)}) rotate(${c.rot})`}
              />
            );
          })}
        </>
      );
    }

    // 15. MIÊU NHÂN PHƯỢNG — Miêu Gia Kiếm Pháp (Kim Diện Phật): noble vertical sword pillars + diamond guard crest
    case 'golden_sword': {
      const pillars = [
        { dx: -150, h: 280 },
        { dx: -82, h: 355 },
        { dx: 0, h: 405 },
        { dx: 82, h: 355 },
        { dx: 150, h: 280 },
      ];
      return (
        <>
          {sharedDefs}
          {softHalo(165, 240, 210)}
          {/* Symmetrical upright diamond guard crest */}
          <g transform={`translate(${cx}, ${cy - 18 * scale})`} opacity={0.55 * eff}>
            <polygon
              points={`0,${-178 * scale * pulse} ${145 * scale},0 0,${152 * scale} ${-145 * scale},0`}
              fill="none"
              stroke={palette.outer}
              strokeWidth={4.5 * scale}
            />
            <polygon
              points={`0,${-152 * scale} ${118 * scale},0 0,${126 * scale} ${-118 * scale},0`}
              fill="none"
              stroke={palette.inner}
              strokeWidth={2 * scale}
            />
          </g>
          {/* 5 stately vertical golden sword-qi pillars */}
          {pillars.map((p, i) => {
            const rise = Math.sin(frame * 0.14 + i * 0.9) * 18 * scale;
            const px = cx + p.dx * scale;
            const topY = yStand - (p.h * scale + rise);
            return (
              <g key={i} opacity={(0.46 + (i === 2 ? 0.16 : 0)) * eff}>
                <line x1={px} y1={yStand} x2={px} y2={topY} stroke={`url(#${streakGradId})`} strokeWidth={(i === 2 ? 7.5 : 4.5) * scale} strokeLinecap="round" />
                <polygon
                  points={`${px},${topY - 16 * scale} ${px + 6 * scale},${topY + 4 * scale} ${px - 6 * scale},${topY + 4 * scale}`}
                  fill={palette.inner}
                />
              </g>
            );
          })}
        </>
      );
    }
  }
  return <>{accentColor && null}</>;
};

/**
 * LAYER 3 (IN FRONT OF CHARACTER): Signature foreground wrapping arc + bespoke particles.
 */
export const renderVariantFrontLayer = (ctx: AuraRenderContext): React.ReactNode => {
  const { variant, frame, cx, cy, yStand, scale, phase, intensity, palette, seed, uid } = ctx;
  const eff = Math.min(1.4, intensity);
  const frontClipId = `qi-fclip-${uid}`;

  // Helper: single clean front-half wrapping ellipse arc
  const renderFrontArc = (
    rx: number,
    ry: number,
    tiltDeg: number,
    speed: number,
    yCenter: number,
    strokeW: number,
    dashFrac: [number, number] = [0.36, 0.64],
    strokeOuter = palette.outer,
    strokeInner = palette.inner,
  ) => {
    const arcId = `${Math.round(tiltDeg)}-${Math.round(rx)}-${Math.round(yCenter)}`;
    const perim = ellipsePerimeter(rx, ry);
    const offset = (frame * speed + random(`${seed}-fa-${arcId}`) * perim) % perim;
    const dash = `${(perim * dashFrac[0]).toFixed(1)} ${(perim * dashFrac[1]).toFixed(1)}`;
    return (
      <>
        <defs>
          <clipPath id={`${frontClipId}-${arcId}`}>
            <rect x={-rx - 30} y={0} width={(rx + 30) * 2} height={ry + 30} />
          </clipPath>
        </defs>
        <g
          transform={`translate(${cx}, ${yCenter}) rotate(${tiltDeg.toFixed(1)})`}
          clipPath={`url(#${frontClipId}-${arcId})`}
        >
          <ellipse
            cx={0}
            cy={0}
            rx={rx}
            ry={ry}
            fill="none"
            stroke={strokeOuter}
            strokeWidth={strokeW * scale}
            strokeLinecap="round"
            strokeDasharray={dash}
            strokeDashoffset={offset}
            opacity={0.55 * eff}
          />
          <ellipse
            cx={0}
            cy={0}
            rx={rx}
            ry={ry}
            fill="none"
            stroke={strokeInner}
            strokeWidth={Math.max(1.8, strokeW * 0.36) * scale}
            strokeLinecap="round"
            strokeDasharray={dash}
            strokeDashoffset={offset}
            opacity={0.92 * eff}
          />
        </g>
      </>
    );
  };

  switch (variant) {
    // 1. A THANH: single crisp wind arc + orbiting sharp bamboo leaves
    case 'bamboo_wind': {
      const leaves = Array.from({ length: 10 }, (_, i) => {
        const angle = frame * 0.065 + (i * Math.PI * 2) / 10 + phase;
        const orbitRx = (152 + (i % 3) * 22) * scale;
        const orbitRy = (48 + (i % 2) * 16) * scale;
        const py = yStand - (95 + ((i * 31) % 245)) * scale + Math.sin(angle) * orbitRy;
        const px = clearFace(cx + Math.cos(angle) * orbitRx, py, cx, yStand, scale);
        const rot = (angle * 180) / Math.PI + 32;
        const op = (0.55 + 0.35 * Math.sin(angle)) * eff;
        return renderBambooLeaf(i, px, py, (7.5 + (i % 3) * 2) * scale, rot, palette.glow, palette.inner, op);
      });
      return (
        <>
          {renderFrontArc(174 * scale, 48 * scale, -14, -10.5, cy + 28 * scale, 7, [0.32, 0.68])}
          {leaves}
        </>
      );
    }

    // 2. KIỀU PHONG: low blazing ring + fast rising hot embers & fiery sparks
    case 'dragon_flame': {
      const embers = Array.from({ length: 16 }, (_, i) => {
        const cycle = 52 + (i % 4) * 14;
        const prog = ((frame * 2.1 + random(`${seed}-em-${i}`) * cycle) % cycle) / cycle;
        const spread = (random(`${seed}-emx-${i}`) - 0.5) * 310 * scale;
        const py = yStand - (12 + prog * 395) * scale;
        const px = clearFace(cx + spread + Math.sin(frame * 0.18 + i * 2.1) * 16 * scale, py, cx, yStand, scale);
        const size = (4.2 + (i % 3) * 2.2) * scale * (1 - prog * 0.45);
        const op = Math.sin(prog * Math.PI) * 0.92 * eff;
        return i % 3 === 0 ? (
          <path key={i} d={star4Path(px, py, size * 1.6, 0.22)} fill={palette.inner} opacity={op} />
        ) : (
          <ellipse
            key={i}
            cx={px}
            cy={py}
            rx={size * 0.72}
            ry={size * 1.45}
            fill={i % 2 === 0 ? palette.inner : '#FF9A3C'}
            opacity={op}
          />
        );
      });
      return (
        <>
          {renderFrontArc(192 * scale, 44 * scale, 0, -11, yStand - 34 * scale, 9.5, [0.42, 0.58])}
          {embers}
        </>
      );
    }

    // 3. ĐOÀN DỰ: high-speed dual meridian orbit dashes + sharp diamond sword-sparks
    case 'six_meridians': {
      const glints = Array.from({ length: 12 }, (_, i) => {
        const cycle = 64 + (i % 3) * 18;
        const prog = ((frame * 1.9 + i * 11) % cycle) / cycle;
        const py = yStand - (40 + prog * 340) * scale;
        const px = clearFace(cx + (random(`${seed}-smx-${i}`) - 0.5) * 300 * scale, py, cx, yStand, scale);
        const sz = (7 + (i % 3) * 2.5) * scale;
        const op = Math.sin(prog * Math.PI) * 0.88 * eff;
        return (
          <polygon
            key={i}
            points={`${px},${py - sz * 1.4} ${px + sz * 0.48},${py} ${px},${py + sz * 1.4} ${px - sz * 0.48},${py}`}
            fill={palette.inner}
            stroke={palette.outer}
            strokeWidth={1.1 * scale}
            opacity={op}
          />
        );
      });
      return (
        <>
          {renderFrontArc(176 * scale, 46 * scale, -18, -14, cy + 16 * scale, 5.5, [0.22, 0.28])}
          {renderFrontArc(152 * scale, 38 * scale, 18, 13, cy + 44 * scale, 4.5, [0.18, 0.32])}
          {glints}
        </>
      );
    }

    // 4. VÔ DANH THẦN TĂNG & NHẤT ĐĂNG: serene unbroken golden-jade mist rim + slow floating luminous motes
    case 'zen_lotus': {
      const motes = Array.from({ length: 12 }, (_, i) => {
        const cycle = 130 + (i % 4) * 25;
        const prog = ((frame * 0.8 + random(`${seed}-zm-${i}`) * cycle) % cycle) / cycle;
        const py = yStand - (25 + prog * 365) * scale;
        const px = clearFace(cx + (random(`${seed}-zmx-${i}`) - 0.5) * 290 * scale + Math.sin(frame * 0.04 + i) * 10 * scale, py, cx, yStand, scale);
        const r = (3.4 + (i % 3) * 1.8) * scale;
        const op = Math.sin(prog * Math.PI) * 0.72 * eff;
        return <circle key={i} cx={px} cy={py} r={r} fill={i % 2 === 0 ? palette.inner : palette.glow} opacity={op} />;
      });
      return (
        <>
          {renderFrontArc(180 * scale, 42 * scale, 0, -4.5, yStand - 46 * scale, 6.5, [0.82, 0.18])}
          {motes}
        </>
      );
    }

    // 5. QUÁCH TĨNH: heavy horizontal grounded double ring + warm golden square/diamond sparks
    case 'mountain_qi': {
      const motes = Array.from({ length: 10 }, (_, i) => {
        const cycle = 85 + (i % 3) * 20;
        const prog = ((frame * 1.3 + i * 17) % cycle) / cycle;
        const py = yStand - (20 + prog * 340) * scale;
        const px = clearFace(cx + ((i - 4.5) * 34) * scale, py, cx, yStand, scale);
        const sz = (5.5 + (i % 2) * 2.5) * scale;
        return (
          <rect
            key={i}
            x={px - sz * 0.5}
            y={py - sz * 0.5}
            width={sz}
            height={sz}
            fill={palette.inner}
            opacity={Math.sin(prog * Math.PI) * 0.8 * eff}
            transform={`rotate(45 ${px} ${py})`}
          />
        );
      });
      return (
        <>
          {renderFrontArc(196 * scale, 44 * scale, 0, -6.5, yStand - 30 * scale, 8.5, [0.5, 0.5])}
          {renderFrontArc(166 * scale, 36 * scale, 0, 5.5, yStand - 75 * scale, 6, [0.42, 0.58])}
          {motes}
        </>
      );
    }

    // 6. DƯƠNG QUÁ: turbulent reverse pressure arc + spiraling sea-spray/qi droplets
    case 'heavy_surge': {
      const drops = Array.from({ length: 14 }, (_, i) => {
        const angle = -frame * 0.08 + i * 0.7 + phase;
        const r = (128 + (i % 4) * 22) * scale;
        const py = yStand - (50 + ((i * 29 + frame * 1.8) % 320)) * scale;
        const px = clearFace(cx + Math.cos(angle) * r, py, cx, yStand, scale);
        const sz = (4.5 + (i % 3) * 2) * scale;
        const op = (0.45 + 0.4 * Math.sin(frame * 0.16 + i)) * eff;
        return (
          <ellipse
            key={i}
            cx={px}
            cy={py}
            rx={sz * 1.4}
            ry={sz * 0.58}
            fill={i % 2 === 0 ? palette.inner : palette.glow}
            opacity={op}
            transform={`rotate(${-24 + (i % 3) * 14} ${px} ${py})`}
          />
        );
      });
      return (
        <>
          {renderFrontArc(188 * scale, 56 * scale, 16, 12, cy + 36 * scale, 10, [0.46, 0.54])}
          {drops}
        </>
      );
    }

    // 7. TRƯƠNG VÔ KỴ: interlocking Yin-Yang solar rings (gold + fiery crimson) + rising solar orbs
    case 'solar_taiji': {
      const orbs = Array.from({ length: 14 }, (_, i) => {
        const cycle = 68 + (i % 4) * 16;
        const prog = ((frame * 1.7 + i * 13) % cycle) / cycle;
        const py = yStand - (24 + prog * 375) * scale;
        const px = clearFace(cx + Math.sin(prog * Math.PI * 2 + i) * 138 * scale, py, cx, yStand, scale);
        const r = (4.8 + (i % 3) * 2.4) * scale;
        const op = Math.sin(prog * Math.PI) * 0.88 * eff;
        return (
          <g key={i} opacity={op}>
            <circle cx={px} cy={py} r={r * 1.65} fill={i % 2 === 0 ? '#FF8833' : palette.outer} opacity={0.35} />
            <circle cx={px} cy={py} r={r} fill={palette.inner} />
          </g>
        );
      });
      return (
        <>
          {renderFrontArc(182 * scale, 50 * scale, -18, -11, cy + 20 * scale, 8.5, [0.42, 0.58], '#F2884B', '#FFF3C4')}
          {renderFrontArc(182 * scale, 50 * scale, 18, 11, cy + 20 * scale, 7.5, [0.42, 0.58], '#FFD45E', '#FFFFFF')}
          {orbs}
        </>
      );
    }

    // 8. CHU CHỈ NHƯỢC: crackling jagged ghostly arc + drifting violet ghost-fire wisps
    case 'phantom_claw': {
      const wisps = Array.from({ length: 12 }, (_, i) => {
        const cycle = 74 + (i % 3) * 18;
        const prog = ((frame * 1.6 + i * 15) % cycle) / cycle;
        const py = yStand - (30 + prog * 355) * scale;
        const px = clearFace(cx + (random(`${seed}-pw-${i}`) - 0.5) * 280 * scale + Math.sin(frame * 0.2 + i * 2) * 22 * scale, py, cx, yStand, scale);
        const sz = (6 + (i % 3) * 2.5) * scale;
        const op = Math.sin(prog * Math.PI) * 0.84 * eff;
        return (
          <path
            key={i}
            d={`M ${px} ${py - sz * 1.6} Q ${px + sz * 0.9} ${py} ${px} ${py + sz} Q ${px - sz * 0.9} ${py} ${px} ${py - sz * 1.6} Z`}
            fill={i % 2 === 0 ? palette.inner : palette.outer}
            opacity={op}
          />
        );
      });
      // Jagged zigzag front claw-energy arc across lower torso
      const jagArc = Array.from({ length: 11 }, (_, i) => {
        const t = i / 10;
        const px = cx + (t - 0.5) * 320 * scale;
        const jag = (i % 2 === 0 ? 11 : -11) * scale * Math.sin(frame * 0.4 + i * 1.9);
        const py = cy + 48 * scale + Math.sin(t * Math.PI) * 38 * scale + jag;
        return `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
      }).join(' ');
      return (
        <>
          <path d={jagArc} fill="none" stroke={palette.outer} strokeWidth={6 * scale} opacity={0.55 * eff} />
          <path d={jagArc} fill="none" stroke={palette.inner} strokeWidth={2.2 * scale} opacity={0.9 * eff} />
          {wisps}
        </>
      );
    }

    // 9. HOÀNG SAM NỮ TỬ: single graceful sweeping silk ribbon across lower torso + delicate crescent glints
    case 'silk_ribbon': {
      const sway = Math.sin(frame * 0.1 + phase) * 24 * scale;
      const d = `M ${cx - 190 * scale} ${cy + 72 * scale + sway * 0.5} C ${cx - 65 * scale} ${cy + 122 * scale - sway * 0.4}, ${cx + 65 * scale} ${cy + 20 * scale + sway * 0.4}, ${cx + 195 * scale} ${cy + 62 * scale - sway * 0.5}`;
      const glints = Array.from({ length: 10 }, (_, i) => {
        const cycle = 100 + (i % 3) * 24;
        const prog = ((frame * 1.1 + i * 19) % cycle) / cycle;
        const py = yStand - (35 + prog * 350) * scale;
        const px = clearFace(cx + (random(`${seed}-sr-${i}`) - 0.5) * 310 * scale + Math.sin(frame * 0.08 + i) * 14 * scale, py, cx, yStand, scale);
        const sz = (7 + (i % 2) * 3) * scale;
        return <path key={i} d={star4Path(px, py, sz, 0.2)} fill={palette.inner} opacity={Math.sin(prog * Math.PI) * 0.85 * eff} />;
      });
      return (
        <>
          <path d={d} fill="none" stroke={palette.outer} strokeWidth={9 * scale} strokeLinecap="round" opacity={0.44 * eff} />
          <path d={d} fill="none" stroke={palette.inner} strokeWidth={2.8 * scale} strokeLinecap="round" opacity={0.88 * eff} />
          {glints}
        </>
      );
    }

    // 10. LỆNH HỒ XUNG: razor-thin diagonal sword-wind ring + elongated 4-point steel glints
    case 'nine_swords': {
      const sparks = Array.from({ length: 12 }, (_, i) => {
        const cycle = 56 + (i % 4) * 14;
        const prog = ((frame * 2.2 + i * 9) % cycle) / cycle;
        const py = yStand - (35 + prog * 350) * scale;
        const px = clearFace(cx + (random(`${seed}-ns-${i}`) - 0.5) * 310 * scale, py, cx, yStand, scale);
        const sz = (8.5 + (i % 3) * 3) * scale;
        return <path key={i} d={star4Path(px, py, sz, 0.16)} fill={palette.inner} opacity={Math.sin(prog * Math.PI) * 0.92 * eff} />;
      });
      return (
        <>
          {renderFrontArc(182 * scale, 46 * scale, -22, -13, cy + 28 * scale, 5.2, [0.28, 0.72])}
          {sparks}
        </>
      );
    }

    // 11. ĐÔNG PHƯƠNG BẤT BẠI: hyper-thin crimson silk threads + fluttering rose-crimson petals + needle glints
    case 'crimson_threads': {
      const petals = Array.from({ length: 12 }, (_, i) => {
        const cycle = 66 + (i % 4) * 15;
        const prog = ((frame * 2.0 + random(`${seed}-cp-${i}`) * cycle) % cycle) / cycle;
        const py = yStand - (25 + prog * 375) * scale;
        const px = clearFace(cx + (random(`${seed}-cpx-${i}`) - 0.5) * 320 * scale + Math.sin(frame * 0.16 + i * 1.9) * 24 * scale, py, cx, yStand, scale);
        const rot = frame * (i % 2 === 0 ? 5.5 : -4.8) + i * 42;
        const op = Math.sin(prog * Math.PI) * 0.88 * eff;
        return renderPetal(i, px, py, (6.5 + (i % 3) * 2) * scale, rot, i % 2 === 0 ? '#FF6CA8' : '#E83670', '#FFE4F0', op);
      });
      const zipY = cy + 36 * scale + Math.sin(frame * 0.35) * 18 * scale;
      return (
        <>
          <path
            d={`M ${cx - 195 * scale} ${zipY + 18 * scale} Q ${cx} ${zipY - 22 * scale} ${cx + 195 * scale} ${zipY - 8 * scale}`}
            fill="none"
            stroke="#FF5B9A"
            strokeWidth={4.2 * scale}
            opacity={0.62 * eff}
          />
          <path
            d={`M ${cx - 195 * scale} ${zipY + 18 * scale} Q ${cx} ${zipY - 22 * scale} ${cx + 195 * scale} ${zipY - 8 * scale}`}
            fill="none"
            stroke="#FFE6F2"
            strokeWidth={1.6 * scale}
            opacity={0.95 * eff}
          />
          {petals}
        </>
      );
    }

    // 12. THẠCH PHÁ THIÊN: double-tier vortex rings + twinkling cosmic constellation stars
    case 'taixuan_vortex': {
      const stars = Array.from({ length: 14 }, (_, i) => {
        const angle = frame * 0.055 + (i * Math.PI * 2) / 14 + phase;
        const r = (118 + (i % 3) * 36) * scale;
        const py = yStand - (42 + ((i * 33 + frame * 1.4) % 340)) * scale;
        const px = clearFace(cx + Math.cos(angle) * r, py, cx, yStand, scale);
        const sz = (6.5 + (i % 3) * 2.5) * scale;
        const twinkle = 0.5 + 0.5 * Math.sin(frame * 0.3 + i * 2.2);
        return <path key={i} d={star4Path(px, py, sz, 0.24)} fill={palette.inner} opacity={twinkle * 0.9 * eff} />;
      });
      return (
        <>
          {renderFrontArc(174 * scale, 40 * scale, -8, -12, yStand - 62 * scale, 7.5, [0.38, 0.62])}
          {renderFrontArc(152 * scale, 34 * scale, 8, 10.5, cy - 32 * scale, 6, [0.34, 0.66])}
          {stars}
        </>
      );
    }

    // 13. TRẦN GIA LẠC: gentle curved martial wind loop + swirling jade-ivory flower petals
    case 'petal_whirl': {
      const petals = Array.from({ length: 14 }, (_, i) => {
        const angle = frame * 0.06 + (i * Math.PI * 2) / 14 + phase;
        const py = yStand - (50 + ((i * 27 + frame * 1.1) % 315)) * scale + Math.sin(angle) * 28 * scale;
        const px = clearFace(cx + Math.cos(angle) * (145 + (i % 3) * 24) * scale, py, cx, yStand, scale);
        const rot = frame * 3.5 + i * 35;
        const op = (0.55 + 0.35 * Math.sin(angle)) * eff;
        return renderPetal(i, px, py, (6.5 + (i % 2) * 2.5) * scale, rot, i % 2 === 0 ? palette.inner : palette.glow, palette.outer, op);
      });
      return (
        <>
          {renderFrontArc(172 * scale, 48 * scale, -10, -8.5, cy + 28 * scale, 6.5, [0.4, 0.6])}
          {petals}
        </>
      );
    }

    // 14. HỒ PHỈ & HỒ NHẤT ĐAO: sweeping front saber-qi crescent + swirling 6-point snow crystals
    case 'blizzard_saber': {
      const flakes = Array.from({ length: 12 }, (_, i) => {
        const cycle = 78 + (i % 4) * 18;
        const prog = ((frame * 1.9 + random(`${seed}-sf-${i}`) * cycle) % cycle) / cycle;
        const py = yStand - (380 - prog * 340) * scale;
        const px = clearFace(cx + (random(`${seed}-sfx-${i}`) - 0.5) * 320 * scale + prog * 70 * scale, py, cx, yStand, scale);
        const rot = frame * (i % 2 === 0 ? 3.2 : -2.8) + i * 28;
        const op = Math.sin(prog * Math.PI) * 0.9 * eff;
        return renderSnowflake(i, px, py, (6.2 + (i % 3) * 2.2) * scale, rot, palette.inner, op);
      });
      const sweepOffset = Math.sin(frame * 0.16 + phase) * 18 * scale;
      return (
        <>
          <path
            d={`M ${cx - 184 * scale} ${cy + 62 * scale + sweepOffset} Q ${cx} ${cy + 106 * scale} ${cx + 188 * scale} ${cy + 26 * scale - sweepOffset}`}
            fill="none"
            stroke={palette.outer}
            strokeWidth={8.5 * scale}
            strokeLinecap="round"
            opacity={0.55 * eff}
          />
          <path
            d={`M ${cx - 184 * scale} ${cy + 62 * scale + sweepOffset} Q ${cx} ${cy + 106 * scale} ${cx + 188 * scale} ${cy + 26 * scale - sweepOffset}`}
            fill="none"
            stroke={palette.inner}
            strokeWidth={3 * scale}
            strokeLinecap="round"
            opacity={0.92 * eff}
          />
          {flakes}
        </>
      );
    }

    // 15. MIÊU NHÂN PHƯỢNG: noble horizontal gold sword-guard ring + crisp vertical golden glints
    case 'golden_sword': {
      const glints = Array.from({ length: 12 }, (_, i) => {
        const cycle = 82 + (i % 3) * 18;
        const prog = ((frame * 1.4 + i * 13) % cycle) / cycle;
        const py = yStand - (30 + prog * 355) * scale;
        const px = clearFace(cx + ((i - 5.5) * 28) * scale, py, cx, yStand, scale);
        const sz = (7.5 + (i % 3) * 2.5) * scale;
        return <path key={i} d={star4Path(px, py, sz, 0.2)} fill={palette.inner} opacity={Math.sin(prog * Math.PI) * 0.9 * eff} />;
      });
      return (
        <>
          {renderFrontArc(176 * scale, 38 * scale, 0, -8, cy + 36 * scale, 7, [0.46, 0.54])}
          {glints}
        </>
      );
    }
  }
};
