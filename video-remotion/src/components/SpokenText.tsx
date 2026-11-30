import React from 'react';
import { interpolateColors, useCurrentFrame, useVideoConfig } from 'remotion';
import { revealText } from './typography';

interface SpokenTextProps {
  children: string;
  startFrame: number;
  /** Optional individual onsets for text that is read word for word. */
  wordFrames?: readonly number[];
  color?: string;
  accentColor?: string;
}

export const SpokenText: React.FC<SpokenTextProps> = ({
  children, startFrame, wordFrames, color = '#392921', accentColor = '#95602e',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.max(1, Math.round(fps * 0.08));

  return (
    <>
      {children.trim().split(/\s+/u).map((word, index) => {
        const at = wordFrames?.[index] ?? startFrame + index * step;
        const reveal = revealText(frame - at + 1, fps * 0.24);
        return (
          <React.Fragment key={index}>
            {index > 0 && ' '}
            <span style={{
              display: 'inline-block', opacity: reveal, translate: `0 ${7 * (1 - reveal)}px`,
              color: interpolateColors(frame - at, [0, fps * 0.34], [accentColor, color]),
            }}>{word}</span>
          </React.Fragment>
        );
      })}
    </>
  );
};
