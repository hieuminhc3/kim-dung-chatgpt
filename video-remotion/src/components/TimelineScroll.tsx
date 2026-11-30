import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { ParchmentScroll, parchmentAxisY, parchmentFont, parchmentInk } from './ParchmentScroll';
import { PortraitMedallion } from './PortraitMedallion';
import { detailFont } from './typography';

interface DynastyBand {
  label: string;
  startX: number;
  endX: number;
  color: string;
}

interface TimelineMilestone {
  id: string;
  year: string;
  x: number;
  title: string;
  caption?: string;
  portraitSlug?: string;
  appearFrame?: number;
  accentColor?: string;
  fadeOutStartFrame?: number;
  fadeOutEndFrame?: number;
}

interface TimelineConnector {
  fromX: number;
  toX: number;
  label: string;
  appearFrame: number;
}

interface TimelineScrollProps {
  title: string;
  subtitle?: string;
  scrollX?: number;
  dynasties: DynastyBand[];
  milestones: TimelineMilestone[];
  connectors?: TimelineConnector[];
  children?: React.ReactNode;
}

function reveal(frame: number, start: number, duration: number) {
  return interpolate(frame, [start, start + duration], [0, 1], {
    easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
}

export const TimelineScroll: React.FC<TimelineScrollProps> = ({
  title, subtitle, scrollX = 0, dynasties, milestones, connectors = [], children,
}) => {
  const frame = useCurrentFrame();
  const milestoneTop = 431;
  const edgeOpacity = (worldX: number) => interpolate(worldX - scrollX, [100, 220, 1700, 1820], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  return (
    <ParchmentScroll>
      <div style={{
        position: 'absolute', inset: 0, clipPath: 'inset(290px 72px 291px)',
        fontFamily: parchmentFont, color: parchmentInk,
      }}>
        <header style={{ position: 'absolute', top: 319, left: 160, right: 160, textAlign: 'center', opacity: reveal(frame, 0, 18) }}>
          <div style={{ fontSize: 73, fontWeight: 585, lineHeight: 1 }}>{title}</div>
          {subtitle && <div style={{ font: `550 29px/1.15 ${detailFont}`, color: '#684436', marginTop: 8 }}>{subtitle}</div>}
        </header>
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${-scrollX}px)` }}>
          {dynasties.map(({ label, color, startX, endX }) => (
            <div key={label} style={{
              position: 'absolute', left: startX, top: 701, width: endX - startX, textAlign: 'center',
              color: parchmentInk, font: `590 29px/1.12 ${detailFont}`,
              opacity: edgeOpacity((startX + endX) / 2),
              borderTop: `2px solid ${color}a0`, paddingTop: 10,
            }}>{label}</div>
          ))}
          {connectors.map((connector) => {
            const opacity = reveal(frame, connector.appearFrame, 45);
            const length = connector.toX - connector.fromX;
            const center = Math.max(connector.fromX + 210, Math.min(connector.toX - 210, 950 + scrollX));
            return (
              <React.Fragment key={connector.label}>
                <svg width={length} height={55} viewBox={`0 0 ${length} 55`}
                  style={{ position: 'absolute', left: connector.fromX, top: 469, opacity }}>
                  <path d={`M5 39Q${length / 2} -28 ${length - 12} 39`}
                    fill="none" stroke="#93624b" strokeWidth={2.2} strokeDasharray="8 8" />
                </svg>
                <div style={{
                  position: 'absolute', left: center, top: 412, opacity, transform: 'translateX(-50%)',
                  color: '#684436', font: `580 25px/1.12 ${detailFont}`, whiteSpace: 'nowrap',
                }}>{connector.label}</div>
              </React.Fragment>
            );
          })}
          {milestones.map((milestone) => {
            const enter = reveal(frame, milestone.appearFrame ?? 0, 17);
            const fade = milestone.fadeOutStartFrame !== undefined && milestone.fadeOutEndFrame !== undefined
              ? 1 - 0.72 * reveal(frame, milestone.fadeOutStartFrame, milestone.fadeOutEndFrame - milestone.fadeOutStartFrame)
              : 1;
            const accent = milestone.accentColor ?? '#95614c';
            return (
              <div key={milestone.id} style={{
                position: 'absolute', top: milestoneTop, left: milestone.x - 148, width: 296, textAlign: 'center',
                opacity: enter * fade * edgeOpacity(milestone.x),
              }}>
                <div style={{ transform: `translateY(${11 * (1 - enter)}px)` }}>
                  {milestone.portraitSlug ? (
                    <PortraitMedallion slug={milestone.portraitSlug} size={79} />
                  ) : (
                    <div aria-hidden style={{ height: 79, display: 'grid', placeItems: 'center' }}>
                      <span style={{ width: 39, height: 39, background: accent, transform: 'rotate(45deg)', border: '4px double #eedfbd' }} />
                    </div>
                  )}
                  <div style={{
                    minHeight: 60, alignContent: 'center', fontSize: 37,
                    fontWeight: 580, lineHeight: 0.96, textWrap: 'balance',
                  }}>{milestone.title}</div>
                  {milestone.caption && <div style={{ font: `540 23px/1.05 ${detailFont}`, color: '#684436' }}>{milestone.caption}</div>}
                </div>
                <div style={{
                  position: 'absolute', left: '50%', top: parchmentAxisY - milestoneTop, width: 11, height: 11,
                  background: accent, border: '2px solid #f2e5c8', transform: 'translate(-50%,-50%) rotate(45deg)',
                }} />
                <div style={{
                  position: 'absolute', left: 0, right: 0, top: 635 - milestoneTop, color: '#684436',
                  font: `590 28px/1.05 ${detailFont}`, fontVariantNumeric: 'tabular-nums',
                }}>{milestone.year}</div>
              </div>
            );
          })}
          {children}
        </div>
      </div>
    </ParchmentScroll>
  );
};
