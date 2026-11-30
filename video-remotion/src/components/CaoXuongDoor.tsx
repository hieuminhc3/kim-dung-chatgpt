import React from 'react';
import { Img, random, staticFile } from 'remotion';
import { ramp, settle } from './ActionChoreography';

export const CaoXuongDoor: React.FC<{ age: number }> = ({ age }) => {
  const opening = ramp(age, [2, 11, 42], [0, 0.06, 1], settle);
  const mapOpacity = ramp(age, [-16, -8, -3, 4], [0, 1, 1, 0], settle);
  return (
    <>
      {age >= 0 && age < 42 && (
        <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <g id="cao-xuong-stone-cut">
              <path d="M-40 -28H945V132H973V400H954V797H979V1110H-40Z" fill="#a47148" stroke="#402a21" strokeWidth="8" />
              <path d="M-22 -18H901V1110H-22Z" fill="#bf8b55" />
              <path d="M-15 127H901M-15 444H901M-15 769H910M-15 1002H915" fill="none" stroke="#795137" strokeWidth="6" />
              <path d="M-15 129H895M-15 447H894M-15 772H893" fill="none" stroke="#d49d62" strokeWidth="3" />
              <path d="M186 126V444M521 444V769M198 769V1002M702 127V444M738 769V1002" stroke="#9b6742" strokeWidth="4" />
              <path d="M0 35H827Q899 35 899 112V1082M0 55H813Q879 55 879 122V1082"
                stroke="#6e4831" fill="none" strokeWidth="5" />
              <path d="M923 463L900 485L882 468L905 448Z" fill="#e1b275" stroke="#724932" strokeWidth="4" />
              <path d="M328 322l33 10 22-14 27 9m-58 212 15 22-8 18 28 14m227 282-25-12-30 20-17-5m156-684-35-13-18 11"
                fill="none" stroke="#976443" strokeWidth="4" strokeLinecap="round" />
            </g>
          </defs>
          <use href="#cao-xuong-stone-cut" transform={`translate(${-1045 * opening} 0)`} />
          <g transform={`translate(${1920 + 1045 * opening} 0) scale(-1 1)`}>
            <use href="#cao-xuong-stone-cut" />
          </g>
          {opening < 0.12 && <path d="M955 0V135H971V402H957V797H975V1080" stroke="#513729" strokeWidth="7" fill="none" />}
        </svg>
      )}
      {mapOpacity > 0 && (
        <Img src={staticFile('dao-cu/ban-do-cao-xuong.svg')} style={{ position: 'absolute', left: 0, top: -180,
          width: 1920, height: 1440, opacity: mapOpacity, pointerEvents: 'none' }} />
      )}
    </>
  );
};

export const CaoXuongDust: React.FC<{ age: number }> = ({ age }) => {
  if (age < 4 || age >= 91) return null;
  return (
    <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {[...Array(29)].map((_, index) => {
        const spread = random(`cao-xuong-x-${index}`);
        const height = random(`cao-xuong-y-${index}`);
        const time = age - 4 - index % 7 * 3;
        const opacity = ramp(time, [0, 12, 32, 68], [0, 0.7, 0.45, 0], settle);
        const radius = 2 + height * 5;
        return <ellipse key={index} cx={960 + (spread - 0.5) * (105 + 15 * time)}
          cy={930 - (2.1 + height * 2.8) * time + 0.018 * time ** 2} rx={radius * 1.46} ry={radius}
          fill={height > 0.52 ? '#e6c08a' : '#ad8056'} opacity={opacity} />;
      })}
    </svg>
  );
};
