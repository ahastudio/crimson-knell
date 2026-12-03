import type { SaveStore } from '../../application/ports';
import type { SaveData } from '../../domain/game/saveData';
import { WORLD_HASH } from '../../domain/world/worldHash';

const KEY = 'crimson-knell-save';

function parse(text: string | null): SaveData | null {
  try {
    const save = JSON.parse(text ?? 'null') as SaveData | null;
    return save?.world === WORLD_HASH ? save : null;
  } catch {
    return null;
  }
}

function readText(window: Window): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function writeText(window: Window, text: string): void {
  try {
    window.localStorage.setItem(KEY, text);
  } catch {
    // 저장소를 못 쓰는 브라우저(개인 정보 보호 모드 등)에서는 저장하지 않고 계속한다.
  }
}

function removeText(window: Window): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // 저장소를 못 쓰면 지울 것도 없다.
  }
}

/**
 * 브라우저의 localStorage로 저장 데이터를 보관한다. 못 읽거나 못 쓰면 저장이 없는 것처럼 동작한다.
 */
export function createSaveStore(window: Window): SaveStore {
  return {
    read: () => parse(readText(window)),
    write: (save) => writeText(window, JSON.stringify(save)),
    clear: () => removeText(window),
  };
}
