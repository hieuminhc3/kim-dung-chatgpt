import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ActionState, ExpressionState, HandPose } from '../config/characterAnimations';
import type { SceneId } from '../config/timings';
import { CharacterRig } from './CharacterRig';
import { sampleHostBody, sampleHostHand, sampleHostMouth, type HostGesture } from './hostPerformance';
import { ParallaxStage } from './ParallaxStage';

export const HOST_DESK_Y = 753;
export const HOST_STAND_Y = 852;
export const HOST_SCALE = 1.08;
export const WALL_SLOT_BOUNDS = {
  left: 680,
  top: 248,
  width: 560,
  height: 505,
} as const;

export type HostRoomSlug =
  | 'phong-nguoi-dan-ban-may-tinh'
  | 'phong-nguoi-dan-ke-sach-go'
  | (string & {});

export interface HostStudioProps {
  /** Room folder in public/boi-canh/ */
  roomSlug?: HostRoomSlug;
  /** Host X position (430 when sharing wallSlot; 960 when centered) */
  hostX?: number;
  /** Host Y stand coordinate (default 852 behind Y_desk = 753) */
  hostYStand?: number;
  /** Host scale (default 1.08) */
  hostScale?: number;
  /** Flip Host horizontally */
  hostFlipX?: boolean;
  /** Host expression */
  expression?: ExpressionState;
  /** Voiceover scene used for speech timing and staged gestures. */
  sceneId?: SceneId;
  gestures?: readonly HostGesture[];
  /** Host action */
  action?: ActionState;
  /** Optional hand pose override */
  handPose?: HandPose;
  /** Optional prop in hand */
  propType?: string;
  showProp?: boolean;
  /** Lip-sync toggle (auto-driven by AudioController speechIntervals) */
  talking?: boolean;
  showMotionFx?: boolean;
  stateStartFrame?: number;
  stateDurationFrames?: number;
  /** Graphic content rendered on the clean back wall (X = 680..1240, Y = 248..753 px) */
  wallSlot?: React.ReactNode;
  /** Optional desk lamp state (turns on smoothly at lampOnFrame if provided) */
  lampOn?: boolean;
  lampOnFrame?: number;
  /** Subtle cup-steam / lamp breathing animation */
  steamAnimate?: boolean;
  /** Camera controls forwarded to ParallaxStage */
  zoom?: number;
  panX?: number;
  panY?: number;
  shakeX?: number;
  shakeY?: number;
  transformOrigin?: string;
  /** Optional additional stage elements alongside Host */
  extraStageChildren?: React.ReactNode;
  ambientOverlay?: React.ReactNode;
}

export const HostStudio: React.FC<HostStudioProps> = ({
  roomSlug = 'phong-nguoi-dan-ban-may-tinh',
  hostX = 430,
  hostYStand = HOST_STAND_Y,
  hostScale = HOST_SCALE,
  hostFlipX = false,
  expression = 'neutral',
  sceneId,
  gestures = [],
  action = 'talk',
  handPose,
  propType,
  showProp,
  talking,
  showMotionFx = true,
  stateStartFrame = 0,
  stateDurationFrames = 60,
  wallSlot,
  lampOn = true,
  lampOnFrame,
  steamAnimate = true,
  zoom = 1,
  panX = 0,
  panY = 0,
  shakeX = 0,
  shakeY = 0,
  transformOrigin,
  extraStageChildren,
  ambientOverlay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hand = sceneId ? sampleHostHand(frame, fps, gestures) : undefined;

  let lampMultiplier = lampOn ? 1 : 0.14;
  if (typeof lampOnFrame === 'number') {
    lampMultiplier = interpolate(
      frame,
      [lampOnFrame - 2, lampOnFrame + 4],
      [0.14, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
  }

  const steamBreath = steamAnimate ? 0.88 + 0.12 * Math.sin(frame * 0.08) : 1;
  const fxDriftY = steamAnimate ? -((frame * 0.25) % 8) : 0;

  return (
    <ParallaxStage
      layerMode="multilayer"
      slug={roomSlug}
      zoom={zoom}
      panX={panX}
      panY={panY}
      shakeX={shakeX}
      shakeY={shakeY}
      transformOrigin={transformOrigin}
      fxLayerOpacity={0.92 * lampMultiplier * steamBreath}
      fxDriftY={fxDriftY}
      ambientOverlay={ambientOverlay}
      wallSlot={
        wallSlot ? (
          <div
            style={{
              position: 'absolute',
              left: WALL_SLOT_BOUNDS.left,
              top: WALL_SLOT_BOUNDS.top,
              width: WALL_SLOT_BOUNDS.width,
              height: WALL_SLOT_BOUNDS.height,
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            {wallSlot}
          </div>
        ) : null
      }
    >
      <CharacterRig
        slug="nguoi-dan-it"
        archetype="modern_host"
        x={hostX}
        yStand={hostYStand - 14}
        scale={hostScale * 0.88}
        preserveScale
        flipX={hostFlipX}
        expression={expression}
        action={sceneId ? 'idle' : action}
        handPose={sceneId ? hand?.pose ?? 'none' : handPose}
        handGesture={hand?.motion}
        bodyMotion={sceneId ? (sampleFrame) => sampleHostBody(sceneId, sampleFrame, fps, gestures) : undefined}
        mouthMotion={sceneId ? sampleHostMouth(sceneId, talking === false ? -1 : frame, fps) : undefined}
        motionSeed={sceneId}
        propType={propType}
        showProp={showProp}
        talking={talking}
        showMotionFx={showMotionFx}
        stateStartFrame={stateStartFrame}
        stateDurationFrames={stateDurationFrames}
      />
      {extraStageChildren}
    </ParallaxStage>
  );
};
