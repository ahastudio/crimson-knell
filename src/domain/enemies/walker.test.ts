import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { ENEMY_TYPES, GUARDIAN_SPEED_FACTOR, TILE_SIZE } from '../shared/constants';
import type { Enemy, RoomDefinition } from '../shared/types';
import { stepWalker } from './walker';

const LEDGE: RoomDefinition = {
  id: 'L',
  name: '낭떠러지',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['#.....P.', '#....###'],
};
const SPEED = 10;
const DELTA = 0.1;
const EDGE_COLUMN = 5;
const MIDDLE_COLUMN = 6;
const RIGHT_END_COLUMN = 7;

interface Step {
  start: number;
  enemy: Enemy;
}

function stepFrom(column: number, overrides: Partial<Enemy>): Step {
  const game = createTestGame([LEDGE]);
  const enemy = addEnemy({
    game,
    kind: 'ghoul',
    overrides: {
      x: column * TILE_SIZE,
      y: TILE_SIZE - ENEMY_TYPES.ghoul.height,
      ...overrides,
    },
  });
  const start = enemy.x;
  stepWalker({ room: game.room, enemy, step: { speed: SPEED, deltaSeconds: DELTA } });
  return { start, enemy };
}

function moved(step: Step): number {
  return step.enemy.x - step.start;
}

describe('걷기', () => {
  it('앞이 막히지 않으면 왼쪽을 보면 왼쪽으로 걷는다', () => {
    expect(moved(stepFrom(MIDDLE_COLUMN, { facing: -1 }))).toBe(-SPEED * DELTA);
  });

  it('오른쪽을 보면 오른쪽으로 걷는다', () => {
    expect(moved(stepFrom(EDGE_COLUMN, { facing: 1 }))).toBe(SPEED * DELTA);
  });

  it('중간 보스는 같은 속도 값으로도 더 빠르게 걷는다', () => {
    expect(moved(stepFrom(MIDDLE_COLUMN, { facing: -1, isGuardian: true }))).toBeCloseTo(
      -SPEED * DELTA * GUARDIAN_SPEED_FACTOR,
    );
  });

  it('왼쪽 낭떠러지 앞에서는 오른쪽으로 돌아선다', () => {
    expect(stepFrom(EDGE_COLUMN, { facing: -1 }).enemy.facing).toBe(1);
  });

  it('오른쪽 끝에서는 왼쪽으로 돌아선다', () => {
    expect(stepFrom(RIGHT_END_COLUMN, { facing: 1 }).enemy.facing).toBe(-1);
  });
});

describe('밀려나기', () => {
  it('길이 있으면 밀린 쪽으로 미끄러지고 밀리는 시간이 준다', () => {
    const right = stepFrom(MIDDLE_COLUMN, { knockbackSeconds: 1, knockbackSpeed: SPEED });
    const left = stepFrom(MIDDLE_COLUMN, { knockbackSeconds: 1, knockbackSpeed: -SPEED });
    expect([moved(right), moved(left), right.enemy.knockbackSeconds]).toEqual([
      SPEED * DELTA,
      -SPEED * DELTA,
      1 - DELTA,
    ]);
  });

  it('밀린 쪽이 낭떠러지면 그 자리에 멈춘다', () => {
    const left = stepFrom(EDGE_COLUMN, { knockbackSeconds: 1, knockbackSpeed: -SPEED });
    const right = stepFrom(RIGHT_END_COLUMN, {
      knockbackSeconds: 1,
      knockbackSpeed: SPEED * SPEED,
    });
    expect([moved(left), moved(right)]).toEqual([0, 0]);
  });
});
