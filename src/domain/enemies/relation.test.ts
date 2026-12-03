import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { update } from '../shared/update';
import { facingToward, isWithin, relationToPlayer } from './relation';

const OFFSET = 30;
const DISTANCE_FOUR = 40;

describe('relation', () => {
  it('적 가운데에서 주인공 가운데까지의 차이와 거리를 잰다', () => {
    const game = createTestGame();
    const enemy = addEnemy({ game, kind: 'ghoul' });
    update(enemy, {
      x: game.player.x - OFFSET + (game.player.width - enemy.width) / 2,
      y: game.player.y + DISTANCE_FOUR + (game.player.height - enemy.height) / 2,
    });
    expect(relationToPlayer(game, enemy)).toEqual({
      toPlayer: { x: OFFSET, y: -DISTANCE_FOUR },
      distance: Math.hypot(OFFSET, DISTANCE_FOUR),
    });
  });

  it('차이의 부호로 방향을 정하고 0이면 원래 방향을 쓴다', () => {
    expect([facingToward(OFFSET, -1), facingToward(-OFFSET, 1), facingToward(0, -1)]).toEqual([
      1, -1, -1,
    ]);
  });

  it('가로와 세로 모두 범위 안이어야 안이다', () => {
    const range = { x: DISTANCE_FOUR, y: DISTANCE_FOUR };
    expect([
      isWithin({ x: OFFSET, y: -OFFSET }, range),
      isWithin({ x: OFFSET, y: DISTANCE_FOUR }, range),
    ]).toEqual([true, false]);
  });
});
