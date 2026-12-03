import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { MOVERS, PLAYER } from '../shared/constants';
import type { Game, Mover } from '../shared/types';
import { update } from '../shared/update';
import { updateMovers } from './updateMovers';

const START = 100;
const RANGE = 96;
const SPEED = 40;
const CARRY_START = 10;
const FAR_ABOVE = 200;
const SHORT_STEP = 0.01;
const ONE_SECOND = 1;
const TWO_SECONDS = 2;
const AFTER_ONE_SECOND = START + SPEED;
const AFTER_BOUNCE = START + RANGE - SPEED;

function mover(overrides: Partial<Mover>): Mover {
  return {
    kind: 'platformX',
    axis: 'x',
    x: START,
    y: START,
    width: 48,
    height: MOVERS.platformHeight,
    origin: START,
    range: RANGE,
    speed: SPEED,
    direction: 1,
    ...overrides,
  };
}

function gameWith(...movers: Mover[]): Game {
  const game = createTestGame();
  game.movers = movers;
  return game;
}

describe('updateMovers', () => {
  it('속도만큼 움직이다 끝에 닿으면 방향을 바꿔 돌아온다', () => {
    const platform = mover({});
    const game = gameWith(platform);
    updateMovers(game, ONE_SECOND);
    const afterOne = platform.x;
    updateMovers(game, TWO_SECONDS);
    updateMovers(game, ONE_SECOND);
    expect([afterOne, platform.x, platform.direction]).toEqual([
      AFTER_ONE_SECOND,
      AFTER_BOUNCE,
      -1,
    ]);
  });

  it('위아래로 움직이는 발판도 같은 규칙으로 움직인다', () => {
    const lift = mover({ kind: 'platformY', axis: 'y', direction: -1, origin: START, y: START });
    updateMovers(gameWith(lift), ONE_SECOND);
    expect([lift.y, lift.direction]).toEqual([START, 1]);
  });

  it('발판 위에 선 주인공은 발판과 함께 움직인다', () => {
    const platform = mover({});
    const game = gameWith(platform);
    update(game.player, {
      x: platform.x + CARRY_START,
      y: platform.y - game.player.height,
      isOnGround: true,
    });
    const startX = game.player.x;
    updateMovers(game, ONE_SECOND);
    expect(game.player.x - startX).toBe(SPEED);
  });

  it('발판 위에 서 있지 않은 주인공은 따라가지 않는다', () => {
    const platform = mover({});
    const game = gameWith(platform);
    update(game.player, {
      x: platform.x + CARRY_START,
      y: platform.y - FAR_ABOVE,
      isOnGround: true,
    });
    const startX = game.player.x;
    updateMovers(game, ONE_SECOND);
    expect(game.player.x).toBe(startX);
  });

  it('불덩이 함정에 닿으면 주인공이 다친다', () => {
    const flame = mover({
      kind: 'flame',
      width: MOVERS.flameSize,
      height: MOVERS.flameSize,
      speed: 0,
    });
    const game = gameWith(flame);
    update(game.player, { x: flame.x, y: flame.y });
    updateMovers(game, SHORT_STEP);
    expect(game.player.hp).toBe(PLAYER.maxHp - 1);
  });

  it('불덩이 함정은 발판처럼 태우지 않고, 발판은 주인공을 다치게 하지 않는다', () => {
    const platform = mover({});
    const game = gameWith(platform);
    update(game.player, { x: platform.x, y: platform.y });
    updateMovers(game, SHORT_STEP);
    expect(game.player.hp).toBe(PLAYER.maxHp);
  });
});
