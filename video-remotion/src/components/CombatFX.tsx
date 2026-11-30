import React from 'react';
import { random } from 'remotion';
import { ActionLayer, ramp, settle, type Point } from './ActionChoreography';

export const strikeZoom = (age: number, amount = 0.10, hold = 2) =>
  ramp(age, [-12, -4, 0, hold, hold + 18], [0, amount * 0.24, amount, amount, 0], settle);

export const ChargeAura: React.FC<Point & {
  age: number;
  color: string;
  width?: number;
  strength?: number;
  reverse?: boolean;
}> = ({ x, y, age, color, width = 186, strength = 1, reverse }) => {
  const glow = React.useId();
  if (age < -33 || age > 14) return null;

  const weight = ramp(age, [-33, -21, -6, 0, 14], [0, 0.27, 0.86, 0.95, 0]) * strength;
  const rotation = (reverse ? -1 : 1) * age * 5;
  const spread = ramp(age, [-33, -3, 14], [1.08, 0.72, 1.36], settle);

  return (
    <g transform={`translate(${x} ${y}) scale(${width / 186 * spread})`} opacity={weight}>
      <defs>
        <radialGradient id={glow}>
          <stop stopColor={color} stopOpacity={0.44} />
          <stop offset={0.48} stopColor={color} stopOpacity={0.17} />
          <stop offset={1} stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse rx={230} ry={130} fill={`url(#${glow})`} style={{ mixBlendMode: 'screen' }} />
      {[0, 1, 2].map((index) => (
        <g key={index} transform={`rotate(${(index - 1) * 16}) scale(1 ${0.78 + index * 0.16})`}
          opacity={0.66 + index * 0.10}>
          <ellipse rx={196 - index * 20} ry={49 + index * 8} fill="none" stroke="#3E1D10" strokeWidth={7}
            pathLength={100} strokeDasharray={`${32 + index * 8} 68`} strokeDashoffset={rotation / 2 + index * 31} opacity={0.49} />
          <ellipse rx={196 - index * 20} ry={49 + index * 8} fill="none" stroke={color} strokeWidth={4.8}
            pathLength={100} strokeDasharray={`${32 + index * 8} 68`} strokeDashoffset={rotation / 2 + index * 31} />
          <ellipse rx={196 - index * 20} ry={49 + index * 8} fill="none" stroke="#FFF1CD" strokeWidth={1.6}
            pathLength={100} strokeDasharray="17 83" strokeDashoffset={rotation / 2 + index * 29} opacity={0.85} />
        </g>
      ))}
      {Array.from({ length: 12 }, (_, index) => {
        const angle = index * 2.39996 + rotation * Math.PI / 180;
        const radius = 118 + random(`aura-${index}`) * 76;
        const size = 2 + 2.6 * random(`aura-size-${index}`);
        return <circle key={index} cx={Math.cos(angle) * radius} cy={Math.sin(angle) * radius * 0.36 - 14}
          r={size} fill={index % 3 ? color : '#FFF1CD'} opacity={0.55 + 0.35 * Math.cos(angle)} />;
      })}
    </g>
  );
};

export const EnergyWake: React.FC<{
  from: Point;
  to: Point;
  age: number;
  color: string;
  core?: string;
  speed?: number;
  size?: number;
  bend?: number;
}> = ({ from, to, age, color, core = '#FFF1CD', speed = 13, size = 18, bend = 36 }) => {
  if (age < 0 || age >= speed + 15) return null;

  const head = ramp(age, [0, speed], [0, 1], settle);
  const tail = ramp(age, [3, speed + 11], [0, 1], settle);
  const opacity = ramp(age, [0, 2, speed, speed + 15], [0.63, 1, 0.82, 0]);
  const point = (t: number, lift: number) => ({
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t - 4 * t * (1 - t) * lift,
  });
  const start = point(tail, bend);
  const end = point(head, bend);
  const span = head - tail;
  const mid = point((head + tail) / 2, bend);
  const path = `M${start.x} ${start.y} Q${mid.x} ${mid.y - bend * span} ${end.x} ${end.y}`;
  const flare = size * ramp(age, [0, 3, speed + 12], [0.7, 1, 0.2]);

  return (
    <g opacity={opacity}>
      <path d={path} fill="none" stroke="#3E1D10" strokeWidth={flare * 0.74 + 2} strokeLinecap="round" opacity={0.42} />
      <path d={path} fill="none" stroke={color} strokeWidth={flare * 2.2} strokeLinecap="round" opacity={0.2} />
      <path d={path} fill="none" stroke={color} strokeWidth={flare * 0.73} strokeLinecap="round" />
      <path d={path} fill="none" stroke={core} strokeWidth={flare * 0.25 + 1} strokeLinecap="round" />
      <ellipse cx={end.x} cy={end.y} rx={flare * 0.82} ry={flare * 0.40} fill={core} />
    </g>
  );
};

export const ImpactBloom: React.FC<Point & {
  age: number;
  color: string;
  radius?: number;
  strength?: number;
}> = ({ x, y, age, color, radius = 118, strength = 1 }) => {
  const gradient = React.useId();
  if (age < 0 || age >= 21) return null;

  const decay = ramp(age, [0, 2, 9, 21], [0.72, 1, 0.46, 0], settle) * strength;
  const reach = radius * ramp(age, [0, 4, 21], [0.48, 0.9, 1.45], settle);
  const ring = radius * ramp(age, [0, 4, 21], [0.14, 0.45, 1.12], settle);

  return (
    <g transform={`translate(${x} ${y})`} opacity={decay}>
      <defs>
        <radialGradient id={gradient}>
          <stop stopColor="#FFF4D5" stopOpacity={0.9} />
          <stop offset={0.18} stopColor={color} stopOpacity={0.69} />
          <stop offset={0.62} stopColor={color} stopOpacity={0.17} />
          <stop offset={1} stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse rx={reach} ry={reach * 0.74} fill={`url(#${gradient})`} style={{ mixBlendMode: 'screen' }} />
      <ellipse rx={ring} ry={ring * 0.51} fill="none" stroke={color} strokeWidth={3.3} opacity={0.56} />
      <path d={`M${-reach * 0.8} 1 Q-16 -3 0 -6 Q12 0 ${reach * 0.85} 1 Q14 4 0 7 Q-13 4 ${-reach * 0.8} 1Z`}
        fill="#FFF4D5" stroke="#3E1D10" strokeWidth={1} opacity={0.72} />
    </g>
  );
};

export const CannonDischarge: React.FC<Point & { age: number }> = ({ x, y, age }) => {
  if (age < 0 || age >= 43) return null;
  const wave = ramp(age, [0, 4, 23], [0.1, 0.44, 1], settle);
  const flight = ramp(age, [0, 7], [0, 1], settle);

  return (
    <ActionLayer>
      <g transform={`translate(${x} ${y})`}>
        <ImpactBloom x={0} y={0} age={age} color="#F5B95C" radius={162} />
        <EnergyWake from={{ x: 0, y: 0 }} to={{ x: 425, y: -87 }} age={age}
          color="#D88A4A" core="#F3BB79" speed={7} size={15} bend={13} />
        {age <= 7 && <circle cx={425 * flight} cy={-87 * flight - 52 * flight * (1 - flight)}
          r={9 - 3 * flight} fill="#493A37" stroke="#F6BC72" strokeWidth={2.3} opacity={1 - 0.56 * flight} />}
        {Array.from({ length: 8 }, (_, index) => {
          const t = age - index * 1.25;
          const opacity = ramp(t, [0, 5, 34], [0, 0.33, 0]);
          const drift = 20 + index * 19 + Math.max(0, t) * (4.2 + random(index + 3) * 2.5);
          return <ellipse key={index} cx={drift} cy={-index * 12 - wave * 29}
            rx={35 + index * 5 + wave * 48} ry={24 + index * 3 + wave * 20}
            fill={index % 2 ? '#C7AC91' : '#8C7772'} opacity={opacity} />;
        })}
      </g>
    </ActionLayer>
  );
};
