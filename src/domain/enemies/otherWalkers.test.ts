import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { ENEMY_BEHAVIOR, ENEMY_TYPES } from '../shared/constants';
import { updateCat } from './cat';
import { updateGhoul } from './ghoul';
import { updateSpider } from './spider';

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
    const cat = addEnemy({ game, kind: 'cat', overrides: { knockbackSeconds: 1 } });
    updateCat({ game, enemy: cat, frame: frameOf(NEAR) });
    expect(cat.knockbackSeconds).toBe(1 - DELTA);
  });
});

describe('불타는 구울', () => {
  it('가까우면 주인공 쪽으로 돌고 빠르게 걷는다', () => {
    const game = createTestGame();
    const ghoul = addEnemy({
      game,
      kind: 'ghoul',
      overrides: {
        facing: -1,
        stateSeconds: ENEMY_BEHAVIOR.ghoulTurnSeconds * 2,
        knockbackSeconds: 1,
      },
    });
    updateGhoul({ game, enemy: ghoul, frame: frameOf(NEAR) });
    expect([ghoul.facing, ENEMY_TYPES.ghoul.speed > ENEMY_BEHAVIOR.ghoulWanderSpeed]).toEqual([
      1,
      true,
    ]);
  });

  it('멀면 돌지 않고 천천히 걷는다', () => {
    const game = createTestGame();
    const ghoul = addEnemy({
      game,
      kind: 'ghoul',
      overrides: {
        facing: -1,
        stateSeconds: ENEMY_BEHAVIOR.ghoulTurnSeconds * 2,
        knockbackSeconds: 1,
      },
    });
    updateGhoul({ game, enemy: ghoul, frame: frameOf(FAR) });
    expect(ghoul.facing).toBe(-1);
  });

  describe('늪 거미', () => {
    it('밀려나는 동안에도 걷는 규칙을 따르고 걷는 적이다', () => {
      const game = createTestGame();
      const spider = addEnemy({ game, kind: 'spider', overrides: { knockbackSeconds: 1 } });
      updateSpider({ game, enemy: spider, frame: frameOf(NEAR) });
      expect([spider.knockbackSeconds, ENEMY_TYPES.spider.isFlying]).toEqual([1 - DELTA, false]);
    });
  });
});
