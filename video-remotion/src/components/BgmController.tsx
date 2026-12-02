import React from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import {
  CHAPTER_FRAME_RANGES,
  RESOLVED_BGM_SEGMENTS,
  computeBgmVolume,
  type ResolvedBgmSegment,
} from '../config/bgmTrack';
import { MASTER_DURATION_FRAMES, type ChapterId } from '../config/timings';

/**
 * Context đánh dấu rằng composition hiện tại đang được lồng bên trong `MasterVideo`
 * (nơi lớp BGM tổng đã chạy xuyên suốt). Khi `true`, mọi `<BgmController mode="chapter" />`
 * nằm bên trong từng chapter `Ch00..Ch08` sẽ tự động bỏ qua để tuyệt đối không phát trùng 2 lớp BGM.
 */
export const MasterBgmContext = React.createContext<boolean>(false);

export interface BgmControllerProps {
  /**
   * - `'master'`: chạy toàn bộ các phân đoạn BGM trên timeline tổng (MasterVideo).
   * - `'chapter'`: chỉ chạy các phân đoạn BGM giao với `chapterId` khi mở/render độc lập từng chương.
   */
  mode?: 'master' | 'chapter';
  /** Bắt buộc khi `mode === 'chapter'` */
  chapterId?: ChapterId;
  /** Danh sách segment tùy chọn (mặc định dùng `RESOLVED_BGM_SEGMENTS`) */
  segments?: readonly ResolvedBgmSegment[];
  /** Hệ số âm lượng tổng toàn cục cho lớp BGM (mặc định 1.0) */
  masterGain?: number;
}

export const BgmController: React.FC<BgmControllerProps> = ({
  mode = 'master',
  chapterId,
  segments = RESOLVED_BGM_SEGMENTS,
  masterGain = 1.0,
}) => {
  const { fps } = useVideoConfig();
  const insideMaster = React.useContext(MasterBgmContext);

  if (mode === 'chapter' && insideMaster) {
    return null;
  }

  let windowStart = 0;
  let windowEnd = MASTER_DURATION_FRAMES;

  if (mode === 'chapter') {
    if (!chapterId) {
      return null;
    }
    const range = CHAPTER_FRAME_RANGES[chapterId];
    windowStart = range.startFrame;
    windowEnd = range.endFrame;
  }

  const activeSegments = segments.filter(
    (seg) => seg.endFrame > windowStart && seg.startFrame < windowEnd
  );

  if (activeSegments.length === 0) {
    return null;
  }

  return (
    <>
      {activeSegments.map((seg) => {
        const relativeFrom = seg.startFrame - windowStart;
        const clampedEnd = Math.min(seg.endFrame, windowEnd);
        const seqDuration = Math.max(1, clampedEnd - seg.startFrame);
        const firstVisibleCompositionFrame = Math.max(0, relativeFrom);
        const volumeFrameBaseGlobal = windowStart + firstVisibleCompositionFrame;

        return (
          <Sequence
            key={seg.id}
            name={`BGM · ${seg.label}`}
            from={relativeFrom}
            durationInFrames={seqDuration}
            premountFor={relativeFrom > 0 ? Math.min(fps, relativeFrom) : undefined}
          >
            <Audio
              src={staticFile(seg.src)}
              loop={seg.loop}
              loopVolumeCurveBehavior="extend"
              trimBefore={seg.startFrom > 0 ? seg.startFrom : undefined}
              volume={(clipFrame) => {
                const globalFrame = volumeFrameBaseGlobal + clipFrame;
                return computeBgmVolume(seg, globalFrame, fps) * masterGain;
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};

export const MasterBgmProvider: React.FC<
  React.PropsWithChildren<{
    segments?: readonly ResolvedBgmSegment[];
    masterGain?: number;
  }>
> = ({ children, segments, masterGain }) => (
  <MasterBgmContext.Provider value={true}>
    <BgmController mode="master" segments={segments} masterGain={masterGain} />
    {children}
  </MasterBgmContext.Provider>
);
