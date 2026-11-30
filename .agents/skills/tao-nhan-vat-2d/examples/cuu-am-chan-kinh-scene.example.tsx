import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CharacterRig } from '../components/CharacterRig';
import type { ActionState, ExpressionState, HandPose } from '../config/characterAnimations';

export const CUU_AM_TOTAL_FRAMES = 720; // 24s @ 30fps

/**
 * Hạt linh khí & tro lửa tất định bằng random(seed) của Remotion
 */
const QiParticlesLayer: React.FC<{
  frame: number;
  intensity: number;
  centerPull: number;
}> = ({ frame, intensity, centerPull }) => {
  if (intensity <= 0.01) return null;
  const particles = Array.from({ length: 30 }, (_, i) => {
    const seedX = random(`qi-x-${i}`);
    const seedY = random(`qi-y-${i}`);
    const speed = 1.2 + random(`qi-spd-${i}`) * 2.2;
    const isYang = i % 2 === 0;
    const radius = 4 + random(`qi-r-${i}`) * 6;
    const baseX = 240 + seedX * 1440;
    const rawY = ((seedY * 900 - frame * speed) % 900 + 900) % 900;
    const baseY = 120 + rawY;
    // Khi vận công mạnh, hạt tụ dần về tâm Thái Cực (960, 620)
    const swirlAngle = frame * 0.055 * (isYang ? 1 : -1) + i * 0.8;
    const orbitR = 110 + (i % 5) * 34;
    const targetX = 960 + Math.cos(swirlAngle) * orbitR;
    const targetY = 620 + Math.sin(swirlAngle) * (orbitR * 0.65);

    const x = baseX + (targetX - baseX) * centerPull;
    const y = baseY + (targetY - baseY) * centerPull;
    const pulse = 0.55 + 0.45 * Math.sin(frame * 0.18 + i);

    return (
      <g key={i} opacity={intensity * pulse}>
        <circle
          cx={x}
          cy={y}
          r={radius * 1.9}
          fill={isYang ? '#F7C96B' : '#8BE2EA'}
          opacity={0.28}
        />
        <circle
          cx={x}
          cy={y}
          r={radius}
          fill={isYang ? '#FFF1C2' : '#E3FAFC'}
          stroke="#3E1D10"
          strokeWidth={1.8}
        />
      </g>
    );
  });

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {particles}
    </svg>
  );
};

/**
 * Luồng chân khí Âm-Dương song tu + Ấn Thái Cực Cửu Âm Chân Kinh (phong cách nét mực 2D)
 */
const YinYangQiAura: React.FC<{
  frame: number;
  strength: number;
  showPalmStreams: boolean;
  breakthroughProgress: number;
}> = ({ frame, strength, showPalmStreams, breakthroughProgress }) => {
  if (strength <= 0.01 && breakthroughProgress <= 0.01) return null;

  const cx = 960;
  const cy = 635;
  const spinDeg = frame * (2.6 + strength * 4.5);
  const pulse = 1 + Math.sin(frame * 0.22) * 0.05;
  const sealScale = (0.35 + 0.65 * strength) * pulse;
  const waveOffset = (frame * 6) % 80;

  const shockRadius = interpolate(breakthroughProgress, [0, 1], [60, 760]);
  const shockOpacity = interpolate(breakthroughProgress, [0, 0.15, 1], [0, 0.9, 0]);

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <defs>
        <radialGradient id="qi-core-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF4CC" stopOpacity="0.82" />
          <stop offset="48%" stopColor="#8EE2EB" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#8EE2EB" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="stele-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE499" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#7AD6DF" stopOpacity="0.20" />
          <stop offset="100%" stopColor="#7AD6DF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Quầng sáng trên bia đá trung tâm */}
      <ellipse
        cx={960}
        cy={340}
        rx={340}
        ry={220}
        fill="url(#stele-glow)"
        opacity={0.35 + strength * 0.65}
      />

      {/* Hai luồng nội lực xuất phát đúng từ lòng bàn tay (825, 768) & (1095, 768) uốn lên Ấn Thái Cực */}
      {strength > 0.02 && (
        <g opacity={strength}>
          {showPalmStreams && (
            <>
              {/* Dương Khí của Dương Quá (vàng hổ phách) */}
              <path
                d={`M 825 768 C 858 ${728 + Math.sin(frame * 0.22) * 20}, 898 ${672 - Math.sin(frame * 0.22) * 18}, ${cx} ${cy}`}
                fill="none"
                stroke="#3E1D10"
                strokeWidth={15}
                strokeLinecap="round"
                opacity={0.45}
              />
              <path
                d={`M 825 768 C 858 ${728 + Math.sin(frame * 0.22) * 20}, 898 ${672 - Math.sin(frame * 0.22) * 18}, ${cx} ${cy}`}
                fill="none"
                stroke="#F4BC5C"
                strokeWidth={9.5}
                strokeLinecap="round"
              />
              <path
                d={`M 825 768 C 858 ${728 + Math.sin(frame * 0.22) * 20}, 898 ${672 - Math.sin(frame * 0.22) * 18}, ${cx} ${cy}`}
                fill="none"
                stroke="#FFF4CC"
                strokeWidth={4}
                strokeDasharray="16 20"
                strokeDashoffset={-waveOffset}
                strokeLinecap="round"
              />

              {/* Âm Khí của Tiểu Long Nữ (ngọc bích lạnh) */}
              <path
                d={`M 1095 768 C 1062 ${728 - Math.cos(frame * 0.22) * 20}, 1022 ${672 + Math.cos(frame * 0.22) * 18}, ${cx} ${cy}`}
                fill="none"
                stroke="#3E1D10"
                strokeWidth={15}
                strokeLinecap="round"
                opacity={0.45}
              />
              <path
                d={`M 1095 768 C 1062 ${728 - Math.cos(frame * 0.22) * 20}, 1022 ${672 + Math.cos(frame * 0.22) * 18}, ${cx} ${cy}`}
                fill="none"
                stroke="#7FD6E0"
                strokeWidth={9.5}
                strokeLinecap="round"
              />
              <path
                d={`M 1095 768 C 1062 ${728 - Math.cos(frame * 0.22) * 20}, 1022 ${672 + Math.cos(frame * 0.22) * 18}, ${cx} ${cy}`}
                fill="none"
                stroke="#E9FCFD"
                strokeWidth={4}
                strokeDasharray="16 20"
                strokeDashoffset={-waveOffset}
                strokeLinecap="round"
              />
            </>
          )}

          {/* Quầng sáng trung tâm */}
          <circle cx={cx} cy={cy} r={195 * sealScale} fill="url(#qi-core-glow)" />

          {/* Vòng Bát Quái / Thái Cực xoay đồng tâm phong cách 2D cel */}
          <g transform={`translate(${cx}, ${cy}) scale(${sealScale.toFixed(3)}) rotate(${spinDeg.toFixed(2)})`}>
            <circle
              cx={0}
              cy={0}
              r={116}
              fill="none"
              stroke="#FFE7A6"
              strokeWidth={4.5}
              strokeDasharray="24 14"
            />
            <circle
              cx={0}
              cy={0}
              r={94}
              fill="none"
              stroke="#9CE7EE"
              strokeWidth={3.5}
              strokeDasharray="12 10"
            />
            {/* Đồ hình Thái Cực cel-shaded 2 màu Dương (vàng ngà) & Âm (lam ngọc) */}
            <circle cx={0} cy={0} r={70} fill="#F9E3A6" stroke="#3E1D10" strokeWidth={5} />
            <path
              d="M 0 -70 A 70 70 0 0 1 0 70 A 35 35 0 0 1 0 0 A 35 35 0 0 0 0 -70 Z"
              fill="#6EC8D4"
              stroke="#3E1D10"
              strokeWidth={4}
            />
            <circle cx={0} cy={-35} r={11} fill="#6EC8D4" stroke="#3E1D10" strokeWidth={3} />
            <circle cx={0} cy={35} r={11} fill="#F9E3A6" stroke="#3E1D10" strokeWidth={3} />
          </g>
        </g>
      )}

      {/* Sóng xung kích phá cảnh đại thành */}
      {breakthroughProgress > 0 && breakthroughProgress < 1 && (
        <g opacity={shockOpacity}>
          <circle
            cx={cx}
            cy={cy}
            r={shockRadius}
            fill="none"
            stroke="#FFF2C6"
            strokeWidth={18 * (1 - breakthroughProgress * 0.7)}
          />
          <circle
            cx={cx}
            cy={cy}
            r={shockRadius * 0.84}
            fill="none"
            stroke="#8BE2EA"
            strokeWidth={10 * (1 - breakthroughProgress * 0.6)}
          />
          <circle
            cx={cx}
            cy={cy}
            r={shockRadius}
            fill="none"
            stroke="#3E1D10"
            strokeWidth={3.5}
            opacity={0.6}
          />
        </g>
      )}
    </svg>
  );
};

/**
 * Hiệu ứng giao kiếm chất lượng cao 5 lớp tại đúng giao điểm lưỡi kiếm (960, 770):
 *  1) Song vệt kiếm khí Âm-Dương (vàng hổ phách & lam ngọc) ôm đúng cung chém
 *  2) Ngôi sao lóe sáng 8 cánh + tia lóe kim loại sắc nét tại điểm va chạm
 *  3) Vòng sóng chấn động kép (vàng ngà + lam ngọc nét đứt xoay)
 *  4) 16 tia lửa kim loại & hạt năng lượng bắn tỏa theo quỹ đạo trọng lực
 *  5) Quầng sáng cục bộ điểm chạm (additive bloom)
 */
const WeaponClashFX: React.FC<{
  frame: number;
  clashStartFrame: number;
  seedPrefix: string;
}> = ({ frame, clashStartFrame, seedPrefix }) => {
  const localF = frame - clashStartFrame;
  if (localF < -2 || localF > 22) return null;

  const cx = 960;
  const cy = 770;

  // 1) Song vệt kiếm khí quét vào điểm giao kiếm (-2..9f)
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

  // 2) Ngôi sao lóe sáng 8 cánh + tia lóe kim loại (0..9f)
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

  // 3) Vòng sóng chấn động kép (0..15f)
  const ringT =
    localF >= 0 && localF <= 15
      ? interpolate(localF, [0, 15], [0, 1], { easing: Easing.out(Easing.cubic) })
      : -1;
  const ringOp =
    ringT >= 0 ? interpolate(ringT, [0, 0.14, 1], [0.95, 0.9, 0]) : 0;

  // 4) 16 tia lửa kim loại & hạt năng lượng bắn tỏa (0..18f)
  const sparks =
    localF >= 0 && localF <= 18
      ? Array.from({ length: 16 }, (_, i) => {
          const baseAngle =
            (i / 16) * Math.PI * 2 +
            (random(`${seedPrefix}-ang-${i}`) - 0.5) * 0.38;
          const speed = 13 + random(`${seedPrefix}-spd-${i}`) * 19;
          const isNeedle = i < 10;
          const isYang = i % 2 === 0;
          const t = localF;
          const drag = 1 - Math.exp(-t * 0.22);
          const dist = speed * 4.8 * drag;
          const gravY = 0.55 * t * t;
          const sx = cx + Math.cos(baseAngle) * dist;
          const sy = cy + Math.sin(baseAngle) * dist + gravY;
          const tailDist = Math.max(0, dist - (isNeedle ? 22 + speed * 0.9 : 10) * (1 - t / 20));
          const tx = cx + Math.cos(baseAngle) * tailDist;
          const ty = cy + Math.sin(baseAngle) * tailDist + gravY * 0.72;
          const op = interpolate(t, [0, 2, 12, 18], [0.9, 1, 0.75, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const fillCol = isYang ? '#FFF1B8' : '#DDFBFE';
          const strokeCol = isYang ? '#F49D37' : '#64D2DE';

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
            <g key={i} opacity={op} transform={`translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) rotate(${(baseAngle * 57.3).toFixed(0)})`}>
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

  // 5) 8 vạch tốc độ ngắn quanh điểm va chạm (0..7f)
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
          <stop offset="38%" stopColor="#FFD468" stopOpacity="0.52" />
          <stop offset="72%" stopColor="#80DCE6" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#80DCE6" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Lớp 5: Quầng sáng nóng lạnh tại điểm giao kiếm */}
      {flareOp > 0.01 && (
        <circle
          cx={cx}
          cy={cy}
          r={155 * flareScale}
          fill={`url(#clash-bloom-${seedPrefix})`}
          opacity={flareOp * 0.9}
        />
      )}

      {/* Lớp 1: Song vệt kiếm khí Âm–Dương uốn cong hội tụ đúng vào điểm giao kiếm */}
      {trailOp > 0.01 && (
        <g opacity={trailOp}>
          {/* Vệt kiếm khí Dương (vàng hổ phách) từ Trọng Kiếm bên trái quét xuống điểm chạm */}
          <path
            d={`M ${836 + trailShift} 642 C ${904 + trailShift} 668, ${946 + trailShift} 714, ${cx + 8} ${cy + 6} C ${934 + trailShift} 722, ${896 + trailShift} 684, ${836 + trailShift} 642 Z`}
            fill="#F9C96B"
            stroke="#3E1D10"
            strokeWidth={3.0}
            strokeLinejoin="round"
          />
          <path
            d={`M ${854 + trailShift} 658 C ${906 + trailShift} 682, ${938 + trailShift} 718, ${cx} ${cy}`}
            fill="none"
            stroke="#FFF8DC"
            strokeWidth={3.6}
            strokeLinecap="round"
          />

          {/* Vệt kiếm khí Âm (lam ngọc) từ Ngọc Nữ Kiếm bên phải quét xuống điểm chạm */}
          <path
            d={`M ${1084 - trailShift} 642 C ${1016 - trailShift} 668, ${974 - trailShift} 714, ${cx - 8} ${cy + 6} C ${986 - trailShift} 722, ${1024 - trailShift} 684, ${1084 - trailShift} 642 Z`}
            fill="#88DFE8"
            stroke="#3E1D10"
            strokeWidth={3.0}
            strokeLinejoin="round"
          />
          <path
            d={`M ${1066 - trailShift} 658 C ${1014 - trailShift} 682, ${982 - trailShift} 718, ${cx} ${cy}`}
            fill="none"
            stroke="#F0FEFF"
            strokeWidth={3.6}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Lớp 3: Vòng sóng chấn động kép bung tỏa */}
      {ringT >= 0 && ringOp > 0.01 && (
        <g opacity={ringOp} transform={`translate(${cx}, ${cy})`}>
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

      {/* Lớp 4: 16 tia lửa kim loại & hạt năng lượng bắn tỏa */}
      {sparks}

      {/* Vạch tốc độ ngắn định khung điểm chạm */}
      {actionTicksOp > 0.01 && (
        <g opacity={actionTicksOp} stroke="#3E1D10" strokeWidth={3.2} strokeLinecap="round">
          {[18, 62, 114, 160, 202, 248, 294, 338].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const r1 = 56 + localF * 8;
            const r2 = r1 + 24;
            return (
              <line
                key={idx}
                x1={cx + Math.cos(rad) * r1}
                y1={cy + Math.sin(rad) * r1}
                x2={cx + Math.cos(rad) * r2}
                y2={cy + Math.sin(rad) * r2}
              />
            );
          })}
        </g>
      )}

      {/* Lớp 2: Ngôi sao lóe sáng giao kiếm 8 cánh + tia lóe kim loại */}
      {flareOp > 0.01 && (
        <g
          opacity={flareOp}
          transform={`translate(${cx}, ${cy}) scale(${flareScale.toFixed(3)}) rotate(${flareRot.toFixed(1)})`}
        >
          {/* Tia lóe ngang-chéo sắc như ánh thép */}
          <path
            d="M -132 0 L -14 -7 L 0 -86 L 14 -7 L 132 0 L 14 7 L 0 86 L -14 7 Z"
            fill="#FFE699"
            stroke="#3E1D10"
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          {/* 4 cánh phụ chéo 45° màu lam ngọc */}
          <path
            d="M -52 -52 L -9 -14 L 0 -36 L 9 -14 L 52 -52 L 14 -9 L 36 0 L 14 9 L 52 52 L 9 14 L 0 36 L -9 14 L -52 52 L -14 9 L -36 0 L -14 -9 Z"
            fill="#A8F0F6"
            stroke="#3E1D10"
            strokeWidth={2.4}
            strokeLinejoin="round"
            opacity={0.92}
          />
          {/* Lõi trắng ấm rực sáng */}
          <circle cx={0} cy={0} r={16} fill="#FFFDF2" />
        </g>
      )}
    </svg>
  );
};

interface SubtitleCue {
  from: number;
  to: number;
  text: string;
}

const SUBTITLES: SubtitleCue[] = [
  {
    from: 24,
    to: 112,
    text: 'Thạch thất Cổ Mộ — nơi Vương Trùng Dương khắc lại mật tích Cửu Âm Chân Kinh.',
  },
  {
    from: 124,
    to: 205,
    text: 'Tiểu Long Nữ giảng giải yếu quyết tâm pháp, Dương Quá chăm chú lĩnh hội.',
  },
  {
    from: 210,
    to: 268,
    text: '“Âm dương tương sinh — hai luồng chân khí hòa làm một mới đạt tới thượng thừa.”',
  },
  {
    from: 278,
    to: 412,
    text: 'Hai người đồng tâm vận công: Dương khí ấm áp giao hòa cùng Hàn ngọc âm nhu.',
  },
  {
    from: 424,
    to: 484,
    text: 'Kiếm ý hợp bích — Trọng Kiếm và Ngọc Nữ Kiếm cộng hưởng theo tâm pháp Cửu Âm!',
  },
  {
    from: 492,
    to: 572,
    text: 'Chân khí quán thông Bách Hội — Cửu Âm Chân Kinh đại thành, nội công đột phá!',
  },
  {
    from: 582,
    to: 696,
    text: 'Từ thạch thất Cổ Mộ năm ấy, một đời Thần Điêu Hiệp Lữ bắt đầu viết nên huyền thoại.',
  },
];

export const CuuAmChanKinhScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Camera zoom nhẹ theo mạch truyện + rung chấn khi giao kiếm (frames 433, 469) và phá cảnh (frames 485..506)
  const baseZoom = interpolate(
    frame,
    [0, 120, 270, 485, 520, 720],
    [1.06, 1.0, 1.02, 1.07, 1.04, 1.0],
    { extrapolateRight: 'clamp' }
  );
  const clashShake1 = frame >= 433 && frame <= 440 ? (1 - (frame - 433) / 7) * 5.0 : 0;
  const clashShake2 = frame >= 469 && frame <= 476 ? (1 - (frame - 469) / 7) * 5.5 : 0;
  const breakShake = frame >= 485 && frame <= 506 ? (1 - (frame - 485) / 21) * 9.0 : 0;
  const totalShake = Math.max(clashShake1, clashShake2, breakShake);
  const camShakeX = totalShake > 0 ? Math.sin(frame * 3.9) * totalShake : 0;
  const camShakeY = totalShake > 0 ? Math.cos(frame * 4.5) * (totalShake * 0.65) : 0;

  // Cường độ ánh sáng bia đá & luồng chân khí
  const steleGlowOpacity = interpolate(
    frame,
    [45, 95, 270, 485, 570, 680],
    [0, 0.35, 0.55, 0.95, 0.45, 0.18],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const qiStrength = interpolate(
    frame,
    [265, 315, 420, 485, 545, 600],
    [0, 0.92, 0.72, 1.0, 0.55, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const particleIntensity = interpolate(
    frame,
    [60, 120, 275, 485, 620, 710],
    [0, 0.35, 0.95, 1.0, 0.45, 0.15],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const particleCenterPull = interpolate(
    frame,
    [270, 340, 485, 515],
    [0, 0.78, 0.85, 0.12],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const breakthroughProgress =
    frame >= 485 && frame <= 535
      ? interpolate(frame, [485, 535], [0, 1], {
          easing: Easing.out(Easing.cubic),
        })
      : 0;

  // Ánh sáng đuốc đá nhấp nháy nhẹ tự nhiên
  const torchFlicker = 0.82 + 0.18 * Math.sin(frame * 0.31) * Math.cos(frame * 0.17);

  // Xác định trạng thái Dương Quá & Tiểu Long Nữ theo 5 hồi
  let dqExpr: ExpressionState = 'neutral';
  let dqAct: ActionState = 'idle';
  let dqHand: HandPose | undefined;
  let dqStart = 0;

  let tlnExpr: ExpressionState = 'neutral';
  let tlnAct: ActionState = 'idle';
  let tlnHand: HandPose | undefined;
  let tlnStart = 0;

  let dqX = 630;
  let tlnX = 1290;

  if (frame < 120) {
    // Hồi 1: Bước vào & quan sát bia đá
    dqExpr = frame < 55 ? 'neutral' : 'surprised';
    dqAct = frame < 36 ? 'enter' : 'idle';
    dqStart = frame < 36 ? 0 : 55;
    tlnExpr = 'neutral';
    tlnAct = frame < 36 ? 'enter' : 'idle';
    tlnStart = frame < 36 ? 6 : 36;
  } else if (frame < 270) {
    // Hồi 2: Đối chiếu tâm pháp
    dqExpr = frame < 205 ? 'happy' : 'neutral';
    dqAct = frame < 205 ? 'nod' : 'talk';
    dqStart = frame < 205 ? 120 : 205;
    tlnExpr = 'neutral';
    tlnAct = frame < 205 ? 'point' : 'nod';
    tlnStart = frame < 205 ? 120 : 205;
  } else if (frame < 420) {
    // Hồi 3: Song tu vận nội công (giơ lòng bàn tay truyền khí)
    const stepIn = spring({
      frame: frame - 270,
      fps,
      config: { damping: 16, stiffness: 120 },
    });
    dqX = interpolate(stepIn, [0, 1], [630, 665]);
    tlnX = interpolate(stepIn, [0, 1], [1290, 1255]);
    dqExpr = frame < 360 ? 'neutral' : 'angry';
    dqAct = 'hold';
    dqHand = 'palm';
    dqStart = 270;
    tlnExpr = 'neutral';
    tlnAct = 'hold';
    tlnHand = 'palm';
    tlnStart = 270;
  } else if (frame < 485) {
    // Hồi 4A: Kiếm ý hợp bích (xuất chiêu Trọng Kiếm + Ngọc Nữ Kiếm)
    dqX = 665;
    tlnX = 1255;
    dqExpr = 'angry';
    dqAct = 'prop_swing';
    dqStart = 420;
    tlnExpr = 'neutral';
    tlnAct = 'prop_swing';
    tlnStart = 420;
  } else if (frame < 570) {
    // Hồi 4B: Phá cảnh đại thành!
    dqX = 665;
    tlnX = 1255;
    dqExpr = frame < 515 ? 'surprised' : 'happy';
    dqAct = frame < 515 ? 'startle' : 'wave';
    dqStart = frame < 515 ? 485 : 515;
    tlnExpr = 'happy';
    tlnAct = frame < 515 ? 'idle' : 'wave';
    tlnStart = frame < 515 ? 485 : 515;
  } else {
    // Hồi 5: Thu công an nhiên
    const stepBack = spring({
      frame: frame - 570,
      fps,
      config: { damping: 18, stiffness: 100 },
    });
    dqX = interpolate(stepBack, [0, 1], [665, 635]);
    tlnX = interpolate(stepBack, [0, 1], [1255, 1285]);
    dqExpr = 'happy';
    dqAct = frame < 635 ? 'nod' : 'idle';
    dqStart = frame < 635 ? 570 : 635;
    tlnExpr = 'happy';
    tlnAct = frame < 635 ? 'nod' : 'idle';
    tlnStart = frame < 635 ? 575 : 635;
  }

  // Title card đầu cảnh (0..115f)
  const titleOpacity = interpolate(frame, [8, 28, 92, 115], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titleSlideY = interpolate(frame, [8, 28], [-16, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  // Flash sáng khi phá cảnh (485..502f)
  const flashOpacity =
    frame >= 485 && frame <= 504
      ? interpolate(frame, [485, 488, 504], [0, 0.52, 0])
      : 0;

  // Fade-in mở đầu & Fade-out kết thúc
  const fadeBlackOpacity =
    frame < 16
      ? interpolate(frame, [0, 16], [1, 0])
      : frame > CUU_AM_TOTAL_FRAMES - 22
        ? interpolate(frame, [CUU_AM_TOTAL_FRAMES - 22, CUU_AM_TOTAL_FRAMES], [0, 1])
        : 0;

  const activeSub = SUBTITLES.find((s) => frame >= s.from && frame <= s.to);

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E1B22', overflow: 'hidden' }}>
      {/* === HỆ THỐNG ÂM THANH ĐỒNG BỘ THEO FRAME === */}
      {/* Nhạc nền cổ phong ngũ cung (đàn tranh Guzheng + tiêu trúc + âm vang thạch thất) */}
      <Audio
        src={staticFile('audio/cuu-am/bgm-cuu-am-meditation.wav')}
        volume={(f) =>
          interpolate(f, [0, 20, 680, 720], [0, 0.72, 0.72, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />
      {/* SFX 1: Bia đá mật tích Cửu Âm phát sáng (frame 55) */}
      <Sequence from={55} durationInFrames={96}>
        <Audio src={staticFile('audio/cuu-am/sfx-stone-glow.wav')} volume={0.62} />
      </Sequence>
      {/* SFX 2: Song tu vận nội công hội tụ chân khí (frame 270) */}
      <Sequence from={270} durationInFrames={135}>
        <Audio src={staticFile('audio/cuu-am/sfx-qi-gather.wav')} volume={0.68} />
      </Sequence>
      {/* SFX 3: Kiếm ý hợp bích lượt 1 & 2 (frames 430 & 466) */}
      <Sequence from={430} durationInFrames={48}>
        <Audio src={staticFile('audio/cuu-am/sfx-sword-ki.wav')} volume={0.75} />
      </Sequence>
      <Sequence from={466} durationInFrames={48}>
        <Audio src={staticFile('audio/cuu-am/sfx-sword-ki.wav')} volume={0.72} />
      </Sequence>
      {/* SFX 4: Phá cảnh đại thành — tiếng chuông cổ + sóng chân khí (frame 485) */}
      <Sequence from={485} durationInFrames={126}>
        <Audio src={staticFile('audio/cuu-am/sfx-breakthrough.wav')} volume={0.85} />
      </Sequence>

      {/* === SÂN KHẤU CHÍNH (CÓ CAMERA ZOOM & RUNG CHẤN) === */}
      <AbsoluteFill
        style={{
          transformOrigin: '960px 640px',
          transform: `translate(${camShakeX.toFixed(2)}px, ${camShakeY.toFixed(2)}px) scale(${baseZoom.toFixed(4)})`,
        }}
      >
        {/* Bối cảnh Thạch Thất Cổ Mộ (chuẩn tao-boi-canh-2d) */}
        <Img
          src={staticFile('boi-canh/co-mo-thach-that-cuu-am/layers/00_illustrated_base_plate.png')}
          style={{ width: 1920, height: 1080, objectFit: 'cover' }}
        />

        {/* Ánh sáng huyền bí hắt từ bia đá Cửu Âm (tăng dần khi luyện công) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 46% 42% at 50% 34%, rgba(164, 232, 238, 0.34), rgba(255, 224, 150, 0.14) 55%, rgba(0,0,0,0) 100%)',
            opacity: steleGlowOpacity,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />

        {/* Ánh đuốc ấm nhấp nháy nhẹ hai bên vách đá */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle 22% at 8% 36%, rgba(255, 178, 72, 0.22), transparent 70%), radial-gradient(circle 22% at 92% 36%, rgba(255, 178, 72, 0.22), transparent 70%)',
            opacity: torchFlicker,
            pointerEvents: 'none',
          }}
        />

        {/* Lớp tàn lửa/ánh sáng tách rời từ bộ dựng bối cảnh */}
        <Img
          src={staticFile('boi-canh/co-mo-thach-that-cuu-am/layers/05_fx_lighting.png')}
          style={{
            position: 'absolute',
            inset: 0,
            width: 1920,
            height: 1080,
            opacity: 0.65 * torchFlicker,
            transform: `translateY(${(-((frame * 0.45) % 24)).toFixed(2)}px)`,
            pointerEvents: 'none',
          }}
        />

        {/* Hạt linh khí vàng–ngọc bay xoắn sau nhân vật để không bao giờ che mặt/mắt */}
        <QiParticlesLayer
          frame={frame}
          intensity={particleIntensity}
          centerPull={particleCenterPull}
        />

        {/* Luồng khí Âm-Dương & Vòng Thái Cực nằm phía sau mặt chữ/nhân vật */}
        <YinYangQiAura
          frame={frame}
          strength={qiStrength}
          showPalmStreams={frame >= 270 && frame < 420}
          breakthroughProgress={breakthroughProgress}
        />

        {/* Dương Quá (bên trái, hướng phải) */}
        <CharacterRig
          slug="duong-qua"
          archetype="male"
          x={dqX}
          yStand={925}
          scale={1.08}
          expression={dqExpr}
          action={dqAct}
          handPose={dqHand}
          propType="heavy_iron_sword"
          showMotionFx={dqAct !== 'prop_swing'}
          stateStartFrame={dqStart}
        />

        {/* Tiểu Long Nữ (bên phải, lật ngang đối mặt Dương Quá) */}
        <CharacterRig
          slug="tieu-long-nu"
          archetype="female"
          x={tlnX}
          yStand={925}
          scale={1.08}
          flipX
          expression={tlnExpr}
          action={tlnAct}
          handPose={tlnHand}
          propType="slender_jade_sword"
          showMotionFx={tlnAct !== 'prop_swing'}
          stateStartFrame={tlnStart}
        />

        {/* Hiệu ứng giao kiếm 5 lớp tại điểm chạm vũ khí (2 nhịp: frame 433 & frame 469) */}
        <WeaponClashFX frame={frame} clashStartFrame={433} seedPrefix="clash1" />
        <WeaponClashFX frame={frame} clashStartFrame={469} seedPrefix="clash2" />
      </AbsoluteFill>

      {/* Chớp sáng phá cảnh đại thành */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 58%, rgba(255, 248, 218, 0.95), rgba(154, 235, 242, 0.55) 60%, rgba(255, 255, 255, 0) 100%)',
            opacity: flashOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Bảng Tiêu đề Cổ Phong mở màn */}
      {titleOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 54,
            left: '50%',
            transform: `translate(-50%, ${titleSlideY.toFixed(1)}px)`,
            opacity: titleOpacity,
            padding: '16px 40px',
            borderRadius: 16,
            backgroundColor: 'rgba(46, 26, 18, 0.88)',
            border: '3px solid #D8B172',
            textAlign: 'center',
            color: '#FBF1DF',
            fontFamily: 'Georgia, "Times New Roman", serif',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 2, color: '#FFE4A8' }}>
            CỔ MỘ THẠCH THẤT · CỬU ÂM CHÂN KINH
          </div>
          <div
            style={{
              fontSize: 19,
              marginTop: 6,
              color: '#DCEEEB',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            Dương Quá &amp; Tiểu Long Nữ — Song tu nội công · Kiếm ý hợp bích
          </div>
        </div>
      )}

      {/* Phụ đề tiếng Việt vùng an toàn dưới (Y = 958..1026 px) */}
      {activeSub && (
        <div
          style={{
            position: 'absolute',
            bottom: 44,
            left: '50%',
            transform: 'translateX(-50%)',
            maxWidth: 1460,
            padding: '12px 28px',
            borderRadius: 12,
            backgroundColor: 'rgba(34, 20, 14, 0.86)',
            border: '2px solid rgba(216, 177, 114, 0.72)',
            color: '#FBF1DF',
            fontSize: 27,
            fontWeight: 600,
            textAlign: 'center',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            letterSpacing: 0.3,
          }}
        >
          {activeSub.text}
        </div>
      )}

      {/* Fade-in / Fade-out điện ảnh */}
      {fadeBlackOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#1E1B22',
            opacity: fadeBlackOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
