import { createInput, pressKey, releaseAllKeys, releaseKey } from '../domain/input/input';
import { SCROLLING_KEYS } from '../domain/input/keyBindings';
import type { Input } from '../domain/shared/types';

export function createControls(): Input {
  return createInput();
}

/**
 * 키를 누른다. 게임이 쓰는 키면 참을 돌려줘, 브라우저가 그 키로 화면을 움직이지 않게 한다.
 */
export function pressGameKey(controls: Input, code: string): boolean {
  pressKey(controls, code);
  return SCROLLING_KEYS.includes(code);
}

export function releaseGameKey(controls: Input, code: string): void {
  releaseKey(controls, code);
}

export function releaseAllGameKeys(controls: Input): void {
  releaseAllKeys(controls);
}
