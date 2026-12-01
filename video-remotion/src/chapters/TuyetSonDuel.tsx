import React from 'react';
import {
  ActionLayer, actionEase, actionPose, GroundSweep, ramp, settle, weaponPoint, WeaponTrail, type Point,
} from '../components/ActionChoreography';
import { CharacterRig } from '../components/CharacterRig';
import { WeaponClashFX } from '../components/WeaponClashFX';
import { STAGE_CHARACTER_SCALE } from '../config/characterAnimations';
import { ContourQiAura, CrownTitleBadge, GhostTrailLayer } from './shared';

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
  crownBadgeStart?: number; crownBadgeEnd?: number;
}> = ({
  frame, beats, firstSlug, woundAt = Infinity, choiceAt = Infinity, raiseAt = Infinity,
  crownBadgeStart = 0, crownBadgeEnd = Infinity,
}) => {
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
      const clashY = Math.round(935 - (935 - beat.point.y) * STAGE_CHARACTER_SCALE);
      const targetX = beat.point.x - offset.x;
      const targetY = (clashY - idle.yStand - offset.y) / (scale * STAGE_CHARACTER_SCALE);
      const approach = ramp(local, [-beat.load, -7, 0, beat.hold, beat.recover], [0, -0.13, 1, 1, 0], actionEase);
      const rebound = ramp(local, [beat.hold, beat.hold + 6, beat.recover], [0, 1, 0], settle);
      const chamber = ramp(local, [-beat.load, -7, 0], [0, 1, 0], actionEase);
      pose = {
        ...idle,
        x: idleX + (targetX - idleX) * approach + (left ? -1 : 1) * 61 * rebound,
        yStand: yStand - 22 * rebound,
        hand: {
          x: idle.hand.x + (contactHand.x - idle.hand.x) * approach + (left ? 16 : 12) * chamber,
          y: idle.hand.y + (targetY - idle.hand.y) * approach - 14 * chamber + 11 * rebound,
          rotation: idle.hand.rotation + (contactHand.rotation - idle.hand.rotation) * approach
            + (left ? -32 : 38) * chamber + (left ? 23 : -24) * rebound,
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
        [-92, 96, 0, 28, 7, 48], [-29, 121, 7, 22, -16, 36],
        [-11, 115, 13, 18, -82, -26], [1, 132, -13, 16, -158, -18],
        [9, 147, -19, 22, -182, -12],
      ]) : actionPose(at - raiseAt, [
        [-260, 0, 0, 4, 12, 22], [-80, -88, 0, 12, 20, 47],
        [-15, -102, 12, 13, 4, 46], [9, -94, 10, 21, -13, 36],
      ]);
      return { ...idle, x: idleX + choiceMotion.step, yStand: yStand + choiceMotion.rise, hand: choiceMotion.hand };
    }
    return pose;
  };

  const leftTone = firstSlug === 'ho-nhat-dao' ? 'gold' : 'ember';
  const leftLabel = firstSlug === 'ho-nhat-dao' ? 'Hồ Nhất Đao' : 'Hồ Phỉ';
  const showBadges = frame >= crownBadgeStart && frame < crownBadgeEnd && !choice && woundAge < 0;

  return (
    <>
      {active && <ActionLayer>
        {([0, 1] as const).map((index) => <WeaponTrail key={index} frame={frame} start={active.at - 7} end={active.at + 3}
          sample={(at, reach) => weaponPoint(poseAt(at, index, active), reach)}
          reach={214} width={index === 0 ? 60 : 38} color={index === 0 ? '#F2BE5C' : '#7FD4EA'} core="#FFFDF4" decay={7} />)}
      </ActionLayer>}
      {choice && !active && <ActionLayer>
        <WeaponTrail frame={frame} start={raiseAt - 9} end={raiseAt + 9}
          sample={(at, reach) => weaponPoint(poseAt(at, 0, undefined), reach)} reach={214} width={48}
          color="#DCE8EC" core="#FFFDF4" decay={6} />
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
                showFaceFx={false}
              />
            );
          });
        }}
      />
      {([0, 1] as const).map((index) => {
        const left = index === 0;
        const slug = left ? firstSlug : 'mieu-nhan-phuong';
        const pose = poseAt(frame, index);
        return (
          <React.Fragment key={slug}>
            <ContourQiAura
              x={pose.x}
              yStand={pose.yStand}
              scale={pose.scale}
              tone={left ? leftTone : 'ice'}
              variant={left ? 'blizzard_saber' : 'golden_sword'}
              intensity={1.15}
              seed={`duel-${firstSlug}-${slug}`}
              active={Boolean(active) && woundAge < 16}
            >
              <CharacterRig
                slug={slug}
                {...pose}
                hasBeard={left && firstSlug === 'ho-nhat-dao'}
                expression={woundAge >= 4 ? (left ? 'sad' : woundAge < 29 ? 'surprised' : 'sad')
                  : choice ? left ? 'sad' : 'surprised' : active && age < active.hold ? 'angry' : 'neutral'}
                action="idle"
                handPose="grip"
                handGesture={pose.hand}
                propType={props[index]}
                showProp
                showMotionFx={false}
                showFaceFx={false}
              />
            </ContourQiAura>
            {showBadges && (
              <CrownTitleBadge
                text={left ? leftLabel : 'Miêu Nhân Phượng'}
                x={pose.x}
                y={pose.yStand - 555}
                startFrame={crownBadgeStart}
                endFrame={crownBadgeEnd}
                tone={left ? 'crimson' : 'navy'}
                scale={0.92}
              />
            )}
          </React.Fragment>
        );
      })}
      {active && (
        <>
          <ActionLayer>
            <GroundSweep age={age - active.hold - 3} x={active.point.x - 162} y={947} direction={-1} color="#eef6f7" />
            <GroundSweep age={age - active.hold - 6} x={active.point.x + 171} y={929} color="#dcecf3" />
            {age >= 0 && age <= active.hold + 4 && (() => {
              const clashY = Math.round(935 - (935 - active.point.y) * STAGE_CHARACTER_SCALE);
              return (
                <g opacity={age % 2 === 0 ? 0.96 : 0.62}>
                  <path d={`M${active.point.x - 42} ${clashY + 22} l34 -19 8 5 28 -22 10 -3`}
                    stroke="#3E1D10" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={`M${active.point.x - 42} ${clashY + 22} l34 -19 8 5 28 -22 10 -3`}
                    stroke="#FFE6A3" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              );
            })()}
          </ActionLayer>
          <WeaponClashFX
            frame={frame}
            clashStartFrame={active.at}
            x={active.point.x}
            y={Math.round(935 - (935 - active.point.y) * STAGE_CHARACTER_SCALE)}
            seedPrefix={`${firstSlug}-${active.at}`}
            leftTrailColor="#FFD26A"
            rightTrailColor="#7EE6F2"
          />
        </>
      )}
    </>
  );
};
