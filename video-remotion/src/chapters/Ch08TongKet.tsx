import React from 'react';
import { AbsoluteFill, Img, Series, staticFile, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneFinish } from '../components/SceneFinish';
import { ActionLayer, actionPose, weaponPoint, WeaponTrail, type MotionKey } from '../components/ActionChoreography';
import { strikeZoom } from '../components/CombatFX';
import { combatCue } from '../components/CombatSound';
import { AudioController } from '../components/AudioController';
import { CharacterRig } from '../components/CharacterRig';
import { HangLongPalm, PALM_RECOVERY, PALM_WINDUP, palmShake, qiCues } from '../components/HangLongPalm';
import { HostStudio } from '../components/HostStudio';
import { ParallaxStage } from '../components/ParallaxStage';
import { BookTimeline } from '../components/BookTimeline';
import { StudioTextPanel } from '../components/StudioTextPanel';
import { SpokenText } from '../components/SpokenText';
import { revealText } from '../components/typography';
import { cueFrame, cueWordFrames } from '../config/sceneCues';
import { SCENE_DURATIONS, VIDEO_FPS } from '../config/timings';
import {
  ContourQiAura,
  ImpactFrameFlash,
  KeywordCallout,
  PowerMeterBar,
  RubberStamp,
  SceneTransitionOverlay,
  StepProgressPill,
  SvgPropShowcase,
} from './shared';

const Scene40FullScroll: React.FC = () => {
  const { fps } = useVideoConfig();
  const dur = SCENE_DURATIONS['SC-40'];
  const reveal = cueFrame('SC-40', 'toàn bộ cuộn giấy hai ngàn hai trăm năm', 40);
  const firstPage = Math.round(fps * 1.65);
  const pageDuration = Math.max(1, Math.floor((dur - reveal - firstPage - Math.round(fps * 4)) / 3));

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-40.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_ch00_parchment.wav', frame: reveal, volume: 0.58 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: reveal + 18, volume: 0.18 },
        ]}
      />

      <BookTimeline startFrame={reveal} pageStarts={[
        0, firstPage, firstPage + pageDuration, firstPage + 2 * pageDuration, firstPage + 3 * pageDuration,
      ]} />

      <RubberStamp
        text="2.200 NĂM · TOÀN CẢNH KIM DUNG"
        startFrame={reveal + 18}
        endFrame={dur - 8}
        x={960}
        y={190}
        angle={-3}
        size="lg"
      />
      <SceneTransitionOverlay mode="iris-open" startFrame={0} durationInFrames={18} />
    </AbsoluteFill>
  );
};

const Scene41FourLaws: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-41'];
  const palmsAt = [
    cueFrame('SC-41', 'mười tám chưởng', 398),
    cueFrame('SC-41', 'chỉ còn mười bốn', 519),
    cueFrame('SC-41', 'chỉ còn mười hai', 574),
  ];

  const laws = [
    {
      title: '1. Phễu rò rỉ truyền thừa',
      start: cueFrame('SC-41', 'Thứ nhất', 0),
      accentColor: '#C16E54',
      stampText: 'RÒ RỈ TRUYỀN THỪA',
      details: [
        { text: '18', at: palmsAt[0] },
        { text: '➔ 14', at: palmsAt[1] },
        { text: '➔ 12 chưởng', at: palmsAt[2] },
        { text: '· Lục Mạch ➔ Nhất Dương Chỉ', at: cueFrame('SC-41', 'từ Lục Mạch Thần Kiếm', 617) },
      ],
    },
    {
      title: '2. Ba đại đứt gãy chiến tranh',
      start: cueFrame('SC-41', 'Thứ hai', 620),
      accentColor: '#D4945B',
      stampText: 'ĐỨT GÃY CHIẾN TRANH',
      details: [
        { text: '1127 Tĩnh Khang', at: cueFrame('SC-41', 'Họa Tĩnh Khang', 855) },
        { text: '· 1273 Tương Dương', at: cueFrame('SC-41', 'đêm Tương Dương', 928) },
        { text: '· 1644 Giáp Thân', at: cueFrame('SC-41', 'biến cố Giáp Thân', 1029) },
      ],
    },
    {
      title: '3. Hoàng quyền thuần hóa giang hồ',
      start: cueFrame('SC-41', 'Thứ ba', 960),
      accentColor: '#C29023',
      stampText: 'HOÀNG QUYỀN THUẦN HÓA',
      details: [
        { text: 'Chu Nguyên Chương (1368)', at: cueFrame('SC-41', 'Chu Nguyên Chương', 1562) },
        { text: '· Đại hội Càn Long (1770)', at: cueFrame('SC-41', 'Đại hội Chưởng môn', 1621) },
      ],
    },
    {
      title: '4. Hỏa khí cận đại khai tử thần công',
      start: cueFrame('SC-41', 'Và thứ tư', 1350),
      accentColor: '#2B5B84',
      stampText: 'HỎA KHÍ KHAI TỬ',
      details: [
        { text: 'Hồng Y Đại Pháo', at: cueFrame('SC-41', 'Trước Hồng Y Đại Pháo', 1915) },
        { text: '& Súng kíp triều Thanh', at: cueFrame('SC-41', 'hay hạm đội pháo binh', 1969) },
      ],
    },
  ];

  const currentLaw = laws.reduce((index, law, next) => law.start <= frame ? next : index, -1);
  const activeLaw = currentLaw >= 0 ? laws[currentLaw] : laws[0];
  const lawVisual = [
    null,
    'boi-canh/thanh-tuong-duong-master/layers/00_illustrated_base_plate.png',
    'dao-cu/coc-ngoc.svg',
    'dao-cu/co-than-long.svg',
  ][currentLaw];

  const activeChưởng = frame >= palmsAt[2] ? 12 : frame >= palmsAt[1] ? 14 : 18;
  const meterLabel = frame >= palmsAt[2]
    ? 'Đời Sử Hỏa Long'
    : frame >= palmsAt[1]
      ? 'Đời Gia Luật Tề'
      : 'Hàng Long Chưởng · Kiều Phong';
  const meterColor = frame >= palmsAt[2] ? '#8C372B' : frame >= palmsAt[1] ? '#C26D2D' : '#C16E54';

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-41.wav"
        totalDurationFrames={dur}
        sfxCues={laws.map((l) => ({ src: 'audio/sfx/sfx_war_drum.wav', frame: l.start, volume: 0.8 }))}
      />

      <HostStudio
        sceneId="SC-41"
        roomSlug="phong-nguoi-dan-ke-sach-go"
        hostX={540}
        hostYStand={852}
        hostScale={1.08}
        gestures={[
          ...laws.map(({ start }) => ({ at: start + 12, kind: 'point' as const })),
          { at: cueFrame('SC-41', 'Trọn vẹn mười tám chưởng', 383), kind: 'explain' },
          { at: cueFrame('SC-41', 'từ Lục Mạch Thần Kiếm', 617), kind: 'nod' },
          { at: cueFrame('SC-41', 'biến cố Giáp Thân', 1058), kind: 'explain' },
          { at: cueFrame('SC-41', 'Đại hội Chưởng môn', 1640), kind: 'explain' },
          { at: cueFrame('SC-41', 'một viên đạn đồng', 2150), kind: 'nod' },
        ]}
        zoom={1.27} transformOrigin="724px 609px"
        wallSlot={currentLaw >= 0 && (
          <StudioTextPanel
            title={activeLaw.title}
            eyebrow="Quy luật võ học"
            align="left"
            startFrame={activeLaw.start}
            accentBarColor={activeLaw.accentColor}
            stampText={activeLaw.stampText}
            description={activeLaw.details.map(({ text, at }, index) => (
              <React.Fragment key={text}>
                {index > 0 && ' '}
                <SpokenText startFrame={at}>{text}</SpokenText>
              </React.Fragment>
            ))}
          >
            {lawVisual ? (
              <Img src={staticFile(lawVisual)} style={{
                display: 'block', width: '100%', height: 159, objectFit: 'contain', marginTop: 18, borderRadius: 5,
              }} />
            ) : (
              <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center' }}>
                <PowerMeterBar
                  label={meterLabel}
                  totalSegments={18}
                  activeSegments={activeChưởng}
                  startFrame={laws[0].start + 18}
                  accentColor={meterColor}
                />
              </div>
            )}
          </StudioTextPanel>
        )}
      />

      <StepProgressPill
        portraitSlug="nguoi-dan-it"
        totalSteps={4}
        activeStep={Math.max(1, currentLaw + 1)}
        stepLabel="QUY LUẬT VÕ HỌC"
        accentColor={activeLaw.accentColor}
      />
    </AbsoluteFill>
  );
};

const Scene42GrandFinaleMontage: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-42'];
  const palmAt = cueFrame('SC-42', 'Thiên Long Bát Bộ', 262);
  const humanAt = cueFrame('SC-42', 'Càng đi về cuối chặng đường', 391);
  const choiceAt = cueFrame('SC-42', 'biết đau, biết sợ', 626);
  const honorAt = cueFrame('SC-42', 'tinh thần trọng nghĩa khinh sinh', 952);
  const ensembleAt = honorAt - 24;
  const release = Math.min(palmAt + 52, humanAt - PALM_RECOVERY);
  const age = frame - release;
  const openingPalm = frame >= palmAt && frame < humanAt;
  const casting = age >= -PALM_WINDUP && age < PALM_RECOVERY;
  const ending = frame >= ensembleAt;
  const memoryStart = frame < palmAt ? 0 : openingPalm ? palmAt : frame < choiceAt ? humanAt : choiceAt;
  const zoom = interpolate(frame, [ensembleAt, dur], [1.065, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const swordAt = Math.min(humanAt + 44, choiceAt - 19);
  const swordShot = frame >= humanAt && frame < choiceAt;
  const swordKeys: MotionKey[] = [
    [-20, 0, 0, 0, 9, -16], [-7, -14, 8, -27, -29, -65],
    [0, 42, -12, 37, -48, 48], [2, 42, -12, 37, -48, 48],
    [5, 68, -6, 52, -27, 63], [24, 10, 0, 2, 9, -13],
  ];
  const swordPose = (at: number) => {
    const pose = actionPose(at - swordAt, swordKeys);
    return { x: 891 + pose.step, yStand: 938 + pose.rise, scale: 1.24, archetype: 'male' as const, hand: pose.hand };
  };
  const sword = swordPose(frame);
  const attackZoom = openingPalm ? strikeZoom(age, 0.102) : swordShot ? strikeZoom(frame - swordAt, 0.114) : 0;

  const heroes = [
    { slug: 'a-thanh', arch: 'female' as const, x: 180, y: 920, s: 0.78, flip: false },
    { slug: 'kieu-phong', arch: 'male' as const, x: 315, y: 935, s: 0.84, flip: false },
    { slug: 'doan-du', arch: 'youth' as const, x: 445, y: 925, s: 0.8, flip: false },
    { slug: 'hu-truc', arch: 'monk' as const, x: 575, y: 935, s: 0.8, flip: false },
    { slug: 'quach-tinh-tre', arch: 'male' as const, x: 705, y: 945, s: 0.84, flip: false },
    { slug: 'hoang-dung-tre', arch: 'female' as const, x: 830, y: 945, s: 0.82, flip: false },
    { slug: 'duong-qua', arch: 'male' as const, x: 960, y: 952, s: 0.88, flip: false },
    { slug: 'tieu-long-nu', arch: 'female' as const, x: 1090, y: 948, s: 0.84, flip: true },
    { slug: 'truong-tam-phong', arch: 'elder' as const, x: 1220, y: 942, s: 0.84, flip: true, beard: true },
    { slug: 'truong-vo-ky', arch: 'male' as const, x: 1350, y: 935, s: 0.82, flip: true },
    { slug: 'lenh-ho-xung', arch: 'male' as const, x: 1480, y: 930, s: 0.82, flip: true },
    { slug: 'vi-tieu-bao', arch: 'youth' as const, x: 1610, y: 925, s: 0.8, flip: true },
    { slug: 'ho-phi', arch: 'male' as const, x: 1740, y: 920, s: 0.8, flip: true },
  ];

  const flags = [
    'co-phai-thieu-lam.svg',
    'co-phai-vo-dang.svg',
    'co-phai-hoa-son-kiem.svg',
    'co-phai-cai-bang.svg',
    'co-phai-minh-giao.svg',
    'co-phai-toan-chan.svg',
    'co-phai-nhat-nguyet.svg',
    'co-phai-nga-mi.svg',
  ];

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-42.wav"
        totalDurationFrames={dur}
        sfxCues={[
          ...qiCues(release, 0.31),
          combatCue('draw', swordAt - 5, 0.21),
          combatCue('ring', swordAt + 1, 0.12),
          { src: 'audio/sfx/sfx_blizzard_wind.wav', frame: choiceAt, volume: 0.13,
            durationInFrames: ensembleAt - choiceAt, loop: true, fadeInFrames: 22, fadeOutFrames: 29 },
          { src: 'audio/sfx/sfx_flag_flutter.wav', frame: ensembleAt + 12, volume: 0.34 },
          { src: 'audio/sfx/sfx_temple_bell.wav', frame: honorAt, volume: 0.27 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: honorAt + 24, volume: 0.18 },
        ]}
      />

      {!ending ? (
        <ParallaxStage
          layerMode="plate"
          slug={frame < palmAt ? 'rung-truc-nang-suong-master' : openingPalm ? 'san-chua-thieu-lam'
            : frame < choiceAt ? 'dinh-nui-bien-may-hoang-hon' : 'vach-nui-tuyet-bien-may'}
          overscan={frame >= choiceAt}
          showFxLayer={false}
          zoom={1.075 + 0.18 * revealText(frame - memoryStart, 175) + attackZoom}
          transformOrigin={openingPalm ? '786px 698px' : '876px 664px'}
          particleType={frame >= choiceAt ? 'snow' : 'bamboo_leaves'}
          particleCount={24}
          particleIntensity={0.49}
          {...openingPalm ? palmShake(age) : {}}
          ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 48% 58%,transparent 36%,#2b223b66)' }} />}
        >
          {frame < palmAt ? (
            <CharacterRig slug="a-thanh" archetype="female" x={900} yStand={942} scale={1.22}
              expression="neutral" action="hold" handPose="grip" propType="bamboo_staff" showProp showFaceFx={false} />
          ) : openingPalm ? (
            casting ? (
              <ContourQiAura x={682} yStand={924} scale={1.12} active tone="gold" variant="dragon_flame" intensity={1.18} seed="sc42-hanglong">
                <HangLongPalm age={age} x={682} yStand={924} scale={1.12} />
              </ContourQiAura>
            ) : (
              <CharacterRig slug="kieu-phong" x={682} yStand={924} scale={1.12} expression="neutral" action="idle" showFaceFx={false} />
            )
          ) : frame < choiceAt ? (
            <>
              <ActionLayer>
                <WeaponTrail frame={frame} start={swordAt - 7} end={swordAt + 5}
                  sample={(at, reach) => weaponPoint(swordPose(at), reach)} reach={216} width={49}
                  color="#BCD9D7" core="#FFF1CD" />
              </ActionLayer>
              <ContourQiAura
                x={sword.x}
                yStand={sword.yStand}
                scale={sword.scale}
                active={frame >= swordAt - 20 && frame <= swordAt + 24}
                tone="ice"
                variant="nine_swords"
                intensity={1.12}
                seed="sc42-lhx"
              >
                <CharacterRig slug="lenh-ho-xung" x={sword.x} yStand={sword.yStand} scale={sword.scale}
                  expression={Math.abs(frame - swordAt) < 13 ? 'angry' : 'neutral'} action="idle" handPose="grip"
                  handGesture={sword.hand} propType="slender_jade_sword" showProp showMotionFx={false} showFaceFx={false} />
              </ContourQiAura>
            </>
          ) : (
            <CharacterRig slug="ho-phi" x={930} yStand={946} scale={1.28} expression="sad" action="hold"
              handPose="grip" propType="saber_dao" showProp handGesture={{ x: 8, y: 18, rotation: 57 }} showFaceFx={false} />
          )}
        </ParallaxStage>
      ) : (
      <ParallaxStage layerMode="plate" slug="dai-canh-nui-may-cam-montage-master" zoom={zoom} particleType="bamboo_leaves" particleCount={24}>
        {flags.map((flag, i) => (
          <SvgPropShowcase
            key={flag}
            src={`dao-cu/${flag}`}
            x={210 + i * 214}
            y={500}
            width={115}
            height={165}
            appearFrame={ensembleAt + 5 + i * 6}
          />
        ))}

        {heroes.map((hero, index) => {
          const distance = index - 6;
          const arrive = revealText(frame - ensembleAt - Math.abs(distance) * 3, 18);
          const heroX = hero.x + distance * (arrive - 1) * 6;
          const heroY = hero.y + (1 - arrive) * 28;
          const heroScale = hero.s * (0.97 + arrive * 0.03);
          return (
            <AbsoluteFill key={hero.slug} style={{ opacity: arrive }}>
              <CharacterRig
                slug={hero.slug}
                archetype={hero.arch}
                x={heroX}
                yStand={heroY}
                scale={heroScale}
                flipX={hero.flip}
                hasBeard={hero.beard}
                expression={frame >= honorAt + 40 + index * 2 ? 'happy' : 'neutral'}
                action="idle"
                showFaceFx={false}
              />
            </AbsoluteFill>
          );
        })}
      </ParallaxStage>
      )}

      {openingPalm && (
        <ImpactFrameFlash frame={frame} impactAt={release} duration={2} x={786} y={698} accent="#FFF2CE" />
      )}
      {swordShot && (
        <ImpactFrameFlash frame={frame} impactAt={swordAt} duration={2} x={980} y={664} accent="#FFF2CE" />
      )}
      <KeywordCallout
        text="Võ công có thể tàn phai — Chữ HIỆP vạn cổ trường tồn"
        frame={frame}
        startFrame={honorAt}
        endFrame={dur - 25}
        top={78}
        accentColor="#FFE4A8"
      />
      <RubberStamp
        text="CHỮ HIỆP TRƯỜNG TỒN"
        startFrame={honorAt + 24}
        endFrame={dur - 25}
        x={960}
        y={270}
        angle={-3}
        size="lg"
      />
    </AbsoluteFill>
  );
};

const Scene43Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = SCENE_DURATIONS['SC-43'];
  const farewell = cueFrame('SC-43', 'hẹn gặp lại các bạn', 372);
  const fadeOut = interpolate(frame, [dur - 55, dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill>
      <AudioController
        voiceoverSrc="audio/voiceover/SC-43.wav"
        totalDurationFrames={dur}
        sfxCues={[
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: farewell - 18, volume: 0.16 },
          { src: 'audio/sfx/sfx_seal_stamp.wav', frame: farewell, volume: 0.16 },
          { src: 'audio/sfx/sfx_page_turn.wav', frame: dur - 75, volume: 0.8 },
        ]}
      />

      <HostStudio
        sceneId="SC-43"
        roomSlug="phong-nguoi-dan-ban-may-tinh"
        hostX={540}
        hostYStand={852}
        hostScale={1.08}
        expression={frame >= farewell - 3 && frame < farewell + 29 ? 'happy' : 'neutral'}
        gestures={[
          { at: 24, kind: 'nod' },
          { at: cueFrame('SC-43', 'nhiều tiếc nuối nhất', 260), kind: 'explain' },
          { at: farewell, kind: 'wave' },
        ]}
        zoom={1.27} transformOrigin="724px 609px"
        wallSlot={
          <StudioTextPanel
            title="Cảm ơn bạn đã đồng hành!"
            eyebrow="2.200 năm vũ trụ Kim Dung"
            accentBarColor="#C29023"
            titleWordFrames={cueWordFrames('SC-43', 'Cảm ơn bạn đã đồng hành')}
            description={(
              <>
                <SpokenText startFrame={cueFrame('SC-43', 'Trong mười lăm bộ truyện', 148)}>
                  Thời đại nào trong 15 bộ truyện Kim Dung
                </SpokenText>
                {' '}
                <SpokenText startFrame={cueFrame('SC-43', 'để lại trong bạn', 254)}>
                  để lại cho bạn nhiều tiếc nuối nhất?
                </SpokenText>
                {' '}
                <SpokenText startFrame={cueFrame('SC-43', 'Hãy để lại bình luận bên dưới', 317)}>
                  Hãy bình luận bên dưới nhé!
                </SpokenText>
              </>
            )}
          >
            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
              <RubberStamp text="LIKE" startFrame={farewell - 18} inline angle={-4} color="#2B5B84" size="md" />
              <RubberStamp text="ĐĂNG KÝ KÊNH" startFrame={farewell} inline angle={3} color="#B8352A" size="md" />
            </div>
          </StudioTextPanel>
        }
      />

      {fadeOut > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: '#1E1B22', opacity: fadeOut, pointerEvents: 'none' }} />
      )}
    </AbsoluteFill>
  );
};

export const Ch08TongKet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#1E1B22' }}>
    <Series>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-40']} name="SC-40 · Cuộn trục 2.200 năm" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-40">
          <Scene40FullScroll />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-41']} name="SC-41 · Bốn quy luật" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-41">
          <Scene41FourLaws />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-42']} name="SC-42 · Montage giang hồ" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-42">
          <Scene42GrandFinaleMontage />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-43']} name="SC-43 · Lời kết" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-43">
          <Scene43Outro />
        </SceneFinish>
      </Series.Sequence>
    </Series>
  </AbsoluteFill>
);
