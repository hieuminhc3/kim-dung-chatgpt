import React from 'react';
import { detailFont, titleFont } from './typography';

export const PalmTransmission: React.FC<{ remaining: 18 | 14 | 12 }> = ({ remaining }) => (
  <div style={{
    position: 'absolute', left: 512, bottom: 144, width: 896, padding: '24px 30px',
    border: '3px solid #d7b175', borderRadius: 14, background: '#30241eed', color: '#faebc7', textAlign: 'center',
  }}>
    <div style={{ font: `610 43px/1.04 ${titleFont}`, marginBottom: 15 }}>
      Hàng Long Thập Bát Chưởng · {remaining}/18
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(18, 1fr)', gap: 5 }}>
      {Array.from({ length: 18 }, (_, index) => (
        <div key={index} style={{
          background: index < remaining ? '#d7b175' : '#7a6454', color: '#2c211b',
          borderRadius: 3, padding: '7px 0', opacity: index < remaining ? 1 : 0.45,
          font: `650 21px/1 ${detailFont}`, fontVariantNumeric: 'tabular-nums',
        }}>{index + 1}</div>
      ))}
    </div>
  </div>
);
