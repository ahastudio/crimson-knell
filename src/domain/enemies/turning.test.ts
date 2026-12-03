import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { ENEMY_BEHAVIOR } from '../shared/constants';
import type { Enemy } from '../shared/types';
import { changeState } from './behavior';
import { faceToward, turnTowardEvery } from './turning';

const SECONDS = 1;
const FAR = 50;

function turned(overrides: Partial<Enemy>, offsetX: number): Enemy {
  const enemy = addEnemy({
    game: createTestGame(),
    kind: 'ghoul',
    overrides: { facing: -1, ...overrides },
  });
  turnTowardEvery(enemy, { offsetX, everySeconds: SECONDS });
  return enemy;
}

describe('정해진 간격으로 돌기', () => {
  it('정한 시간이 지나기 전에는 돌지 않는다', () => {
    expect(turned({ stateSeconds: SECONDS / 2 }, FAR).facing).toBe(-1);
  });

  it('정한 시간이 지나면 주인공 쪽으로 돌고 시간을 처음부터 다시 센다', () => {
    const enemy = turned({ stateSeconds: SECONDS * 2 }, FAR);
    expect([enemy.facing, enemy.stateSeconds]).toEqual([1, 0]);
  });

  it('가까우면 돌지 않는다', () => {
    expect(turned({ stateSeconds: SECONDS * 2 }, ENEMY_BEHAVIOR.turnDeadZonePixels).facing).toBe(
      -1,
    );
  });
});

describe('바로 바라보기', () => {
  it('아주 가까우면 그대로 두고 멀면 그쪽을 본다', () => {
    const near = addEnemy({ game: createTestGame(), kind: 'wizard', overrides: { facing: -1 } });
    const far = addEnemy({ game: createTestGame(), kind: 'wizard', overrides: { facing: -1 } });
    faceToward(near, ENEMY_BEHAVIOR.facingDeadZonePixels);
    faceToward(far, FAR);
    expect([near.facing, far.facing]).toEqual([-1, 1]);
  });

  it('상태를 바꾸면 상태 시간이 처음부터다', () => {
    const enemy = addEnemy({
      game: createTestGame(),
      kind: 'wizard',
      overrides: { stateSeconds: SECONDS },
    });
    changeState(enemy, 'cast');
    expect([enemy.state, enemy.stateSeconds]).toEqual(['cast', 0]);
  });
});
