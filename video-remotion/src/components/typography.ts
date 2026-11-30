import { loadFont } from '@remotion/fonts';
import { Easing, interpolate, staticFile } from 'remotion';

export const titleFont = '"Crimson Pro", Georgia, serif';
export const detailFont = '"Source Sans 3", system-ui, sans-serif';

void loadFont({ family: 'Crimson Pro', url: staticFile('fonts/CrimsonPro.ttf'), weight: '200 900' });
void loadFont({ family: 'Source Sans 3', url: staticFile('fonts/SourceSans3.ttf'), weight: '200 900' });

export const revealText = (age: number, duration: number) => interpolate(age, [0, duration], [0, 1], {
  easing: Easing.out(Easing.cubic),
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
});
