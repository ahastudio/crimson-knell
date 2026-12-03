import { describe, expect, it } from 'vitest';
import { createInput, pressKey } from '../input/input';
import { PLAYER } from '../shared/constants';
import type { Player } from '../shared/types';
import { createPlayer } from './player';
import { updateRunning } from './running';

const DELTA = 0.01;
const SLOW_SPEED = 5;

function runWith(player: Player, codes: readonly string[]): Player {
  const input = createInput();
  for (const code of codes) {
    pressKey(input, code);
  }
  updateRunning({ player, input, deltaSeconds: DELTA });
  return player;
}

describe('달리기 방향', () => {
  it('같은 쪽으로 달리던 중이면 가속만 더한다', () => {
    const player = runWith({ ...createPlayer(), velocityX: SLOW_SPEED }, ['ArrowRight']);
    expect(player.velocityX).toBe(SLOW_SPEED + PLAYER.acceleration * DELTA);
  });

  it('멈춘 상태에서는 돌아설 때처럼 마찰만큼 더 빨리 출발하고 그쪽을 본다', () => {
    const player = runWith({ ...createPlayer(), facing: -1 }, ['ArrowRight']);
    expect([player.velocityX, player.facing]).toEqual([
      (PLAYER.acceleration + PLAYER.friction) * DELTA,
      1,
    ]);
  });

  it('반대로 달리던 중이면 마찰만큼 더 빨리 돈다', () => {
    const player = runWith({ ...createPlayer(), velocityX: SLOW_SPEED }, ['ArrowLeft']);
    expect([player.velocityX, player.facing]).toEqual([
      SLOW_SPEED - (PLAYER.acceleration + PLAYER.friction) * DELTA,
      -1,
    ]);
  });

  it('공격 중에는 보는 방향을 바꾸지 않는다', () => {
    const attack = {
      elapsedSeconds: 0,
      direction: 'side' as const,
      hitEnemies: new Set<never>(),
      hasHitWall: false,
      hasBounced: false,
    };
    expect(runWith({ ...createPlayer(), attack }, ['ArrowLeft']).facing).toBe(1);
  });
});

describe('멈추기와 속도 제한', () => {
  it('키를 떼면 마찰로 느려지고 마찰보다 느리면 멈춘다', () => {
    const fast = runWith({ ...createPlayer(), velocityX: PLAYER.runSpeed }, []);
    const slow = runWith({ ...createPlayer(), velocityX: -SLOW_SPEED }, []);
    expect([fast.velocityX, slow.velocityX]).toEqual([
      PLAYER.runSpeed - PLAYER.friction * DELTA,
      0,
    ]);
  });

  it('다친 동안에는 조작도 마찰도 받지 않는다', () => {
    const player = runWith({ ...createPlayer(), hurtSeconds: 1, velocityX: -PLAYER.hurtSpeedX }, [
      'ArrowRight',
    ]);
    expect(player.velocityX).toBe(-PLAYER.hurtSpeedX);
  });

  it('달리는 속도는 최고 속도를 넘지 않는다', () => {
    expect(
      runWith({ ...createPlayer(), velocityX: PLAYER.runSpeed }, ['ArrowRight']).velocityX,
    ).toBe(PLAYER.runSpeed);
  });
});
