import React from 'react';
import { Img, staticFile } from 'remotion';

export const PortraitMedallion: React.FC<{ slug: string; size: number }> = ({ slug, size }) => (
  <div aria-hidden style={{
    position: 'relative', flex: 'none', width: size, height: size,
    borderRadius: '50%', overflow: 'hidden', margin: '0 auto',
  }}>
    <Img src={staticFile(`nhan-vat/${slug}/expressions/presets/08_chan_dung_tron.png`)} style={{
      // The 360 × 420 preset includes a nameplate below the circular portrait.
      position: 'absolute', width: size * 360 / 312, height: size * 420 / 312,
      left: -size * 24 / 312, top: -size * 8 / 312,
    }} />
  </div>
);
