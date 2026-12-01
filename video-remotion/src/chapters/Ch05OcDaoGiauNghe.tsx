import React from 'react';
import { AbsoluteFill, Series, interpolate, useCurrentFrame } from 'remotion';
import { SceneFinish } from '../components/SceneFinish';
import { ImpactBloom, strikeZoom } from '../components/CombatFX';
import { combatCue } from '../components/CombatSound';
import { AudioController, isSpeechIntervalActive } from '../components/AudioController';
import { ActionLayer, GroundSweep, ramp, settle } from '../components/ActionChoreography';
import { CharacterRig } from '../components/CharacterRig';
import { CaoXuongDoor, CaoXuongDust } from '../components/CaoXuongDoor';
import { ParallaxStage } from '../components/ParallaxStage';
import { detailFont, titleFont } from '../components/typography';
import { PALM_RECOVERY, PALM_WINDUP, QiAction, qiCues } from '../components/HangLongPalm';
import { cueFrame } from '../config/sceneCues';
import { SCENE_DURATIONS, SCENE_SPEECH_INTERVALS, VIDEO_FPS } from '../config/timings';
import {
  CharacterRimGlow,
  ContourQiAura,
  CrownTitleBadge,
  FloatingPortraitBadge,
  ImpactFrameFlash,
  InkBrushIntroCard,
  KeywordCallout,
  ParchmentCard,
  RubberStamp,
  SceneTransitionOverlay,
  StepProgressPill,
  SvgPropShowcase,
  WoodenSkillPlaque,
} from './shared';

const Inscription: React.FC<{ clarity: number; compact?: boolean }> = ({ clarity, compact }) => {
  const nodes = [[61, 124], [130, 88], [155, 152], [112, 220], [184, 242], [226, 182], [282, 210], [311, 133], [361, 165]];
  return (
    <svg width={compact ? 500 : 700} height={compact ? 528 : 740} viewBox="0 0 420 444"
      style={{ position: 'absolute', left: compact ? 1010 : 610, top: compact ? 269 : 130 }}>
      <path d="M35 55l27-26 286-12 36 41 6 332-27 35-317-7-21-27z" fill="#675548" stroke="#2f231f" strokeWidth={7} />
      <path d="M53 65l310-16 4 344-312 7z" fill="#806951" opacity={0.7} />
      <g fill="#e9ce9f" fontFamily="serif" fontWeight={700} fontSize={35} opacity={1 - clarity}>
        <text x="78" y="110">趙客縵胡纓</text>
        <text x="78" y="174">吳鉤霜雪明</text>
        <text x="78" y="238">銀鞍照白馬</text>
        <text x="78" y="302">颯沓如流星</text>
      </g>
      <g opacity={(1 - clarity) * 0.9} fontFamily={detailFont} fontSize={18} fill="#fff0cd">
        {[117, 180, 245, 307].map((y, i) => (
          <g key={y}>
            <path d={`M106 ${y}q111 15 169-15`} stroke="#a9493a" fill="none" strokeWidth={2.8} />
            <text x={200} y={y + 26} transform={`rotate(${i % 2 ? 4 : -5} 200 ${y + 26})`}>
              {['chú giải kiếm ý', 'biến chiêu', 'giải văn tự', 'chú giải đường kiếm'][i]}
            </text>
          </g>
        ))}
      </g>
      <g opacity={clarity}>
        <polyline points={nodes.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#f7d586" strokeWidth={3.5}
          pathLength="1" strokeDasharray={1} strokeDashoffset={1 - clarity} />
        {nodes.map(([x, y], i) => <path key={x} d={`M${x} ${y}q15 -18 21 -4q-4 8-12 2q-9-4 -16 8`}
          fill="none" stroke="#fde3a3" strokeWidth={6} strokeLinecap="round" opacity={clarity >= i / nodes.length ? 1 : 0.22} />)}
      </g>
    </svg>
  );
};

const Scene27ChivalrousIsland: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-27'];
  const questionAt = cueFrame('SC-27', 'Có một câu hỏi rất thú vị', 390);
  const islandAt = cueFrame('SC-27', 'Câu trả lời của Kim Dung', 725);
  const mastersAt = cueFrame('SC-27', 'hai vị Long Mộc Đảo Chủ', 990);
  const readingAt = cueFrame('SC-27', 'dán mắt vào từng chữ Hán', Math.round(dur * 0.72));
  const question = frame >= questionAt && frame < islandAt;
  const reading = frame >= readingAt;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-27.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_gong_open.wav', frame: 8, volume: 0.46 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: mastersAt + 18, volume: 0.2 },
          { src: 'audio/sfx/sfx_page_turn.wav', frame: readingAt, volume: 0.28 },
        ]}
      />

      <ParallaxStage layerMode="plate" slug="thach-that-bia-da-duoc-lua-master" particleType="embers" particleCount={28}
        particleIntensity={0.53}
        zoom={reading ? ramp(frame, [readingAt, dur], [1.05, 1.19], settle)
          : question ? ramp(frame, [questionAt, islandAt], [1.10, 1.24]) : ramp(frame, [0, islandAt], [1.005, 1.07])}
        transformOrigin={question ? '705px 675px' : '955px 540px'}>
        {reading ? <Inscription clarity={0} />
          : question ? (
            <>
              <CharacterRig slug="thach-pha-thien" archetype="youth" x={660} yStand={921} scale={1.10}
                expression="neutral" action="idle" showFaceFx={false} />
              <Inscription clarity={0} compact />
            </>
          ) : (
            <>
              <FloatingPortraitBadge slug="long-dao-chu" name="Long Đảo Chủ" subtitle="Hiệp Khách Đảo" x={740} y={540} appearFrame={mastersAt} />
              <FloatingPortraitBadge slug="moc-dao-chu" name="Mộc Đảo Chủ" subtitle="24 thạch thất Lý Bạch" x={1180} y={540} appearFrame={mastersAt + 11} />
            </>
          )}
      </ParallaxStage>
      <KeywordCallout
        text="Hiệp Khách Hành · Hiệp Khách Đảo"
        frame={frame}
        startFrame={5}
        endFrame={questionAt}
      />
      <InkBrushIntroCard
        startFrame={questionAt + 6}
        endFrame={islandAt - 4}
        eyebrow="Vì sao là ngoại lệ?"
        name="Thạch Phá Thiên"
        subtitle="Ngoại lệ duy nhất giữa thời mạt pháp"
        stampText="HIỆP KHÁCH HÀNH"
        align="left"
        top={98}
      />
      <KeywordCallout text="24 thạch thất · Thơ Lý Bạch"
        frame={frame} startFrame={mastersAt} endFrame={readingAt} />
      <RubberStamp
        text="24 THẠCH THẤT"
        startFrame={mastersAt + 18}
        endFrame={readingAt}
        x={960}
        y={325}
        angle={-4}
        size="lg"
      />
      <SceneTransitionOverlay mode="push-bar" startFrame={0} durationInFrames={16} />
    </AbsoluteFill>
  );
};

const Scene28ShiPotian: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-28'];
  const speech = SCENE_SPEECH_INTERVALS['SC-28'];
  const talking = isSpeechIntervalActive(frame, speech);
  const unlock = cueFrame('SC-28', 'những con nòng nọc và đường kinh mạch', 205);
  const release = cueFrame('SC-28', 'tuyệt thế thần công Thái Huyền Kinh', unlock + 92) + 13;
  const collapse = cueFrame('SC-28', 'thạch thất nổ tung', Math.round(dur * 0.85));
  const collapseShake = frame >= collapse && frame <= collapse + 54 ? Math.sin(frame * 4.2) * (1 - (frame - collapse) / 54) * 8 : 0;
  const clarity = interpolate(frame, [unlock, release], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const age = frame - release;
  const inCharge = age >= -PALM_WINDUP && age <= PALM_RECOVERY;
  const inCloseup = age < -PALM_WINDUP;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-28.wav"
        totalDurationFrames={dur}
        sfxCues={[
          ...qiCues(release, 0.42),
          { src: 'audio/sfx/sfx_fire_collapse.wav', frame: collapse, volume: 0.8 },
          { src: 'audio/sfx/sfx_ch00_stone_3.wav', frame: collapse + 15, volume: 0.26 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: collapse + 18, volume: 0.2 },
          combatCue('debris', collapse + 9, 0.29),
        ]}
      />

      <ParallaxStage layerMode="plate" slug="thach-that-bia-da-duoc-lua-master" shakeX={collapseShake}
        zoom={inCloseup ? 1.12 : 1.025 + Math.max(strikeZoom(age, 0.142), strikeZoom(frame - collapse, 0.115))}
        transformOrigin="820px 677px" particleType="embers" particleCount={24}>
        {inCloseup ? <Inscription clarity={clarity} /> : (
          <>
            {frame < collapse && <Inscription clarity={clarity} compact />}
            <CharacterRimGlow x={606} y={943} ringAt={release} color="#F6D27A99" active={inCharge}>
              <ContourQiAura
                x={606}
                yStand={943}
                scale={1.12}
                tone="ember"
                variant="taixuan_vortex"
                active={inCharge}
                intensity={1.3}
                seed="sc28-tpt"
              >
                {inCharge ? (
                  <QiAction age={age} slug="thach-pha-thien" archetype="youth" mode="circulation"
                    x={606} yStand={943} scale={1.12} />
                ) : <CharacterRig slug="thach-pha-thien" archetype="youth" x={606} yStand={943} scale={1.12}
                  expression="surprised" action="idle" talking={talking} showFaceFx={false} />}
              </ContourQiAura>
            </CharacterRimGlow>
            <CrownTitleBadge
              text="Thạch Phá Thiên"
              x={606}
              y={410}
              startFrame={release - PALM_WINDUP}
              endFrame={dur - 12}
              tone="gold"
            />
          </>
        )}
        <ActionLayer>
          <ImpactBloom x={1120} y={794} age={frame - collapse} color="#E6B77C" radius={166} strength={0.83} />
          <GroundSweep age={frame - collapse - 3} x={1105} y={949} color="#D8B083" />
          <GroundSweep age={frame - collapse - 10} x={1450} y={912} color="#AC896F" />
        </ActionLayer>
      </ParallaxStage>

      <WoodenSkillPlaque
        text="THÁI HUYỀN KINH"
        subtext="Kinh mạch tự khai thông · Không câu nệ văn tự"
        startFrame={release - PALM_WINDUP + 5}
        endFrame={collapse + 55}
        top={116}
      />
      <RubberStamp
        text="VÔ TỰ CHÂN KINH"
        startFrame={collapse + 18}
        endFrame={dur}
        x={1240}
        y={380}
        angle={-5}
        size="lg"
      />
      <ImpactFrameFlash frame={frame} impactAt={collapse} duration={3} x={1120} y={700} />

    </AbsoluteFill>
  );
};

const Scene29LianchengJue: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-29'];
  const editAt = cueFrame('SC-29', 'cố tình xuyên tạc Đường Thi Kiếm Pháp', 290);
  const snowAt = cueFrame('SC-29', 'kho báu', Math.round(dur * 0.68));
  const cutToSnow = frame >= snowAt;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-29.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_page_turn.wav', frame: editAt, volume: 0.64 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: editAt + 24, volume: 0.2 },
          { src: 'audio/sfx/sfx_blizzard_wind.wav', frame: snowAt, volume: 0.63 },
        ]}
      />

      {!cutToSnow ? (
        <ParallaxStage layerMode="plate" slug="nen-toi-trung-bay-bao-khi">
          <SvgPropShowcase src="dao-cu/sach-lien-thanh-quyet.svg" x={580} y={500} width={290} height={310} appearFrame={40} label="Đường Thi ➔ Thảng Thi Kiếm Pháp" />
          <SvgPropShowcase src="dao-cu/ruong-kho-bau.svg" x={1300} y={520} width={320} height={280} appearFrame={220} label="Kho báu tẩm kịch độc" />
        </ParallaxStage>
      ) : (
        <ParallaxStage layerMode="plate" slug="chan-nui-tuyet-co-tung" variant="night" particleType="snow" particleCount={70}>
          <CharacterRig slug="dich-van" archetype="youth" x={580} yStand={950} scale={1.06} expression="sad" action="shiver" showFaceFx={false} />
          <CrownTitleBadge
            text="Địch Vân"
            x={580}
            y={422}
            startFrame={snowAt + 8}
            endFrame={dur - 12}
            tone="navy"
          />
        </ParallaxStage>
      )}

      <KeywordCallout
        text="Thầy giấu nghề — Trò phản thầy — Kho báu tẩm độc"
        frame={frame}
        startFrame={360}
        endFrame={880}
        accentColor="#D6B2F2"
      />
      {frame >= editAt && frame < editAt + 160 && (
        <div style={{ position: 'absolute', top: 270, left: 840, width: 910, zIndex: 41, pointerEvents: 'none' }}>
          <ParchmentCard accentBarColor="#B8352A" style={{ padding: '32px 36px 26px', textAlign: 'center' }}>
            <RubberStamp
              text="THẦY GIẤU NGHỀ · XUYÊN TẠC"
              startFrame={editAt + 24}
              endFrame={editAt + 160}
              x={700}
              y={32}
              angle={-5}
              size="sm"
            />
            <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', font: `610 42px ${titleFont}`, marginTop: 14 }}>
              <span style={{ textDecoration: frame > editAt + 20 ? 'line-through #a94138' : undefined }}>Đường Thi</span>
              <span style={{ color: '#9D6B4E', fontSize: 34 }}>➔</span>
              <span style={{ color: '#a94138', opacity: frame > editAt + 20 ? 1 : 0 }}>Thảng Thi</span>
            </div>
            <svg width="804" height="125" viewBox="0 0 804 125" style={{ marginTop: 8 }}>
              <path d="M92 98Q206 9 334 40T710 37" stroke="#55745a" strokeWidth="6" fill="none" />
              {frame > editAt + 37 && <path d="M92 98Q206 9 334 40T710 103" stroke="#a94138" strokeWidth="6" strokeDasharray="12 7" fill="none" />}
            </svg>
          </ParchmentCard>
        </div>
      )}
      <InkBrushIntroCard
        startFrame={1240}
        endFrame={1680}
        eyebrow="Liên Thành Quyết"
        name="Địch Vân"
        subtitle="Chẳng bao giờ truyền võ cho người đời nữa"
        stampText="THUNG LŨNG TUYẾT"
        align="right"
        top={240}
      />
    </AbsoluteFill>
  );
};

const Scene30GaochangDesert: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-30'];
  const speech = SCENE_SPEECH_INTERVALS['SC-30'];
  const talking = isSpeechIntervalActive(frame, speech);
  const doorAt = cueFrame('SC-30', 'Lý Văn Tú bước vào mật thất', Math.round(dur * 0.47));
  const itemsAt = cueFrame('SC-30', 'sách văn hóa', doorAt + 70);
  const musicBookAt = cueFrame('SC-30', 'nhạc phổ', itemsAt + 21);
  const boardAt = cueFrame('SC-30', 'cờ vây', musicBookAt + 18);
  const inChamber = frame >= doorAt;
  const doorAge = frame - doorAt;
  const approach = ramp(doorAge, [23, 75], [0, 1], settle);

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-30.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_blizzard_wind.wav', frame: 0, volume: 0.17, durationInFrames: doorAt, loop: true, fadeInFrames: 20, fadeOutFrames: 26 },
          { src: 'audio/sfx/sfx_cao_xuong_door.wav', frame: doorAt + 2, volume: 0.52, durationInFrames: 48, fadeOutFrames: 6 },
          { src: 'audio/sfx/sfx_page_turn.wav', frame: itemsAt + 3, volume: 0.43 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: boardAt + 22, volume: 0.22 },
        ]}
      />

      {inChamber ? (
        <ParallaxStage layerMode="plate" slug="mat-that-cao-xuong" showFxLayer={false}
          plateFilter="brightness(.91) saturate(.83)"
          zoom={1.01 + 0.11 * ramp(frame, [itemsAt, itemsAt + 72], [0, 1], settle)} transformOrigin="1060px 760px"
          ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 62% 67%,transparent 47%,#281d2e40)' }} />}>
          <CharacterRig slug="ly-van-tu" archetype="female" x={480 + 142 * approach} yStand={947}
            scale={1.05} expression={frame < itemsAt + 32 && frame >= itemsAt ? 'surprised' : 'sad'}
            action={doorAge >= 23 && doorAge < 75 ? 'walk' : 'idle'} stateStartFrame={doorAt + 23} showFaceFx={false} />
          <CrownTitleBadge
            text="Lý Văn Tú"
            x={480 + 142 * approach}
            y={420}
            startFrame={doorAt + 42}
            endFrame={dur - 12}
            tone="jade"
          />
          <SvgPropShowcase src="dao-cu/sach-co-cao-xuong.svg" x={982} y={767}
            width={183} height={141} appearFrame={itemsAt} label="Sách văn hóa" />
          <SvgPropShowcase src="dao-cu/nhac-pho-cao-xuong.svg" x={1193} y={767}
            width={190} height={141} appearFrame={musicBookAt} label="Nhạc phổ" />
          <SvgPropShowcase src="dao-cu/ban-co-vay-va-am-tra.svg" x={1478} y={741}
            width={287} height={219} appearFrame={boardAt} label="Cờ vây" />
          <CaoXuongDust age={doorAge} />
        </ParallaxStage>
      ) : (
        <ParallaxStage layerMode="plate" slug="thanh-co-sa-mac-tay-vuc-master" panX={interpolate(frame, [0, dur], [-20, 20])}>
          <CharacterRig slug="ly-van-tu" archetype="female" x={620} yStand={950} scale={1.06} expression="sad" action="idle" talking={talking} showFaceFx={false} />
          <CrownTitleBadge
            text="Lý Văn Tú"
            x={620}
            y={420}
            startFrame={18}
            endFrame={doorAt - 16}
            tone="jade"
          />
          <SvgPropShowcase src="dao-cu/ban-do-cao-xuong.svg" x={980} y={480} width={240} height={200} appearFrame={120} label="Bản đồ Cao Xương" />
          <FloatingPortraitBadge slug="to-pho" name="Tô Phổ" subtitle="Thảo nguyên Cáp Tát Khắc" x={1380} y={490} appearFrame={180} />
        </ParallaxStage>
      )}
      {doorAge >= -16 && doorAge < 42 && <CaoXuongDoor age={doorAge} />}
      <InkBrushIntroCard
        startFrame={20}
        endFrame={280}
        eyebrow="Bạch Mã Khiếu Tây Phong"
        name="Lý Văn Tú"
        subtitle="Truy tìm di tích cổ Cao Xương nơi sa mạc Tây Vực"
        stampText="TÂY VỰC"
        align="right"
        top={106}
      />
      <RubberStamp
        text="KHÔNG PHẢI VÕ CÔNG · LÀ VĂN HÓA"
        startFrame={boardAt + 22}
        x={1180}
        y={320}
        angle={-4}
        size="md"
      />

    </AbsoluteFill>
  );
};

const Chapter05ProgressPill: React.FC = () => {
  const frame = useCurrentFrame();
  const s1End = SCENE_DURATIONS['SC-27'];
  const s2End = s1End + SCENE_DURATIONS['SC-28'];
  const s3End = s2End + SCENE_DURATIONS['SC-29'];

  let activeStep = 1;
  let stepLabel = 'HIỆP KHÁCH ĐẢO';
  let portraitSlug = 'thach-pha-thien';
  let hidden = false;

  if (frame < s1End) {
    activeStep = 1;
    stepLabel = 'HIỆP KHÁCH ĐẢO';
    portraitSlug = 'thach-pha-thien';
  } else if (frame < s2End) {
    const lf = frame - s1End;
    const collapse = cueFrame('SC-28', 'thạch thất nổ tung', Math.round(SCENE_DURATIONS['SC-28'] * 0.85));
    activeStep = 2;
    stepLabel = 'THÁI HUYỀN KINH';
    portraitSlug = 'thach-pha-thien';
    hidden = lf >= collapse - 4 && lf < collapse + 65;
  } else if (frame < s3End) {
    activeStep = 3;
    stepLabel = 'LIÊN THÀNH QUYẾT';
    portraitSlug = 'dich-van';
  } else {
    activeStep = 4;
    stepLabel = 'CAO XƯƠNG';
    portraitSlug = 'ly-van-tu';
  }

  return (
    <StepProgressPill
      portraitSlug={portraitSlug}
      totalSteps={4}
      activeStep={activeStep}
      stepLabel={stepLabel}
      hidden={hidden}
    />
  );
};

export const Ch05OcDaoGiauNghe: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#1E1B22' }}>
    <Series>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-27']} name="SC-27 · Hiệp Khách Đảo" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-27">
          <Scene27ChivalrousIsland />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-28']} name="SC-28 · Thái Huyền Kinh" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-28">
          <Scene28ShiPotian />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-29']} name="SC-29 · Liên Thành Quyết" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-29">
          <Scene29LianchengJue />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-30']} name="SC-30 · Bạch Mã Khiếu Tây Phong" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-30">
          <Scene30GaochangDesert />
        </SceneFinish>
      </Series.Sequence>
    </Series>
    <Chapter05ProgressPill />
  </AbsoluteFill>
);
