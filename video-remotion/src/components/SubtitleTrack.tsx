import React from 'react';
import { useCurrentFrame } from 'remotion';
import { detailFont } from './typography';

export interface SubtitleUtterance {
  text: string;
  startFrame: number;
  endFrame: number;
  chapterStartFrame?: number;
  chapterEndFrame?: number;
  sceneId?: string;
  speaker?: string;
}

export interface SubtitleTrackProps {
  /** Array of timed utterances (from src/config/subtitles/ch0X.ts) */
  utterances: readonly SubtitleUtterance[];
  /** Optional frame offset when utterances are relative to a parent chapter or scene */
  frameOffset?: number;
  /** Use chapterStartFrame/chapterEndFrame instead of scene-local startFrame/endFrame */
  useChapterFrames?: boolean;
  /** Toggle visibility */
  visible?: boolean;
}

/**
 * Phụ đề vùng an toàn 80%:
 * X = 192..1728 px (width = 1536 px)
 * Y = 900..968 px (height = 68 px, không vượt quá 972 px)
 */
export const SubtitleTrack: React.FC<SubtitleTrackProps> = ({
  utterances,
  frameOffset = 0,
  useChapterFrames = false,
  visible = true,
}) => {
  const frame = useCurrentFrame();
  if (!visible || utterances.length === 0) return null;

  const lookupFrame = frame + frameOffset;
  const active = utterances.find((u) => {
    const start = useChapterFrames ? (u.chapterStartFrame ?? u.startFrame) : u.startFrame;
    const end = useChapterFrames ? (u.chapterEndFrame ?? u.endFrame) : u.endFrame;
    return lookupFrame >= start && lookupFrame < end;
  });

  if (!active || !active.text.trim()) return null;

  const charCount = active.text.trim().length;
  const fontSize = charCount > 68 ? 24 : charCount > 52 ? 26 : 28;

  return (
    <div
      style={{
        position: 'absolute',
        left: 192,
        top: 876,
        width: 1536,
        height: 92,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth: 1460,
          maxHeight: 92,
          padding: '8px 26px',
          borderRadius: 10,
          backgroundColor: 'rgba(30, 27, 34, 0.78)',
          border: '1.5px solid rgba(216, 177, 114, 0.55)',
          color: '#FBF1DF',
          fontSize,
          lineHeight: 1.24,
          fontWeight: 600,
          textAlign: 'center',
          fontFamily: detailFont,
          letterSpacing: 0.2,
          textShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
          overflow: 'hidden',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
