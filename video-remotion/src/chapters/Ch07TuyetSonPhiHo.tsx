import React from 'react';
import { AbsoluteFill, Freeze, Series, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneFinish } from '../components/SceneFinish';
import { ImpactBloom, strikeZoom } from '../components/CombatFX';
import { combatCue } from '../components/CombatSound';
import { AudioController } from '../components/AudioController';
import { CharacterRig } from '../components/CharacterRig';
import { ParallaxStage } from '../components/ParallaxStage';
import { TimelineScroll } from '../components/TimelineScroll';
import { ActionLayer, actionPose, GroundSweep, ramp, settle, weaponPoint, WeaponTrail } from '../components/ActionChoreography';
import { TuyetSonDuel, type DuelBeat } from './TuyetSonDuel';
import { cueFrame } from '../config/sceneCues';
import { SCENE_DURATIONS, VIDEO_FPS } from '../config/timings';
import {
  ContourQiAura,
  CrownTitleBadge,
  FloatingPortraitBadge,
  GhostTrailLayer,
  ImpactFrameFlash,
  InkBrushIntroCard,
  KeywordCallout,
  NonLinearCounter,
  RubberStamp,
  SceneTransitionOverlay,
  StepProgressPill,
  SvgPropShowcase,
  WoodenSkillPlaque,
} from './shared';

const Scene36BookAndSword: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-36'];
  const cutToPalace = frame >= 450;
  const spar = cueFrame('SC-36', 'quyền cước cận chiến', 673);
  const age = frame - spar;
  const move = actionPose(age, [
    [-27, 0, 0, 4, 11, -15], [-8, -23, 13, -28, -38, -28],
    [0, 116, -13, 79, -49, 54], [5, 134, -4, 76, -32, 62],
    [21, 74, 0, 12, 9, 8], [45, 55, 0, -12, 10, -8],
  ]);
  const volley = cueFrame('SC-36', 'súng kíp vây khốn', 865);
  const formationAt = volley - 30;
  const shotAt = volley + 10;
  const formation = frame >= formationAt;
  const formationAge = frame - formationAt;
  const shotAge = frame - shotAt;
  const stepBack = ramp(formationAge, [0, 30], [0, 1], settle);
  const ranks = [2, 1, 0].map((index) => {
    const lift = ramp(formationAge - index * 3, [0, 8, 26], [0, 0.36, 1], settle);
    const recoil = ramp(shotAge - index, [-1, 1, 6, 17], [0, 1, 0.34, 0], settle);
    return {
      index,
      x: 1025 + index * 340 + 30 * (1 - lift) + 13 * recoil,
      yStand: 950 - index * 20,
      scale: 0.99 - index * 0.10,
      hand: { x: -3 + lift * 21 - 10 * recoil, y: 25 - lift * 48 - 10 * recoil, rotation: 15 + 52 * lift - 12 * recoil },
      archetype: 'male' as const,
      flipX: true,
    };
  });

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-36.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_bamboo_whoosh.wav', frame: spar - 2, volume: 0.32 },
          { src: 'audio/sfx/sfx_qing_formation.wav', frame: volley - 17, volume: 0.48, durationInFrames: 18 },
          { src: 'audio/sfx/sfx_musket_volley.wav', frame: shotAt, volume: 0.59 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: shotAt + 14, volume: 0.20 },
        ]}
      />

      {!cutToPalace ? (
        <TimelineScroll
          title="Thư Kiếm Ân Cừu Lục"
          subtitle="Từ Khang Hy đến Càn Long"
          dynasties={[
            { label: 'Khang Hy', startX: 160, endX: 780, color: '#4E5B6E' },
            { label: 'Càn Long (1750s)', startX: 788, endX: 1760, color: '#6E5548' },
          ]}
          milestones={[
            { id: 'sc36-cl', year: '~1758', title: 'Hoàng đế Càn Long', caption: 'Bí mật Hải Ninh', x: 960, portraitSlug: 'can-long', appearFrame: 25 },
            { id: 'sc36-tgl', year: 'Hồng Hoa Hội', title: 'Trần Gia Lạc', x: 1360, portraitSlug: 'tran-gia-lac', appearFrame: 120 },
          ]}
        >
          <SvgPropShowcase src="dao-cu/sach-thu-kiem-an-cuu-luc.svg" x={520} y={506} width={160} height={160} appearFrame={40} />
        </TimelineScroll>
      ) : (
        <ParallaxStage layerMode="plate" slug="noi-dien-hoang-cung-nha-thanh-master" showFxLayer={false}
          plateFilter="saturate(0.84) contrast(1.07)"
          zoom={formation ? 1.018 + strikeZoom(shotAge, 0.046) : age >= -26 && age < 52 ? 1.19 : 1.045}
          transformOrigin="924px 706px"
          ambientOverlay={<AbsoluteFill style={{ background: 'linear-gradient(0deg, #22192341, transparent 48%)' }} />}>
          <ContourQiAura x={565 + move.step - 125 * stepBack} yStand={943 + move.rise} scale={1.06} tone="jade" variant="petal_whirl" active={!formation && age >= -24 && age <= 34} intensity={1.0} seed="sc36-tgl">
            <CharacterRig slug="tran-gia-lac" x={565 + move.step - 125 * stepBack} yStand={943 + move.rise} scale={1.06}
              expression={frame >= volley ? 'surprised' : age < -8 ? 'neutral' : 'angry'} action="idle"
              handPose="palm" handGesture={formation ? { x: 24, y: -29, rotation: -28 } : move.hand} showFaceFx={false} />
          </ContourQiAura>
          <CrownTitleBadge
            text="Trần Gia Lạc"
            x={565 + move.step - 125 * stepBack}
            y={388 + move.rise}
            startFrame={456}
            endFrame={formationAt}
            tone="jade"
            scale={0.92}
          />
          {formation ? ranks.map(({ index, hand, ...rig }) => (
            <CharacterRig key={index} slug="linh-nha-thanh" {...rig} motionSeed={`qing-formation-${index}`}
              expression="angry" action="idle" handPose="grip" handGesture={hand} propType="sung_kip" showProp showFaceFx={false} />
          )) : [0, 1, 2].map((i) => {
            const response = ramp(age - i * 5, [0, 6, 15, 28], [0, 0.84, 1, 0.39], settle);
            return <CharacterRig key={i} slug="linh-nha-thanh" motionSeed={`qing-court-${i}`}
              archetype="male" x={1040 + 218 * i + response * (85 - i * 14)}
              yStand={945 - i * 14 - response * (17 + i * 7)} scale={1.03 - 0.1 * i}
              flipX expression={response > 0.65 ? 'surprised' : 'angry'} action="idle"
              handPose="palm" handGesture={{ x: 18 + i * 6, y: -16 - response * 47, rotation: 34 - i * 8 + 34 * response }} showFaceFx={false} />;
          })}
          <ActionLayer>
            <GroundSweep age={age + 1} x={690} y={948} color="#dec59c" />
            {formation && ranks.map((rig) => {
              const smokeAge = shotAge - rig.index;
              if (smokeAge < 0 || smokeAge >= 36) return null;
              const muzzle = weaponPoint(rig, 196);
              const spread = ramp(smokeAge, [0, 36], [0.3, 1.1], settle);
              return <g key={rig.index}>
                {smokeAge < 5 && <ImpactBloom {...muzzle} age={smokeAge} color="#ffd794" radius={37} strength={0.72} />}
                <g opacity={ramp(smokeAge, [0, 5, 16, 35], [0, 0.58, 0.31, 0])} fill="#d8c8af">
                  <ellipse cx={muzzle.x - 54 * spread} cy={muzzle.y - 21 * spread} rx={58 * spread} ry={22 * spread} />
                  <ellipse cx={muzzle.x - 29 * spread} cy={muzzle.y - 40 * spread} rx={35 * spread} ry={25 * spread} />
                </g>
              </g>;
            })}
          </ActionLayer>
        </ParallaxStage>
      )}

      <StepProgressPill portraitSlug="tran-gia-lac" totalSteps={4} activeStep={1} stepLabel="THƯ KIẾM 1758" />
      <InkBrushIntroCard
        startFrame={458}
        endFrame={660}
        eyebrow="TỔNG ĐÀ CHỦ HỒNG HOA HỘI"
        name="Trần Gia Lạc"
        subtitle="Bí mật Hải Ninh · Quyền cước cận chiến trần trụi"
        stampText="THƯ KIẾM ÂN CỪU LỤC"
        align="right"
        top={160}
      />
      <RubberStamp
        text="VÕ LÂM TRƯỚC SÚNG KÍP"
        startFrame={shotAt + 14}
        endFrame={dur - 8}
        x={960}
        y={235}
        angle={-4}
        size="lg"
      />
      <ImpactFrameFlash frame={frame} impactAt={shotAt} duration={2} x={920} y={680} accent="#FFF2CE" />
      <SceneTransitionOverlay mode="push-bar" startFrame={0} durationInFrames={16} />
    </AbsoluteFill>
  );
};

const Scene37FlyingFoxPrequel: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-37'];
  const cup = cueFrame('SC-37', 'chiếc cốc ngọc', Math.round(dur * 0.47));
  const standUp = cueFrame('SC-37', 'đại náo hội trường', 693);
  const age = frame - standUp;
  const strideAt = (at: number) => {
    const pose = actionPose(at - standUp, [
      [-47, 0, 0, 2, 8, -13], [-22, 45, -6, 10, -21, -22],
      [-8, 34, 7, -28, -61, -56], [0, 143, -39, 40, -55, 57],
      [9, 191, -22, 52, -20, 89], [31, 156, 0, 21, 12, 65],
    ]);
    return { archetype: 'male' as const, x: 568 + pose.step, yStand: 949 + pose.rise, scale: 1.06, hand: pose.hand };
  };
  const stride = strideAt(frame);
  const cupShot = frame >= cup - 9 && frame <= cup + 66;
  const effort = age >= -24;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-37.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_jade_shatter.wav', frame: cup + 28, volume: 0.59 },
          { src: 'audio/sfx/sfx_bamboo_whoosh.wav', frame: standUp - 2, volume: 0.47 },
          combatCue('draw', standUp - 5, 0.20),
        ]}
      />

      <ParallaxStage layerMode="plate" slug="noi-dien-hoang-cung-nha-thanh-master" showFxLayer={false}
        zoom={cupShot ? 1.43 + strikeZoom(frame - cup - 28, 0.09)
          : effort ? 1.22 + strikeZoom(age, 0.083) : 1.045}
        transformOrigin={cupShot ? '960px 695px' : effort ? '894px 718px' : '960px 663px'}
        plateFilter="contrast(1.09) saturate(0.88)">
        {frame < cup && <SvgPropShowcase src="dao-cu/sach-phi-ho-ngoai-truyen.svg"
          x={1430} y={652} width={229} height={270} appearFrame={120} />}
        {cupShot && <ActionLayer>
          <path d="M799 734L836 697H1084L1121 734Z" fill="#896044" stroke="#3d261e" strokeWidth={5} />
          <path d="M799 734H1121V800H799Z" fill="#65412f" stroke="#3d261e" strokeWidth={5} />
          <path d="M812 747H1108V785H812Z" stroke="#a47b48" strokeWidth={3} fill="#79513a" />
        </ActionLayer>}
        {frame < cup + 28 && <SvgPropShowcase src="dao-cu/coc-ngoc.svg" x={960} y={633} width={340} height={235}
          appearFrame={cup} />}
        {!cupShot && !effort && <FloatingPortraitBadge slug="phuc-khang-an" name="Phúc Khang An"
          subtitle="Đại hội Chưởng môn" x={1230} y={385} appearFrame={60} />}
        <ActionLayer>
          <WeaponTrail frame={frame} start={standUp - 6} end={standUp + 7}
            sample={(at, reach) => weaponPoint(strideAt(at), reach)} reach={214} width={52} color="#a8bdcd" core="#ffedd0" />
        </ActionLayer>
        {!cupShot && (
          <GhostTrailLayer
            active={frame >= standUp - 8 && frame <= standUp + 20}
            lags={[3, 6]}
            renderGhost={(lag) => {
              const ghostPose = strideAt(frame - lag);
              return (
                <CharacterRig
                  slug="ho-phi"
                  {...ghostPose}
                  expression="angry"
                  action="idle"
                  handPose="grip"
                  handGesture={ghostPose.hand}
                  propType="saber_dao"
                  showProp
                  showMotionFx={false}
                  showFaceFx={false}
                />
              );
            }}
          />
        )}
        {!cupShot && (
          <ContourQiAura x={stride.x} yStand={stride.yStand} scale={stride.scale} tone="gold" variant="blizzard_saber" active={age >= -24 && age <= 34} intensity={1.05} seed="sc37-hophi">
            <CharacterRig slug="ho-phi" {...stride} expression={effort ? 'angry' : 'neutral'} action="idle"
              handPose={effort ? 'grip' : 'none'} handGesture={stride.hand} propType="saber_dao" showProp={effort} showMotionFx={false} showFaceFx={false} />
          </ContourQiAura>
        )}
        {!cupShot && frame < standUp - 18 && (
          <CrownTitleBadge
            text="Thiếu niên Hồ Phỉ"
            x={stride.x}
            y={stride.yStand - 555}
            startFrame={20}
            endFrame={standUp - 18}
            tone="crimson"
            scale={0.92}
          />
        )}
        <ActionLayer>
          <GroundSweep age={age - 5} x={739} y={957} color="#dcc2a3" />
          {cupShot && <ImpactBloom x={960} y={660} age={frame - cup - 28}
            color="#C2D9AC" radius={82} strength={0.66} />}
          {frame >= cup + 28 && frame < cup + 57 && Array.from({ length: 10 }, (_, i) => {
            const time = frame - cup - 28;
            const x = 960 + (i - 4.5) * (9 + time * 2.3);
            const y = 658 - (1.7 + (i % 4) * 0.68) * time + time ** 2 * 0.31;
            return <path key={i} d="M-12-5 L5-10 14 6 -5 12 Z" fill={i % 2 ? '#a7bfa0' : '#698f7a'}
              stroke="#344942" strokeWidth={2.6} opacity={ramp(time, [6, 29], [1, 0])}
              transform={`translate(${x} ${y}) rotate(${i * 39 + time * (i - 5)} )`} />;
          })}
        </ActionLayer>
      </ParallaxStage>

      <StepProgressPill portraitSlug="ho-phi" totalSteps={4} activeStep={2} stepLabel="ĐẠI HỘI CHƯỞNG MÔN" />
      <KeywordCallout text="Cốc ngọc" frame={frame} startFrame={cup} endFrame={cup + 27} top={167} />
      <WoodenSkillPlaque
        text="HỒ GIA ĐAO PHÁP"
        subtext="Hồ Phỉ đại náo Đại hội Chưởng môn"
        startFrame={standUp - 16}
        endFrame={dur - 8}
        x={960}
        top={122}
      />
      <ImpactFrameFlash frame={frame} impactAt={cup + 28} duration={2} x={960} y={660} accent="#DFF0C8" />
    </AbsoluteFill>
  );
};

const Scene38HuYidaoDuel: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-38'];
  const recall = cueFrame('SC-38', 'Hai mươi bảy năm trước', 310);
  const bouts = cueFrame('SC-38', 'tỉ thí suốt năm ngày năm đêm', recall + 140);
  const woundAt = cueFrame('SC-38', 'lén bôi thuốc độc', Math.round(dur * 0.81));
  const endDuel = cueFrame('SC-38', 'Họ kính trọng nhau như tri kỷ sinh tử', 774);
  const beats: DuelBeat[] = [
    { at: bouts + 14, point: { x: 917, y: 731 }, angles: [25, 41], reach: [157, 172], load: 25, hold: 2, recover: 29 },
    { at: endDuel - 31, point: { x: 1024, y: 669 }, angles: [9, 21], reach: [190, 172], load: 31, hold: 9, recover: 32 },
    { at: woundAt - 6, point: { x: 866, y: 781 }, angles: [51, 40], reach: [133, 180], load: 29, hold: 2, recover: 27 },
  ];
  const isSunset = frame >= endDuel - 63;
  const shake = beats.reduce((peak, beat) => Math.max(peak, ramp(frame - beat.at, [-1, 1, 10], [0, beat.hold > 3 ? 6 : 4, 0])), 0);
  const woundShot = frame >= woundAt + 14;
  const close = frame >= bouts + 72 && !woundShot;
  const tracking = ramp(frame, [bouts + 72, bouts + 122], [0, 1], settle);
  const clashZoom = Math.max(...beats.map(({ at, hold }) =>
    strikeZoom(frame - at, hold > 3 ? 0.102 : 0.076, hold)));

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-38.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_blizzard_wind.wav', frame: 0, volume: 0.26, durationInFrames: dur, loop: true },
          ...beats.map(({ at }) => ({
            src: 'audio/sfx/sfx_bamboo_whoosh.wav', frame: at - 6, volume: 0.16,
            durationInFrames: 12, fadeOutFrames: 6,
          })),
          ...beats.map(({ at, hold }) => ({ src: 'audio/sfx/sfx_sword_clash.wav', frame: at, volume: hold > 3 ? 0.65 : 0.57 })),
          ...beats.map(({ at, hold }) => combatCue('ring', at + 2, hold > 3 ? 0.23 : 0.15)),
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: endDuel + 6, volume: 0.20 },
        ]}
      />

      {frame < recall ? (
        <ParallaxStage layerMode="plate" slug="tuyet-son-ch00" overscan showFxLayer={false} particleType="snow" particleCount={75}>
          <SvgPropShowcase src="dao-cu/to-lich-can-long-1780.svg" x={960} y={500} width={475} height={460} appearFrame={10} />
          <KeywordCallout text="Tuyết Sơn Phi Hồ · 1780" frame={frame} startFrame={12} endFrame={recall} top={160} />
        </ParallaxStage>
      ) : (
      <ParallaxStage layerMode="plate" slug="chan-nui-tuyet-co-tung" variant={isSunset ? 'sunset' : 'primary'}
        shakeX={Math.sin(frame * 3.4) * shake} shakeY={Math.cos(frame * 2.8) * shake * 0.45}
        zoom={woundShot ? ramp(frame, [woundAt + 14, woundAt + 80], [1.39, 1.47], settle)
          : (close ? 1.17 + tracking * 0.06 : 1.06) + clashZoom}
        panX={close ? tracking * -10 : 0}
        transformOrigin={woundShot ? '585px 766px' : '962px 706px'} showFxLayer={false}
        plateFilter={isSunset ? 'saturate(0.76) contrast(1.09)' : 'saturate(0.86) contrast(1.07)'}
        ambientOverlay={<AbsoluteFill style={{ background: 'linear-gradient(0deg, #293b4b2e, transparent 46%)' }} />}
        particleType="snow" particleCount={51} particleIntensity={0.67}>
        <TuyetSonDuel frame={frame} beats={beats} firstSlug="ho-nhat-dao" woundAt={woundAt} crownBadgeStart={recall + 12} crownBadgeEnd={woundAt - 10} />
        <KeywordCallout text="1753 · Hai mươi bảy năm trước" frame={frame} startFrame={recall} endFrame={recall + 95} top={160} />
      </ParallaxStage>
      )}

      <StepProgressPill portraitSlug="ho-nhat-dao" totalSteps={4} activeStep={3} stepLabel="TUYẾT SƠN 1753" hidden={frame >= bouts} />
      <WoodenSkillPlaque
        text="HỒ NHẤT ĐAO ⚔ MIÊU NHÂN PHƯỢNG"
        subtext="Hồ Gia Đao Pháp · Miêu Gia Kiếm Pháp"
        startFrame={recall + 102}
        endFrame={bouts - 6}
        x={960}
        top={122}
      />
      <NonLinearCounter
        label="NGÀY ĐÊM TỈ THÍ"
        from={1}
        to={5}
        suffix=" NGÀY ĐÊM"
        startFrame={bouts}
        endFrame={endDuel - 4}
        slowLastBeats={3}
        x={960}
        y={148}
      />
      <RubberStamp
        text="TRI KỶ SINH TỬ"
        startFrame={endDuel + 6}
        endFrame={dur - 10}
        x={960}
        y={210}
        angle={-4}
        size="lg"
      />
      <ImpactFrameFlash frame={frame} impactAt={beats[1].at} duration={2} x={beats[1].point.x} y={beats[1].point.y} accent="#FFF2CE" />
      <SceneTransitionOverlay mode="ink-blot" startFrame={recall} durationInFrames={18} />
    </AbsoluteFill>
  );
};

const Scene39FreezeFrame1780: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = SCENE_DURATIONS['SC-39'];
  const raise = cueFrame('SC-39', 'Lưỡi đao của Hồ Phỉ vung lên', Math.round(dur * 0.57));
  const freezeStart = Math.min(dur - 1, raise + 9);
  const isFrozen = frame >= freezeStart;
  const holdEnd = Math.min(dur, freezeStart + 96);
  const finalHoldStart = Math.max(freezeStart, dur - 2 * fps);
  const visualFrame = Math.min(frame, finalHoldStart);
  const dilemma = cueFrame('SC-39', 'Không ai biết nhát đao ấy', holdEnd + 55);
  const reflection = cueFrame('SC-39', 'một sự giằng xé nhân tính', dur - 120);
  const choice = cueFrame('SC-39', 'Miêu Nhược Lan', 180);
  const ledgeAt = cueFrame('SC-39', 'trên mỏm đá chênh vênh', 306);
  const choiceAt = cueFrame('SC-39', 'lộ sơ hở duy nhất', 424);
  const ledgeShot = frame >= ledgeAt && frame < Math.min(ledgeAt + 54, choiceAt);
  const resultFrame = Math.min(frame, freezeStart);
  const beats: DuelBeat[] = [
    { at: choiceAt - 53, point: { x: 956, y: 702 }, angles: [26, 30], reach: [166, 154], load: 25, hold: 3, recover: 28 },
  ];
  const push = resultFrame >= raise - 32
    ? ramp(resultFrame, [raise - 32, freezeStart], [1.17, 1.39], settle)
    : resultFrame >= choiceAt ? ramp(resultFrame, [choiceAt, raise - 33], [1.15, 1.17]) : 1.05;
  const closeup = frame >= dilemma && frame < reflection;
  const afterHold = frame >= holdEnd;
  const zoom = closeup
    ? ramp(visualFrame, [dilemma, reflection], [1.58, 1.68], settle)
    : visualFrame >= reflection ? ramp(visualFrame, [reflection, finalHoldStart], [1.13, 1.03], settle)
      : afterHold ? push + ramp(visualFrame, [holdEnd, dilemma], [0, 0.06], settle) : push;
  const clashZoom = strikeZoom(resultFrame - beats[0].at, 0.085, beats[0].hold);

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-39.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_page_turn.wav', frame: 18, volume: 0.85 },
          { src: 'audio/sfx/sfx_blizzard_wind.wav', frame: 0, volume: 0.22, durationInFrames: freezeStart, loop: true, fadeOutFrames: 15 },
          ...beats.map(({ at }) => ({ src: 'audio/sfx/sfx_sword_clash.wav', frame: at, volume: 0.56 })),
          combatCue('ring', beats[0].at + 2, 0.18),
          { src: 'audio/sfx/sfx_bamboo_whoosh.wav', frame: raise - 2, durationInFrames: 10, volume: 0.44 },
          { ...combatCue('draw', raise - 5, 0.15), fadeOutFrames: 4 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: dilemma + 8, volume: 0.18 },
        ]}
      />

      {ledgeShot ? (
        <ParallaxStage
          layerMode="plate"
          slug="vach-da-suong-may-tuyet-tinh"
          showFxLayer={false}
          plateFilter="saturate(0.55) contrast(1.06)"
          zoom={ramp(frame, [ledgeAt, ledgeAt + 54], [1.03, 1.14], settle)}
          transformOrigin="1050px 700px"
          particleType="snow" particleCount={57} particleIntensity={0.65}
          ambientOverlay={<AbsoluteFill style={{ background: 'linear-gradient(0deg, #46618436, #b6d3ed1f)' }} />}
        />
      ) : (
        <Freeze frame={afterHold ? finalHoldStart : freezeStart} active={(isFrozen && !afterHold) || frame >= finalHoldStart}>
          <ParallaxStage
            layerMode="plate"
            slug="vach-nui-tuyet-bien-may"
            overscan showFxLayer={false}
            stageFilter={isFrozen ? 'sepia(0.31) saturate(0.61) contrast(1.08)' : undefined}
            plateFilter="saturate(0.81) contrast(1.06)"
            zoom={zoom + clashZoom} transformOrigin={closeup ? '595px 668px' : '902px 710px'}
            particleType="snow" particleCount={afterHold ? 37 : 57} particleIntensity={afterHold ? 0.41 : 0.65}
            ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 46% 64%, transparent 32%, #29364c54)' }} />}
          >
            {frame < choiceAt && <SvgPropShowcase src="dao-cu/to-lich-can-long-1780.svg" x={960} y={240} width={220} height={180} appearFrame={20} />}
            {frame < raise - 32 && (
              <FloatingPortraitBadge slug="mieu-nhuoc-lan" name="Miêu Nhược Lan" x={960} y={423}
                size={105} appearFrame={choice} opacity={frame >= choiceAt ? 0.55 : 0.85} />
            )}
            <Freeze frame={freezeStart} active={isFrozen}>
              <TuyetSonDuel frame={resultFrame} beats={beats} firstSlug="ho-phi" choiceAt={choiceAt} raiseAt={raise} crownBadgeStart={24} crownBadgeEnd={raise - 40} />
            </Freeze>
          </ParallaxStage>
        </Freeze>
      )}

      <StepProgressPill portraitSlug="ho-phi" totalSteps={4} activeStep={4} stepLabel="TUYẾT SƠN 1780" hidden={frame >= beats[0].at - 10 || isFrozen} />
      <WoodenSkillPlaque
        text="NHÁT ĐAO ĐỊNH MỆNH · 1780"
        subtext="Báo thù cha hay giữ người thương?"
        startFrame={choiceAt + 12}
        endFrame={freezeStart}
        x={960}
        top={122}
      />
      {isFrozen && (
        <RubberStamp
          text="CHÉM HAY DỪNG?"
          startFrame={dilemma + 8}
          endFrame={dur - 8}
          x={1580}
          y={175}
          angle={-4}
          size="lg"
        />
      )}
      {!ledgeShot && (
        <ImpactFrameFlash frame={frame} impactAt={beats[0].at} duration={2} x={beats[0].point.x} y={beats[0].point.y} accent="#FFF2CE" />
      )}
    </AbsoluteFill>
  );
};

export const Ch07TuyetSonPhiHo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#1E1B22' }}>
    <Series>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-36']} name="SC-36 · Thư Kiếm Ân Cừu Lục" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-36">
          <Scene36BookAndSword />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-37']} name="SC-37 · Đại hội Chưởng môn" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-37">
          <Scene37FlyingFoxPrequel />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-38']} name="SC-38 · Hồ Nhất Đao tỉ thí" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-38">
          <Scene38HuYidaoDuel />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-39']} name="SC-39 · Tuyết Sơn 1780" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-39">
          <Scene39FreezeFrame1780 />
        </SceneFinish>
      </Series.Sequence>
    </Series>
  </AbsoluteFill>
);
