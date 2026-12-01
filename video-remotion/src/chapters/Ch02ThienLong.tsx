import React from 'react';
import { AbsoluteFill, Easing, Series, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneFinish } from '../components/SceneFinish';
import { strikeZoom } from '../components/CombatFX';
import { AudioController, isSpeechIntervalActive } from '../components/AudioController';
import { CharacterRig } from '../components/CharacterRig';
import { HangLongPalm, PALM_RECOVERY, PALM_WINDUP, palmShake, QiAction, qiCues } from '../components/HangLongPalm';
import { ParallaxStage } from '../components/ParallaxStage';
import { detailFont, revealText } from '../components/typography';
import { TimelineScroll } from '../components/TimelineScroll';
import { cueFrame } from '../config/sceneCues';
import { SCENE_DURATIONS, SCENE_SPEECH_INTERVALS, VIDEO_FPS } from '../config/timings';
import {
  CharacterRimGlow,
  ContourQiAura,
  CrownTitleBadge,
  FloatingPortraitBadge,
  ImpactFrameFlash,
  InkBrushIntroCard,
  PowerMeterBar,
  RoleSpeechTag,
  RubberStamp,
  SceneTransitionOverlay,
  StepProgressPill,
  WoodenSkillPlaque,
} from './shared';

const sc10Cues = () => ({
  sixAt: cueFrame('SC-10', 'bắn ra sáu luồng kiếm khí', 612),
  absorbAt: cueFrame('SC-10', 'hút trọn nội lực người khác', 742),
  wallAt: cueFrame('SC-10', 'dựng lên một bức tường khí vô hình', 1196),
});

const sc11PalmAt = () => cueFrame('SC-11', 'Hàng Long Thập Bát Chưởng', 558) + 19;

const Scene09MultipolarMap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = SCENE_DURATIONS['SC-09'];
  const zoom = interpolate(frame, [0, dur], [1.0, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const regions = [
    { name: 'Đại Tống', x: 960, y: 475, color: '#783e27', at: cueFrame('SC-09', 'Đại Tống giàu có', 155) },
    { name: 'Đại Liêu', x: 1160, y: 287, color: '#5f432d', at: cueFrame('SC-09', 'Đại Liêu hùng cứ', 210) },
    { name: 'Đại Lý', x: 740, y: 747, color: '#2f544b', at: cueFrame('SC-09', 'Đại Lý sùng Phật', 265) },
    { name: 'Tây Hạ', x: 680, y: 391, color: '#755735', at: cueFrame('SC-09', 'Tây Hạ và Thổ Phồn', 315) },
    { name: 'Thổ Phồn', x: 464, y: 552, color: '#3b5850', at: cueFrame('SC-09', 'Thổ Phồn án ngữ', 338) },
  ];
  const murongAt = cueFrame('SC-09', 'tàn dư Đại Yên', 395);

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-09.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_gong_open.wav', frame: 8, volume: 0.49 },
          { src: 'audio/sfx/sfx_chart_draw.wav', frame: regions[0].at, volume: 0.25 },
        ]}
      />

      <ParallaxStage layerMode="plate" slug="ban-do-lich-su-vung-lanh-tho" overscan zoom={zoom}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          {regions.map(({ name, x, y, color, at }) => {
            const appear = revealText(frame - at, fps * 0.42);
            const pulse = revealText(frame - at, fps * 0.93);
            return (
              <g key={name} transform={`translate(${x} ${y})`} opacity={appear}>
                <circle cy={31} r={15 + 55 * pulse} fill="none" stroke={color} strokeWidth={4.5} opacity={1 - pulse} />
                <circle cy={31} r={7} fill={color} stroke="#ffedbe" strokeWidth={2.5} />
                <rect x={-78} y={-30} width={156} height={46} rx={7} fill={color} stroke="#e0c18d" strokeWidth={2} />
                <text y={3} textAnchor="middle" fill="#fff0ce" fontFamily={detailFont} fontSize={29} fontWeight={710}>{name}</text>
              </g>
            );
          })}
        </svg>

        <FloatingPortraitBadge slug="mo-dung-phuc" name="Mộ Dung Phục" subtitle="Mộng phục quốc Đại Yên"
          x={1440} y={608} size={119} appearFrame={murongAt} />
        <RoleSpeechTag
          badge="MỘ DUNG THỊ"
          name="Mộ Dung Phục"
          quote="Khôi phục Đại Yên!"
          x={1440}
          y={534}
          startFrame={murongAt + 6}
          endFrame={dur - 12}
        />
      </ParallaxStage>

      <InkBrushIntroCard
        startFrame={16}
        endFrame={regions[0].at - 4}
        eyebrow="ĐỊA CHÍNH TRỊ THẾ KỶ XI"
        name="Thế cục Bắc Tống"
        subtitle="Bối cảnh ngũ hùng phân tranh"
        stampText="THIÊN LONG BÁT BỘ"
        align="left"
        top={112}
      />

      <SceneTransitionOverlay mode="push-bar" startFrame={0} durationInFrames={16} />
    </AbsoluteFill>
  );
};

const Scene10QiMastery: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-10'];
  const { sixAt, absorbAt, wallAt } = sc10Cues();
  const techniques = [
    { at: sixAt, start: cueFrame('SC-10', 'Hoàng tộc Đại Lý', 418), label: 'LỤC MẠCH THẦN KIẾM',
      subtext: 'Đoàn Dự · Sáu luồng kiếm khí vô hình',
      slug: 'doan-du', mode: 'six-meridians', archetype: 'youth',
      plate: 'dinh-vien-cau-da-ho-sen', filter: 'brightness(0.78) saturate(0.76)', origin: '760px 698px' },
    { at: absorbAt, start: cueFrame('SC-10', 'Phái Tiêu Dao', 696), label: 'BẮC MINH THẦN CÔNG',
      subtext: 'Đoàn Dự · Hút trọn nội lực trăm sông',
      slug: 'doan-du', mode: 'absorb', archetype: 'youth',
      plate: 'thach-that-bia-da-duoc-lua-master', filter: 'brightness(0.72) saturate(0.62)', origin: '680px 717px' },
    { at: wallAt, start: cueFrame('SC-10', 'Còn tại Tàng Kinh Các', 1051), label: 'TƯỜNG KHÍ BA THƯỚC',
      subtext: 'Vô Danh Thần Tăng · Hóa giải song hùng',
      slug: 'vo-danh-than-tang', mode: 'wall', archetype: 'monk',
      plate: 'san-chua-thieu-lam', filter: 'brightness(0.74) saturate(0.74)', origin: '770px 694px' },
  ] as const;
  const technique = frame >= techniques[2].start ? techniques[2] : frame >= techniques[1].start ? techniques[1] : techniques[0];
  const age = frame - technique.at;
  const showing = age >= -PALM_WINDUP && age < PALM_RECOVERY;
  const glowColor = technique.mode === 'wall' ? '#F6D27A99' : '#8CE2F299';

  return (
    <AbsoluteFill>
      <AudioController voiceoverSrc="audio/voiceover/SC-10.wav"
        totalDurationFrames={dur}
        sfxCues={[
          ...qiCues(sixAt, 0.45), ...qiCues(absorbAt, 0.33), ...qiCues(wallAt, 0.41),
          { src: 'audio/sfx/sfx_temple_bell.wav', frame: wallAt + 7, volume: 0.33 },
        ]} />

      <ParallaxStage layerMode="plate" slug={technique.plate} showFxLayer={false}
        plateFilter={technique.filter}
        transformOrigin={technique.origin}
        zoom={interpolate(age, [-136, -PALM_WINDUP, -5, 5, 42], [1.035, 1.08, 1.18, 1.18, 1.13], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
          + strikeZoom(age, technique.mode === 'wall' ? 0.070 : 0.108)}
        panX={interpolate(age, [-PALM_WINDUP, -2, 7, 35], [0, -12, -12, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
        particleType="mist" particleCount={12} particleIntensity={0.17}
        ambientOverlay={<AbsoluteFill style={{ background: 'linear-gradient(93deg, transparent 27%, #211b2c38 51%, #211b2c93 100%)' }} />}
        {...palmShake(age)}>
        <ContourQiAura
          x={656}
          yStand={932}
          scale={1.15}
          active={showing}
          tone={technique.mode === 'wall' ? 'jade' : 'ice'}
          variant={technique.mode === 'wall' ? 'zen_lotus' : 'six_meridians'}
          intensity={1.12}
          seed={`sc10-${technique.slug}-${technique.mode}`}
        >
          <CharacterRimGlow x={656} y={932} ringAt={technique.at} color={glowColor} active={showing}>
            {showing ? (
              <QiAction age={age} slug={technique.slug} archetype={technique.archetype} mode={technique.mode}
                hasBeard={technique.archetype === 'monk'} x={656} yStand={932} scale={1.15} />
            ) : (
              <CharacterRig slug={technique.slug} archetype={technique.archetype} hasBeard={technique.archetype === 'monk'}
                x={656} yStand={932} scale={1.15} action="idle" expression="neutral" showMotionFx={false} showFaceFx={false} />
            )}
          </CharacterRimGlow>
        </ContourQiAura>
        <CrownTitleBadge
          text="Đoàn Dự"
          x={656}
          y={392}
          startFrame={techniques[0].start}
          endFrame={sixAt - 6}
          tone="navy"
        />
        <CrownTitleBadge
          text="Vô Danh Thần Tăng"
          x={656}
          y={392}
          startFrame={techniques[2].start}
          endFrame={wallAt - 6}
          tone="jade"
        />
      </ParallaxStage>

      <InkBrushIntroCard
        startFrame={10}
        endFrame={techniques[0].start - 4}
        eyebrow="PHÒNG THÍ NGHIỆM NỘI CÔNG"
        name="Nội công Bắc Tống"
        subtitle="Vận hành như nguồn năng lượng siêu nhiên"
        align="right"
        top={245}
      />
      <InkBrushIntroCard
        startFrame={techniques[0].start}
        endFrame={techniques[2].start - 6}
        eyebrow="HOÀNG TỘC ĐẠI LÝ · PHÁI TIÊU DAO"
        name="Đoàn Dự"
        subtitle="Lục Mạch Thần Kiếm · Bắc Minh Thần Công"
        stampText="KIẾM KHÍ SIÊU NHIÊN"
        accentColor="#81C8DC"
        align="right"
        top={245}
      />
      <InkBrushIntroCard
        startFrame={techniques[2].start}
        endFrame={dur - 12}
        eyebrow="TÀNG KINH CÁC · THIẾU LÂM"
        name="Vô Danh Thần Tăng"
        subtitle="Phất nhẹ tay áo hóa giải đòn sấm sét"
        stampText="THẦN CÔNG HỘ THỂ"
        accentColor="#E5B85B"
        align="right"
        top={245}
      />

      <WoodenSkillPlaque
        text={techniques[0].label}
        subtext={techniques[0].subtext}
        startFrame={sixAt - PALM_WINDUP}
        endFrame={sixAt + PALM_RECOVERY + 18}
        x={960}
        top={106}
      />
      <WoodenSkillPlaque
        text={techniques[1].label}
        subtext={techniques[1].subtext}
        startFrame={absorbAt - PALM_WINDUP}
        endFrame={absorbAt + PALM_RECOVERY + 28}
        x={960}
        top={106}
      />
      <WoodenSkillPlaque
        text={techniques[2].label}
        subtext={techniques[2].subtext}
        startFrame={wallAt - PALM_WINDUP}
        endFrame={wallAt + PALM_RECOVERY + 28}
        x={960}
        top={106}
      />

      <ImpactFrameFlash frame={frame} impactAt={sixAt} duration={2} x={790} y={760} accent="#E2F7FF" />
      <ImpactFrameFlash frame={frame} impactAt={wallAt} duration={2} x={790} y={760} accent="#FFF2CE" />
    </AbsoluteFill>
  );
};

const Scene11ShaolinBrothers: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-11'];
  const speech = SCENE_SPEECH_INTERVALS['SC-11'];
  const talking = isSpeechIntervalActive(frame, speech);

  const palmAt = sc11PalmAt();
  const palmAge = frame - palmAt;
  const inPalm = palmAge >= -PALM_WINDUP && palmAge < PALM_RECOVERY;
  const zoom = inPalm ? interpolate(palmAge, [-PALM_WINDUP, -7, 2, PALM_RECOVERY], [1.25, 1.35, 1.35, 1.2]) : 1;
  const brothersHideAt = palmAt - PALM_WINDUP - 4;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-11.wav"
        totalDurationFrames={dur}
        sfxCues={[
          ...qiCues(palmAt, 0.48),
          { src: 'audio/sfx/sfx_dragon_roar.wav', frame: palmAt + 4, volume: 0.37 },
        ]}
      />

      <ParallaxStage
        layerMode="plate"
        slug="san-chua-thieu-lam"
        zoom={zoom + strikeZoom(palmAge, 0.089)}
        transformOrigin="764px 696px"
        {...palmShake(palmAge)}
        particleType="bamboo_leaves"
        particleCount={24}
      >
        {inPalm ? (
          <ContourQiAura x={675} yStand={917} scale={1.13} active tone="gold" variant="dragon_flame" intensity={1.18} seed="sc11-hanglong">
            <HangLongPalm age={palmAge} x={675} yStand={917} scale={1.13} />
          </ContourQiAura>
        ) : (
          <>
            <CharacterRig slug="doan-du" archetype="youth" x={390} yStand={950} scale={1.0} expression="happy" action="idle" showFaceFx={false} />
            <CharacterRig slug="kieu-phong" x={650} yStand={950} scale={1.08}
              expression="neutral" action="talk" talking={talking} handPose="none" showFaceFx={false} />
            <CharacterRig slug="hu-truc" archetype="monk" x={920} yStand={950} scale={1.02} expression="neutral" action="idle" showFaceFx={false} />

            <RoleSpeechTag
              badge="ĐẠI CA"
              name="Kiều Phong"
              x={650}
              y={455}
              startFrame={cueFrame('SC-11', 'Tiêu Phong', 68)}
              endFrame={208}
            />
            <RoleSpeechTag
              badge="TAM ĐỆ"
              name="Đoàn Dự"
              x={390}
              y={485}
              startFrame={cueFrame('SC-11', 'Đoàn Dự', 125)}
              endFrame={208}
            />
            <RoleSpeechTag
              badge="NHỊ ĐỆ"
              name="Hư Trúc"
              x={920}
              y={485}
              startFrame={cueFrame('SC-11', 'Hư Trúc', 142)}
              endFrame={208}
            />

            <CrownTitleBadge text="Đoàn Dự" x={390} y={465} startFrame={210} endFrame={brothersHideAt} tone="navy" />
            <CrownTitleBadge text="Kiều Phong" x={650} y={435} startFrame={210} endFrame={brothersHideAt} tone="gold" />
            <CrownTitleBadge text="Hư Trúc" x={920} y={465} startFrame={210} endFrame={brothersHideAt} tone="jade" />
          </>
        )}
      </ParallaxStage>

      <WoodenSkillPlaque
        text="HÀNG LONG THẬP BÁT CHƯỞNG"
        subtext="Tiêu Phong · Thần kỹ hủy thiên diệt địa"
        startFrame={palmAt - PALM_WINDUP}
        endFrame={dur - 12}
        x={960}
        top={106}
      />

      <ImpactFrameFlash frame={frame} impactAt={palmAt} duration={2} x={820} y={720} accent="#FFF2CE" />
    </AbsoluteFill>
  );
};

const Scene12YanmenPass: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-12'];
  const darkFade = interpolate(frame, [180, dur], [0, 0.36], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-12.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_arrow_snap.wav', frame: 260, volume: 0.9 },
          { src: 'audio/sfx/sfx_blizzard_wind.wav', frame: 340, volume: 0.65 },
        ]}
      />

      <ParallaxStage
        layerMode="plate"
        slug="ai-nhan-mon"
        ambientOverlay={
          <AbsoluteFill style={{ backgroundColor: '#1E1B22', opacity: darkFade, pointerEvents: 'none' }} />
        }
      >
        <CharacterRig
          slug="kieu-phong"
          archetype="male"
          x={760}
          yStand={950}
          scale={1.06}
          expression="sad"
          action="hold"
          propType="broken_arrow"
          showProp
          showFaceFx={false}
        />
        <CharacterRig slug="hu-truc" archetype="monk" x={1220} yStand={950} scale={1.02} flipX expression="fearful" action="startle" stateStartFrame={240} showFaceFx={false} />
        <CharacterRig slug="doan-du" archetype="youth" x={1440} yStand={950} scale={1.02} flipX expression="sad" action="idle" showFaceFx={false} />
        <CrownTitleBadge text="Kiều Phong" x={760} y={445} startFrame={28} endFrame={dur - 16} tone="crimson" />
      </ParallaxStage>

      <InkBrushIntroCard
        startFrame={20}
        endFrame={445}
        eyebrow="1093 · BI KỊCH NHẠN MÔN QUAN"
        name="Kiều Phong"
        subtitle="Dùng mũi tên gãy đổi hòa bình cho bá tánh"
        align="left"
        top={114}
        accentColor="#E5B85B"
      />

      <RubberStamp
        text="ĐỨT GÃY TRUYỀN THỪA"
        startFrame={260}
        endFrame={dur - 12}
        x={1480}
        y={230}
        size="lg"
        angle={-5}
      />
    </AbsoluteFill>
  );
};

const Scene13JingkangDrop: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-13'];
  const dropFrame = 560;
  const activePower = frame >= dropFrame ? 2 : frame >= 428 ? 4 : frame >= 160 ? 8 : 12;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-13.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_fire_collapse.wav', frame: dropFrame - 20, volume: 0.85 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: dropFrame, volume: 0.92 },
        ]}
      />

      <TimelineScroll
        title="Từ Bắc Tống đến Nam Tống"
        dynasties={[
          { label: 'Bắc Tống', startX: 160, endX: 1080, color: '#55708A' },
          { label: 'Nam Tống', startX: 1088, endX: 1760, color: '#7D6A54' },
        ]}
        milestones={[
          {
            id: 'sc13-dd',
            year: 'Lục Mạch ➔ Nhất Dương Chỉ',
            title: 'Đoàn Dự',
            x: 420,
            portraitSlug: 'doan-du',
            appearFrame: 30,
          },
          {
            id: 'sc13-ht',
            year: 'Quy ẩn Linh Thứu',
            title: 'Hư Trúc',
            x: 780,
            portraitSlug: 'hu-truc',
            appearFrame: 120,
            fadeOutStartFrame: 280,
            fadeOutEndFrame: 500,
          },
          {
            id: 'sc13-1127',
            year: '1127',
            title: 'Tĩnh Khang chi sỉ',
            caption: 'Bắc Tống diệt vong',
            x: 1084,
            accentColor: '#B83B2E',
            appearFrame: dropFrame - 10,
          },
        ]}
      />

      <RubberStamp
        text="1127 · TĨNH KHANG CHI SỈ"
        startFrame={dropFrame}
        endFrame={dur - 12}
        x={960}
        y={178}
        size="lg"
        angle={-3}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 72,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 44,
          pointerEvents: 'none',
        }}
      >
        <PowerMeterBar
          label={frame >= dropFrame ? 'NỘI LỰC BẮC TỐNG · ĐỨT ĐOẠN' : 'ĐỈNH CAO NỘI LỰC BẮC TỐNG'}
          totalSegments={12}
          activeSegments={activePower}
          startFrame={20}
          accentColor={frame >= dropFrame ? '#B8352A' : '#C29023'}
        />
      </div>
    </AbsoluteFill>
  );
};

const CH02_STEPS = [
  { id: 'SC-09', label: '1: THẾ CỤC', portraitSlug: 'mo-dung-phuc', accentColor: '#9D6B4E' },
  { id: 'SC-10', label: '2: NỘI LỰC', portraitSlug: 'doan-du', accentColor: '#2B5B84' },
  { id: 'SC-11', label: '3: TAM HUYNH ĐỆ', portraitSlug: 'kieu-phong', accentColor: '#C29023' },
  { id: 'SC-12', label: '4: NHẠN MÔN', portraitSlug: 'kieu-phong', accentColor: '#B8352A' },
  { id: 'SC-13', label: '5: TĨNH KHANG', portraitSlug: 'doan-du', accentColor: '#B8352A' },
] as const;

export const Ch02ThienLong: React.FC = () => {
  const frame = useCurrentFrame();
  const sc09Dur = SCENE_DURATIONS['SC-09'];
  const sc10Dur = SCENE_DURATIONS['SC-10'];
  const sc11Dur = SCENE_DURATIONS['SC-11'];
  const sc12Dur = SCENE_DURATIONS['SC-12'];

  const sc10Start = sc09Dur;
  const sc11Start = sc10Start + sc10Dur;
  const sc12Start = sc11Start + sc11Dur;
  const sc13Start = sc12Start + sc12Dur;

  const activeIndex =
    frame >= sc13Start ? 4 :
    frame >= sc12Start ? 3 :
    frame >= sc11Start ? 2 :
    frame >= sc10Start ? 1 : 0;

  let hidden = false;
  if (activeIndex === 1) {
    const local = frame - sc10Start;
    const { sixAt, absorbAt, wallAt } = sc10Cues();
    hidden = [sixAt, absorbAt, wallAt].some(
      (at) => local >= at - PALM_WINDUP && local < at + PALM_RECOVERY,
    );
  } else if (activeIndex === 2) {
    const local = frame - sc11Start;
    const palmAt = sc11PalmAt();
    hidden = local >= palmAt - PALM_WINDUP && local < palmAt + PALM_RECOVERY;
  }

  const currentStep = CH02_STEPS[activeIndex];

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E1B22' }}>
      <Series>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-09']} name="SC-09 · Bản đồ Bắc Tống" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-09">
            <Scene09MultipolarMap />
          </SceneFinish>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-10']} name="SC-10 · Nội công thời Bắc Tống" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-10">
            <Scene10QiMastery />
          </SceneFinish>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-11']} name="SC-11 · Tam huynh đệ ở Thiếu Lâm" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-11">
            <Scene11ShaolinBrothers />
          </SceneFinish>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-12']} name="SC-12 · Nhạn Môn Quan" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-12">
            <Scene12YanmenPass />
          </SceneFinish>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-13']} name="SC-13 · Tĩnh Khang" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-13">
            <Scene13JingkangDrop />
          </SceneFinish>
        </Series.Sequence>
      </Series>

      <StepProgressPill
        portraitSlug={currentStep.portraitSlug}
        totalSteps={5}
        activeStep={activeIndex + 1}
        stepLabel={currentStep.label}
        accentColor={currentStep.accentColor}
        hidden={hidden}
      />
    </AbsoluteFill>
  );
};
