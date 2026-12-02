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
 * Bảng ánh xạ BGM toàn video (9 chương, 19 phân đoạn phủ trọn SC-01..SC-43).
 * Tất cả 14 file MP3 kiếm hiệp Á Đông trong `public/audio/bgm/` đã chuẩn hóa -23.5 LUFS (192kbps, 48kHz, stereo).
 * Bản quyền & credit ghi tại `public/audio/bgm/CREDITS.md`.
 */
export const BGM_SEGMENTS: readonly BgmSegmentSpec[] = [
  // Ch00 · Cold Open & Nghịch lý Kim Dung (0..3789)
  {
    id: 'ch00-cold-open',
    label: 'Ch00 · Mở màn Cung Ngô & Tuyết Sơn',
    src: 'audio/bgm/bgm_wuxia2_guzheng_pipa.mp3',
    startScene: 'SC-01',
    endScene: 'SC-02',
    mood: 'Cổ tranh/tỳ bà dồn dập mở màn',
    baseVolume: 0.58,
    fadeInFrames: 12,
    fadeOutFrames: 40,
    tailOutFrames: 20,
    startFrom: 0,
    loop: true,
  },
  {
    id: 'ch00-host-studio',
    label: 'Ch00 · Host Studio mở đầu',
    src: 'audio/bgm/bgm_taohua.mp3',
    startScene: 'SC-03',
    endScene: 'SC-04',
    mood: 'Cổ phong ấm áp (Host Studio)',
    baseVolume: 0.52,
    fadeInFrames: 40,
    fadeOutFrames: 50,
    leadInFrames: 20,
    tailOutFrames: 25,
    startFrom: 0,
    loop: true,
  },

  // Ch01 · Việt Nữ Kiếm (3789..7630)
  {
    id: 'ch01-viet-nu-kiem',
    label: 'Ch01 · Việt Nữ Kiếm',
    src: 'audio/bgm/bgm_yt_sao_meo.mp3',
    startScene: 'SC-05',
    endScene: 'SC-08',
    mood: 'Sáo trúc cổ đại Việt Nữ Kiếm',
    baseVolume: 0.58,
    fadeInFrames: 50,
    fadeOutFrames: 50,
    leadInFrames: 25,
    tailOutFrames: 25,
    startFrom: 0,
    loop: true,
  },

  // Ch02 · Thiên Long Bát Bộ (7630..12034)
  {
    id: 'ch02-bac-tong',
    label: 'Ch02 · Bắc Tống hào hùng',
    src: 'audio/bgm/bgm_wuxia.mp3',
    startScene: 'SC-09',
    endScene: 'SC-11',
    mood: 'Giao hưởng Bắc Tống hào hùng',
    baseVolume: 0.56,
    fadeInFrames: 50,
    fadeOutFrames: 50,
    leadInFrames: 25,
    tailOutFrames: 25,
    startFrom: 0,
    loop: true,
  },
  {
    id: 'ch02-nhan-mon-quan',
    label: 'Ch02 · Nhạn Môn Quan & Tĩnh Khang',
    src: 'audio/bgm/bgm_yt_lau_tzu_ehru.mp3',
    startScene: 'SC-12',
    endScene: 'SC-13',
    mood: 'Nhị hồ bi thương Nhạn Môn Quan',
    baseVolume: 0.56,
    fadeInFrames: 50,
    fadeOutFrames: 50,
    leadInFrames: 25,
    tailOutFrames: 25,
    startFrom: 0,
    loop: true,
  },

  // Ch03 · Xạ Điêu & Thần Điêu (12034..17770)
  {
    id: 'ch03-thao-nguyen',
    label: 'Ch03 · Xạ Điêu & Thần Điêu',
    src: 'audio/bgm/bgm_twilight_gallop.mp3',
    startScene: 'SC-14',
    endScene: 'SC-17',
    mood: 'Thảo nguyên phóng khoáng & bi hùng',
    baseVolume: 0.56,
    fadeInFrames: 50,
    fadeOutFrames: 40,
    leadInFrames: 25,
    tailOutFrames: 20,
    startFrom: 0,
    loop: true,
  },
  {
    id: 'ch03-tuong-duong',
    label: 'Ch03 · Lò rèn & Đêm Tương Dương',
    src: 'audio/bgm/bgm_yt_lau_tzu_ehru.mp3',
    startScene: 'SC-18',
    endScene: 'SC-19',
    mood: 'Nhị hồ bi tráng Lò rèn & Tương Dương',
    baseVolume: 0.48,
    fadeInFrames: 40,
    fadeOutFrames: 40,
    leadInFrames: 20,
    tailOutFrames: 20,
    startFrom: 450,
    loop: true,
  },
  {
    id: 'ch03-host-midpoint',
    label: 'Ch03 · Host Studio nhịp giữa video',
    src: 'audio/bgm/bgm_taohua.mp3',
    startScene: 'SC-20',
    endScene: 'SC-20',
    mood: 'Host Studio nhịp phân tích giữa video',
    baseVolume: 0.5,
    fadeInFrames: 40,
    fadeOutFrames: 50,
    leadInFrames: 20,
    tailOutFrames: 25,
    startFrom: 450,
    loop: true,
  },

  // Ch04 · Ỷ Thiên & Tiếu Ngạo (17770..23969)
  {
    id: 'ch04-vo-dang-y-thien',
    label: 'Ch04 · Võ Đang & Ỷ Thiên',
    src: 'audio/bgm/bgm_shenxian.mp3',
    startScene: 'SC-21',
    endScene: 'SC-23',
    mood: 'Thanh thoát đạo quán Võ Đang / Ỷ Thiên',
    baseVolume: 0.55,
    fadeInFrames: 50,
    fadeOutFrames: 40,
    leadInFrames: 25,
    tailOutFrames: 20,
    startFrom: 0,
    loop: true,
  },
  {
    id: 'ch04-host-minh',
    label: 'Ch04 · Host Studio chuyển triều Minh',
    src: 'audio/bgm/bgm_taohua.mp3',
    startScene: 'SC-24',
    endScene: 'SC-24',
    mood: 'Host Studio dẫn chuyển triều Minh',
    baseVolume: 0.5,
    fadeInFrames: 40,
    fadeOutFrames: 40,
    leadInFrames: 20,
    tailOutFrames: 20,
    startFrom: 900,
    loop: true,
  },
  {
    id: 'ch04-tieu-ngao',
    label: 'Ch04 · Độc Cô Cửu Kiếm & Hắc Mộc Nhai',
    src: 'audio/bgm/bgm_wuxia2_guzheng_pipa.mp3',
    startScene: 'SC-25',
    endScene: 'SC-26',
    mood: 'Cầm/tỳ bà sắc bén Tiếu Ngạo & Quỳ Hoa',
    baseVolume: 0.54,
    fadeInFrames: 40,
    fadeOutFrames: 50,
    leadInFrames: 20,
    tailOutFrames: 25,
    startFrom: 900,
    loop: true,
  },

  // Ch05 · Ốc đảo giấu nghề (23969..29136)
  {
    id: 'ch05-oc-dao',
    label: 'Ch05 · Hiệp Khách Đảo & Ngoại biên',
    src: 'audio/bgm/bgm_eastern_thought.mp3',
    startScene: 'SC-27',
    endScene: 'SC-30',
    mood: 'Á Đông huyền bí, u trầm ngoại biên',
    baseVolume: 0.56,
    fadeInFrames: 50,
    fadeOutFrames: 50,
    leadInFrames: 25,
    tailOutFrames: 25,
    startFrom: 0,
    loop: true,
  },

  // Ch06 · Đại bác & Lộc Đỉnh Ký (29136..34405)
  {
    id: 'ch06-dai-bac-1644',
    label: 'Ch06 · Ninh Viễn & Giáp Thân 1644',
    src: 'audio/bgm/bgm_wuxia2.mp3',
    startScene: 'SC-31',
    endScene: 'SC-32',
    mood: 'Trống trận & sụp đổ 1644',
    baseVolume: 0.56,
    fadeInFrames: 50,
    fadeOutFrames: 40,
    leadInFrames: 25,
    tailOutFrames: 20,
    startFrom: 0,
    loop: true,
  },
  {
    id: 'ch06-loc-dinh-ky',
    label: 'Ch06 · Uyên Ương Đao & Lộc Đỉnh Ký',
    src: 'audio/bgm/bgm_folk_chinese.mp3',
    startScene: 'SC-33',
    endScene: 'SC-35',
    mood: 'Hóm hỉnh, lanh lảnh Lộc Đỉnh Ký',
    baseVolume: 0.52,
    fadeInFrames: 40,
    fadeOutFrames: 50,
    leadInFrames: 20,
    tailOutFrames: 25,
    startFrom: 0,
    loop: true,
  },

  // Ch07 · Tuyết Sơn Phi Hồ (34405..38659)
  {
    id: 'ch07-can-long',
    label: 'Ch07 · Thư Kiếm & Đại hội Chưởng môn',
    src: 'audio/bgm/bgm_spirit_steeds.mp3',
    startScene: 'SC-36',
    endScene: 'SC-37',
    mood: 'Uy nghiêm trầm lắng thời Càn Long',
    baseVolume: 0.55,
    fadeInFrames: 50,
    fadeOutFrames: 50,
    leadInFrames: 25,
    tailOutFrames: 25,
    startFrom: 0,
    loop: true,
  },
  {
    id: 'ch07-tuyet-son',
    label: 'Ch07 · Tuyết Sơn 1780 (tắt trước đóng băng)',
    src: 'audio/bgm/bgm_ishikari_lore.mp3',
    startScene: 'SC-38',
    endScene: 'SC-39',
    mood: 'Tiêu/đàn lạnh lẽo Tuyết Sơn — tắt hẳn tại SC-39 local 1223 (Ch07 local 4193) giữ khoảng lặng đóng băng',
    baseVolume: 0.56,
    fadeInFrames: 50,
    fadeOutFrames: 90,
    leadInFrames: 25,
    tailOutFrames: 0,
    endTrimFrames: 61,
    startFrom: 0,
    loop: true,
  },

  // Ch08 · Tổng kết (38659..43204)
  {
    id: 'ch08-bon-quy-luat',
    label: 'Ch08 · Cuộn trục & Bốn quy luật',
    src: 'audio/bgm/bgm_wuxia3_healing.mp3',
    startScene: 'SC-40',
    endScene: 'SC-41',
    mood: 'Motif kết lắng đọng tổng kết 4 quy luật',
    baseVolume: 0.54,
    fadeInFrames: 60,
    fadeOutFrames: 50,
    leadInFrames: 0,
    tailOutFrames: 25,
    startFrom: 0,
    loop: true,
  },
  {
    id: 'ch08-quan-hung-montage',
    label: 'Ch08 · Cao trào Montage Quần hùng',
    src: 'audio/bgm/bgm_wuxia3.mp3',
    startScene: 'SC-42',
    endScene: 'SC-42',
    mood: 'Cao trào giao hưởng Quần hùng (cùng motif Wuxia3)',
    baseVolume: 0.64,
    fadeInFrames: 50,
    fadeOutFrames: 50,
    leadInFrames: 25,
    tailOutFrames: 25,
    startFrom: 0,
    loop: true,
  },
  {
    id: 'ch08-loi-ket',
    label: 'Ch08 · Chữ Hiệp & Lời chào kết',
    src: 'audio/bgm/bgm_wuxia3_healing.mp3',
    startScene: 'SC-43',
    endScene: 'SC-43',
    mood: 'Lắng dần Chữ Hiệp & lời chào kết Host',
    baseVolume: 0.5,
    fadeInFrames: 50,
    fadeOutFrames: 90,
    leadInFrames: 25,
    tailOutFrames: 0,
    startFrom: 1800,
    loop: true,
  },
];

export const RESOLVED_BGM_SEGMENTS: readonly ResolvedBgmSegment[] =
  resolveBgmSegments(BGM_SEGMENTS);
