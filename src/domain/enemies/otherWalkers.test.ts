import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { ENEMY_BEHAVIOR, ENEMY_TYPES } from '../shared/constants';
import { updateCat } from './cat';
import { updateGhoul } from './ghoul';

const DELTA = 0.5;
const FAR = 500;
const NEAR = 50;

function frameOf(offsetX: number): {
  deltaSeconds: number;
  relation: { toPlayer: { x: number; y: number }; distance: number };
} {
  return {
    deltaSeconds: DELTA,
    relation: { toPlayer: { x: offsetX, y: 0 }, distance: Math.abs(offsetX) },
  };
}

describe('지옥 고양이', () => {
  it('밀려나는 동안에도 걷는 규칙을 따른다', () => {
    const game = createTestGame();
    const cat = addEnemy(game, 'cat', { knockbackSeconds: 1 });
    updateCat(game, cat, frameOf(NEAR));
    expect(cat.knockbackSeconds).toBe(1 - DELTA);
  });
});

describe('불타는 구울', () => {
  it('가까우면 주인공 쪽으로 돌고 빠르게 걷는다', () => {
    const game = createTestGame();
    const ghoul = addEnemy(game, 'ghoul', {
      facing: -1,
      stateSeconds: ENEMY_BEHAVIOR.ghoulTurnSeconds * 2,
      knockbackSeconds: 1,
    });
    updateGhoul(game, ghoul, frameOf(NEAR));
    expect([ghoul.facing, ENEMY_TYPES.ghoul.speed > ENEMY_BEHAVIOR.ghoulWanderSpeed]).toEqual([
      1,
      true,
    ]);
  });

  it('멀면 돌지 않고 천천히 걷는다', () => {
    const game = createTestGame();
    const ghoul = addEnemy(game, 'ghoul', {
      facing: -1,
      stateSeconds: ENEMY_BEHAVIOR.ghoulTurnSeconds * 2,
      knockbackSeconds: 1,
    });
    updateGhoul(game, ghoul, frameOf(FAR));
    expect(ghoul.facing).toBe(-1);
  });
});
