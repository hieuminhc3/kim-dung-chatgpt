import React from 'react';
import { AbsoluteFill, Series, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneFinish } from '../components/SceneFinish';
import { ActionLayer, ramp } from '../components/ActionChoreography';
import { CannonDischarge, ImpactBloom, strikeZoom } from '../components/CombatFX';
import { combatCue } from '../components/CombatSound';
import { AudioController, isSpeechIntervalActive } from '../components/AudioController';
import { CharacterRig } from '../components/CharacterRig';
import { HostStudio } from '../components/HostStudio';
import { ParallaxStage } from '../components/ParallaxStage';
import { StudioTextPanel } from '../components/StudioTextPanel';
import { SpokenText } from '../components/SpokenText';
import { TimelineScroll } from '../components/TimelineScroll';
import { revealText } from '../components/typography';
import { cueFrame } from '../config/sceneCues';
import { SCENE_DURATIONS, SCENE_SPEECH_INTERVALS, VIDEO_FPS } from '../config/timings';
import {
  BalanceScaleDiagram,
  CrownTitleBadge,
  FloatingPortraitBadge,
  GhostTrailLayer,
  ImpactFrameFlash,
  InkBrushIntroCard,
  KeywordCallout,
  RubberStamp,
  SceneTransitionOverlay,
  StepProgressPill,
  SvgPropShowcase,
  WoodenSkillPlaque,
} from './shared';

const Scene31RedCannon: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-31'];
  const fireFrame = 280;
  const recoil = frame - fireFrame;
  const shakeAmp = recoil >= 0 && recoil < 19 ? 8 * (1 - recoil / 19) ** 2 : 0;
  const cutToShrine = frame >= 640;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-31.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_cannon_boom.wav', frame: fireFrame, volume: 0.89 },
          { src: 'audio/sfx/sfx_ch00_stone_2.wav', frame: fireFrame + 23, volume: 0.27 },
          combatCue('debris', fireFrame + 11, 0.27),
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: fireFrame + 24, volume: 0.20 },
        ]}
      />

      {!cutToShrine ? (
        <ParallaxStage
          layerMode="plate"
          slug="thanh-ninh-vien"
          zoom={1 + strikeZoom(recoil, 0.14)}
          transformOrigin="721px 644px"
          shakeX={shakeAmp > 0 ? Math.sin(frame * 4.5) * shakeAmp : 0}
          shakeY={shakeAmp > 0 ? Math.cos(frame * 5.2) * shakeAmp * 0.7 : 0}
          particleType="embers"
          particleCount={35}
        >
          <SvgPropShowcase src="dao-cu/hong-y-dai-phao.svg" x={580} y={660} width={380} height={260} appearFrame={20} label="Hồng Y Đại Pháo (1626)" />
          <FloatingPortraitBadge slug="vien-sung-hoan" name="Viên Sùng Hoán" subtitle="Trấn thủ Ninh Viễn" x={520} y={400} appearFrame={40} />
          <FloatingPortraitBadge slug="no-nhi-cap-xich" name="Nỗ Nhĩ Cáp Xích" x={1260} y={460} appearFrame={120} />
          <FloatingPortraitBadge slug="hoang-thai-cuc" name="Hoàng Thái Cực" x={1490} y={540} appearFrame={180} />
          <CannonDischarge x={721} y={644} age={recoil} />
        </ParallaxStage>
      ) : (
        <ParallaxStage layerMode="plate" slug="noi-that-nha-go-dem-tuyet" particleType="snow" particleCount={30}>
          <SvgPropShowcase src="dao-cu/ban-tho-vien-sung-hoan.svg" x={960} y={580} width={380} height={300} appearFrame={650} label="Linh đường Viên Sùng Hoán (1630)" />
        </ParallaxStage>
      )}

      <StepProgressPill portraitSlug="vien-sung-hoan" totalSteps={5} activeStep={1} stepLabel="NINH VIỄN 1626" />
      <WoodenSkillPlaque
        text="HỒNG Y ĐẠI PHÁO · 1626"
        subtext="Kỹ thuật Bồ Đào Nha – Hà Lan chặn đứng kỵ binh Bát Kỳ"
        startFrame={fireFrame - 20}
        endFrame={635}
        x={960}
        top={122}
      />
      <RubberStamp
        text="HỎA KHÍ LÊN NGÔI"
        startFrame={fireFrame + 24}
        endFrame={635}
        x={960}
        y={258}
        angle={-4}
        size="md"
      />
      <ImpactFrameFlash frame={frame} impactAt={fireFrame} duration={3} x={721} y={644} accent="#FFF2CE" />
      <SceneTransitionOverlay mode="push-bar" startFrame={0} durationInFrames={16} />
    </AbsoluteFill>
  );
};

const Scene32FallOfMing1644: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-32'];
  const princessAt = cueFrame('SC-32', 'Công chúa Trường Bình', 110);
  const turn = cueFrame('SC-32', 'Ngô Tam Quế mở cửa Sơn Hải Quan', 380);
  const cutToTimeline = frame >= turn;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-32.wav"
        totalDurationFrames={dur}
        sfxCues={[{ src: 'audio/sfx/sfx_seal_stamp.wav', frame: turn + 5, volume: 0.7 }]}
      />

      {!cutToTimeline ? (
        <ParallaxStage layerMode="plate" slug="noi-dien-hoang-cung-nha-thanh-master" plateFilter="brightness(0.66) saturate(0.83)">
          <FloatingPortraitBadge slug="sung-trinh" name="Vua Sùng Trinh" subtitle="1644 · Cảnh Sơn" x={520} y={490} appearFrame={20} />
          <FloatingPortraitBadge slug="cong-chua-truong-binh" name="Công chúa Trường Bình" x={960} y={490} size={162} appearFrame={princessAt} />
          <FloatingPortraitBadge slug="ly-tu-thanh" name="Lý Tự Thành" x={1400} y={490} appearFrame={190} />
        </ParallaxStage>
      ) : (
        <TimelineScroll
          title="Minh – Thanh"
          subtitle="Năm 1644"
          dynasties={[
            { label: 'Cuối Minh', startX: 160, endX: 980, color: '#9E4B3B' },
            { label: 'Đại Thanh (1644)', startX: 988, endX: 1760, color: '#4E5B6E' },
          ]}
          milestones={[
            { id: 'sc32-1644', year: '1644', title: 'Giáp Thân quốc biến', caption: 'Nhà Minh sụp đổ', x: 984, appearFrame: 390 },
            { id: 'sc32-vtc', year: 'Ra khơi', title: 'Viên Thừa Chí', caption: 'Minh chủ 7 tỉnh lánh ra Nam Dương', x: 1420, portraitSlug: 'vien-thua-chi', appearFrame: 460 },
          ]}
        />
      )}

      <StepProgressPill portraitSlug="vien-thua-chi" totalSteps={5} activeStep={2} stepLabel="GIÁP THÂN 1644" />
      <RubberStamp
        text="1644 · GIÁP THÂN QUỐC BIẾN"
        startFrame={turn + 5}
        endFrame={dur - 8}
        x={960}
        y={185}
        angle={-4}
        size="lg"
      />
      <InkBrushIntroCard
        startFrame={575}
        endFrame={dur - 8}
        eyebrow="BÍCH HUYẾT KIẾM"
        name="Viên Thừa Chí"
        subtitle="Minh chủ 7 tỉnh · Giương buồm sang Nam Dương"
        align="left"
        top={810}
      />
    </AbsoluteFill>
  );
};

const Scene33MandarinDuckBlades: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = SCENE_DURATIONS['SC-33'];
  const bladesAt = cueFrame('SC-33', 'Uyên Ương Đao', 25);
  const joinAt = cueFrame('SC-33', 'ghép hai thanh đao lại', 335);
  const maximAt = cueFrame('SC-33', 'Nhân giả vô địch', 436);
  const detail = revealText(frame - joinAt, fps * 1.15);

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-33.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_sword_ring.wav', frame: joinAt + 4, volume: 0.45 },
          combatCue('ring', joinAt + 5, 0.21),
          { src: 'audio/sfx/sfx_ch00_parchment.wav', frame: maximAt, volume: 0.37 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: maximAt + 6, volume: 0.20 },
        ]}
      />

      <ParallaxStage layerMode="plate" slug="nen-toi-trung-bay-bao-khi" showFxLayer={false}
        zoom={1.01 + detail * 0.12 + strikeZoom(frame - joinAt - 4, 0.075)} transformOrigin="960px 592px"
        particleType="mist" particleCount={11} particleIntensity={0.25}
        ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 53%,#dbb57421,transparent 49%)' }} />}>
        {frame < maximAt ? (
          <SvgPropShowcase src="dao-cu/uyen-uong-dao.svg" x={960} y={560}
            width={715} height={545} appearFrame={bladesAt} />
        ) : (
          <SvgPropShowcase src="dao-cu/uyen-uong-dao-va-cuon-tranh.svg" x={960} y={616}
            width={810} height={610} appearFrame={maximAt} />
        )}
        {frame < maximAt && <ActionLayer>
          <ImpactBloom x={960} y={560} age={frame - joinAt - 4} color="#EACE96" radius={97} strength={0.65} />
        </ActionLayer>}
      </ParallaxStage>

      <StepProgressPill totalSteps={5} activeStep={3} stepLabel="UYÊN ƯƠNG ĐAO" />
      <WoodenSkillPlaque
        text="UYÊN ƯƠNG ĐAO"
        subtext="Bí quyết vô địch thiên hạ của triều Thanh"
        startFrame={bladesAt}
        endFrame={maximAt}
        x={960}
        top={122}
      />
      <KeywordCallout text="“Nhân giả vô địch”" subtext="Người có lòng nhân từ mới không có kẻ thù"
        frame={frame} startFrame={maximAt} endFrame={dur - 8} top={108} />
      <RubberStamp
        text="NHÂN GIẢ VÔ ĐỊCH"
        startFrame={maximAt + 6}
        endFrame={dur - 8}
        x={1490}
        y={320}
        angle={-5}
        size="lg"
      />
      <ImpactFrameFlash frame={frame} impactAt={joinAt + 4} duration={2} x={960} y={560} accent="#FFF2CE" />
    </AbsoluteFill>
  );
};

const Scene34WeiXiaobaoPalace: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-34'];
  const speech = SCENE_SPEECH_INTERVALS['SC-34'];
  const talking = isSpeechIntervalActive(frame, speech);
  const nun = cueFrame('SC-34', 'Cửu Nạn Sư Thái', Math.round(dur * 0.65));
  const flee = cueFrame('SC-34', 'Thần Hành Bách Biến', Math.round(dur * 0.76));
  const reprise = frame >= nun && frame < Math.min(flee, nun + 102);
  const escape = frame >= flee;
  const runX = interpolate(frame, [flee, flee + 38], [560, 2280], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-34.wav"
        totalDurationFrames={dur}
        sfxCues={[{ src: 'audio/sfx/sfx_dice_rattle.wav', frame: 60, volume: 0.85 }]}
      />

      <ParallaxStage layerMode="plate" slug="noi-dien-hoang-cung-nha-thanh-master" variant="primary" particleType="mist" particleCount={16}>
        <GhostTrailLayer
          active={escape && frame < flee + 48}
          lags={[3, 6, 10]}
          renderGhost={(lag) => {
            const ghostFrame = Math.max(flee, frame - lag);
            const ghostX = interpolate(ghostFrame, [flee, flee + 38], [560, 2280], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <CharacterRig
                slug="vi-tieu-bao"
                archetype="youth"
                x={ghostX}
                yStand={950}
                scale={1.06}
                expression="happy"
                action="walk_hop"
                handPose="none"
                stateStartFrame={flee}
                showMotionFx={false}
              />
            );
          }}
        />
        <CharacterRig slug="vi-tieu-bao" archetype="youth" x={runX} yStand={950} scale={1.06} expression="happy"
          action={escape ? 'walk_hop' : 'hold'} handPose={escape ? 'none' : 'hold'} talking={talking} stateStartFrame={escape ? flee : 0} />
        <CharacterRig slug="vua-khang-hy" archetype="youth" x={1040} yStand={950} scale={1.06} expression="neutral" action="idle" />
        <CrownTitleBadge text="Vi Tiểu Bảo" x={560} y={392} startFrame={20} endFrame={nun} tone="crimson" scale={0.92} />
        <CrownTitleBadge text="Vua Khang Hy" x={1040} y={392} startFrame={20} endFrame={nun} tone="gold" scale={0.92} />
        <FloatingPortraitBadge slug="ngao-bai" name="Ngao Bái" subtitle="Bị bắt trong Ngự thư phòng" x={1440} y={500} appearFrame={420} />
      </ParallaxStage>

      {reprise && <ParallaxStage layerMode="plate" slug="noi-dien-hoang-cung-nha-thanh-master" plateFilter="brightness(0.66) saturate(0.83)">
        <FloatingPortraitBadge
          slug={frame < nun + 32 ? 'cong-chua-truong-binh' : 'cuu-nan-su-thai'}
          name={frame < nun + 32 ? 'Công chúa Trường Bình' : 'Cửu Nạn Sư Thái'}
          x={960} y={490} size={162} appearFrame={nun} />
      </ParallaxStage>}

      <StepProgressPill portraitSlug="vi-tieu-bao" totalSteps={5} activeStep={4} stepLabel="LỘC ĐỈNH KÝ" />
      <InkBrushIntroCard
        startFrame={140}
        endFrame={405}
        eyebrow="LỘC ĐỈNH KÝ · 1669"
        name="Vi Tiểu Bảo"
        subtitle="Xuất thân Lệ Xuân Viện · Nhân vật kỳ quặc nhất võ lâm"
        stampText="ĐỈNH CAO VÔ VÕ"
        align="right"
        top={145}
      />
      <WoodenSkillPlaque
        text="THẦN HÀNH BÁCH BIẾN"
        subtext="Chuyên dùng để chạy trốn khi gặp nguy hiểm"
        startFrame={flee}
        endFrame={dur - 15}
        x={960}
        top={122}
      />
    </AbsoluteFill>
  );
};

const Scene35CannonsVsKungfu: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = SCENE_DURATIONS['SC-35'];
  const battle = cueFrame('SC-35', 'một hạm đội Đại bác Hồng Y', 620);
  const treatyAt = cueFrame('SC-35', 'Hiệp ước Nerchinsk', 251);
  const gearAt = cueFrame('SC-35', 'bộ đồ nghề', 473);
  const armorAt = cueFrame('SC-35', 'Bảo y đao thương', 568);
  const listOpen = revealText(frame - gearAt, fps * 0.48);
  const gear = [
    { text: 'Bảo y đao thương bất nhập', at: armorAt },
    { text: 'Chủy thủ chém sắt như bùn', at: cueFrame('SC-35', 'chủy thủ chém sắt', 610) },
    { text: 'Hóa Thi Phấn và Mông Hãn Dược', at: cueFrame('SC-35', 'bột Hóa Thi Phấn', 669) },
    { text: 'Hạm đội Đại bác Hồng Y Khang Hy',
      at: Math.min(cueFrame('SC-35', 'lợi hại nhất', battle - fps), battle - fps) },
  ];
  const volley = cueFrame('SC-35', 'nã đạn san phẳng đảo Thần Long', battle + 175);
  const showBattle = frame >= battle;
  const recoil = frame - (frame >= volley + 39 ? volley + 46 : volley);
  const gunShake = ramp(recoil, [-1, 0, 2, 13], [0, 7.5, 6, 0]);

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-35.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_cannon_boom.wav', frame: volley, volume: 0.7 },
          { src: 'audio/sfx/sfx_cannon_boom.wav', frame: volley + 46, volume: 0.57 },
          combatCue('debris', volley + 11, 0.19),
          combatCue('debris', volley + 58, 0.14),
        ]}
      />

      {!showBattle ? (
        <HostStudio
          sceneId="SC-35"
          roomSlug="phong-nguoi-dan-ban-may-tinh"
          hostX={540}
          hostYStand={852}
          hostScale={1.08}
          gestures={[
            { at: cueFrame('SC-35', 'vô học, vô võ', 53), kind: 'explain' },
            { at: treatyAt, kind: 'point' },
            { at: cueFrame('SC-35', 'bảy cô vợ đẹp', 374), kind: 'nod' },
            { at: gearAt, kind: 'point' },
            { at: armorAt, kind: 'explain' },
          ]}
          zoom={1.27} transformOrigin="724px 609px"
          wallSlot={
            <StudioTextPanel
              title="Bộ đồ nghề Vi Tiểu Bảo"
              eyebrow="Lộc Đỉnh Ký"
              startFrame={treatyAt}
              align="left"
              stampText="VŨ KHÍ THỜI ĐẠI"
              accentBarColor="#2B5B84"
            >
              <div style={{ display: 'grid', gridTemplateRows: `${listOpen}fr` }}>
                <div style={{ overflow: 'hidden', minHeight: 0 }}>
                  <ul style={{ margin: '8px 0 4px', paddingLeft: 26, fontSize: 22, lineHeight: 1.18 }}>
                    {gear.map(({ text, at }) => (
                      <li key={text} style={{ opacity: revealText(frame - at + 1, fps * 0.2) }}>
                        <SpokenText startFrame={at}>{text}</SpokenText>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {frame < gearAt ? (
                <div style={{ height: 111, position: 'relative' }}>
                  <SvgPropShowcase src="dao-cu/hiep-uoc-nerchinsk.svg" x={240} y={52} width={165} height={104} appearFrame={treatyAt} />
                </div>
              ) : (
                <div style={{ position: 'relative', width: 360, height: 190, margin: '0 auto', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', left: '50%', top: 0, width: 640, transform: 'translateX(-50%) scale(0.52)', transformOrigin: 'top center' }}>
                    <BalanceScaleDiagram
                      leftLabel="Võ công cá nhân"
                      rightLabel="Hạm đội Đại bác"
                      tilt={1}
                      startFrame={gearAt}
                    />
                  </div>
                </div>
              )}
            </StudioTextPanel>
          }
        />
      ) : (
        <ParallaxStage
          layerMode="plate"
          slug="dao-than-long"
          zoom={1 + strikeZoom(recoil, 0.10)}
          transformOrigin="1427px 623px"
          shakeX={Math.sin(recoil * 3.5) * gunShake}
          particleType="embers"
          particleCount={65}
        >
          <CharacterRig slug="vi-tieu-bao" archetype="youth" x={540} yStand={950} scale={1.06} expression="happy" action="wave" propType="dagger" showProp />
          <CrownTitleBadge text="Lộc Đỉnh Công · Vi Tiểu Bảo" x={540} y={392} startFrame={battle + 6} endFrame={dur - 12} tone="crimson" scale={0.94} />
          <SvgPropShowcase src="dao-cu/co-than-long.svg" x={1390} y={448} width={220} height={210} appearFrame={battle} />
          <SvgPropShowcase src="dao-cu/hong-y-dai-phao.svg" x={1280} y={640} width={400} height={280} appearFrame={620} label="Pháo kích đảo Thần Long" />
          <CannonDischarge x={1427} y={623} age={recoil} />
        </ParallaxStage>
      )}

      <StepProgressPill portraitSlug="vi-tieu-bao" totalSteps={5} activeStep={5} stepLabel="ĐẢO THẦN LONG" />
      {showBattle && (
        <ImpactFrameFlash frame={frame} impactAt={volley} duration={2} x={1427} y={623} accent="#FFF2CE" />
      )}
    </AbsoluteFill>
  );
};

export const Ch06DaiBacLocDinh: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#1E1B22' }}>
    <Series>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-31']} name="SC-31 · Ninh Viễn 1626" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-31">
          <Scene31RedCannon />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-32']} name="SC-32 · Giáp Thân 1644" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-32">
          <Scene32FallOfMing1644 />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-33']} name="SC-33 · Uyên Ương Đao" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-33">
          <Scene33MandarinDuckBlades />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-34']} name="SC-34 · Lộc Đỉnh Ký" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-34">
          <Scene34WeiXiaobaoPalace />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-35']} name="SC-35 · Đảo Thần Long" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-35">
          <Scene35CannonsVsKungfu />
        </SceneFinish>
      </Series.Sequence>
    </Series>
  </AbsoluteFill>
);
