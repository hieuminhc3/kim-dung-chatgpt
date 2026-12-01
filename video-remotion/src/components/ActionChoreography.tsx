import React from 'react';
import { Easing, interpolate } from 'remotion';
import { ARCHETYPE_PIVOTS, STAGE_CHARACTER_SCALE, type CharacterArchetype } from '../config/characterAnimations';

export type Point = { x: number; y: number };
export type HandGesture = Point & { rotation: number };
export type MotionKey = [frame: number, step: number, rise: number, handX: number, handY: number, rotation: number];

export const actionEase = Easing.inOut(Easing.cubic);
export const settle = Easing.out(Easing.cubic);
export const ramp = (
  frame: number, at: number[], values: number[], easing: (value: number) => number = Easing.linear,
) => interpolate(frame, at, values, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

export function actionPose(frame: number, keys: readonly MotionKey[]) {
  const times = keys.map(([time]) => time);
  const value = (column: 1 | 2 | 3 | 4 | 5) => ramp(frame, times, keys.map((key) => key[column]), actionEase);
  return {
    step: value(1),
    rise: value(2),
    hand: { x: value(3), y: value(4), rotation: value(5) },
  };
}

type RigPlacement = {
  x: number; yStand: number; scale: number; hand: HandGesture;
  archetype: CharacterArchetype; flipX?: boolean;
};

export function handPoint({ x, yStand, scale, hand, archetype, flipX }: RigPlacement): Point {
  const { handFront, groundShadow } = ARCHETYPE_PIVOTS[archetype];
  const s = scale * STAGE_CHARACTER_SCALE;
  return {
    x: x + (flipX ? -1 : 1) * (handFront[0] - groundShadow[0] + hand.x) * s,
    y: yStand + (handFront[1] - groundShadow[1] + hand.y) * s,
  };
}

export function weaponPoint(rig: RigPlacement, reach: number): Point {
  const pivot = handPoint(rig);
  const s = rig.scale * STAGE_CHARACTER_SCALE;
  // The painted prop axis is rotated by 28 degrees on the rig artboard.
  const angle = (28 + rig.hand.rotation) * Math.PI / 180;
  return {
    x: pivot.x + (rig.flipX ? -1 : 1) * Math.sin(angle) * reach * s,
    y: pivot.y - Math.cos(angle) * reach * s,
  };
}

export const ActionLayer: React.FC<React.PropsWithChildren> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
    {children}
  </svg>
);

const pathThrough = (points: Point[]) => points.map(({ x, y }, index) =>
  `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

export const WeaponTrail: React.FC<{
  frame: number; start: number; end: number; sample: (frame: number, reach: number) => Point;
  reach: number; width: number; color: string; core: string; decay?: number;
}> = ({ frame, start, end, sample, reach, width, color, core, decay = 9 }) => {
  const gradient = React.useId();
  if (frame < start + 1 || frame >= end + decay) return null;
  const head = Math.min(frame, end);
  const tail = Math.max(start, frame - decay);
  const times = Array.from({ length: 15 }, (_, index) => tail + (head - tail) * index / 14);
  const edge = times.map((at) => sample(at, reach));
  const inside = times.map((at, index) => {
    const t = index / 14;
    return sample(at, reach - width * Math.sin(Math.PI * t) * (0.55 + t * 0.70));
  }).reverse();
  const echo = times.map((at, index) => sample(at - 1.25, reach - width * (0.33 + index / 70)));
  const opacity = ramp(frame, [start, start + 2, end, end + decay], [0, 0.9, 0.85, 0]);
  const first = edge[0];
  const last = edge[edge.length - 1];
  const ribbon = `${pathThrough(edge)} ${pathThrough(inside).replace('M', 'L')}Z`;

  return (
    <g opacity={opacity}>
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1={first.x} y1={first.y} x2={last.x} y2={last.y}>
          <stop stopColor={color} stopOpacity={0.10} />
          <stop offset={0.6} stopColor={color} stopOpacity={0.84} />
          <stop offset={1} stopColor={core} stopOpacity={0.90} />
        </linearGradient>
      </defs>
      <path d={pathThrough(echo.slice(1, 12))} fill="none" stroke={color} strokeWidth={width * 0.14 + 2}
        strokeLinecap="round" opacity={0.26} />
      <path d={pathThrough(edge.slice(3))} fill="none" stroke={color} strokeWidth={width * 0.34 + 4}
        strokeLinecap="round" opacity={0.17} />
      <path d={ribbon} fill={`url(#${gradient})`} stroke="#3E1D10" strokeOpacity={0.35} strokeWidth={2.2} strokeLinejoin="round" />
      <path d={pathThrough(edge.slice(5))} fill="none" stroke={core} strokeWidth={width * 0.075 + 2}
        strokeLinecap="round" opacity={0.94} />
    </g>
  );
};

export const GroundSweep: React.FC<{ age: number; x: number; y: number; direction?: number; color: string }>
= ({ age, x, y, direction = 1, color }) => {
  if (age < 0 || age >= 28) return null;
  const progress = age / 28;
  return (
    <g transform={`translate(${x} ${y}) scale(${direction} 1)`} opacity={0.76 * Math.sin(Math.PI * progress) ** 0.8}>
      <path d={`M${110 * progress} 0 Q${65 + 210 * progress} ${-39 * progress} ${177 + 242 * progress} -3`}
        fill="none" stroke={color} strokeWidth={5 - progress * 3} strokeLinecap="round" />
      {Array.from({ length: 7 }, (_, i) => (
        <ellipse key={i} cx={(46 + i * 25) * progress} cy={-Math.sin(progress * Math.PI) * (14 + 7 * (i % 3))}
          rx={(3 + (i % 3) * 2) * (1 + progress)} ry={2 + (i % 3)} fill={color} />
      ))}
    </g>
  );
};
