import { describe, expect, it } from 'vitest';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import { createInput, pressKey } from '../input/input';
import { DASH, TILE_SIZE } from '../shared/constants';
import type { Game, Input, RoomDefinition } from '../shared/types';
import { cellAt } from '../world/cells';
import { updateDashing } from './dashing';

const DASH_ROOM: RoomDefinition = {
  id: 'D',
  name: '대시방',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: [
    '....................',
    '.P........D.........',
    '.P........D.........',
    '####################',
  ],
};
const STEP = 1 / 60;
const START_COLUMN = 1;
const BARRIER_COLUMN = 10;
const FEET_ROW = 2;
const FALL_SPEED = 300;
const NEAR_PIXELS = 1;

function dashingGame(options: { hasDash: boolean }): Game {
  const game = createTestGame([DASH_ROOM]);
  standAt({ game, column: START_COLUMN, row: FEET_ROW });
  game.abilities.hasDash = options.hasDash;
  return game;
}

function pressed(code: string): Input {
  const input = createInput();
  pressKey(input, code);
  return input;
}

describe('대시', () => {
  it('대시를 얻지 못했으면 C를 눌러도 나가지 않는다', () => {
    const game = dashingGame({ hasDash: false });
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    expect([game.player.dashSeconds, game.player.velocityX]).toEqual([0, 0]);
  });

  it('C를 누르면 바라보는 쪽으로 빠르게 나가고 중력을 받지 않는다', () => {
    const game = dashingGame({ hasDash: true });
    game.player.velocityY = FALL_SPEED;
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    expect([game.player.velocityX, game.player.velocityY]).toEqual([DASH.speed, 0]);
  });

  it('왼쪽을 보고 있으면 왼쪽으로 나간다', () => {
    const game = dashingGame({ hasDash: true });
    game.player.facing = -1;
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    expect(game.player.velocityX).toBe(-DASH.speed);
  });

  it('돌진하는 동안 속도를 유지하고 시간이 지나면 끝난다', () => {
    const game = dashingGame({ hasDash: true });
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    updateDashing({ game, input: createInput(), deltaSeconds: DASH.seconds });
    expect([game.player.dashSeconds, game.player.velocityX]).toEqual([0, DASH.speed]);
  });

  it('쿨다운 중에는 다시 나가지 못한다', () => {
    const game = dashingGame({ hasDash: true });
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    updateDashing({ game, input: createInput(), deltaSeconds: DASH.seconds });
    game.player.velocityX = 0;
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    expect(game.player.velocityX).toBe(0);
  });

  it('공중에서는 착지하기 전에 한 번만 나갈 수 있다', () => {
    const game = dashingGame({ hasDash: true });
    game.player.isOnGround = false;
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    updateDashing({
      game,
      input: createInput(),
      deltaSeconds: DASH.cooldownSeconds + DASH.seconds,
    });
    game.player.velocityX = 0;
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    expect(game.player.velocityX).toBe(0);
  });

  it('땅에 닿으면 공중 대시를 다시 쓸 수 있다', () => {
    const game = dashingGame({ hasDash: true });
    game.player.isOnGround = false;
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    updateDashing({
      game,
      input: createInput(),
      deltaSeconds: DASH.cooldownSeconds + DASH.seconds,
    });
    game.player.isOnGround = true;
    game.player.velocityX = 0;
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    expect(game.player.velocityX).toBe(DASH.speed);
  });
});

describe('수정 장벽', () => {
  it('돌진하며 장벽에 닿으면 장벽이 모두 부서진다', () => {
    const game = dashingGame({ hasDash: true });
    game.player.x = BARRIER_COLUMN * TILE_SIZE - game.player.width - NEAR_PIXELS;
    updateDashing({ game, input: pressed('KeyC'), deltaSeconds: STEP });
    expect(cellAt(game.room, { x: BARRIER_COLUMN, y: 1 })).toBe('.');
  });

  it('돌진하지 않으면 장벽은 그대로다', () => {
    const game = dashingGame({ hasDash: true });
    game.player.x = BARRIER_COLUMN * TILE_SIZE - game.player.width - NEAR_PIXELS;
    updateDashing({ game, input: createInput(), deltaSeconds: STEP });
    expect(cellAt(game.room, { x: BARRIER_COLUMN, y: 1 })).toBe('D');
  });
});
