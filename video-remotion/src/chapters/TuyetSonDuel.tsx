import React from 'react';
import {
  ActionLayer, actionEase, actionPose, GroundSweep, ramp, settle, weaponPoint, WeaponTrail, type Point,
} from '../components/ActionChoreography';
import { CharacterRig } from '../components/CharacterRig';
import { WeaponClashFX } from '../components/WeaponClashFX';
import { GhostTrailLayer } from './shared';

export type DuelBeat = {
  at: number;
  point: Point;
  angles: [number, number];
  reach: [number, number];
  load: number;
  hold: number;
  recover: number;
};

const scale = 1.06;
const archetypes = ['male', 'angular_mature'] as const;
const props = ['saber_dao', 'slender_jade_sword'] as const;

export const TuyetSonDuel: React.FC<{
  frame: number; beats: DuelBeat[]; firstSlug: 'ho-phi' | 'ho-nhat-dao';
  woundAt?: number; choiceAt?: number; raiseAt?: number;
}> = ({ frame, beats, firstSlug, woundAt = Infinity, choiceAt = Infinity, raiseAt = Infinity }) => {
  const active = beats.find((beat) => frame >= beat.at - beat.load && frame <= beat.at + beat.recover + 10);
  const age = active ? frame - active.at : 0;
  const choice = Number.isFinite(raiseAt) && frame >= choiceAt;
  const woundAge = frame - woundAt;
  const poseAt = (at: number, index: 0 | 1, beat: DuelBeat | undefined = active) => {
    const left = index === 0;
    const archetype = archetypes[index];
    const flipX = !left;
    const yStand = left ? 943 : 927;
    const idleX = left ? 552 : 1376;
    const idle = { x: idleX, yStand, scale, archetype, flipX,
      hand: { x: left ? 12 : 4, y: 12, rotation: left ? 10 : 22 } };
    let pose = idle;
    if (beat) {
      const local = at - beat.at;
      const contactHand = { x: left ? 31 : 21, y: 0, rotation: beat.angles[index] };
      const offset = weaponPoint({ ...idle, x: 0, yStand: 0, hand: contactHand }, beat.reach[index]);
      const targetX = beat.point.x - offset.x;
      const targetY = (beat.point.y - idle.yStand - offset.y) / scale;
      const approach = ramp(local, [-beat.load, -7, 0, beat.hold, beat.recover], [0, -0.13, 1, 1, 0], actionEase);
      const rebound = ramp(local, [beat.hold, beat.hold + 6, beat.recover], [0, 1, 0], settle);
      const chamber = ramp(local, [-beat.load, -7, 0], [0, 1, 0], actionEase);
      pose = {
        ...idle,
        x: idleX + (targetX - idleX) * approach + (left ? -1 : 1) * 61 * rebound,
        yStand: yStand - 22 * rebound,
        hand: {
          x: idle.hand.x + (contactHand.x - idle.hand.x) * approach,
          y: idle.hand.y + (targetY - idle.hand.y) * approach + 11 * rebound,
          rotation: idle.hand.rotation + (contactHand.rotation - idle.hand.rotation) * approach
            + (left ? -57 : 38) * chamber + (left ? 23 : -24) * rebound,
        },
      };
    }
    if (at >= woundAt) {
      if (!left) {
        const concern = ramp(at - woundAt, [5, 14, 42], [0, 0.16, 1], actionEase);
        return { ...pose, x: pose.x - 76 * concern, hand: {
          x: pose.hand.x - 11 * concern, y: pose.hand.y + 8 * concern, rotation: pose.hand.rotation + 57 * concern,
        } };
      }
      const fall = actionPose(at - woundAt, [
        [0, 0, 0, 0, 0, 0], [6, -36, -14, -19, -29, -25],
        [18, -79, 18, -30, 27, 78], [40, -71, 28, -25, 37, 92],
      ]);
      return { ...pose, x: pose.x + fall.step, yStand: pose.yStand + fall.rise, hand: {
        x: pose.hand.x + fall.hand.x, y: pose.hand.y + fall.hand.y, rotation: pose.hand.rotation + fall.hand.rotation,
      } };
    }
    if (choice && !beat) {
      const choiceMotion = left ? actionPose(at - raiseAt, [
        [-260, 0, 0, 12, 12, 10],
        [-92, 96, 0, 28, 7, 48], [-29, 121, 7, 19, -9, 39],
        [-11, 115, 13, -27, -48, -49], [1, 132, -13, -22, -154, -39],
        [9, 147, -19, -9, -177, -26],
      ]) : actionPose(at - raiseAt, [
        [-260, 0, 0, 4, 12, 22], [-80, -88, 0, 12, 20, 47],
        [-15, -102, 12, 13, 4, 46], [9, -94, 10, 21, -13, 36],
      ]);
      return { ...idle, x: idleX + choiceMotion.step, yStand: yStand + choiceMotion.rise, hand: choiceMotion.hand };
    }
    return pose;
  };

  return (
    <>
      {active && <ActionLayer>
        {([0, 1] as const).map((index) => <WeaponTrail key={index} frame={frame} start={active.at - 7} end={active.at + 3}
          sample={(at, reach) => weaponPoint(poseAt(at, index, active), reach)}
          reach={214} width={index === 0 ? 54 : 30} color={index === 0 ? '#e3c593' : '#a6c4dd'} core="#fdf6e5" />)}
      </ActionLayer>}
      {choice && !active && <ActionLayer>
        <WeaponTrail frame={frame} start={raiseAt - 9} end={raiseAt + 9}
          sample={(at, reach) => weaponPoint(poseAt(at, 0, undefined), reach)} reach={214} width={43}
          color="#c7d2d0" core="#f5ecd9" decay={8} />
      </ActionLayer>}
      <GhostTrailLayer
        active={Boolean(active && frame >= active.at - 10 && frame <= active.at + active.hold + 12)}
        lags={[3, 6]}
        renderGhost={(lag) => {
          if (!active) return null;
          const ghostFrame = frame - lag;
          return ([0, 1] as const).map((index) => {
            const left = index === 0;
            const slug = left ? firstSlug : 'mieu-nhan-phuong';
            const ghostPose = poseAt(ghostFrame, index, active);
            return (
              <CharacterRig
                key={`${slug}-ghost-${lag}`}
                slug={slug}
                {...ghostPose}
                hasBeard={left && firstSlug === 'ho-nhat-dao'}
                expression="angry"
                action="idle"
                handPose="grip"
                handGesture={ghostPose.hand}
                propType={props[index]}
                showProp
                showMotionFx={false}
              />
            );
          });
        }}
      />
      {([0, 1] as const).map((index) => {
        const left = index === 0;
        const slug = left ? firstSlug : 'mieu-nhan-phuong';
        const pose = poseAt(frame, index);
        return <CharacterRig key={slug} slug={slug} {...pose} hasBeard={left && firstSlug === 'ho-nhat-dao'}
          expression={woundAge >= 4 ? (left ? 'sad' : woundAge < 29 ? 'surprised' : 'sad')
            : choice ? left ? 'sad' : 'surprised' : active && age < active.hold ? 'angry' : 'neutral'}
          action="idle" handPose="grip" handGesture={pose.hand} propType={props[index]} showProp showMotionFx={false} />;
      })}
      {active && (
        <>
          <ActionLayer>
            <GroundSweep age={age - active.hold - 3} x={active.point.x - 162} y={947} direction={-1} color="#eef6f7" />
            <GroundSweep age={age - active.hold - 6} x={active.point.x + 171} y={929} color="#dcecf3" />
            {active.hold >= 6 && age >= 0 && age <= active.hold + 2 && (
              <path d={`M${active.point.x - 36} ${active.point.y + 20} l30 -17 7 4 26 -20 9 -2`}
                stroke="#ffe0a0" strokeWidth={4} fill="none" strokeLinecap="round" opacity={age % 3 === 0 ? 0.95 : 0.48} />
            )}
          </ActionLayer>
          <WeaponClashFX frame={frame} clashStartFrame={active.at} x={active.point.x} y={active.point.y}
            seedPrefix={`${firstSlug}-${active.at}`} />
        </>
      )}
    </>
  );
};
