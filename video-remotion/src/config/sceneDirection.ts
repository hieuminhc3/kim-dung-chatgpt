import { cueFrame } from './sceneCues';
import type { SceneId } from './timings';

export type SceneLook = 'ink' | 'jade' | 'gold' | 'steel' | 'ember' | 'snow' | 'studio';
export type Ambience = 'room' | 'bamboo' | 'ridge' | 'fire' | 'shore';
type AmbienceWindow = { sound: Ambience; from?: number; to?: number };

type SceneDirection = {
  look: SceneLook;
  /** Horizontal camera travel in pixels. Omit for locked shots and existing complex camera moves. */
  drift?: number;
  ambience?: Ambience | readonly AmbienceWindow[];
};

const hostMemory = cueFrame('SC-03', 'mọi thứ lại vận hành ngược lại hoàn toàn', 581);
const beiMing = cueFrame('SC-10', 'Phái Tiêu Dao', 696);
const library = cueFrame('SC-10', 'Còn tại Tàng Kinh Các', 1051);
const navalBattle = cueFrame('SC-35', 'một hạm đội Đại bác Hồng Y', 620);
const finalePalm = cueFrame('SC-42', 'Thiên Long Bát Bộ', 262);
const finaleEnsemble = cueFrame('SC-42', 'tinh thần trọng nghĩa khinh sinh', 952) - 24;

export const sceneDirection: Record<SceneId, SceneDirection> = {
  'SC-01': { look: 'jade' },
  'SC-02': { look: 'snow' },
  'SC-03': { look: 'studio', ambience: [
    { sound: 'room', to: hostMemory + 10 }, { sound: 'ridge', from: hostMemory - 7 },
  ] },
  'SC-04': { look: 'gold', drift: -10, ambience: 'room' },

  'SC-05': { look: 'ink', drift: 7 },
  'SC-06': { look: 'jade', ambience: 'bamboo' },
  'SC-07': { look: 'gold', drift: 13, ambience: 'shore' },
  'SC-08': { look: 'ink', drift: -7 },

  'SC-09': { look: 'ink', drift: 8 },
  'SC-10': { look: 'steel', ambience: [
    { sound: 'shore', to: beiMing + 7 },
    { sound: 'fire', from: beiMing - 7, to: library + 7 },
    { sound: 'ridge', from: library - 7 },
  ] },
  'SC-11': { look: 'gold', drift: -14, ambience: 'ridge' },
  'SC-12': { look: 'steel', drift: 12, ambience: 'ridge' },
  'SC-13': { look: 'snow', drift: -10, ambience: 'ridge' },

  'SC-14': { look: 'gold', drift: 10, ambience: 'ridge' },
  'SC-15': { look: 'gold', drift: -13, ambience: 'ridge' },
  'SC-16': { look: 'jade', ambience: 'bamboo' },
  'SC-17': { look: 'gold', drift: 13, ambience: 'ridge' },
  'SC-18': { look: 'ember', ambience: 'fire' },
  'SC-19': { look: 'ember', ambience: 'fire' },
  'SC-20': { look: 'studio', drift: -10, ambience: 'room' },

  'SC-21': { look: 'jade', drift: 12, ambience: 'ridge' },
  'SC-22': { look: 'gold' },
  'SC-23': { look: 'ink', drift: -7 },
  'SC-24': { look: 'studio', drift: -10, ambience: 'room' },
  'SC-25': { look: 'jade', ambience: 'ridge' },
  'SC-26': { look: 'steel', ambience: 'ridge' },

  'SC-27': { look: 'ember', ambience: 'fire' },
  'SC-28': { look: 'ember', ambience: 'fire' },
  'SC-29': { look: 'steel', drift: 12, ambience: 'room' },
  'SC-30': { look: 'gold' },

  'SC-31': { look: 'ember', ambience: [
    { sound: 'ridge', to: 647 }, { sound: 'room', from: 631 },
  ] },
  'SC-32': { look: 'ink', drift: -7 },
  'SC-33': { look: 'gold' },
  'SC-34': { look: 'gold', drift: 12, ambience: 'room' },
  'SC-35': { look: 'steel', ambience: [
    { sound: 'room', to: navalBattle + 8 }, { sound: 'shore', from: navalBattle - 9 },
  ] },

  'SC-36': { look: 'ink', drift: -7 },
  'SC-37': { look: 'gold', ambience: 'room' },
  'SC-38': { look: 'snow' },
  'SC-39': { look: 'snow' },

  'SC-40': { look: 'ink', drift: 7 },
  'SC-41': { look: 'studio', drift: -9, ambience: 'room' },
  'SC-42': { look: 'gold', ambience: [
    { sound: 'bamboo', to: finalePalm + 8 }, { sound: 'ridge', from: finaleEnsemble - 6 },
  ] },
  'SC-43': { look: 'studio', ambience: 'room' },
};

type ShotAccent = {
  frame: number;
  x: number;
  y: number;
  style: 'light' | 'rush' | 'impact';
  radius: number;
  color: string;
};

export const shotAccents: Partial<Record<SceneId, ShotAccent>> = {
  'SC-01': { frame: cueFrame('SC-01', 'một mình xông thẳng', 381) + 5, x: 930, y: 690, style: 'rush', radius: 610, color: '#D9B777' },
  'SC-06': { frame: cueFrame('SC-06', 'Chính sự phản xạ hồn nhiên', 551) + 14, x: 960, y: 680, style: 'rush', radius: 490, color: '#B9D092' },
  'SC-10': { frame: cueFrame('SC-10', 'bắn ra sáu luồng kiếm khí', 612), x: 895, y: 690, style: 'light', radius: 520, color: '#9ED9CE' },
  'SC-18': { frame: cueFrame('SC-18', 'đã nung chảy thanh Huyền Thiết Trọng Kiếm', 320) + 4, x: 960, y: 736, style: 'light', radius: 610, color: '#F5A36B' },
  'SC-22': { frame: cueFrame('SC-22', 'đập gãy Đồ Long Đao và Ỷ Thiên Kiếm', 810), x: 960, y: 595, style: 'impact', radius: 560, color: '#F2CF8B' },
  'SC-28': { frame: cueFrame('SC-28', 'thạch thất nổ tung', 734), x: 880, y: 685, style: 'impact', radius: 720, color: '#F3AE72' },
  'SC-38': { frame: cueFrame('SC-38', 'tỉ thí suốt năm ngày năm đêm', 450) + 14, x: 917, y: 731, style: 'impact', radius: 470, color: '#BDD9F0' },
  'SC-42': { frame: finaleEnsemble, x: 980, y: 500, style: 'light', radius: 820, color: '#F4D49F' },
};
