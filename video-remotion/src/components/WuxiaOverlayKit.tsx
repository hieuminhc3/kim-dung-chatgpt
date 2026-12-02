import React from 'react';
import {
  Easing,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { STAGE_CHARACTER_SCALE, STAGE_GROUND_REF_Y } from '../config/characterAnimations';
import {
  getVariantContourFilter,
  renderVariantBackLayer,
  renderVariantFrontLayer,
  resolveAuraVariant,
  type AuraPalette,
  type ContourQiVariant,
} from './CharacterAuraStyles';
import { PortraitMedallion } from './PortraitMedallion';
import { detailFont, revealText, titleFont } from './typography';

export type { ContourQiVariant };

export const WUXIA_PALETTE = {
  paperLight: '#EEE2C4',
  paperDark: '#C3B79F',
  paperMid: '#E4D3B0',
  ink: '#2E2111',
  inkDark: '#1B1514',
  sealRed: '#B8352A',
  bronzeGold: '#C29023',
  warmGold: '#E5B85B',
  jadeGreen: '#7D947A',
  indigoBlue: '#2B5B84',
  borderBrown: '#9D6B4E',
  creamText: '#FFF5DF',
} as const;

const clampOpts = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const fadeEdge = (frame: number, startFrame: number, endFrame: number, inDur = 6, outDur = 6) => {
  const maxDur = Math.max(1, Math.floor((endFrame - startFrame) / 2));
  const enter = interpolate(frame - startFrame, [0, Math.min(inDur, maxDur)], [0, 1], clampOpts);
  const exit = interpolate(endFrame - frame, [0, Math.min(outDur, maxDur)], [0, 1], clampOpts);
  return Math.min(enter, exit);
};

// ---------------------------------------------------------------------------
// 1. StepProgressPill
// ---------------------------------------------------------------------------
export interface StepProgressPillProps {
  portraitSlug?: string;
  totalSteps: number;
  activeStep: number;
  stepLabel: string;
  accentColor?: string;
  hidden?: boolean;
}

export const StepProgressPill: React.FC<StepProgressPillProps> = ({
  portraitSlug,
  totalSteps,
  activeStep,
  stepLabel,
  accentColor = WUXIA_PALETTE.sealRed,
  hidden = false,
}) => {
  const frame = useCurrentFrame();
  const enterOpacity = interpolate(frame, [0, 10], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const opacity = hidden ? 0 : enterOpacity;
  const count = Math.max(1, Math.floor(totalSteps));

  return (
    <div
      style={{
        position: 'absolute',
        top: 32,
        left: 42,
        zIndex: 45,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: portraitSlug ? '7px 18px 7px 9px' : '8px 18px',
        borderRadius: 999,
        background: 'linear-gradient(180deg, #271C19F2 0%, #191210F6 100%)',
        border: '1.5px solid #DDA95875',
        boxShadow: 'inset 0 0 0 1px #140D0B88, 0 8px 20px #100A0870',
        opacity,
        pointerEvents: 'none',
      }}
    >
      {portraitSlug && (
        <div
          style={{
            borderRadius: '50%',
            padding: 2,
            border: `1.5px solid ${accentColor}`,
            background: '#17110F',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <PortraitMedallion slug={portraitSlug} size={38} />
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {Array.from({ length: count }, (_, idx) => {
          const stepNumber = idx + 1;
          const isActive = stepNumber === activeStep;
          const isDone = stepNumber < activeStep;
          return (
            <div
              key={stepNumber}
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: detailFont,
                fontSize: 15,
                fontWeight: isActive ? 800 : 650,
                fontVariantNumeric: 'tabular-nums',
                background: isActive
                  ? accentColor
                  : isDone
                    ? '#4A3628'
                    : '#2B201C',
                color: isActive
                  ? '#FFFFFF'
                  : isDone
                    ? '#F3DFB8'
                    : '#A6937B',
                border: isActive
                  ? '1.5px solid #FFF2CECC'
                  : isDone
                    ? '1px solid #C2902388'
                    : '1px solid #6E584780',
                boxShadow: isActive ? `0 0 10px ${accentColor}88` : undefined,
              }}
            >
              {stepNumber}
            </div>
          );
        })}
      </div>

      <div
        style={{
          width: 1,
          height: 20,
          background: '#DDA95855',
        }}
      />

      <span
        style={{
          fontFamily: detailFont,
          fontSize: 17,
          fontWeight: 740,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          color: '#FFF2D6',
          whiteSpace: 'nowrap',
        }}
      >
        {stepLabel}
      </span>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. InkBrushIntroCard
// ---------------------------------------------------------------------------
export interface InkBrushIntroCardProps {
  startFrame: number;
  endFrame: number;
  eyebrow: string;
  name: string;
  subtitle?: string;
  stampText?: string;
  accentColor?: string;
  align?: 'right' | 'left';
  top?: number;
}

export const InkBrushIntroCard: React.FC<InkBrushIntroCardProps> = ({
  startFrame,
  endFrame,
  eyebrow,
  name,
  subtitle,
  stampText,
  accentColor = '#E5B85B',
  align = 'right',
  top = 300,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame >= endFrame) return null;

  const age = frame - startFrame;
  const brushWipe = interpolate(age, [0, 10], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const nameWipe = interpolate(age, [2, 14], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const subReveal = revealText(age - 6, 10);
  const exitOpacity = interpolate(endFrame - frame, [0, 8], [0, 1], clampOpts);

  const posStyle: React.CSSProperties =
    align === 'right' ? { right: 110 } : { left: 110 };

  return (
    <div
      style={{
        position: 'absolute',
        top,
        ...posStyle,
        width: 780,
        zIndex: 40,
        opacity: exitOpacity,
        pointerEvents: 'none',
      }}
    >
      {/* Ink-brush SVG backdrop with tapered right bristle tails */}
      <div
        style={{
          position: 'relative',
          padding: '26px 76px 28px 42px',
          clipPath: `inset(0 ${(1 - brushWipe) * 100}% 0 0)`,
        }}
      >
        <svg
          viewBox="0 0 780 220"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            overflow: 'visible',
            filter: 'drop-shadow(0 12px 24px #09060688)',
          }}
        >
          <path
            d="M 18 14 C 130 6, 460 8, 695 16 L 772 20 L 716 32 L 758 46 L 705 56 C 722 86, 725 128, 704 160 L 764 170 L 712 184 L 748 198 L 672 204 C 455 212, 165 210, 14 202 C 3 145, 4 72, 18 14 Z"
            fill="#1B1514EB"
          />
          {/* Bristle streak accents at right tail */}
          <path
            d="M 650 28 L 776 26 M 662 72 L 748 69 M 658 148 L 766 151 M 635 190 L 752 192"
            stroke="#1B1514DC"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M 24 22 L 664 22"
            stroke={accentColor}
            strokeOpacity="0.48"
            strokeWidth="1.5"
          />
        </svg>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div
            style={{
              fontFamily: detailFont,
              fontSize: 24,
              fontWeight: 750,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: accentColor,
              textShadow:
                '0 2px 8px #000000E0, -1px -1px 0 #120B09, 1px -1px 0 #120B09, -1px 1px 0 #120B09, 1px 1px 0 #120B09',
            }}
          >
            {eyebrow}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              marginTop: 6,
            }}
          >
            <div
              style={{
                fontFamily: titleFont,
                fontSize: 64,
                fontWeight: 760,
                lineHeight: 1.04,
                color: '#FFF5DF',
                textShadow:
                  '0 0 22px #E5B85B66, 0 3px 12px #000000D9',
                clipPath: `inset(0 ${(1 - nameWipe) * 100}% 0 0)`,
              }}
            >
              {name}
            </div>

            {stampText && (
              <RubberStamp
                text={stampText}
                startFrame={startFrame + 12}
                endFrame={endFrame}
                inline
                size="sm"
              />
            )}
          </div>

          {subtitle && (
            <div
              style={{
                marginTop: 10,
                fontFamily: detailFont,
                fontSize: 26,
                fontWeight: 560,
                lineHeight: 1.25,
                color: '#E5D8C3',
                opacity: subReveal,
                transform: `translateY(${(1 - subReveal) * 8}px)`,
                textShadow: '0 2px 6px #000000B0',
              }}
            >
              {subtitle}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3. WoodenSkillPlaque
// ---------------------------------------------------------------------------
export interface WoodenSkillPlaqueProps {
  text: React.ReactNode;
  subtext?: string;
  startFrame: number;
  endFrame: number;
  x?: number;
  top?: number;
}

export const WoodenSkillPlaque: React.FC<WoodenSkillPlaqueProps> = ({
  text,
  subtext,
  startFrame,
  endFrame,
  x = 960,
  top = 122,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const age = frame - startFrame;
  const s = spring({
    frame: age,
    fps,
    config: { damping: 11, stiffness: 225, mass: 0.65 },
  });
  const scale = 0.84 + s * 0.16;
  const opacity = fadeEdge(frame, startFrame, endFrame, 5, 7);

  const rivetStyle = (pos: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: 'radial-gradient(circle at 35% 35%, #FFE7A6, #B87F2A)',
    border: '1px solid #3A200D',
    boxShadow: '0 1px 2px #00000080',
    ...pos,
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top,
        zIndex: 44,
        transform: `translateX(-50%) scale(${scale})`,
        opacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'relative',
          padding: subtext ? '15px 46px 16px' : '14px 46px',
          background: 'linear-gradient(180deg, #5F3B25 0%, #3F2416 100%)',
          border: '2.5px solid #23120A',
          borderRadius: 8,
          boxShadow:
            '0 12px 28px #0D07058A, inset 0 1px 0 #8E5E3E66',
          textAlign: 'center',
          minWidth: 280,
          maxWidth: 1180,
        }}
      >
        {/* Inner gold hairline border */}
        <div
          style={{
            position: 'absolute',
            inset: 6,
            border: '1.5px solid #DDA958',
            borderRadius: 4,
            pointerEvents: 'none',
          }}
        />
        {/* Four corner gold rivets */}
        <div style={rivetStyle({ top: 10, left: 10 })} />
        <div style={rivetStyle({ top: 10, right: 10 })} />
        <div style={rivetStyle({ bottom: 10, left: 10 })} />
        <div style={rivetStyle({ bottom: 10, right: 10 })} />

        <div
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            fontFamily: titleFont,
            fontSize: 36,
            fontWeight: 760,
            lineHeight: 1.08,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#FFF2D0',
            textShadow: '0 2px 5px #1A0D07CC',
            whiteSpace: 'nowrap',
          }}
        >
          {text}
        </div>
        {subtext && (
          <div
            style={{
              position: 'relative',
              marginTop: 5,
              fontFamily: detailFont,
              fontSize: 21,
              fontWeight: 600,
              color: '#ECD4AB',
              textShadow: '0 1px 3px #1A0D07B0',
            }}
          >
            {subtext}
          </div>
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. RubberStamp
// ---------------------------------------------------------------------------
export interface RubberStampProps {
  text: string;
  startFrame: number;
  endFrame?: number;
  x?: number;
  y?: number;
  inline?: boolean;
  angle?: number;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}

const STAMP_SIZES = {
  sm: { fontSize: 18, padding: '5px 12px', inset: 3, radius: 5 },
  md: { fontSize: 24, padding: '7px 16px', inset: 4, radius: 6 },
  lg: { fontSize: 32, padding: '10px 22px', inset: 5, radius: 8 },
} as const;

export const RubberStamp: React.FC<RubberStampProps> = ({
  text,
  startFrame,
  endFrame,
  x = 960,
  y = 540,
  inline = false,
  angle = -4,
  color = WUXIA_PALETTE.sealRed,
  size = 'md',
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || (endFrame !== undefined && frame >= endFrame)) {
    return null;
  }

  const age = frame - startFrame;
  const slam = interpolate(age, [0, 6], [1.46, 1.0], {
    ...clampOpts,
    easing: Easing.out(Easing.back(1.35)),
  });
  const enterOpacity = interpolate(age, [0, 3], [0, 1], clampOpts);
  const exitOpacity =
    endFrame !== undefined
      ? interpolate(endFrame - frame, [0, 6], [0, 1], clampOpts)
      : 1;

  // Deterministic 1.5px paper-impact tremor right as the stamp touches down
  const shakeX = interpolate(age, [5, 6, 7, 8], [0, 1.5, -1.1, 0], clampOpts);
  const shakeY = interpolate(age, [5, 6, 7, 8], [0, -1.5, 1.0, 0], clampOpts);

  const preset = STAMP_SIZES[size];

  const stampBody = (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: preset.padding,
        background: color,
        border: `2px solid ${color}`,
        borderRadius: preset.radius,
        boxShadow: '0 4px 12px #1A080659, inset 0 0 0 1px #FFFFFF24',
        transform: `translate(${shakeX}px, ${shakeY}px) rotate(${angle}deg) scale(${slam})`,
        opacity: enterOpacity * exitOpacity,
      }}
    >
      {/* Inner cream-white dashed ink edge */}
      <div
        style={{
          position: 'absolute',
          inset: preset.inset,
          border: '1.5px dashed #F9EED8D4',
          borderRadius: Math.max(2, preset.radius - 2),
          pointerEvents: 'none',
        }}
      />
      <span
        style={{
          position: 'relative',
          fontFamily: titleFont,
          fontSize: preset.fontSize,
          fontWeight: 800,
          lineHeight: 1,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          color: '#FFF7E6',
          whiteSpace: 'nowrap',
          textShadow: '0 1px 2px #4A0E0A80',
        }}
      >
        {text}
      </span>
    </div>
  );

  if (inline) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          verticalAlign: 'middle',
          pointerEvents: 'none',
        }}
      >
        {stampBody}
      </span>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex: 52,
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
      }}
    >
      {stampBody}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5. ImpactFrameFlash
// ---------------------------------------------------------------------------
export interface ImpactFrameFlashProps {
  frame: number;
  impactAt: number;
  duration?: number;
  x?: number;
  y?: number;
  accent?: string;
}

export const ImpactFrameFlash: React.FC<ImpactFrameFlashProps> = ({
  frame,
  impactAt,
  duration = 3,
  x = 960,
  y = 640,
  accent = '#FFF2CE',
}) => {
  const safeDuration = Math.max(1, duration);
  const shockStart = impactAt + safeDuration;
  const shockEnd = shockStart + 15;

  if (frame < impactAt || frame >= shockEnd) return null;

  // Phase 1: Binary black / cream-gold anime impact frame + 36 converging speed lines
  if (frame < shockStart) {
    const local = frame - impactAt;
    const isInverted = local % 2 === 1;
    const bgColor = isInverted ? '#130D0C' : accent;
    const rayColor = isInverted ? accent : '#18100E';
    const coreColor = isInverted ? '#FFFFFF' : '#18100E';

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 75,
          pointerEvents: 'none',
          backgroundColor: bgColor,
          mixBlendMode: 'normal',
          opacity: 0.92,
        }}
      >
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0 }}
        >
          {Array.from({ length: 36 }, (_, i) => {
            const angle = (i / 36) * Math.PI * 2 + local * 0.05;
            const innerR = 46 + random(`impact-r-${i}-${local}`) * 70;
            const outerR = 1350;
            const spread = 0.014 + random(`impact-w-${i}`) * 0.022;
            const x1 = x + Math.cos(angle) * innerR;
            const y1 = y + Math.sin(angle) * innerR;
            const x2 = x + Math.cos(angle - spread) * outerR;
            const y2 = y + Math.sin(angle - spread) * outerR;
            const x3 = x + Math.cos(angle + spread) * outerR;
            const y3 = y + Math.sin(angle + spread) * outerR;
            return (
              <polygon
                key={i}
                points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`}
                fill={rayColor}
                opacity={0.88}
              />
            );
          })}
          <circle cx={x} cy={y} r={110} fill={accent} opacity={0.95} />
          <circle cx={x} cy={y} r={54} fill={coreColor} opacity={0.95} />
        </svg>
      </div>
    );
  }

  // Phase 2: Expanding elliptical white-gold shockwave ring
  const shockProgress = interpolate(frame, [shockStart, shockEnd], [0, 1], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });
  const rx = interpolate(shockProgress, [0, 1], [42, 620]);
  const ry = rx * 0.42;
  const strokeWidth = interpolate(shockProgress, [0, 1], [5.5, 0.6]);
  const opacity = interpolate(shockProgress, [0, 1], [0.82, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 74,
        pointerEvents: 'none',
      }}
    >
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        <ellipse
          cx={x}
          cy={y}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={accent}
          strokeWidth={strokeWidth}
          opacity={opacity}
        />
        <ellipse
          cx={x}
          cy={y}
          rx={rx * 0.78}
          ry={ry * 0.78}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={Math.max(0.5, strokeWidth * 0.55)}
          opacity={opacity * 0.75}
        />
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 6. ActionSlashKeywords
// ---------------------------------------------------------------------------
export interface ActionSlashKeywordsProps {
  items: readonly { label: string; slashAt: number }[];
  startFrame: number;
  endFrame: number;
  y?: number;
}

export const ActionSlashKeywords: React.FC<ActionSlashKeywordsProps> = ({
  items,
  startFrame,
  endFrame,
  y = 238,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame >= endFrame) return null;

  const containerOpacity = fadeEdge(frame, startFrame, endFrame, 7, 7);
  const enterY = interpolate(frame - startFrame, [0, 9], [14, 0], {
    ...clampOpts,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 0,
        right: 0,
        zIndex: 43,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 24,
        opacity: containerOpacity,
        transform: `translateY(${enterY}px)`,
        pointerEvents: 'none',
      }}
    >
      {items.map((item, idx) => {
        const slashAge = frame - item.slashAt;
        const slashed = slashAge >= 0;
        const cutProgress = slashed
          ? interpolate(slashAge, [0, 6], [0, 1], {
              ...clampOpts,
              easing: Easing.out(Easing.cubic),
            })
          : 0;
        const sparkOpacity = slashed
          ? interpolate(slashAge, [0, 2, 9], [0, 1, 0], clampOpts)
          : 0;
        const textDim = slashed
          ? interpolate(slashAge, [2, 8], [1, 0.56], clampOpts)
          : 1;
        const jitterX = slashed
          ? interpolate(slashAge, [0, 2, 5], [0, 4, 0], clampOpts)
          : 0;

        const tipX = 6 + cutProgress * 88;
        const tipY = 58 - cutProgress * 16;

        return (
          <div
            key={`${item.label}-${idx}`}
            style={{
              position: 'relative',
              padding: '10px 24px 11px',
              borderRadius: 7,
              background: 'linear-gradient(180deg, #2A1E1AF2 0%, #1B1311F6 100%)',
              border: slashed
                ? '1.5px solid #B8352A99'
                : '1.5px solid #DDA95880',
              boxShadow: '0 8px 18px #10090775',
              transform: `translateX(${jitterX}px)`,
            }}
          >
            <span
              style={{
                fontFamily: titleFont,
                fontSize: 32,
                fontWeight: 680,
                color: '#FFF2D6',
                opacity: textDim,
                whiteSpace: 'nowrap',
              }}
            >
              {item.label}
            </span>

            {slashed && (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                style={{
                  position: 'absolute',
                  inset: '-6px -10px',
                  width: 'calc(100% + 20px)',
                  height: 'calc(100% + 12px)',
                  overflow: 'visible',
                }}
              >
                {/* Red-gold sword slash line */}
                <line
                  x1="6"
                  y1="58"
                  x2={tipX}
                  y2={tipY}
                  stroke={WUXIA_PALETTE.sealRed}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <line
                  x1="6"
                  y1="58"
                  x2={tipX}
                  y2={tipY}
                  stroke="#FFD875"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                {/* Cutting tip spark flash */}
                {sparkOpacity > 0.01 && (
                  <g
                    transform={`translate(${tipX}, ${tipY})`}
                    opacity={sparkOpacity}
                  >
                    <line
                      x1="-12"
                      y1="0"
                      x2="12"
                      y2="0"
                      stroke="#FFF5DF"
                      strokeWidth="2.5"
                    />
                    <line
                      x1="0"
                      y1="-14"
                      x2="0"
                      y2="14"
                      stroke="#FFD875"
                      strokeWidth="2.5"
                    />
                    <circle cx="0" cy="0" r="4.5" fill="#FFFFFF" />
                  </g>
                )}
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 7. NonLinearCounter
// ---------------------------------------------------------------------------
export interface NonLinearCounterProps {
  label: string;
  from: number;
  to: number;
  suffix?: string;
  startFrame: number;
  endFrame: number;
  slowLastBeats?: number;
  x?: number;
  y?: number;
}

export const NonLinearCounter: React.FC<NonLinearCounterProps> = ({
  label,
  from,
  to,
  suffix = '',
  startFrame,
  endFrame,
  slowLastBeats = 3,
  x = 960,
  y = 148,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame >= endFrame) return null;

  const age = frame - startFrame;
  const totalFrames = Math.max(1, endFrame - startFrame);
  const delta = to - from;
  const dir = delta >= 0 ? 1 : -1;
  const absDelta = Math.abs(delta);
  const beats = Math.min(absDelta, Math.max(0, Math.floor(slowLastBeats)));
  const fastTarget = to - dir * beats;

  const animWindow = Math.min(
    totalFrames,
    Math.max(10, Math.round(totalFrames * 0.72)),
  );

  let currentValue = to;
  let beatScale = 1;

  if (absDelta > 0) {
    if (beats === 0) {
      const p = interpolate(age, [0, animWindow], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.exp),
      });
      currentValue = Math.round(from + delta * p);
    } else {
      const beatFrames = Math.max(
        4,
        Math.min(9, Math.floor((animWindow * 0.55) / beats)),
      );
      const slowTotal = beats * beatFrames;
      const fastDuration = Math.max(1, animWindow - slowTotal);

      if (age < fastDuration) {
        const p = interpolate(age, [0, fastDuration], [0, 1], {
          ...clampOpts,
          easing: Easing.out(Easing.exp),
        });
        currentValue = Math.round(from + (fastTarget - from) * p);
      } else if (age < fastDuration + slowTotal) {
        const slowAge = age - fastDuration;
        const beatIdx = Math.min(beats - 1, Math.floor(slowAge / beatFrames));
        const beatLocal = slowAge - beatIdx * beatFrames;
        currentValue = fastTarget + dir * (beatIdx + 1);
        beatScale = interpolate(
          beatLocal,
          [0, 2, Math.min(6, beatFrames)],
          [1.0, 1.15, 1.0],
          clampOpts,
        );
      } else {
        currentValue = to;
      }
    }
  }

  const opacity = fadeEdge(frame, startFrame, endFrame, 6, 7);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex: 44,
        transform: 'translate(-50%, -50%)',
        opacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'baseline',
          gap: 18,
          padding: '12px 30px 14px',
          borderRadius: 10,
          background: 'linear-gradient(180deg, #2A1E1AF5 0%, #191210F7 100%)',
          border: '1.5px solid #DDA95888',
          boxShadow: 'inset 0 0 0 2px #140D0B99, 0 10px 26px #0F090880',
        }}
      >
        <span
          style={{
            fontFamily: detailFont,
            fontSize: 24,
            fontWeight: 680,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#E5D5BA',
          }}
        >
          {label}
        </span>
        <span
          style={{
            display: 'inline-block',
            fontFamily: titleFont,
            fontSize: 58,
            fontWeight: 800,
            lineHeight: 0.95,
            fontVariantNumeric: 'tabular-nums',
            color: '#F6D27A',
            textShadow: '0 0 16px #C2902366, 0 3px 8px #000000CC',
            transform: `scale(${beatScale})`,
          }}
        >
          {currentValue}
          {suffix}
        </span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 8. SceneTransitionOverlay
// ---------------------------------------------------------------------------
export interface SceneTransitionOverlayProps {
  mode: 'push-bar' | 'ink-blot' | 'iris-open' | 'iris-close' | 'gold-flash';
  startFrame?: number;
  durationInFrames?: number;
}

const INK_BLOT_NODES = Array.from({ length: 14 }, (_, i) => ({
  cx: 120 + random(`blot-x-${i}`) * 1680,
  cy: 90 + random(`blot-y-${i}`) * 900,
  maxR: 380 + random(`blot-r-${i}`) * 320,
  delay: random(`blot-d-${i}`) * 0.22,
}));

export const SceneTransitionOverlay: React.FC<SceneTransitionOverlayProps> = ({
  mode,
  startFrame = 0,
  durationInFrames = 16,
}) => {
  const frame = useCurrentFrame();
  const dur = Math.max(1, durationInFrames);
  if (frame < startFrame || frame >= startFrame + dur) return null;

  const progress = interpolate(frame - startFrame, [0, dur], [0, 1], clampOpts);

  if (mode === 'push-bar') {
    const rightEdge = interpolate(progress, [0, 0.55], [0, 1920], {
      ...clampOpts,
      easing: Easing.inOut(Easing.cubic),
    });
    const leftEdge = interpolate(progress, [0.38, 1], [0, 1920], {
      ...clampOpts,
      easing: Easing.inOut(Easing.cubic),
    });
    const width = Math.max(0, rightEdge - leftEdge);
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 80,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: leftEdge,
            width,
            background: 'linear-gradient(90deg, #16100E 0%, #241916 50%, #16100E 100%)',
            borderLeft: '3px solid #C29023CC',
            borderRight: '3px solid #C29023CC',
            boxShadow: '0 0 28px #0A0605AA',
          }}
        />
      </div>
    );
  }

  if (mode === 'ink-blot') {
    const fadeOut = interpolate(progress, [0.58, 1], [1, 0], clampOpts);
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 80,
          pointerEvents: 'none',
          opacity: fadeOut,
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {INK_BLOT_NODES.map((node, i) => {
            const localP = interpolate(
              progress,
              [node.delay, Math.min(0.75, node.delay + 0.45)],
              [0, 1],
              { ...clampOpts, easing: Easing.out(Easing.cubic) },
            );
            return (
              <circle
                key={i}
                cx={node.cx}
                cy={node.cy}
                r={node.maxR * localP}
                fill="#1B1514"
              />
            );
          })}
        </svg>
      </div>
    );
  }

  if (mode === 'iris-open' || mode === 'iris-close') {
    const maxRadius = 1160;
    const r =
      mode === 'iris-open'
        ? interpolate(progress, [0, 1], [0, maxRadius], {
            ...clampOpts,
            easing: Easing.out(Easing.cubic),
          })
        : interpolate(progress, [0, 1], [maxRadius, 0], {
            ...clampOpts,
            easing: Easing.in(Easing.cubic),
          });
    const safeR = Math.max(0.5, r);
    const holePath = `M 0 0 H 1920 V 1080 H 0 Z M 960 540 m -${safeR}, 0 a ${safeR},${safeR} 0 1,0 ${safeR * 2},0 a ${safeR},${safeR} 0 1,0 -${safeR * 2},0`;

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 80,
          pointerEvents: 'none',
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <path d={holePath} fill="#140E0D" fillRule="evenodd" />
          <circle
            cx="960"
            cy="540"
            r={safeR}
            fill="none"
            stroke="#C29023AA"
            strokeWidth="3"
          />
        </svg>
      </div>
    );
  }

  // 'gold-flash'
  const flashOpacity = interpolate(progress, [0, 0.25, 1], [0, 0.9, 0], clampOpts);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 80,
        pointerEvents: 'none',
        opacity: flashOpacity,
        background:
          'radial-gradient(circle at 50% 50%, #FFF7DC 0%, #F5D687 48%, #C29023 100%)',
      }}
    />
  );
};

// ---------------------------------------------------------------------------
// 9. ParchmentCard
// ---------------------------------------------------------------------------
export type ParchmentCardProps = React.PropsWithChildren<{
  style?: React.CSSProperties;
  accentBarColor?: string;
}>;

export const ParchmentCard: React.FC<ParchmentCardProps> = ({
  children,
  style,
  accentBarColor,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        boxSizing: 'border-box',
        padding: '22px 26px',
        background: `linear-gradient(180deg, ${WUXIA_PALETTE.paperLight} 0%, #DFD1B1 58%, ${WUXIA_PALETTE.paperDark} 100%)`,
        color: WUXIA_PALETTE.ink,
        border: `1.5px solid ${WUXIA_PALETTE.borderBrown}`,
        borderTop: accentBarColor
          ? `4px solid ${accentBarColor}`
          : `1.5px solid ${WUXIA_PALETTE.borderBrown}`,
        borderRadius: 8,
        boxShadow:
          'inset 0 0 0 4px #EEE2C488, inset 0 0 0 5px #9D6B4E70, 0 10px 24px #1E130D4D',
        fontFamily: detailFont,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 10. BalanceScaleDiagram
// ---------------------------------------------------------------------------
export interface BalanceScaleDiagramProps {
  leftLabel: string;
  leftSlug?: string;
  rightLabel: string;
  rightSlug?: string;
  tilt: -1 | 0 | 1;
  stampText?: string;
  startFrame: number;
}

export const BalanceScaleDiagram: React.FC<BalanceScaleDiagramProps> = ({
  leftLabel,
  leftSlug,
  rightLabel,
  rightSlug,
  tilt,
  stampText,
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const age = frame - startFrame;
  const enter = revealText(age, Math.max(1, Math.round(fps * 0.4)));
  const tiltSpring = spring({
    frame: Math.max(0, age - 4),
    fps,
    config: { damping: 13, stiffness: 130, mass: 0.9 },
  });
  const targetAngle = tilt === -1 ? -11 : tilt === 1 ? 11 : 0;
  const beamAngle = targetAngle * tiltSpring;
  const rad = (beamAngle * Math.PI) / 180;

  // Beam pivot at (320, 108), half-span 185
  const pivotX = 320;
  const pivotY = 108;
  const arm = 185;
  const leftHookX = pivotX - Math.cos(rad) * arm;
  const leftHookY = pivotY - Math.sin(rad) * arm;
  const rightHookX = pivotX + Math.cos(rad) * arm;
  const rightHookY = pivotY + Math.sin(rad) * arm;

  return (
    <div
      style={{
        position: 'relative',
        width: 640,
        height: 360,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 14}px)`,
        pointerEvents: 'none',
      }}
    >
      <svg
        width="640"
        height="360"
        viewBox="0 0 640 360"
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* Base pedestal & center bronze pillar */}
        <path
          d="M 225 322 L 415 322 L 392 296 L 248 296 Z"
          fill="#8E6216"
          stroke="#2E2111"
          strokeWidth="2.5"
        />
        <rect
          x="312"
          y="96"
          width="16"
          height="202"
          rx="4"
          fill="url(#bronzePillar)"
          stroke="#2E2111"
          strokeWidth="2.5"
        />
        <defs>
          <linearGradient id="bronzePillar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E6BC5A" />
            <stop offset="55%" stopColor="#C29023" />
            <stop offset="100%" stopColor="#7C5612" />
          </linearGradient>
        </defs>

        {/* Tilting beam */}
        <line
          x1={leftHookX}
          y1={leftHookY}
          x2={rightHookX}
          y2={rightHookY}
          stroke="#2E2111"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <line
          x1={leftHookX}
          y1={leftHookY}
          x2={rightHookX}
          y2={rightHookY}
          stroke="#D7A742"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <circle
          cx={pivotX}
          cy={pivotY}
          r="11"
          fill="#E9C265"
          stroke="#2E2111"
          strokeWidth="2.5"
        />

        {/* Left chains & pan */}
        <line
          x1={leftHookX}
          y1={leftHookY}
          x2={leftHookX - 46}
          y2={leftHookY + 96}
          stroke="#6A4B16"
          strokeWidth="2"
        />
        <line
          x1={leftHookX}
          y1={leftHookY}
          x2={leftHookX + 46}
          y2={leftHookY + 96}
          stroke="#6A4B16"
          strokeWidth="2"
        />
        <path
          d={`M ${leftHookX - 58} ${leftHookY + 96} Q ${leftHookX} ${leftHookY + 124} ${leftHookX + 58} ${leftHookY + 96} Z`}
          fill="#C29023"
          stroke="#2E2111"
          strokeWidth="2.2"
        />

        {/* Right chains & pan */}
        <line
          x1={rightHookX}
          y1={rightHookY}
          x2={rightHookX - 46}
          y2={rightHookY + 96}
          stroke="#6A4B16"
          strokeWidth="2"
        />
        <line
          x1={rightHookX}
          y1={rightHookY}
          x2={rightHookX + 46}
          y2={rightHookY + 96}
          stroke="#6A4B16"
          strokeWidth="2"
        />
        <path
          d={`M ${rightHookX - 58} ${rightHookY + 96} Q ${rightHookX} ${rightHookY + 124} ${rightHookX + 58} ${rightHookY + 96} Z`}
          fill="#C29023"
          stroke="#2E2111"
          strokeWidth="2.2"
        />
      </svg>

      {/* Left pan portrait & label */}
      <div
        style={{
          position: 'absolute',
          left: leftHookX,
          top: leftHookY + 86,
          transform: 'translate(-50%, -100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        {leftSlug && (
          <div
            style={{
              borderRadius: '50%',
              border: '2px solid #DDA958',
              boxShadow: '0 4px 10px #1A0E0966',
            }}
          >
            <PortraitMedallion slug={leftSlug} size={68} />
          </div>
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          left: leftHookX,
          top: leftHookY + 122,
          transform: 'translateX(-50%)',
          padding: '4px 12px',
          borderRadius: 6,
          background: '#251B18EB',
          border: '1px solid #DDA95880',
          color: '#FFF2D6',
          fontFamily: detailFont,
          fontSize: 20,
          fontWeight: 680,
          whiteSpace: 'nowrap',
        }}
      >
        {leftLabel}
      </div>

      {/* Right pan portrait & label */}
      <div
        style={{
          position: 'absolute',
          left: rightHookX,
          top: rightHookY + 86,
          transform: 'translate(-50%, -100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        {rightSlug && (
          <div
            style={{
              borderRadius: '50%',
              border: '2px solid #DDA958',
              boxShadow: '0 4px 10px #1A0E0966',
            }}
          >
            <PortraitMedallion slug={rightSlug} size={68} />
          </div>
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          left: rightHookX,
          top: rightHookY + 122,
          transform: 'translateX(-50%)',
          padding: '4px 12px',
          borderRadius: 6,
          background: '#251B18EB',
          border: '1px solid #DDA95880',
          color: '#FFF2D6',
          fontFamily: detailFont,
          fontSize: 20,
          fontWeight: 680,
          whiteSpace: 'nowrap',
        }}
      >
        {rightLabel}
      </div>

      {stampText && (
        <RubberStamp
          text={stampText}
          startFrame={startFrame + 14}
          x={320}
          y={270}
          size="sm"
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 11. PowerMeterBar
// ---------------------------------------------------------------------------
export interface PowerMeterBarProps {
  label: string;
  totalSegments: number;
  activeSegments: number;
  startFrame: number;
  accentColor?: string;
  stampText?: string;
}

export const PowerMeterBar: React.FC<PowerMeterBarProps> = ({
  label,
  totalSegments,
  activeSegments,
  startFrame,
  accentColor = WUXIA_PALETTE.bronzeGold,
  stampText,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;

  const age = frame - startFrame;
  const total = Math.max(1, Math.floor(totalSegments));
  const targetActive = Math.max(0, Math.min(total, Math.floor(activeSegments)));
  const enter = revealText(age, 10);
  const segStep = 2;
  const stampAt = startFrame + Math.max(8, targetActive * segStep + 4);

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        gap: 8,
        padding: '12px 18px 14px',
        borderRadius: 8,
        background: 'linear-gradient(180deg, #271C19F4 0%, #191210F7 100%)',
        border: '1.5px solid #DDA95880',
        boxShadow: 'inset 0 0 0 1px #130C0A88, 0 8px 20px #0E080678',
        opacity: enter,
        transform: `translateY(${(1 - enter) * 10}px)`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
        }}
      >
        <span
          style={{
            fontFamily: detailFont,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#FFF2D6',
          }}
        >
          {label}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              fontFamily: titleFont,
              fontSize: 24,
              fontWeight: 760,
              fontVariantNumeric: 'tabular-nums',
              color: '#F5D27B',
            }}
          >
            {targetActive}/{total}
          </span>
          {stampText && (
            <RubberStamp
              text={stampText}
              startFrame={stampAt}
              inline
              size="sm"
            />
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {Array.from({ length: total }, (_, idx) => {
          const isTarget = idx < targetActive;
          const segAge = age - idx * segStep;
          const lit = isTarget
            ? interpolate(segAge, [0, 3], [0, 1], clampOpts)
            : 0;

          return (
            <div
              key={idx}
              style={{
                width: total > 14 ? 18 : 26,
                height: 20,
                borderRadius: 3,
                background:
                  lit > 0.05
                    ? accentColor
                    : '#2F231E',
                opacity: lit > 0.05 ? 0.35 + lit * 0.65 : 1,
                border:
                  lit > 0.05
                    ? '1px solid #FFF2CEAA'
                    : '1px solid #59443780',
                boxShadow:
                  lit > 0.5 ? `0 0 8px ${accentColor}88` : undefined,
                transform: `scaleY(${0.88 + lit * 0.12})`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 12. CharacterRimGlow (opt-in ONLY during active combat or qi/palm release)
// ---------------------------------------------------------------------------
export type CharacterRimGlowProps = React.PropsWithChildren<{
  x?: number;
  y?: number;
  ringAt?: number;
  color?: string;
  /** Opt-in only: set true ONLY when the character is fighting or unleashing a palm/qi strike. */
  active?: boolean;
}>;

export const CharacterRimGlow: React.FC<CharacterRimGlowProps> = ({
  children,
  x = 960,
  y = 935,
  ringAt,
  color = '#F6D27A99',
  active = false,
}) => {
  const frame = useCurrentFrame();
  const showRing =
    active && ringAt !== undefined && frame >= ringAt && frame < ringAt + 20;

  const ringProgress = showRing
    ? interpolate(frame - ringAt, [0, 20], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.cubic),
      })
    : 0;
  const rx = interpolate(ringProgress, [0, 1], [34, 220]);
  const ry = interpolate(ringProgress, [0, 1], [11, 64]);
  const ringOpacity = interpolate(ringProgress, [0, 0.2, 1], [0.2, 0.92, 0]);
  const ringStroke = interpolate(ringProgress, [0, 1], [4.5, 0.8]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
      }}
    >
      {showRing && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0 }}
        >
          <ellipse
            cx={x}
            cy={y}
            rx={rx}
            ry={ry}
            fill="none"
            stroke={color}
            strokeWidth={ringStroke}
            opacity={ringOpacity}
          />
          <ellipse
            cx={x}
            cy={y}
            rx={rx * 0.68}
            ry={ry * 0.68}
            fill="none"
            stroke="#FFF4D1"
            strokeWidth={Math.max(0.6, ringStroke * 0.55)}
            opacity={ringOpacity * 0.75}
          />
        </svg>
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          filter: active ? `drop-shadow(0 0 11px ${color})` : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 13a. GhostTrailLayer
// ---------------------------------------------------------------------------
export interface GhostTrailLayerProps {
  active: boolean;
  renderGhost: (lagFrames: number) => React.ReactNode;
  lags?: readonly number[];
}

export const GhostTrailLayer: React.FC<GhostTrailLayerProps> = ({
  active,
  renderGhost,
  lags = [4, 8],
}) => {
  if (!active) return null;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {lags.map((lag, index) => {
        const opacity =
          index === 0 ? 0.24 : index === 1 ? 0.12 : Math.max(0.05, 0.24 / (index + 1));
        return (
          <div
            key={lag}
            style={{
              position: 'absolute',
              inset: 0,
              opacity,
              filter: 'saturate(0.6)',
              pointerEvents: 'none',
            }}
          >
            {renderGhost(lag)}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 13b. PhantomSilhouettes
// ---------------------------------------------------------------------------
export type PhantomSilhouettesProps = React.PropsWithChildren<{
  opacity?: number;
  tone?: 'cyan' | 'gold';
}>;

export const PhantomSilhouettes: React.FC<PhantomSilhouettesProps> = ({
  children,
  opacity = 0.28,
  tone = 'cyan',
}) => {
  const toneFilter =
    tone === 'cyan'
      ? 'saturate(0.75) brightness(1.12) drop-shadow(0 0 14px #5CE1E688)'
      : 'sepia(0.32) saturate(1.35) brightness(1.06) drop-shadow(0 0 14px #E5B85B88)';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        filter: toneFilter,
        pointerEvents: 'none',
      }}
    >
      {children}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 13c. RoleSpeechTag
// ---------------------------------------------------------------------------
export interface RoleSpeechTagProps {
  badge?: string;
  name: string;
  quote?: string;
  x: number;
  y: number;
  startFrame: number;
  endFrame?: number;
}

export const RoleSpeechTag: React.FC<RoleSpeechTagProps> = ({
  badge,
  name,
  quote,
  x,
  y,
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || (endFrame !== undefined && frame >= endFrame)) {
    return null;
  }

  const age = frame - startFrame;
  const enter = revealText(age, 8);
  const exit =
    endFrame !== undefined
      ? interpolate(endFrame - frame, [0, 6], [0, 1], clampOpts)
      : 1;
  const opacity = Math.min(enter, exit);
  const adjustedY = Math.round(STAGE_GROUND_REF_Y - (STAGE_GROUND_REF_Y - y) * STAGE_CHARACTER_SCALE);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: adjustedY,
        zIndex: 48,
        transform: `translate(-50%, calc(-100% + ${(1 - enter) * 10}px))`,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 7,
        pointerEvents: 'none',
      }}
    >
      {/* Dark nameplate box with optional red role badge */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: badge ? '5px 12px 6px 6px' : '6px 14px',
          borderRadius: 6,
          background: 'linear-gradient(180deg, #2B1E1AF5 0%, #1B1311F8 100%)',
          border: '1px solid #DDA95880',
          boxShadow: '0 6px 14px #10090775',
        }}
      >
        {badge && (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 4,
              background: WUXIA_PALETTE.sealRed,
              color: '#FFF7E8',
              fontFamily: detailFont,
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {badge}
          </span>
        )}
        <span
          style={{
            fontFamily: titleFont,
            fontSize: 25,
            fontWeight: 700,
            color: '#FFF2D6',
            whiteSpace: 'nowrap',
          }}
        >
          {name}
        </span>
      </div>

      {/* Cream speech bubble with downward pointer tail when quote exists */}
      {quote && (
        <div
          style={{
            position: 'relative',
            maxWidth: 360,
            padding: '9px 15px 10px',
            borderRadius: 8,
            background: `linear-gradient(180deg, #FFF7E4 0%, ${WUXIA_PALETTE.paperLight} 100%)`,
            border: `1.5px solid ${WUXIA_PALETTE.borderBrown}`,
            boxShadow: '0 8px 18px #1B0F0B60',
            color: WUXIA_PALETTE.ink,
            fontFamily: detailFont,
            fontSize: 21,
            fontWeight: 620,
            lineHeight: 1.24,
            textAlign: 'center',
          }}
        >
          {quote}
          {/* Downward pointer triangle */}
          <svg
            width="18"
            height="10"
            viewBox="0 0 18 10"
            style={{
              position: 'absolute',
              left: '50%',
              bottom: -10,
              transform: 'translateX(-50%)',
            }}
          >
            <polygon
              points="0,0 18,0 9,10"
              fill={WUXIA_PALETTE.paperLight}
            />
            <polyline
              points="0,0 9,10 18,0"
              fill="none"
              stroke={WUXIA_PALETTE.borderBrown}
              strokeWidth="1.5"
            />
          </svg>
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 14. ContourQiAura (3-layer character-specific martial-art aura + contour bloom)
// Opt-in ONLY for active combat/dueling or charging/unleashing qi/palm strikes.
// ---------------------------------------------------------------------------
export type ContourQiTone = 'jade' | 'gold' | 'ice' | 'violet' | 'ember';

export type ContourQiAuraProps = React.PropsWithChildren<{
  x: number;
  yStand: number;
  scale?: number;
  /** Opt-in only: set true ONLY during active combat/duel clashes or palm/qi strikes. */
  active?: boolean;
  tone?: ContourQiTone;
  /** Character-specific martial-art aura silhouette & particle style. Auto-resolved from seed if omitted. */
  variant?: ContourQiVariant;
  intensity?: number;
  seed?: string;
  /** Whether to apply the CSS contour drop-shadow filter on Layer 2 (disable when wrapping full-screen FX). */
  applyContourFilter?: boolean;
}>;

const CONTOUR_QI_PALETTES: Record<ContourQiTone, AuraPalette> = {
  jade: { inner: '#D8FFE8', outer: '#62D89A', glow: '#98F5C2', accent: '#3AC281' },
  gold: { inner: '#FFF3C4', outer: '#F2C057', glow: '#FFE18C', accent: '#E89B2D' },
  ice: { inner: '#DCF4FF', outer: '#68C4F2', glow: '#AEE4FF', accent: '#3CA4DF' },
  violet: { inner: '#F2E4FF', outer: '#B997F5', glow: '#D9C2FF', accent: '#9A6BE8' },
  ember: { inner: '#FFE0B8', outer: '#F2884B', glow: '#FFB884', accent: '#E85A2A' },
};

export const ContourQiAura: React.FC<ContourQiAuraProps> = ({
  children,
  x,
  yStand,
  scale = 1,
  active = false,
  tone = 'jade',
  variant,
  intensity = 1,
  seed = 'qi-aura',
  applyContourFilter = true,
}) => {
  const frame = useCurrentFrame();
  const reactId = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');

  if (!active) {
    return (
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {children}
      </div>
    );
  }

  const resolvedVariant = resolveAuraVariant(variant, seed);
  const palette = CONTOUR_QI_PALETTES[tone];
  const uid = `${seed.replace(/[^a-zA-Z0-9_-]/g, '')}-${reactId}`;
  const phase = random(`${seed}-phase`) * Math.PI * 2;
  // Breathing rhythm with exact ±14% amplitude
  const breath = Math.sin(frame * 0.11 + phase);
  const pulse = 1 + 0.14 * breath;
  const effectiveIntensity = Math.max(0.15, Math.min(1.6, intensity * pulse));
  const effectiveScale = scale * STAGE_CHARACTER_SCALE;

  const cx = x;
  const cy = yStand - 185 * effectiveScale;
  const contourFilter = applyContourFilter
    ? getVariantContourFilter(resolvedVariant, effectiveScale, pulse, palette)
    : undefined;

  const auraCtx = {
    variant: resolvedVariant,
    frame,
    cx,
    cy,
    yStand,
    scale: effectiveScale,
    pulse,
    phase,
    intensity: effectiveIntensity,
    palette,
    seed,
    uid,
  };

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {/* Layer 1: Character-specific back aura geometry */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        {renderVariantBackLayer(auraCtx)}
      </svg>

      {/* Layer 2: Character silhouette contour bloom */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          filter: contourFilter,
        }}
      >
        {children}
      </div>

      {/* Layer 3: Character-specific foreground wrapping arcs & signature particles */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0 }}
      >
        {renderVariantFrontLayer(auraCtx)}
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 15. CrownTitleBadge (Thẻ danh hiệu gắn phía trên trán/đỉnh đầu)
// ---------------------------------------------------------------------------
export type CrownTitleTone = 'crimson' | 'navy' | 'jade' | 'gold';

export interface CrownTitleBadgeProps {
  text: string;
  x: number;
  y: number;
  startFrame?: number;
  endFrame?: number;
  tone?: CrownTitleTone;
  scale?: number;
}

const CROWN_BADGE_TONES: Record<CrownTitleTone, string> = {
  crimson: '#74221A',
  navy: '#223A54',
  jade: '#275242',
  gold: '#7A5418',
};

export const CrownTitleBadge: React.FC<CrownTitleBadgeProps> = ({
  text,
  x,
  y,
  startFrame = 0,
  endFrame,
  tone = 'crimson',
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame || (endFrame !== undefined && frame >= endFrame)) {
    return null;
  }

  const age = frame - startFrame;
  const pop = spring({
    frame: age,
    fps,
    config: { damping: 12, stiffness: 230, mass: 0.65 },
  });
  const popScale = 0.72 + pop * 0.28;
  const enterOpacity = interpolate(age, [0, 4], [0, 1], clampOpts);
  const exitOpacity =
    endFrame !== undefined
      ? interpolate(endFrame - frame, [0, 6], [0, 1], clampOpts)
      : 1;

  const adjustedY = Math.round(STAGE_GROUND_REF_Y - (STAGE_GROUND_REF_Y - y) * STAGE_CHARACTER_SCALE);
  const adjustedScale = scale * 0.9;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: adjustedY,
        zIndex: 47,
        transform: `translate(-50%, -50%) scale(${(popScale * adjustedScale).toFixed(4)})`,
        opacity: enterOpacity * exitOpacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          padding: '5px 18px 6px',
          borderRadius: 12,
          background: CROWN_BADGE_TONES[tone],
          border: '3px solid #28130E',
          boxShadow: 'inset 0 2px 0 #FFFFFF33, 0 6px 14px #160A0766',
          fontFamily: detailFont,
          fontSize: 27,
          fontWeight: 800,
          lineHeight: 1.12,
          color: '#FFFFFF',
          whiteSpace: 'nowrap',
          textShadow: '0 1px 2px #1A0A07B0',
        }}
      >
        {text}
      </div>
    </div>
  );
};
