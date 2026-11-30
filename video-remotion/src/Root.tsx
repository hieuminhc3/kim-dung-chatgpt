import React from 'react';
import { Composition } from 'remotion';
import { Ch00ColdOpen } from './chapters/Ch00ColdOpen';
import { Ch01VietNuKiem } from './chapters/Ch01VietNuKiem';
import { Ch02ThienLong } from './chapters/Ch02ThienLong';
import { Ch03XaDieuThanDieu } from './chapters/Ch03XaDieuThanDieu';
import { Ch04YThienTieuNgao } from './chapters/Ch04YThienTieuNgao';
import { Ch05OcDaoGiauNghe } from './chapters/Ch05OcDaoGiauNghe';
import { Ch06DaiBacLocDinh } from './chapters/Ch06DaiBacLocDinh';
import { Ch07TuyetSonPhiHo } from './chapters/Ch07TuyetSonPhiHo';
import { Ch08TongKet } from './chapters/Ch08TongKet';
import { CharacterStatePreview, PREVIEW_TOTAL_FRAMES } from './compositions/CharacterStatePreview';
import { CuuAmChanKinhScene, CUU_AM_TOTAL_FRAMES } from './compositions/CuuAmChanKinhScene';
import { MasterVideo } from './compositions/MasterVideo';
import { DEFAULT_FPS } from './config/characterAnimations';
import { CHAPTER_DURATIONS, MASTER_DURATION_FRAMES } from './config/timings';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MasterVideo"
        component={MasterVideo}
        durationInFrames={MASTER_DURATION_FRAMES}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ch00ColdOpen"
        component={Ch00ColdOpen}
        durationInFrames={CHAPTER_DURATIONS.Ch00ColdOpen}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ch01VietNuKiem"
        component={Ch01VietNuKiem}
        durationInFrames={CHAPTER_DURATIONS.Ch01VietNuKiem}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ch02ThienLong"
        component={Ch02ThienLong}
        durationInFrames={CHAPTER_DURATIONS.Ch02ThienLong}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ch03XaDieuThanDieu"
        component={Ch03XaDieuThanDieu}
        durationInFrames={CHAPTER_DURATIONS.Ch03XaDieuThanDieu}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ch04YThienTieuNgao"
        component={Ch04YThienTieuNgao}
        durationInFrames={CHAPTER_DURATIONS.Ch04YThienTieuNgao}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ch05OcDaoGiauNghe"
        component={Ch05OcDaoGiauNghe}
        durationInFrames={CHAPTER_DURATIONS.Ch05OcDaoGiauNghe}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ch06DaiBacLocDinh"
        component={Ch06DaiBacLocDinh}
        durationInFrames={CHAPTER_DURATIONS.Ch06DaiBacLocDinh}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ch07TuyetSonPhiHo"
        component={Ch07TuyetSonPhiHo}
        durationInFrames={CHAPTER_DURATIONS.Ch07TuyetSonPhiHo}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ch08TongKet"
        component={Ch08TongKet}
        durationInFrames={CHAPTER_DURATIONS.Ch08TongKet}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="CuuAmChanKinhScene"
        component={CuuAmChanKinhScene}
        durationInFrames={CUU_AM_TOTAL_FRAMES}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="CharacterStatePreview"
        component={CharacterStatePreview}
        durationInFrames={PREVIEW_TOTAL_FRAMES}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
