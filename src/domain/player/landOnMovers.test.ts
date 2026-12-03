import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { MOVERS } from '../shared/constants';
import type { Mover, Player } from '../shared/types';
import { update } from '../shared/update';
import { landOnMovers } from './landOnMovers';

const TOP = 100;
const NEAR_BELOW = 20;
const PREVIOUS_BELOW = 18;
const FAR_RIGHT = 400;
const SLIGHTLY_PAST = 2;
const ABOVE = 1;
const PLAYER_X = 110;
const FALL_SPEED = 200;

function platform(kind: Mover['kind'] = 'platformX'): Mover {
  return {
    kind,
    axis: 'x',
    x: 100,
    y: TOP,
    width: 48,
    height: MOVERS.platformHeight,
    origin: 100,
    range: 96,
    speed: 40,
    direction: 1,
  };
}

function playerAt(bottom: number): Player {
  const player = createTestGame().player;
  update(player, {
    x: PLAYER_X,
    y: bottom - player.height,
    velocityY: FALL_SPEED,
    isOnGround: false,
  });
  return player;
}

describe('landOnMovers', () => {
  it('위에서 떨어져 발판 윗면을 지나면 그 위에 선다', () => {
    const player = playerAt(TOP + SLIGHTLY_PAST);
    landOnMovers({
      movers: [platform()],
      player,
      landing: { previousBottom: TOP - ABOVE, isDropping: false },
    });
    expect([player.y + player.height, player.isOnGround, player.velocityY]).toEqual([TOP, true, 0]);
  });

  it('아래에서 올라오는 주인공은 발판을 통과한다', () => {
    const player = playerAt(TOP + NEAR_BELOW);
    landOnMovers({
      movers: [platform()],
      player,
      landing: { previousBottom: TOP + PREVIOUS_BELOW, isDropping: false },
    });
    expect(player.isOnGround).toBe(false);
  });

  it('아래 방향키를 누르고 있으면 발판을 통과해 내려간다', () => {
    const player = playerAt(TOP + SLIGHTLY_PAST);
    landOnMovers({
      movers: [platform()],
      player,
      landing: { previousBottom: TOP - ABOVE, isDropping: true },
    });
    expect(player.isOnGround).toBe(false);
  });

  it('발판 옆을 지나가면 서지 않고, 불덩이 함정 위에는 서지 못한다', () => {
    const beside = playerAt(TOP + SLIGHTLY_PAST);
    beside.x = FAR_RIGHT;
    const onFlame = playerAt(TOP + SLIGHTLY_PAST);
    landOnMovers({
      movers: [platform()],
      player: beside,
      landing: { previousBottom: TOP - ABOVE, isDropping: false },
    });
    landOnMovers({
      movers: [platform('flame')],
      player: onFlame,
      landing: { previousBottom: TOP - ABOVE, isDropping: false },
    });
    expect([beside.isOnGround, onFlame.isOnGround]).toEqual([false, false]);
  });
});
