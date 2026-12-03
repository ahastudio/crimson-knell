import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { ENEMY_BEHAVIOR, ENEMY_TYPES } from '../shared/constants';
import type { Enemy } from '../shared/types';
import type { EnemyFrame } from './behavior';
import { updateGhost } from './ghost';

const DELTA = 0.1;
const NEAR = 30;
const KNOCKBACK = 50;

function frameOf(offsetX: number, offsetY: number): EnemyFrame {
  return {
    deltaSeconds: DELTA,
    relation: { toPlayer: { x: offsetX, y: offsetY }, distance: Math.hypot(offsetX, offsetY) },
  };
}

function updatedGhost(overrides: Partial<Enemy>, frame: EnemyFrame): Enemy {
  const game = createTestGame();
  const ghost = addEnemy({
    game,
    kind: 'ghost',
    overrides: { x: 0, homeY: 0, ageSeconds: 0, ...overrides },
  });
  updateGhost({ game, enemy: ghost, frame });
  return ghost;
}

describe('유령', () => {
  it('가까운 주인공에게 떠서 다가오고 그쪽을 본다', () => {
    const ghost = updatedGhost({ facing: -1 }, frameOf(NEAR, 0));
    expect([ghost.x, ghost.facing]).toEqual([ENEMY_TYPES.ghost.speed * DELTA, 1]);
  });

  it('위아래로 흔들리며 위아래 다가가기는 덜 한다', () => {
    const ghost = updatedGhost({}, frameOf(0, NEAR));
    expect([ghost.homeY, ghost.y]).toEqual([
      ENEMY_TYPES.ghost.speed * DELTA * ENEMY_BEHAVIOR.ghostVerticalScale,
      ghost.homeY,
    ]);
  });

  it('멀면 다가가지 않는다', () => {
    expect(updatedGhost({}, frameOf(ENEMY_BEHAVIOR.ghostChaseRangePixels, 0)).x).toBe(0);
  });

  it('같은 자리면 다가가지 않는다', () => {
    expect(updatedGhost({}, frameOf(0, 0)).x).toBe(0);
  });

  it('맞으면 벽을 지나 밀려난다', () => {
    const ghost = updatedGhost(
      { knockbackSeconds: 1, knockbackSpeed: KNOCKBACK },
      frameOf(NEAR, 0),
    );
    expect([ghost.x, ghost.knockbackSeconds]).toEqual([KNOCKBACK * DELTA, 1 - DELTA]);
  });
});
