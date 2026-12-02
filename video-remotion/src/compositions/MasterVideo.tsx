import React from 'react';
import { AbsoluteFill, Series } from 'remotion';
import { MasterBgmProvider } from '../components/BgmController';
import { Ch00ColdOpen } from '../chapters/Ch00ColdOpen';
import { Ch01VietNuKiem } from '../chapters/Ch01VietNuKiem';
import { Ch02ThienLong } from '../chapters/Ch02ThienLong';
import { Ch03XaDieuThanDieu } from '../chapters/Ch03XaDieuThanDieu';
import { Ch04YThienTieuNgao } from '../chapters/Ch04YThienTieuNgao';
import { Ch05OcDaoGiauNghe } from '../chapters/Ch05OcDaoGiauNghe';
import { Ch06DaiBacLocDinh } from '../chapters/Ch06DaiBacLocDinh';
import { Ch07TuyetSonPhiHo } from '../chapters/Ch07TuyetSonPhiHo';
import { Ch08TongKet } from '../chapters/Ch08TongKet';
import { CHAPTER_DURATIONS, VIDEO_FPS } from '../config/timings';

export const MasterVideo: React.FC = () => {
  return (
    <MasterBgmProvider>
      <AbsoluteFill style={{ backgroundColor: '#1E1B22' }}>
        <Series>
          <Series.Sequence durationInFrames={CHAPTER_DURATIONS.Ch00ColdOpen} name="00 · Mở đầu" premountFor={VIDEO_FPS}>
            <Ch00ColdOpen />
          </Series.Sequence>
          <Series.Sequence durationInFrames={CHAPTER_DURATIONS.Ch01VietNuKiem} name="01 · Việt Nữ Kiếm" premountFor={VIDEO_FPS}>
            <Ch01VietNuKiem />
          </Series.Sequence>
          <Series.Sequence durationInFrames={CHAPTER_DURATIONS.Ch02ThienLong} name="02 · Thiên Long Bát Bộ" premountFor={VIDEO_FPS}>
            <Ch02ThienLong />
          </Series.Sequence>
          <Series.Sequence durationInFrames={CHAPTER_DURATIONS.Ch03XaDieuThanDieu} name="03 · Xạ Điêu và Thần Điêu" premountFor={VIDEO_FPS}>
            <Ch03XaDieuThanDieu />
          </Series.Sequence>
          <Series.Sequence durationInFrames={CHAPTER_DURATIONS.Ch04YThienTieuNgao} name="04 · Ỷ Thiên và Tiếu Ngạo" premountFor={VIDEO_FPS}>
            <Ch04YThienTieuNgao />
          </Series.Sequence>
          <Series.Sequence durationInFrames={CHAPTER_DURATIONS.Ch05OcDaoGiauNghe} name="05 · Ốc đảo giấu nghề" premountFor={VIDEO_FPS}>
            <Ch05OcDaoGiauNghe />
          </Series.Sequence>
          <Series.Sequence durationInFrames={CHAPTER_DURATIONS.Ch06DaiBacLocDinh} name="06 · Đại bác và Lộc Đỉnh Ký" premountFor={VIDEO_FPS}>
            <Ch06DaiBacLocDinh />
          </Series.Sequence>
          <Series.Sequence durationInFrames={CHAPTER_DURATIONS.Ch07TuyetSonPhiHo} name="07 · Tuyết Sơn Phi Hồ" premountFor={VIDEO_FPS}>
            <Ch07TuyetSonPhiHo />
          </Series.Sequence>
          <Series.Sequence durationInFrames={CHAPTER_DURATIONS.Ch08TongKet} name="08 · Tổng kết" premountFor={VIDEO_FPS}>
            <Ch08TongKet />
          </Series.Sequence>
        </Series>
      </AbsoluteFill>
    </MasterBgmProvider>
  );
};
