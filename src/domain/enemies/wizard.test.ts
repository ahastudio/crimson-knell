import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { SHOT } from '../shared/constants';
import type { Enemy, Game } from '../shared/types';
import type { EnemyFrame } from './behavior';
import { updateWizard } from './wizard';

const NEAR = 60;
const AFTER_FIRE_SCALE = 1.5;
const READY_SECONDS = SHOT.castIntervalSeconds * 2;

function frameOf(offsetX: number): EnemyFrame {
  return {
    deltaSeconds: 0,
    relation: { toPlayer: { x: offsetX, y: 0 }, distance: Math.abs(offsetX) },
  };
}

function updatedWizard({
  game,
  overrides,
  offsetX = NEAR,
}: {
  game: Game;
  overrides: Partial<Enemy>;
  offsetX?: number;
}): Enemy {
  const wizard = addEnemy({ game, kind: 'wizard', overrides });
  updateWizard({ game, enemy: wizard, frame: frameOf(offsetX) });
  return wizard;
}

describe('마법사가 불을 모으기', () => {
  it('간격이 지나고 주인공이 범위 안이면 주인공 쪽을 보며 불을 모으기 시작한다', () => {
    const wizard = updatedWizard({
      game: createTestGame(),
      overrides: { stateSeconds: READY_SECONDS },
    });
    expect([wizard.state, wizard.facing]).toEqual(['cast', 1]);
  });

  it('주인공이 범위 밖이면 모으지 않는다', () => {
    expect(
      updatedWizard({
        game: createTestGame(),
        overrides: { stateSeconds: READY_SECONDS },
        offsetX: SHOT.castRangeXPixels,
      }).state,
    ).toBe('idle');
  });
});

describe('마법사가 불덩이를 던지기', () => {
  it('모으는 중 한 번만 주인공을 향해 정한 속도로 던진다', () => {
    const game = createTestGame();
    const wizard = updatedWizard({
      game,
      overrides: {
        state: 'cast',
        stateSeconds: SHOT.castFireSeconds * AFTER_FIRE_SCALE,
        x: game.player.x - NEAR,
        y: game.player.y,
      },
    });
    updateWizard({ game, enemy: wizard, frame: frameOf(NEAR) });
    expect([
      game.shots.length,
      Math.hypot(game.shots[0]?.velocityX ?? 0, game.shots[0]?.velocityY ?? 0),
    ]).toEqual([1, SHOT.speed]);
  });

  it('던질 때가 되기 전에는 던지지 않는다', () => {
    const game = createTestGame();
    const wizard = updatedWizard({ game, overrides: { state: 'cast', stateSeconds: 0 } });
    expect([game.shots.length, wizard.state]).toEqual([0, 'cast']);
  });

  it('다 던지면 쉬기로 돌아간다', () => {
    expect(
      updatedWizard({
        game: createTestGame(),
        overrides: {
          state: 'cast',
          stateSeconds: SHOT.castDurationSeconds * 2,
          hasFired: true,
        },
      }).state,
    ).toBe('idle');
  });

  it('주인공과 같은 자리에서 던져도 속도가 0이다', () => {
    const game = createTestGame();
    const width = addEnemy({ game: createTestGame(), kind: 'wizard' }).width;
    const handAtPlayer = {
      x: game.player.x + game.player.width / 2 - SHOT.handOffsetXPixels - width / 2,
      y: game.player.y + game.player.height / 2 - SHOT.handOffsetYPixels,
    };
    updatedWizard({
      game,
      overrides: {
        state: 'cast',
        stateSeconds: SHOT.castFireSeconds * AFTER_FIRE_SCALE,
        facing: 1,
        ...handAtPlayer,
      },
      offsetX: 0,
    });
    expect([game.shots[0]?.velocityX, game.shots[0]?.velocityY]).toEqual([0, 0]);
  });
});
