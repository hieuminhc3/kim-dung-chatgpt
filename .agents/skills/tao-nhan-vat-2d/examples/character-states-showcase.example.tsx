import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { CharacterRig } from '../components/CharacterRig';
import {
  ACTION_ANIM_SPECS,
  EXPRESSION_ANIM_SPECS,
  type ActionState,
  type ExpressionState,
} from '../config/characterAnimations';

interface ShowcaseSegment {
  title: string;
  subtitle: string;
  durationFrames: number;
  duongQua: { expression: ExpressionState; action: ActionState };
  tieuLongNu: { expression: ExpressionState; action: ActionState };
}

export const SHOWCASE_SEGMENTS: ShowcaseSegment[] = [
  {
    title: '01. Xuất hiện & Đứng thở (Enter → Idle)',
    subtitle: 'spring(damping: 16, stiffness: 140) · auto-blink lệch pha theo slug',
    durationFrames: 75,
    duongQua: { expression: 'neutral', action: 'enter' },
    tieuLongNu: { expression: 'neutral', action: 'enter' },
  },
  {
    title: '02. Đối thoại & Vui vẻ (Talk + Wave)',
    subtitle: 'Nhịp âm tiết tự nhiên có khoảng nghỉ · đầu-tóc trễ quán tính 2f · tay vẫy quỹ đạo vòng cung',
    durationFrames: 75,
    duongQua: { expression: 'happy', action: 'talk' },
    tieuLongNu: { expression: 'happy', action: 'wave' },
  },
  {
    title: '03. Chỉ trỏ & Nâng vật (Point + Hold)',
    subtitle: 'Point: nhấn 2 nhịp + gạch nhấn đầu ngón · Hold: lơ lửng êm theo nhịp thở',
    durationFrames: 75,
    duongQua: { expression: 'neutral', action: 'point' },
    tieuLongNu: { expression: 'neutral', action: 'hold' },
  },
  {
    title: '04. Đi bộ & Nhún di chuyển (Walk + Walk Hop)',
    subtitle: 'Walk: bước êm 28f có overlapping 2f · Walk Hop: nén lấy đà, treo đỉnh -20px + bụi tiếp đất',
    durationFrames: 84,
    duongQua: { expression: 'neutral', action: 'walk' },
    tieuLongNu: { expression: 'happy', action: 'walk_hop' },
  },
  {
    title: '05. Gật đầu & Lắc đầu (Nod + Shake Head)',
    subtitle: 'Nod: lấy đà -2.5° → gật +12° có giữ nhấn · Shake Head: 2 nhịp lắc + nghỉ cuối chu kỳ',
    durationFrames: 75,
    duongQua: { expression: 'happy', action: 'nod' },
    tieuLongNu: { expression: 'sad', action: 'shake_head' },
  },
  {
    title: '06. Giật mình & Run rẩy (Startle + Shiver)',
    subtitle: 'Startle: bật -28px treo đỉnh + tia giật mình · Shiver: rung theo cơn + nét rung vai',
    durationFrames: 75,
    duongQua: { expression: 'surprised', action: 'startle' },
    tieuLongNu: { expression: 'fearful', action: 'shiver' },
  },
  {
    title: '07. Buồn bã & Ngạc nhiên (Sad + Surprised)',
    subtitle: 'Sad: cúi đầu -4.5°, chớp mắt chậm · Surprised: bật nảy -12px, giữ mở mắt to',
    durationFrames: 75,
    duongQua: { expression: 'sad', action: 'idle' },
    tieuLongNu: { expression: 'surprised', action: 'idle' },
  },
  {
    title: '08. Xuất chiêu binh khí (Angry + Prop Swing)',
    subtitle: 'Tích lực -30° → chém bùng phát 5f (+46°) + vệt kiếm khí lưỡi liềm → hồi thế spring',
    durationFrames: 90,
    duongQua: { expression: 'angry', action: 'prop_swing' },
    tieuLongNu: { expression: 'neutral', action: 'prop_swing' },
  },
  {
    title: '09. Sợ hãi & Giật lùi (Fearful + Hit Recoil)',
    subtitle: 'Hit-stop đóng băng 2f + tia chớp va chạm → giật lùi -22px, rung tắt dần & hồi spring',
    durationFrames: 75,
    duongQua: { expression: 'fearful', action: 'hit_recoil' },
    tieuLongNu: { expression: 'fearful', action: 'idle' },
  },
  {
    title: '10. Rời sân khấu (Exit)',
    subtitle: 'Lấy đà -8px rồi hạ xuống +42px · thu scale 0.84 + fade-out 18f',
    durationFrames: 60,
    duongQua: { expression: 'neutral', action: 'exit' },
    tieuLongNu: { expression: 'happy', action: 'exit' },
  },
];

export const SHOWCASE_TOTAL_FRAMES = SHOWCASE_SEGMENTS.reduce(
  (sum, seg) => sum + seg.durationFrames,
  0
);

const HudBadge: React.FC<{
  name: string;
  expression: ExpressionState;
  action: ActionState;
  align: 'left' | 'right';
}> = ({ name, expression, action, align }) => {
  const expr = EXPRESSION_ANIM_SPECS[expression];
  const act = ACTION_ANIM_SPECS[action];
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 42,
        [align]: 96,
        width: 540,
        padding: '14px 20px',
        borderRadius: 14,
        backgroundColor: 'rgba(62, 29, 16, 0.9)',
        border: '3px solid #C99D66',
        color: '#FBF1DF',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div style={{ fontSize: 24, fontWeight: 800, color: '#FFD796' }}>
        {name}
      </div>
      <div style={{ fontSize: 18, marginTop: 4 }}>
        Biểu cảm: <strong>{expression}</strong> ({expr.labelVi}) · Hành động:{' '}
        <strong>{action}</strong> ({act.labelVi})
      </div>
    </div>
  );
};

export const CharacterStatesShowcase: React.FC = () => {
  const frame = useCurrentFrame();

  let offset = 0;
  const timedSegments = SHOWCASE_SEGMENTS.map((seg) => {
    const start = offset;
    offset += seg.durationFrames;
    return { ...seg, start };
  });

  const activeSeg =
    timedSegments.find(
      (s) => frame >= s.start && frame < s.start + s.durationFrames
    ) ?? timedSegments[timedSegments.length - 1];

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #F3E9D4 0%, #E7D8BA 68%, #D6C39E 68.3%, #CBB58D 100%)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Đường chân trời sân khấu chuẩn Y_horizon = 68% H (734 px) */}
      <div
        style={{
          position: 'absolute',
          top: 734,
          left: 0,
          right: 0,
          height: 4,
          backgroundColor: '#6D4B33',
          opacity: 0.45,
        }}
      />

      {/* Tiêu đề trạng thái hiện tại */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 80,
          right: 80,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '18px 28px',
          borderRadius: 16,
          backgroundColor: 'rgba(62, 29, 16, 0.92)',
          border: '3px solid #D4A96A',
          color: '#FBF1DF',
        }}
      >
        <div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#FFE2B3' }}>
            {activeSeg.title}
          </div>
          <div style={{ fontSize: 20, marginTop: 4, color: '#EAE0CC' }}>
            {activeSeg.subtitle}
          </div>
        </div>
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
            fontFamily: 'ui-monospace, Menlo, monospace',
            color: '#FFD796',
          }}
        >
          FRAME {String(frame).padStart(3, '0')} / {SHOWCASE_TOTAL_FRAMES} (30fps)
        </div>
      </div>

      {/* Render từng đoạn Sequence để localFrame reset chính xác cho spring() */}
      {timedSegments.map((seg) => (
        <Sequence
          key={seg.title}
          from={seg.start}
          durationInFrames={seg.durationFrames}
        >
          <CharacterRig
            slug="duong-qua"
            archetype="male"
            x={640}
            yStand={920}
            scale={1.12}
            expression={seg.duongQua.expression}
            action={seg.duongQua.action}
            propType="heavy_iron_sword"
            stateDurationFrames={seg.durationFrames}
          />
          <CharacterRig
            slug="tieu-long-nu"
            archetype="female"
            x={1280}
            yStand={920}
            scale={1.12}
            flipX
            expression={seg.tieuLongNu.expression}
            action={seg.tieuLongNu.action}
            propType="slender_jade_sword"
            stateDurationFrames={seg.durationFrames}
          />
          <HudBadge
            name="Dương Quá"
            expression={seg.duongQua.expression}
            action={seg.duongQua.action}
            align="left"
          />
          <HudBadge
            name="Tiểu Long Nữ (flipX)"
            expression={seg.tieuLongNu.expression}
            action={seg.tieuLongNu.action}
            align="right"
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
