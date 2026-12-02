import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { PortraitMedallion } from '../components/PortraitMedallion';
import { detailFont, revealText, titleFont } from '../components/typography';

const cream = '#FFF1D9';
const gold = '#F8D68C';

/** Thẻ bối cảnh đặt bên trái khung hình. */
export const EraTag: React.FC<{
  title: string;
  subtitle?: string;
  accentColor?: string;
  opacity?: number;
}> = ({ title, subtitle, accentColor = gold, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  return (
    <div style={{
      position: 'absolute', top: 108, left: 128, opacity, padding: '14px 28px 16px',
      background: 'linear-gradient(180deg, #2D201AF5 0%, #1C1411FA 100%)',
      border: '1px solid #DDA95870',
      borderLeft: `5px solid ${accentColor}`,
      borderRadius: 6,
      color: cream,
      boxShadow: 'inset 0 0 0 1px #140D0B88, inset 0 0 0 3px #DDA95826, 0 10px 24px #10090778',
      pointerEvents: 'none',
    }}>
      <div style={{ font: `630 53px/1.02 ${titleFont}`, color: accentColor, textShadow: '0 2px 6px #0E0705B0' }}>{title}</div>
      {subtitle && <div style={{ font: `590 27px/1.22 ${detailFont}`, marginTop: 5, color: '#EFE1C8' }}>{subtitle}</div>}
    </div>
  );
};

/** Tựa đề theo mốc lời bình, có nét kẻ mở cùng chữ. */
export const KeywordCallout: React.FC<{
  text: string;
  subtext?: string;
  frame: number;
  startFrame: number;
  endFrame: number;
  top?: number;
  accentColor?: string;
}> = ({ text, subtext, frame, startFrame, endFrame, top = 160, accentColor = gold }) => {
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const maxRamp = Math.max(1, Math.floor((endFrame - startFrame) / 3));
  const entrance = revealText(frame - startFrame, Math.min(maxRamp, Math.max(1, Math.round(0.38 * fps))));
  const exit = interpolate(endFrame - frame, [0, Math.min(maxRamp, Math.max(1, Math.round(0.28 * fps)))], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  return (
    <div style={{
      position: 'absolute', top: Math.max(top, 108), left: '50%',
      width: 'max-content', maxWidth: 1430, boxSizing: 'border-box',
      transform: `translate(-50%, ${(1 - entrance) * 15}px)`,
      opacity: Math.min(entrance, exit), padding: subtext ? '15px 36px 15px' : '12px 36px 14px',
      border: '1.5px solid #DDA9588A', borderRadius: 8, backgroundColor: '#231917F6',
      backgroundImage: 'linear-gradient(180deg, #33231CD0 0%, #1B1311F2 100%)',
      boxShadow: 'inset 0 0 0 3px #140D0B99, inset 0 0 0 4px #DDA95838, 0 12px 28px #0D070685',
      textAlign: 'center', pointerEvents: 'none',
    }}>
      <div style={{
        font: `640 ${text.length > 53 ? 44 : 51}px/1.04 ${titleFont}`,
        color: accentColor, textWrap: 'balance', textShadow: '0 2px 8px #0C0705B8',
      }}>{text}</div>
      {subtext && <div style={{
        marginTop: 6, font: `570 26px/1.18 ${detailFont}`, color: cream, textWrap: 'balance',
      }}>{subtext}</div>}
      <div style={{
        position: 'absolute', width: 64, height: 2.5, background: accentColor,
        left: '50%', bottom: 0, transform: `translateX(-50%) scaleX(${entrance})`,
        boxShadow: `0 0 8px ${accentColor}88`,
      }} />
    </div>
  );
};

export const SvgPropShowcase: React.FC<{
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  appearFrame?: number;
  label?: string;
  labelOnPaper?: boolean;
  scale?: number;
  opacity?: number;
}> = ({ src, x, y, width, height, appearFrame = 0, label, labelOnPaper, scale = 1, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < appearFrame) return null;

  const enter = revealText(frame - appearFrame, Math.max(1, Math.round(0.48 * fps)));

  return (
    <div style={{
      position: 'absolute', left: x - width / 2, top: y - height / 2, width,
      display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none',
      opacity: enter * opacity, transform: `translateY(${(1 - enter) * 15}px) scale(${scale})`,
    }}>
      <Img src={staticFile(src)} style={{
        width, height, objectFit: 'contain', filter: 'drop-shadow(0 8px 14px #140D0880)',
      }} />
      {label && (
        <div style={{
          width: 'max-content', maxWidth: Math.max(194, width + 52), boxSizing: 'border-box',
          marginTop: 7, padding: '6px 12px 6px', borderRadius: 5,
          border: labelOnPaper ? undefined : '1px solid #DDA9587A',
          background: labelOnPaper ? undefined : 'linear-gradient(180deg, #2C1F1AF5 0%, #1D1412FA 100%)',
          boxShadow: labelOnPaper ? undefined : 'inset 0 0 0 1px #130C0A88, 0 6px 14px #10090770',
          color: labelOnPaper ? '#643f31' : cream,
          font: `590 23px/1.12 ${detailFont}`,
          textAlign: 'center', textWrap: 'balance',
        }}>{label}</div>
      )}
    </div>
  );
};

export const FloatingPortraitBadge: React.FC<{
  slug: string;
  name: string;
  x: number;
  y: number;
  size?: number;
  appearFrame?: number;
  subtitle?: string;
  accentColor?: string;
  opacity?: number;
}> = ({ slug, name, x, y, size = 134, appearFrame = 0, subtitle, accentColor = gold, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < appearFrame) return null;

  const enter = revealText(frame - appearFrame, Math.max(1, Math.round(0.45 * fps)));

  return (
    <div style={{
      position: 'absolute', left: x - 128, top: y - size / 2, width: 256,
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      opacity: enter * opacity, transform: `translateY(${12 * (1 - enter)}px)`, pointerEvents: 'none',
    }}>
      <div style={{
        borderRadius: '50%', padding: 2,
        border: '1.5px solid #DDA95888',
        boxShadow: '0 8px 18px #120A0878',
      }}>
        <PortraitMedallion slug={slug} size={size} />
      </div>
      <div style={{
        maxWidth: '100%', boxSizing: 'border-box', marginTop: 8, padding: '6px 13px 7px',
        borderRadius: 6, border: '1px solid #DDA95882',
        background: 'linear-gradient(180deg, #2D201AF6 0%, #1C1411FA 100%)',
        color: accentColor,
        textAlign: 'center', textWrap: 'balance', font: `630 30px/1.03 ${titleFont}`,
        boxShadow: 'inset 0 0 0 1px #140D0B88, inset 0 0 0 2px #DDA95826, 0 8px 18px #120A0878',
      }}>
        {name}
        {subtitle && <div style={{
          marginTop: 4, font: `560 21px/1.13 ${detailFont}`, color: cream,
        }}>{subtitle}</div>}
      </div>
    </div>
  );
};

export * from '../components/WuxiaOverlayKit';

/** Inline crossed-swords glyph for plaques (U+2694 is absent from bundled TTFs). */
export const CrossedSwordsIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = '#F5D27B',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden
    style={{ display: 'inline-block', verticalAlign: '-0.14em', margin: '0 6px' }}
  >
    <path
      d="M4 19l2 2 3-3 1.5 1.5 1.4-1.4-1.5-1.5L19 8l1-4-4 1-8.6 8.6-1.5-1.5-1.4 1.4 1.5 1.5L4 19z"
      fill={color}
      stroke="#23120A"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M20 19l-2 2-3-3-1.5 1.5-1.4-1.4 1.5-1.5L5 8 4 4l4 1 8.6 8.6 1.5-1.5 1.4 1.4-1.5 1.5L20 19z"
      fill={color}
      stroke="#23120A"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/** Inline right arrow glyph for CrimsonPro headings (arrow codepoints are absent from CrimsonPro.ttf). */
export const InlineArrow: React.FC<{ size?: number; color?: string }> = ({
  size = 30,
  color = '#9D6B4E',
}) => (
  <svg
    width={size}
    height={size * 0.72}
    viewBox="0 0 28 20"
    fill="none"
    aria-hidden
    style={{ display: 'inline-block', verticalAlign: 'middle' }}
  >
    <path
      d="M2 10h22m0 0l-7-7m7 7l-7 7"
      stroke={color}
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
