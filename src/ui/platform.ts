import type { AssetStore, GameScreen, RandomSource } from '../application/ports';
import type { View } from '../domain/shared/types';

export interface KeyListener {
  press: (code: string) => boolean;
  release: (code: string) => void;
  releaseAll: () => void;
}

/**
 * UI가 게임을 움직이려고 바깥에서 넘겨받는 것이다. 브라우저에서는 Infrastructure가 만들고, 테스트에서는 가짜를 넣는다.
 */
interface Screen extends GameScreen {
  fit: () => View;
  onStart: (handler: () => void) => void;
}

export interface Platform {
  screen: Screen;
  assets: AssetStore;
  random: RandomSource;
  requestFrames: (onFrame: (time: number) => void) => void;
  onResize: (handler: () => void) => void;
  listenKeys: (listener: KeyListener) => void;
  listenTouchControls: (listener: KeyListener) => void;
}
