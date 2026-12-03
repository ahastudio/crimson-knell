import { advanceGame } from '../application/advanceGame';
import { pressGameKey, releaseGameKey } from '../application/handleKeys';
import { startPlay } from '../application/startPlay';
import { warpPlayerTo, warpToRoom } from '../application/warpPlayer';
import { FIXED_STEP_SECONDS } from '../domain/shared/constants';
import type { App } from './startGame';

export interface DeveloperHooks {
  app: App;
  step: (move: StepInput) => void;
  release: (...codes: string[]) => void;
  draw: () => void;
  startPlay: () => void;
  enterRoom: (roomId: string) => void;
  placeAt: (centerX: number, feetY: number) => void;
  pause: (isPaused: boolean) => void;
}

interface StepInput {
  seconds: number;
  codes?: readonly string[];
  isKeptHeld?: boolean;
}

interface Hold {
  codes: readonly string[];
  isKeptHeld: boolean;
}

function releaseAll(app: App, codes: readonly string[]): void {
  for (const code of codes) {
    releaseGameKey(app.controls, code);
  }
}

function advance(app: App, steps: number): void {
  advanceGame({
    game: app.game,
    frame: { input: app.controls, steps, time: 0 },
    screen: app.platform.screen,
  });
}

function step({ app, seconds, hold }: { app: App; seconds: number; hold: Hold }): void {
  for (const code of hold.codes) {
    pressGameKey(app.controls, code);
  }
  advance(app, Math.round(seconds / FIXED_STEP_SECONDS));
  releaseAll(app, hold.isKeptHeld ? [] : hold.codes);
}

/**
 * E2E 테스트가 시간과 입력을 직접 돌리는 Controller다. Development 환경에서만 창에 단다.
 */
export function createDeveloperHooks(app: App): DeveloperHooks {
  return {
    app,
    step: ({ seconds, codes = [], isKeptHeld = false }) =>
      step({ app, seconds, hold: { codes, isKeptHeld } }),
    release: (...codes) => releaseAll(app, codes),
    draw: () => advance(app, 0),
    startPlay: () => startPlay(app.game),
    enterRoom: (roomId) => warpToRoom(app.game, roomId),
    placeAt: (centerX, feetY) => warpPlayerTo(app.game, { centerX, feetY }),
    pause: (isPaused) => {
      app.clock.isPaused = isPaused;
    },
  };
}
