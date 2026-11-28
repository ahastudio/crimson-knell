import type { Action } from '../shared/types';

export const KEY_BINDINGS: Readonly<Record<Action, readonly string[]>> = {
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  down: ['ArrowDown'],
  jump: ['KeyX'],
  attack: ['KeyZ'],
  help: ['Space'],
  start: ['KeyZ', 'Enter'],
};

export const SCROLLING_KEYS: readonly string[] = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
];
