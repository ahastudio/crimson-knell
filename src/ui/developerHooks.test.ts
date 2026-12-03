import { describe, expect, it } from 'vitest';
import { createFakePlatform, type FakePlatform } from '../../tests/fixtures/platformFixtures';
import { FIXED_STEP_SECONDS } from '../domain/shared/constants';
import { createDeveloperHooks, type DeveloperHooks } from './developerHooks';
import { startGame } from './startGame';

const STEPS = 4;
const CENTER_X = 100;
const FEET_Y = 192;

async function readyHooks(platform: FakePlatform = createFakePlatform()): Promise<DeveloperHooks> {
  const app = startGame(platform);
  await app.loaded;
  return createDeveloperHooks(app);
}

describe('개발 훅으로 시간 돌리기', () => {
  it('키를 누른 채로 두고 시간을 돌릴 수 있다', async () => {
    const hooks = await readyHooks();
    hooks.startPlay();
    hooks.step({ seconds: FIXED_STEP_SECONDS * STEPS, codes: ['ArrowRight'], isKeptHeld: true });
    expect([hooks.app.controls.held.has('ArrowRight'), hooks.app.game.scene]).toEqual([
      true,
      'play',
    ]);
  });

  it('누른 채로 둔 키를 뗄 수 있다', async () => {
    const hooks = await readyHooks();
    hooks.step({ seconds: FIXED_STEP_SECONDS, codes: ['ArrowRight'], isKeptHeld: true });
    hooks.release('ArrowRight');
    expect(hooks.app.controls.held.size).toBe(0);
  });

  it('누른 키는 기본으로 한 번 돌린 뒤 뗀다', async () => {
    const hooks = await readyHooks();
    hooks.step({ seconds: FIXED_STEP_SECONDS, codes: ['KeyZ'] });
    expect([hooks.app.game.scene, hooks.app.controls.held.size]).toEqual(['play', 0]);
  });
});

describe('개발 훅으로 상태 만들기', () => {
  it('방에 넣고 정한 위치에 세울 수 있다', async () => {
    const hooks = await readyHooks();
    hooks.enterRoom('C');
    hooks.placeAt(CENTER_X, FEET_Y);
    expect([
      hooks.app.game.room.id,
      hooks.app.game.player.y + hooks.app.game.player.height,
    ]).toEqual(['C', FEET_Y]);
  });

  it('시간을 돌리지 않고 바로 보일 수 있다', async () => {
    const platform = createFakePlatform();
    const hooks = await readyHooks(platform);
    hooks.draw();
    expect(platform.recorded.shown.at(-1)).toEqual({ time: 0, updates: 0 });
  });

  it('실제 시간 흐름을 멈출 수 있다', async () => {
    const hooks = await readyHooks();
    hooks.pause(true);
    expect(hooks.app.clock.isPaused).toBe(true);
  });
});
