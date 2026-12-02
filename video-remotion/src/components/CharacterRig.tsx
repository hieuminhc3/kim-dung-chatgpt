import React from 'react';
import {
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ACTION_ANIM_SPECS,
  ARCHETYPE_PIVOTS,
  ARTBOARD_HEIGHT,
  ARTBOARD_WIDTH,
  STAGE_CHARACTER_SCALE,
  type ActionAnimSpec,
  type ActionState,
  type CharacterArchetype,
  EXPRESSION_ANIM_SPECS,
  type ExpressionState,
  FX_ANIM_SPECS,
  type HandPose,
} from '../config/characterAnimations';

export interface CharacterBodyMotion {
  lift: number;
  lean: number;
  stretch: number;
  nod: number;
}

export interface CharacterRigProps {
  /** Thư mục nhân vật trong public/nhan-vat/<slug> */
  slug: string;
  /** Nhóm tỉ lệ nhân vật để tự khớp tâm xoay (pivot) */
  archetype?: CharacterArchetype;
  /** Tọa độ X tâm đứng trên sân khấu 1920x1080 */
  x: number;
  /** Tọa độ Y đường chân đứng trên sân khấu (mặc định 950) */
  yStand?: number;
  /** Tỉ lệ phóng đại tổng thể (mặc định 1.0) */
  scale?: number;
  /** Lật ngang cho nhân vật đứng bên phải nhìn sang trái */
  flipX?: boolean;
  /** 1 trong 6 biểu cảm bắt buộc */
  expression?: ExpressionState;
  /** Trạng thái hành động / chuyển động */
  action?: ActionState;
  /** Ghi đè tư thế bàn tay lơ lửng (mặc định tự chọn theo action) */
  handPose?: HandPose;
  /** Offset và góc bàn tay so với pivot, dùng khi biên đạo cận đạo cụ. */
  handGesture?: { x: number; y: number; rotation: number; opacity?: number };
  /** Chuyển động bổ sung khi cảnh có biên đạo riêng. */
  bodyMotion?: (frame: number) => CharacterBodyMotion;
  /** Điều chỉnh khung miệng nhép thoại theo âm tiết đã căn thời gian. */
  mouthMotion?: { openness: number; width: number; origin: string };
  /** Lệch nhịp giữa các bản sao dùng chung một rig. */
  motionSeed?: string;
  /** Tên file đạo cụ trong hands/prop_<propType>.png (vd: 'heavy_iron_sword') */
  propType?: string;
  /** Có bật đạo cụ hay không (mặc định tự bật khi action === 'prop_swing') */
  showProp?: boolean;
  /** Có nhép thoại hay không (mặc định tự bật khi action === 'talk') */
  talking?: boolean;
  /** Có lớp râu base/08b_beard.png không */
  hasBeard?: boolean;
  /** Có bật hiệu ứng nét động (vệt kiếm, tia giật mình, bụi tiếp đất, hit-flash) không */
  showMotionFx?: boolean;
  /** Có bật lớp hiệu ứng mặt fx_face/*.png (vd dấu gân máu, giọt mồ hôi, bóng u ám) không (mặc định true) */
  showFaceFx?: boolean;
  /** Frame bắt đầu của trạng thái hiện tại để kích hoạt spring (mặc định 0) */
  stateStartFrame?: number;
  /** Thời lượng đoạn hiện tại (dùng cho action === 'exit') */
  stateDurationFrames?: number;
  /** Bỏ qua hệ số thu nhỏ STAGE_CHARACTER_SCALE toàn cục (vd cảnh cận đặc tả bàn dẫn hoặc súng kíp). */
  preserveScale?: boolean;
}

interface TorsoSample {
  rootX: number;
  rootY: number;
  rootOpacity: number;
  rootScale: number;
  torsoTranslateY: number;
  torsoScaleX: number;
  torsoScaleY: number;
  torsoRotateDeg: number;
  shadowScaleX: number;
  shadowOpacity: number;
  actionHeadX: number;
  actionHeadY: number;
  actionHeadRotate: number;
  actionHeadScaleX: number;
  actionHeadScaleY: number;
}

const layerStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: ARTBOARD_WIDTH,
  height: ARTBOARD_HEIGHT,
  pointerEvents: 'none',
};

const toOrigin = ([ox, oy]: [number, number]) => `${ox}px ${oy}px`;

/**
 * Sóng thở bất đối xứng: hít vào hơi nhanh hơn (42%), thở ra êm chậm hơn (58%)
 */
function asymmetricBreath(frame: number, period: number): number {
  const t = (((frame % period) + period) % period) / period;
  if (t < 0.42) {
    return Math.sin((t / 0.42) * (Math.PI / 2));
  }
  return Math.cos(((t - 0.42) / 0.58) * (Math.PI / 2));
}

function sampleActionMotion(params: {
  action: ActionState;
  actSpec: ActionAnimSpec;
  localFrame: number;
  globalFrame: number;
  fps: number;
  phaseSeed: number;
  phaseOffsetFrames: number;
  stateDurationFrames: number;
}): TorsoSample {
  const {
    action,
    actSpec,
    localFrame,
    globalFrame,
    fps,
    phaseSeed,
    phaseOffsetFrames,
    stateDurationFrames,
  } = params;

  const out: TorsoSample = {
    rootX: 0,
    rootY: 0,
    rootOpacity: 1,
    rootScale: 1,
    torsoTranslateY: 0,
    torsoScaleX: 1,
    torsoScaleY: 1,
    torsoRotateDeg: 0,
    shadowScaleX: 1,
    shadowOpacity: 1,
    actionHeadX: 0,
    actionHeadY: 0,
    actionHeadRotate: 0,
    actionHeadScaleX: 1,
    actionHeadScaleY: 1,
  };

  const breath = asymmetricBreath(globalFrame + phaseOffsetFrames, actSpec.cycleFrames) * 2 - 1;

  if (action === 'idle') {
    out.torsoScaleY = 1 + breath * actSpec.torsoSquashAmp;
    out.torsoScaleX = 1 - breath * (actSpec.torsoSquashAmp * 0.65);
    out.torsoTranslateY = -breath * actSpec.torsoBobPx;
    out.torsoRotateDeg = breath * actSpec.torsoTiltDeg;
    out.shadowScaleX = 1 - breath * 0.015;
  } else if (action === 'talk') {
    const sylIdx =
      Math.floor((globalFrame + Math.round(phaseSeed * 7)) / FX_ANIM_SPECS.talkSyllableFrames) %
      FX_ANIM_SPECS.talkSyllablePattern.length;
    const isStressed = FX_ANIM_SPECS.talkSyllablePattern[sylIdx] === 1;
    const subPhase =
      ((globalFrame + Math.round(phaseSeed * 7)) % FX_ANIM_SPECS.talkSyllableFrames) /
      FX_ANIM_SPECS.talkSyllableFrames;
    const pulse = isStressed ? Math.sin(subPhase * Math.PI) : 0.15;
    out.torsoTranslateY = -pulse * actSpec.torsoBobPx;
    out.torsoScaleY = 1 + pulse * actSpec.torsoSquashAmp;
    out.torsoScaleX = 1 - pulse * (actSpec.torsoSquashAmp * 0.6);
    out.torsoRotateDeg =
      Math.sin(((localFrame + phaseOffsetFrames) / (actSpec.cycleFrames * 2)) * Math.PI * 2) *
      actSpec.torsoTiltDeg;
    out.actionHeadRotate = isStressed ? pulse * 2.2 : 0;
    out.shadowScaleX = 1 - pulse * 0.03;
  } else if (action === 'walk') {
    // Đi bộ nhịp đôi tự nhiên: 14f mỗi bước (contact -> passing -> high -> contact)
    const walkPhase = (localFrame % actSpec.cycleFrames) / actSpec.cycleFrames;
    const stepRaw = Math.abs(Math.sin(walkPhase * Math.PI * 2));
    // Đường cong hơi giữ ở đỉnh bước cho cảm giác êm nhẹ, không nảy gắt
    const stepArc = Math.pow(stepRaw, 0.82);
    const waddle = Math.sin(walkPhase * Math.PI * 2);
    out.torsoTranslateY = -stepArc * actSpec.torsoBobPx;
    out.rootX = waddle * FX_ANIM_SPECS.walkWeightShiftPx;
    out.torsoRotateDeg = FX_ANIM_SPECS.walkStrideLeanDeg + waddle * actSpec.torsoTiltDeg;
    out.torsoScaleY = 1 + (stepArc - 0.45) * actSpec.torsoSquashAmp * 2;
    out.torsoScaleX = 1 - (stepArc - 0.45) * actSpec.torsoSquashAmp * 1.4;
    out.shadowScaleX = 1 - stepArc * 0.06;
    out.shadowOpacity = 1 - stepArc * 0.08;
  } else if (action === 'walk_hop') {
    // Nhún di chuyển có lấy đà nén (0..3f) -> bật nhanh & treo đỉnh (3..12f) -> tiếp đất ép (12..18f)
    const f = localFrame % actSpec.cycleFrames;
    if (f < 3) {
      const p = f / 3;
      const sq = Math.sin(p * Math.PI);
      out.torsoTranslateY = 3.5 * sq;
      out.torsoScaleX = 1 + actSpec.torsoSquashAmp * sq;
      out.torsoScaleY = 1 - actSpec.torsoSquashAmp * sq;
      out.torsoRotateDeg = 2.0;
      out.shadowScaleX = 1 + 0.06 * sq;
    } else if (f < 14) {
      const airT = (f - 3) / 11;
      // Hang-time nhẹ ở đỉnh nhảy nhờ pow(sin, 0.72)
      const hopArc = Math.pow(Math.sin(airT * Math.PI), 0.72);
      out.torsoTranslateY = -hopArc * actSpec.torsoBobPx;
      const stretch = Math.sin(airT * Math.PI);
      out.torsoScaleX = 1 - 0.06 * stretch;
      out.torsoScaleY = 1 + 0.075 * stretch;
      out.torsoRotateDeg = actSpec.torsoTiltDeg * (0.35 + 0.65 * hopArc);
      out.shadowScaleX = 1 - hopArc * 0.22;
      out.shadowOpacity = 1 - hopArc * 0.28;
    } else {
      const landT = (f - 14) / 4;
      const landSq = Math.sin(landT * Math.PI);
      out.torsoTranslateY = 3.0 * landSq;
      out.torsoScaleX = 1 + actSpec.torsoSquashAmp * 1.05 * landSq;
      out.torsoScaleY = 1 - actSpec.torsoSquashAmp * 1.05 * landSq;
      out.torsoRotateDeg = 2.5 * (1 - landT);
      out.shadowScaleX = 1 + 0.07 * landSq;
    }
  } else if (action === 'nod') {
    // Gật đầu có lấy đà (-2.5°) -> gật dứt khoát (+12°) -> dừng nhấn (3f) -> hồi & nghỉ
    const nodF = localFrame % actSpec.cycleFrames;
    out.actionHeadRotate = interpolate(
      nodF,
      [0, 5, 11, 14, 22, 30],
      [0, -2.5, FX_ANIM_SPECS.nodHeadDeg, FX_ANIM_SPECS.nodHeadDeg * 0.94, -1.0, 0],
      { easing: Easing.inOut(Easing.cubic) }
    );
    out.actionHeadY = interpolate(
      nodF,
      [0, 5, 11, 14, 22, 30],
      [0, -2.5, FX_ANIM_SPECS.nodHeadDropPx, FX_ANIM_SPECS.nodHeadDropPx * 0.92, -0.5, 0],
      { easing: Easing.inOut(Easing.cubic) }
    );
    const nodDepth = Math.max(0, out.actionHeadRotate / FX_ANIM_SPECS.nodHeadDeg);
    out.actionHeadScaleY = 1 - nodDepth * 0.032;
    out.actionHeadScaleX = 1 + nodDepth * 0.022;
    out.torsoRotateDeg = nodDepth * actSpec.torsoTiltDeg;
    out.torsoTranslateY = nodDepth * actSpec.torsoBobPx;
    out.torsoScaleY = 1 - nodDepth * actSpec.torsoSquashAmp;
  } else if (action === 'shake_head') {
    // Lắc đầu 2 nhịp (trái -> phải -> trái -> hồi) + nghỉ 8f cuối chu kỳ cho tự nhiên
    const shF = localFrame % actSpec.cycleFrames;
    const shift = interpolate(
      shF,
      [0, 5, 11, 17, 23, 32],
      [
        0,
        -FX_ANIM_SPECS.shakeHeadShiftPx,
        FX_ANIM_SPECS.shakeHeadShiftPx * 0.95,
        -FX_ANIM_SPECS.shakeHeadShiftPx * 0.72,
        0,
        0,
      ],
      { easing: Easing.inOut(Easing.sin) }
    );
    const norm = shift / FX_ANIM_SPECS.shakeHeadShiftPx;
    out.actionHeadX = shift;
    out.actionHeadRotate = -norm * FX_ANIM_SPECS.shakeHeadRollDeg;
    out.actionHeadScaleX = 1 - Math.abs(norm) * 0.055;
    out.torsoRotateDeg = -norm * actSpec.torsoTiltDeg;
    out.torsoTranslateY = Math.abs(norm) * actSpec.torsoBobPx;
  } else if (action === 'shiver') {
    // Run rẩy theo từng cơn co giật (modulated bursts: mạnh -> hít thở khẽ -> mạnh)
    const burstEnv =
      0.45 + 0.55 * Math.pow(Math.sin((localFrame / actSpec.cycleFrames) * Math.PI), 2);
    const tx =
      Math.sin(globalFrame * 3.1 + phaseSeed * 12) * FX_ANIM_SPECS.shiverTorsoAmpPx * burstEnv;
    const ty = Math.cos(globalFrame * 3.9 + phaseSeed * 8) * 1.3 * burstEnv;
    out.rootX = tx;
    out.torsoTranslateY = actSpec.torsoBobPx + ty;
    out.torsoScaleX = 1 - actSpec.torsoSquashAmp * (0.75 + 0.25 * burstEnv);
    out.torsoScaleY = 1 - actSpec.torsoSquashAmp * (0.85 + 0.2 * burstEnv);
    out.torsoRotateDeg = actSpec.torsoTiltDeg + Math.sin(globalFrame * 2.6) * 1.2 * burstEnv;
    out.shadowScaleX = 0.95;
    out.actionHeadX =
      Math.sin(globalFrame * 3.7 + phaseSeed * 10) * FX_ANIM_SPECS.shiverHeadAmpPx * burstEnv;
    out.actionHeadY = 4.2 + Math.cos(globalFrame * 4.3) * 1.1 * burstEnv;
  } else if (action === 'startle') {
    // Giật mình: 0..2f nén -> 2..8f bật -28px -> 8..10f treo đỉnh -> 10..36f tiếp đất spring
    const stF = localFrame % actSpec.cycleFrames;
    if (stF < 2) {
      const p = stF / 2;
      out.torsoTranslateY = 4.5 * p;
      out.torsoScaleX = 1 + 0.08 * p;
      out.torsoScaleY = 1 - 0.08 * p;
    } else if (stF < 8) {
      const up = interpolate(stF, [2, 8], [0, 1], { easing: Easing.out(Easing.cubic) });
      out.torsoTranslateY = -FX_ANIM_SPECS.startleJumpPx * up;
      out.rootX = -FX_ANIM_SPECS.startleStepBackPx * up;
      out.torsoRotateDeg = actSpec.torsoTiltDeg * up;
      out.torsoScaleX = 1 - actSpec.torsoSquashAmp * 0.95 * up;
      out.torsoScaleY = 1 + actSpec.torsoSquashAmp * 1.15 * up;
      out.shadowScaleX = 1 - 0.28 * up;
      out.shadowOpacity = 1 - 0.36 * up;
    } else if (stF < 10) {
      // Treo đỉnh 2 frame tăng kịch tính
      out.torsoTranslateY = -FX_ANIM_SPECS.startleJumpPx;
      out.rootX = -FX_ANIM_SPECS.startleStepBackPx;
      out.torsoRotateDeg = actSpec.torsoTiltDeg;
      out.torsoScaleX = 1 - actSpec.torsoSquashAmp * 0.7;
      out.torsoScaleY = 1 + actSpec.torsoSquashAmp * 0.85;
      out.shadowScaleX = 0.72;
      out.shadowOpacity = 0.64;
    } else {
      const landSpring = spring({
        frame: stF - 10,
        fps,
        config: actSpec.springConfig ?? { damping: 10, stiffness: 220, mass: 0.7 },
      });
      const remain = Math.max(0, 1 - landSpring);
      const landPulse = Math.sin(Math.min(1, landSpring) * Math.PI);
      out.torsoTranslateY = -FX_ANIM_SPECS.startleJumpPx * remain + 4 * landPulse;
      out.rootX = -FX_ANIM_SPECS.startleStepBackPx * remain;
      out.torsoRotateDeg = actSpec.torsoTiltDeg * remain;
      out.torsoScaleX = 1 + landPulse * 0.11;
      out.torsoScaleY = 1 - landPulse * 0.11;
      out.shadowScaleX = 1 - 0.28 * remain + 0.08 * landPulse;
      out.shadowOpacity = 1 - 0.36 * remain;
    }
  } else if (action === 'enter') {
    const prog = spring({
      frame: localFrame,
      fps,
      config: actSpec.springConfig ?? { damping: 16, stiffness: 140, mass: 0.9 },
    });
    out.rootY = interpolate(prog, [0, 1], [actSpec.torsoBobPx, 0]);
    out.rootScale = interpolate(prog, [0, 1], [0.85, 1]);
    out.rootOpacity = interpolate(localFrame, [0, 10], [0, 1], {
      extrapolateRight: 'clamp',
    });
    const landBounce = Math.sin(Math.min(1, prog) * Math.PI);
    out.torsoScaleX = 1 + landBounce * 0.06;
    out.torsoScaleY = 1 - landBounce * 0.06;
    out.shadowScaleX = interpolate(prog, [0, 1], [0.62, 1]);
  } else if (action === 'exit') {
    const exitStart = Math.max(0, stateDurationFrames - actSpec.cycleFrames);
    const exitF = Math.max(0, localFrame - exitStart);
    const anticY = interpolate(exitF, [0, 4, 8], [0, -9, 0], {
      extrapolateRight: 'clamp',
    });
    const dropY = interpolate(
      exitF,
      [4, actSpec.cycleFrames],
      [0, actSpec.torsoBobPx],
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.in(Easing.cubic),
      }
    );
    out.rootY = anticY + dropY;
    out.rootScale = interpolate(exitF, [4, actSpec.cycleFrames], [1, 0.84], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    out.rootOpacity = interpolate(exitF, [5, actSpec.cycleFrames], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    out.torsoRotateDeg = interpolate(
      exitF,
      [4, actSpec.cycleFrames],
      [0, actSpec.torsoTiltDeg],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    out.shadowScaleX = out.rootScale;
    out.shadowOpacity = out.rootOpacity;
  } else if (action === 'prop_swing') {
    // 3 pha võ hiệp: 0..10f tích lực thu thân -> 10..15f lao tới chém -> 15..36f hồi thế spring
    const swF = localFrame % actSpec.cycleFrames;
    const { windUpEndFrame, strikeEndFrame } = FX_ANIM_SPECS.propSwingTiming;
    if (swF <= windUpEndFrame) {
      const p = interpolate(swF, [0, windUpEndFrame], [0, 1], {
        easing: Easing.inOut(Easing.quad),
      });
      out.torsoRotateDeg = -5.0 * p;
      out.rootX = -8.0 * p;
      out.torsoTranslateY = 2.5 * p;
      out.torsoScaleX = 1 + 0.03 * p;
      out.torsoScaleY = 1 - 0.04 * p;
    } else if (swF <= strikeEndFrame) {
      const p = interpolate(swF, [windUpEndFrame, strikeEndFrame], [0, 1], {
        easing: Easing.out(Easing.exp),
      });
      out.torsoRotateDeg = interpolate(p, [0, 1], [-5.0, actSpec.torsoTiltDeg]);
      out.rootX = interpolate(p, [0, 1], [-8.0, 14.0]);
      out.torsoTranslateY = interpolate(p, [0, 1], [2.5, -3.5]);
      out.torsoScaleX = 1 - 0.03 * p;
      out.torsoScaleY = 1 + 0.035 * p;
    } else {
      const settle = spring({
        frame: swF - strikeEndFrame,
        fps,
        config: actSpec.springConfig ?? { damping: 11, stiffness: 220, mass: 0.75 },
      });
      const rem = 1 - settle;
      out.torsoRotateDeg = actSpec.torsoTiltDeg * rem;
      out.rootX = 14.0 * rem;
      out.torsoTranslateY = -3.5 * rem;
      out.torsoScaleX = 1 - 0.02 * rem;
      out.torsoScaleY = 1 + 0.025 * rem;
    }
  } else if (action === 'hit_recoil') {
    // Hit-stop 2 frame tại đỉnh va chạm (2..4f) rồi bật hồi spring
    const rF = localFrame % actSpec.cycleFrames;
    const hitStopEnd = 2 + FX_ANIM_SPECS.hitStopFrames;
    let impact = 0;
    if (rF < 2) {
      impact = rF / 2;
    } else if (rF < hitStopEnd) {
      impact = 1; // Hit-stop đóng băng va chạm
    } else {
      const recSpring = spring({
        frame: rF - hitStopEnd,
        fps,
        config: actSpec.springConfig ?? { damping: 10, stiffness: 190, mass: 0.75 },
      });
      impact = 1 - recSpring;
    }
    const shake =
      rF >= hitStopEnd && rF < 14
        ? Math.sin((rF - hitStopEnd) * 3.4) * 7.5 * (1 - (rF - hitStopEnd) / 10)
        : 0;
    out.rootX = -FX_ANIM_SPECS.hitRecoilBackPx * impact + shake;
    out.torsoRotateDeg = actSpec.torsoTiltDeg * impact;
    out.torsoScaleX = 1 + actSpec.torsoSquashAmp * impact;
    out.torsoScaleY = 1 - actSpec.torsoSquashAmp * impact;
  } else {
    // point / wave / hold
    out.torsoScaleY = 1 + breath * actSpec.torsoSquashAmp;
    out.torsoScaleX = 1 - breath * (actSpec.torsoSquashAmp * 0.65);
    out.torsoTranslateY = -breath * actSpec.torsoBobPx;
    out.torsoRotateDeg = actSpec.torsoTiltDeg * 0.5 + breath * 1.1;
  }

  return out;
}

export const CharacterRig: React.FC<CharacterRigProps> = ({
  slug,
  archetype = 'male',
  x,
  yStand = 950,
  scale = 1,
  flipX = false,
  expression = 'neutral',
  action = 'idle',
  handPose,
  handGesture,
  bodyMotion,
  mouthMotion,
  motionSeed = slug,
  propType,
  showProp,
  talking,
  hasBeard = false,
  showMotionFx = true,
  showFaceFx = true,
  stateStartFrame = 0,
  stateDurationFrames = 60,
  preserveScale = false,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, globalFrame - stateStartFrame);
  const pivots = ARCHETYPE_PIVOTS[archetype];
  const exprSpec = EXPRESSION_ANIM_SPECS[expression];
  const actSpec = ACTION_ANIM_SPECS[action];

  // Seed tất định theo slug để 2 nhân vật không chớp mắt hay nhép miệng trùng nhịp
  const phaseSeed = random(`phase-${motionSeed}`);
  const phaseOffsetFrames = Math.round(phaseSeed * 40);

  // 1. Chớp mắt tự nhiên (có thỉnh thoảng double-blink mỗi chu kỳ thứ 3)
  const [blinkMin, blinkMax] = exprSpec.blinkCycleFrames;
  const blinkCycle = Math.round(
    blinkMin + random(`blink-cycle-${motionSeed}`) * (blinkMax - blinkMin)
  );
  const blinkCycleIndex = Math.floor((globalFrame + phaseOffsetFrames) / blinkCycle);
  const blinkPos = (((globalFrame + phaseOffsetFrames) % blinkCycle) + blinkCycle) % blinkCycle;
  const isDoubleBlinkCycle = blinkCycleIndex % 3 === 2;
  const dur = exprSpec.blinkDurationFrames;
  const isBlinking =
    exprSpec.autoBlink &&
    (blinkPos < dur ||
      (isDoubleBlinkCycle && blinkPos >= dur + 3 && blinkPos < dur * 2 + 3));

  // 2. Nhép thoại tự nhiên theo nhịp âm tiết có khoảng nghỉ
  const isTalking = talking ?? action === 'talk';
  const syllableIdx =
    Math.floor((globalFrame + Math.round(phaseSeed * 7)) / FX_ANIM_SPECS.talkSyllableFrames) %
    FX_ANIM_SPECS.talkSyllablePattern.length;
  const useHalfMouth = mouthMotion ? mouthMotion.openness > 0.14
    : isTalking && FX_ANIM_SPECS.talkSyllablePattern[syllableIdx] === 1;

  // 3. Lấy mẫu chuyển động Thân tại frame hiện tại & lấy mẫu Đầu trễ pha (Overlapping Action)
  const bodyNow = bodyMotion?.(globalFrame);
  const torsoNow = sampleActionMotion({
    action,
    actSpec,
    localFrame,
    globalFrame,
    fps,
    phaseSeed,
    phaseOffsetFrames,
    stateDurationFrames,
  });
  if (bodyNow) {
    torsoNow.torsoTranslateY -= bodyNow.lift;
    torsoNow.torsoRotateDeg += bodyNow.lean;
    torsoNow.torsoScaleY += bodyNow.stretch;
    torsoNow.torsoScaleX -= bodyNow.stretch * 0.55;
  }

  const headLag = actSpec.headOverlapLagFrames;
  const delayedBody = headLag > 0 ? bodyMotion?.(Math.max(0, globalFrame - headLag)) : undefined;
  const torsoForHead =
    headLag > 0
      ? sampleActionMotion({
          action,
          actSpec,
          localFrame: Math.max(0, localFrame - headLag),
          globalFrame: Math.max(0, globalFrame - headLag),
          fps,
          phaseSeed,
          phaseOffsetFrames,
          stateDurationFrames,
        })
      : torsoNow;
  if (delayedBody) {
    torsoForHead.torsoTranslateY -= delayedBody.lift;
    torsoForHead.torsoRotateDeg += delayedBody.lean;
  }

  // 4. Chuyển động cụm Đầu–Tóc thống nhất (Expression + Overlapping Action)
  const exprWave =
    asymmetricBreath(localFrame + phaseOffsetFrames, exprSpec.headBobPeriodFrames) * 2 - 1;
  let exprPopY = 0;
  let exprPopScaleX = 1;
  let exprPopScaleY = 1;
  if (exprSpec.popOnEntry) {
    const popProg = spring({
      frame: localFrame,
      fps,
      config: exprSpec.popSpring ?? { damping: 11, stiffness: 220, mass: 0.75 },
    });
    const pulse = Math.sin(Math.min(1, popProg) * Math.PI);
    exprPopY = expression === 'surprised' ? -12 * pulse : -5 * pulse;
    exprPopScaleY = 1 + (expression === 'surprised' ? 0.08 : 0.04) * pulse;
    exprPopScaleX = 1 - (expression === 'surprised' ? 0.05 : 0.03) * pulse;
  }

  const jitterX =
    exprSpec.jitterAmpPx > 0
      ? Math.sin(globalFrame * 2.1 + phaseSeed * 10) * exprSpec.jitterAmpPx
      : 0;
  const jitterY =
    exprSpec.jitterAmpPx > 0
      ? Math.cos(globalFrame * 2.7 + phaseSeed * 10) * (exprSpec.jitterAmpPx * 0.6)
      : 0;

  // Bù độ lún khớp cổ khi thân bị nén/giãn (scaleY) để đầu luôn bám khít cổ áo, không bao giờ bị hở cổ
  const torsoNeckHeight = pivots.torso[1] - pivots.headBase[1];
  const neckSquashDropY = (1 - torsoNow.torsoScaleY) * torsoNeckHeight;
  // Giữ độ trễ quán tính mềm cho biên độ nhẹ, tránh làm tách khớp cổ khi thân nhảy/lùi đột ngột
  const headOverlapDeltaY = Math.max(
    -5,
    Math.min(6, torsoForHead.torsoTranslateY - torsoNow.torsoTranslateY)
  );

  // Khối Đầu–Tóc dùng chung 1 ma trận duy nhất (01_hair_back + 03_head_base + 06_hair_front_hat)
  const headRotateDeg =
    torsoForHead.torsoRotateDeg * 0.82 +
    exprSpec.headBaseTiltDeg +
    exprWave * exprSpec.headSwayDeg +
    torsoNow.actionHeadRotate +
    (bodyNow?.nod ?? 0);
  const headTranslateY =
    torsoNow.torsoTranslateY +
    neckSquashDropY +
    headOverlapDeltaY +
    exprPopY -
    exprWave * exprSpec.headBobPx +
    jitterY +
    torsoNow.actionHeadY;
  const headTranslateX = jitterX + torsoNow.actionHeadX +
    Math.sin((bodyNow?.lean ?? 0) * Math.PI / 180) * torsoNeckHeight;
  const headScaleX =
    exprPopScaleX * (1 - exprWave * exprSpec.headScaleAmp * 0.6) * torsoNow.actionHeadScaleX;
  const headScaleY =
    exprPopScaleY * (1 + exprWave * exprSpec.headScaleAmp) * torsoNow.actionHeadScaleY;

  // 5. Hiệu ứng mặt (fx_vein, fx_sweat)
  const veinWave =
    (Math.sin((localFrame / FX_ANIM_SPECS.veinPulsePeriodFrames) * Math.PI * 2) + 1) / 2;
  const veinScale =
    FX_ANIM_SPECS.veinScaleMin +
    veinWave * (FX_ANIM_SPECS.veinScaleMax - FX_ANIM_SPECS.veinScaleMin);

  const sweatCycle =
    (localFrame % FX_ANIM_SPECS.sweatLoopFrames) / FX_ANIM_SPECS.sweatLoopFrames;
  const sweatSlideY = interpolate(
    sweatCycle,
    [0, 0.85, 1],
    [0, FX_ANIM_SPECS.sweatSlidePx, FX_ANIM_SPECS.sweatSlidePx],
    { easing: Easing.in(Easing.quad) }
  );
  const sweatOpacity = interpolate(sweatCycle, [0, 0.15, 0.75, 1], [0, 1, 1, 0]);

  // 6. Bàn tay lơ lửng & Đạo cụ (Z = 12)
  const activeHandPose: HandPose = handPose ?? actSpec.defaultHandPose;
  const shouldShowProp = (showProp ?? actSpec.showProp) && Boolean(propType);
  const handPop =
    activeHandPose !== 'none'
      ? handGesture ? 1 : spring({
          frame: localFrame,
          fps,
          config: FX_ANIM_SPECS.handPopSpring,
        })
      : 0;

  let handTranslateX = 0;
  let handTranslateY = torsoForHead.torsoTranslateY * 0.75;
  let handRotateDeg = 0;

  if (action === 'prop_swing') {
    const swF = localFrame % actSpec.cycleFrames;
    const { windUpDeg, strikeDeg, windUpEndFrame, strikeEndFrame } =
      FX_ANIM_SPECS.propSwingTiming;
    if (swF <= windUpEndFrame) {
      const p = interpolate(swF, [0, windUpEndFrame], [0, 1], {
        easing: Easing.inOut(Easing.quad),
      });
      handRotateDeg = windUpDeg * p;
      handTranslateX = -10 * p;
      handTranslateY += -12 * p;
    } else if (swF <= strikeEndFrame) {
      const p = interpolate(swF, [windUpEndFrame, strikeEndFrame], [0, 1], {
        easing: Easing.out(Easing.exp),
      });
      handRotateDeg = interpolate(p, [0, 1], [windUpDeg, strikeDeg]);
      handTranslateX = interpolate(p, [0, 1], [-10, 18]);
      handTranslateY += interpolate(p, [0, 1], [-12, 10]);
    } else {
      const settle = spring({
        frame: swF - strikeEndFrame,
        fps,
        config: actSpec.springConfig ?? { damping: 11, stiffness: 220, mass: 0.75 },
      });
      const rem = 1 - settle;
      handRotateDeg = strikeDeg * rem;
      handTranslateX = 18 * rem;
      handTranslateY += 10 * rem;
    }
  } else if (action === 'point') {
    // Nhấn chỉ 2 nhịp dứt khoát (jab -> thu nhẹ -> jab -> giữ)
    const pF = localFrame % actSpec.cycleFrames;
    handTranslateX = interpolate(
      pF,
      [0, 6, 11, 16, 21, 30],
      [0, FX_ANIM_SPECS.pointThrustPx, 3, FX_ANIM_SPECS.pointThrustPx * 0.85, 2, 0],
      { easing: Easing.inOut(Easing.cubic) }
    );
    handRotateDeg = interpolate(pF, [0, 6, 11, 16, 21, 30], [0, -4, 1, -3, 0, 0]);
  } else if (action === 'wave') {
    // Quỹ đạo vòng cung mềm mại thay vì xoay cứng tại chỗ
    const wPhase = (localFrame / actSpec.cycleFrames) * Math.PI * 2;
    handRotateDeg = Math.sin(wPhase) * FX_ANIM_SPECS.waveRotationDeg;
    handTranslateX = Math.sin(wPhase) * FX_ANIM_SPECS.waveArcX;
    handTranslateY += -Math.abs(Math.cos(wPhase)) * FX_ANIM_SPECS.waveArcY;
  } else if (action === 'hold') {
    const hPhase = (localFrame / actSpec.cycleFrames) * Math.PI * 2;
    handTranslateY += Math.sin(hPhase) * FX_ANIM_SPECS.holdFloatPx;
    handTranslateX = Math.cos(hPhase * 0.5) * 1.5;
  }

  if (handGesture) {
    handTranslateX = handGesture.x;
    handTranslateY = handGesture.y;
    handRotateDeg = handGesture.rotation;
  }

  // 7. Tính toán lớp Motion FX vector nét mực #3E1D10 (bật/tắt qua showMotionFx)
  let motionFxElement: React.ReactNode = null;
  if (showMotionFx) {
    if (action === 'prop_swing') {
      const swF = localFrame % actSpec.cycleFrames;
      const { slashFxStartFrame, slashFxEndFrame } = FX_ANIM_SPECS.propSwingTiming;
      if (swF >= slashFxStartFrame && swF <= slashFxEndFrame) {
        const fxOp = interpolate(
          swF,
          [slashFxStartFrame, slashFxStartFrame + 2, slashFxEndFrame],
          [0, 0.92, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
        const fxScale = interpolate(swF, [slashFxStartFrame, slashFxEndFrame], [0.85, 1.08]);
        motionFxElement = (
          <svg
            width={ARTBOARD_WIDTH}
            height={ARTBOARD_HEIGHT}
            viewBox={`0 0 ${ARTBOARD_WIDTH} ${ARTBOARD_HEIGHT}`}
            style={{
              ...layerStyle,
              opacity: fxOp,
              transformOrigin: toOrigin(pivots.handFront),
              transform: `scale(${fxScale.toFixed(3)})`,
            }}
          >
            {/* Vệt kiếm khí mảnh vuốt nhọn ôm đúng cung quét đầu lưỡi kiếm */}
            <path
              d="M 426 248 C 482 288, 506 364, 492 446 C 488 372, 466 306, 426 248 Z"
              fill="#FFF4D4"
              stroke="#3E1D10"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M 442 276 C 478 312, 492 366, 486 422"
              fill="none"
              stroke="#E6B964"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
        );
      }
    } else if (action === 'startle') {
      const stF = localFrame % actSpec.cycleFrames;
      if (stF >= 2 && stF <= 12) {
        const fxOp = interpolate(stF, [2, 4, 10, 12], [0, 1, 1, 0]);
        const fxScale = interpolate(stF, [2, 8], [0.7, 1.1], { extrapolateRight: 'clamp' });
        motionFxElement = (
          <svg
            width={ARTBOARD_WIDTH}
            height={ARTBOARD_HEIGHT}
            viewBox={`0 0 ${ARTBOARD_WIDTH} ${ARTBOARD_HEIGHT}`}
            style={{
              ...layerStyle,
              opacity: fxOp,
              transformOrigin: '270px 140px',
              transform: `translateY(${headTranslateY.toFixed(1)}px) scale(${fxScale.toFixed(3)})`,
            }}
          >
            <g stroke="#B83228" strokeWidth="5.5" strokeLinecap="round">
              <line x1="256" y1="128" x2="256" y2="96" />
              <line x1="216" y1="142" x2="196" y2="116" />
              <line x1="298" y1="142" x2="318" y2="116" />
            </g>
          </svg>
        );
      }
    } else if (action === 'hit_recoil') {
      const rF = localFrame % actSpec.cycleFrames;
      if (rF <= 6) {
        const fxOp = interpolate(rF, [0, 2, 6], [0.95, 1, 0]);
        const fxScale = interpolate(rF, [0, 6], [0.75, 1.25]);
        motionFxElement = (
          <svg
            width={ARTBOARD_WIDTH}
            height={ARTBOARD_HEIGHT}
            viewBox={`0 0 ${ARTBOARD_WIDTH} ${ARTBOARD_HEIGHT}`}
            style={{
              ...layerStyle,
              opacity: fxOp,
              transformOrigin: '362px 320px',
              transform: `scale(${fxScale.toFixed(3)})`,
            }}
          >
            <path
              d="M 362 286 L 372 310 L 398 320 L 372 330 L 362 354 L 352 330 L 326 320 L 352 310 Z"
              fill="#FFE49E"
              stroke="#3E1D10"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
          </svg>
        );
      }
    } else if (action === 'walk_hop') {
      const f = localFrame % actSpec.cycleFrames;
      if (f <= 5) {
        const fxOp = interpolate(f, [0, 2, 5], [0.8, 0.75, 0]);
        const spread = interpolate(f, [0, 5], [0, 18]);
        motionFxElement = (
          <svg
            width={ARTBOARD_WIDTH}
            height={ARTBOARD_HEIGHT}
            viewBox={`0 0 ${ARTBOARD_WIDTH} ${ARTBOARD_HEIGHT}`}
            style={{ ...layerStyle, opacity: fxOp }}
          >
            <g fill="#E9DEC6" stroke="#5C4435" strokeWidth="3.2">
              <circle cx={154 - spread} cy={556 - spread * 0.25} r={8 + f * 0.8} />
              <circle cx={358 + spread} cy={556 - spread * 0.25} r={7 + f * 0.7} />
            </g>
          </svg>
        );
      }
    } else if (action === 'shiver') {
      const flick = Math.sin(globalFrame * 2.4) > -0.2 ? 0.72 : 0.28;
      motionFxElement = (
        <svg
          width={ARTBOARD_WIDTH}
          height={ARTBOARD_HEIGHT}
          viewBox={`0 0 ${ARTBOARD_WIDTH} ${ARTBOARD_HEIGHT}`}
          style={{ ...layerStyle, opacity: flick }}
        >
          <g fill="none" stroke="#4D2719" strokeWidth="3.6" strokeLinecap="round">
            <path d="M 132 414 C 124 432, 124 452, 132 470" />
            <path d="M 118 424 C 112 436, 112 448, 118 460" />
            <path d="M 374 414 C 382 432, 382 452, 374 470" />
          </g>
        </svg>
      );
    } else if (action === 'point') {
      const pF = localFrame % actSpec.cycleFrames;
      const isTap = (pF >= 4 && pF <= 9) || (pF >= 14 && pF <= 19);
      if (isTap) {
        motionFxElement = (
          <svg
            width={ARTBOARD_WIDTH}
            height={ARTBOARD_HEIGHT}
            viewBox={`0 0 ${ARTBOARD_WIDTH} ${ARTBOARD_HEIGHT}`}
            style={{ ...layerStyle, opacity: 0.85 }}
          >
            <g stroke="#B83228" strokeWidth="4.2" strokeLinecap="round">
              <line x1={pivots.handFront[0] + 54} y1={pivots.handFront[1] - 46} x2={pivots.handFront[0] + 68} y2={pivots.handFront[1] - 54} />
              <line x1={pivots.handFront[0] + 56} y1={pivots.handFront[1] - 28} x2={pivots.handFront[0] + 72} y2={pivots.handFront[1] - 24} />
            </g>
          </svg>
        );
      }
    }
  }

  // Đường dẫn tài nguyên tách lớp từ public/nhan-vat/<slug>/
  const baseDir = `nhan-vat/${slug}`;
  const eyeFile = isBlinking ? 'eye_blink.png' : `eye_${expression}.png`;
  const restingMouth = mouthMotion && (expression === 'happy' || expression === 'surprised') ? 'neutral' : expression;
  const mouthFile = useHalfMouth ? 'mouth_talk_half.png' : `mouth_${restingMouth}.png`;

  const left = Math.round(x - ARTBOARD_WIDTH / 2);
  const top = Math.round(yStand - pivots.groundShadow[1]);

  const effectiveScale = preserveScale ? scale : scale * STAGE_CHARACTER_SCALE;
  const headTransform = `translate(${headTranslateX.toFixed(2)}px, ${headTranslateY.toFixed(2)}px) rotate(${headRotateDeg.toFixed(2)}deg) scale(${headScaleX.toFixed(4)}, ${headScaleY.toFixed(4)})`;
  const torsoTransform = `translateY(${torsoNow.torsoTranslateY.toFixed(2)}px) rotate(${torsoNow.torsoRotateDeg.toFixed(2)}deg) scale(${torsoNow.torsoScaleX.toFixed(4)}, ${torsoNow.torsoScaleY.toFixed(4)})`;
  const handTransform = `translate(${handTranslateX.toFixed(2)}px, ${handTranslateY.toFixed(2)}px) rotate(${handRotateDeg.toFixed(2)}deg) scale(${interpolate(handPop, [0, 1], [0.45, 1]).toFixed(4)})`;

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: ARTBOARD_WIDTH,
        height: ARTBOARD_HEIGHT,
        opacity: torsoNow.rootOpacity,
        transformOrigin: toOrigin(pivots.groundShadow),
        transform: `translate(${torsoNow.rootX.toFixed(2)}px, ${torsoNow.rootY.toFixed(2)}px) scaleX(${flipX ? -effectiveScale * torsoNow.rootScale : effectiveScale * torsoNow.rootScale}) scaleY(${effectiveScale * torsoNow.rootScale})`,
      }}
    >
      {/* Z = 0: Bóng tiếp đất (co giãn nghịch đảo khi nhân vật nhún/nhảy) */}
      <Img
        src={staticFile(`${baseDir}/base/00_ground_shadow.png`)}
        style={{
          ...layerStyle,
          opacity: torsoNow.shadowOpacity,
          transformOrigin: toOrigin(pivots.groundShadow),
          transform: `scaleX(${torsoNow.shadowScaleX.toFixed(4)})`,
        }}
      />

      {/* Z = 1: Tóc sau — khóa chặt chung pivot headBase & ma trận headTransform thành 1 khối đầu+tóc thống nhất */}
      <Img
        src={staticFile(`${baseDir}/base/01_hair_back.png`)}
        style={{
          ...layerStyle,
          transformOrigin: toOrigin(pivots.headBase),
          transform: headTransform,
        }}
      />

      {/* Z = 2: Thân không cánh tay */}
      <Img
        src={staticFile(`${baseDir}/base/02_torso_armless.png`)}
        style={{
          ...layerStyle,
          transformOrigin: toOrigin(pivots.torso),
          transform: torsoTransform,
        }}
      />

      {/* Nhóm Đầu & Biểu cảm (Z = 4..11) dùng chung pivot headBase & headTransform */}
      <div
        style={{
          ...layerStyle,
          transformOrigin: toOrigin(pivots.headBase),
          transform: headTransform,
        }}
      >
        <Img src={staticFile(`${baseDir}/base/03_head_base.png`)} style={layerStyle} />

        {showFaceFx && exprSpec.useGloom && (
          <Img
            src={staticFile(`${baseDir}/fx_face/04_gloom_shadow.png`)}
            style={layerStyle}
          />
        )}

        {exprSpec.blushOpacity > 0 && (
          <Img
            src={staticFile(`${baseDir}/base/05_blush_3pt.png`)}
            style={{
              ...layerStyle,
              opacity: exprSpec.blushOpacity / 0.35,
            }}
          />
        )}

        <Img
          src={staticFile(`${baseDir}/expressions/eyes/${eyeFile}`)}
          style={layerStyle}
        />

        {hasBeard && (
          <Img src={staticFile(`${baseDir}/base/08b_beard.png`)} style={layerStyle} />
        )}

        <Img
          src={staticFile(`${baseDir}/expressions/mouths/${mouthFile}`)}
          style={useHalfMouth && mouthMotion ? {
            ...layerStyle,
            transformOrigin: mouthMotion.origin,
            transform: `scale(${mouthMotion.width}, ${mouthMotion.openness})`,
          } : layerStyle}
        />

        <Img
          src={staticFile(`${baseDir}/base/06_hair_front_hat.png`)}
          style={layerStyle}
        />

        <Img
          src={staticFile(`${baseDir}/expressions/brows/brow_${expression}.png`)}
          style={layerStyle}
        />

        {showFaceFx && exprSpec.useSweat && (
          <Img
            src={staticFile(`${baseDir}/fx_face/fx_sweat.png`)}
            style={{
              ...layerStyle,
              opacity: sweatOpacity,
              transform: `translateY(${sweatSlideY.toFixed(2)}px)`,
            }}
          />
        )}
        {showFaceFx && exprSpec.useVein && (
          <Img
            src={staticFile(`${baseDir}/fx_face/fx_vein.png`)}
            style={{
              ...layerStyle,
              transformOrigin: '208px 220px',
              transform: `scale(${veinScale.toFixed(4)})`,
            }}
          />
        )}
      </div>

      {/* Z = 12: Đạo cụ + Bàn tay lơ lửng chibi tối giản */}
      {activeHandPose !== 'none' && (
        <div
          style={{
            ...layerStyle,
            opacity: handGesture?.opacity ?? interpolate(handPop, [0, 0.35], [0, 1], {
              extrapolateRight: 'clamp',
            }),
            transformOrigin: toOrigin(pivots.handFront),
            transform: handTransform,
          }}
        >
          {shouldShowProp && propType && (
            <Img
              src={staticFile(`${baseDir}/hands/prop_${propType}.png`)}
              style={layerStyle}
            />
          )}
          <Img
            src={staticFile(`${baseDir}/hands/hand_front_${activeHandPose}.png`)}
            style={layerStyle}
          />
        </div>
      )}

      {/* Z = 13: Motion FX vector nét mực (vệt kiếm khí, tia giật mình, khói tiếp đất, hit-flash) */}
      {motionFxElement}
    </div>
  );
};
