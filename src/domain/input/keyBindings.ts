import type { Action } from '../shared/types';

export const KEY_BINDINGS: Readonly<Record<Action, readonly string[]>> = {
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  down: ['ArrowDown'],
  jump: ['KeyX'],
  attack: ['KeyZ'],
  dash: ['KeyC'],
  help: ['Space'],
  start: ['KeyZ', 'Enter'],
  cheat: ['Tab'],
};

export const SCROLLING_KEYS: readonly string[] = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  'Tab',
];
