import {
  CHAPTER_SCENES,
  MASTER_DURATION_FRAMES,
  SCENE_DURATIONS,
  SCENE_SPEECH_INTERVALS,
  type ChapterId,
  type SceneId,
} from './timings';

export interface BgmSegmentSpec {
  /** Mã định danh duy nhất cho đoạn BGM (dùng làm React key & tên track trên timeline) */
  id: string;
  /** Nhãn mô tả ngắn hiển thị trong Remotion Studio */
  label: string;
  /** Đường dẫn tương đối trong thư mục public/ (ví dụ: 'audio/bgm/...') */
  src: string;
  /** Scene bắt đầu (bao gồm) */
  startScene: SceneId;
  /** Scene kết thúc (bao gồm) */
  endScene: SceneId;
  /** Sắc thái / không khí âm nhạc */
  mood: string;
  /** Âm lượng tuyến tính nền khi không có thoại (0..1) */
  baseVolume: number;
  /** Hệ số giảm âm lượng khi có lời bình (mặc định 0.45 ≈ -6.9 dB dưới baseVolume) */
  duckRatio?: number;
  /** Thời lượng fade-in theo đường cong equal-power (frame, mặc định 45 = 1.5s @ 30fps) */
  fadeInFrames?: number;
  /** Thời lượng fade-out theo đường cong equal-power (frame, mặc định 60 = 2.0s @ 30fps) */
  fadeOutFrames?: number;
  /** Số frame lấn sớm về trước startScene để crossfade mượt với đoạn trước (mặc định 0) */
  leadInFrames?: number;
  /** Số frame kéo dài qua sau endScene để crossfade mượt với đoạn sau (mặc định 0) */
  tailOutFrames?: number;
  /** Số frame cắt sớm trước khi kết thúc endScene (ví dụ tạo khoảng lặng đóng băng cuối SC-39) */
  endTrimFrames?: number;
  /** Điểm bắt đầu phát bên trong file âm thanh nguồn, tính bằng frame (mặc định 0) */
  startFrom?: number;
  /** Lặp lại liên tục nếu phân đoạn dài hơn thời lượng file nhạc (mặc định true) */
  loop?: boolean;
}

export interface ResolvedBgmSegment {
  readonly id: string;
  readonly label: string;
  readonly src: string;
  readonly startScene: SceneId;
  readonly endScene: SceneId;
  readonly mood: string;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly durationInFrames: number;
  readonly baseVolume: number;
  readonly duckRatio: number;
  readonly fadeInFrames: number;
  readonly fadeOutFrames: number;
  readonly startFrom: number;
  readonly loop: boolean;
}

export interface FrameRange {
  readonly startFrame: number;
  readonly endFrame: number;
  readonly durationInFrames: number;
}

export interface SceneFrameRange extends FrameRange {
  readonly chapterId: ChapterId;
}

export const CHAPTER_ORDER: readonly ChapterId[] = [
  'ch00',
  'ch01',
  'ch02',
  'ch03',
  'ch04',
  'ch05',
  'ch06',
  'ch07',
  'ch08',
] as const;

export const DEFAULT_BGM_DUCK_RATIO = 0.45;
export const DEFAULT_FADE_IN_FRAMES = 45;
export const DEFAULT_FADE_OUT_FRAMES = 60;

/**
 * Khoảng nghỉ ngắn hơn 18 frame (0.6s @ 30fps) giữa 2 câu đọc sẽ được gộp liền
 * để tránh hiện tượng nhạc nền bị "nhấp nhổm" (pumping) liên tục khi lấy hơi.
 */
const SPEECH_MERGE_GAP_FRAMES = 18;

function buildTimelineMaps(): {
  chapterRanges: Record<ChapterId, FrameRange>;
  sceneRanges: Record<SceneId, SceneFrameRange>;
  mergedSpeech: readonly (readonly [number, number])[];
} {
  const chapterRanges = {} as Record<ChapterId, FrameRange>;
  const sceneRanges = {} as Record<SceneId, SceneFrameRange>;
  const rawSpeech: [number, number][] = [];

  let cursor = 0;
  for (const chapterId of CHAPTER_ORDER) {
    const chapterStart = cursor;
    for (const sceneId of CHAPTER_SCENES[chapterId]) {
      const duration = SCENE_DURATIONS[sceneId];
      const sceneStart = cursor;
      const sceneEnd = sceneStart + duration;
      sceneRanges[sceneId] = {
        chapterId,
        startFrame: sceneStart,
        endFrame: sceneEnd,
        durationInFrames: duration,
      };

      const intervals = SCENE_SPEECH_INTERVALS[sceneId];
      for (let i = 0; i < intervals.length; i++) {
        const [localStart, localEnd] = intervals[i];
        rawSpeech.push([sceneStart + localStart, sceneStart + localEnd]);
      }

      cursor = sceneEnd;
    }

    chapterRanges[chapterId] = {
      startFrame: chapterStart,
      endFrame: cursor,
      durationInFrames: cursor - chapterStart,
    };
  }

  rawSpeech.sort((a, b) => a[0] - b[0]);

  const mergedSpeech: [number, number][] = [];
  for (let i = 0; i < rawSpeech.length; i++) {
    const [start, end] = rawSpeech[i];
    if (mergedSpeech.length === 0) {
      mergedSpeech.push([start, end]);
      continue;
    }
    const prev = mergedSpeech[mergedSpeech.length - 1];
    if (start - prev[1] < SPEECH_MERGE_GAP_FRAMES) {
      prev[1] = Math.max(prev[1], end);
    } else {
      mergedSpeech.push([start, end]);
    }
  }

  return { chapterRanges, sceneRanges, mergedSpeech };
}

const timelineMaps = buildTimelineMaps();

export const CHAPTER_FRAME_RANGES: Readonly<Record<ChapterId, FrameRange>> =
  timelineMaps.chapterRanges;

export const SCENE_FRAME_RANGES: Readonly<Record<SceneId, SceneFrameRange>> =
  timelineMaps.sceneRanges;

export const GLOBAL_SPEECH_INTERVALS: readonly (readonly [number, number])[] =
  timelineMaps.mergedSpeech;

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

function speechIntervalWeight(
  globalFrame: number,
  start: number,
  end: number,
  attackFrames: number,
  holdFrames: number,
  releaseFrames: number
): number {
  const holdEnd = end + holdFrames;
  if (globalFrame >= start && globalFrame <= holdEnd) {
    return 1;
  }
  if (globalFrame >= start - attackFrames && globalFrame < start) {
    return smoothstep((globalFrame - (start - attackFrames)) / attackFrames);
  }
  if (globalFrame > holdEnd && globalFrame < holdEnd + releaseFrames) {
    return smoothstep(1 - (globalFrame - holdEnd) / releaseFrames);
  }
  return 0;
}

/**
 * Trả về trọng số lời bình [0..1] tại `globalFrame` trên timeline tổng 43.204 frame.
 * Sử dụng tìm kiếm nhị phân O(log N) + lookahead attack + hold + smoothstep release
 * để hạ nhạc nền êm trước khi lời bình vào và nâng nhạc nền mượt khi ngắt nhịp/chuyển cảnh.
 */
export function getGlobalSpeechWeight(globalFrame: number, fps: number): number {
  const intervals = GLOBAL_SPEECH_INTERVALS;
  const count = intervals.length;
  if (count === 0) return 0;

  const attackFrames = Math.max(1, Math.round(fps * 0.25));
  const holdFrames = Math.round(fps * 0.18);
  const releaseFrames = Math.max(1, Math.round(fps * 0.65));

  let lo = 0;
  let hi = count - 1;
  let idx = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (intervals[mid][0] <= globalFrame) {
      idx = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  let weight = 0;
  if (idx >= 0) {
    const [s, e] = intervals[idx];
    weight = Math.max(
      weight,
      speechIntervalWeight(globalFrame, s, e, attackFrames, holdFrames, releaseFrames)
    );
  }
  if (idx + 1 < count) {
    const [s, e] = intervals[idx + 1];
    weight = Math.max(
      weight,
      speechIntervalWeight(globalFrame, s, e, attackFrames, holdFrames, releaseFrames)
    );
  }

  return weight;
}

export function resolveBgmSegments(
  specs: readonly BgmSegmentSpec[]
): readonly ResolvedBgmSegment[] {
  return specs.map((spec) => {
    const rawStart = SCENE_FRAME_RANGES[spec.startScene].startFrame - (spec.leadInFrames ?? 0);
    const rawEnd =
      SCENE_FRAME_RANGES[spec.endScene].endFrame +
      (spec.tailOutFrames ?? 0) -
      (spec.endTrimFrames ?? 0);
    const startFrame = Math.max(0, Math.round(rawStart));
    const endFrame = Math.min(MASTER_DURATION_FRAMES, Math.round(rawEnd));
    const durationInFrames = Math.max(1, endFrame - startFrame);

    return {
      id: spec.id,
      label: spec.label,
      src: spec.src,
      startScene: spec.startScene,
      endScene: spec.endScene,
      mood: spec.mood,
      startFrame,
      endFrame,
      durationInFrames,
      baseVolume: spec.baseVolume,
      duckRatio: spec.duckRatio ?? DEFAULT_BGM_DUCK_RATIO,
      fadeInFrames: Math.max(0, Math.round(spec.fadeInFrames ?? DEFAULT_FADE_IN_FRAMES)),
      fadeOutFrames: Math.max(0, Math.round(spec.fadeOutFrames ?? DEFAULT_FADE_OUT_FRAMES)),
      startFrom: Math.max(0, Math.round(spec.startFrom ?? 0)),
      loop: spec.loop ?? true,
    };
  });
}

/**
 * Tính âm lượng tức thời cho 1 đoạn BGM tại `globalFrame`:
 * - Đường cong fade equal-power (`sin(p * π/2)`) giúp crossfade không hụt năng lượng ở giữa.
 * - Tự động ducking êm ái theo lời bình (`getGlobalSpeechWeight`).
 */
export function computeBgmVolume(
  segment: ResolvedBgmSegment,
  globalFrame: number,
  fps: number
): number {
  if (globalFrame < segment.startFrame || globalFrame >= segment.endFrame) {
    return 0;
  }

  const elapsed = globalFrame - segment.startFrame;
  const remaining = segment.endFrame - globalFrame;

  const fadeInGain =
    segment.fadeInFrames > 0
      ? Math.sin(clamp01(elapsed / segment.fadeInFrames) * (Math.PI / 2))
      : 1;

  const fadeOutGain =
    segment.fadeOutFrames > 0
      ? Math.sin(clamp01(remaining / segment.fadeOutFrames) * (Math.PI / 2))
      : 1;

  const envelope = Math.min(fadeInGain, fadeOutGain);
  const speechWeight = getGlobalSpeechWeight(globalFrame, fps);
  const duckGain = 1 - speechWeight * (1 - segment.duckRatio);

  return clamp01(segment.baseVolume * envelope * duckGain);
}

/**
 * Bảng ánh xạ BGM toàn video (phủ trọn 9 chương SC-01..SC-43).
 * Sử dụng duy nhất bản "Lau Tzu Ehru" (`bgm_yt_lau_tzu_ehru.mp3`, YouTube Audio Library — không cần ghi công),
 * đã chuẩn hóa -23.5 LUFS (192kbps, 48kHz, stereo).
 * Chi tiết ghi tại `public/audio/bgm/CREDITS.md`.
 */
export const BGM_SEGMENTS: readonly BgmSegmentSpec[] = [
  {
    id: 'master-bgm-ch00-ch07',
    label: 'Ch00–Ch07 · Lau Tzu Ehru (xuyên suốt tới Tuyết Sơn 1780)',
    src: 'audio/bgm/bgm_yt_lau_tzu_ehru.mp3',
    startScene: 'SC-01',
    endScene: 'SC-39',
    mood: 'Nhị hồ Á Đông nhẹ nhàng xuyên suốt — tắt hẳn cuối SC-39 giữ khoảng lặng đóng băng Tuyết Sơn',
    baseVolume: 0.54,
    fadeInFrames: 24,
    fadeOutFrames: 90,
    leadInFrames: 0,
    tailOutFrames: 0,
    endTrimFrames: 61,
    startFrom: 0,
    loop: true,
  },
  {
    id: 'master-bgm-ch08',
    label: 'Ch08 · Lau Tzu Ehru (Tổng kết & Lời chào kết)',
    src: 'audio/bgm/bgm_yt_lau_tzu_ehru.mp3',
    startScene: 'SC-40',
    endScene: 'SC-43',
    mood: 'Nhị hồ Á Đông lắng đọng tổng kết và kết video',
    baseVolume: 0.54,
    fadeInFrames: 60,
    fadeOutFrames: 90,
    leadInFrames: 0,
    tailOutFrames: 0,
    startFrom: 0,
    loop: true,
  },
];

export const RESOLVED_BGM_SEGMENTS: readonly ResolvedBgmSegment[] =
  resolveBgmSegments(BGM_SEGMENTS);
