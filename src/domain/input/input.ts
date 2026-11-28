import type { Action, Input } from '../shared/types';
import { KEY_BINDINGS } from './keyBindings';

export function createInput(): Input {
  return { held: new Set(), pressed: new Set() };
}

export function pressKey(input: Input, code: string): void {
  if (!input.held.has(code)) {
    input.pressed.add(code);
  }
  input.held.add(code);
}

export function releaseKey(input: Input, code: string): void {
  input.held.delete(code);
}

/**
 * 창이 포커스를 잃어 keyup을 받지 못할 때 모든 키를 뗀 것으로 만든다.
 */
export function releaseAllKeys(input: Input): void {
  input.held.clear();
  input.pressed.clear();
}

export function isHeld(input: Input, action: Action): boolean {
  return KEY_BINDINGS[action].some((code) => input.held.has(code));
}

export function isPressed(input: Input, action: Action): boolean {
  return KEY_BINDINGS[action].some((code) => input.pressed.has(code));
}

export function clearPressed(input: Input): void {
  input.pressed.clear();
}
