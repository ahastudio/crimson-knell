import type { AssetStore, KeyListener, RandomSource, SaveStore } from '../../application/ports';
import { listenTouchControls } from '../html/touchControls';
import { createLoadingProgress, createPictureStore } from '../images/pictureStore';
import { type BrowserScreen, createGameScreen } from '../screen/gameScreen';
import { createSaveStore } from './saveStore';

interface BrowserSetting {
  window: Window;
  random: RandomSource;
  isDevelopment: boolean;
}

interface BrowserPlatform {
  screen: BrowserScreen;
  assets: AssetStore;
  saves: SaveStore;
  random: RandomSource;
  requestFrames: (onFrame: (time: number) => void) => void;
  onResize: (handler: () => void) => void;
  listenKeys: (listener: KeyListener) => void;
  listenTouchControls: (listener: KeyListener) => void;
}

function requestFrames(window: Window, onFrame: (time: number) => void): void {
  window.requestAnimationFrame((time) => {
    onFrame(time);
    requestFrames(window, onFrame);
  });
}

function listenKeys(window: Window, listener: KeyListener): void {
  window.addEventListener('keydown', (event) => {
    if (listener.press(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => listener.release(event.code));
  window.addEventListener('blur', () => listener.releaseAll());
  window.document.addEventListener('visibilitychange', () => {
    if (window.document.hidden) {
      listener.releaseAll();
    }
  });
}

/**
 * 브라우저 창으로 UI가 쓰는 Platform을 만든다. 게임을 시작하는 main.ts가 부른다.
 * isDevelopment가 true일 때만 FPS 같은 개발 정보를 화면에 보여 준다.
 */
export function createBrowserPlatform(setting: BrowserSetting): BrowserPlatform {
  const { window, random, isDevelopment } = setting;
  const progress = createLoadingProgress();
  const screen = createGameScreen({
    window,
    progress,
    now: () => window.performance.now(),
    isDevelopment,
  });
  return {
    screen,
    assets: createPictureStore(window.document, { renderer: screen.renderer, progress }),
    saves: createSaveStore(window),
    random,
    requestFrames: (onFrame) => requestFrames(window, onFrame),
    onResize: (handler) => window.addEventListener('resize', handler),
    listenKeys: (listener) => listenKeys(window, listener),
    listenTouchControls: (listener) => listenTouchControls(window.document, listener),
  };
}
