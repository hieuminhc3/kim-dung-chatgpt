import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { CharacterRig } from '../components/CharacterRig';
import {
  ACTION_ANIM_SPECS,
  EXPRESSION_ANIM_SPECS,
  type ActionState,
  type CharacterArchetype,
  type ExpressionState,
} from '../config/characterAnimations';

export interface PreviewSegment {
  title: string;
  durationFrames: number;
  expression: ExpressionState;
  action: ActionState;
}

export const PREVIEW_SEGMENTS: PreviewSegment[] = [
  { title: '01. Enter + Neutral', durationFrames: 60, expression: 'neutral', action: 'enter' },
  { title: '02. Happy + Talk', durationFrames: 60, expression: 'happy', action: 'talk' },
  { title: '03. Neutral + Point', durationFrames: 60, expression: 'neutral', action: 'point' },
  { title: '04. Happy + Wave', durationFrames: 60, expression: 'happy', action: 'wave' },
  { title: '05. Neutral + Walk', durationFrames: 60, expression: 'neutral', action: 'walk' },
  { title: '06. Happy + Walk Hop', durationFrames: 60, expression: 'happy', action: 'walk_hop' },
  { title: '07. Happy + Nod', durationFrames: 60, expression: 'happy', action: 'nod' },
  { title: '08. Sad + Shake Head', durationFrames: 60, expression: 'sad', action: 'shake_head' },
  { title: '09. Surprised + Startle', durationFrames: 60, expression: 'surprised', action: 'startle' },
  { title: '10. Fearful + Shiver', durationFrames: 60, expression: 'fearful', action: 'shiver' },
  { title: '11. Angry + Prop Swing', durationFrames: 72, expression: 'angry', action: 'prop_swing' },
  { title: '12. Fearful + Hit Recoil', durationFrames: 60, expression: 'fearful', action: 'hit_recoil' },
];

export const PREVIEW_TOTAL_FRAMES = PREVIEW_SEGMENTS.reduce(
  (sum, s) => sum + s.durationFrames,
  0
);

export const CharacterStatePreview: React.FC<{
  slug?: string;
  displayName?: string;
  archetype?: CharacterArchetype;
  propType?: string;
}> = ({
  slug = 'duong-qua',
  displayName = 'Dương Quá',
  archetype = 'male',
  propType = 'heavy_iron_sword',
}) => {
  const frame = useCurrentFrame();
  let cursor = 0;
  const timed = PREVIEW_SEGMENTS.map((seg) => {
    const start = cursor;
    cursor += seg.durationFrames;
    return { ...seg, start };
  });
  const active =
    timed.find((s) => frame >= s.start && frame < s.start + s.durationFrames) ??
    timed[timed.length - 1];

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #F3E9D4 0%, #E7D8BA 68%, #D6C39E 68.3%, #CBB58D 100%)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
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
          <div style={{ fontSize: 30, fontWeight: 800, color: '#FFE2B3' }}>
            {displayName} — {active.title}
          </div>
          <div style={{ fontSize: 19, marginTop: 4, color: '#EAE0CC' }}>
            {EXPRESSION_ANIM_SPECS[active.expression].labelVi} ·{' '}
            {ACTION_ANIM_SPECS[active.action].labelVi}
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
          FRAME {String(frame).padStart(3, '0')} / {PREVIEW_TOTAL_FRAMES}
        </div>
      </div>

      {timed.map((seg) => (
        <Sequence key={seg.title} from={seg.start} durationInFrames={seg.durationFrames}>
          <CharacterRig
            slug={slug}
            archetype={archetype}
            x={960}
            yStand={925}
            scale={1.15}
            expression={seg.expression}
            action={seg.action}
            propType={propType || undefined}
            stateDurationFrames={seg.durationFrames}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
