import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { SpokenText } from './SpokenText';
import { RubberStamp } from './WuxiaOverlayKit';
import { detailFont, revealText, titleFont } from './typography';

export const StudioTextPanel: React.FC<React.PropsWithChildren<{
  title: string;
  eyebrow?: string;
  description?: React.ReactNode;
  startFrame?: number;
  titleAt?: number;
  titleWordFrames?: readonly number[];
  align?: 'left' | 'center';
  stampText?: string;
  accentBarColor?: string;
}>> = ({
  title,
  eyebrow,
  description,
  startFrame = 0,
  titleAt,
  titleWordFrames,
  align = 'center',
  stampText,
  accentBarColor = '#B58A63',
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const enter = revealText(frame - startFrame, Math.max(1, Math.round(fps * 0.5)));

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 12 }}>
      <article style={{
        position: 'relative',
        width: '100%', boxSizing: 'border-box', padding: '24px 26px',
        background: 'linear-gradient(180deg, #EEE2C4 0%, #E4D3B0 100%)',
        color: '#2E2111', border: '1.5px solid #9D6B4E',
        borderTop: `4px solid ${accentBarColor}`, borderRadius: 9,
        boxShadow: 'inset 0 0 0 4px #EEE2C480, inset 0 0 0 5px #9D6B4E66, 0 12px 28px #1E130D4D',
        fontFamily: detailFont, textAlign: align, opacity: enter, transform: `translateY(${(1 - enter) * 17}px)`,
      }}>
        {stampText && (
          <div style={{ position: 'absolute', top: 14, right: 16, pointerEvents: 'none', zIndex: 2 }}>
            <RubberStamp
              text={stampText}
              startFrame={startFrame + Math.round(fps * 0.35)}
              inline
              size="sm"
            />
          </div>
        )}
        {eyebrow && <div style={{
          fontSize: 22, lineHeight: 1.1, fontWeight: 680, color: '#814b39', marginBottom: 9,
        }}>
          <SpokenText startFrame={startFrame} color="#814b39">{eyebrow}</SpokenText>
        </div>}
        <div style={{ font: `610 45px/1.01 ${titleFont}`, textWrap: 'balance' }}>
          <SpokenText startFrame={titleAt ?? startFrame + Math.round(fps * (eyebrow ? 0.14 : 0))}
            wordFrames={titleWordFrames} color="#2E2111">{title}</SpokenText>
        </div>
        {description && <div style={{ marginTop: 13, fontSize: 28, lineHeight: 1.24, textWrap: 'pretty' }}>{description}</div>}
        {children}
      </article>
    </div>
  );
};
