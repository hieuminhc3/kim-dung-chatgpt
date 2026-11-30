import React from 'react';
import { Easing, interpolate, spring, useVideoConfig } from 'remotion';
import { ARCHETYPE_PIVOTS, type CharacterArchetype } from '../config/characterAnimations';
import { ActionLayer } from './ActionChoreography';
import type { SfxCue } from './AudioController';
import { CharacterRig } from './CharacterRig';
import { ChargeAura, EnergyWake, ImpactBloom } from './CombatFX';
import { combatCue } from './CombatSound';
import { DragonPalmCharge, DragonPalmRelease } from './DragonPalmFx';

export const PALM_WINDUP = 42;
export const PALM_RECOVERY = 38;

const layer = { position: 'absolute', inset: 0, pointerEvents: 'none' } as const;
const ink = '#3e1d10';
export type QiMode = 'dragon' | 'six-meridians' | 'single-ray' | 'absorb' | 'wall' | 'solar' | 'circulation' | 'sorrow';
const amber = { glow: '#ffe7a0', gold: '#f3c450', dark: '#91522d', trail: '#f3ca71', pale: '#fff4c7' };
const blue = { glow: '#c3f0f5', gold: '#81c8dc', dark: '#426578', trail: '#acd9e7', pale: '#ecfbff' };
const slate = { glow: '#c4d2e3', gold: '#8999b3', dark: '#495468', trail: '#a6b5c7', pale: '#edf0ed' };
const qiPalette = (mode: QiMode) => mode === 'sorrow' ? slate : mode === 'six-meridians' || mode === 'absorb' ? blue : amber;

export function qiCues(release: number, volume = 0.36): SfxCue[] {
  return [
    { src: 'audio/sfx/sfx_ch00_palm_charge.wav', frame: release - PALM_WINDUP, durationInFrames: PALM_WINDUP, volume: volume * 0.88 },
    { src: 'audio/sfx/sfx_qi_wave.wav', frame: release, volume: volume * 0.91 },
    combatCue('qi', release, volume * 0.43),
  ];
}

function phase(age: number, frames: number[], values: number[], easing = Easing.linear) {
  return interpolate(age, frames, values, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });
}

function dragonPalmOffset(rotation: number, scale: number) {
  // The leading edge of the palm sprite sits at (27, -23) relative to its pivot.
  const angle = rotation * Math.PI / 180;
  return {
    x: scale * (27 * Math.cos(angle) + 23 * Math.sin(angle)),
    y: scale * (27 * Math.sin(angle) - 23 * Math.cos(angle)),
  };
}

export function palmShake(age: number) {
  const envelope = phase(age, [-1, 0, 2, 12], [0, 5.8, 5.8, 0]);
  return { shakeX: Math.sin(age * 2.9 + 1) * envelope, shakeY: -Math.cos(age * 3.5) * envelope * 0.55 };
}

interface QiPose {
  age: number;
  x: number;
  yStand: number;
  scale?: number;
}

export const QiAction: React.FC<QiPose & {
  slug: string;
  mode: QiMode;
  archetype?: CharacterArchetype;
  hasBeard?: boolean;
}> = ({
  age, x, yStand, scale = 1.08, slug, mode, archetype = 'male', hasBeard,
}) => {
  const { fps } = useVideoConfig();
  const { handFront, groundShadow } = ARCHETYPE_PIVOTS[archetype];
  const ready = age < 0;
  const isFinger = mode === 'six-meridians' || mode === 'single-ray';
  const contained = mode === 'absorb' || mode === 'circulation' || mode === 'wall';
  const palette = qiPalette(mode);
  const castStep = contained ? 10 : mode === 'sorrow' ? 27 : 44;
  const castReach = contained ? 15 : mode === 'sorrow' ? 56 : 72;
  const castLift = contained ? -32 : mode === 'sorrow' ? -12 : -48;
  const castAngle = isFinger ? 0 : mode === 'sorrow' ? 52 : 71;
  const gatherTurn = mode === 'absorb' ? -1 : 1;
  const recover = spring({
    fps, frame: Math.max(0, age - 2),
    config: { damping: 16, stiffness: 155, mass: 0.88, overshootClamping: true },
  });
  const weight = ready
    ? phase(age, [-PALM_WINDUP, -28, -8, 0], [0, -22, -30, castStep], Easing.inOut(Easing.cubic))
    : castStep * (1 - recover);
  const y = yStand + (ready ? phase(age, [-PALM_WINDUP, -9, 0], [0, 13, -5]) : -5 * (1 - recover));
  const hand = {
    x: ready ? phase(age, [-PALM_WINDUP, -27, -8, 0], [12, -27, -39, castReach], Easing.inOut(Easing.cubic)) : castReach + (12 - castReach) * recover,
    y: ready ? phase(age, [-PALM_WINDUP, -19, -8, 0], [24, -5, -2, castLift]) : castLift + (24 - castLift) * recover,
    rotation: ready ? phase(age, [-PALM_WINDUP, -12, 0], [-12, -27, castAngle]) : castAngle + (-12 - castAngle) * recover,
  };
  const palmX = x + weight + (handFront[0] - groundShadow[0] + hand.x) * scale;
  const palmY = y + (handFront[1] - groundShadow[1] + hand.y) * scale;
  const handAngle = hand.rotation * Math.PI / 180;
  // Both pointing hand sprites used here place the index tip at (41, -44) from their hand pivot.
  const fingerX = palmX + scale * (41 * Math.cos(handAngle) + 44 * Math.sin(handAngle));
  const fingerY = palmY + scale * (41 * Math.sin(handAngle) - 44 * Math.cos(handAngle));
  const charge = phase(age, [-PALM_WINDUP, -30, -5, 0], [0, 0.52, 1, 0.75], Easing.inOut(Easing.cubic));
  const lightX = isFinger ? fingerX + 8 * scale : palmX + scale * (ready ? 29 : 18);
  const lightY = isFinger ? fingerY : palmY - scale * (ready ? 15 : 3);
  const palmOffset = mode === 'dragon' ? dragonPalmOffset(hand.rotation, scale) : null;
  const launchOffset = palmOffset ? dragonPalmOffset(castAngle, scale) : { x: 18 * scale, y: -3 * scale };
  const launchX = x + castStep + (handFront[0] - groundShadow[0] + castReach) * scale + launchOffset.x;
  const launchY = yStand - 5 + (handFront[1] - groundShadow[1] + castLift) * scale + launchOffset.y;
  const ribbons = [0, 1, 2, 3];

  return (
    <>
      {ready && (
        <svg width={1920} height={1080} style={layer}>
          <g transform={`translate(${palmOffset ? palmX + palmOffset.x : lightX} ${palmOffset ? palmY + palmOffset.y : lightY})`}
            opacity={phase(age, [-PALM_WINDUP, -30, -12, -2], [0, 0.49, 0.73, 0])}>
            <path d="M-239 122C-209 145 -136 151 -77 119Q7 76 -16 39Q-33 12 0 0"
              fill="none" stroke="#a46b3c" strokeWidth={6} strokeLinecap="round" />
            <path d="M-246 117C-207 144 -137 146 -79 116Q2 74 -20 39Q-34 11 0 0"
              fill="none" stroke={palette.trail} strokeWidth={3.6} strokeLinecap="round" />
            <path d="M96 110C132 78 112 42 78 45S14 60 16 28Q16 12 0 2"
              fill="none" stroke={mode === 'dragon' ? '#dca249' : palette.gold} strokeWidth={3} strokeLinecap="round" />
            {ribbons.map((index) => {
              const drift = ((age + PALM_WINDUP + index * 9) % 30) / 30;
              return <circle key={index} cx={-252 * (1 - drift)} cy={131 * (1 - drift ** 2)}
                r={3.5 - drift} fill="#fbe5aa" stroke="#a46b3c" strokeWidth={1.25} />;
            })}
          </g>
        </svg>
      )}
      <CharacterRig slug={slug} archetype={archetype} hasBeard={hasBeard} x={x + weight} yStand={y} scale={scale}
        expression={mode === 'sorrow' ? 'sad' : contained || age < -22 || age >= 27 ? 'neutral' : 'angry'}
        action="hold" handPose={isFinger ? 'point' : 'palm'} handGesture={hand} showMotionFx={false} />
      {(age >= -33 && age < 21) && (
        <ActionLayer>
          <ChargeAura x={x + weight + 34 * scale} y={y - 94 * scale} age={age}
            color={palette.glow} width={(contained ? 228 : 177) * scale}
            strength={isFinger ? 0.57 : 0.84} reverse={mode === 'absorb'} />
          <ImpactBloom x={isFinger ? launchX + 23 * scale : launchX}
            y={isFinger ? launchY - 41 * scale : launchY} age={age} color={palette.gold}
            radius={isFinger ? 84 : 115} strength={contained ? 0.69 : 0.92} />
        </ActionLayer>
      )}
      {ready && palmOffset && (
        <DragonPalmCharge age={age} charge={charge} x={palmX + palmOffset.x} y={palmY + palmOffset.y} />
      )}
      {ready && mode !== 'dragon' && (
        <svg width={1920} height={1080} style={layer}>
          <g transform={`translate(${lightX} ${lightY})`} opacity={charge}>
            {ribbons.map((index) => {
              const rotation = index * 47 + age * gatherTurn * (mode === 'sorrow' ? 2.5 : 5 + index);
              const radius = ((isFinger ? 69 : 110) - charge * (isFinger ? 44 : 63)) * (1 - index * 0.13);
              return <g key={index} transform={`rotate(${rotation})`} opacity={0.75 + index * 0.06}>
                <path d={`M${-radius} 7 Q${-radius * 0.42} ${-radius * 0.74} ${radius} -8 Q${-radius * 0.24} ${-radius * 0.46} ${-radius} 7Z`}
                  fill={index % 2 ? palette.glow : palette.gold} stroke={ink} strokeWidth={1.6} />
                <circle cx={radius + 6} cy={-9} r={2.6} fill="#fff0bd" />
              </g>;
            })}
            <circle r={33 * charge} fill={palette.gold} opacity={0.43} />
            <circle r={21 * charge} fill={palette.glow} stroke={palette.dark} strokeWidth={2} />
            <ellipse rx={7 * charge} ry={10 * charge} fill={palette.pale} />
          </g>
        </svg>
      )}
      {age >= 0 && mode === 'dragon' && (
        <DragonPalmRelease age={age} duration={PALM_RECOVERY} x={launchX} y={launchY} />
      )}
      {age >= 0 && mode !== 'dragon' && (
        <QiRelease mode={mode} age={age}
          x={isFinger ? launchX + (41 - 18) * scale : launchX}
          y={isFinger ? launchY - (44 - 3) * scale : launchY} />
      )}
    </>
  );
};

export const HangLongPalm: React.FC<QiPose> = (props) => <QiAction {...props} slug="kieu-phong" mode="dragon" />;

const QiRelease: React.FC<{ mode: Exclude<QiMode, 'dragon'>; age: number; x: number; y: number }> = ({
  mode, age, x, y,
}) => {
  const progress = phase(age, [0, 3, 23, PALM_RECOVERY], [0.07, 0.18, 0.85, 1], Easing.out(Easing.quad));
  const opacity = phase(age, [0, 3, 15, PALM_RECOVERY], [0.62, 1, 0.87, 0]);
  const palette = qiPalette(mode);
  let effect: React.ReactNode;
  if (mode === 'six-meridians' || mode === 'single-ray') {
    const angles = mode === 'six-meridians' ? [-23, -14, -6, 3, 13, 21] : [-7];
    const reach = mode === 'six-meridians' ? 670 : 403;
    effect = angles.map((angle, i) => {
      const lag = [3, 2, 0, 1, 2, 4][i];
      const t = age - (mode === 'six-meridians' ? lag : 0);
      const head = rampRay(t, reach - i * 26);
      const tail = rampRay(t - 7, reach * 0.8);
      const band = mode === 'six-meridians' ? 11 + i % 3 : 16;
      const center = tail + (head - tail) * 0.7;
      if (t < 0) return null;
      return <g key={angle} transform={`rotate(${angle})`}
        opacity={phase(t, [0, 2, 15, 29], [0.7, 1, 0.88, 0])}>
        <path d={`M${Math.max(0, tail - 24)} 0H${head + 31}`} fill="none"
          stroke={palette.gold} strokeWidth={band * 2.3} strokeLinecap="round" opacity={0.24} />
        <path d={`M${tail} 0 Q${center} ${-band} ${head + 17} 0 Q${center} ${band} ${tail} 0Z`}
          fill={palette.glow} stroke={palette.dark} strokeWidth={1.9} />
        <path d={`M${tail + 7} 0H${head + 9}`} stroke={palette.pale} strokeWidth={3.4} strokeLinecap="round" />
        <path d={`M${head - 8} 0l9 -5 10 5 -10 5Z`} fill={palette.pale} />
      </g>;
    });
  } else if (mode === 'sorrow') {
    effect = (
      <>
        {[0, 1, 2].map((i) => {
          const drift = Math.max(0.12, progress - 0.12 * i);
          return <g key={i} transform={`translate(${16 + drift * 415} ${64 + i * 27}) rotate(${11 + 9 * i}) scale(${0.26 + drift * 1.42})`}
            opacity={0.81 - 0.19 * i}>
            <path d="M-194-86Q-46-146 125-54Q68-54 3-77Q77-18 176 62Q31 42-34-11Q-13 26 45 56Q-107 20-194-86Z"
              fill={i === 0 ? slate.dark : slate.gold} stroke={slate.glow} strokeWidth={2.5} />
            <path d="M-161-82Q-52-121 93-61M-109-54Q-21-7 68 21" fill="none"
              stroke={slate.pale} strokeWidth={4} strokeLinecap="round" />
          </g>;
        })}
      </>
    );
  } else if (mode === 'wall') {
    effect = (
      <g transform={`translate(${48 + progress * 58} -54) scale(${0.2 + progress * 0.8})`}>
        <ellipse rx={55} ry={225} fill={palette.glow} fillOpacity={0.3} stroke={palette.dark} strokeWidth={4} />
        <ellipse rx={43} ry={204} fill="none" stroke={palette.glow} strokeWidth={6} />
        <path d="M9-162Q78-55 10 160" fill="none" stroke={palette.pale} strokeWidth={4} />
      </g>
    );
  } else if (mode === 'solar') {
    effect = (
      <g transform={`translate(${155 * progress} ${-32 * progress}) scale(${0.23 + progress})`}>
        <path d="M-115 27Q28 -44 111 0Q23 -3 -115 27Z" fill={palette.glow} stroke={palette.dark} strokeWidth={2.5} />
        <ellipse cx={34} rx={22} ry={91} transform="rotate(-23 34 0)" fill="none" stroke={palette.gold} strokeWidth={4} />
      </g>
    );
  } else {
    effect = (
      <g transform={`translate(-105 ${mode === 'absorb' ? 84 : 56}) rotate(${age * 3})`}>
        {[0, 1, 2].map((i) => {
          const expansion = mode === 'absorb' ? 1 - progress * 0.76 : progress;
          return <ellipse key={i} rx={20 + expansion * (124 + i * 34)} ry={14 + expansion * (65 + i * 11)}
            transform={`rotate(${i * 58})`} fill="none" stroke={i === 1 ? palette.glow : palette.gold}
            strokeWidth={i === 1 ? 4 : 2} strokeDasharray={i === 2 ? '18 9' : undefined} />;
        })}
      </g>
    );
  }
  return (
    <svg width={1920} height={1080} style={layer}>
      <g transform={`translate(${x} ${y})`} opacity={opacity}>
        <circle r={22 * (1 - progress)} fill={palette.glow} stroke={palette.dark} strokeWidth={2} />
        {mode === 'absorb' && (
          <>
            <EnergyWake age={age} from={{ x: 350, y: -6 }} to={{ x: -23, y: 29 }}
              color={palette.gold} core={palette.pale} size={13} speed={15} bend={44} />
            <EnergyWake age={age - 3} from={{ x: 228, y: 139 }} to={{ x: -33, y: 38 }}
              color={palette.gold} core={palette.pale} size={10} speed={14} bend={-29} />
          </>
        )}
        {effect}
      </g>
    </svg>
  );
};

function rampRay(age: number, reach: number) {
  return phase(age, [0, 3, 18, 29], [0, reach * 0.16, reach * 0.84, reach], Easing.out(Easing.quad));
}
