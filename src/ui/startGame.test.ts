import { describe, expect, it } from 'vitest';
import { callAll, createFakePlatform, runFrames } from '../../tests/fixtures/platformFixtures';
import { isHeld, isPressed } from '../domain/input/input';
import { FIXED_STEP_SECONDS, MILLISECONDS_PER_SECOND } from '../domain/shared/constants';
import { runFrame, startGame } from './startGame';

const STEP_MILLISECONDS = FIXED_STEP_SECONDS * MILLISECONDS_PER_SECOND;
const WIDER_VIEW = { width: 480, height: 216 };

describe('시작과 로딩', () => {
  it('화면에 맞춘 크기로 로딩 장면의 게임을 만들고 프레임을 받는다', () => {
    const platform = createFakePlatform();
    const app = startGame(platform);
    expect([app.game.scene, app.game.view, platform.recorded.frames.length]).toEqual([
      'loading',
      platform.view,
      1,
    ]);
  });

  it('바깥 자원을 다 받으면 타이틀이 되고, 시작을 누르면 플레이한다', async () => {
    const platform = createFakePlatform();
    const app = startGame(platform);
    await app.loaded;
    callAll(platform.recorded.startHandlers);
    expect([app.isReady, app.game.scene]).toEqual([true, 'play']);
  });
});

describe('터치 조작', () => {
  it('시작하면 터치 조작도 받는다', () => {
    const platform = createFakePlatform();
    startGame(platform);
    expect(platform.recorded.touchListeners.length).toBe(1);
  });
});

describe('프레임', () => {
  it('준비되기 전의 프레임은 보이기만 하고 갱신하지 않는다', () => {
    const platform = createFakePlatform();
    const app = startGame(platform);
    runFrame(app, STEP_MILLISECONDS * 2);
    expect([platform.recorded.shown, app.game.timeSeconds]).toEqual([
      [{ time: STEP_MILLISECONDS * 2, updates: 0 }],
      0,
    ]);
  });

  it('준비되기 전에 누른 키는 버려서 타이틀이 뜨자마자 시작되지 않는다', () => {
    const platform = createFakePlatform();
    const app = startGame(platform);
    platform.recorded.keyListeners[0]?.press('KeyZ');
    runFrame(app, STEP_MILLISECONDS);
    expect([isHeld(app.controls, 'attack'), isPressed(app.controls, 'start')]).toEqual([
      false,
      false,
    ]);
  });

  it('준비된 뒤의 프레임은 흐른 시간만큼 갱신하고 보인다', async () => {
    const platform = createFakePlatform();
    const app = startGame(platform);
    await app.loaded;
    runFrames(platform, [0, STEP_MILLISECONDS * 2 + 1]);
    expect(platform.recorded.shown.map((frame) => frame.updates)).toEqual([0, 2]);
  });
});

describe('화면 크기', () => {
  it('창 크기가 바뀌면 보이는 세상 크기를 다시 맞춘다', () => {
    const platform = createFakePlatform();
    const app = startGame(platform);
    platform.view = WIDER_VIEW;
    callAll(platform.recorded.resizeHandlers);
    expect(app.game.view).toEqual(WIDER_VIEW);
  });
});

describe('저장', () => {
  it('준비되면 저장해 둔 것을 되살리고 쉼터에서 쉬면 프레임 끝에 저장한다', async () => {
    const platform = createFakePlatform();
    const app = startGame(platform);
    await app.loaded;
    app.game.checkpoint = { room: app.game.startRoom, placement: app.game.startPlacement };
    runFrame(app, STEP_MILLISECONDS);
    expect(platform.recorded.writes.length).toBe(1);
  });

  it('새로 시작을 누르면 저장을 지우고 새 게임으로 처음 방에서 플레이한다', async () => {
    const platform = createFakePlatform();
    const app = startGame(platform);
    await app.loaded;
    const oldGame = app.game;
    app.game.checkpoint = { room: app.game.startRoom, placement: app.game.startPlacement };
    runFrame(app, STEP_MILLISECONDS);
    callAll(platform.recorded.newGameHandlers);
    expect([
      platform.recorded.stored,
      app.game === oldGame,
      app.game.scene,
      app.game.room === app.game.startRoom,
    ]).toEqual([null, false, 'play', true]);
  });
});
