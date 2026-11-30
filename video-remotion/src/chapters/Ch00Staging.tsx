import React from 'react';
import { AbsoluteFill, Easing, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { actionPose, GroundSweep, handPoint, ramp, weaponPoint, WeaponTrail, type MotionKey } from '../components/ActionChoreography';
import { CharacterRig } from '../components/CharacterRig';
import { ParallaxStage } from '../components/ParallaxStage';
import { WeaponClashFX } from '../components/WeaponClashFX';
import { ImpactBloom, strikeZoom } from '../components/CombatFX';
import { ARCHETYPE_PIVOTS } from '../config/characterAnimations';
import { GhostTrailLayer } from './shared';

type Gesture = NonNullable<React.ComponentProps<typeof CharacterRig>['handGesture']>;
type Point = { x: number; y: number };
const svgStyle = { position: 'absolute', inset: 0, pointerEvents: 'none' } as const;

export { ramp } from '../components/ActionChoreography';

const ease = Easing.inOut(Easing.cubic);
const settle = Easing.out(Easing.cubic);
const guards = [
  { x: 1090, y: 934, scale: 0.84, lag: 4, angle: -11, retreat: 80, drift: -66 },
  { x: 1350, y: 960, scale: 0.98, lag: 11, angle: -33, retreat: 56, drift: -26 },
  { x: 1580, y: 911, scale: 0.77, lag: 20, angle: 9, retreat: 80, drift: 44 },
];
export const guardDropLags = guards.map((g) => g.lag + 19);
export const palaceRearDropLags = [49, 63] as const;
export const palaceTeaserEnd = 34;

const palaceSwing: readonly MotionKey[] = [
  [-44, 0, 0, 0, 0, -14],
  [-13, -42, 18, -34, -21, -61],
  [-6, -38, 15, -29, -26, -82],
  [0, 87, -30, 29, -17, 57],
  [3, 87, -30, 29, -17, 57],
  [10, 135, -10, 48, 6, 82],
  [19, 108, 12, 23, 12, 67],
  [38, 98, 0, 10, -5, 32],
  [95, 87, 0, 6, -7, -12],
  [146, 59, 0, 0, -3, -21],
];

const palaceBambooPose = (frame: number, strike: number) => {
  const motion = actionPose(frame - strike, palaceSwing);
  const advance = ramp(frame, [0, 65, 132, 283, 335], [-59, -59, -24, -24, 0], ease);
  const approach = ramp(frame, [318, 358, 393, 430], [0, -15, 28, 0], ease);
  const ready = ramp(frame, [44, 79, 132], [0, -20, 0], ease);
  return {
    x: 559 + advance + approach + motion.step,
    yStand: 949 + motion.rise + ramp(frame, [318, 351, 382, 419], [0, 9, -14, 0], ease),
    scale: 1.08,
    archetype: 'female' as const,
    hand: { ...motion.hand, rotation: motion.hand.rotation + ready },
  };
};

const guardGrip = (age: number, index: number, contact: Point): Gesture => {
  const g = guards[index];
  const hand = {
    x: 8 + index * 7 + ramp(age, [-22, -6, -1], [0, 11, 4], ease),
    y: -7 - index * 9 - ramp(age, [-22, -6, -1], [0, 19, 8], ease),
    rotation: g.angle + ramp(age, [-22, -6, -1], [0, -12, 14], ease),
  };
  if (index !== 0) return hand;
  const catchAngle = 2;
  const unshiftedBlade = weaponPoint({ x: g.x, yStand: g.y, scale: g.scale,
    archetype: 'male', flipX: true, hand: { x: 0, y: 0, rotation: catchAngle } }, 100);
  const catchProgress = ramp(age, [-15, -g.lag], [0, 1], ease);
  return {
    x: hand.x + ((unshiftedBlade.x - contact.x) / g.scale - hand.x) * catchProgress,
    y: hand.y + ((contact.y - unshiftedBlade.y) / g.scale - hand.y) * catchProgress,
    rotation: hand.rotation + (catchAngle - hand.rotation) * catchProgress,
  };
};

const Dust: React.FC<{ age: number; x: number; y: number; color: string }> = ({ age, x, y, color }) => {
  if (age < 0 || age > 17) return null;
  const p = age / 17;
  return (
    <g transform={`translate(${x} ${y})`} opacity={0.6 * (1 - p)}>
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
      zoom={ramp(frame, [0, palaceTeaserEnd - 1], [1.54, 1.75], settle)} transformOrigin="710px 630px"
      particleType="bamboo_leaves" particleCount={10} particleIntensity={0.24}
      ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 36% 57%, transparent 35%, #23332076)' }} />}>
      <Img src={staticFile('nhan-vat/linh-nuoc-ngo/expressions/presets/01_binh_thuong.png')} style={{
        position: 'absolute', width: 440, height: 550, left: 1190, top: 428,
        transform: 'scaleX(-1)', filter: 'brightness(0.68) saturate(0.64) blur(1.5px)',
      }} />
      <CharacterRig slug="a-thanh" archetype="female" x={640} yStand={938} scale={1.08}
        expression="neutral" action="idle" handPose="grip" propType="bamboo_staff" showProp showMotionFx={false}
        handGesture={{
          x: ramp(frame, [2, 24], [19, 10], ease),
          y: ramp(frame, [2, 24], [-11, 13], ease),
          rotation: ramp(frame, [2, 24], [-24, -8], ease),
        }}
        bodyMotion={(at) => ({ lift: 0, lean: ramp(at, [4, 25], [0, 3.5], ease),
          stretch: ramp(at, [4, 25], [0, -0.035], ease), nod: ramp(at, [7, 22], [0, 4], ease) })} />
    </ParallaxStage>
  );
};

export const PalaceBambooDetail: React.FC<{ age: number; duration: number }> = ({ age, duration }) => {
  const [hx, hy] = ARCHETYPE_PIVOTS.female.handFront;
  const dir = 'nhan-vat/a-thanh/hands';
  return (
    <ParallaxStage layerMode="plate" slug="cung-ngo-ch00" zoom={1.3} transformOrigin="900px 700px"
      showFxLayer={false} plateFilter="brightness(0.72) saturate(0.72) blur(2px)">
      <div style={{ position: 'absolute', left: 654 - hx + ramp(age, [0, duration], [-25, 43], settle),
        top: 1010 - hy, width: 512, height: 640, transformOrigin: `${hx}px ${hy}px`, transform: 'rotate(22deg) scale(4)' }}>
        <Img src={staticFile(`${dir}/prop_bamboo_staff.png`)} style={{ position: 'absolute', inset: 0 }} />
        <Img src={staticFile(`${dir}/hand_front_grip.png`)} style={{ position: 'absolute', inset: 0 }} />
      </div>
    </ParallaxStage>
  );
};

export const PalaceAction: React.FC<{ strike: number; advance?: number }> = ({ strike, advance = 379 }) => {
  const frame = useCurrentFrame();
  const f = frame - strike;
  const { fps } = useVideoConfig();
  const bamboo = palaceBambooPose(frame, strike);
  const contact = weaponPoint(palaceBambooPose(strike, strike), 130);
  const shake = ramp(f, [-1, 1, 4, 15], [0, 6, 3, 0]);
  const landing = ramp(f, [16, 19, 25], [0, 2.4, 0]);
  const shakeX = Math.sin(f * 2.4 + 1.8) * (shake + landing);
  const shakeY = Math.cos(f * 2.8) * (shake + landing) * 0.5;
  const aThanhBodyMotion = (rigFrame: number) => {
    const age = rigFrame - strike;
    const recovery = spring({ frame: Math.max(0, age - 19), fps, config: { damping: 17, stiffness: 150 } });
    return {
      lift: ramp(age, [-13, 0, 3, 19], [0, 6, 6, -4], ease) + 4 * recovery,
      lean: ramp(age, [-44, -10, 0, 3, 19], [0, -7, 8, 8, 5], ease) * (1 - recovery),
      stretch: ramp(age, [-44, -10, 0, 3, 19], [0, -0.075, 0.055, 0.055, -0.035], ease) * (1 - recovery),
      nod: ramp(age, [-28, -10, 0, 3, 21], [0, -5, 2, 2, 0], ease),
    };
  };

  const camera = f >= 28 ? { zoom: ramp(f, [28, 100, 212], [1.09, 1.14, 1.06], ease), origin: '1200px 700px' }
    : f >= -19 ? { zoom: ramp(f, [-19, -6, 0, 3, 27], [1.17, 1.21, 1.33, 1.33, 1.20], ease), origin: '890px 638px' }
    : frame >= 306 ? { zoom: ramp(frame, [306, strike - 20], [1.28, 1.48]), origin: '606px 660px' }
    : frame >= 209 ? { zoom: ramp(frame, [209, 305], [1.25, 1.31]), origin: '1380px 686px' }
    : frame >= 89 ? { zoom: ramp(frame, [89, 208], [1.58, 1.51], settle), origin: '470px 639px' }
    : { zoom: ramp(frame, [0, 88], [1.02, 1.08]), origin: '950px 665px' };

  return (
    <ParallaxStage layerMode="plate" slug="cung-ngo-ch00" showFxLayer={false}
      zoom={camera.zoom + strikeZoom(f, 0.073)} transformOrigin={camera.origin} shakeX={shakeX} shakeY={shakeY}
      particleType="bamboo_leaves" particleCount={19}
      particleIntensity={0.24 + ramp(f, [0, 9, 37], [0, 0.32, 0])}
      ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 46% 59%, transparent 44%, #25322465)' }} />}>
      <svg width={1920} height={1080} style={svgStyle}>
        {[[860, 603], [910, 640], [1025, 658], [1060, 606]].map(([x, y], index) => (
          <ellipse key={x} cx={x} cy={y} rx={26 + 9 * Math.sin(frame / 22 + index)} ry={2}
            fill="#fff2bf" opacity={0.12 + 0.1 * Math.sin(frame / 19 + index)} />
        ))}
      </svg>
      {[0, 1].flatMap((row) => Array.from({ length: 5 }, (_, index) => {
        const lag = palaceRearDropLags[1 - row] - 17 + index * 3;
        const recoil = ramp(f - lag, [0, 8, 29], [0, 1, 0.76], settle);
        const step = recoil * (46 + 19 * row);
        const scale = row ? 0.44 : 0.34;
        const left = 868 + 116 * index + 46 * row;
        const floor = row ? 814 : 744;
        const drop = f - lag + 3;
        const fall = ramp(drop, [0, 17], [0, 1]);
        return (
          <React.Fragment key={`${row}-${index}`}>
            <Img src={staticFile('nhan-vat/linh-nuoc-ngo/expressions/presets/01_binh_thuong.png')}
              style={{
                position: 'absolute', width: 512 * scale, height: 640 * scale,
                left: left + step, top: floor - 564 * scale + 9 * recoil,
                transformOrigin: '50% 88%', transform: `scaleX(-1) rotate(${-recoil * (9 + row * 7)}deg)`,
                filter: 'brightness(0.79) saturate(0.72)', opacity: 0.88 - 0.18 * recoil,
              }} />
            {drop >= 0 && (index === 1 || index === 3) && (
              <svg width={1920} height={1080} style={svgStyle}>
                <path d="M-2 8L3-29 7-39 8-21 3 9Z" fill="#b4a286" stroke="#3e1d10" strokeWidth={2}
                  transform={`translate(${left + 60 - 53 * fall} ${floor - 61 + 58 * fall ** 2}) rotate(${-28 - 65 * fall})`}
                  opacity={ramp(drop, [0, 4, 35], [0, 0.66, 0.4])} />
              </svg>
            )}
          </React.Fragment>
        );
      }))}
      <svg width={1920} height={1080} style={svgStyle}>
        <WeaponTrail frame={f} start={-7} end={10} reach={207} width={38} color="#a7c979" core="#f1edc0"
          sample={(age, reach) => weaponPoint(palaceBambooPose(strike + age, strike), reach)} />
      </svg>
      <WeaponClashFX frame={f} clashStartFrame={0} x={contact.x} y={contact.y}
        leftTrailColor="#a7c979" rightTrailColor="#ecd0a0" seedPrefix="cung-ngo-truc" />
      <GhostTrailLayer
        active={frame >= advance && frame <= strike}
        lags={[4, 8]}
        renderGhost={(lag) => {
          const ghostFrame = frame - lag;
          const ghostPose = palaceBambooPose(ghostFrame, strike);
          const ghostF = ghostFrame - strike;
          return (
            <CharacterRig slug="a-thanh" archetype={ghostPose.archetype} x={ghostPose.x} yStand={ghostPose.yStand} scale={ghostPose.scale}
              expression={ghostF < -34 || ghostF >= 112 ? 'neutral' : 'angry'} action="idle" handPose="grip"
              bodyMotion={(rigFrame) => aThanhBodyMotion(rigFrame - lag)}
              propType="bamboo_staff" showProp handGesture={ghostPose.hand} showMotionFx={false} />
          );
        }}
      />
      <CharacterRig slug="a-thanh" archetype={bamboo.archetype} x={bamboo.x} yStand={bamboo.yStand} scale={bamboo.scale}
        expression={f < -34 || f >= 112 ? 'neutral' : 'angry'} action="idle" handPose="grip"
        bodyMotion={aThanhBodyMotion}
        propType="bamboo_staff" showProp handGesture={bamboo.hand} showMotionFx={false} />
      {guards.map((g, index) => {
        const age = f - g.lag;
        const crouchAt = (time: number) => ramp(time, [-22, -12, index === 0 ? -g.lag : 0], [0, 6 + index * 3, 0], ease);
        const crouch = crouchAt(age);
        const x = g.x + ramp(age, [0, 5, 17, 34], [0, g.retreat * 0.32, g.retreat, g.retreat * 0.87], settle);
        const y = g.y + crouch + ramp(age, [0, 8, 16, 23], [0, -28 - index * 10, 8, 0], ease);
        const preGrip = guardGrip(age, index, contact);
        const release = guardGrip(-1, index, contact);
        const releaseHand: Gesture = {
          x: release.x + ramp(age, [0, 6, 28], [0, 30, -10], ease),
          y: release.y + ramp(age, [0, 6, 28], [0, -42, 13], ease),
          rotation: release.rotation + ramp(age, [0, 8, 28], [0, 38, -8], ease),
        };
        const [hx, hy] = ARCHETYPE_PIVOTS.male.handFront;
        const grip = handPoint({ x: g.x, yStand: g.y + crouchAt(-1), scale: g.scale,
          archetype: 'male', flipX: true, hand: release });
        const air = ramp(age, [0, 19], [0, 1]);
        const bounce = age >= 19 && age <= 28 ? Math.sin((age - 19) / 9 * Math.PI) * 14 : 0;
        const dropX = grip.x + ramp(age, [0, 19, 32], [0, g.drift, g.drift * 1.17], settle);
        const dropY = grip.y + (g.y + 12 - grip.y) * air ** 2 - Math.sin(air * Math.PI) * (31 + index * 5) - bounce;
        const dropAngle = ramp(age, [0, 7, 19, 32], [release.rotation, -26, -114, -116]);
        return (
          <React.Fragment key={g.x}>
            <CharacterRig slug="linh-nuoc-ngo" x={x} yStand={y} scale={g.scale} flipX motionSeed={`wu-guard-${index}`}
              expression={age >= (index === 0 ? -10 : -5) ? 'fearful' : index === 1 ? 'angry' : 'neutral'}
              action={age >= 1 && age < 24 && index !== 2 ? 'hit_recoil' : age >= 26 && index === 2 ? 'shiver' : 'idle'}
              stateStartFrame={age >= 26 && index === 2 ? strike + g.lag + 26
                : age >= 1 && age < 24 && index !== 2 ? strike + g.lag + 1 : 0}
              handPose={age < 0 ? 'grip' : 'palm'} handGesture={age < 0 ? preGrip : releaseHand}
              propType="saber_dao" showProp={age < 0} showMotionFx={false} />
            {age >= 0 && (
              <Img src={staticFile('nhan-vat/linh-nuoc-ngo/hands/prop_saber_dao.png')}
                style={{
                  position: 'absolute', width: 512, height: 640, left: dropX - hx, top: dropY - hy,
                  transformOrigin: `${hx}px ${hy}px`,
                  transform: `scaleX(${-g.scale}) scaleY(${g.scale}) rotate(${dropAngle}deg)`,
                }} />
            )}
            <svg width={1920} height={1080} style={svgStyle}>
              <Dust age={age - 19} x={dropX} y={g.y + 8} color="#e6c892" />
            </svg>
          </React.Fragment>
        );
      })}
      <svg width={1920} height={1080} style={svgStyle}>
        <GroundSweep age={f - 17} x={bamboo.x - 95} y={947} color="#d9bb8a" />
      </svg>
    </ParallaxStage>
  );
};

const beats = [
  { offset: 30, point: { x: 968, y: 702 }, angles: [31, 12], reach: [157, 146], hold: 2, end: 33 },
  { offset: 151, point: { x: 891, y: 766 }, angles: [46, 43], reach: [111, 135], hold: 1, end: 24 },
  { offset: 309, point: { x: 1059, y: 664 }, angles: [8, 35], reach: [190, 161], hold: 8, end: 45 },
];
export const duelOffsets = beats.map((beat) => beat.offset);
const swordScale = 1.04;
const duelArchetypes = ['male', 'angular_mature'] as const;
const duelSlugs = ['ho-phi', 'mieu-nhan-phuong'] as const;
const duelProps = ['saber_dao', 'slender_jade_sword'] as const;

function contactPose(index: number, point: Point, angle: number, reach: number) {
  // Each painted blade rises at 28 degrees from its hand pivot on the rig artboard.
  const radians = (angle + 28) * Math.PI / 180;
  const facing = index === 0 ? 1 : -1;
  const { handFront, groundShadow } = ARCHETYPE_PIVOTS[duelArchetypes[index]];
  const y = index === 0 ? 942 : 925;
  const handX = index === 0 ? 12 : 2;
  return {
    x: point.x - facing * swordScale * (handFront[0] - groundShadow[0] + handX + Math.sin(radians) * reach),
    y,
    hand: {
      x: handX,
      y: (point.y - y) / swordScale - (handFront[1] - groundShadow[1]) + Math.cos(radians) * reach,
      rotation: angle,
    },
  };
}

export const SnowDuel: React.FC<{ frame: number; peak: number; insert?: boolean }> = ({ frame, peak, insert }) => {
  const f = frame - peak;
  const active = beats.find((beat) => f >= beat.offset - 27 && f < beat.offset + beat.end);
  const age = active ? f - active.offset : 0;
  const glide = ramp(f, [-125, -45, 0, 65, 111, 210, 269, 396, 500],
    [-18, 0, 25, -3, 31, -44, 14, 28, 0], ease);
  const zoom = insert ? ramp(frame, [0, 23], [2.05, 2.19]) :
    f >= 260 && f < 365 ? ramp(f, [260, 309, 364], [1.34, 1.43, 1.29], ease)
      : f >= 109 && f < 206 ? ramp(f, [109, 151, 205], [1.32, 1.26, 1.22], ease)
      : f < -83 ? 1.18 : ramp(f, [-83, 30, 75, 240], [1.02, 1.085, 1.16, 1.08], ease);
  const origin = insert ? '434px 746px' :
    f >= 260 && f < 365 ? '1070px 726px' : f >= 109 && f < 206 ? '841px 754px' : '960px 674px';
  const shake = active && !insert ? ramp(age, [0, 1, 8], [0, active.hold === 1 ? 3 : 7, 0]) : 0;

  return (
    <ParallaxStage layerMode="plate" slug="tuyet-son-ch00" overscan showFxLayer={false}
      zoom={zoom + (active && !insert ? strikeZoom(age, active.hold === 1 ? 0.04 : 0.075) : 0)}
      transformOrigin={origin} shakeX={Math.sin(f * 3.2) * shake} shakeY={Math.cos(f * 3.2) * shake * 0.5}
      particleType="snow" particleCount={insert ? 30 : 65} particleIntensity={0.66}>
      {duelSlugs.map((slug, index) => {
        const left = index === 0;
        const idleX = (left ? 587 + glide : 1331 + glide * 0.55) + (insert && left ? 50 : 0);
        const idleY = left ? 942 : 925;
        const chamber = left ? (active?.hold === 1 ? 34 : -35) : (active?.hold === 8 ? 22 : -24);
        const aim = active && contactPose(index, active.point, active.angles[index], active.reach[index]);
        const approach = active ? ramp(age, [-27, -10, 0, active.hold, active.end], [0, -0.2, 1, 1, 0], ease) : 0;
        const kick = active ? ramp(age, [active.hold, active.hold + 8, active.end], [0, 1, 0], settle) : 0;
        const idleAngle = insert && left ? ramp(frame, [0, 10, 23], [-44, -20, 8], ease)
          : (left ? -19 : 12) + Math.sin(f * (left ? 0.034 : 0.023)) * 5;
        const x = aim ? idleX + (aim.x - idleX) * approach + (left ? -1 : 1) * kick * 52 : idleX;
        return (
          <CharacterRig key={slug} slug={slug} archetype={duelArchetypes[index]} flipX={!left}
            x={x} yStand={idleY - 18 * kick} scale={swordScale} action="idle"
            expression={left ? 'angry' : kick > 0.55 ? 'angry' : 'neutral'} handPose="grip"
            propType={duelProps[index]} showProp showMotionFx={false}
            handGesture={{
              x: aim ? aim.hand.x * approach : 0,
              y: aim ? aim.hand.y * approach + kick * 12 : insert ? -21 : 0,
              rotation: aim ? idleAngle + (aim.hand.rotation - idleAngle) * approach
                + chamber * ramp(age, [-27, -10, 0], [0, 1, 0], ease) + 23 * kick : idleAngle,
            }} />
        );
      })}
      {active && !insert && (
        <>
          {active.hold === 1 ? (
            <svg width={1920} height={1080} style={svgStyle}>
              <g transform={`translate(${active.point.x} ${active.point.y})`}
                opacity={ramp(age, [-1, 0, 3, 12], [0, 1, 0.9, 0])}>
                <path d="M-85 27 Q-38 8 0 0 Q28 -17 55 -42" stroke="#eef8f4" strokeWidth={4} fill="none" />
                {[0, 1, 2, 3].map((index) => (
                  <path key={index} stroke="#ffce7b" strokeWidth={3} strokeLinecap="round"
                    d={`M${age * 4 + index * 8} ${-age * 2 - index * 6} l${9 + index * 8} ${-8 - index * 3}`} />
                ))}
              </g>
              <ImpactBloom x={active.point.x} y={active.point.y} age={age} color="#BDDCE6" radius={70} strength={0.73} />
            </svg>
          ) : <WeaponClashFX frame={f} clashStartFrame={active.offset} x={active.point.x} y={active.point.y}
            seedPrefix={`ch00-${active.offset}`} />}
          <svg width={1920} height={1080} style={svgStyle}>
            <Dust age={age - active.hold - 5} x={active.point.x - 246} y={940} color="#f2faff" />
            <Dust age={age - active.hold - 7} x={active.point.x + 238} y={923} color="#f2faff" />
          </svg>
        </>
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
    <ParallaxStage layerMode="plate" slug="noi-dien-hoang-cung-nha-thanh" zoom={1.44}
      transformOrigin="880px 710px" showFxLayer={false}>
      <AbsoluteFill style={{ background: 'linear-gradient(105deg, #2a18171f, #160f2255)' }} />
      <Img src={staticFile('dao-cu/sung-hoa-mai-silhouette.svg')} style={{
        position: 'absolute', left: x - 21, top: 683 - 12 * recoil, width: 455, height: 152,
      }} />
      <CharacterRig slug="linh-nha-thanh" x={x} yStand={949} scale={1.12}
        action="idle" expression="angry" handPose="grip" showMotionFx={false}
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
