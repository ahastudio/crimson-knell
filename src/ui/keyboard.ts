import { pressGameKey, releaseAllGameKeys, releaseGameKey } from '../application/handleKeys';
import type { Input } from '../domain/shared/types';
import type { Platform } from './platform';

export function bindKeyboard(platform: Platform, controls: Input): void {
  platform.listenKeys({
    press: (code) => pressGameKey(controls, code),
    release: (code) => releaseGameKey(controls, code),
    releaseAll: () => releaseAllGameKeys(controls),
  });
}
