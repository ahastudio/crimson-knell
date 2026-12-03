import { pressGameKey, releaseAllGameKeys, releaseGameKey } from '../application/handleKeys';
import type { KeyListener, Platform } from '../application/ports';
import type { Input } from '../domain/shared/types';

function createKeyListener(controls: Input): KeyListener {
  return {
    press: (code) => pressGameKey(controls, code),
    release: (code) => releaseGameKey(controls, code),
    releaseAll: () => releaseAllGameKeys(controls),
  };
}

export function bindKeyboard(platform: Platform, controls: Input): void {
  platform.listenKeys(createKeyListener(controls));
}

/**
 * 모바일의 스틱과 버튼 두 개가 누르고 떼는 키를 키보드와 같은 입력에 모은다.
 */
export function bindTouchControls(platform: Platform, controls: Input): void {
  platform.listenTouchControls(createKeyListener(controls));
}
