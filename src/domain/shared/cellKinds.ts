import type { LeverColor, MoverKind, SealKind } from './types';

/**
 * 맵 문자(칸 종류)와 그 뜻의 짝이다. 도메인과 그리기가 같은 표를 읽는다.
 */
export const GROUND_CELL = '#';
export const SOLID_CELLS = '#X123456DH';
export const ONE_WAY_CELL = '=';
export const EMPTY_CELL = '.';
export const SPIKE_CELL = '^';
export const RELIC_CELL = 'o';
export const HEALTH_FRAGMENT_CELL = 'h';
export const REST_CELL = 'R';
export const GUARDIAN_CELL = 'G';
export const BELL_DOOR_CELL = 'H';
export const DASH_BARRIER_CELL = 'D';
export const DASH_STATUE_CELL = 'E';
const WALL_JUMP_STATUE_CELL = 'W';
export type StatueAbility = 'hasDash' | 'hasWallJump';
/**
 * 능력 석상 칸과 그 석상이 주는 능력이다. 줍기(도메인)와 그리기(화면)가 이 표 하나를 읽는다.
 */
export const ABILITY_STATUES: ReadonlyMap<string, StatueAbility> = new Map<string, StatueAbility>([
  [DASH_STATUE_CELL, 'hasDash'],
  [WALL_JUMP_STATUE_CELL, 'hasWallJump'],
]);

export const SEAL_KINDS: readonly SealKind[] = ['red', 'blue', 'gold'];
export const SEAL_CELLS: ReadonlyMap<string, SealKind> = new Map<string, SealKind>([
  ['&', 'red'],
  ['%', 'blue'],
  ['$', 'gold'],
]);
export const DOOR_CELLS: Readonly<Record<string, SealKind>> = {
  '1': 'red',
  '2': 'blue',
  '3': 'gold',
};
export const SEAL_NAMES: Readonly<Record<SealKind, string>> = {
  red: '붉은',
  blue: '푸른',
  gold: '금',
};

interface Lever {
  onCell: string;
  gateCell: string;
  color: LeverColor;
}

export const LEVER_CELLS: ReadonlyMap<string, Lever> = new Map<string, Lever>([
  ['l', { onCell: 'L', gateCell: '4', color: 'green' }],
  ['m', { onCell: 'M', gateCell: '5', color: 'purple' }],
  ['n', { onCell: 'N', gateCell: '6', color: 'orange' }],
]);
export const BREAKABLE_CELL = 'X';

export const MOVER_CELLS: ReadonlyMap<string, MoverKind> = new Map<string, MoverKind>([
  ['~', 'platformX'],
  [':', 'platformY'],
  ['*', 'flame'],
]);
