import React from 'react';
import { interpolate, random } from 'remotion';

const ink = '#3e1d10';
const gold = '#efad43';
const shadow = '#ad5a25';
const ivory = '#fff0bc';
const layer = { position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' } as const;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

type Point = { x: number; y: number };
type EffectOrigin = Point & { age: number };
const xy = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

export const DragonPalmCharge: React.FC<EffectOrigin & { charge: number }> = ({ age, x, y, charge }) => {
  const spread = 1.48 - charge * 0.65;

  return (
    <svg width={1920} height={1080} style={layer}>
      <g transform={`translate(${x} ${y})`} opacity={charge}>
        {[0, 1, 2].map((ribbon) => (
          <g key={ribbon} transform={`rotate(${age * (5 + ribbon) + ribbon * 112}) scale(${spread})`}>
            <path d="M-77 31C-59 1-19-31 29-26Q58-23 73-3C42-25-4-11-32 4Z"
              fill={ribbon === 0 ? shadow : gold} stroke={ink} strokeWidth={1.6} />
            <path d="M-60 15Q5-32 57-13" fill="none" stroke={ivory} strokeWidth={2.6} strokeLinecap="round" />
            <path d="M82 5l7 1-4 4-7-1Z" fill={ivory} />
          </g>
        ))}
        <path d="M-23 8Q-23-14 4-21L-1-12Q30-14 23 9Q17 25-5 25L2 16Q-12 24-23 8Z"
          fill={gold} stroke={ink} strokeWidth={2.5} transform={`scale(${charge})`} />
        <path d="M-16 8Q-17-7 12-12L8-5Q24-2 14 10Q1 18-16 8Z"
          fill={ivory} transform={`rotate(${age * 9}) scale(${charge})`} />
      </g>
    </svg>
  );
};

function flightPoint(distance: number, age: number): Point {
  const wave = Math.sin(distance * 10 - age * 0.19) * Math.min(distance * 6, 1);
  return {
    x: distance * 564,
    y: -222 * distance - 85 * Math.sin(distance * Math.PI / 2) + wave * 51,
  };
}

function flightSection(distance: number, age: number) {
  const point = flightPoint(distance, age);
  const before = flightPoint(distance - 0.001, age);
  const after = flightPoint(distance + 0.001, age);
  const tangent = Math.atan2(after.y - before.y, after.x - before.x);
  return {
    point,
    angle: tangent * 180 / Math.PI,
    normal: { x: -Math.sin(tangent), y: Math.cos(tangent) },
  };
}

function offset({ point, normal }: ReturnType<typeof flightSection>, width: number): Point {
  return { x: point.x + normal.x * width, y: point.y + normal.y * width };
}

function contour(upper: Point[], lower: Point[]) {
  return `M${[...upper, ...lower.slice().reverse()].map(xy).join('L')}Z`;
}

const DragonHead: React.FC = () => (
  <g stroke={ink} strokeLinejoin="round" strokeLinecap="round">
    {/* Far whisker, antlers, and swept mane. */}
    <path d="M102-5C132-27 146-50 173-45Q186-43 189-31" fill="none" stroke={shadow} strokeWidth={5} />
    <path d="M22-29Q12-59-11-72L-31-81-17-61-43-66Q-51-70-54-83L-59-74Q-57-54-25-51L-19-33Z"
      fill={ivory} strokeWidth={3} />
    <path d="M17-25Q-3-45-35-48L-18-29Q-44-33-70-25L-46-13Q-67-8-83 8L-53 6-73 24Q-38 34-18 20L12 24Z"
      fill={shadow} strokeWidth={3.4} />
    <path d="M-55-25Q-25-29-9-14M-67 8Q-38-7-15 3M-55 20Q-31 16-18 10"
      fill="none" stroke={gold} strokeWidth={4} />
    {/* Lower jaw, mouth opening, and near cheek. */}
    <path d="M12 12Q31 16 59 33L103 17 123 20Q117 31 96 38L68 54Q45 63 21 45L-11 21Z"
      fill={shadow} strokeWidth={3.4} />
    <path d="M41 31Q55 40 68 40L106 23Q86 47 66 51Q50 52 35 41Z" fill={gold} strokeWidth={1.8} />
    <path d="M32 10L60 9 106 8 113 18 67 42Q52 43 32 27Z" fill={ink} strokeWidth={2} />
    <path d="M68 16l13-3-9 18ZM95 13l11-5-4 14ZM74 38l6-12 5 7Z" fill={ivory} strokeWidth={1.5} />
    <path d="M-20-23Q-4-44 17-39L38-32 48-22 69-20 82-28Q106-36 128-21L138-12
      Q140 3 124 9L104 11Q89 9 78 17L59 21Q47 19 35 13L30 25Q14 39-9 27L-30 14Q-14 2-20-23Z"
      fill={gold} strokeWidth={3.8} />
    <path d="M-26 11Q-10 1-5-16L8-13 11 5 26 11 30 23Q15 35-6 26Z" fill={shadow} stroke="none" />
    <path d="M54-15Q67-11 83-19Q113-27 130-17L137-10Q119-15 107-9L88-4 68-4Z"
      fill={ivory} stroke="none" />
    <path d="M17 17Q9 16 5 9M34 5l11 6M91-8l8-3M105-13q6-5 13-1"
      fill="none" stroke={shadow} strokeWidth={3} />
    {/* The brow breaks the silhouette above the narrow eye. */}
    <path d="M5-28Q15-34 28-24L44-18 55-20 47-9Q32-8 22-15L8-13Z"
      fill={shadow} strokeWidth={2.4} />
    <path d="M24-16Q34-21 47-15Q39-5 29-9Z" fill={ivory} strokeWidth={1.7} />
    <path d="M38-17l-4 8 7-4Z" fill={ink} strokeWidth={1.2} />
    <path d="M14-25Q22-28 34-19" fill="none" stroke={ivory} strokeWidth={2.6} />
    <path d="M111-12q7-4 12 1" fill="none" strokeWidth={3.2} />
    <path d="M4-34Q-11-41-17-56L-35-68Q-44-75-36-92L-29-78-15-72-14-89Q-11-101-3-104
      L-6-87-4-64Q2-51 18-42Z" fill={ivory} strokeWidth={3.3} />
    <path d="M111 2C145-8 150 32 180 30Q189 29 195 21M105 7C129 11 129 47 149 53"
      fill="none" stroke={shadow} strokeWidth={5.6} />
    <path d="M111 2C145-8 150 32 180 30Q189 29 195 21M105 7C129 11 129 47 149 53"
      fill="none" stroke={ivory} strokeWidth={2.4} />
  </g>
);

const sparks = Array.from({ length: 16 }, (_, index) => ({
  delay: random(`palm-delay-${index}`) * 5,
  direction: (random(`palm-angle-${index}`) - 0.55) * 2.75,
  speed: 6 + random(`palm-speed-${index}`) * 14,
  size: 4 + random(`palm-size-${index}`) * 10,
}));

export const DragonPalmRelease: React.FC<EffectOrigin & { duration: number }> = ({ age, x, y, duration }) => {
  const travel = interpolate(age, [0, 2, 5, 13, 24, duration], [0, 0, 0.13, 0.52, 0.87, 1], clamp);
  const size = interpolate(age, [0, 2, 8, 19, duration], [0.09, 0.18, 0.68, 1, 1.04], clamp);
  const dragonOpacity = interpolate(age, [0, 2, 6, 21, duration], [0, 0.62, 1, 1, 0], clamp);
  const flash = interpolate(age, [0, 2, 5, 11], [0.98, 1, 0.56, 0], clamp);
  const ring = interpolate(age, [0, 4, 16], [0.27, 0.72, 1.4], clamp);
  const ringOpacity = interpolate(age, [0, 2, 16], [0.66, 0.87, 0], clamp);
  const tail = Math.max(0, travel - 0.65);
  const sections = Array.from({ length: 37 }, (_, index) => {
    const t = index / 36;
    const section = flightSection(tail + (travel - tail) * t, age);
    const width = 34 * size * Math.sin(t * Math.PI * 0.64) ** 0.85;
    return { ...section, width };
  });
  const { point: head, angle } = sections[36];
  const headAngle = Math.min(5, Math.max(-36, angle));
  const belly = sections.map((part) => offset(part, part.width * 0.32));
  const back = sections.map((part) => offset(part, -part.width));
  const lower = sections.map((part) => offset(part, part.width));
  const trail = interpolate(age, [0, 5, 22, duration], [0, 0.8, 0.67, 0], clamp);

  return (
    <svg width={1920} height={1080} style={layer}>
      <g transform={`translate(${x} ${y})`}>
        <g opacity={trail}>
          {[0, 1, 2].map((index) => {
            const lead = Math.max(0, travel - 0.06 - index * 0.1);
            const end = flightPoint(lead, age - 2);
            const lift = -28 - index * 24;
            return <path key={index}
              d={`M${end.x * 0.12} ${index * 8} Q${end.x * 0.55} ${end.y * 0.2 + lift} ${end.x} ${end.y + 29 + index * 16}
                Q${end.x * 0.67} ${end.y * 0.28 + lift + 10} ${end.x * 0.12} ${index * 8}Z`}
              fill={index === 1 ? gold : ivory} opacity={0.65 - index * 0.12} />;
          })}
        </g>
        <g transform={`rotate(28) scale(${ring})`} opacity={ringOpacity}>
          <path d="M12-107A31 112 0 0 1 16 96M-18 86A31 112 0 0 1-20-84"
            stroke={shadow} strokeWidth={7} fill="none" />
          <path d="M12-107A31 112 0 0 1 16 96M-18 86A31 112 0 0 1-20-84"
            stroke={ivory} strokeWidth={3} fill="none" />
          <path d="M39-76A38 138 0 0 1 42 63M-28 93A38 138 0 0 1-35-46"
            stroke={gold} strokeWidth={2.6} fill="none" />
        </g>
        {travel > 0 && (
          <g opacity={dragonOpacity} strokeLinejoin="round">
            {[{ start: 2, end: 23, side: -1 }, { start: 9, end: 33, side: 1 }].map(({ start, end, side }) => {
              const wake = sections.slice(start, end).map((part, index) => {
                const t = index / (end - start - 1);
                const gap = (21 + 10 * Math.sin(index * 0.21 - age * 0.19)) * size;
                return { part, center: side * (part.width + gap), width: 4.6 * size * Math.sin(t * Math.PI) };
              });
              return <path key={side}
                d={contour(wake.map(({ part, center, width }) => offset(part, center - width)),
                  wake.map(({ part, center, width }) => offset(part, center + width)))}
                fill={side === -1 ? gold : ivory} opacity={0.62} />;
            })}
            {sparks.slice(0, 7).map(({ delay, direction, size: sparkSize }, index) => {
              const drift = (age * (0.038 + delay * 0.003) + index / 7) % 1;
              const part = sections[Math.round(32 * (1 - drift))];
              const side = index % 2 === 0 ? -1 : 1;
              const mote = offset(part, side * (part.width + (20 + drift * 44) * size));
              return <path key={index}
                d={`M${-sparkSize} 0L0 -2.8 ${sparkSize * 0.56} 0 0 2.8Z`}
                transform={`translate(${xy(mote)}) rotate(${part.angle + direction * 25}) scale(${size})`}
                fill={index % 3 === 0 ? gold : ivory} opacity={0.89 * Math.sin(drift * Math.PI)} />;
            })}
            {sections.filter((_, index) => index >= 12 && index <= 32 && index % 4 === 0)
              .map((part, index) => {
                const crest = offset(part, -part.width + 3 * size);
                return <path key={index} transform={`translate(${xy(crest)}) rotate(${part.angle}) scale(${size})`}
                  d="M-23 8Q-19-5-36-19Q-18-17-9-9L-13-24Q3-19 14 0L17 8Z"
                  fill={shadow} stroke={ink} strokeWidth={2.5} />;
              })}
            <path d={contour(back, lower)} fill={gold} stroke={ink} strokeWidth={3.2 * size} />
            <path d={contour(belly, lower)} fill={ivory} />
            <path d={`M${lower.map(xy).join('L')}`} fill="none" stroke={ink} strokeWidth={3.2 * size} />
            <path d={`M${sections.map((part) => xy(offset(part, -0.64 * part.width))).join('L')}`}
              fill="none" stroke={ivory} strokeWidth={3.3 * size} strokeLinecap="round" />
            {sections.filter((_, index) => index >= 7 && index <= 33 && index % 3 === 1)
              .map((part, index) => <path key={index}
                d={`M-8 ${-part.width * 0.38}Q10 ${-part.width * 0.04} -2 ${part.width * 0.45}`}
                transform={`translate(${xy(part.point)}) rotate(${part.angle})`}
                fill="none" stroke={shadow} strokeWidth={2.3 * size} strokeLinecap="round" />)}
            {[17, 29].map((index) => {
              const joint = offset(sections[index], sections[index].width * 0.59);
              const reach = index === 29 ? 1 : 0.82;
              return <g key={index} transform={`translate(${xy(joint)}) rotate(${sections[index].angle + 10 + Math.sin(age * 0.38 + index) * 13}) scale(${size * reach})`}>
                <path d="M-13-6Q12-9 15 10L8 25 29 38 42 36 45 41 32 46 38 53 32 56 23 48 18 55 13 51 16 44
                  -6 35Q-16 29-13 20L-6 10Z" fill={gold} stroke={ink} strokeWidth={3} />
                <path d="M-7-5Q7-6 6 10L-1 23 25 41" fill="none" stroke={ivory} strokeWidth={3.6} />
              </g>;
            })}
            <g transform={`translate(${xy(head)}) rotate(${headAngle}) scale(${size})`}>
              <DragonHead />
            </g>
          </g>
        )}
        <g transform={`rotate(-24) scale(${1 + age * 0.07})`} opacity={flash}>
          <path d="M-35 0L-9-8 6-42 15-12 84 0 24 10 3 35-3 12Z" fill={gold} stroke={shadow} strokeWidth={2.4} />
          <path d="M-22 0L-3-6 6-22 11-6 53 0 13 5 4 21-1 8Z" fill={ivory} />
        </g>
        {sparks.map(({ delay, direction, speed, size: sparkSize }, index) => {
          const time = age - delay;
          if (time < 0 || time > 21) return null;
          const distance = speed * time * (1 - time * 0.014);
          const sx = Math.cos(direction) * distance;
          const sy = Math.sin(direction) * distance + 0.24 * time ** 2;
          return <path key={index}
            transform={`translate(${sx} ${sy}) rotate(${direction * 180 / Math.PI})`}
            d={`M${-sparkSize} 0L0 -2.4 ${sparkSize * 0.63} 0 0 2.4Z`}
            fill={index % 3 === 0 ? gold : ivory} opacity={1 - time / 21} />;
        })}
      </g>
    </svg>
  );
};
