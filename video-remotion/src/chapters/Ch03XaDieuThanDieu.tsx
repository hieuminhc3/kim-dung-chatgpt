import React from 'react';
import { AbsoluteFill, Img, Series, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ActionLayer, actionPose, GroundSweep, handPoint, ramp, settle, weaponPoint, WeaponTrail, type MotionKey } from '../components/ActionChoreography';
import { SceneFinish } from '../components/SceneFinish';
import { ImpactBloom, strikeZoom } from '../components/CombatFX';
import { combatCue } from '../components/CombatSound';
import { AudioController, isSpeechIntervalActive } from '../components/AudioController';
import { CharacterRig } from '../components/CharacterRig';
import { ForgeCloseup, WeaponManuscripts } from '../components/ForgeSecrets';
import { WORKS } from '../components/BookTimeline';
import { cueFrame, cueWordFrames } from '../config/sceneCues';
import { HostStudio } from '../components/HostStudio';
import { PALM_RECOVERY, PALM_WINDUP, palmShake, QiAction, qiCues } from '../components/HangLongPalm';
import { PortraitMedallion } from '../components/PortraitMedallion';
import { StudioTextPanel } from '../components/StudioTextPanel';
import { ParallaxStage } from '../components/ParallaxStage';
import { revealText } from '../components/typography';
import { SCENE_DURATIONS, SCENE_SPEECH_INTERVALS, VIDEO_FPS } from '../config/timings';
import {
  ContourQiAura,
  CrownTitleBadge,
  FloatingPortraitBadge,
  ImpactFrameFlash,
  InkBrushIntroCard,
  KeywordCallout,
  PhantomSilhouettes,
  PowerMeterBar,
  RubberStamp,
  SceneTransitionOverlay,
  StepProgressPill,
  SvgPropShowcase,
  WoodenSkillPlaque,
} from './shared';

const sc15Cues = (dur: number) => ({
  brothersAt: cueFrame('SC-15', 'Song Thủ Hỗ Bác của Chu Bá Thông', dur - 260),
  duanAt: cueFrame('SC-15', 'phóng ra sáu luồng kiếm khí', 575),
  thienAt: cueFrame('SC-15', 'vẫn phóng được chỉ lực', 997),
  quachAt: cueFrame('SC-15', 'Hàng Long Thập Bát Chưởng từ Hồng Thất Công', 1560) + 16,
});

const sc16Cues = () => ({
  strike: cueFrame('SC-16', 'Huyền Thiết Trọng Kiếm', 525) + 15,
  palm: cueFrame('SC-16', 'Ám Nhiên Tiêu Hồn Chưởng', 634) + 17,
});

const sc17Cues = (dur: number) => {
  const throwAt = cueFrame('SC-17', 'Dương Quá phi đá', 160);
  return {
    throwAt,
    hitAt: throwAt + 25,
    summit: cueFrame('SC-17', 'Ngũ Tuyệt thế hệ mới', Math.round(dur * 0.65)),
  };
};

const sc18Cues = () => ({
  openGate: cueFrame('SC-18', 'Năm 1273', 88),
  fictionAt: cueFrame('SC-18', 'Biết trước ngày thành vỡ', 350),
  forge: cueFrame('SC-18', 'đã nung chảy thanh Huyền Thiết Trọng Kiếm', 320),
  exhibit: cueFrame('SC-18', 'Đồ Long Đao và Ỷ Thiên Kiếm', 465),
});

const Scene14MongolSteppe: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-14'];
  const cutToSteppe = frame >= 200;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-14.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_blizzard_wind.wav', frame: 8, volume: 0.7 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: 70, volume: 0.2 },
          { src: 'audio/sfx/sfx_horse_gallop.wav', frame: 205, volume: 0.85 },
        ]}
      />

      {!cutToSteppe ? (
        <ParallaxStage layerMode="plate" slug="noi-that-nha-go-dem-tuyet" particleType="snow" particleCount={35}>
          <FloatingPortraitBadge slug="khau-xu-co" name="Khâu Xứ Cơ" subtitle="Đặt tên Tĩnh – Khang" x={640} y={540} appearFrame={20} />
          <SvgPropShowcase src="dao-cu/giay-chu-tinh-khang.svg" x={1220} y={530} width={360} height={240} appearFrame={45} label="Tĩnh (靖) – Khang (康)" />
        </ParallaxStage>
      ) : (
        <ParallaxStage layerMode="plate" slug="thao-nguyen-mong-co" panX={interpolate(frame, [200, dur], [-30, 30])}>
          <CharacterRig slug="quach-tinh-tre" archetype="male" x={580} yStand={950} scale={1.06} expression="neutral" action="idle" showFaceFx={false} />
          <FloatingPortraitBadge slug="thiet-moc-chan" name="Thiết Mộc Chân" subtitle="Thành Cát Tư Hãn" x={1320} y={500} appearFrame={220} />
        </ParallaxStage>
      )}

      <RubberStamp
        text="TĨNH – KHANG"
        startFrame={70}
        endFrame={198}
        x={1220}
        y={340}
        size="lg"
        angle={-4}
      />

      <InkBrushIntroCard
        startFrame={208}
        endFrame={dur - 12}
        eyebrow="ANH HÙNG XẠ ĐIÊU"
        name="Quách Tĩnh"
        subtitle="Thiếu niên đại mạc trưởng thành nơi thảo nguyên"
        stampText="ĐẠI MẠC"
        align="right"
        top={115}
      />

      <SceneTransitionOverlay mode="push-bar" startFrame={0} durationInFrames={16} />
    </AbsoluteFill>
  );
};

const Scene15FiveGreats: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-15'];
  const speech = SCENE_SPEECH_INTERVALS['SC-15'];
  const talking = isSpeechIntervalActive(frame, speech);
  const { brothersAt, duanAt, thienAt, quachAt } = sc15Cues(dur);
  const techniques = [
    { at: duanAt, slug: 'doan-du', archetype: 'youth', mode: 'six-meridians', label: 'LỤC MẠCH THẦN KIẾM', name: 'Đoàn Dự · Bắc Tống' },
    { at: thienAt, slug: 'nhat-dang', archetype: 'monk', mode: 'single-ray', label: 'NHẤT DƯƠNG CHỈ', name: 'Nhất Đăng · Nam Tống' },
    { at: quachAt, slug: 'quach-tinh-tre', archetype: 'male', mode: 'dragon', label: 'HÀNG LONG THẬP BÁT CHƯỞNG', name: 'Quách Tĩnh · Nam Tống' },
  ] as const;
  const technique = techniques.find(({ at }) => frame >= at - PALM_WINDUP && frame < at + PALM_RECOVERY);

  const fiveGreats = [
    { slug: 'hoang-duoc-su', name: 'Đông Tà', phrase: 'Đông Tà Hoàng Dược Sư' },
    { slug: 'au-duong-phong', name: 'Tây Độc', phrase: 'Tây Độc Âu Dương Phong' },
    { slug: 'nhat-dang', name: 'Nam Đế', phrase: 'Nam Đế Đoàn Trí Hưng' },
    { slug: 'hong-that-cong', name: 'Bắc Cái', phrase: 'Bắc Cái Hồng Thất Công' },
    { slug: 'vuong-trung-duong', name: 'Trung Thần Thông', phrase: 'Trung Thần Thông Vương Trùng Dương' },
  ];

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-15.wav"
        totalDurationFrames={dur}
        sfxCues={[
          ...qiCues(duanAt, 0.43), ...qiCues(thienAt, 0.33), ...qiCues(quachAt, 0.47),
          { src: 'audio/sfx/sfx_dragon_roar.wav', frame: quachAt + 4, volume: 0.30 },
        ]}
      />

      {technique ? (
        <ParallaxStage layerMode="plate" slug="dinh-nui-bien-may-hoang-hon" zoom={1.18 + strikeZoom(frame - technique.at, 0.091)}
          transformOrigin="780px 690px" showFxLayer={false} particleType="mist" particleCount={12} particleIntensity={0.34} {...palmShake(frame - technique.at)}>
          <ContourQiAura
            x={655}
            yStand={925}
            scale={1.14}
            active
            tone={technique.slug === 'quach-tinh-tre' ? 'gold' : technique.slug === 'nhat-dang' ? 'jade' : 'ice'}
            variant={technique.slug === 'quach-tinh-tre' ? 'mountain_qi' : technique.slug === 'nhat-dang' ? 'zen_lotus' : 'six_meridians'}
            intensity={1.15}
            seed={`sc15-${technique.slug}`}
          >
            <QiAction age={frame - technique.at} slug={technique.slug} archetype={technique.archetype}
              mode={technique.mode} x={655} yStand={925} scale={1.14} />
          </ContourQiAura>
          <WoodenSkillPlaque
            text={technique.label}
            subtext={technique.name}
            startFrame={technique.at - PALM_WINDUP}
            endFrame={technique.at + PALM_RECOVERY}
            x={960}
            top={114}
          />
        </ParallaxStage>
      ) : (
        <ParallaxStage layerMode="plate" slug="dinh-nui-bien-may-hoang-hon" showFxLayer={false} particleType="mist" particleCount={18} particleIntensity={0.38}>
          {frame < duanAt && fiveGreats.map((fg, i) => {
            const angle = (i / 5 - 0.25) * Math.PI * 2;
            const cx = 960 + Math.cos(angle) * 260;
            const cy = 375 + Math.sin(angle) * 155;
            return (
              <FloatingPortraitBadge
                key={fg.slug}
                slug={fg.slug}
                name={fg.name}
                x={cx}
                y={cy}
                size={92}
                appearFrame={cueFrame('SC-15', fg.phrase, 30 + i * 25)}
              />
            );
          })}

          {frame >= duanAt && frame < thienAt + 115 && (
            <>
              <FloatingPortraitBadge slug="doan-du" name="Lục Mạch Thần Kiếm" x={720} y={320} size={122} appearFrame={duanAt} />
              <FloatingPortraitBadge slug="nhat-dang" name="Nhất Dương Chỉ" x={1200} y={320} size={122} appearFrame={thienAt} />
            </>
          )}
          <FloatingPortraitBadge slug="chu-ba-thong" name="Song Thủ Hỗ Bác" subtitle="Chu Bá Thông" x={960} y={335} size={130} appearFrame={brothersAt} />

          <CharacterRig slug="quach-tinh-tre" archetype="male" x={580} yStand={950} scale={1.06} expression="neutral" action="talk" talking={talking} showFaceFx={false} />
          <CharacterRig slug="hoang-dung-tre" archetype="female" x={1320} yStand={950} scale={1.06} flipX expression="happy" action="idle" propType="bamboo_staff" showFaceFx={false} />
          <CrownTitleBadge text="Quách Tĩnh" x={580} y={452} startFrame={1085} endFrame={quachAt - PALM_WINDUP - 6} tone="gold" />
          <CrownTitleBadge text="Hoàng Dung" x={1320} y={452} startFrame={1085} endFrame={quachAt - PALM_WINDUP - 6} tone="jade" />
        </ParallaxStage>
      )}

      {!technique && (
        <RubberStamp
          text="HOA SƠN NGŨ TUYỆT"
          startFrame={62}
          endFrame={duanAt - PALM_WINDUP - 6}
          x={960}
          y={132}
          size="lg"
          angle={-3}
        />
      )}

      <ImpactFrameFlash frame={frame} impactAt={quachAt} duration={2} x={795} y={725} accent="#FFF2CE" />
    </AbsoluteFill>
  );
};

const Scene16ReturnOfCondor: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-16'];
  const { strike, palm } = sc16Cues();
  const palmAge = frame - palm;
  const palmShot = palmAge >= -PALM_WINDUP;
  const isCliff = frame < 255 || palmShot;
  const swordShot = frame >= strike - 60 && !palmShot;
  const swordKeys: MotionKey[] = [
    [-60, -21, 3, 15, 7, 87], [-44, 0, 10, -12, -26, 24],
    [-20, -36, 18, -44, -71, -78], [-8, -18, 10, -26, -83, -83],
    [0, 102, -5, 46, -15, 57], [2, 102, -5, 46, -15, 57], [7, 156, 13, 66, 2, 101],
    [21, 145, 21, 50, 10, 106], [46, 104, 0, 20, 15, 83],
  ];
  const ironAt = (at: number) => {
    const pose = actionPose(at - strike, swordKeys);
    return { x: 593 + pose.step, yStand: 948 + pose.rise, scale: 1.12, archetype: 'male' as const, hand: pose.hand };
  };
  const iron = ironAt(frame);
  const shake = palmShot ? palmShake(palmAge) : { shakeX: Math.sin(frame * 2.3) * ramp(frame - strike, [4, 6, 17], [0, 8, 0]) };
  const docCoOpacity = 0.28 * revealText(frame - 45, 24);
  const longNuOpacity = 0.26 * revealText(palmAge + PALM_WINDUP, 18);

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-16.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_bamboo_whoosh.wav', frame: strike - 3, volume: 0.5 },
          { src: 'audio/sfx/sfx_ch00_stone_2.wav', frame: strike + 6, volume: 0.52 },
          combatCue('draw', strike - 5, 0.25),
          combatCue('debris', strike + 6, 0.19),
          ...qiCues(palm, 0.43),
        ]}
      />

      <ParallaxStage
        layerMode="plate"
        slug={isCliff ? 'vach-da-suong-may-tuyet-tinh' : 'chan-nui-tuyet-co-tung'}
        showFxLayer={false}
        zoom={palmShot ? ramp(palmAge, [-PALM_WINDUP, 0, 66], [1.32, 1.44, 1.36], settle)
          : swordShot ? 1.27 + strikeZoom(frame - strike, 0.12) : ramp(frame, [0, 460], [1.025, 1.11])}
        transformOrigin={palmShot ? '822px 731px' : swordShot ? '955px 765px' : '960px 674px'}
        plateFilter={palmShot ? 'saturate(0.60) contrast(1.13) brightness(0.84)' : 'contrast(1.07)'}
        ambientOverlay={<AbsoluteFill style={{ background: palmShot
          ? 'radial-gradient(ellipse at 51% 67%, #b1cce227, #25263752 94%)'
          : 'linear-gradient(0deg, #31374632, transparent 36%)' }} />}
        {...shake}
        particleIntensity={palmShot ? 0.25 : 0.45}
        particleType={isCliff ? 'mist' : 'snow'}
        particleCount={42}
      >
        {isCliff && frame < 255 && (
          <PhantomSilhouettes opacity={docCoOpacity} tone="cyan">
            <CharacterRig
              slug="phong-thanh-duong"
              archetype="male"
              x={1280}
              yStand={920}
              scale={1.06}
              flipX
              expression="neutral"
              action="idle"
              showMotionFx={false}
            />
          </PhantomSilhouettes>
        )}

        {palmShot ? (
          <>
            <PhantomSilhouettes opacity={longNuOpacity} tone="cyan">
              <CharacterRig
                slug="tieu-long-nu"
                archetype="female"
                x={1260}
                yStand={925}
                scale={1.04}
                flipX
                expression="sad"
                action="idle"
                showMotionFx={false}
              />
            </PhantomSilhouettes>
            <ContourQiAura x={608} yStand={950} scale={1.15} active tone="violet" variant="heavy_surge" intensity={1.15} seed="sc16-sorrow">
              <QiAction age={palmAge} slug="duong-qua" mode="sorrow" x={608} yStand={950} scale={1.15} />
            </ContourQiAura>
          </>
        ) : (<>
          <ActionLayer>
            <WeaponTrail frame={frame} start={strike - 9} end={strike + 8}
              sample={(at, reach) => weaponPoint(ironAt(at), reach)} reach={208} width={75} color="#8d9dad" core="#edf0ec" decay={14} />
          </ActionLayer>
          <ContourQiAura x={iron.x} yStand={iron.yStand} scale={iron.scale} active={swordShot} tone="ice" variant="heavy_surge" intensity={1.15} seed="sc16-duongqua">
            <CharacterRig
              slug="duong-qua"
              archetype="male"
              x={iron.x} yStand={iron.yStand} scale={iron.scale}
              expression={swordShot ? 'angry' : 'sad'}
              action="idle" handPose={frame >= 255 ? 'grip' : 'none'} handGesture={iron.hand} showMotionFx={false} showFaceFx={false}
              propType="heavy_iron_sword"
              showProp={frame >= 255}
            />
          </ContourQiAura>
          {frame >= 255 && (
            <CharacterRig
              slug="tieu-long-nu"
              archetype="female"
              x={swordShot ? 1395 : 1300}
              yStand={950}
              scale={1.06}
              flipX
              expression="neutral"
              action="idle"
              showFaceFx={false}
            />
          )}
          <CrownTitleBadge text="Dương Quá" x={iron.x} y={435} startFrame={260} endFrame={strike - 62} tone="navy" />
          <CrownTitleBadge text="Tiểu Long Nữ" x={1300} y={455} startFrame={260} endFrame={strike - 62} tone="jade" />
          <ActionLayer>
            <GroundSweep age={frame - strike - 5} x={744} y={954} color="#d9e4e7" />
            <ImpactBloom {...weaponPoint(ironAt(strike + 6), 212)} age={frame - strike - 6}
              color="#BCD7E3" radius={74} strength={0.69} />
          </ActionLayer>
        </>)}
      </ParallaxStage>

      <KeywordCallout text="Kiếm Mộ · Độc Cô Cầu Bại" frame={frame} startFrame={100} endFrame={255} top={136} />
      <WoodenSkillPlaque
        text="HUYỀN THIẾT TRỌNG KIẾM"
        subtext="Trọng kiếm vô phong, đại xảo bất công"
        startFrame={strike - 31}
        endFrame={palm - PALM_WINDUP}
        x={960}
        top={114}
      />
      <WoodenSkillPlaque
        text="ÁM NHIÊN TIÊU HỒN CHƯỞNG"
        subtext="Dương Quá · Nỗi đau chia ly mười sáu năm"
        startFrame={palm - PALM_WINDUP}
        endFrame={dur - 8}
        x={960}
        top={114}
      />
      <ImpactFrameFlash frame={frame} impactAt={palm} duration={3} x={740} y={760} accent="#DCEAF5" />
    </AbsoluteFill>
  );
};

const Scene17Xiangyang1259: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-17'];
  const { throwAt, hitAt, summit } = sc17Cues(dur);
  const poseAt = (at: number) => {
    const pose = actionPose(at - throwAt, [
      [-34, 0, 0, -9, 8, -22], [-10, -28, 14, -48, -60, -58],
      [0, 71, -21, 61, -75, 47], [8, 99, -8, 81, -52, 64], [26, 65, 0, 9, 10, -15],
    ]);
    return { x: 540 + pose.step, yStand: 949 + pose.rise, scale: 1.08, archetype: 'male' as const, hand: pose.hand };
  };
  const motion = poseAt(frame);
  const held = handPoint(frame < throwAt ? motion : poseAt(throwAt));
  const releasePoint = { x: held.x + 10, y: held.y - 16 };
  const flightAt = (at: number) => {
    const t = ramp(at, [throwAt, hitAt], [0, 1]);
    return { x: releasePoint.x + (1450 - releasePoint.x) * t,
      y: releasePoint.y + (658 - releasePoint.y) * t - Math.sin(t * Math.PI) * 66 };
  };
  const stone = flightAt(frame);
  const past = flightAt(frame - 4);
  const recoil = ramp(frame - hitAt, [-1, 5, 14, 35], [0, 0.83, 1, 0.41], settle);
  const flagFall = ramp(frame, [hitAt, hitAt + 6, hitAt + 25, hitAt + 40], [0, -12, 77, 72], settle);
  const impact = ramp(frame, [hitAt - 1, hitAt + 1, hitAt + 9], [0, 1, 0]);

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-17.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_war_drum.wav', frame: 10, volume: 0.54 },
          { src: 'audio/sfx/sfx_bamboo_whoosh.wav', frame: throwAt, volume: 0.45 },
          { src: 'audio/sfx/sfx_arrow_snap.wav', frame: hitAt, volume: 0.38 },
          { src: 'audio/sfx/sfx_ch00_stone_2.wav', frame: hitAt, volume: 0.47 },
          { src: 'audio/sfx/sfx_flag_flutter.wav', frame: hitAt + 7, volume: 0.29, durationInFrames: 42, fadeOutFrames: 16 },
        ]}
      />

      {frame < summit ? (
      <ParallaxStage layerMode="plate" slug="thanh-tuong-duong-master" variant="day_1259" showFxLayer={false}
        particleType="mist" particleCount={12} particleIntensity={0.24}
        shakeX={Math.sin((frame - hitAt) * 2.9) * impact * 5} shakeY={impact * -2.2}
        zoom={ramp(frame, [throwAt - 35, throwAt - 6, hitAt + 5, hitAt + 34], [1.045, 1.14, 1.14, 1.06], settle)}
        transformOrigin="977px 710px">
        <ContourQiAura x={motion.x} yStand={motion.yStand} scale={motion.scale} active={frame >= throwAt - 28 && frame <= hitAt + 14} tone="violet" variant="heavy_surge" intensity={1.12} seed="sc17-duongqua">
          <CharacterRig slug="duong-qua" {...motion} expression={frame < throwAt - 10 ? 'neutral' : 'angry'}
            action="idle" handPose={frame < throwAt ? 'grip' : 'palm'} handGesture={motion.hand} showMotionFx={false} showFaceFx={false} />
        </ContourQiAura>
        <CharacterRig slug="linh-mong-co" archetype="male" x={1240 + 71 * recoil} yStand={948 - 29 * recoil}
          scale={0.96} flipX expression={recoil > 0.2 ? 'fearful' : 'neutral'} action="idle"
          handPose={recoil > 0.2 ? 'palm' : 'none'} handGesture={{ x: -10 + recoil * 19, y: -37 - recoil * 65, rotation: -36 }} showFaceFx={false} />
        <CrownTitleBadge text="Dương Quá" x={motion.x} y={445} startFrame={16} endFrame={throwAt - 22} tone="navy" />
        <FloatingPortraitBadge slug="dai-han-mong-kha" name="Đại Hãn Mông Kha" subtitle="1259 · Tử trận" x={1420} y={480} appearFrame={20} opacity={frame >= hitAt ? 0.34 : 1} />

        {/* Cờ Mông Cổ gãy đổ */}
        <div style={{ position: 'absolute', left: 1380, top: 610, transformOrigin: 'bottom center', transform: `rotate(${flagFall}deg)` }}>
          <Img src={staticFile('dao-cu/co-mong-co-mat-troi.svg')} style={{ width: 140, height: 180, objectFit: 'contain' }} />
        </div>

        <ActionLayer>
          {frame >= throwAt - 24 && frame <= hitAt && (
            <>
              {frame > throwAt && <path d={`M${past.x} ${past.y} L${stone.x} ${stone.y}`}
                fill="none" stroke="#efe1c2" strokeWidth={5} opacity={0.72} />}
              <path d="M-10-4L-3-11 7-9 13-1 6 9-5 10-11 3Z" fill="#a39683"
                stroke="#483326" strokeWidth={3} transform={`translate(${frame < throwAt ? releasePoint.x : stone.x} ${frame < throwAt ? releasePoint.y : stone.y}) rotate(${Math.max(0, frame - throwAt) * 19})`} />
            </>
          )}
          <GroundSweep age={frame - hitAt} x={1395} y={806} color="#e8d8bc" />
          {impact > 0 && <path d="M-26 2L-7-6 0-25 7-6 31-4 8 5 5 20-4 7Z"
            transform="translate(1450 658)" fill="#fff0c4" stroke="#755136" strokeWidth={2} opacity={impact} />}
        </ActionLayer>
      </ParallaxStage>
      ) : (
        <ParallaxStage layerMode="plate" slug="dinh-nui-bien-may-hoang-hon" particleType="mist" particleCount={22}>
          <FloatingPortraitBadge slug="duong-qua" name="Tây Cuồng Dương Quá" x={750} y={540} appearFrame={summit} />
          <FloatingPortraitBadge slug="quach-tinh-gia" name="Bắc Hiệp Quách Tĩnh" x={1170} y={540} appearFrame={summit + 10} />
          <KeywordCallout text="Ngũ Tuyệt thế hệ mới" frame={frame} startFrame={summit} endFrame={dur} top={195} />
          <RubberStamp text="TÂY CUỒNG" startFrame={summit + 12} endFrame={dur - 8} x={750} y={720} size="md" angle={-4} />
          <RubberStamp text="BẮC HIỆP" startFrame={summit + 22} endFrame={dur - 8} x={1170} y={720} size="md" angle={4} />
        </ParallaxStage>
      )}
      <KeywordCallout text="1259 · Tương Dương" subtext="Trong tiểu thuyết"
        frame={frame} startFrame={0} endFrame={summit} top={112} />
      <ImpactFrameFlash frame={frame} impactAt={hitAt} duration={2} x={1450} y={658} accent="#FFF2CE" />

    </AbsoluteFill>
  );
};

const Scene18ForgeSecrets: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-18'];
  const { openGate, fictionAt, forge, exhibit } = sc18Cues();
  const closeForge = frame >= forge - 10;
  const manuscriptsAt = [
    cueFrame('SC-18', 'Vũ Mục Di Thư', exhibit + 35),
    cueFrame('SC-18', 'Cửu Âm Chân Kinh', exhibit + 100),
    cueFrame('SC-18', 'Hàng Long Thập Bát Chưởng', exhibit + 140),
  ] as const;
  const collapse = ramp(frame, [openGate - 1, openGate + 4, openGate + 22], [0, 1, 0]);
  const hammerGlow = Math.max(
    ramp(frame - forge - 4, [-2, 1, 12], [0, 1, 0]),
    ramp(frame - forge - 36, [-2, 1, 12], [0, 0.62, 0]),
  );

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-18.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_fire_collapse.wav', frame: openGate, volume: 0.48 },
          { src: 'audio/sfx/sfx_anvil_hammer.wav', frame: forge + 4, volume: 0.59 },
          { src: 'audio/sfx/sfx_anvil_hammer.wav', frame: forge + 36, volume: 0.43 },
          { src: 'audio/sfx/sfx_sword_ring.wav', frame: exhibit + 2, volume: 0.30 },
        ]}
      />

      {frame < fictionAt ? (
        <>
          <ParallaxStage layerMode="plate" slug="thanh-tuong-duong-master" particleType="embers" particleCount={62}
            particleIntensity={0.69} zoom={ramp(frame, [0, fictionAt], [1.01, 1.15])}
            shakeX={Math.sin(frame * 2.7) * collapse * 5} shakeY={Math.cos(frame * 2.1) * collapse * 3}
            ambientOverlay={<AbsoluteFill style={{ background: 'linear-gradient(180deg,#2a202b64,transparent 58%,#321d2844)' }} />} />
          <KeywordCallout text="1273 · Tương Dương thất thủ" subtext="Mốc lịch sử"
            frame={frame} startFrame={0} endFrame={fictionAt} top={108} />
        </>
      ) : frame < exhibit ? (
        <>
          <ParallaxStage layerMode="plate" slug="noi-that-lo-ren-anh-lua" particleType="embers" particleCount={50}
            zoom={closeForge ? ramp(frame - forge, [-10, 100], [1.08, 1.17], settle) : ramp(frame, [fictionAt, exhibit], [1, 1.13])}
            transformOrigin={closeForge ? '960px 765px' : undefined}
            shakeX={Math.sin(frame * 2.8) * hammerGlow * 3.5}
            shakeY={Math.sin(frame * 3.2) * hammerGlow * 2}
            ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 74%,#e9a65c35,transparent 51%)',
              opacity: 0.53 + 0.13 * Math.sin((frame - forge) * 0.31) + 0.32 * hammerGlow }} />}>
            {closeForge ? <ForgeCloseup age={frame - forge} /> : (
              <>
                <CharacterRig slug="quach-tinh-gia" archetype="angular_mature" x={580} yStand={950} scale={1.06} expression="sad" action="idle" showFaceFx={false} />
                <CharacterRig slug="hoang-dung-gia" archetype="female" x={1320} yStand={950} scale={1.06} flipX expression="sad" action="idle" showFaceFx={false} />
              </>
            )}
          </ParallaxStage>
          <KeywordCallout text="Chuyện rèn đao kiếm" subtext="Trong tiểu thuyết"
            frame={frame} startFrame={fictionAt} endFrame={exhibit} top={108} />
          <RubberStamp
            text="NUNG CHẢY TRỌNG KIẾM"
            startFrame={forge + 8}
            endFrame={exhibit - 4}
            x={960}
            y={254}
            size="md"
            angle={-3}
          />
          <ImpactFrameFlash frame={frame} impactAt={forge + 4} duration={2} x={960} y={720} accent="#FFE7A8" />
        </>
      ) : (
        <ParallaxStage layerMode="plate" slug="nen-toi-trung-bay-bao-khi" particleType="embers" particleCount={22}>
          <WeaponManuscripts frame={frame} revealAt={manuscriptsAt} />
          <WoodenSkillPlaque
            text="ĐỒ LONG ĐAO · Ỷ THIÊN KIẾM"
            subtext="Bí kíp Vũ Mục Di Thư · Cửu Âm · Hàng Long"
            startFrame={exhibit}
            endFrame={dur - 10}
            x={960}
            top={104}
          />
        </ParallaxStage>
      )}

    </AbsoluteFill>
  );
};

const Scene19XiangyangFall1273: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-19'];
  const quachAt = cueFrame('SC-19', 'Quách Phá Lỗ', 127);
  const palmsAt = cueFrame('SC-19', 'mười bốn trên mười tám chưởng', Math.round(dur * 0.75));
  const zoom = interpolate(frame, [0, dur], [1.12, 1.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-19.wav"
        totalDurationFrames={dur}
        sfxCues={[{ src: 'audio/sfx/sfx_fire_collapse.wav', frame: 18, volume: 0.65 }]}
      />

      <ParallaxStage layerMode="plate" slug="thanh-tuong-duong-master" zoom={zoom} particleType="embers" particleCount={68}
        particleIntensity={0.72} plateFilter="brightness(.86) saturate(.84)"
        ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 62%,transparent 29%,#35232f86)' }} />}>
        <CharacterRig slug="quach-tinh-gia" archetype="angular_mature" x={820} yStand={950} scale={1.06} expression="sad" action="idle" showFaceFx={false} />
        <CharacterRig slug="hoang-dung-gia" archetype="female" x={1100} yStand={950} scale={1.06} flipX expression="sad" action="idle" showFaceFx={false} />
        <CrownTitleBadge text="Quách Tĩnh" x={820} y={450} startFrame={30} endFrame={dur - 20} tone="gold" />
        <CrownTitleBadge text="Hoàng Dung" x={1100} y={450} startFrame={36} endFrame={dur - 20} tone="jade" />
        <FloatingPortraitBadge slug="quach-pha-lo" name="Quách Phá Lỗ" x={1335} y={435} size={110} appearFrame={quachAt} />
      </ParallaxStage>

      <KeywordCallout
        text="1273 · Đêm Tương Dương"
        subtext="Quách Tĩnh và Hoàng Dung trong tiểu thuyết"
        frame={frame}
        startFrame={8}
        endFrame={dur - 20}
        top={108}
        accentColor="#F2B84B"
      />
      <RubberStamp
        text="1273 · TƯƠNG DƯƠNG THẤT THỦ"
        startFrame={24}
        endFrame={dur - 15}
        x={960}
        y={292}
        size="md"
        angle={-3}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 32,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 46,
          pointerEvents: 'none',
        }}
      >
        <PowerMeterBar
          label="14 / 18 CHƯỞNG CÒN LẠI"
          totalSegments={18}
          activeSegments={14}
          startFrame={palmsAt}
          accentColor="#C29023"
          stampText="TÀN KHUYẾT"
        />
      </div>
    </AbsoluteFill>
  );
};

const Scene20MidpointHost: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-20'];
  const cardStarts = [
    cueFrame('SC-20', 'nhành trúc của A Thanh', 171),
    cueFrame('SC-20', 'thời hoàng kim nội lực Bắc Tống', 212),
    cueFrame('SC-20', 'rồi những tuyệt học Nam Tống', 265) - 6,
    cueFrame('SC-20', 'Nam Tống tan tác', 285),
  ];
  const gateAt = cueFrame('SC-20', 'đêm Tương Dương', Math.round(dur * 0.6));
  const bookIndex = cardStarts.reduce((index, at, next) => frame >= at ? next : index, 0);
  const book = WORKS[bookIndex];
  const showGate = frame >= gateAt;
  const slideAt = showGate ? gateAt : cardStarts[bookIndex];

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-20.wav"
        totalDurationFrames={dur}
        sfxCues={cardStarts.map((at) => ({
          src: 'audio/sfx/sfx_page_turn.wav', frame: at, volume: 0.55,
        }))}
      />

      <HostStudio
        sceneId="SC-20"
        roomSlug="phong-nguoi-dan-ban-may-tinh"
        hostX={540}
        hostYStand={852}
        hostScale={1.08}
        expression={frame >= gateAt && frame < gateAt + 38 ? 'surprised' : 'neutral'}
        gestures={[
          { at: cueFrame('SC-20', 'cột mốc năm', 55), kind: 'nod' },
          { at: cardStarts[0] + 9, kind: 'point' },
          { at: cardStarts[2] + 5, kind: 'explain' },
          { at: gateAt + 10, kind: 'point' },
          { at: cueFrame('SC-20', 'phần di sản còn lại', 444), kind: 'explain' },
        ]}
        zoom={1.27} transformOrigin="724px 609px"
        wallSlot={
          <StudioTextPanel title={showGate ? 'Đêm Tương Dương' : book.title}
            eyebrow={showGate ? '1273' : book.year} startFrame={slideAt}
            stampText="TỔNG KẾT NỬA ĐẦU"
            accentBarColor="#C29023"
            titleWordFrames={showGate ? cueWordFrames('SC-20', 'đêm Tương Dương') : undefined}>
            <div style={{ marginTop: 20 }}>
              {showGate
                ? <Img src={staticFile('boi-canh/thanh-tuong-duong-master/layers/00_illustrated_base_plate.png')}
                    style={{ display: 'block', width: '100%', height: 216, objectFit: 'cover', borderRadius: 5 }} />
                : book.portrait && <PortraitMedallion slug={book.portrait} size={176} />}
            </div>
          </StudioTextPanel>
        }
      />

    </AbsoluteFill>
  );
};

const CH03_STEPS = [
  { id: 'SC-14', label: '1: TĨNH – KHANG', portraitSlug: 'quach-tinh-tre', accentColor: '#9D6B4E' },
  { id: 'SC-15', label: '2: NGŨ TUYỆT', portraitSlug: 'hoang-duoc-su', accentColor: '#C29023' },
  { id: 'SC-16', label: '3: TRỌNG KIẾM', portraitSlug: 'duong-qua', accentColor: '#2B5B84' },
  { id: 'SC-17', label: '4: TƯƠNG DƯƠNG 1259', portraitSlug: 'duong-qua', accentColor: '#C29023' },
  { id: 'SC-18', label: '5: ĐỒ LONG · Ỷ THIÊN', portraitSlug: 'quach-tinh-gia', accentColor: '#B8352A' },
  { id: 'SC-19', label: '6: THẤT THỦ 1273', portraitSlug: 'quach-tinh-gia', accentColor: '#B8352A' },
  { id: 'SC-20', label: '7: TỔNG KẾT', portraitSlug: 'nguoi-dan-it', accentColor: '#C29023' },
] as const;

export const Ch03XaDieuThanDieu: React.FC = () => {
  const frame = useCurrentFrame();
  const d14 = SCENE_DURATIONS['SC-14'];
  const d15 = SCENE_DURATIONS['SC-15'];
  const d16 = SCENE_DURATIONS['SC-16'];
  const d17 = SCENE_DURATIONS['SC-17'];
  const d18 = SCENE_DURATIONS['SC-18'];
  const d19 = SCENE_DURATIONS['SC-19'];

  const s15 = d14;
  const s16 = s15 + d15;
  const s17 = s16 + d16;
  const s18 = s17 + d17;
  const s19 = s18 + d18;
  const s20 = s19 + d19;

  const activeIndex =
    frame >= s20 ? 6 :
    frame >= s19 ? 5 :
    frame >= s18 ? 4 :
    frame >= s17 ? 3 :
    frame >= s16 ? 2 :
    frame >= s15 ? 1 : 0;

  let hidden = false;
  if (activeIndex === 1) {
    const local = frame - s15;
    const { duanAt, thienAt, quachAt } = sc15Cues(d15);
    hidden = [duanAt, thienAt, quachAt].some(
      (at) => local >= at - PALM_WINDUP && local < at + PALM_RECOVERY,
    );
  } else if (activeIndex === 2) {
    const local = frame - s16;
    const { strike, palm } = sc16Cues();
    hidden = local >= strike - 60 || local >= palm - PALM_WINDUP;
  } else if (activeIndex === 3) {
    const local = frame - s17;
    const { throwAt, hitAt } = sc17Cues(d17);
    hidden = local >= throwAt - 20 && local <= hitAt + 15;
  } else if (activeIndex === 4) {
    const local = frame - s18;
    const { forge } = sc18Cues();
    hidden = local >= forge - 10 && local <= forge + 50;
  }

  const currentStep = CH03_STEPS[activeIndex];

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E1B22' }}>
      <Series>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-14']} name="SC-14 · Thảo nguyên Mông Cổ" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-14">
            <Scene14MongolSteppe />
          </SceneFinish>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-15']} name="SC-15 · Hoa Sơn và Ngũ Tuyệt" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-15">
            <Scene15FiveGreats />
          </SceneFinish>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-16']} name="SC-16 · Thần Điêu Hiệp Lữ" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-16">
            <Scene16ReturnOfCondor />
          </SceneFinish>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-17']} name="SC-17 · Tương Dương 1259" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-17">
            <Scene17Xiangyang1259 />
          </SceneFinish>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-18']} name="SC-18 · Lò rèn Đồ Long Đao" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-18">
            <Scene18ForgeSecrets />
          </SceneFinish>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-19']} name="SC-19 · Tương Dương 1273" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-19">
            <Scene19XiangyangFall1273 />
          </SceneFinish>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-20']} name="SC-20 · Qua bốn bộ truyện" premountFor={VIDEO_FPS}>
          <SceneFinish sceneId="SC-20">
            <Scene20MidpointHost />
          </SceneFinish>
        </Series.Sequence>
      </Series>

      <StepProgressPill
        portraitSlug={currentStep.portraitSlug}
        totalSteps={7}
        activeStep={activeIndex + 1}
        stepLabel={currentStep.label}
        accentColor={currentStep.accentColor}
        hidden={hidden}
      />
    </AbsoluteFill>
  );
};
