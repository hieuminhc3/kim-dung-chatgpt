import React from 'react';
import { AbsoluteFill, Series, interpolate, useCurrentFrame } from 'remotion';
import { ActionLayer, actionPose, GroundSweep, handPoint, ramp, settle, weaponPoint, WeaponTrail, type MotionKey } from '../components/ActionChoreography';
import { SceneFinish } from '../components/SceneFinish';
import { ImpactBloom, strikeZoom } from '../components/CombatFX';
import { combatCue } from '../components/CombatSound';
import { AudioController, isSpeechIntervalActive } from '../components/AudioController';
import { CharacterRig } from '../components/CharacterRig';
import { CuuAmPage, WeaponManuscripts } from '../components/ForgeSecrets';
import { HostStudio } from '../components/HostStudio';
import { PALM_RECOVERY, PALM_WINDUP, palmShake, QiAction, qiCues } from '../components/HangLongPalm';
import { ParallaxStage } from '../components/ParallaxStage';
import { StudioTextPanel } from '../components/StudioTextPanel';
import { SpokenText } from '../components/SpokenText';
import { TimelineScroll } from '../components/TimelineScroll';
import { detailFont } from '../components/typography';
import { cueFrame, cueWordFrames } from '../config/sceneCues';
import { SCENE_DURATIONS, SCENE_SPEECH_INTERVALS, VIDEO_FPS } from '../config/timings';
import {
  ActionSlashKeywords,
  BalanceScaleDiagram,
  CharacterRimGlow,
  ContourQiAura,
  CrownTitleBadge,
  FloatingPortraitBadge,
  GhostTrailLayer,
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

const Scene21WudangFounding: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-21'];
  const sutra = cueFrame('SC-21', 'đều nghe lỏm được một phần Cửu Dương Chân Kinh', 350);
  const choose = cueFrame('SC-21', 'lập phái Nga Mi', sutra + 120);
  const isWudang = frame >= choose;
  const rollback = interpolate(frame, [0, sutra], [1273, 1263], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-21.wav"
        totalDurationFrames={dur}
        sfxCues={[{ src: 'audio/sfx/sfx_temple_bell.wav', frame: 45, volume: 0.9 }]}
      />

      <ParallaxStage
        layerMode="plate"
        slug={isWudang ? 'san-dai-dien-vo-dang-master' : 'san-chua-thieu-lam'}
        particleType={isWudang ? 'mist' : 'bamboo_leaves'}
        particleCount={24}
      >
        {!isWudang ? (
          <>
            <FloatingPortraitBadge slug="quach-tuong" name="Quách Tương" subtitle="1260–1284 · Lập phái Nga Mi" x={540} y={480} appearFrame={20} />
            <FloatingPortraitBadge slug="giac-vien" name="Giác Viễn" subtitle="Cửu Dương Chân Kinh" x={960} y={440} appearFrame={110} />
            <FloatingPortraitBadge slug="truong-quan-bao" name="Trương Quân Bảo" subtitle="1262–1263" x={1380} y={480} appearFrame={190} />
            <KeywordCallout text={`${Math.round(rollback)} · Trước đêm Tương Dương`} frame={frame}
              startFrame={0} endFrame={sutra} top={160} />
            {frame >= sutra && (
              <div style={{ position: 'absolute', left: 630, top: 639, width: 660, display: 'flex', justifyContent: 'space-between', color: '#ffe8af', font: `620 31px ${detailFont}`, textShadow: '0 3px 4px #321' }}>
                <span>‹ Nga Mi</span><span>Cửu Dương Chân Kinh</span><span>Võ Đang ›</span>
              </div>
            )}
          </>
        ) : (
          <>
            <SvgPropShowcase src="dao-cu/co-phai-nga-mi.svg" x={360} y={460} width={170} height={240} appearFrame={choose} />
            <CharacterRig
              slug="truong-tam-phong"
              archetype="elder"
              x={960}
              yStand={950}
              scale={1.08}
              hasBeard
              expression="neutral"
              action="idle"
              propType="slender_jade_sword"
              showFaceFx={false}
            />
            <CrownTitleBadge
              text="Trương Tam Phong"
              x={960}
              y={392}
              startFrame={choose + 4}
              endFrame={dur - 10}
              tone="jade"
            />
            <SvgPropShowcase src="dao-cu/co-phai-vo-dang.svg" x={1560} y={460} width={170} height={240}
              appearFrame={cueFrame('SC-21', 'lên núi Võ Đang', choose + 30)} />
          </>
        )}
      </ParallaxStage>

      <InkBrushIntroCard
        startFrame={choose + 8}
        endFrame={dur - 14}
        eyebrow="Sáng lập phái Võ Đang"
        name="Trương Tam Phong"
        subtitle="Thái Cực Quyền · Thái Cực Kiếm lấy nhu thắng cương"
        stampText="Ỷ THIÊN ĐỒ LONG KÝ"
        align="right"
        top={102}
      />
      <SceneTransitionOverlay mode="push-bar" startFrame={0} durationInFrames={16} />

    </AbsoluteFill>
  );
};

const Scene22EighteenToTwelve: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-22'];
  const speech = SCENE_SPEECH_INTERVALS['SC-22'];
  const talking = isSpeechIntervalActive(frame, speech);
  const solarAt = cueFrame('SC-22', 'Cửu Dương Thần Công', 200) + 18;
  const solarAge = frame - solarAt;
  const showSolar = solarAge >= -PALM_WINDUP && solarAge < PALM_RECOVERY;
  const loss = cueFrame('SC-22', 'Sử Hỏa Long', 450);
  const breakAt = cueFrame('SC-22', 'đập gãy Đồ Long Đao và Ỷ Thiên Kiếm', 810);
  const pageAt = breakAt + 57;
  const duelAt = breakAt + 101;
  const authentic = cueFrame('SC-22', 'Cửu Âm Chân Kinh chính tông', Math.round(dur * 0.78));
  const clawAt = cueFrame('SC-22', 'Cửu Âm Bạch Cốt Trảo', 1073) + 11;
  const answerAt = authentic + 12;
  const clawAge = frame - clawAt;
  const answerAge = frame - answerAt;
  const claw = actionPose(clawAge, [
    [-26, 0, 0, 15, 14, -21], [-6, -19, 14, -12, -61, -31], [0, 106, -18, 79, -76, 10],
    [7, 132, -9, 66, -28, 66], [27, 56, 0, 17, 13, -16],
  ]);
  const counter = actionPose(answerAge, [
    [-26, 0, 0, -23, 15, -16], [-13, 10, 0, -29, -8, -40], [0, -29, -6, 38, -57, 55],
    [13, -36, -4, 26, -47, 34], [38, 9, 0, -29, 6, -18],
  ]);
  const clawX = 612 + claw.step - ramp(answerAge, [0, 10, 27], [0, 95, 74], settle);
  const counterX = 1310 + counter.step;
  const female = { archetype: 'female' as const, scale: 1.04 };
  const clawHand = handPoint({ ...female, x: clawX, yStand: 935 + claw.rise, hand: claw.hand });
  const counterHand = handPoint({ ...female, x: counterX, yStand: 926 + counter.rise, hand: counter.hand, flipX: true });

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-22.wav"
        totalDurationFrames={dur}
        sfxCues={[...qiCues(solarAt, 0.41),
          { src: 'audio/sfx/sfx_page_turn.wav', frame: loss, volume: 0.56 },
          { src: 'audio/sfx/sfx_sword_clash.wav', frame: breakAt, volume: 0.58 },
          { src: 'audio/sfx/sfx_sword_ring.wav', frame: breakAt + 7, volume: 0.23, durationInFrames: 26, fadeOutFrames: 12 },
          combatCue('ring', breakAt + 2, 0.19),
          { src: 'audio/sfx/sfx_page_turn.wav', frame: pageAt, volume: 0.28 },
          { src: 'audio/sfx/sfx_bamboo_whoosh.wav', frame: clawAt - 2, volume: 0.43 },
          { src: 'audio/sfx/sfx_qi_wave.wav', frame: answerAt, volume: 0.39 }]}
      />

      {frame < breakAt ? (
      <ParallaxStage layerMode="plate" slug="san-dai-dien-vo-dang-master" showFxLayer={false} particleType="mist" particleCount={18} particleIntensity={0.4}
        zoom={showSolar ? 1.16 + strikeZoom(solarAge, 0.108) : 1} transformOrigin="680px 670px" {...palmShake(solarAge)}>
        <CharacterRimGlow x={580} y={950} ringAt={solarAt} color="#F6D27A99" active={showSolar}>
          <ContourQiAura
            x={580}
            yStand={950}
            scale={1.08}
            tone="ember"
            variant="solar_taiji"
            active={showSolar}
            intensity={1.25}
            seed="sc22-tvk"
          >
            {showSolar ? (
              <QiAction age={solarAge} slug="truong-vo-ky" mode="solar" x={580} yStand={950} />
            ) : (
              <CharacterRig
                slug="truong-vo-ky"
                archetype="male"
                x={580}
                yStand={950}
                scale={1.08}
                expression={frame < 280 ? 'angry' : 'neutral'}
                action="hold"
                handPose="palm"
                talking={talking}
                showFaceFx={false}
              />
            )}
          </ContourQiAura>
        </CharacterRimGlow>
        <CrownTitleBadge
          text="Trương Vô Kỵ"
          x={580}
          y={405}
          startFrame={12}
          endFrame={breakAt - 8}
          tone="gold"
        />

        <FloatingPortraitBadge slug="su-hoa-long" name="Sử Hỏa Long" x={1260} y={380} appearFrame={loss} />
        {frame >= loss && (
          <div style={{
            position: 'absolute',
            left: 1260,
            top: 720,
            transform: 'translate(-50%, -50%)',
            zIndex: 42,
            pointerEvents: 'none',
          }}>
            <PowerMeterBar
              label="Hàng Long Thập Bát Chưởng"
              totalSegments={18}
              activeSegments={frame < loss + 48 ? 18 : frame < loss + 96 ? 14 : 12}
              startFrame={loss}
              accentColor={frame < loss + 96 ? '#C29023' : '#B8352A'}
              stampText="18 ➔ 14 ➔ 12 CHƯỞNG"
            />
          </div>
        )}
      </ParallaxStage>
      ) : (
        (frame < duelAt ? (
          <ParallaxStage layerMode="plate" slug="nen-toi-trung-bay-bao-khi"
            zoom={ramp(frame - breakAt, [0, 12, 68], [1.12, 1.12, 1.025], settle)}
            transformOrigin="960px 548px"
            shakeX={Math.sin((frame - breakAt) * 2.9) * ramp(frame - breakAt, [0, 11], [4, 0])}>
            {frame < pageAt ? <WeaponManuscripts frame={frame} breakAt={breakAt}
              revealAt={[breakAt + 16, breakAt + 9, breakAt + 20]} /> : <CuuAmPage />}
          </ParallaxStage>
        ) : (
          <ParallaxStage layerMode="plate" slug="co-mo-thach-that-cuu-am" showFxLayer={false}
            zoom={frame >= authentic - 26 ? 1.25 : 1.07}
            transformOrigin={frame >= authentic - 26 ? '1160px 708px' : '939px 716px'}
            plateFilter="brightness(0.93) contrast(1.08)"
            ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 53% 66%, #e7d5b224, transparent 56%), linear-gradient(0deg, #2d283934, transparent 43%)' }} />}>
            <ContourQiAura
              x={clawX}
              yStand={935 + claw.rise}
              scale={1.04}
              tone="violet"
              variant="phantom_claw"
              active={clawAge >= -20 && clawAge <= 26}
              intensity={1.2}
              seed="sc22-ccn"
            >
              <CharacterRig slug="chu-chi-nhuoc" {...female} x={clawX} yStand={935 + claw.rise}
                expression={answerAge >= 5 ? 'surprised' : 'angry'} action="idle" handPose="palm" handGesture={claw.hand}
                showFaceFx={false} />
            </ContourQiAura>
            <CrownTitleBadge
              text="Chu Chỉ Nhược"
              x={clawX}
              y={435 + claw.rise}
              startFrame={duelAt + 6}
              endFrame={authentic - 18}
              tone="crimson"
            />
            {frame >= authentic - 108 && (
              <ContourQiAura
                x={counterX}
                yStand={926 + counter.rise}
                scale={1.04}
                tone="jade"
                variant="silk_ribbon"
                active={answerAge >= -18 && answerAge <= 34}
                intensity={1.25}
                seed="sc22-hsnt"
              >
                <CharacterRig slug="hoang-sam-nu-tu" {...female} x={counterX} yStand={926 + counter.rise}
                  expression="neutral" action="idle" handPose="palm" handGesture={counter.hand} flipX
                  showFaceFx={false} />
              </ContourQiAura>
            )}
            <CrownTitleBadge
              text="Hoàng Sam Nữ Tử"
              x={counterX}
              y={426 + counter.rise}
              startFrame={authentic - 96}
              endFrame={dur - 12}
              tone="jade"
            />
            <ActionLayer>
              {clawAge >= -2 && clawAge <= 15 && <g opacity={ramp(clawAge, [-2, 2, 15], [0, 0.93, 0])}
                transform={`translate(${clawHand.x + 12 * (clawAge + 2)} ${clawHand.y - 20}) rotate(-18)`}>
                {[0, 1, 2].map((i) => <path key={i} d={`M${22 * i} ${-67 + 20 * i}Q${125 + 21 * i} ${-31 + 17 * i} ${17 + 23 * i} ${43 + 11 * i}Q${96 + 29 * i} ${-23 + 17 * i} ${22 * i} ${-67 + 20 * i}Z`}
                  fill={i === 1 ? '#f2bcbc' : '#ca787f'} stroke="#612d40" strokeWidth={2} />)}
              </g>}
              {answerAge >= -1 && answerAge <= 28 && [0, 5].map((lag) => {
                const spread = ramp(answerAge - lag, [-1, 14, 24], [0.22, 1, 1.3], settle);
                const alpha = ramp(answerAge - lag, [-1, 2, 12, 23], [0, 0.83, 0.71, 0]);
                return <g key={lag} opacity={alpha}
                  transform={`translate(${counterHand.x - 95 * spread} ${counterHand.y - 15}) rotate(13) scale(${spread})`}>
                  <path d="M36-119Q-110-103-119 3T37 116Q-65 67-69-2T36-119Z"
                    fill="#d9e3d2" fillOpacity={0.68} stroke="#779286" strokeWidth={3} />
                  <path d="M-8-95Q-97-61-92 8T-7 99" fill="none" stroke="#fff5d4" strokeWidth={4} />
                </g>;
              })}
            </ActionLayer>
          </ParallaxStage>
        ))
      )}
      <WoodenSkillPlaque
        text="CỬU DƯƠNG THẦN CÔNG"
        startFrame={solarAt - PALM_WINDUP}
        endFrame={solarAt + PALM_RECOVERY}
        top={116}
      />
      <WoodenSkillPlaque
        text="CỬU ÂM BẠCH CỐT TRẢO"
        startFrame={duelAt}
        endFrame={authentic - 12}
        top={116}
      />
      <WoodenSkillPlaque
        text="CỬU ÂM CHÂN KINH CHÍNH TÔNG"
        startFrame={authentic - 12}
        endFrame={dur}
        top={116}
      />
      <ImpactFrameFlash frame={frame} impactAt={breakAt} duration={2} x={960} y={548} />
      <ImpactFrameFlash frame={frame} impactAt={answerAt} duration={2} x={1060} y={720} />
    </AbsoluteFill>
  );
};

const Scene23MingDynasty1368: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-23'];
  const stampFrame = 180;

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-23.wav"
        totalDurationFrames={dur}
        sfxCues={[{ src: 'audio/sfx/sfx_seal_stamp.wav', frame: stampFrame, volume: 0.92 }]}
      />

      <TimelineScroll
        title="Từ Nguyên sang Minh"
        subtitle="1368 · Nhà Minh thành lập"
        dynasties={[
          { label: 'Cuối Nguyên', startX: 160, endX: 920, color: '#7D745D' },
          { label: 'Đại Minh (1368)', startX: 928, endX: 1760, color: '#9E4B3B' },
        ]}
        milestones={[
          {
            id: 'sc23-cnc',
            year: '1368',
            title: 'Chu Nguyên Chương',
            caption: 'Lập nhà Minh · Kìm kẹp võ lâm',
            x: 924,
            portraitSlug: 'chu-nguyen-chuong',
            appearFrame: 30,
          },
          {
            id: 'sc23-zwj',
            year: 'Quy ẩn',
            title: 'Trương Vô Kỵ',
            x: 1320,
            portraitSlug: 'truong-vo-ky',
            appearFrame: 90,
            fadeOutStartFrame: 220,
            fadeOutEndFrame: 460,
          },
          {
            id: 'sc23-tm',
            year: 'Biên viễn',
            title: 'Triệu Mẫn',
            x: 1560,
            portraitSlug: 'trieu-man',
            appearFrame: 110,
            fadeOutStartFrame: 220,
            fadeOutEndFrame: 460,
          },
        ]}
      >
        <SvgPropShowcase
          src="dao-cu/co-phai-minh-giao.svg"
          x={520}
          y={509}
          width={130}
          height={148}
          appearFrame={10}
          opacity={frame >= stampFrame ? 0.35 : 1}
        />
      </TimelineScroll>

      <RubberStamp
        text="1368 · HOÀNG QUYỀN KÌM KẸP"
        startFrame={stampFrame}
        x={520}
        y={525}
        angle={-6}
        size="md"
      />

    </AbsoluteFill>
  );
};

const Scene24HostSpeedPivot: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-24'];
  const panelTitleAt = cueFrame('SC-24', 'Tiếu Ngạo Giang Hồ', 80);
  const qiSectAt = cueFrame('SC-24', 'Khí tông và Kiếm tông', 285);
  const swordSectAt = cueFrame('SC-24', 'Kiếm tông', 308);
  const lostAt = cueFrame('SC-24', 'ngày càng thất truyền', 397);
  const shortcut = cueFrame('SC-24', 'con đường tắt cực đoan', 536);

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-24.wav"
        totalDurationFrames={dur}
        sfxCues={[{ src: 'audio/sfx/sfx_chart_draw.wav', frame: panelTitleAt - 8, volume: 0.85 }]}
      />

      <HostStudio
        sceneId="SC-24"
        roomSlug="phong-nguoi-dan-ban-may-tinh"
        hostX={540}
        hostYStand={852}
        hostScale={1.08}
        expression={frame >= shortcut && frame < shortcut + 28 ? 'surprised' : 'neutral'}
        gestures={[
          { at: panelTitleAt, kind: 'point' },
          { at: qiSectAt, kind: 'point' },
          { at: lostAt, kind: 'explain' },
          { at: shortcut, kind: 'nod' },
        ]}
        zoom={1.27} transformOrigin="724px 609px"
        wallSlot={
          <StudioTextPanel
            title="Tiếu Ngạo Giang Hồ"
            eyebrow="Bộ 6/15"
            startFrame={panelTitleAt - 8}
            titleAt={panelTitleAt}
            titleWordFrames={cueWordFrames('SC-24', 'Tiếu Ngạo Giang Hồ')}
            stampText="BƯỚC NGOẶT"
            accentBarColor="#C29023"
          >
            <div style={{
              position: 'relative',
              width: 460,
              height: 256,
              margin: '6px auto 0',
              overflow: 'visible',
            }}>
              <div style={{
                transform: 'scale(0.72)',
                transformOrigin: 'top left',
              }}>
                <BalanceScaleDiagram
                  leftLabel="Khí Tông · Nội công suy kiệt"
                  rightLabel="Kiếm Tông · Tốc độ cực đoan"
                  tilt={frame >= swordSectAt ? 1 : -1}
                  startFrame={qiSectAt - 6}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 6 }}>
              <div style={{
                padding: '8px 8px',
                borderTop: '2px solid #9a503f',
                background: '#f0decd',
                borderRadius: 4,
                opacity: ramp(frame, [lostAt - 4, lostAt + 6], [0, 1]),
              }}>
                <div style={{ fontSize: 20, fontWeight: 680, lineHeight: 1.15 }}>
                  <SpokenText startFrame={lostAt} color="#7e342a">Khí Tông thất truyền</SpokenText>
                </div>
              </div>
              <div style={{
                padding: '8px 8px',
                borderTop: '2px solid #9c703d',
                background: '#f5e4bf',
                borderRadius: 4,
                opacity: ramp(frame, [shortcut - 4, shortcut + 6], [0, 1]),
              }}>
                <div style={{ fontSize: 20, fontWeight: 680, lineHeight: 1.15 }}>
                  <SpokenText startFrame={shortcut} color="#6b4429">Đường tắt Kiếm Tông</SpokenText>
                </div>
              </div>
            </div>
          </StudioTextPanel>
        }
      />

    </AbsoluteFill>
  );
};

const Scene25NineSwords: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-25'];
  const speech = SCENE_SPEECH_INTERVALS['SC-25'];
  const talking = isSpeechIntervalActive(frame, speech);
  const readOpening = cueFrame('SC-25', 'tìm sơ hở', 471);
  const example = cueFrame('SC-25', 'chỉ trong một chiêu', 653);
  const deflect = cueFrame('SC-25', 'Độc Cô Cửu Kiếm là môn kiếm thuật', 389) + 6;
  const strokes = [deflect, readOpening, readOpening + 19, example - 9, example + 3];
  const swordKeys: MotionKey[] = [
    [0, 0, 0, 0, 7, -17],
    [deflect - 17, 0, 0, 0, 7, -17], [deflect - 7, -18, 13, -2, 6, 63],
    [deflect, 48, -18, 26, -64, -34], [deflect + 6, 78, -10, -10, -53, -70], [deflect + 24, 42, 0, 0, 7, -16],
    [readOpening - 16, 42, 0, 0, 7, -16], [readOpening - 6, 25, 8, -24, -42, -80],
    [readOpening, 99, -11, 30, -38, 33], [readOpening + 6, 132, 0, 52, -29, 54],
    [readOpening + 14, 106, 7, 12, -15, 36], [readOpening + 19, 165, -16, 62, -48, 64],
    [readOpening + 25, 174, 0, 64, -40, 62], [readOpening + 43, 66, 0, 3, 8, -4],
    [example - 25, 66, 0, 3, 8, -4], [example - 15, 69, 11, -15, 21, 45],
    [example - 9, 134, -18, 31, -65, -24], [example - 4, 158, -14, 38, -72, -51],
    [example + 3, 211, -15, 79, -52, 65], [example + 8, 226, -8, 84, -46, 61],
    [example + 27, 145, 0, 12, 12, 11],
  ];
  const swordAt = (at: number) => {
    const pose = actionPose(at, swordKeys);
    return { x: 617 + pose.step, yStand: 947 + pose.rise, hand: pose.hand, scale: 1.08, archetype: 'male' as const };
  };
  const sword = swordAt(frame);
  const close = frame >= deflect - 20;
  const exampleShot = frame >= example - 25;
  const swingZoom = Math.max(...strokes.map((at, index) =>
    strikeZoom(frame - at, index === 4 ? 0.118 : 0.067)));

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-25.wav"
        totalDurationFrames={dur}
        sfxCues={strokes.flatMap((at, i) => [
          { src: 'audio/sfx/sfx_sword_ring.wav', frame: at - 1,
            volume: [0.38, 0.31, 0.36, 0.25, 0.48][i], durationInFrames: i === 4 ? 24 : 13 },
          combatCue('draw', at - 5, [0.21, 0.18, 0.18, 0.16, 0.27][i]),
        ])}
      />

      <ParallaxStage layerMode="plate" slug="dinh-nui-bien-may-hoang-hon" particleType="mist" particleCount={24}
        showFxLayer={false} particleIntensity={0.48} plateFilter="saturate(0.82) contrast(1.07)"
        zoom={(exampleShot ? 1.40 : close ? 1.24 : ramp(frame, [0, deflect - 20], [1.03, 1.11])) + swingZoom}
        transformOrigin={exampleShot ? '1022px 751px' : '860px 691px'}
        ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 64% 67%, transparent 20%, #27203945 100%)' }} />}>
        {!close && <FloatingPortraitBadge slug="phong-thanh-duong" name="Phong Thanh Dương" subtitle="Truyền Độc Cô Cửu Kiếm" x={340} y={400} appearFrame={25} />}
        {frame >= 40 && (
          <PhantomSilhouettes opacity={close ? 0.32 : 0.22} tone="cyan">
            <CharacterRig
              slug="phong-thanh-duong"
              archetype="elder"
              x={1340}
              yStand={925}
              scale={1.08}
              flipX
              hasBeard
              expression="neutral"
              action="hold"
              propType="slender_jade_sword"
              showProp
              showFaceFx={false}
            />
          </PhantomSilhouettes>
        )}
        <ActionLayer>
          {strokes.map((at, i) => (
            <WeaponTrail key={at} frame={frame} start={at - 5} end={at + 5}
              sample={(f, reach) => weaponPoint(swordAt(f), reach)} reach={216}
              width={i === 2 || i === 4 ? 28 : 55} color="#a7c7cf" core="#faf5de" />
          ))}
        </ActionLayer>
        <GhostTrailLayer
          active={strokes.some((at) => frame >= at - 6 && frame <= at + 8)}
          lags={[4, 8]}
          renderGhost={(lag) => {
            const past = swordAt(Math.max(0, frame - lag));
            return (
              <CharacterRig
                slug="lenh-ho-xung"
                archetype="male"
                x={past.x}
                yStand={past.yStand}
                scale={past.scale}
                expression="angry"
                action="idle"
                handPose="grip"
                handGesture={past.hand}
                showMotionFx={false}
                propType="slender_jade_sword"
                showProp
                showFaceFx={false}
              />
            );
          }}
        />
        <ContourQiAura
          x={sword.x}
          yStand={sword.yStand}
          scale={sword.scale}
          tone="ice"
          variant="nine_swords"
          active={frame >= deflect - 20 && frame <= example + 30}
          intensity={1.2}
          seed="sc25-lhx"
        >
          <CharacterRig
            slug="lenh-ho-xung"
            archetype="male"
            x={sword.x} yStand={sword.yStand} scale={sword.scale}
            expression={close ? 'angry' : 'neutral'}
            action="idle" handPose="grip" handGesture={sword.hand} showMotionFx={false}
            propType="slender_jade_sword"
            showProp
            talking={talking}
            showFaceFx={false}
          />
        </ContourQiAura>
        <CrownTitleBadge
          text="Lệnh Hồ Xung"
          x={sword.x}
          y={415 + (sword.yStand - 947)}
          startFrame={26}
          endFrame={example - 26}
          tone="navy"
        />

        <ActionLayer>
          <ImpactBloom {...weaponPoint(swordAt(example + 3), 216)} age={frame - example - 3}
            color="#D8E6E5" radius={83} strength={0.72} />
          <GroundSweep age={frame - example - 2} x={816} y={949} color="#c6bbab" />
        </ActionLayer>
      </ParallaxStage>

      <WoodenSkillPlaque
        text="ĐỘC CÔ CỬU KIẾM"
        subtext="Mất sạch nội lực vẫn phá vạn chiêu"
        startFrame={260}
        endFrame={dur - 15}
        top={104}
      />
      <ActionSlashKeywords
        items={[
          { label: 'kiếm', slashAt: strokes[0] },
          { label: 'đao', slashAt: strokes[1] },
          { label: 'thương', slashAt: strokes[2] },
          { label: 'roi', slashAt: strokes[3] },
          { label: 'chưởng', slashAt: strokes[4] },
        ]}
        startFrame={260}
        endFrame={dur - 15}
        y={236}
      />
      <ImpactFrameFlash frame={frame} impactAt={example + 3} duration={2} x={1020} y={650} />
    </AbsoluteFill>
  );
};

const Scene26SunflowerManual: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-26'];
  const speech = SCENE_SPEECH_INTERVALS['SC-26'];
  const talking = isSpeechIntervalActive(frame, speech);
  const needleAt = cueFrame('SC-26', 'cầm cây kim thêu', 747) + 12;
  const speedAt = cueFrame('SC-26', 'tốc độ tà dị', 1060) + 4;
  const musicAt = cueFrame('SC-26', 'Khi Lệnh Hồ Xung và Nhậm Doanh Doanh tấu khúc', Math.round(dur * 0.73));
  const swordDown = cueFrame('SC-26', 'rửa tay gác kiếm', musicAt + 75);
  const needleKeys: MotionKey[] = [
    [0, 0, 0, -15, 8, 10],
    [needleAt - 49, 0, 0, -15, 8, 10], [needleAt - 19, -16, 0, -30, -68, -39],
    [needleAt - 5, 8, 8, 19, -16, 21], [needleAt, -108, -32, 53, -62, 65],
    [needleAt + 7, -154, 0, 48, -59, 45], [needleAt + 27, -70, 0, 6, 0, 13],
    [speedAt - 15, -70, 0, 6, 0, 13], [speedAt - 5, -22, 9, -19, -9, -52],
    [speedAt, -210, -42, 51, -41, 76], [speedAt + 5, -243, -26, 43, -26, 111],
    [speedAt + 13, -154, 0, 12, 6, 28], [speedAt + 30, -150, 0, 1, 10, 9],
  ];
  const needlePose = (at: number) => {
    const motion = actionPose(at, needleKeys);
    return { x: 1380 + motion.step, yStand: 940 + motion.rise, scale: 1.08,
      archetype: 'angular_mature' as const, flipX: true, hand: motion.hand };
  };
  const needle = needlePose(frame);
  const sewing = frame >= needleAt - 51;
  const burst = frame >= speedAt - 15 ? speedAt : needleAt;
  const threadAge = frame - burst;
  const threadEye = weaponPoint(needle, 132);
  const trailingEye = weaponPoint(needlePose(Math.max(burst - 8, frame - 12)), 132);

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-26.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_page_turn.wav', frame: 24, volume: 0.41 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: 340, volume: 0.2 },
          ...[needleAt, speedAt].map((at, i) => ({
            src: 'audio/sfx/sfx_arrow_snap.wav', frame: at - 1, volume: i ? 0.4 : 0.29, durationInFrames: 12,
          })),
          combatCue('draw', speedAt - 5, 0.16),
          { src: 'audio/sfx/sfx_cam_tieu.wav', frame: musicAt, volume: 0.52, durationInFrames: 180 },
          { src: 'audio/sfx/sfx_sword_ring.wav', frame: swordDown, volume: 0.52 },
        ]}
      />

      {frame >= musicAt ? (
        <ParallaxStage layerMode="plate" slug="dinh-nui-bien-may-hoang-hon" particleType="mist" particleCount={18}>
          <SvgPropShowcase src="dao-cu/dan-cam-va-ong-tieu.svg" x={960} y={470} width={655} height={440} appearFrame={musicAt} />
          <KeywordCallout text="Tiếu Ngạo Giang Hồ" frame={frame} startFrame={musicAt + 10} endFrame={dur} top={150} />
          {frame >= swordDown && <SvgPropShowcase src="nhan-vat/lenh-ho-xung/hands/prop_slender_jade_sword.png"
            x={960} y={770} width={300} height={250} appearFrame={swordDown} label="Rửa tay gác kiếm" />}
        </ParallaxStage>
      ) : (
      <ParallaxStage layerMode="plate" slug="noi-dien-hac-moc-nhai-dem-master" showFxLayer={false}
        zoom={sewing ? ramp(frame, [needleAt - 51, needleAt + 30, speedAt + 9], [1.34, 1.22, 1.38], settle) : 1.06}
        transformOrigin={sewing ? '1194px 714px' : '835px 641px'}
        plateFilter="brightness(0.9) contrast(1.08)"
        particleType="embers" particleCount={13} particleIntensity={0.32}
        ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 61% 64%, #b8734020, transparent 53%), linear-gradient(0deg, #29172751, transparent 38%)' }} />}>
        {!sewing && <SvgPropShowcase src="dao-cu/sach-quy-hoa-bao-dien.svg" x={500} y={530} width={280} height={320} appearFrame={24} label="Quỳ Hoa Bảo Điển" />}

        {threadAge >= -3 && threadAge <= 8 && [7, 4].map((lag) => {
          const past = needlePose(frame - lag);
          return <div key={lag} style={{ position: 'absolute', inset: 0, opacity: lag === 7 ? 0.13 : 0.23, filter: 'saturate(0.65)' }}>
            <CharacterRig slug="dong-phuong-bat-bai" x={past.x} yStand={past.yStand} scale={past.scale}
              archetype={past.archetype} flipX expression="angry" action="idle" showFaceFx={false} />
          </div>;
        })}

        <ContourQiAura
          x={needle.x}
          yStand={needle.yStand}
          scale={needle.scale}
          tone="violet"
          variant="crimson_threads"
          active={(frame >= needleAt - 22 && frame <= needleAt + 28) || (frame >= speedAt - 18 && frame <= speedAt + 30)}
          intensity={1.25}
          seed="sc26-dpbb"
        >
          <CharacterRig
            slug="dong-phuong-bat-bai"
            archetype="angular_mature"
            x={needle.x} yStand={needle.yStand} scale={needle.scale}
            flipX
            expression={sewing ? 'angry' : 'neutral'}
            action="idle" handPose="grip" handGesture={needle.hand} showMotionFx={false}
            propType="embroidery_needle"
            showProp
            talking={talking}
            showFaceFx={false}
          />
        </ContourQiAura>
        <CrownTitleBadge
          text="Đông Phương Bất Bại"
          x={needle.x}
          y={402 + (needle.yStand - 940)}
          startFrame={20}
          endFrame={speedAt - 20}
          tone="crimson"
        />

        <ActionLayer>
          {threadAge > -6 && threadAge <= 23 && (
            <g opacity={ramp(threadAge, [-6, -1, 8, 23], [0, 1, 0.91, 0])}>
              <path d={`M${threadEye.x} ${threadEye.y} C${threadEye.x - 122} ${threadEye.y + 114}, ${trailingEye.x - 330} ${trailingEye.y - 75}, ${trailingEye.x - 112} ${trailingEye.y + 10} Q${trailingEye.x + 34} ${trailingEye.y + 92} ${trailingEye.x + 99} ${trailingEye.y - 17}`}
                fill="none" stroke="#ef817d" strokeWidth={4.6} strokeLinecap="round" />
              <circle cx={threadEye.x} cy={threadEye.y} r={5} fill="#fff1cb" />
            </g>
          )}
        </ActionLayer>
      </ParallaxStage>
      )}

      <WoodenSkillPlaque
        text="QUỲ HOA BẢO ĐIỂN"
        subtext="Tịch Tà Kiếm Phổ · Tốc độ quỷ dị"
        startFrame={24}
        endFrame={320}
        top={106}
      />
      <KeywordCallout
        text="Dục luyện thần công, dẫn đao tự cung"
        subtext="Đánh đổi nhân tính lấy tốc độ"
        frame={frame}
        startFrame={320}
        endFrame={714}
        top={118}
        accentColor="#FF8B7B"
      />
      <RubberStamp
        text="DẪN ĐAO TỰ CUNG"
        startFrame={340}
        endFrame={714}
        x={500}
        y={510}
        angle={-7}
        size="md"
      />
      <InkBrushIntroCard
        startFrame={715}
        endFrame={1045}
        eyebrow="Hắc Mộc Nhai"
        name="Đông Phương Bất Bại"
        subtitle="Cầm kim thêu · Tốc độ như quỷ như ma"
        stampText="TIẾU NGẠO GIANG HỒ"
        align="left"
        top={240}
      />
      <ImpactFrameFlash frame={frame} impactAt={speedAt} duration={2} x={1140} y={690} />
      <SceneTransitionOverlay mode="ink-blot" startFrame={musicAt} durationInFrames={18} />
    </AbsoluteFill>
  );
};

const Chapter04ProgressPill: React.FC = () => {
  const frame = useCurrentFrame();
  const s1End = SCENE_DURATIONS['SC-21'];
  const s2End = s1End + SCENE_DURATIONS['SC-22'];
  const s3End = s2End + SCENE_DURATIONS['SC-23'];
  const s4End = s3End + SCENE_DURATIONS['SC-24'];
  const s5End = s4End + SCENE_DURATIONS['SC-25'];

  let activeStep = 1;
  let stepLabel = 'VÕ ĐANG';
  let portraitSlug = 'truong-tam-phong';
  let hidden = false;

  if (frame < s1End) {
    activeStep = 1;
    stepLabel = 'VÕ ĐANG';
    portraitSlug = frame >= cueFrame('SC-21', 'lập phái Nga Mi', 845) ? 'truong-tam-phong' : 'truong-quan-bao';
  } else if (frame < s2End) {
    const lf = frame - s1End;
    const solarAt = cueFrame('SC-22', 'Cửu Dương Thần Công', 200) + 18;
    const breakAt = cueFrame('SC-22', 'đập gãy Đồ Long Đao và Ỷ Thiên Kiếm', 810);
    const duelAt = breakAt + 101;
    const authentic = cueFrame('SC-22', 'Cửu Âm Chân Kinh chính tông', Math.round(SCENE_DURATIONS['SC-22'] * 0.78));
    const clawAt = cueFrame('SC-22', 'Cửu Âm Bạch Cốt Trảo', 1073) + 11;
    const answerAt = authentic + 12;
    const showSolar = lf >= solarAt - PALM_WINDUP && lf < solarAt + PALM_RECOVERY;
    const inClaw = lf >= clawAt - 10 && lf <= clawAt + 22;
    const inAnswer = lf >= answerAt - 10 && lf <= answerAt + 28;
    activeStep = 2;
    stepLabel = 'CỬU DƯƠNG & CỬU ÂM';
    portraitSlug = lf >= duelAt ? 'hoang-sam-nu-tu' : 'truong-vo-ky';
    hidden = showSolar || inClaw || inAnswer;
  } else if (frame < s3End) {
    activeStep = 3;
    stepLabel = 'ĐẠI MINH 1368';
    portraitSlug = 'chu-nguyen-chuong';
  } else if (frame < s4End) {
    activeStep = 4;
    stepLabel = 'KHÍ & KIẾM TÔNG';
    portraitSlug = 'nguoi-dan-it';
  } else if (frame < s5End) {
    const lf = frame - s4End;
    const deflect = cueFrame('SC-25', 'Độc Cô Cửu Kiếm là môn kiếm thuật', 389) + 6;
    activeStep = 5;
    stepLabel = 'ĐỘC CÔ CỬU KIẾM';
    portraitSlug = 'lenh-ho-xung';
    hidden = lf >= deflect - 20;
  } else {
    const lf = frame - s5End;
    const needleAt = cueFrame('SC-26', 'cầm cây kim thêu', 747) + 12;
    const musicAt = cueFrame('SC-26', 'Khi Lệnh Hồ Xung và Nhậm Doanh Doanh tấu khúc', Math.round(SCENE_DURATIONS['SC-26'] * 0.73));
    activeStep = 6;
    stepLabel = 'HẮC MỘC NHAI';
    portraitSlug = 'dong-phuong-bat-bai';
    hidden = lf >= needleAt - 51 && lf < musicAt;
  }

  return (
    <StepProgressPill
      portraitSlug={portraitSlug}
      totalSteps={6}
      activeStep={activeStep}
      stepLabel={stepLabel}
      hidden={hidden}
    />
  );
};

export const Ch04YThienTieuNgao: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#1E1B22' }}>
    <Series>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-21']} name="SC-21 · Nga Mi và Võ Đang" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-21">
          <Scene21WudangFounding />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-22']} name="SC-22 · Cửu Dương và võ học thất truyền" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-22">
          <Scene22EighteenToTwelve />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-23']} name="SC-23 · Từ Nguyên sang Minh" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-23">
          <Scene23MingDynasty1368 />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-24']} name="SC-24 · Khí Tông và Kiếm Tông" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-24">
          <Scene24HostSpeedPivot />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-25']} name="SC-25 · Độc Cô Cửu Kiếm" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-25">
          <Scene25NineSwords />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-26']} name="SC-26 · Hắc Mộc Nhai" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-26">
          <Scene26SunflowerManual />
        </SceneFinish>
      </Series.Sequence>
    </Series>
    <Chapter04ProgressPill />
  </AbsoluteFill>
);
