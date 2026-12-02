import React from 'react';
import { AbsoluteFill, Easing, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { actionPose, GroundSweep, handPoint, ramp, weaponPoint, WeaponTrail, type MotionKey } from '../components/ActionChoreography';
import { CharacterRig } from '../components/CharacterRig';
import { ParallaxStage } from '../components/ParallaxStage';
import { WeaponClashFX } from '../components/WeaponClashFX';
import { DragonPalmRelease } from '../components/DragonPalmFx';
import { EnergyWake, ImpactBloom, strikeZoom } from '../components/CombatFX';
import { ARCHETYPE_PIVOTS, STAGE_CHARACTER_SCALE } from '../config/characterAnimations';
import { ContourQiAura, CrownTitleBadge, GhostTrailLayer, PhantomSilhouettes } from './shared';

type Gesture = NonNullable<React.ComponentProps<typeof CharacterRig>['handGesture']>;
type Point = { x: number; y: number };
const svgStyle = { position: 'absolute', inset: 0, pointerEvents: 'none' } as const;

export { ramp } from '../components/ActionChoreography';

const ease = Easing.inOut(Easing.cubic);
const settle = Easing.out(Easing.cubic);

type WingGuard = {
  side: -1 | 1; // -1 = left wing (no flipX), 1 = right wing (flipX)
  wave: 1 | 2;
  baseX: number;
  y: number;
  scale: number;
  lag: number;
  angle: number;
  retreat: number;
  drift: number;
  tumble: number;
  slumpY: number;
};

const guards: readonly WingGuard[] = [
  // Left wing (3 guards, facing right -> flipX = false)
  { side: -1, wave: 1, baseX: 460, y: 950, scale: 0.96, lag: 0, angle: 16, retreat: 220, drift: -150, tumble: -68, slumpY: 22 },
  { side: -1, wave: 1, baseX: 305, y: 912, scale: 0.85, lag: 3, angle: 24, retreat: 195, drift: -120, tumble: -26, slumpY: 32 },
  { side: -1, wave: 2, baseX: 170, y: 944, scale: 0.92, lag: 7, angle: 18, retreat: 170, drift: -90, tumble: -54, slumpY: 24 },
  // Right wing (3 guards, facing left -> flipX = true)
  { side: 1, wave: 1, baseX: 1380, y: 950, scale: 0.96, lag: 0, angle: -18, retreat: 220, drift: 150, tumble: 70, slumpY: 22 },
  { side: 1, wave: 1, baseX: 1535, y: 912, scale: 0.85, lag: 3, angle: -26, retreat: 200, drift: 122, tumble: 26, slumpY: 32 },
  { side: 1, wave: 2, baseX: 1670, y: 944, scale: 0.92, lag: 7, angle: -16, retreat: 170, drift: 90, tumble: 54, slumpY: 24 },
];

export const guardDropLags = [19, 27, 36] as const;
export const palaceRearDropLags = [49, 63] as const;
export const palaceTeaserEnd = 34;

const palaceBambooPose = (frame: number, strike: number, advance = 379) => {
  const f = frame - strike;
  const zEnd = strike;
  const dashX = ramp(
    frame,
    [0, advance, advance + 24, advance + 52, advance + 78, zEnd, zEnd + 10, zEnd + 30],
    [920, 920, 704, 1112, 920, 920, 938, 920],
    ease,
  );
  const dashY = ramp(
    frame,
    [0, advance, advance + 14, advance + 26, advance + 42, advance + 54, advance + 74, zEnd - 8, zEnd, zEnd + 10, zEnd + 28],
    [948, 948, 922, 944, 916, 942, 924, 938, 948, 934, 948],
    ease,
  );
  const handPose = actionPose(frame - advance, [
    [-60, 0, 0, 6, 4, 14],
    [0, 0, 0, 10, 0, -18],
    [14, 0, 0, 24, -18, 56],
    [26, 0, 0, 16, -24, -52],
    [42, 0, 0, 28, -12, 68],
    [54, 0, 0, 18, 6, -34],
    [76, 0, 0, 26, -22, 62],
    [92, 0, 0, -14, -18, -76],
    [strike - advance, 0, 0, 32, -16, 66],
    [strike - advance + 12, 0, 0, 42, 4, 84],
    [strike - advance + 32, 0, 0, 12, 2, 18],
  ]);
  const idleBreath = f >= 28 ? Math.sin(f * 0.08) * 3 : 0;
  return {
    x: dashX,
    yStand: dashY,
    scale: 1.06,
    archetype: 'female' as const,
    hand: {
      x: handPose.hand.x,
      y: handPose.hand.y + idleBreath * 0.5,
      rotation: handPose.hand.rotation + idleBreath,
    },
  };
};

const Dust: React.FC<{ age: number; x: number; y: number; color: string }> = ({ age, x, y, color }) => {
  if (age < 0 || age > 17) return null;
  const p = age / 17;
  return (
    <g transform={`translate(${x} ${y})`} opacity={0.62 * (1 - p)}>
      {[-2, -1, 1, 2].map((offset) => (
        <ellipse key={offset} cx={offset * (9 + 26 * p)} cy={-Math.abs(offset) * 13 * p}
          rx={8 + 14 * p} ry={4 + 7 * p} fill={color} />
      ))}
    </g>
  );
};

export const PalaceAnticipation: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <ParallaxStage layerMode="plate" slug="cung-ngo-ch00" showFxLayer={false}
      zoom={ramp(frame, [0, palaceTeaserEnd - 1], [1.46, 1.66], settle)} transformOrigin="920px 640px"
      particleType="bamboo_leaves" particleCount={12} particleIntensity={0.28}
      ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 48% 58%, transparent 35%, #1d2c1f7a)' }} />}>
      <Img src={staticFile('nhan-vat/linh-nuoc-ngo/expressions/presets/01_binh_thuong.png')} style={{
        position: 'absolute', width: 328, height: 410, left: 270, top: 538,
        filter: 'brightness(0.66) saturate(0.62) blur(1.5px)',
      }} />
      <Img src={staticFile('nhan-vat/linh-nuoc-ngo/expressions/presets/01_binh_thuong.png')} style={{
        position: 'absolute', width: 328, height: 410, left: 1322, top: 538,
        transform: 'scaleX(-1)', filter: 'brightness(0.66) saturate(0.62) blur(1.5px)',
      }} />
      <CharacterRig slug="a-thanh" archetype="female" x={920} yStand={942} scale={1.06}
        expression="neutral" action="idle" handPose="grip" propType="bamboo_staff" showProp showMotionFx={false} showFaceFx={false}
        handGesture={{
          x: ramp(frame, [2, 24], [14, 8], ease),
          y: ramp(frame, [2, 24], [-8, 10], ease),
          rotation: ramp(frame, [2, 24], [10, 22], ease),
        }}
        bodyMotion={(at) => ({ lift: 0, lean: ramp(at, [4, 25], [0, 3.2], ease),
          stretch: ramp(at, [4, 25], [0, -0.032], ease), nod: ramp(at, [7, 22], [0, 3.5], ease) })} />
    </ParallaxStage>
  );
};

export const PalaceBambooDetail: React.FC<{ age: number; duration: number }> = ({ age, duration }) => {
  const sweep = ramp(age, [0, duration], [0, 1], settle);
  return (
    <ParallaxStage layerMode="plate" slug="cung-ngo-ch00" zoom={1.22} transformOrigin="880px 660px"
      showFxLayer={false} plateFilter="brightness(0.84) contrast(1.06) saturate(0.92)"
      particleType="bamboo_leaves" particleCount={14} particleIntensity={0.35}>
      <ContourQiAura tone="jade" variant="bamboo_wind" x={860} yStand={955} scale={1.22} active intensity={0.9} seed="palace-bamboo-detail">
        <CharacterRig
          slug="a-thanh"
          archetype="female"
          x={860}
          yStand={955}
          scale={1.22}
          expression="neutral"
          action="idle"
          handPose="grip"
          propType="bamboo_staff"
          showProp
          showMotionFx={false}
          showFaceFx={false}
          handGesture={{
            x: 16 + sweep * 14,
            y: 4 - sweep * 18,
            rotation: 18 + sweep * 46,
          }}
        />
      </ContourQiAura>
      <svg width={1920} height={1080} style={svgStyle}>
        <defs>
          <linearGradient id="palace-detail-qi" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#62D89A" stopOpacity="0" />
            <stop offset="45%" stopColor="#62D89A" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#E6FFF1" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          d={`M ${760 - 120 * sweep} 680 Q ${980 + 80 * sweep} ${520 - 80 * sweep} ${1180 + 220 * sweep} ${390 - 90 * sweep}`}
          fill="none"
          stroke="url(#palace-detail-qi)"
          strokeWidth={14 - sweep * 4}
          strokeLinecap="round"
          opacity={ramp(age, [0, 5, duration - 4, duration], [0, 0.9, 0.85, 0])}
        />
        <path
          d={`M ${790 - 90 * sweep} 725 Q ${1040 + 60 * sweep} ${585 - 60 * sweep} ${1280 + 180 * sweep} ${470 - 65 * sweep}`}
          fill="none"
          stroke="#D8FFE8"
          strokeWidth={5}
          strokeLinecap="round"
          opacity={ramp(age, [2, 8, duration - 3, duration], [0, 0.8, 0.7, 0])}
        />
      </svg>
    </ParallaxStage>
  );
};

export const PalaceAction: React.FC<{ strike: number; advance?: number }> = ({ strike, advance = 379 }) => {
  const frame = useCurrentFrame();
  const f = frame - strike;
  const { fps } = useVideoConfig();
  const bamboo = palaceBambooPose(frame, strike, advance);
  const contact = weaponPoint(palaceBambooPose(strike, strike, advance), 130);
  const shake = ramp(f, [-1, 1, 5, 18], [0, 8.5, 4, 0])
    + (frame >= advance && frame < strike ? Math.max(0, 3.2 * Math.sin((frame - advance) * 0.45)) : 0);
  const landing = ramp(f, [16, 20, 28], [0, 2.8, 0]);
  const shakeX = Math.sin(f * 2.5 + 1.8) * (shake + landing);
  const shakeY = Math.cos(f * 2.9) * (shake + landing) * 0.5;
  const aThanhBodyMotion = (rigFrame: number) => {
    const age = rigFrame - strike;
    const recovery = spring({ frame: Math.max(0, age - 20), fps, config: { damping: 17, stiffness: 150 } });
    return {
      lift: ramp(age, [-13, 0, 3, 20], [0, 6, 6, -4], ease) + 4 * recovery,
      lean: ramp(age, [-44, -10, 0, 3, 20], [0, -7, 8, 8, 5], ease) * (1 - recovery),
      stretch: ramp(age, [-44, -10, 0, 3, 20], [0, -0.07, 0.05, 0.05, -0.03], ease) * (1 - recovery),
      nod: ramp(age, [-28, -10, 0, 3, 21], [0, -5, 2, 2, 0], ease),
    };
  };

  const camera = f >= 30 ? { zoom: ramp(f, [30, 100, 215], [1.04, 1.09, 1.02], ease), origin: '960px 670px' }
    : f >= -18 ? { zoom: ramp(f, [-18, -5, 0, 4, 29], [1.14, 1.22, 1.28, 1.26, 1.07], ease), origin: '920px 640px' }
    : frame >= advance ? { zoom: ramp(frame, [advance, advance + 45, strike - 18], [1.12, 1.18, 1.15], ease), origin: `${bamboo.x}px 645px` }
    : frame >= 210 ? { zoom: ramp(frame, [210, 378], [1.16, 1.24], ease), origin: '920px 640px' }
    : { zoom: ramp(frame, [0, 209], [1.01, 1.09], ease), origin: '960px 665px' };

  const auraIntensity = ramp(frame, [180, 290, advance, strike, strike + 35, strike + 120], [0.25, 0.95, 1.15, 1.4, 1.25, 0.85]);

  // 8 emerald-jade sword-qi slash beams radiating at palaceStrike
  const qiBeams = [
    { angle: -162, len: 920 },
    { angle: -134, len: 860 },
    { angle: -44, len: 880 },
    { angle: -16, len: 940 },
    { angle: 164, len: 900 },
    { angle: 138, len: 760 },
    { angle: 40, len: 780 },
    { angle: 14, len: 920 },
  ];

  return (
    <ParallaxStage layerMode="plate" slug="cung-ngo-ch00" showFxLayer={false}
      zoom={camera.zoom + strikeZoom(f, 0.068)} transformOrigin={camera.origin} shakeX={shakeX} shakeY={shakeY}
      particleType="bamboo_leaves" particleCount={24}
      particleIntensity={0.28 + ramp(f, [0, 9, 40], [0, 0.42, 0])}
      ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 48% 59%, transparent 40%, #1d2b1e68)' }} />}>
      <svg width={1920} height={1080} style={svgStyle}>
        {[[860, 603], [910, 640], [1025, 658], [1060, 606]].map(([x, y], index) => (
          <ellipse key={x} cx={x} cy={y} rx={26 + 9 * Math.sin(frame / 22 + index)} ry={2}
            fill="#fff2bf" opacity={0.12 + 0.1 * Math.sin(frame / 19 + index)} />
        ))}
      </svg>

      {/* Rear stone bridge: 2 flanking shield-and-blade Ngô guards */}
      {([-1, 1] as const).map((dir, index) => {
        const lag = palaceRearDropLags[index] - 20;
        const recoil = ramp(f - lag, [0, 8, 30], [0, 1, 0.82], settle);
        const step = recoil * dir * 52;
        const scale = 0.38;
        const left = dir < 0 ? 635 : 1095;
        const floor = 786;
        const drop = f - lag + 2;
        const fall = ramp(drop, [0, 18], [0, 1]);
        return (
          <React.Fragment key={`rear-${index}`}>
            <Img src={staticFile('nhan-vat/linh-nuoc-ngo/expressions/presets/01_binh_thuong.png')}
              style={{
                position: 'absolute', width: 512 * scale, height: 640 * scale,
                left: left + step, top: floor - 564 * scale + 11 * recoil,
                transformOrigin: '50% 88%', transform: `${dir > 0 ? 'scaleX(-1) ' : ''}rotate(${dir * recoil * 15}deg)`,
                filter: 'brightness(0.76) saturate(0.72)', opacity: 0.88 - 0.22 * recoil,
              }} />
            {/* Bronze shield (đao thuẫn) held on rear bridge */}
            <svg width={1920} height={1080} style={svgStyle}>
              <g transform={`translate(${left + 256 * scale + step} ${floor - 150 * scale + 18 * recoil}) rotate(${dir * recoil * 28})`}
                opacity={0.85 - 0.25 * recoil}>
                <ellipse cx={0} cy={0} rx={36 * scale} ry={46 * scale} fill="#8a6d43" stroke="#2d1a0d" strokeWidth={2.2} />
                <ellipse cx={0} cy={0} rx={22 * scale} ry={28 * scale} fill="none" stroke="#d9b46d" strokeWidth={1.6} />
              </g>
              {drop >= 0 && (
                <path d="M-2 8L3-29 7-39 8-21 3 9Z" fill="#b4a286" stroke="#3e1d10" strokeWidth={2}
                  transform={`translate(${left + 64 + dir * 48 * fall} ${floor - 62 + 56 * fall ** 2}) rotate(${dir * (30 + 75 * fall)})`}
                  opacity={ramp(drop, [0, 4, 38], [0, 0.7, 0.42])} />
              )}
            </svg>
          </React.Fragment>
        );
      })}

      {/* Bamboo staff trails during Z-dash (379..487) and final strike */}
      <svg width={1920} height={1080} style={svgStyle}>
        <WeaponTrail frame={frame} start={advance + 5} end={advance + 28} reach={210} width={38} color="#62D89A" core="#E8FFF2"
          sample={(at, reach) => weaponPoint(palaceBambooPose(at, strike, advance), reach)} />
        <WeaponTrail frame={frame} start={advance + 32} end={advance + 56} reach={212} width={40} color="#62D89A" core="#E8FFF2"
          sample={(at, reach) => weaponPoint(palaceBambooPose(at, strike, advance), reach)} />
        <WeaponTrail frame={frame} start={advance + 74} end={strike + 12} reach={218} width={44} color="#7AE8A8" core="#FFFFFF"
          sample={(at, reach) => weaponPoint(palaceBambooPose(at, strike, advance), reach)} />
      </svg>

      {/* 360-degree emerald bamboo qi ring during Beat 3 pushback (456..487) */}
      {frame >= advance + 76 && frame < strike + 22 && (
        <svg width={1920} height={1080} style={svgStyle}>
          {(() => {
            const p = ramp(frame, [advance + 76, strike + 16], [0, 1], settle);
            const rx = 140 + p * 520;
            const ry = 46 + p * 165;
            const op = ramp(frame, [advance + 76, advance + 84, strike + 14, strike + 22], [0, 0.85, 0.55, 0]);
            return (
              <g opacity={op}>
                <ellipse cx={bamboo.x} cy={780} rx={rx} ry={ry} fill="none" stroke="#62D89A" strokeWidth={8 - p * 5} />
                <ellipse cx={bamboo.x} cy={780} rx={rx * 0.85} ry={ry * 0.85} fill="none" stroke="#E4FFF0" strokeWidth={3} />
              </g>
            );
          })()}
        </svg>
      )}

      {/* 8-beam emerald-jade sword-qi lattice slicing across the entire courtyard at palaceStrike */}
      {f >= 0 && f < 36 && (
        <svg width={1920} height={1080} style={svgStyle}>
          <g opacity={ramp(f, [0, 2, 16, 36], [0.95, 1, 0.72, 0])}>
            {qiBeams.map((beam, idx) => {
              const p = ramp(f, [0, 6], [0.2, 1], settle);
              const rad = (beam.angle * Math.PI) / 180;
              const x1 = 920 + Math.cos(rad) * 38;
              const y1 = 685 + Math.sin(rad) * 26;
              const x2 = 920 + Math.cos(rad) * beam.len * p;
              const y2 = 685 + Math.sin(rad) * beam.len * 0.65 * p;
              return (
                <g key={idx}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#2EC47A" strokeWidth={18 - f * 0.38} strokeLinecap="round" opacity={0.46} />
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7AE8A8" strokeWidth={8 - f * 0.16} strokeLinecap="round" opacity={0.88} />
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#E8FFF2" strokeWidth={3} strokeLinecap="round" />
                </g>
              );
            })}
            <circle cx={920} cy={685} r={ramp(f, [0, 10, 32], [45, 150, 260])} fill="none" stroke="#98F5C2" strokeWidth={5 - f * 0.12} opacity={0.7} />
          </g>
        </svg>
      )}

      <WeaponClashFX frame={f} clashStartFrame={0} x={contact.x} y={contact.y}
        leftTrailColor="#62D89A" rightTrailColor="#ecd0a0" seedPrefix="cung-ngo-truc" />

      {/* A Thanh centered with ContourQiAura + 3-ghost GhostTrailLayer + CrownTitleBadge */}
      <GhostTrailLayer
        active={frame >= advance && frame <= strike}
        lags={[3, 6, 9]}
        renderGhost={(lag) => {
          const ghostFrame = frame - lag;
          const ghostPose = palaceBambooPose(ghostFrame, strike, advance);
          const ghostF = ghostFrame - strike;
          return (
            <CharacterRig slug="a-thanh" archetype={ghostPose.archetype} x={ghostPose.x} yStand={ghostPose.yStand} scale={ghostPose.scale}
              expression={ghostF < -34 || ghostF >= 112 ? 'neutral' : 'angry'} action="idle" handPose="grip"
              bodyMotion={(rigFrame) => aThanhBodyMotion(rigFrame - lag)}
              propType="bamboo_staff" showProp handGesture={ghostPose.hand} showMotionFx={false} showFaceFx={false} />
          );
        }}
      />
      <ContourQiAura tone="jade" variant="bamboo_wind" x={bamboo.x} yStand={bamboo.yStand} scale={bamboo.scale} active={frame >= advance - 18 && frame <= strike + 45} intensity={auraIntensity} seed="a-thanh-sc01">
        <CharacterRig slug="a-thanh" archetype={bamboo.archetype} x={bamboo.x} yStand={bamboo.yStand} scale={bamboo.scale}
          expression={f < -34 || f >= 90 ? 'neutral' : 'angry'} action="idle" handPose="grip"
          bodyMotion={aThanhBodyMotion}
          propType="bamboo_staff" showProp handGesture={bamboo.hand} showMotionFx={false} showFaceFx={false} />
      </ContourQiAura>
      <CrownTitleBadge
        text="A Thanh"
        tone="jade"
        x={bamboo.x}
        y={bamboo.yStand - 465 * bamboo.scale}
        startFrame={palaceTeaserEnd + 8}
        endFrame={advance - 12}
      />

      {/* 6 Two-Wing Ngô Guards (3 Left + 3 Right) */}
      {guards.map((g, index) => {
        const age = f - g.lag;
        const march = ramp(frame, [0, 80, 145, 210], [0, 26, 54, 80], ease);
        const marchStep = frame < 210 ? Math.abs(Math.sin(frame * 0.22 + index * 0.9)) * 6 : 0;

        // Wave 1 (385..432) & Wave 2 (433..485) lunges inward toward A Thanh, then pushed back before palaceStrike
        const lungeWindow = g.wave === 1
          ? ramp(frame, [382, 404, 418, 434], [0, 1, 0.7, 0], ease)
          : ramp(frame, [433, 456, 472, 487], [0, 1, 0.45, -0.35], ease);
        const lungeInward = lungeWindow * 96;
        const lungeHop = Math.max(0, lungeWindow) * -18;

        // Defeat knockback at palaceStrike (f >= g.lag)
        const knock = ramp(age, [0, 5, 16, 36], [0, g.retreat * 0.7, g.retreat * 1.15, g.retreat * 1.32], settle);
        const airHop = age >= 0 && age < 26 ? -Math.sin(ramp(age, [0, 26], [0, 1]) * Math.PI) * (36 + (index % 3) * 14) : 0;
        const slumpDrop = ramp(age, [14, 34], [0, g.slumpY], settle);
        const x = g.baseX + g.side * (-march - lungeInward + knock);
        const y = g.y - marchStep + lungeHop + airHop + slumpDrop;

        const preRot = g.angle + ramp(frame, [0, 180], [0, g.side * -14], ease) + lungeWindow * g.side * -24;
        const weaponThrown = age >= 0;
        const throwAir = ramp(age, [0, 24], [0, 1]);
        const bounce = age >= 24 && age <= 34 ? Math.sin(((age - 24) / 10) * Math.PI) * 14 : 0;
        const [hx, hy] = ARCHETYPE_PIVOTS.male.handFront;
        const startHand = handPoint({
          x: g.baseX + g.side * (-march - lungeInward),
          yStand: g.y,
          scale: g.scale,
          archetype: 'male',
          flipX: g.side === 1,
          hand: { x: 10, y: -12, rotation: preRot },
        });
        const dropX = startHand.x + ramp(age, [0, 24, 38], [0, g.drift, g.drift * 1.15], settle);
        const dropY = startHand.y + (g.y + 10 - startHand.y) * throwAir ** 2 - Math.sin(throwAir * Math.PI) * (135 + (index % 4) * 24) - bounce;
        const dropAngle = ramp(age, [0, 10, 24, 36], [preRot, preRot + g.side * 165, preRot + g.side * 340, preRot + g.side * 375]);

        const isSlumped = age >= 26;
        const bodyTilt = age >= 0 ? ramp(age, [0, 12, 26], [0, g.tumble * 0.45, g.tumble * 0.25], settle) : 0;

        return (
          <React.Fragment key={`wing-guard-${index}`}>
            <div style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              transformOrigin: `${x}px ${y}px`,
              transform: bodyTilt !== 0 ? `rotate(${bodyTilt}deg)` : undefined,
            }}>
              <CharacterRig
                slug="linh-nuoc-ngo"
                x={x}
                yStand={y}
                scale={g.scale}
                flipX={g.side === 1}
                motionSeed={`wu-wing-${index}`}
                expression={age >= -6 ? 'fearful' : lungeWindow > 0.3 ? 'angry' : 'neutral'}
                action={age >= 1 && age < 25 ? 'hit_recoil' : isSlumped ? 'shiver' : 'idle'}
                stateStartFrame={isSlumped ? strike + g.lag + 26 : age >= 1 && age < 25 ? strike + g.lag + 1 : 0}
                handPose={weaponThrown ? 'palm' : 'grip'}
                handGesture={weaponThrown
                  ? { x: -8, y: 12, rotation: g.side * 32 }
                  : { x: 10 + lungeWindow * 12, y: -10 - lungeWindow * 14, rotation: preRot }}
                propType="saber_dao"
                showProp={!weaponThrown}
                showMotionFx={false}
                showFaceFx={false}
              />
            </div>
            {weaponThrown && (
              <Img src={staticFile('nhan-vat/linh-nuoc-ngo/hands/prop_saber_dao.png')}
                style={{
                  position: 'absolute', width: 512, height: 640, left: dropX - hx, top: dropY - hy,
                  transformOrigin: `${hx}px ${hy}px`,
                  transform: `scaleX(${(g.side === 1 ? -g.scale : g.scale) * STAGE_CHARACTER_SCALE}) scaleY(${g.scale * STAGE_CHARACTER_SCALE}) rotate(${dropAngle}deg)`,
                }} />
            )}
            <svg width={1920} height={1080} style={svgStyle}>
              <Dust age={age - 24} x={dropX} y={g.y + 8} color="#e6c892" />
            </svg>
          </React.Fragment>
        );
      })}

      <svg width={1920} height={1080} style={svgStyle}>
        <GroundSweep age={frame - (advance + 32)} x={920} y={946} color="#98F5C2" />
        <GroundSweep age={f - 10} x={bamboo.x - 110} y={948} color="#d9bb8a" />
      </svg>
    </ParallaxStage>
  );
};

// ---------------------------------------------------------------------------
// SC-02: 1780 · Đỉnh Tuyết Sơn — 12+ dense duel beats & 3 shattering phantoms
// ---------------------------------------------------------------------------
export const duelOffsets = [49, 73, 97] as const; // offsets from summit=269 -> 318, 342, 366
export const snowBurstAt = 498;
const swordScale = 1.04;
const duelArchetypes = ['male', 'angular_mature'] as const;
const duelSlugs = ['ho-phi', 'mieu-nhan-phuong'] as const;
const duelProps = ['saber_dao', 'slender_jade_sword'] as const;

type SnowBeat = {
  at: number;
  point: Point;
  angles: [number, number]; // [hoPhi, mieuNhanPhuong], hoPhi kept >= 8 to never cross face
  reach: [number, number];
  load: number;
  hold: number;
  recover: number;
  heavy?: boolean;
  swap?: 1 | -1; // 1 = L->R swap, -1 = R->L swap
};

const snowBeats: readonly SnowBeat[] = [
  // 3 mid-range saber-sword clashes (318, 342, 366)
  { at: 318, point: { x: 960, y: 695 }, angles: [28, 18], reach: [176, 158], load: 16, hold: 2, recover: 14 },
  { at: 342, point: { x: 925, y: 742 }, angles: [44, 42], reach: [152, 146], load: 12, hold: 2, recover: 12 },
  { at: 366, point: { x: 1004, y: 672 }, angles: [18, 30], reach: [182, 162], load: 12, hold: 2, recover: 14 },
  // 2 Cross-Slash Swaps (394, 422)
  { at: 394, point: { x: 960, y: 682 }, angles: [48, 38], reach: [178, 165], load: 13, hold: 2, recover: 14, swap: 1 },
  { at: 422, point: { x: 960, y: 686 }, angles: [46, 36], reach: [178, 165], load: 13, hold: 2, recover: 14, swap: -1 },
  // Blade-lock struggle (448..488) -> Burst (498)
  { at: 468, point: { x: 960, y: 668 }, angles: [24, 24], reach: [164, 154], load: 20, hold: 22, recover: 12, heavy: true },
  { at: 498, point: { x: 960, y: 664 }, angles: [34, 32], reach: [184, 168], load: 8, hold: 3, recover: 24, heavy: true },
  // 4 heavy melee clashes in second half (535, 595, 665, 735)
  { at: 535, point: { x: 948, y: 706 }, angles: [38, 28], reach: [176, 160], load: 16, hold: 3, recover: 22, heavy: true },
  { at: 595, point: { x: 985, y: 684 }, angles: [22, 36], reach: [180, 162], load: 18, hold: 3, recover: 24, heavy: true },
  { at: 665, point: { x: 938, y: 718 }, angles: [46, 38], reach: [172, 158], load: 18, hold: 3, recover: 24, heavy: true },
  { at: 735, point: { x: 966, y: 682 }, angles: [30, 32], reach: [182, 164], load: 18, hold: 4, recover: 28, heavy: true },
];

const scaledClashY = (py: number) => Math.round(935 - (935 - py) * STAGE_CHARACTER_SCALE);

function contactPose(index: 0 | 1, flipX: boolean, point: Point, angle: number, reach: number) {
  const radians = (angle + 28) * Math.PI / 180;
  const facing = flipX ? -1 : 1;
  const effScale = swordScale * STAGE_CHARACTER_SCALE;
  const { handFront, groundShadow } = ARCHETYPE_PIVOTS[duelArchetypes[index]];
  const y = index === 0 ? 942 : 925;
  const handX = index === 0 ? 14 : 6;
  const py = scaledClashY(point.y);
  return {
    x: point.x - facing * effScale * (handFront[0] - groundShadow[0] + handX + Math.sin(radians) * reach),
    y,
    hand: {
      x: handX,
      y: (py - y) / effScale - (handFront[1] - groundShadow[1]) + Math.cos(radians) * reach,
      rotation: angle,
    },
  };
}

export const SnowDuel: React.FC<{ frame: number; peak: number; insert?: boolean; reveal?: number }> = ({
  frame,
  peak,
  insert,
  reveal = 96,
}) => {
  const f = frame - peak;
  const active = insert
    ? undefined
    : snowBeats.find((beat) => frame >= beat.at - beat.load && frame <= beat.at + beat.hold + beat.recover);
  const age = active ? frame - active.at : 0;

  // Track which side Hồ Phỉ is on: swaps to right side during [394..422)
  const swapProgress = insert
    ? 0
    : frame < 381
      ? 0
      : frame < 409
        ? ramp(frame, [381, 394, 408], [0, 0.5, 1], ease)
        : frame < 436
          ? ramp(frame, [409, 422, 436], [1, 0.5, 0], ease)
          : 0;
  const hoPhiSwapped = !insert && frame >= 394 && frame < 422;

  const isBladeLock = !insert && frame >= 448 && frame <= 492;
  const isBurstSlide = !insert && frame >= 498 && frame <= 524;
  const isSwapWindow = !insert && ((frame >= 382 && frame <= 406) || (frame >= 410 && frame <= 434));

  const glide = insert
    ? 0
    : ramp(frame, [96, 180, 260, 310, 515, 575, 640, 710, 804], [-34, 8, 28, 12, -26, 22, -18, 24, 6], ease);

  const zoom = insert
    ? ramp(frame, [0, 23], [1.95, 2.12], settle)
    : isBladeLock
      ? ramp(frame, [448, 468, 492], [1.28, 1.45, 1.44], ease)
      : active
        ? 1.16 + (active.heavy ? 0.1 : 0.06) * ramp(age, [-active.load, 0, active.hold, active.hold + active.recover], [0, 1, 1, 0], ease)
        : frame < peak
          ? ramp(frame, [96, 268], [1.05, 1.15], ease)
          : 1.13;

  const origin = insert
    ? '460px 720px'
    : isBladeLock || active
      ? '960px 675px'
      : '960px 660px';

  const shake = insert
    ? 0
    : isBladeLock
      ? 3.2
      : active
        ? ramp(age, [0, 1, 9], [0, active.heavy ? 7.5 : 5, 0])
        : 0;

  const fighterPose = (sampleFrame: number, index: 0 | 1, beat: SnowBeat | undefined) => {
    const isHoPhi = index === 0;
    const swapped = !insert && sampleFrame >= 394 && sampleFrame < 422;
    const flipX = isHoPhi ? swapped : !swapped;
    const sampleSwap = insert
      ? 0
      : sampleFrame < 381
        ? 0
        : sampleFrame < 409
          ? ramp(sampleFrame, [381, 394, 408], [0, 0.5, 1], ease)
          : sampleFrame < 436
            ? ramp(sampleFrame, [409, 422, 436], [1, 0.5, 0], ease)
            : 0;
    const baseSide = isHoPhi ? 1 - 2 * sampleSwap : -1 + 2 * sampleSwap; // +1 means on left facing right? wait:
    const leftBase = 582 + (insert && isHoPhi ? 46 : 0) + (sampleFrame - peak) * 0 + glide * 0.55;
    const rightBase = 1336 - glide * 0.45;
    const idleX = isHoPhi
      ? leftBase + (rightBase - leftBase) * sampleSwap
      : rightBase + (leftBase - rightBase) * sampleSwap;
    const idleY = isHoPhi ? 942 : 925;
    // Keep Hồ Phỉ idle saber angle strictly >= +12° so blade NEVER crosses face!
    const drawAngle = insert && isHoPhi ? ramp(sampleFrame, [0, 12, 23], [42, 26, 16], ease) : undefined;
    const idleAngle = drawAngle ?? ((isHoPhi ? 16 : 16) + Math.sin((sampleFrame - peak) * (isHoPhi ? 0.04 : 0.03)) * 5);

    if (!beat) {
      return {
        x: idleX,
        yStand: idleY,
        flipX,
        hand: { x: isHoPhi ? 14 : 6, y: insert && isHoPhi ? -8 : 10, rotation: idleAngle },
        kick: 0,
        approach: 0,
      };
    }

    const local = sampleFrame - beat.at;
    const aim = contactPose(index, flipX, beat.point, beat.angles[index], beat.reach[index]);
    const approach = beat.swap
      ? ramp(local, [-beat.load, -4, 0, beat.hold, beat.hold + beat.recover], [0, 0.35, 1, 1, 0], ease)
      : ramp(local, [-beat.load, -7, 0, beat.hold, beat.hold + beat.recover], [0, -0.15, 1, 1, 0], ease);
    const kick = ramp(local, [beat.hold, beat.hold + 7, beat.hold + beat.recover], [0, 1, 0], settle);
    const dir = flipX ? 1 : -1;
    const burstBack = beat.at === snowBurstAt ? kick * 125 : kick * 54;
    const chamber = isHoPhi ? (beat.heavy ? 24 : 18) : (beat.heavy ? 22 : -14);
    const rawRot = idleAngle + (aim.hand.rotation - idleAngle) * approach
      + chamber * ramp(local, [-beat.load, -7, 0], [0, 1, 0], ease)
      + (isHoPhi ? 18 : 20) * kick;

    return {
      x: beat.swap ? idleX : idleX + (aim.x - idleX) * approach + dir * burstBack,
      yStand: idleY - (beat.at === snowBurstAt ? 10 : 18) * kick,
      flipX,
      hand: {
        x: (isHoPhi ? 14 : 6) + (aim.hand.x - (isHoPhi ? 14 : 6)) * approach,
        y: 10 + (aim.hand.y - 10) * approach + kick * 10,
        // Clamp Hồ Phỉ rotation to >= 8° so the saber blade never points backward across his face
        rotation: isHoPhi ? Math.max(8, Math.min(78, rawRot)) : rawRot,
      },
      kick,
      approach,
      _sideSign: baseSide,
    };
  };

  const hpNow = fighterPose(frame, 0, active);
  const mnpNow = fighterPose(frame, 1, active);

  // Sky PhantomSilhouettes opacity & crack progress for 3 past-era echoes (509..765)
  const phantom1Op = !insert && frame >= 509 && frame < 577 ? ramp(frame, [509, 521, 560, 577], [0, 0.36, 0.34, 0]) : 0;
  const phantom1Crack = ramp(frame, [554, 576], [0, 1], settle);
  const phantom2Op = !insert && frame >= 577 && frame < 637 ? ramp(frame, [577, 589, 622, 637], [0, 0.38, 0.34, 0]) : 0;
  const phantom2Crack = ramp(frame, [616, 636], [0, 1], settle);
  const phantom3Op = !insert && frame >= 637 && frame < 765 ? ramp(frame, [637, 650, 744, 765], [0, 0.36, 0.34, 0]) : 0;
  const phantom3Crack = ramp(frame, [740, 764], [0, 1], settle);

  return (
    <ParallaxStage layerMode="plate" slug="tuyet-son-ch00" overscan showFxLayer={false}
      zoom={zoom + (active && !insert ? strikeZoom(age, active.heavy ? 0.065 : 0.04) : 0)}
      transformOrigin={origin} shakeX={Math.sin(f * 3.5) * shake} shakeY={Math.cos(f * 3.5) * shake * 0.5}
      particleType="snow" particleCount={insert ? 36 : 95} particleIntensity={0.85}>

      {/* Diagonal blizzard wind streaks + cold breath puffs */}
      {!insert && (
        <svg width={1920} height={1080} style={svgStyle}>
          {Array.from({ length: 10 }, (_, idx) => {
            const cy = 120 + idx * 82;
            const travel = ((frame * (26 + (idx % 3) * 8) + idx * 230) % 2400) - 240;
            return (
              <line key={idx} x1={travel} y1={cy} x2={travel + 190} y2={cy + 34}
                stroke="#eef7ff" strokeWidth={1.6 + (idx % 2)} strokeLinecap="round" opacity={0.18} />
            );
          })}
          {/* Cold white breath puffs during pre-clash standoff (96..310) */}
          {frame >= reveal && frame < 312 && [hpNow, mnpNow].map((fighter, idx) => {
            const p = ((frame + idx * 22) % 44) / 44;
            const dir = fighter.flipX ? -1 : 1;
            const bx = fighter.x + dir * (38 + p * 46);
            const by = fighter.yStand - 258 - p * 18;
            return (
              <ellipse key={`breath-${idx}`} cx={bx} cy={by} rx={8 + p * 14} ry={5 + p * 8}
                fill="#f2f9ff" opacity={Math.sin(p * Math.PI) * 0.34} />
            );
          })}
        </svg>
      )}

      {/* 3 Sequential Shattering Past-Era PhantomSilhouettes in the snowy sky (509..765) */}
      {phantom1Op > 0.01 && (
        <PhantomSilhouettes tone="cyan" opacity={phantom1Op}>
          <div style={{ position: 'absolute', inset: 0, filter: 'blur(0.5px)' }}>
            <CharacterRig slug="a-thanh" archetype="female" x={680} yStand={445} scale={0.56}
              expression="neutral" action="idle" handPose="grip" propType="bamboo_staff" showProp
              handGesture={{ x: 22, y: -14, rotation: 58 }} showMotionFx={false} showFaceFx={false} />
            <svg width={1920} height={1080} style={svgStyle}>
              <EnergyWake from={{ x: 750, y: 265 }} to={{ x: 1320, y: 210 }} age={frame - 514}
                color="#98F5C2" core="#E8FFF5" speed={16} size={14} bend={22} />
              {phantom1Crack > 0.01 && (
                <g stroke="#E6F7FF" strokeWidth={2.4} opacity={phantom1Crack}>
                  <path d="M 650 185 L 740 245 L 705 310 L 810 355" fill="none" />
                  <path d="M 960 175 L 1030 235 L 995 290 L 1110 325" fill="none" />
                </g>
              )}
            </svg>
          </div>
        </PhantomSilhouettes>
      )}

      {phantom2Op > 0.01 && (
        <PhantomSilhouettes tone="gold" opacity={phantom2Op}>
          <div style={{ position: 'absolute', inset: 0 }}>
            <CharacterRig slug="kieu-phong" archetype="male" x={660} yStand={475} scale={0.54}
              expression="neutral" action="idle" handPose="palm"
              handGesture={{ x: 28, y: -18, rotation: -12 }} showMotionFx={false} showFaceFx={false} />
            <div style={{ position: 'absolute', inset: 0, transform: 'translate(100px, 78px) scale(0.84)', transformOrigin: '735px 360px' }}>
              <DragonPalmRelease age={frame - 580} x={735} y={360} duration={54} />
            </div>
            {phantom2Crack > 0.01 && (
              <svg width={1920} height={1080} style={svgStyle}>
                <g stroke="#FFF1C4" strokeWidth={2.6} opacity={phantom2Crack}>
                  <path d="M 690 210 L 785 280 L 745 350 L 860 385" fill="none" />
                  <path d="M 980 180 L 1070 245 L 1020 315 L 1165 360" fill="none" />
                </g>
              </svg>
            )}
          </div>
        </PhantomSilhouettes>
      )}

      {phantom3Op > 0.01 && (
        <PhantomSilhouettes tone="cyan" opacity={phantom3Op}>
          <div style={{ position: 'absolute', inset: 0 }}>
            {[740, 960, 1180].map((mx, idx) => (
              <React.Fragment key={mx}>
                <Img src={staticFile('dao-cu/sung-hoa-mai-silhouette.svg')} style={{
                  position: 'absolute', left: mx - 18, top: 298, width: 230, height: 78,
                }} />
                <CharacterRig slug="linh-nha-thanh" x={mx} yStand={446} scale={0.55}
                  action="idle" expression="neutral" handPose="grip"
                  handGesture={{ x: 16, y: -32, rotation: -38 }} showMotionFx={false} showFaceFx={false} />
                {frame >= 696 + idx * 3 && frame <= 718 + idx * 3 && (
                  <svg width={1920} height={1080} style={svgStyle}>
                    <g transform={`translate(${mx + 206} 318)`}
                      opacity={ramp(frame - (696 + idx * 3), [0, 3, 16], [0.95, 1, 0])}>
                      <path d="M-6 0 L24 -12 L18 -2 L48 0 L20 6 L26 14 Z" fill="#ffe6a3" />
                      <ellipse cx={26} cy={-4} rx={24} ry={12} fill="#dbe9f4" opacity={0.45} />
                    </g>
                  </svg>
                )}
              </React.Fragment>
            ))}
            {phantom3Crack > 0.01 && (
              <svg width={1920} height={1080} style={svgStyle}>
                <g stroke="#E6F7FF" strokeWidth={2.5} opacity={phantom3Crack}>
                  <path d="M 730 180 L 820 250 L 785 320 L 900 375" fill="none" />
                  <path d="M 1050 170 L 1130 245 L 1090 315 L 1230 360" fill="none" />
                </g>
              </svg>
            )}
          </div>
        </PhantomSilhouettes>
      )}

      {/* Weapon trails during active beats & cross-slashes */}
      {!insert && active && (
        <svg width={1920} height={1080} style={svgStyle}>
          {([0, 1] as const).map((idx) => (
            <WeaponTrail key={idx} frame={frame} start={active.at - 7} end={active.at + 4}
              sample={(at, reach) => weaponPoint({
                ...fighterPose(at, idx, active),
                scale: swordScale,
                archetype: duelArchetypes[idx],
              }, reach)}
              reach={214} width={idx === 0 ? 52 : 34}
              color={idx === 0 ? '#68C4F2' : '#F2C057'} core="#FFFFFF" />
          ))}
        </svg>
      )}

      {/* 3-shadow GhostTrailLayer for Cross-Slash Swaps (382..434) */}
      <GhostTrailLayer
        active={isSwapWindow}
        lags={[3, 6, 9]}
        renderGhost={(lag) => {
          const gFrame = frame - lag;
          return ([0, 1] as const).map((idx) => {
            const gPose = fighterPose(gFrame, idx, active);
            return (
              <CharacterRig key={`${duelSlugs[idx]}-swap-${lag}`} slug={duelSlugs[idx]} archetype={duelArchetypes[idx]}
                flipX={gPose.flipX} x={gPose.x} yStand={gPose.yStand} scale={swordScale} action="idle"
                expression="angry" handPose="grip" propType={duelProps[idx]} showProp showMotionFx={false} showFaceFx={false}
                handGesture={gPose.hand} />
            );
          });
        }}
      />

      {/* Hồ Phỉ (ice aura) & Miêu Nhân Phượng (gold aura) */}
      {([0, 1] as const).map((idx) => {
        const isHoPhi = idx === 0;
        const p = isHoPhi ? hpNow : mnpNow;
        const bodyShake = isBladeLock ? Math.sin(frame * 2.9 + idx * 1.4) * 2.2 : 0;
        return (
          <ContourQiAura
            key={duelSlugs[idx]}
            tone={isHoPhi ? 'ice' : 'gold'}
            variant={isHoPhi ? 'blizzard_saber' : 'golden_sword'}
            x={p.x + bodyShake}
            yStand={p.yStand}
            scale={swordScale}
            active={!insert && (Boolean(active) || isBladeLock || isSwapWindow || isBurstSlide)}
            intensity={isBladeLock ? 1.3 : active ? 1.15 : 1.0}
            seed={`${duelSlugs[idx]}-sc02`}
          >
            <CharacterRig
              slug={duelSlugs[idx]}
              archetype={duelArchetypes[idx]}
              flipX={p.flipX}
              x={p.x + bodyShake}
              yStand={p.yStand}
              scale={swordScale}
              action="idle"
              expression={isHoPhi || isBladeLock || p.kick > 0.4 ? 'angry' : 'neutral'}
              handPose="grip"
              propType={duelProps[idx]}
              showProp
              showMotionFx={false}
              showFaceFx={false}
              handGesture={p.hand}
            />
          </ContourQiAura>
        );
      })}

      {/* CrownTitleBadges for opening standoff (reveal + 24 .. summit + 24), auto-hidden during rapid clashes */}
      {!insert && (
        <>
          <CrownTitleBadge
            text="Hồ Phỉ"
            tone="navy"
            x={hpNow.x}
            y={hpNow.yStand - 465 * swordScale}
            startFrame={reveal + 24}
            endFrame={peak + 24}
          />
          <CrownTitleBadge
            text="Miêu Nhân Phượng"
            tone="gold"
            x={mnpNow.x}
            y={mnpNow.yStand - 465 * swordScale}
            startFrame={reveal + 24}
            endFrame={peak + 24}
          />
        </>
      )}

      {/* Sparks, clashes, blade-lock crackling sparks & snow carving trenches */}
      {active && !insert && (
        <>
          <WeaponClashFX frame={frame} clashStartFrame={active.at} x={active.point.x} y={scaledClashY(active.point.y)}
            seedPrefix={`ch00-${active.at}`} />
          {isBladeLock && (
            <svg width={1920} height={1080} style={svgStyle}>
              {Array.from({ length: 6 }, (_, sIdx) => {
                const ang = ((frame * 0.7 + sIdx * 1.05) % (Math.PI * 2));
                const len = 18 + (sIdx % 3) * 14 + Math.sin(frame * 1.4 + sIdx) * 8;
                const lockY = scaledClashY(668);
                return (
                  <line key={sIdx}
                    x1={960 + Math.cos(ang) * 6} y1={lockY + Math.sin(ang) * 6}
                    x2={960 + Math.cos(ang) * len} y2={lockY + Math.sin(ang) * len}
                    stroke={sIdx % 2 === 0 ? '#FFE69C' : '#FFFFFF'} strokeWidth={2.6} strokeLinecap="round"
                    opacity={0.65 + 0.35 * Math.sin(frame * 1.9 + sIdx)} />
                );
              })}
            </svg>
          )}
          <svg width={1920} height={1080} style={svgStyle}>
            <Dust age={age - active.hold - 4} x={active.point.x - 260} y={940} color="#f2faff" />
            <Dust age={age - active.hold - 6} x={active.point.x + 250} y={923} color="#f2faff" />
          </svg>
        </>
      )}

      {isBurstSlide && (
        <svg width={1920} height={1080} style={svgStyle}>
          <GroundSweep age={frame - snowBurstAt} x={hpNow.x + 40} y={942} direction={-1} color="#eef7ff" />
          <GroundSweep age={frame - snowBurstAt} x={mnpNow.x - 40} y={925} direction={1} color="#eef7ff" />
        </svg>
      )}
      {hoPhiSwapped && (
        <svg width={1920} height={1080} style={svgStyle}>
          <GroundSweep age={frame - 394} x={960} y={942} color="#dceeff" />
        </svg>
      )}
    </ParallaxStage>
  );
};

export const QingMemory: React.FC<{ frame: number }> = ({ frame }) => {
  const age = frame - 13;
  const recoil = ramp(age, [-1, 2, 12], [0, 1, 0], settle);
  const smoke = Math.max(0, age);
  const x = 760 - 28 * recoil;
  return (
    <ParallaxStage layerMode="plate" slug="noi-dien-hoang-cung-nha-thanh-master" zoom={1.44}
      transformOrigin="880px 710px" showFxLayer={false}>
      <AbsoluteFill style={{ background: 'linear-gradient(105deg, #2a18171f, #160f2255)' }} />
      <Img src={staticFile('dao-cu/sung-hoa-mai-silhouette.svg')} style={{
        position: 'absolute', left: x - 21, top: 683 - 12 * recoil, width: 455, height: 152,
      }} />
      <CharacterRig slug="linh-nha-thanh" x={x} yStand={949} scale={1.12} preserveScale
        action="idle" expression="angry" handPose="grip" showMotionFx={false} showFaceFx={false}
        handGesture={{ x: 17, y: -39 - recoil * 10, rotation: -45 }} />
      {age >= 0 && (
        <svg width={1920} height={1080} style={svgStyle}>
          <g transform={`translate(${x + 409} ${724 - recoil * 12})`}>
            <path d="M-10 0 L24 -14 L19 -4 L56 -1 L28 7 L35 16 Z" fill="#ffdc99"
              opacity={ramp(age, [0, 1, 4], [0.85, 1, 0])} />
            {[0, 1, 2, 3].map((index) => (
              <ellipse key={index} cx={12 + smoke * (3.6 + index * 0.95)} cy={-smoke * (0.6 + index * 0.34)}
                rx={6 + smoke * (0.8 + index * 0.15)} ry={5 + smoke * 0.64}
                fill="#e0d5bd" opacity={ramp(age, [1, 5, 24], [0, 0.4, 0])} />
            ))}
          </g>
        </svg>
      )}
    </ParallaxStage>
  );
};
