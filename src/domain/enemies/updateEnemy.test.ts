import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { ENEMY_BEHAVIOR } from '../shared/constants';
import { isTouchable, touchesPlayer, updateEnemy } from './updateEnemy';

const DELTA = 0.05;
const FLASH = 0.12;

describe('updateEnemy', () => {
  it('나이, 상태 시간을 늘리고 번쩍임을 줄인 뒤 종류의 행동을 한다', () => {
    const game = createTestGame();
    const enemy = addEnemy({
      game,
      kind: 'cat',
      overrides: {
        flashSeconds: FLASH,
        ageSeconds: 0,
        stateSeconds: 0,
        knockbackSeconds: 1,
      },
    });
    updateEnemy({ game, enemy, deltaSeconds: DELTA });
    expect([
      enemy.ageSeconds,
      enemy.stateSeconds,
      enemy.flashSeconds,
      enemy.knockbackSeconds,
    ]).toEqual([DELTA, DELTA, FLASH - DELTA, 1 - DELTA]);
  });
});

describe('접촉', () => {
  it('땅속이거나 막 일어나는 해골에는 닿지 않는다', () => {
    const game = createTestGame();
    const hidden = addEnemy({ game, kind: 'skeleton' });
    const rising = addEnemy({
      game,
      kind: 'skeleton',
      overrides: { state: 'rise', stateSeconds: 0 },
    });
    const risen = addEnemy({
      game,
      kind: 'skeleton',
      overrides: {
        state: 'rise',
        stateSeconds: ENEMY_BEHAVIOR.skeletonTouchAfterSeconds,
      },
    });
    expect([isTouchable(hidden), isTouchable(rising), isTouchable(risen)]).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('주인공과 겹치면 닿은 것이고 떨어져 있으면 아니다', () => {
    const game = createTestGame();
    const touching = addEnemy({
      game,
      kind: 'ghoul',
      overrides: { x: game.player.x, y: game.player.y },
    });
    const away = addEnemy({
      game,
      kind: 'ghoul',
      overrides: {
        x: game.player.x + game.player.width * 2,
        y: game.player.y,
      },
    });
    expect([touchesPlayer(game, touching), touchesPlayer(game, away)]).toEqual([true, false]);
  });
});
