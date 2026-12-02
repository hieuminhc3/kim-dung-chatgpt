import React from 'react';
import { ParallaxStage } from './ParallaxStage';

export { titleFont as parchmentFont } from './typography';
export const parchmentInk = '#412b25';
export const parchmentAxisY = 618.5; // Y686 in the plate, minus the 67.5 px overscan crop.

export const ParchmentScroll: React.FC<React.PropsWithChildren<{
  slug?: string;
  overscan?: boolean;
}>> = ({ slug = 'cuon-giay-toan-canh-mat-go', overscan = true, children }) => (
  <ParallaxStage layerMode="plate" slug={slug} overscan={overscan} showFxLayer={false}>
    {children}
  </ParallaxStage>
);
