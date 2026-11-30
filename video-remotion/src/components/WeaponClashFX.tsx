import React from 'react';
import { Easing, interpolate, random } from 'remotion';

export interface WeaponClashFXProps {
  /** Frame hiện tại của Composition (từ useCurrentFrame()) */
  frame: number;
  /** Frame bắt đầu va chạm giữa 2 vũ khí */
  clashStartFrame: number;
  /** Tọa độ giao điểm 2 lưỡi kiếm trên khung 1920x1080 (mặc định 960, 770) */
  x?: number;
  y?: number;
  /** Prefix tất định cho random(seed) để phân biệt nhiều nhịp chạm trong cùng cảnh */
  seedPrefix?: string;
  /** Màu kiếm khí nhân vật trái (mặc định Dương Khí vàng hổ phách) */
  leftTrailColor?: string;
  /** Màu kiếm khí nhân vật phải (mặc định Âm Khí lam ngọc) */
  rightTrailColor?: string;
}

/**
 * Hiệu ứng giao kiếm 2D cel-shaded 5 lớp chuẩn Kim Dung:
 *  1) Song vệt kiếm khí uốn cong hội tụ vào điểm chạm
 *  2) Ngôi sao lóe sáng 8 cánh + ánh thép ngang viền mực #3E1D10
 *  3) Vòng sóng chấn động kép (elip vàng ngà + vòng tròn lam ngọc nét đứt xoay)
 *  4) 16 tia lửa kim loại & hạt thoi bắn tỏa theo quỹ đạo trọng lực
 *  5) Quầng sáng cục bộ nóng–lạnh tại điểm va chạm
 */
export const WeaponClashFX: React.FC<WeaponClashFXProps> = ({
  frame,
  clashStartFrame,
  x = 960,
  y = 770,
  seedPrefix = 'clash',
  leftTrailColor = '#F9C96B',
  rightTrailColor = '#88DFE8',
}) => {
  const localF = frame - clashStartFrame;
  if (localF < -2 || localF > 22) return null;

  const trailOp =
    localF >= -2 && localF <= 9
      ? interpolate(localF, [-2, 1, 5, 9], [0, 0.95, 0.72, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const trailShift = interpolate(localF, [-2, 6], [-18, 8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const flareOp =
    localF >= 0 && localF <= 9
      ? interpolate(localF, [0, 1.5, 4, 9], [0.95, 1, 0.78, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const flareScale = interpolate(localF, [0, 2, 9], [0.55, 1.28, 0.35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const flareRot = interpolate(localF, [0, 9], [-12, 18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const ringT =
    localF >= 0 && localF <= 15
      ? interpolate(localF, [0, 15], [0, 1], { easing: Easing.out(Easing.cubic) })
      : -1;
  const ringOp = ringT >= 0 ? interpolate(ringT, [0, 0.14, 1], [0.95, 0.9, 0]) : 0;

  const sparks =
    localF >= 0 && localF <= 18
      ? Array.from({ length: 16 }, (_, i) => {
          const baseAngle =
            (i / 16) * Math.PI * 2 +
            (random(`${seedPrefix}-ang-${i}`) - 0.5) * 0.38;
          const speed = 13 + random(`${seedPrefix}-spd-${i}`) * 19;
          const isNeedle = i < 10;
          const isLeft = i % 2 === 0;
          const t = localF;
          const drag = 1 - Math.exp(-t * 0.22);
          const dist = speed * 4.8 * drag;
          const gravY = 0.55 * t * t;
          const sx = x + Math.cos(baseAngle) * dist;
          const sy = y + Math.sin(baseAngle) * dist + gravY;
          const tailDist = Math.max(
            0,
            dist - (isNeedle ? 22 + speed * 0.9 : 10) * (1 - t / 20)
          );
          const tx = x + Math.cos(baseAngle) * tailDist;
          const ty = y + Math.sin(baseAngle) * tailDist + gravY * 0.72;
          const op = interpolate(t, [0, 2, 12, 18], [0.9, 1, 0.75, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const fillCol = isLeft ? '#FFF1B8' : '#DDFBFE';
          const strokeCol = isLeft ? leftTrailColor : rightTrailColor;

          if (isNeedle) {
            return (
              <g key={i} opacity={op}>
                <line
                  x1={tx}
                  y1={ty}
                  x2={sx}
                  y2={sy}
                  stroke="#3E1D10"
                  strokeWidth={6.2}
                  strokeLinecap="round"
                  opacity={0.5}
                />
                <line
                  x1={tx}
                  y1={ty}
                  x2={sx}
                  y2={sy}
                  stroke={strokeCol}
                  strokeWidth={4.2}
                  strokeLinecap="round"
                />
                <line
                  x1={(tx + sx) * 0.5}
                  y1={(ty + sy) * 0.5}
                  x2={sx}
                  y2={sy}
                  stroke={fillCol}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
              </g>
            );
          }
          const r = 4.2 * (1 - t / 24);
          return (
            <g
              key={i}
              opacity={op}
              transform={`translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) rotate(${(baseAngle * 57.3).toFixed(0)})`}
            >
              <polygon
                points={`0,${-r * 1.6} ${r},0 0,${r * 1.6} ${-r},0`}
                fill={fillCol}
                stroke="#3E1D10"
                strokeWidth={1.8}
              />
            </g>
          );
        })
      : null;

  const actionTicksOp =
    localF >= 0 && localF <= 7 ? interpolate(localF, [0, 2, 7], [0.9, 0.85, 0]) : 0;

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <defs>
        <radialGradient id={`clash-bloom-${seedPrefix}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFCE8" stopOpacity="0.95" />
          <stop offset="25%" stopColor={leftTrailColor} stopOpacity="0.64" />
          <stop offset="61%" stopColor={rightTrailColor} stopOpacity="0.23" />
          <stop offset="100%" stopColor={rightTrailColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      {flareOp > 0.01 && (
        <circle
          cx={x}
          cy={y}
          r={155 * flareScale}
          fill={`url(#clash-bloom-${seedPrefix})`}
          opacity={flareOp * 0.9}
          style={{ mixBlendMode: 'screen' }}
        />
      )}

      {trailOp > 0.01 && (
        <g opacity={trailOp}>
          <path
            d={`M ${x - 124 + trailShift} ${y - 128} C ${x - 56 + trailShift} ${y - 102}, ${x - 14 + trailShift} ${y - 56}, ${x + 8} ${y + 6} C ${x - 26 + trailShift} ${y - 48}, ${x - 64 + trailShift} ${y - 86}, ${x - 124 + trailShift} ${y - 128} Z`}
            fill={leftTrailColor}
            stroke="#3E1D10"
            strokeWidth={3.0}
            strokeLinejoin="round"
          />
          <path
            d={`M ${x - 106 + trailShift} ${y - 112} C ${x - 54 + trailShift} ${y - 88}, ${x - 22 + trailShift} ${y - 52}, ${x} ${y}`}
            fill="none"
            stroke="#FFF8DC"
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          <path
            d={`M ${x + 124 - trailShift} ${y - 128} C ${x + 56 - trailShift} ${y - 102}, ${x + 14 - trailShift} ${y - 56}, ${x - 8} ${y + 6} C ${x + 26 - trailShift} ${y - 48}, ${x + 64 - trailShift} ${y - 86}, ${x + 124 - trailShift} ${y - 128} Z`}
            fill={rightTrailColor}
            stroke="#3E1D10"
            strokeWidth={3.0}
            strokeLinejoin="round"
          />
          <path
            d={`M ${x + 106 - trailShift} ${y - 112} C ${x + 54 - trailShift} ${y - 88}, ${x + 22 - trailShift} ${y - 52}, ${x} ${y}`}
            fill="none"
            stroke="#F0FEFF"
            strokeWidth={3.6}
            strokeLinecap="round"
          />
        </g>
      )}

      {ringT >= 0 && ringOp > 0.01 && (
        <g opacity={ringOp} transform={`translate(${x}, ${y})`}>
          <ellipse
            cx={0}
            cy={0}
            rx={22 + ringT * 142}
            ry={16 + ringT * 112}
            fill="none"
            stroke="#3E1D10"
            strokeWidth={6.5 * (1 - ringT * 0.65)}
            opacity={0.42}
          />
          <ellipse
            cx={0}
            cy={0}
            rx={22 + ringT * 142}
            ry={16 + ringT * 112}
            fill="none"
            stroke="#FFF3C4"
            strokeWidth={4.5 * (1 - ringT * 0.65)}
          />
          <circle
            cx={0}
            cy={0}
            r={30 + ringT * 170}
            fill="none"
            stroke="#8EE4EC"
            strokeWidth={5.0 * (1 - ringT * 0.55)}
            strokeDasharray="34 26 16 24"
            transform={`rotate(${(ringT * 95).toFixed(1)})`}
          />
        </g>
      )}

      {sparks}

      {actionTicksOp > 0.01 && (
        <g opacity={actionTicksOp} stroke="#3E1D10" strokeWidth={3.2} strokeLinecap="round">
          {[18, 62, 114, 160, 202, 248, 294, 338].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const r1 = 56 + localF * 8;
            const r2 = r1 + 24;
            return (
              <line
                key={idx}
                x1={x + Math.cos(rad) * r1}
                y1={y + Math.sin(rad) * r1}
                x2={x + Math.cos(rad) * r2}
                y2={y + Math.sin(rad) * r2}
              />
            );
          })}
        </g>
      )}

      {flareOp > 0.01 && (
        <g
          opacity={flareOp}
          transform={`translate(${x}, ${y}) scale(${flareScale.toFixed(3)}) rotate(${flareRot.toFixed(1)})`}
        >
          <path
            d="M -132 0 L -14 -7 L 0 -86 L 14 -7 L 132 0 L 14 7 L 0 86 L -14 7 Z"
            fill="#FFE699"
            stroke="#3E1D10"
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          <path
            d="M -52 -52 L -9 -14 L 0 -36 L 9 -14 L 52 -52 L 14 -9 L 36 0 L 14 9 L 52 52 L 9 14 L 0 36 L -9 14 L -52 52 L -14 9 L -36 0 L -14 -9 Z"
            fill="#A8F0F6"
            stroke="#3E1D10"
            strokeWidth={2.4}
            strokeLinejoin="round"
            opacity={0.92}
          />
          <circle cx={0} cy={0} r={16} fill="#FFFDF2" />
        </g>
      )}
    </svg>
  );
};
