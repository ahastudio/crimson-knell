import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { EFFECTS, GUARDIAN_TOUCH_DAMAGE, PLAYER, SHOT, TILE_SIZE } from '../shared/constants';
import type { Enemy, Game, Shot } from '../shared/types';
import { updateEffects, updateEnemies, updateShots } from './actors';

const DELTA = 0.1;

function shotAt(game: Game, overrides: Partial<Shot>): Shot {
  const shot = {
    x: TILE_SIZE * 2,
    y: TILE_SIZE,
    velocityX: 0,
    velocityY: 0,
    ageSeconds: 0,
    isDead: false,
    ...overrides,
  };
  game.shots.push(shot);
  return shot;
}

function sliding(game: Game, overrides: Partial<Enemy>): Enemy {
  return addEnemy({ game, kind: 'ghoul', overrides: { knockbackSeconds: 1, ...overrides } });
}

describe('updateEnemies', () => {
  it('닿은 적은 움직이고 주인공을 다치게 한다', () => {
    const game = createTestGame();
    const touching = sliding(game, { x: game.player.x, y: game.player.y });
    updateEnemies(game, DELTA);
    expect([touching.knockbackSeconds, game.player.hp]).toEqual([1 - DELTA, PLAYER.maxHp - 1]);
  });

  it('중간 보스에 닿으면 체력을 둘 잃는다', () => {
    const game = createTestGame();
    sliding(game, { x: game.player.x, y: game.player.y, isGuardian: true });
    updateEnemies(game, DELTA);
    expect(game.player.hp).toBe(PLAYER.maxHp - GUARDIAN_TOUCH_DAMAGE);
  });

  it('떨어진 적은 움직이기만 하고 쓰러진 적은 움직이지 않는다', () => {
    const game = createTestGame();
    const away = sliding(game, { x: game.player.x + TILE_SIZE * 2, y: game.player.y });
    const dead = sliding(game, { isDead: true });
    updateEnemies(game, DELTA);
    expect([away.knockbackSeconds, dead.knockbackSeconds, game.player.hp]).toEqual([
      1 - DELTA,
      1,
      PLAYER.maxHp,
    ]);
  });
});

describe('updateShots', () => {
  it('날아가고, 주인공에 맞으면 사라지며 주인공이 다친다', () => {
    const game = createTestGame();
    const flying = shotAt(game, { velocityX: SHOT.speed });
    shotAt(game, {
      x: game.player.x + game.player.width / 2,
      y: game.player.y + game.player.height / 2,
    });
    updateShots(game, DELTA);
    expect([flying.x, game.shots.length, game.player.hp]).toEqual([
      TILE_SIZE * 2 + SHOT.speed * DELTA,
      1,
      PLAYER.maxHp - 1,
    ]);
  });

  it('벽에 닿거나 오래되면 사라진다', () => {
    const game = createTestGame();
    shotAt(game, { x: 1, y: 1 });
    shotAt(game, { ageSeconds: SHOT.lifetimeSeconds });
    updateShots(game, DELTA);
    expect(game.shots).toEqual([]);
  });
});

describe('updateEffects', () => {
  it('효과와 파편은 나이가 차면 사라지고 파편은 떨어진다', () => {
    const game = createTestGame();
    game.effects.push(
      { kind: 'spark', sheet: '', firstFrame: 0, ageSeconds: 0, x: 0, y: 0 },
      {
        kind: 'ring',
        sheet: '',
        firstFrame: 0,
        ageSeconds: EFFECTS.effectLifetimeSeconds,
        x: 0,
        y: 0,
      },
    );
    game.debris.push(
      { x: 0, y: 0, velocityX: 1, velocityY: 0, ageSeconds: 0 },
      { x: 0, y: 0, velocityX: 0, velocityY: 0, ageSeconds: EFFECTS.debrisLifetimeSeconds },
    );
    updateEffects(game, DELTA);
    expect([game.effects.length, game.debris.length, game.debris[0]?.velocityY]).toEqual([
      1,
      1,
      EFFECTS.debrisGravity * DELTA,
    ]);
  });
});
