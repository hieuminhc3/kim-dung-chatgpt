import type { SpringConfig } from 'remotion';

export type CharacterArchetype =
  | 'male'
  | 'female'
  | 'youth'
  | 'angular_mature'
  | 'elder'
  | 'monk'
  | 'modern_host';

export type ExpressionState =
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'angry'
  | 'surprised'
  | 'fearful';

export type HandPose = 'none' | 'grip' | 'point' | 'palm' | 'hold';

export type ActionState =
  | 'idle'
  | 'talk'
  | 'walk'
  | 'walk_hop'
  | 'nod'
  | 'shake_head'
  | 'shiver'
  | 'startle'
  | 'enter'
  | 'exit'
  | 'prop_swing'
  | 'point'
  | 'wave'
  | 'hold'
  | 'hit_recoil';

export interface RigPivots {
  groundShadow: [number, number];
  torso: [number, number];
  headBase: [number, number];
  hairBack: [number, number];
  handFront: [number, number];
}

export const ARTBOARD_WIDTH = 512;
export const ARTBOARD_HEIGHT = 640;
export const DEFAULT_FPS = 30;
/** Global stage character scale multiplier so characters sit naturally inside 1080p Wuxia scenery. */
export const STAGE_CHARACTER_SCALE = 0.78;
/** Reference ground baseline (yStand) used to align floating head badges with STAGE_CHARACTER_SCALE. */
export const STAGE_GROUND_REF_Y = 945;

/**
 * Hệ tâm xoay chuẩn trên Artboard 512x640 (@ 1080p)
 * Lưu ý: hairBack luôn trùng khớp headBase để khóa Đầu + Tóc thành 1 khối thống nhất.
 */
export const ARCHETYPE_PIVOTS: Record<CharacterArchetype, RigPivots> = {
  male: {
    groundShadow: [256, 564],
    torso: [256, 558],
    headBase: [248, 378],
    hairBack: [248, 378],
    handFront: [392, 444],
  },
  female: {
    groundShadow: [256, 562],
    torso: [256, 556],
    headBase: [248, 394],
    hairBack: [248, 394],
    handFront: [390, 456],
  },
  youth: {
    groundShadow: [256, 562],
    torso: [256, 556],
    headBase: [248, 394],
    hairBack: [248, 394],
    handFront: [390, 456],
  },
  angular_mature: {
    groundShadow: [256, 564],
    torso: [256, 558],
    headBase: [248, 378],
    hairBack: [248, 378],
    handFront: [388, 446],
  },
  elder: {
    groundShadow: [256, 564],
    torso: [256, 558],
    headBase: [248, 378],
    hairBack: [248, 378],
    handFront: [392, 444],
  },
  monk: {
    groundShadow: [256, 564],
    torso: [256, 558],
    headBase: [248, 378],
    hairBack: [248, 378],
    handFront: [392, 444],
  },
  modern_host: {
    groundShadow: [256, 564],
    torso: [256, 558],
    headBase: [248, 378],
    hairBack: [248, 378],
    handFront: [392, 444],
  },
};

export interface ExpressionAnimSpec {
  id: ExpressionState;
  labelVi: string;
  blushOpacity: number;
  useGloom: boolean;
  useSweat: boolean;
  useVein: boolean;
  autoBlink: boolean;
  blinkCycleFrames: [number, number]; // [min, max] frames @ 30fps
  blinkDurationFrames: number;
  headBaseTiltDeg: number;
  headSwayDeg: number;
  headBobPx: number;
  headBobPeriodFrames: number;
  headScaleAmp: number;
  jitterAmpPx: number;
  popOnEntry: boolean;
  popSpring?: Partial<SpringConfig>;
}

/**
 * Bảng thông số chuẩn cho 6 trạng thái biểu cảm (@ 30fps)
 */
export const EXPRESSION_ANIM_SPECS: Record<ExpressionState, ExpressionAnimSpec> = {
  neutral: {
    id: 'neutral',
    labelVi: 'Bình thường',
    blushOpacity: 0.35,
    useGloom: false,
    useSweat: false,
    useVein: false,
    autoBlink: true,
    blinkCycleFrames: [90, 110],
    blinkDurationFrames: 4,
    headBaseTiltDeg: 0,
    headSwayDeg: 0.8,
    headBobPx: 1.5,
    headBobPeriodFrames: 64,
    headScaleAmp: 0.006,
    jitterAmpPx: 0,
    popOnEntry: false,
  },
  happy: {
    id: 'happy',
    labelVi: 'Vui vẻ',
    blushOpacity: 0.44,
    useGloom: false,
    useSweat: false,
    useVein: false,
    autoBlink: false,
    blinkCycleFrames: [90, 110],
    blinkDurationFrames: 4,
    headBaseTiltDeg: 1.0,
    headSwayDeg: 2.8,
    headBobPx: 3.6,
    headBobPeriodFrames: 26,
    headScaleAmp: 0.016,
    jitterAmpPx: 0,
    popOnEntry: true,
    popSpring: { damping: 11, stiffness: 190, mass: 0.8 },
  },
  sad: {
    id: 'sad',
    labelVi: 'Buồn bã',
    blushOpacity: 0.14,
    useGloom: false,
    useSweat: false,
    useVein: false,
    autoBlink: true,
    blinkCycleFrames: [120, 145],
    blinkDurationFrames: 6,
    headBaseTiltDeg: -4.5,
    headSwayDeg: 0.8,
    headBobPx: 1.8,
    headBobPeriodFrames: 88,
    headScaleAmp: 0.005,
    jitterAmpPx: 0,
    popOnEntry: false,
  },
  angry: {
    id: 'angry',
    labelVi: 'Tức giận',
    blushOpacity: 0.35,
    useGloom: false,
    useSweat: false,
    useVein: true,
    autoBlink: true,
    blinkCycleFrames: [105, 130],
    blinkDurationFrames: 3,
    headBaseTiltDeg: 3.2,
    headSwayDeg: 1.2,
    headBobPx: 2.0,
    headBobPeriodFrames: 18,
    headScaleAmp: 0.014,
    jitterAmpPx: 1.3,
    popOnEntry: true,
    popSpring: { damping: 9, stiffness: 260, mass: 0.7 },
  },
  surprised: {
    id: 'surprised',
    labelVi: 'Ngạc nhiên',
    blushOpacity: 0.25,
    useGloom: false,
    useSweat: false,
    useVein: false,
    autoBlink: false,
    blinkCycleFrames: [120, 150],
    blinkDurationFrames: 3,
    headBaseTiltDeg: -2.0,
    headSwayDeg: 0.5,
    headBobPx: 1.0,
    headBobPeriodFrames: 45,
    headScaleAmp: 0.01,
    jitterAmpPx: 0,
    popOnEntry: true,
    popSpring: { damping: 10, stiffness: 280, mass: 0.65 },
  },
  fearful: {
    id: 'fearful',
    labelVi: 'Sợ hãi',
    blushOpacity: 0.0,
    useGloom: true,
    useSweat: true,
    useVein: false,
    autoBlink: false,
    blinkCycleFrames: [120, 150],
    blinkDurationFrames: 3,
    headBaseTiltDeg: -3.0,
    headSwayDeg: 0.6,
    headBobPx: 1.0,
    headBobPeriodFrames: 30,
    headScaleAmp: 0.008,
    jitterAmpPx: 2.0,
    popOnEntry: true,
    popSpring: { damping: 12, stiffness: 240, mass: 0.7 },
  },
};

export interface ActionAnimSpec {
  id: ActionState;
  labelVi: string;
  defaultHandPose: HandPose;
  showProp: boolean;
  cycleFrames: number;
  /** Độ trễ quán tính (Overlapping Action) của khối Đầu–Tóc so với Thân */
  headOverlapLagFrames: number;
  torsoBobPx: number;
  torsoSquashAmp: number;
  torsoTiltDeg: number;
  springConfig?: Partial<SpringConfig>;
  motionFx?: string;
}

/**
 * Bảng thông số chuẩn cho 15 trạng thái hành động / diễn hoạt (@ 30fps)
 */
export const ACTION_ANIM_SPECS: Record<ActionState, ActionAnimSpec> = {
  idle: {
    id: 'idle',
    labelVi: 'Đứng thở (Idle)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 64,
    headOverlapLagFrames: 3,
    torsoBobPx: 1.4,
    torsoSquashAmp: 0.014,
    torsoTiltDeg: 0.6,
  },
  talk: {
    id: 'talk',
    labelVi: 'Thoại / Nhép môi (Talk)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 16,
    headOverlapLagFrames: 2,
    torsoBobPx: 2.6,
    torsoSquashAmp: 0.02,
    torsoTiltDeg: 1.8,
  },
  walk: {
    id: 'walk',
    labelVi: 'Đi bộ (Walk)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 28,
    headOverlapLagFrames: 2,
    torsoBobPx: 6.5,
    torsoSquashAmp: 0.028,
    torsoTiltDeg: 3.2,
  },
  walk_hop: {
    id: 'walk_hop',
    labelVi: 'Nhún di chuyển (Walk Hop)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 18,
    headOverlapLagFrames: 2,
    torsoBobPx: 20.0,
    torsoSquashAmp: 0.085,
    torsoTiltDeg: 4.8,
    motionFx: 'dust_puff',
  },
  nod: {
    id: 'nod',
    labelVi: 'Gật đầu (Nod)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 30,
    headOverlapLagFrames: 0,
    torsoBobPx: 2.2,
    torsoSquashAmp: 0.018,
    torsoTiltDeg: 2.4,
  },
  shake_head: {
    id: 'shake_head',
    labelVi: 'Lắc đầu (Shake Head)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 32,
    headOverlapLagFrames: 0,
    torsoBobPx: 1.2,
    torsoSquashAmp: 0.012,
    torsoTiltDeg: 1.4,
  },
  shiver: {
    id: 'shiver',
    labelVi: 'Run rẩy (Shiver)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 24,
    headOverlapLagFrames: 1,
    torsoBobPx: 3.2,
    torsoSquashAmp: 0.038,
    torsoTiltDeg: -2.4,
    motionFx: 'shiver_lines',
  },
  startle: {
    id: 'startle',
    labelVi: 'Giật mình (Startle)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 36,
    headOverlapLagFrames: 2,
    torsoBobPx: 28.0,
    torsoSquashAmp: 0.11,
    torsoTiltDeg: -6.8,
    springConfig: { damping: 10, stiffness: 220, mass: 0.7 },
    motionFx: 'shock_burst',
  },
  enter: {
    id: 'enter',
    labelVi: 'Xuất hiện (Enter Spring)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 24,
    headOverlapLagFrames: 2,
    torsoBobPx: 54.0,
    torsoSquashAmp: 0.08,
    torsoTiltDeg: 0,
    springConfig: { damping: 16, stiffness: 140, mass: 0.9 },
  },
  exit: {
    id: 'exit',
    labelVi: 'Rời sân khấu (Exit)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 18,
    headOverlapLagFrames: 2,
    torsoBobPx: 42.0,
    torsoSquashAmp: 0.06,
    torsoTiltDeg: -3.0,
  },
  prop_swing: {
    id: 'prop_swing',
    labelVi: 'Vung binh khí (Prop Swing)',
    defaultHandPose: 'grip',
    showProp: true,
    cycleFrames: 36,
    headOverlapLagFrames: 2,
    torsoBobPx: 3.5,
    torsoSquashAmp: 0.035,
    torsoTiltDeg: 7.0,
    springConfig: { damping: 11, stiffness: 220, mass: 0.75 },
    motionFx: 'slash_arc',
  },
  point: {
    id: 'point',
    labelVi: 'Chỉ trỏ thuyết minh (Point)',
    defaultHandPose: 'point',
    showProp: false,
    cycleFrames: 30,
    headOverlapLagFrames: 2,
    torsoBobPx: 2.0,
    torsoSquashAmp: 0.016,
    torsoTiltDeg: 2.2,
    springConfig: { damping: 12, stiffness: 210, mass: 0.8 },
    motionFx: 'point_accent',
  },
  wave: {
    id: 'wave',
    labelVi: 'Vẫy tay / Chưởng (Wave)',
    defaultHandPose: 'palm',
    showProp: false,
    cycleFrames: 18,
    headOverlapLagFrames: 2,
    torsoBobPx: 2.2,
    torsoSquashAmp: 0.018,
    torsoTiltDeg: 1.8,
    springConfig: { damping: 13, stiffness: 180, mass: 0.8 },
  },
  hold: {
    id: 'hold',
    labelVi: 'Đỡ / Nâng vật (Hold)',
    defaultHandPose: 'hold',
    showProp: false,
    cycleFrames: 44,
    headOverlapLagFrames: 3,
    torsoBobPx: 1.5,
    torsoSquashAmp: 0.012,
    torsoTiltDeg: 1.0,
    springConfig: { damping: 14, stiffness: 160, mass: 0.85 },
  },
  hit_recoil: {
    id: 'hit_recoil',
    labelVi: 'Trúng đòn / Giật lùi (Recoil)',
    defaultHandPose: 'none',
    showProp: false,
    cycleFrames: 28,
    headOverlapLagFrames: 2,
    torsoBobPx: 6.0,
    torsoSquashAmp: 0.11,
    torsoTiltDeg: -11.0,
    springConfig: { damping: 10, stiffness: 190, mass: 0.75 },
    motionFx: 'impact_flash',
  },
};

export const FX_ANIM_SPECS = {
  /** Nhịp âm tiết tự nhiên (1 = mở miệng talk_half, 0 = khép/biểu cảm gốc, có khoảng nghỉ) */
  talkSyllableFrames: 4,
  talkSyllablePattern: [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0] as readonly number[],
  veinPulsePeriodFrames: 12,
  veinScaleMin: 0.96,
  veinScaleMax: 1.18,
  sweatLoopFrames: 36,
  sweatSlidePx: 14,
  handPopSpring: { damping: 12, stiffness: 220, mass: 0.75 } as Partial<SpringConfig>,
  propSwingTiming: {
    windUpDeg: -30,
    strikeDeg: 46,
    windUpEndFrame: 10,
    strikeEndFrame: 15,
    slashFxStartFrame: 11,
    slashFxEndFrame: 19,
  },
  waveRotationDeg: 18,
  waveArcX: 6,
  waveArcY: 4,
  pointThrustPx: 10,
  holdFloatPx: 4,
  nodHeadDeg: 12,
  nodHeadDropPx: 8,
  shakeHeadShiftPx: 11,
  shakeHeadRollDeg: 5.5,
  shiverTorsoAmpPx: 3.4,
  shiverHeadAmpPx: 2.5,
  startleJumpPx: 28,
  startleStepBackPx: 10,
  hitStopFrames: 2,
  hitRecoilBackPx: 22,
  walkStrideLeanDeg: 1.8,
  walkWeightShiftPx: 3.2,
};
