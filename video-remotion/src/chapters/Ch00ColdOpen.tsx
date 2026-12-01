import React from 'react';
import { AbsoluteFill, Easing, Img, Series, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneFinish } from '../components/SceneFinish';
import { combatCue } from '../components/CombatSound';
import { AudioController, type SfxCue } from '../components/AudioController';
import { HangLongPalm, PALM_RECOVERY, PALM_WINDUP, palmShake } from '../components/HangLongPalm';
import { HostStudio } from '../components/HostStudio';
import { ParallaxStage } from '../components/ParallaxStage';
import { SpokenText } from '../components/SpokenText';
import { BookTimeline } from '../components/BookTimeline';
import { parchmentFont as scrollSerif } from '../components/ParchmentScroll';
import { detailFont, revealText } from '../components/typography';
import { cueFrame, cueWordFrames } from '../config/sceneCues';
import { SCENE_DURATIONS, VIDEO_FPS } from '../config/timings';
import { duelOffsets, guardDropLags, PalaceAction, PalaceAnticipation, PalaceBambooDetail, palaceRearDropLags,
  palaceTeaserEnd, QingMemory, ramp, snowBurstAt, SnowDuel } from './Ch00Staging';
import {
  CharacterRimGlow,
  ContourQiAura,
  ImpactFrameFlash,
  InkBrushIntroCard,
  NonLinearCounter,
  ParchmentCard,
  RubberStamp,
  SceneTransitionOverlay,
  StepProgressPill,
  WoodenSkillPlaque,
} from './shared';

type OpeningScene = 'SC-01' | 'SC-02' | 'SC-03' | 'SC-04';
const gold = '#f6d793';
const ivory = '#fff0d7';
const easeOut = Easing.out(Easing.cubic);
const palaceStrike = cueFrame('SC-01', 'hai ngàn giáp sĩ và kiếm sĩ tinh nhuệ', 488);
const palaceAdvance = cueFrame('SC-01', 'một mình xông thẳng', 381);
const rewind = cueFrame('SC-02', 'hãy tua nhanh dòng thời gian', 23);
const summit = cueFrame('SC-02', 'trên đỉnh Tuyết Sơn', 269);

const sfx = (name: string, frame: number, volume: number, durationInFrames?: number): SfxCue => ({
  src: `audio/sfx/sfx_${name}.wav`, frame, volume, durationInFrames,
});

const ambience = (name: string, frame: number, end: number, volume: number): SfxCue => ({
  ...sfx(name, frame, volume, end - frame), loop: true, fadeInFrames: 18, fadeOutFrames: 24,
});

const SceneAudio: React.FC<{ scene: OpeningScene; cues: SfxCue[] }> = ({ scene, cues }) => (
  <AudioController voiceoverSrc={`audio/voiceover/${scene}.wav`}
    totalDurationFrames={SCENE_DURATIONS[scene]}
    sfxCues={cues} />
);

const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const teaser = frame < palaceTeaserEnd;
  return (
    <AbsoluteFill>
      <SceneAudio scene="SC-01" cues={[
        ambience('ch00_pond', 0, SCENE_DURATIONS['SC-01'], 0.33),
        sfx('qing_formation', 12, 0.24, 48),
        sfx('war_drum', 6, 0.17, 22),
        // 4 chuỗi hành động lướt chữ Z & xoay vòng kiếm khí trúc (382..480)
        sfx('bamboo_whoosh', palaceAdvance + 3, 0.24, 16),
        sfx('combat_bamboo_tap', palaceAdvance + 11, 0.26, 10),
        sfx('combat_blade_pass', palaceAdvance + 16, 0.22, 12),
        sfx('bamboo_whoosh', palaceAdvance + 27, 0.27, 16),
        sfx('combat_bamboo_tap', palaceAdvance + 35, 0.28, 10),
        sfx('combat_blade_pass', palaceAdvance + 40, 0.24, 12),
        sfx('bamboo_whoosh', palaceAdvance + 55, 0.28, 16),
        sfx('combat_bamboo_tap', palaceAdvance + 62, 0.26, 10),
        sfx('combat_blade_pass', palaceAdvance + 68, 0.24, 12),
        sfx('war_drum', palaceStrike - 45, 0.21, 26),
        sfx('bamboo_whoosh', palaceStrike - 24, 0.34, 18),
        sfx('combat_bamboo_tap', palaceStrike - 14, 0.30, 10),
        sfx('combat_blade_pass', palaceStrike - 8, 0.28, 12),
        sfx('bamboo_whoosh', palaceStrike - 5, 0.38, 20),
        sfx('qi_wave', palaceStrike, 0.36, 30),
        combatCue('qi', palaceStrike, 0.22),
        sfx('sword_clash', palaceStrike, 0.32, 21),
        combatCue('wood', palaceStrike, 0.24),
        // 7 tiếng binh khí đồng & giáp trụ rơi rải rác sau đòn đánh bật
        sfx('weapons_drop', palaceStrike + 10, 0.32, 22),
        sfx('sword_ring', palaceStrike + 16, 0.24, 18),
        sfx('ch00_stone_1', palaceStrike + guardDropLags[0], 0.38, 20),
        sfx('weapons_drop', palaceStrike + 24, 0.28, 22),
        sfx('ch00_stone_2', palaceStrike + guardDropLags[1], 0.35, 20),
        sfx('sword_ring', palaceStrike + 33, 0.21, 18),
        sfx('ch00_stone_3', palaceStrike + guardDropLags[2], 0.36, 20),
        ...palaceRearDropLags.map((lag, index) => sfx('weapons_drop', palaceStrike + lag, [0.24, 0.19][index], 22)),
      ]} />
      {teaser ? <PalaceAnticipation /> : <PalaceAction strike={palaceStrike} advance={palaceAdvance} />}
      <SceneTransitionOverlay mode="gold-flash" durationInFrames={14} startFrame={0} />
      <InkBrushIntroCard
        startFrame={palaceTeaserEnd + 6}
        endFrame={palaceTeaserEnd + 112}
        eyebrow="473 TCN"
        name="Cung Ngô · Cô Tô"
        subtitle="Vương cung nước Ngô · Cô Tô"
        stampText="XUÂN THU"
        align="right"
        top={108}
      />
      <WoodenSkillPlaque
        text="VIỆT NỮ KIẾM · TRÚC BỔNG PHÁ GIÁP"
        startFrame={palaceAdvance - 14}
        endFrame={palaceStrike - 6}
        x={960}
        top={96}
      />
      <ImpactFrameFlash frame={frame} impactAt={palaceStrike} duration={2} x={920} y={640} />
      <NonLinearCounter
        label="ĐÁNH BẠI"
        from={1}
        to={2000}
        suffix=" GIÁP SĨ"
        startFrame={palaceStrike + 8}
        endFrame={690}
        slowLastBeats={3}
        x={960}
        y={136}
      />
    </AbsoluteFill>
  );
};

const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const jump = frame - rewind;
  const reveal = rewind + 73;
  const shotAge = frame - reveal;
  const rewindProgress = ramp(jump, [0, 57], [0, 1], Easing.inOut(Easing.cubic));
  const year = Math.round(-473 + 2253 * rewindProgress);
  const timeText = year < 0 ? `${-year} TCN` : `${year || 1} SCN`;

  return (
    <AbsoluteFill>
      <SceneAudio scene="SC-02" cues={[
        sfx('time_rewind_scroll', rewind, 0.48),
        ambience('ch00_summit', reveal, SCENE_DURATIONS['SC-02'], 0.22),
        ambience('blizzard_wind', reveal, SCENE_DURATIONS['SC-02'], 0.20),
        combatCue('draw', reveal + 30, 0.22),
        sfx('sword_ring', reveal + 38, 0.26),
        // 12+ tiếng va thép đa sắc thái suốt 9 + 4 nhịp giao đấu
        sfx('sword_clash', 318, 0.44),
        sfx('combat_blade_pass', 335, 0.28),
        sfx('sword_ring', 342, 0.36),
        sfx('sword_clash', 366, 0.46),
        sfx('combat_blade_pass', 388, 0.32),
        sfx('sword_clash', 394, 0.48),
        sfx('combat_steel_tail', 400, 0.26),
        sfx('combat_blade_pass', 416, 0.32),
        sfx('sword_ring', 422, 0.46),
        sfx('sword_clash', 448, 0.44),
        sfx('combat_steel_tail', 466, 0.32),
        sfx('sword_clash', snowBurstAt, 0.54),
        sfx('qi_wave', snowBurstAt, 0.28),
        sfx('combat_debris', snowBurstAt + 4, 0.28),
        sfx('ch00_stone_1', snowBurstAt + 8, 0.24),
        sfx('sword_clash', 535, 0.46),
        sfx('dragon_roar', 582, 0.15),
        sfx('sword_ring', 595, 0.42),
        sfx('sword_clash', 665, 0.46),
        sfx('ch00_stone_2', 672, 0.24),
        sfx('musket_volley', 700, 0.24),
        sfx('sword_clash', 735, 0.48),
        sfx('combat_steel_tail', 741, 0.28),
      ]} />
      {shotAge >= 0 && shotAge < 24
        ? <SnowDuel frame={shotAge} peak={summit} insert reveal={reveal} />
        : <SnowDuel frame={frame} peak={summit} reveal={reveal} />}
      <InkBrushIntroCard
        startFrame={reveal + 24}
        endFrame={reveal + 130}
        eyebrow="1780"
        name="Đỉnh Tuyết Sơn"
        stampText="TUYẾT SƠN"
        align="right"
        top={108}
      />
      <WoodenSkillPlaque
        text="HỒ GIA ĐAO ⚔ MIÊU GIA KIẾM"
        startFrame={summit}
        endFrame={snowBurstAt - 8}
        x={960}
        top={96}
      />
      <ImpactFrameFlash frame={frame} impactAt={snowBurstAt} duration={2} x={960} y={664} />
      <SceneTransitionOverlay mode="push-bar" startFrame={reveal} durationInFrames={14} />
      {jump < 73 && (
        <AbsoluteFill style={{
          justifyContent: 'center', alignItems: 'center', color: ivory,
          background: 'radial-gradient(ellipse at 50% 54%,#293342ca,#101824f2)',
          opacity: ramp(jump, [-7, 6, 63, 73], [0.72, 1, 1, 0]),
        }}>
          <div style={{ textAlign: 'center', transform: `translateY(${ramp(jump, [0, 25], [14, 0], easeOut)}px)` }}>
            <div style={{ font: `650 32px/1.14 ${detailFont}`, color: gold }}>Tua nhanh 2.200 năm</div>
            <div style={{ margin: '7px 0 26px', font: `620 138px/1 ${scrollSerif}`, fontVariantNumeric: 'tabular-nums' }}>{timeText}</div>
            <div style={{ width: 680, height: 2, background: '#ffecc054', position: 'relative' }}>
              <div style={{ width: `${rewindProgress * 100}%`, height: 3, background: gold }} />
              <div style={{
                position: 'absolute', left: `${rewindProgress * 100}%`, top: -5, width: 11, height: 11,
                background: gold, transform: 'rotate(45deg)', boxShadow: '0 0 18px #fff2a7',
              }} />
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const hostPoint = cueFrame('SC-03', 'thì khoa học', 350);
const hostQuestion = cueFrame('SC-03', 'một nghịch lý rất kỳ lạ', 206);
const memoryStart = cueFrame('SC-03', 'mọi thứ lại vận hành ngược lại hoàn toàn', 581);
const memoryLength = 27;
const hostReturn = memoryStart + 3 * memoryLength;
const palmRelease = cueFrame('SC-03', 'tiệm cận thần thánh', 719) - 3;
const palmStart = palmRelease - PALM_WINDUP;
const palmReturn = palmRelease + PALM_RECOVERY;

const OpeningHookCard: React.FC<{ frame: number }> = ({ frame }) => (
  <ParchmentCard
    accentBarColor="#C29023"
    style={{
      margin: '48px 12px 0',
      padding: '22px 26px 24px',
      opacity: ramp(frame, [20, 34, hostQuestion - 8, hostQuestion], [0, 1, 1, 0]),
      transform: `translateY(${ramp(frame, [20, 36], [16, 0], easeOut)}px)`,
    }}
  >
    <div style={{ font: `680 22px/1.12 ${detailFont}`, letterSpacing: '0.06em', color: '#814b39' }}>
      CHƯƠNG MỞ ĐẦU
    </div>
    <div style={{ marginTop: 8, font: `640 44px/1.05 ${scrollSerif}`, color: '#2E2111' }}>
      <SpokenText startFrame={cueFrame('SC-03', 'kiếm hiệp Kim Dung', 95)} color="#2E2111" accentColor="#B8352A">
        Nghịch lý Kim Dung
      </SpokenText>
    </div>
    <div style={{ marginTop: 10, font: `560 25px/1.24 ${detailFont}`, color: '#5F4B3B' }}>
      2.200 năm võ học · Suy tàn hay tiến hóa?
    </div>
  </ParchmentCard>
);

const OpeningQuestion: React.FC = () => (
  <ParchmentCard
    accentBarColor="#B8352A"
    style={{
      margin: '42px 12px 0',
      padding: '22px 24px 24px',
      font: `600 37px/1.15 ${scrollSerif}`,
      whiteSpace: 'nowrap',
    }}
  >
    <div style={{ marginBottom: 12 }}>
      <RubberStamp text="NGHỊCH LÝ" startFrame={hostQuestion + 8} inline size="sm" angle={-4} />
    </div>
    <SpokenText startFrame={hostQuestion} color="#2E2111" accentColor="#B8352A">Vì sao võ công</SpokenText>
    <div style={{ marginTop: 6 }}>
      <SpokenText startFrame={hostQuestion + 13} color="#8E2820" accentColor="#C29023">càng về sau càng suy tàn?</SpokenText>
    </div>
  </ParchmentCard>
);

const HostDiagram: React.FC<{ frame: number }> = ({ frame }) => {
  const real = frame < memoryStart;
  const start = real ? hostPoint - 10 : palmReturn;
  const age = frame - start;
  const draw = ramp(age, [5, 31], [0, 1], easeOut);
  const strokeColor = real ? '#2B5B84' : '#B8352A';
  const titleColor = real ? '#2B5B84' : '#8E2820';
  const stampAt = cueFrame('SC-03', 'tuyệt học càng mai một', 811);
  return (
    <ParchmentCard
      accentBarColor={strokeColor}
      style={{
        margin: '28px 12px 0',
        padding: '20px 26px 18px',
        opacity: ramp(age, [0, 11], [0, 1]),
        transform: `translateY(${ramp(age, [0, 13], [18, 0], easeOut)}px)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ font: `660 24px/1.12 ${detailFont}` }}>
          <SpokenText startFrame={start} color="#5F4B3B" accentColor="#B8352A">
            {real ? 'Thế giới thực' : 'Thế giới Kim Dung'}
          </SpokenText>
        </div>
        {!real && (
          <RubberStamp text="MAI MỘT" startFrame={stampAt} inline size="sm" angle={-5} />
        )}
      </div>
      <div style={{ marginTop: 8, font: `640 44px/1.02 ${scrollSerif}` }}>
        {real ? (
          <>
            <SpokenText startFrame={cueFrame('SC-03', 'khoa học', hostPoint)} color={titleColor} accentColor="#C29023">Khoa học</SpokenText>
            {' '}
            <SpokenText startFrame={cueFrame('SC-03', 'kỹ thuật', hostPoint + 24)} color={titleColor} accentColor="#C29023">và kỹ thuật</SpokenText>
          </>
        ) : (
          <SpokenText startFrame={stampAt} color={titleColor} accentColor="#C29023">
            Võ công mai một
          </SpokenText>
        )}
      </div>
      <svg viewBox="0 0 440 128" style={{ width: '100%', marginTop: 14, display: 'block' }}>
        <g stroke="#7D685240" strokeWidth={1.5}>
          {[14, 46, 78, 110].map((y) => <path key={y} d={`M6 ${y}H428`} />)}
        </g>
        <path d={real ? 'M10 105C100 102 163 68 213 62S365 35 411 14' : 'M10 14C100 16 164 54 213 65S361 95 411 105'}
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw}
          fill="none" stroke={strokeColor} strokeWidth={5} strokeLinecap="round" />
        <path d={real ? 'M393 11l20 1-7 18' : 'M397 92l16 14-19 6'} opacity={ramp(draw, [0.85, 1], [0, 1])}
          fill="none" stroke={strokeColor} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#5F4B3B', font: `600 23px/1.12 ${detailFont}` }}>
        <span><SpokenText startFrame={start + 8} color="#5F4B3B" accentColor="#B8352A">Quá khứ</SpokenText></span>
        <span><SpokenText startFrame={start + 23} color="#5F4B3B" accentColor="#B8352A">Hiện đại</SpokenText></span>
      </div>
    </ParchmentCard>
  );
};

const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const memory = frame - memoryStart;
  const showDiagram = (frame >= hostPoint - 10 && frame < memoryStart) || frame >= palmReturn;
  const showQuestion = frame >= hostQuestion && frame < hostPoint - 10;
  const inMemory = memory >= 0 && frame < hostReturn;
  const palmAge = frame - palmRelease;
  const inPalm = frame >= palmStart && frame < palmReturn;
  const zoom = showDiagram ? ramp(frame, [hostPoint - 10, hostPoint + 40, memoryStart], [1.11, 1.15, 1.18])
    : frame >= 108 ? ramp(frame, [108, 258], [1.35, 1.41])
      : ramp(frame, [0, 108], [1.055, 1.115]);
  return (
    <AbsoluteFill>
      <SceneAudio scene="SC-03" cues={[
        sfx('lamp_click', 16, 0.44),
        sfx('seal_stamp', hostQuestion + 8, 0.18),
        sfx('chart_draw', hostPoint - 4, 0.23),
        { ...sfx('ch00_pond', memoryStart, 0.18, memoryLength), fadeInFrames: 4, fadeOutFrames: 7 },
        sfx('sword_clash', memoryStart + memoryLength + 12, 0.34),
        sfx('musket_volley', memoryStart + memoryLength * 2 + 13, 0.33),
        sfx('ch00_palm_charge', palmStart, 0.42, PALM_WINDUP),
        sfx('qi_wave', palmRelease, 0.38),
        combatCue('qi', palmRelease, 0.18),
        sfx('dragon_roar', palmRelease + 4, 0.22),
        sfx('seal_stamp', cueFrame('SC-03', 'tuyệt học càng mai một', 811), 0.18),
      ]} />
      {inMemory ? (
        memory < memoryLength ? <PalaceBambooDetail age={memory} duration={memoryLength} />
          : memory < memoryLength * 2 ? <SnowDuel frame={summit + duelOffsets[0] - 12 + memory - memoryLength} peak={summit} />
            : <QingMemory frame={memory - memoryLength * 2} />
      ) : inPalm ? (
        <>
          <ParallaxStage layerMode="plate" slug="san-chua-thieu-lam"
            zoom={ramp(palmAge, [-PALM_WINDUP, -8, 2, 34], [1.29, 1.39, 1.39, 1.25], easeOut)}
            transformOrigin="764px 696px" particleType="bamboo_leaves" particleCount={14} particleIntensity={0.3}
            {...palmShake(palmAge)}>
            <CharacterRimGlow x={675} y={917} ringAt={palmRelease} color="#F6D27ACC" active>
              <ContourQiAura x={675} yStand={917} scale={1.13} active tone="gold" variant="dragon_flame" intensity={1.18} seed="sc03-hanglong">
                <HangLongPalm age={palmAge} x={675} yStand={917} scale={1.13} />
              </ContourQiAura>
            </CharacterRimGlow>
          </ParallaxStage>
          <WoodenSkillPlaque
            text="HÀNG LONG THẬP BÁT CHƯỞNG"
            subtext="Kiều Phong · Bắc Tống"
            startFrame={palmStart + 4}
            endFrame={palmReturn - 4}
            x={960}
            top={104}
          />
          <ImpactFrameFlash frame={frame} impactAt={palmRelease} duration={2} x={880} y={640} />
        </>
      ) : (
        <HostStudio sceneId="SC-03" hostX={536} hostYStand={852} hostScale={1.12}
          expression={frame < 29 ? 'happy' : 'neutral'}
          gestures={[
            { at: 11, kind: 'wave' },
            { at: cueFrame('SC-03', 'kiếm hiệp Kim Dung', 108), kind: 'explain' },
            { at: hostQuestion, kind: 'nod' },
            { at: hostPoint + 6, kind: 'point' },
            { at: palmReturn + 7, kind: 'nod' },
            { at: cueFrame('SC-03', 'tuyệt học càng mai một', 807), kind: 'point' },
          ]}
          lampOnFrame={16} showMotionFx={false} zoom={zoom}
          transformOrigin={showDiagram ? '665px 578px' : '464px 640px'}
          wallSlot={showDiagram ? <HostDiagram frame={frame} /> : showQuestion ? <OpeningQuestion /> : frame >= 20 ? <OpeningHookCard frame={frame} /> : null}
          ambientOverlay={<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 39% 60%, transparent 40%, #101a2944)' }} />}
        />
      )}
      <StepProgressPill
        totalSteps={2}
        activeStep={showDiagram ? 2 : 1}
        stepLabel={showDiagram ? 'NGHỊCH LÝ VÕ HỌC' : 'MỞ ĐẦU · CÂU HỎI'}
        hidden={inMemory || inPalm}
      />
    </AbsoluteFill>
  );
};

const scrollAt = cueFrame('SC-04', 'Khi xếp mười lăm tác phẩm ấy', 500);
const titleAt = cueFrame('SC-04', 'Rốt cuộc điều gì', 1121);
const coupletAt = cueFrame('SC-04', 'đôi câu đối kinh điển', 224);
const vietNuAt = cueFrame('SC-04', 'Việt Nữ Kiếm sáng tác năm 1970', 410);
const timelinePages = [0, 122, 249, 386, 503] as const;
const portrait = (slug: string) => staticFile(`nhan-vat/${slug}/expressions/presets/08_chan_dung_tron.png`);

const coupletLines = [
  { text: 'Phi Tuyết Liên Thiên Xạ Bạch Lộc', fallback: 280 },
  { text: 'Tiếu Thư Thần Hiệp Ỷ Bích Uyên', fallback: 338 },
].map(({ text, fallback }) => ({ text, fallback, wordFrames: cueWordFrames('SC-04', text) }));

const CoupletText: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const heading = revealText(frame - coupletAt - 3, fps * 0.52);
  const rule = revealText(frame - vietNuAt + 6, fps * 0.55);
  const footer = revealText(frame - vietNuAt + 1, fps * 0.48);

  return (
    <>
      <div style={{
        font: `610 38px ${scrollSerif}`, color: '#8E2820',
        opacity: heading, translate: `0 ${9 * (1 - heading)}px`,
      }}>Đôi câu đối</div>
      <div style={{ marginTop: 14, font: `550 30px/1.5 ${scrollSerif}`, whiteSpace: 'nowrap' }}>
        {coupletLines.map(({ text, fallback, wordFrames }) => (
          <div key={text}>
            <SpokenText startFrame={fallback} wordFrames={wordFrames} color="#2E2111" accentColor="#B8352A">{text}</SpokenText>
          </div>
        ))}
      </div>
      <div style={{ position: 'relative', marginTop: 22, paddingTop: 16 }}>
        <div style={{
          position: 'absolute', inset: '0 0 auto', height: 1.5, background: '#9D6B4E75',
          transformOrigin: 'left', scale: `${rule} 1`,
        }} />
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        }}>
          <div style={{
            color: '#6E3B18', font: `660 26px/1.12 ${detailFont}`,
            opacity: footer, translate: `0 ${8 * (1 - footer)}px`,
          }}>Việt Nữ Kiếm · 1970</div>
          <RubberStamp text="1970" startFrame={vietNuAt + 6} inline size="sm" angle={-4} />
        </div>
      </div>
    </>
  );
};

const AuthorShelf: React.FC<{ frame: number }> = ({ frame }) => {
  const showCouplet = frame >= coupletAt;
  const age = showCouplet ? frame - coupletAt : frame;
  const shelfStampAt = cueFrame('SC-04', 'mười lăm bộ tiểu thuyết', 126) + 12;
  return (
    <ParchmentCard
      accentBarColor="#9D6B4E"
      style={{
        margin: '32px 8px',
        padding: '24px 23px',
        opacity: ramp(age, [0, 14], [0, 1]),
        transform: `translateY(${ramp(age, [0, 15], [22, 0], easeOut)}px)`,
      }}
    >
      {showCouplet ? <CoupletText frame={frame} /> : (
        <>
          <div style={{ position: 'absolute', top: 14, right: 14, pointerEvents: 'none', zIndex: 2 }}>
            <RubberStamp text="15 BỘ TRUYỆN" startFrame={shelfStampAt} endFrame={coupletAt} inline size="sm" angle={-5} />
          </div>
          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <Img src={portrait('kim-dung')} style={{ width: 98, height: 98, borderRadius: '50%', border: '2px solid #9D6B4E' }} />
            <div>
              <div style={{ font: `620 56px ${scrollSerif}` }}>
                <SpokenText startFrame={cueFrame('SC-04', 'Kim Dung', 100)} color="#8E2820" accentColor="#C29023">Kim Dung</SpokenText>
              </div>
              <div style={{ font: `630 25px/1.15 ${detailFont}` }}>
                <SpokenText startFrame={cueFrame('SC-04', 'mười lăm bộ tiểu thuyết', 126)} color="#2E2111" accentColor="#B8352A">
                  15 bộ tiểu thuyết · 1955–1972
                </SpokenText>
              </div>
            </div>
          </div>
          <Img src={staticFile('dao-cu/ke-15-bo-truyen-kim-dung.svg')}
            style={{ width: '100%', height: 136, objectFit: 'contain', marginTop: 18, filter: 'drop-shadow(0 4px 10px #2E211138)' }} />
        </>
      )}
    </ParchmentCard>
  );
};

const OpeningChapter: React.FC<{ age: number }> = ({ age }) => {
  const appear = ramp(age, [0, 23], [0, 1], easeOut);
  const accentIn = ramp(age, [7, 27], [0, 1], easeOut);
  const brushWipe = ramp(age, [2, 18], [0, 1], easeOut);
  return (
    <AbsoluteFill style={{
      justifyContent: 'center', alignItems: 'center', textAlign: 'center', color: ivory,
      background: 'radial-gradient(ellipse at 51% 39%,#4f372c 0%,#2b2025 62%,#161825 100%)',
    }}>
      <div style={{
        position: 'absolute', inset: 74, border: '1px solid #ddbd7e56',
        clipPath: `inset(0 ${(1 - appear) * 50}% 0 ${(1 - appear) * 50}%)`,
      }} />
      {/* Quét vệt mực đen ngang nền tiêu đề chương */}
      <div style={{
        position: 'absolute',
        width: 1180,
        height: 250,
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -44%)',
        clipPath: `inset(0 ${(1 - brushWipe) * 100}% 0 0)`,
        pointerEvents: 'none',
      }}>
        <svg viewBox="0 0 1180 250" preserveAspectRatio="none" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
          <path
            d="M 28 24 C 240 10, 740 14, 1068 24 L 1168 28 L 1098 44 L 1152 62 L 1084 74 C 1106 112, 1106 154, 1082 188 L 1158 200 L 1092 214 L 1138 228 L 1044 234 C 712 244, 240 240, 22 230 C 4 166, 8 88, 28 24 Z"
            fill="#120D0DE6"
          />
          <path
            d="M 990 36 L 1172 34 M 1012 94 L 1136 90 M 1004 176 L 1154 180 M 976 220 L 1142 222"
            stroke="#120D0DD4"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M 38 34 L 1038 34" stroke="#d2a869" strokeOpacity="0.45" strokeWidth="1.5" />
        </svg>
      </div>
      <RubberStamp text="CHƯƠNG I" startFrame={titleAt + 16} x={960} y={288} size="lg" angle={-4} />
      <div style={{ position: 'relative', zIndex: 1, opacity: appear, transform: `translateY(${(1 - appear) * 26}px)` }}>
        <div style={{ font: `650 31px/1.13 ${detailFont}`, color: gold, letterSpacing: '0.095em', marginBottom: 34 }}>
          CUỐI THỜI XUÂN THU
        </div>
        <div style={{ font: `570 107px/0.99 ${scrollSerif}`, textShadow: '0 4px 18px #080504CC' }}>
          <div>Việt Nữ Kiếm</div>
          <div style={{ marginTop: 14, color: gold, fontSize: 59, opacity: accentIn,
            translate: `0 ${(1 - accentIn) * 12}px` }}>Bình minh võ học</div>
        </div>
        <div style={{ width: 150, height: 2, background: '#d2a869', margin: '48px auto 0', transform: `scaleX(${accentIn})` }} />
      </div>
    </AbsoluteFill>
  );
};

const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SceneAudio scene="SC-04" cues={[
        sfx('seal_stamp', cueFrame('SC-04', 'mười lăm bộ tiểu thuyết', 126) + 12, 0.18),
        sfx('page_turn', coupletAt + 1, 0.39),
        sfx('seal_stamp', vietNuAt + 6, 0.18),
        sfx('ch00_parchment', scrollAt, 0.49),
        ...timelinePages.slice(1, 4).map((offset) => sfx('page_turn', scrollAt + offset + 1, 0.21)),
        sfx('war_drum', titleAt, 0.53),
        sfx('seal_stamp', titleAt + 16, 0.22),
      ]} />
      {frame < scrollAt ? (
        <HostStudio sceneId="SC-04" roomSlug="phong-nguoi-dan-ke-sach-go" hostX={537} hostScale={1.1}
          gestures={[
            { at: cueFrame('SC-04', 'mười lăm bộ tiểu thuyết', 152), kind: 'explain' },
            { at: coupletAt + 13, kind: 'point' },
            { at: cueFrame('SC-04', 'cộng thêm đoản thiên', 399), kind: 'nod' },
          ]}
          showMotionFx={false}
          zoom={frame < coupletAt ? ramp(frame, [0, coupletAt], [1.06, 1.16]) : ramp(frame, [coupletAt, scrollAt], [1.25, 1.32])}
          transformOrigin={frame < coupletAt ? '735px 544px' : '944px 531px'}
          wallSlot={<AuthorShelf frame={frame} />}
        />
      ) : frame < titleAt ? <BookTimeline startFrame={scrollAt} pageStarts={timelinePages} /> : <OpeningChapter age={frame - titleAt} />}
    </AbsoluteFill>
  );
};

export const Ch00ColdOpen: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#1e1b22' }}>
    <Series>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-01']} name="Cung Ngô" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-01">
          <Scene01 />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-02']} name="Đỉnh Tuyết Sơn" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-02">
          <Scene02 />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-03']} name="Nghịch lý võ học" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-03">
          <Scene03 />
        </SceneFinish>
      </Series.Sequence>
      <Series.Sequence durationInFrames={SCENE_DURATIONS['SC-04']} name="15 tác phẩm Kim Dung" premountFor={VIDEO_FPS}>
        <SceneFinish sceneId="SC-04">
          <Scene04 />
        </SceneFinish>
      </Series.Sequence>
    </Series>
  </AbsoluteFill>
);
