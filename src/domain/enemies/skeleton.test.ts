import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { ENEMY_BEHAVIOR } from '../shared/constants';
import type { Enemy } from '../shared/types';
import type { EnemyFrame } from './behavior';
import { updateSkeleton } from './skeleton';

const NEAR = 20;
const DELTA = 0.01;

function frameOf(offsetX: number): EnemyFrame {
  return {
    deltaSeconds: DELTA,
    relation: { toPlayer: { x: offsetX, y: 0 }, distance: Math.abs(offsetX) },
  };
}

function updatedSkeleton(overrides: Partial<Enemy>, offsetX: number): Enemy {
  const game = createTestGame();
  const skeleton = addEnemy({ game, kind: 'skeleton', overrides });
  updateSkeleton({ game, enemy: skeleton, frame: frameOf(offsetX) });
  return skeleton;
}

describe('해골', () => {
  it('주인공이 가까이 오면 땅에서 일어나기 시작한다', () => {
    expect(updatedSkeleton({}, NEAR).state).toBe('rise');
  });

  it('주인공이 멀면 그대로 숨어 있다', () => {
    expect(updatedSkeleton({}, ENEMY_BEHAVIOR.skeletonWakeRangeXPixels).state).toBe('hidden');
  });

  it('일어나는 시간이 지나기 전에는 계속 일어난다', () => {
    expect(
      updatedSkeleton({ state: 'rise', stateSeconds: ENEMY_BEHAVIOR.skeletonRiseSeconds / 2 }, NEAR)
        .state,
    ).toBe('rise');
  });

  it('다 일어나면 주인공 쪽을 보고 걷는다', () => {
    const skeleton = updatedSkeleton(
      { state: 'rise', stateSeconds: ENEMY_BEHAVIOR.skeletonRiseSeconds * 2 },
      NEAR,
    );
    expect([skeleton.state, skeleton.facing]).toEqual(['walk', 1]);
  });

  it('걷는 동안 걸음을 옮긴다', () => {
    expect(
      updatedSkeleton({ state: 'walk', knockbackSeconds: 1, knockbackSpeed: NEAR }, NEAR)
        .knockbackSeconds,
    ).toBe(1 - DELTA);
  });
});
