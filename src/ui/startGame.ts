import { advanceGame } from '../application/advanceGame';
import { createNewGame } from '../application/createNewGame';
import { createControls, releaseAllGameKeys } from '../application/handleKeys';
import { loadGame } from '../application/loadGame';
import { resizeView } from '../application/resizeView';
import { startPlay } from '../application/startPlay';
import type { Game, Input } from '../domain/shared/types';
import { countSteps, createFrameClock, type FrameClock } from './frameClock';
import { bindKeyboard, bindTouchControls } from './keyboard';
import type { Platform } from './platform';

export interface App {
  platform: Platform;
  game: Game;
  controls: Input;
  clock: FrameClock;
  isReady: boolean;
  loaded: Promise<void>;
}

/**
 * 준비되기 전에 누른 키는 타이틀이 뜨자마자 시작으로 읽히지 않게 버린다.
 */
export function runFrame(app: App, time: number): void {
  if (!app.isReady) {
    releaseAllGameKeys(app.controls);
  }
  const steps = app.isReady ? countSteps(app.clock, time) : 0;
  advanceGame(app.game, { input: app.controls, steps, time }, app.platform.screen);
}

function createApp(platform: Platform): App {
  return {
    platform,
    game: createNewGame({ view: platform.screen.fit(), random: platform.random }),
    controls: createControls(),
    clock: createFrameClock(),
    isReady: false,
    loaded: Promise.resolve(),
  };
}

async function loadApp(app: App): Promise<void> {
  await loadGame(app.game, app.platform.assets);
  app.isReady = true;
}

function bindPlatform(app: App): void {
  bindKeyboard(app.platform, app.controls);
  bindTouchControls(app.platform, app.controls);
  app.platform.onResize(() => resizeView(app.game, app.platform.screen.fit()));
  app.platform.screen.onStart(() => startPlay(app.game));
  app.platform.requestFrames((time) => runFrame(app, time));
}

export function startGame(platform: Platform): App {
  const app = createApp(platform);
  bindPlatform(app);
  app.loaded = loadApp(app);
  return app;
}
