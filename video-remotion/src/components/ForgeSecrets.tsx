import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ramp, settle } from './ActionChoreography';
import { ImpactBloom } from './CombatFX';
import { detailFont, revealText, titleFont } from './typography';

export const ForgeCloseup: React.FC<{ age: number }> = ({ age }) => {
  const pour = ramp(age, [5, 16, 46, 58], [0, 1, 1, 0], settle);
  const firstMold = revealText(age - 14, 34);
  const secondMold = revealText(age - 61, 36);
  const glow = Math.max(pour, firstMold * 0.55);

  return (
    <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id="forge-heat">
          <stop stopColor="#e57f34" stopOpacity={0.48} />
          <stop offset="1" stopColor="#e57f34" stopOpacity="0" />
        </radialGradient>
        <path id="forge-dao-mold" d="M819 719H1134Q1220 719 1284 686L1278 710Q1236 756 1134 761H819V776H760V747H646V730H760V704H819Z" />
        <path id="forge-sword-mold" d="M819 819H1164L1271 843L1164 865H819V887H767V852H654V834H767V799H819Z" />
        <clipPath id="forge-dao"><use href="#forge-dao-mold" /></clipPath>
        <clipPath id="forge-sword"><use href="#forge-sword-mold" /></clipPath>
      </defs>
      <ellipse cx="974" cy="738" rx="614" ry="302" fill="url(#forge-heat)" opacity={glow} />
      <path d="M410 745L522 623H1398L1510 745V972H410Z" fill="#5a382b" stroke="#3e1d10" strokeWidth="6" />
      <path d="M410 887H1510V972H410Z" fill="#483026" />
      <path d="M410 745L522 623H1398L1510 745V887H410Z" fill="#926043" stroke="#3e1d10" strokeWidth="5" />
      <path d="M444 885H1472M535 647H1378M468 769H577M1334 798H1495" stroke="#69432e" strokeWidth="3" fill="none" />
      <path d="M560 685L623 653H1317L1378 686L1344 908H589Z" fill="#54403a" stroke="#3e1d10" strokeWidth="5" />
      <path d="M578 785H1363M596 893H1348" stroke="#302422" strokeWidth="5" />
      <use href="#forge-dao-mold" fill="#322620" stroke="#ae8060" strokeWidth="4" />
      <use href="#forge-sword-mold" fill="#322620" stroke="#ae8060" strokeWidth="4" />
      <g clipPath="url(#forge-dao)">
        <rect x="632" y="681" width={672 * firstMold} height="103" fill="#f28c37" />
        <path d={`M648 739H${648 + 600 * firstMold}`} stroke="#ffd390" strokeWidth="7" opacity="0.8" />
      </g>
      <g clipPath="url(#forge-sword)">
        <rect x="640" y="798" width={656 * secondMold} height="104" fill="#e77a31" />
        <path d={`M660 843H${660 + 580 * secondMold}`} stroke="#ffca77" strokeWidth="6" opacity="0.8" />
      </g>
      <g stroke="#3e1d10" strokeWidth="5" strokeLinejoin="round">
        <path d="M467 757L495 714L531 724L557 704L591 732L581 779L515 790Z" fill="#687078" />
        <path d="M467 757L518 762L557 729L591 732L581 779L515 790Z" fill="#4c4a4a" />
        <path d="M493 804L527 783L576 798L560 832L507 836Z" fill="#777772" />
      </g>
      <g transform={`translate(703 600) rotate(${ramp(age, [-8, 12, 47, 76], [-12, 24, 24, -6], settle)})`}>
        <path d="M-86 12L-214 -19L-214 -35L-73 -10" fill="#4c3936" stroke="#3e1d10" strokeWidth="6" />
        <path d="M-89 -20Q-61 74 26 63L84 -12L61 0H-74Z" fill="#62504a" stroke="#3e1d10" strokeWidth="6" />
        <path d="M-89 -20Q-24 -46 84 -12Q55 28 -76 5Z" fill="#c15b31" stroke="#3e1d10" strokeWidth="5" />
        <path d="M-65 -15Q-15 -27 57 -10Q27 6 -66 -2Z" fill="#ffd48b" />
      </g>
      <g opacity={pour} fill="none" strokeLinecap="round">
        <path d="M782 623Q795 675 773 716Q762 738 831 741" stroke="#ea7632" strokeWidth="20" />
        <path d="M782 623Q795 675 773 716Q762 738 831 741" stroke="#ffd796" strokeWidth="8" />
      </g>
      {[0, 1, 2, 3, 4, 5, 6].map((index) => {
        const spark = Math.max(0, age - 7 - index * 3);
        return <circle key={index} cx={792 + (index - 3) * (9 + spark * 0.67)}
          cy={723 - spark * 3.5 + spark ** 2 * 0.05} r={index % 2 ? 3 : 5}
          fill={index % 2 ? '#f18d49' : '#ffd591'} opacity={ramp(spark, [0, 4, 27], [0, 0.88, 0])} />;
      })}
    </svg>
  );
};

const manuscripts = [
  { title: 'Vũ Mục Di Thư', seal: '武', color: '#854733', trim: '#ebbc73' },
  { title: 'Cửu Âm Chân Kinh', seal: '陰', color: '#405d6c', trim: '#c6d6cb' },
  { title: 'Hàng Long Thập Bát Chưởng', seal: '龍', color: '#a17436', trim: '#f2d18d' },
] as const;

const WeaponCutaway: React.FC<{ kind: 'dao' | 'kiem'; opened: number; broken: number }> = ({ kind, opened, broken }) => {
  const curved = kind === 'dao';
  return (
    <svg viewBox="0 0 694 180" width="100%" height="180" aria-hidden>
      <defs>
        <path id={`${kind}-tip`} d={curved ? 'M421 60H506Q589 60 668 28Q642 115 521 125H425L439 105L419 92L437 77Z'
          : 'M421 63L560 69L668 92L560 116L425 121L439 105L419 92L437 77Z'} />
        <path id={`${kind}-body`} d={curved ? 'M210 60H421L437 77L419 92L439 105L425 125H210Z'
          : 'M210 61L421 63L437 77L419 92L439 105L425 121L210 124Z'} />
      </defs>
      <ellipse cx="351" cy="146" rx="311" ry="17" fill="#1e1820" opacity="0.42" />
      <g strokeLinejoin="round" stroke="#3e1d10" strokeWidth="4.5">
        <g transform={`translate(${broken * 21} ${broken * 10}) rotate(${broken * 6} 425 95)`}>
          <use href={`#${kind}-tip`} fill={curved ? '#aeb9b7' : '#b8c9cc'} />
          <path d={curved ? 'M441 107H524Q609 100 657 54Q626 112 522 122H429Z'
            : 'M441 105L568 105L660 92L563 114L429 118Z'} fill="#e1e3d2" stroke="none" />
        </g>
        <path d="M38 82H192V108H38Q22 96 38 82Z" fill={curved ? '#6c3f34' : '#526762'} />
        <path d="M65 82L75 108M95 82L105 108M125 82L135 108M155 82L165 108" stroke="#b68760" strokeWidth="3" />
        <path d="M186 58Q213 51 222 70L210 87V101L222 120Q209 137 186 131L194 108V81Z" fill={curved ? '#b98244' : '#c2a763'} />
        <use href={`#${kind}-body`} fill={curved ? '#aeb9b7' : '#b8c9cc'} />
        <path d="M221 106H429L423 122H217Z" fill="#e1e3d2" stroke="none" />
        <g opacity={opened}>
          <rect x="237" y="75" width="164" height="37" rx="8" fill="#574c4a" />
          <path d="M250 101H389" stroke="#e6ad69" strokeWidth="4" />
          <path d="M255 78H385L400 87H239Z" fill="#ccd3c9" transform={`translate(0 ${-21 * opened})`} />
        </g>
        {broken === 0 && <path d="M410 68H448V116H410Z" fill={curved ? '#aeb9b7' : '#b8c9cc'} stroke="none" />}
      </g>
    </svg>
  );
};

export const WeaponManuscripts: React.FC<{
  frame: number;
  revealAt: readonly [number, number, number];
  breakAt?: number;
}> = ({ frame, revealAt, breakAt }) => {
  const breakAge = breakAt === undefined ? -1 : frame - breakAt;
  const opened = revealAt.map((at) => revealText(frame - at, 14));
  const broken = ramp(breakAge, [0, 6, 23], [0, 1.1, 1], settle);

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
      <div style={{ display: 'flex', gap: 34, marginTop: 64 }}>
        {(['dao', 'kiem'] as const).map((kind, index) => {
          const contents = index === 0 ? [0] : [1, 2];
          const aperture = Math.max(...contents.map((id) => opened[id]), Math.min(1, broken));
          return (
            <div key={kind} style={{ width: 720, height: 564, padding: '27px 25px', boxSizing: 'border-box',
              background: '#29242be8', border: '2px solid #947353', borderRadius: 12,
              boxShadow: 'inset 0 0 0 6px #211b24, 0 14px 25px #21172066', textAlign: 'center' }}>
              <div style={{ color: '#f4d59e', font: `620 52px/1.08 ${titleFont}` }}>{index === 0 ? 'Đồ Long Đao' : 'Ỷ Thiên Kiếm'}</div>
              <WeaponCutaway kind={kind} opened={aperture} broken={broken} />
              <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: -20 }}>
                {contents.map((id) => {
                  const book = manuscripts[id];
                  return <div key={id} style={{ width: contents.length === 1 ? 300 : 294, opacity: opened[id],
                    translate: `0 ${(1 - opened[id]) * -24}px`, textAlign: 'center' }}>
                    <div style={{ width: 2, height: 36, background: '#c49560', margin: '0 auto 11px' }} />
                    <div style={{ width: 107, height: 126, margin: '0 auto 13px', padding: 8, borderRadius: 4,
                      background: book.color, boxShadow: `inset 7px 0 #3e302c, 4px 5px ${book.trim}`, border: '2px solid #221b20',
                      boxSizing: 'border-box', display: 'grid', placeItems: 'center' }}>
                      <div style={{ padding: '10px 11px', border: `2px solid ${book.trim}`, color: book.trim,
                        font: '500 47px/1 serif' }}>{book.seal}</div>
                    </div>
                    <div style={{ font: `620 32px/1.03 ${titleFont}`, color: '#f3e2c4', textWrap: 'balance' }}>{book.title}</div>
                  </div>;
                })}
              </div>
            </div>
          );
        })}
      </div>
      {breakAt !== undefined && <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <ImpactBloom x={655} y={433} age={breakAge} color="#e6bd8a" radius={84} />
        <ImpactBloom x={1409} y={433} age={breakAge} color="#d2ddd8" radius={84} />
      </svg>}
    </AbsoluteFill>
  );
};

export const CuuAmPage: React.FC = () => (
  <div style={{ position: 'absolute', top: 340, left: 582, width: 756, height: 440,
    border: '9px solid #6b4837', boxSizing: 'border-box', borderRadius: 19, overflow: 'hidden',
    boxShadow: '0 16px 28px #1b1523a6', background: '#e3c99a' }}>
    <svg width="100%" height="100%" viewBox="0 0 738 422" style={{ position: 'absolute', inset: 0 }}>
      <path d="M369 26Q246 3 26 31L27 391Q235 367 369 397Q512 365 710 392L712 31Q503 3 369 26Z"
        fill="#eedbb0" stroke="#a77e55" strokeWidth="4" />
      <path d="M369 28V397M56 110H332M403 110H683M56 342H332M403 342H683" stroke="#b38c61" strokeWidth="3" />
      <path d="M115 267Q131 219 176 211Q194 165 235 171Q265 196 236 229Q211 267 161 266L144 303Z"
        stroke="#784a38" strokeWidth="5" fill="none" />
      <path d="M154 282Q201 219 253 214M209 214L279 165M229 227L301 209M217 247L276 247"
        fill="none" stroke="#a55445" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="547" cy="231" r="69" fill="none" stroke="#937351" strokeWidth="4" />
      <path d="M547 162A69 69 0 0 0 547 300A34.5 34.5 0 0 0 547 231A34.5 34.5 0 0 1 547 162Z" fill="#67766b" />
      <circle cx="547" cy="197" r="8" fill="#67766b" />
      <circle cx="547" cy="265" r="8" fill="#eedbb0" />
      <rect x="632" y="278" width="29" height="29" rx="4" fill="none" stroke="#a45d48" strokeWidth="4" />
    </svg>
    <div style={{ position: 'absolute', top: 33, width: '100%', textAlign: 'center', color: '#583a2b',
      textShadow: '0 2px #f4e8cb', font: `700 46px/1 ${titleFont}` }}>Cửu Âm Chân Kinh</div>
    <div style={{ position: 'absolute', bottom: 51, insetInline: 62, display: 'flex', justifyContent: 'space-around',
      color: '#674638', font: `630 25px/1 ${detailFont}` }}><span>Vệt trảo</span><span>Hóa giải</span></div>
  </div>
);
