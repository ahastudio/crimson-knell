import type { FrameReport, KeyListener, Platform } from '../../src/application/ports';
import type { SaveData } from '../../src/domain/game/saveData';
import type { View } from '../../src/domain/shared/types';

export const FAKE_VIEW: View = { width: 384, height: 216 };

interface Recorded {
  frames: ((time: number) => void)[];
  resizeHandlers: (() => void)[];
  startHandlers: (() => void)[];
  newGameHandlers: (() => void)[];
  keyListeners: KeyListener[];
  touchListeners: KeyListener[];
  shown: FrameReport[];
  stored: SaveData | null;
  writes: SaveData[];
}

export type FakePlatform = Platform & { recorded: Recorded; view: View };

function createRecorded(): Recorded {
  return {
    frames: [],
    resizeHandlers: [],
    startHandlers: [],
    newGameHandlers: [],
    keyListeners: [],
    touchListeners: [],
    shown: [],
    stored: null,
    writes: [],
  };
}

/**
 * 브라우저 없이 UI를 테스트하는 가짜 Platform이다. 받은 콜백과 보인 프레임을 기록한다.
 */
export function createFakePlatform(): FakePlatform {
  const recorded = createRecorded();
  const platform: FakePlatform = {
    recorded,
    view: FAKE_VIEW,
    screen: {
      show: (_game, frame) => recorded.shown.push(frame),
      fit: () => platform.view,
      onStart: (handler) => recorded.startHandlers.push(handler),
      onNewGame: (handler) => recorded.newGameHandlers.push(handler),
    },
    assets: { loadAll: () => Promise.resolve() },
    saves: {
      read: () => recorded.stored,
      write: (save) => {
        recorded.stored = save;
        recorded.writes.push(save);
      },
      clear: () => {
        recorded.stored = null;
      },
    },
    random: () => 0,
    requestFrames: (onFrame) => recorded.frames.push(onFrame),
    onResize: (handler) => recorded.resizeHandlers.push(handler),
    listenKeys: (listener) => recorded.keyListeners.push(listener),
    listenTouchControls: (listener) => recorded.touchListeners.push(listener),
  };
  return platform;
}

export function callAll(handlers: readonly (() => void)[]): void {
  for (const handler of handlers) {
    handler();
  }
}

export function runFrames(platform: FakePlatform, times: readonly number[]): void {
  for (const time of times) {
    platform.recorded.frames[0]?.(time);
  }
}
