import React from 'react';
import { AbsoluteFill, Easing, Img, Series, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ActionLayer, actionEase, actionPose, GroundSweep, ramp, settle, weaponPoint, WeaponTrail, type MotionKey } from '../components/ActionChoreography';
import { SceneFinish } from '../components/SceneFinish';
import { EnergyWake, ImpactBloom, strikeZoom } from '../components/CombatFX';
import { combatCue } from '../components/CombatSound';
import { AudioController, isSpeechIntervalActive } from '../components/AudioController';
import { CharacterRig } from '../components/CharacterRig';
import { ParallaxStage } from '../components/ParallaxStage';
import { TimelineScroll } from '../components/TimelineScroll';
import { cueFrame } from '../config/sceneCues';
import { SCENE_DURATIONS, SCENE_SPEECH_INTERVALS, VIDEO_FPS } from '../config/timings';
import {
  ContourQiAura,
  CrownTitleBadge,
  FloatingPortraitBadge,
  GhostTrailLayer,
  ImpactFrameFlash,
  InkBrushIntroCard,
  PowerMeterBar,
  RoleSpeechTag,
  RubberStamp,
  SceneTransitionOverlay,
  StepProgressPill,
  SvgPropShowcase,
  WoodenSkillPlaque,
} from './shared';

const Scene05SpringAutumn: React.FC = () => {
  const dur = SCENE_DURATIONS['SC-05'];

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-05.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_time_rewind_scroll.wav', frame: 8, volume: 0.85 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: 168, volume: 0.2 },
        ]}
      />

      <TimelineScroll
        title="Việt Nữ Kiếm"
        subtitle="Cuối thời Xuân Thu"
        dynasties={[
          { label: 'Xuân Thu (Ngô – Việt)', startX: 160, endX: 1220, color: '#8A5636' },
          { label: 'Chiến Quốc ➔ Hán', startX: 1228, endX: 1760, color: '#6E5A46' },
        ]}
        milestones={[
          {
            id: 'sc05-ct',
            year: '494 TCN',
            title: 'Việt vương Câu Tiễn',
            caption: 'Nằm gai nếm mật',
            x: 520,
            portraitSlug: 'cau-tien',
            appearFrame: 20,
          },
          {
            id: 'sc05-pl',
            year: '473 TCN',
            title: 'Phạm Lãi',
            caption: 'Tìm thấy A Thanh',
            x: 960,
            portraitSlug: 'pham-lai',
            appearFrame: 95,
          },
        ]}
      >
        <SvgPropShowcase
          src="dao-cu/bo-gai-va-mat-dang.svg"
          x={1420}
          y={504}
          width={182}
          height={134}
          appearFrame={150}
        />
        <RubberStamp
          text="NẰM GAI NẾM MẬT"
          startFrame={168}
          x={1420}
          y={648}
          angle={-4}
          size="md"
        />
      </TimelineScroll>

      <StepProgressPill
        portraitSlug="a-thanh"
        totalSteps={4}
        activeStep={1}
        stepLabel="XUÂN THU"
      />
      <SceneTransitionOverlay mode="push-bar" startFrame={0} durationInFrames={16} />
    </AbsoluteFill>
  );
};

const bambooPlay: MotionKey[] = [
  [-18, 0, 0, 3, 5, -12], [-7, -27, 8, -14, -34, -82],
  [0, 74, -44, 39, -49, 48], [5, 106, -26, 47, -32, 76], [19, 48, 0, 4, 5, -10],
];
const bambooParry: MotionKey[] = [
  [-20, 0, 0, 4, 5, -10], [-7, 13, 13, 28, 22, 57],
  [0, 72, -28, 16, -68, -12], [6, 34, -36, -13, -55, -62], [25, 0, 0, 4, 5, -10],
];

const Scene06BambooForest: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-06'];
  const speech = SCENE_SPEECH_INTERVALS['SC-06'];
  const talking = isSpeechIntervalActive(frame, speech);

  const swingStart = cueFrame('SC-06', 'cầm gậy trúc đùa nghịch', 430);
  const parry = cueFrame('SC-06', 'Chính sự phản xạ hồn nhiên', 551) + 14;
  const formationStart = cueFrame('SC-06', 'Chỉ bằng vài động tác múa trúc', Math.round(dur * 0.72));
  const inFormation = frame >= formationStart;
  const beat = frame >= parry - 20 ? parry : swingStart;
  const parrying = beat === parry;
  const poseAt = (at: number) => {
    const pose = actionPose(at - beat, parrying ? bambooParry : bambooPlay);
    return { x: (parrying ? 668 : 620) + pose.step, yStand: 947 + pose.rise, scale: 1.06,
      archetype: 'female' as const, hand: pose.hand };
  };
  const pose = poseAt(frame);
  const apeHop = ramp(frame - swingStart, [2, 11, 25, 33], [0, -97, 13, 0], actionEase)
    + ramp(frame - parry, [-7, 2, 17, 25], [0, -43, 9, 0], actionEase);
  const apeX = ramp(frame, [swingStart + 2, swingStart + 24, parry - 10, parry + 23], [1085, 1190, 1110, 1170], settle);
  const close = frame >= swingStart - 22 && frame < parry + 34;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-06.wav"
        totalDurationFrames={dur}
        sfxCues={[
          ...[swingStart, parry].map((at) => ({ src: 'audio/sfx/sfx_bamboo_whoosh.wav', frame: at - 2, volume: 0.52 })),
          combatCue('draw', swingStart - 4, 0.18),
          combatCue('wood', parry + 1, 0.21),
          ...[19, 35, 50].map((offset) => ({
            src: 'audio/sfx/sfx_bamboo_whoosh.wav', frame: formationStart + offset, volume: 0.46,
          })),
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: formationStart + 26, volume: 0.18 },
        ]}
      />

      <ParallaxStage
        layerMode="plate"
        slug="rung-truc-nang-suong-master"
        overscan
        zoom={inFormation ? ramp(frame - formationStart, [0, 78], [1.08, 1.035], settle)
          : close ? ramp(frame - beat, [-22, -5, 3, 34], [1.15, 1.24, 1.24, 1.19], settle) + strikeZoom(frame - beat, 0.086)
            : ramp(frame, [0, swingStart - 23], [1.02, 1.09])}
        panX={close && !inFormation ? ramp(frame - parry, [-12, 7, 31], [0, -14, 0], settle) : 0}
        transformOrigin={close && !inFormation ? '914px 741px' : '960px 640px'}
        showFxLayer={false}
        plateFilter="contrast(1.06) saturate(1.08)"
        ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 52% 34%, #ffe8a628, transparent 68%), linear-gradient(0deg, #2338272f, transparent 35%)' }} />}
        particleType="bamboo_leaves"
        particleCount={24}
        particleIntensity={0.53}
      >
        {inFormation ? (
          <>
            {[0, 1, 2, 3, 4].map((index) => {
              const motion = actionPose(frame - formationStart - 19 - index * 8, bambooParry);
              return <CharacterRig key={index} slug="linh-nuoc-viet" x={495 + index * 195 + motion.step * 0.52}
                yStand={910 + (index % 2) * 36 + motion.rise * 0.49} scale={0.74} expression="neutral"
                action="idle" handPose="grip" propType="bamboo_staff" handGesture={motion.hand}
                motionSeed={`viet-drill-${index}`} showProp showMotionFx={false} />;
            })}
            <FloatingPortraitBadge slug="pham-lai" name="Phạm Lãi" x={1570} y={472} size={100} appearFrame={formationStart} />
            <RoleSpeechTag
              badge="TRUYỀN THỤ"
              name="Quân Việt diễn tập"
              x={885}
              y={485}
              startFrame={formationStart + 8}
              endFrame={dur - 15}
            />
            <RubberStamp
              text="HỌC LỎM TRƯỚC CỬA"
              startFrame={formationStart + 26}
              endFrame={dur - 15}
              x={1570}
              y={650}
              angle={-5}
              size="md"
            />
          </>
        ) : (<>
        {/* Đàn dê trắng rìa trái */}
        <Img
          src={staticFile('dao-cu/con-vat/de-trang-a-thanh.png')}
          style={{
            position: 'absolute',
            left: 140,
            top: 720,
            width: 240,
            height: 220,
            objectFit: 'contain',
          }}
        />

        {/* A Thanh nhảy múa cùng Bạch Viên */}
        <ActionLayer>
          <WeaponTrail frame={frame} start={beat - 6} end={beat + 6}
            sample={(at, reach) => weaponPoint(poseAt(at), reach)} reach={208} width={45} color="#aacb83" core="#fff5c6" />
        </ActionLayer>
        <GhostTrailLayer
          active={(frame >= swingStart - 8 && frame <= swingStart + 14) || (frame >= parry - 16 && frame <= parry + 12)}
          lags={[4, 8]}
          renderGhost={(lag) => {
            const gFrame = frame - lag;
            const gPose = poseAt(gFrame);
            return (
              <CharacterRig
                slug="a-thanh"
                archetype="female"
                x={gPose.x}
                yStand={gPose.yStand}
                scale={gPose.scale}
                expression={parrying && gFrame < parry + 10 ? 'surprised' : 'happy'}
                action="idle"
                propType="bamboo_staff"
                handPose="grip"
                showProp
                handGesture={gPose.hand}
                showMotionFx={false}
                showFaceFx={false}
              />
            );
          }}
        />
        <ContourQiAura
          tone="jade"
          variant="bamboo_wind"
          x={pose.x}
          yStand={pose.yStand}
          scale={pose.scale}
          active={(frame >= swingStart - 16 && frame <= swingStart + 26) || (frame >= parry - 18 && frame <= parry + 30)}
          seed="a-thanh-sc06"
        >
          <CharacterRig
            slug="a-thanh"
            archetype="female"
            x={pose.x} yStand={pose.yStand} scale={pose.scale}
            expression={parrying && frame < parry + 10 ? 'surprised' : 'happy'}
            action="idle"
            propType="bamboo_staff"
            handPose="grip"
            showProp
            talking={talking}
            handGesture={pose.hand} showMotionFx={false} showFaceFx={false}
          />
        </ContourQiAura>
        <CrownTitleBadge
          text="A Thanh"
          tone="jade"
          x={pose.x}
          y={pose.yStand - 465 * pose.scale}
          startFrame={175}
          endFrame={swingStart - 16}
        />

        {/* Bạch Viên vượn trắng */}
        <Img
          src={staticFile('dao-cu/con-vat/bach-vien-vuon-trang.png')}
          style={{
            position: 'absolute',
            left: apeX,
            top: 596 + apeHop,
            width: 340,
            height: 360,
            objectFit: 'contain',
            transform: `rotate(${apeHop * 0.11}deg)`,
          }}
        />
        <ActionLayer>
          <GroundSweep age={frame - beat - 5} x={pose.x - 41} y={949} color="#e3d4a1" />
        </ActionLayer>
        </>)}
      </ParallaxStage>

      <InkBrushIntroCard
        startFrame={24}
        endFrame={170}
        eyebrow="473 TCN · NƯỚC VIỆT"
        name="A Thanh"
        subtitle="Thiếu nữ chăn dê nước Việt"
        stampText="VIỆT NỮ KIẾM"
        align="right"
        top={120}
      />
      <ImpactFrameFlash frame={frame} impactAt={parry} duration={2} x={960} y={640} />
      <WoodenSkillPlaque
        text="VÔ CHIÊU THẮNG HỮU CHIÊU"
        subtext="Phản xạ hồn nhiên hòa làm một với thiên địa"
        startFrame={cueFrame('SC-06', 'vô chiêu mà thắng hữu chiêu', 520)}
        endFrame={formationStart - 4}
        x={960}
        top={106}
      />
      <StepProgressPill
        portraitSlug="a-thanh"
        totalSteps={4}
        activeStep={2}
        stepLabel="RỪNG TRÚC"
        hidden={frame >= swingStart - 22 && frame < parry + 34}
      />
    </AbsoluteFill>
  );
};

const Scene07WestShi: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-07'];
  const speech = SCENE_SPEECH_INTERVALS['SC-07'];
  const talking = isSpeechIntervalActive(frame, speech);

  const halt = cueFrame('SC-07', 'A Thanh sững sờ thu trúc lại', 360);
  const strikeFrame = cueFrame('SC-07', 'luồng kiếm khí vô hình', 440);
  const rush = cueFrame('SC-07', 'xông thẳng vào cung Ngô', halt - 64);
  const age = frame - strikeFrame;
  const getPose = (at: number) => {
    const motion = actionPose(at - halt, [
      [rush - halt - 14, -62, 0, 0, 9, -22], [rush - halt + 18, 83, -18, 35, -10, 46],
      [-9, 110, 0, 52, -22, 56], [0, 137, 6, 45, -28, 62], [9, 108, 0, -39, -64, -35],
      [31, 54, 0, -32, -21, -49], [strikeFrame - halt + 33, 54, 0, -32, -21, -49],
      [strikeFrame - halt + 79, -298, 0, -20, 8, -21],
    ]);
    return { x: 538 + motion.step, yStand: 944 + motion.rise, scale: 1.06, archetype: 'female' as const, hand: motion.hand };
  };
  const pose = getPose(frame);
  const origin = weaponPoint(getPose(halt), 212);
  const reaction = actionPose(age, [
    [0, 0, 0, -18, -8, -24], [11, 0, 0, -18, -8, -24], [16, 36, -9, -34, -43, -35],
    [25, 24, 19, -112, -31, -34], [58, 25, 12, -108, -34, -27],
  ]);
  const push = ramp(age, [0, 20, 80], [1.08, 1.35, 1.41], settle);

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-07.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_bamboo_whoosh.wav', frame: halt - 5, volume: 0.36 },
          { src: 'audio/sfx/sfx_qi_wave.wav', frame: strikeFrame, volume: 0.45 },
          combatCue('qi', strikeFrame, 0.17),
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: strikeFrame + 28, volume: 0.18 },
        ]}
      />

      <ParallaxStage layerMode="plate" slug="cung-ngo-ch00" zoom={push}
        transformOrigin={age >= 0 ? '1320px 732px' : '885px 735px'} showFxLayer={false}
        plateFilter="saturate(0.93) contrast(1.06)"
        ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 66% 54%, #faecc833, transparent 64%)' }} />}>
        <ActionLayer>
          <WeaponTrail frame={frame} start={halt - 2} end={halt + 8}
            sample={(at, reach) => weaponPoint(getPose(at), reach)} reach={208} width={30} color="#9dac7c" core="#fff3c1" />
        </ActionLayer>
        <ContourQiAura
          tone="jade"
          variant="bamboo_wind"
          x={pose.x}
          yStand={pose.yStand}
          scale={pose.scale}
          active={frame >= rush - 10 && frame <= strikeFrame + 32}
          seed="a-thanh-sc07"
        >
          <CharacterRig
            slug="a-thanh"
            archetype="female"
            x={pose.x} yStand={pose.yStand} scale={pose.scale}
            expression={frame >= halt ? 'surprised' : 'angry'}
            action="idle" handPose="grip" handGesture={pose.hand} showMotionFx={false} showFaceFx={false}
            propType="bamboo_staff"
            showProp
            talking={talking}
          />
        </ContourQiAura>
        <CrownTitleBadge
          text="A Thanh"
          tone="jade"
          x={pose.x}
          y={pose.yStand - 465 * pose.scale}
          startFrame={30}
          endFrame={rush - 10}
        />

        <CharacterRig
          slug="tay-thi"
          archetype="female"
          x={1340 + reaction.step}
          yStand={947 + reaction.rise}
          scale={1.06}
          flipX
          expression={age >= 20 ? 'sad' : age >= 11 ? 'surprised' : 'neutral'}
          action="idle" handGesture={reaction.hand} handPose={age >= 11 ? 'hold' : 'none'}
          showFaceFx={false}
        />
        <CrownTitleBadge
          text="Tây Thi"
          tone="gold"
          x={1340 + reaction.step}
          y={(947 + reaction.rise) - 465 * 1.06}
          startFrame={halt - 18}
          endFrame={strikeFrame - 12}
        />

        <ActionLayer>
          <EnergyWake from={origin} to={{ x: 1299, y: 837 }} age={age}
            color="#9DCFBD" core="#FFF1CB" speed={13} size={13} bend={31} />
          <EnergyWake from={origin} to={{ x: 1287, y: 850 }} age={age - 3}
            color="#71998D" speed={14} size={6} bend={-21} />
          <ImpactBloom x={1299} y={837} age={age - 12} color="#BBDCCA" radius={67} strength={0.58} />
        </ActionLayer>
      </ParallaxStage>

      <ImpactFrameFlash frame={frame} impactAt={strikeFrame} duration={2} x={1080} y={700} accent="#E8FFF5" />
      <WoodenSkillPlaque
        text="TÂY TỬ PHỦ TÂM"
        subtext="Kiếm khí đầu tiên chấn thương lồng ngực Tây Thi"
        startFrame={cueFrame('SC-07', 'Tây Tử phủ tâm', strikeFrame + 25)}
        endFrame={dur - 20}
        x={960}
        top={106}
      />
      <RubberStamp
        text="KIẾM KHÍ VÔ HÌNH"
        startFrame={strikeFrame + 28}
        endFrame={dur - 20}
        x={960}
        y={252}
        angle={-3}
        size="md"
      />
      <StepProgressPill
        portraitSlug="a-thanh"
        totalSteps={4}
        activeStep={3}
        stepLabel="KIẾM KHÍ"
        hidden={frame >= halt - 12 && frame < strikeFrame + 30}
      />
    </AbsoluteFill>
  );
};

const Scene08ThousandYearGap: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-08'];

  const scrollX = interpolate(frame, [60, dur - 120], [0, 720], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-08.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_time_rewind_scroll.wav', frame: 60, volume: 0.85 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: 260, volume: 0.18 },
        ]}
      />

      <TimelineScroll
        title="Dấu vết Việt Nữ Kiếm"
        scrollX={scrollX}
        dynasties={[
          { label: 'Xuân Thu', startX: 160, endX: 460, color: '#8A5636' },
          { label: 'Hán', startX: 468, endX: 860, color: '#7D6852' },
          { label: 'Đường', startX: 868, endX: 1320, color: '#8E6248' },
          { label: 'Ngũ Đại', startX: 1328, endX: 1680, color: '#6D655E' },
          { label: 'Bắc Tống', startX: 1688, endX: 2480, color: '#55708A' },
        ]}
        milestones={[
          {
            id: 'sc08-at',
            year: '473 TCN',
            title: 'A Thanh',
            caption: 'Không để lại bí kíp',
            x: 340,
            portraitSlug: 'a-thanh',
            appearFrame: 0,
            fadeOutStartFrame: 120,
            fadeOutEndFrame: 320,
          },
          {
            id: 'sc08-hto',
            year: '~1200',
            title: 'Hàn Tiểu Oanh',
            caption: 'Hậu duệ rơi rớt sau 1.500 năm',
            x: 1920,
            portraitSlug: 'han-tieu-oanh',
            appearFrame: 220,
          },
        ]}
        connectors={[
          {
            fromX: 420,
            toX: 1840,
            label: 'Khoảng trống 1.500 năm thất truyền',
            appearFrame: 140,
          },
        ]}
      >
        <RubberStamp
          text="1.500 NĂM THẤT TRUYỀN"
          startFrame={260}
          x={980}
          y={555}
          angle={-3}
          size="md"
        />
        {/* Cờ Thiếu Lâm & Tiêu Dao sáng lên dấu mốc Nội công kinh mạch */}
        <SvgPropShowcase
          src="dao-cu/co-phai-thieu-lam.svg"
          x={1320}
          y={501}
          width={124}
          height={111}
          appearFrame={620}
          label="Thiếu Lâm (Đạt Ma)"
          labelOnPaper
        />
        <SvgPropShowcase
          src="dao-cu/co-phai-toan-chan.svg"
          x={1540}
          y={501}
          width={124}
          height={111}
          appearFrame={680}
          label="Tiêu Dao · Nội công"
          labelOnPaper
        />
      </TimelineScroll>

      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 62,
          transform: 'translateX(-50%)',
          zIndex: 44,
          pointerEvents: 'none',
        }}
      >
        <PowerMeterBar
          label="TRỰC GIÁC TỰ NHIÊN ➔ NỘI CÔNG KINH MẠCH"
          totalSegments={10}
          activeSegments={8}
          startFrame={620}
          accentColor="#7D947A"
          stampText="NỘI CÔNG"
        />
      </div>

      <StepProgressPill
        portraitSlug="a-thanh"
        totalSteps={4}
        activeStep={4}
        stepLabel="THẤT TRUYỀN"
      />
      <SceneTransitionOverlay mode="ink-blot" startFrame={0} durationInFrames={18} />
    </AbsoluteFill>
  );
};

export const Ch01VietNuKiem: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#1E1B22' }}>
    <Series>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-05']} name="SC-05 · Cuối thời Xuân Thu" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-05">
          <Scene05SpringAutumn />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-06']} name="SC-06 · A Thanh và bạch viên" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-06">
          <Scene06BambooForest />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-07']} name="SC-07 · Tây Tử phủ tâm" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-07">
          <Scene07WestShi />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-08']} name="SC-08 · Khoảng trống 1.500 năm" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-08">
          <Scene08ThousandYearGap />
        </SceneFinish>
      </Series.Sequence>
    </Series>
  </AbsoluteFill>
);
