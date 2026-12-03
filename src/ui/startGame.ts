import { advanceGame } from '../application/advanceGame';
import { createNewGame } from '../application/createNewGame';
import { createControls, releaseAllGameKeys } from '../application/handleKeys';
import { loadGame } from '../application/loadGame';
import type { Platform } from '../application/ports';
import { resizeView } from '../application/resizeView';
import { restoreSave, type SaveMemory, saveWhenRested } from '../application/saveProgress';
import { startNewGame } from '../application/startNewGame';
import { startPlay } from '../application/startPlay';
import type { Game, Input } from '../domain/shared/types';
import { countSteps, createFrameClock, type FrameClock } from './frameClock';
import { bindKeyboard, bindTouchControls } from './keyboard';

export interface App {
  platform: Platform;
  saveMemory: SaveMemory;
  game: Game;
  controls: Input;
  clock: FrameClock;
  isReady: boolean;
  loaded: Promise<void>;
}

function finishFrame(app: App): void {
  saveWhenRested({ game: app.game, saves: app.platform.saves, memory: app.saveMemory });
}

/**
 * 준비되기 전에 누른 키는 타이틀이 뜨자마자 시작으로 읽히지 않게 버린다.
 */
export function runFrame(app: App, time: number): void {
  if (!app.isReady) {
    releaseAllGameKeys(app.controls);
  }
  const steps = app.isReady ? countSteps(app.clock, time) : 0;
  advanceGame({
    game: app.game,
    frame: { input: app.controls, steps, time },
    screen: app.platform.screen,
  });
  finishFrame(app);
}

function createApp(platform: Platform): App {
  return {
    platform,
    saveMemory: { savedCheckpoint: null },
    game: createNewGame({ view: platform.screen.fit(), random: platform.random }),
    controls: createControls(),
    clock: createFrameClock(),
    isReady: false,
    loaded: Promise.resolve(),
  };
}

async function loadApp(app: App): Promise<void> {
  await loadGame(app.game, app.platform.assets);
  restoreSave({ game: app.game, saves: app.platform.saves, memory: app.saveMemory });
  app.isReady = true;
}

function startFresh(app: App): void {
  app.saveMemory.savedCheckpoint = null;
  app.game = startNewGame({
    view: app.platform.screen.fit(),
    random: app.platform.random,
    saves: app.platform.saves,
  });
}

function bindScreen(app: App): void {
  app.platform.onResize(() => resizeView(app.game, app.platform.screen.fit()));
  app.platform.screen.onStart(() => startPlay(app.game));
  app.platform.screen.onNewGame(() => startFresh(app));
}

function bindPlatform(app: App): void {
  bindKeyboard(app.platform, app.controls);
  bindTouchControls(app.platform, app.controls);
  bindScreen(app);
  app.platform.requestFrames((time) => runFrame(app, time));
}

export function startGame(platform: Platform): App {
  const app = createApp(platform);
  bindPlatform(app);
  app.loaded = loadApp(app);
  return app;
}
