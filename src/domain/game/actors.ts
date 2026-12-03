import { touchesPlayer, updateEnemy } from '../enemies/updateEnemy';
import { boxAround, overlaps } from '../shared/boxes';
import { EFFECTS, GUARDIAN_TOUCH_DAMAGE, SHOT } from '../shared/constants';
import type { Enemy, Game, Shot } from '../shared/types';
import { update } from '../shared/update';
import { isSolidAt } from '../world/cells';
import { hurtPlayer } from './hurtPlayer';

export function updateEnemies(game: Game, deltaSeconds: number): void {
  for (const enemy of game.enemies.filter((candidate) => !candidate.isDead)) {
    updateEnemy({ game, enemy, deltaSeconds });
    hurtWhenTouching(game, enemy);
  }
}

function hurtWhenTouching(game: Game, enemy: Enemy): void {
  if (touchesPlayer(game, enemy)) {
    hurtPlayer({
      game,
      fromX: enemy.x + enemy.width / 2,
      damage: enemy.isGuardian ? GUARDIAN_TOUCH_DAMAGE : 1,
    });
  }
}

function moveShot({
  game,
  shot,
  deltaSeconds,
}: {
  game: Game;
  shot: Shot;
  deltaSeconds: number;
}): void {
  shot.ageSeconds += deltaSeconds;
  shot.x += shot.velocityX * deltaSeconds;
  shot.y += shot.velocityY * deltaSeconds;
  shot.isDead = isSolidAt(game.room, shot) || shot.ageSeconds > SHOT.lifetimeSeconds;
  hitPlayerWithShot(game, shot);
}

function hitPlayerWithShot(game: Game, shot: Shot): void {
  if (!shot.isDead && overlaps(game.player, boxAround(shot, SHOT.hitHalfSizePixels))) {
    shot.isDead = true;
    hurtPlayer({ game, fromX: shot.x });
  }
}

export function updateShots(game: Game, deltaSeconds: number): void {
  for (const shot of game.shots) {
    moveShot({ game, shot, deltaSeconds });
  }
  game.shots = game.shots.filter((shot) => !shot.isDead);
}

export function updateEffects(game: Game, deltaSeconds: number): void {
  for (const effect of game.effects) {
    effect.ageSeconds += deltaSeconds;
  }
  game.effects = game.effects.filter((effect) => effect.ageSeconds < EFFECTS.effectLifetimeSeconds);
  updateDebris(game, deltaSeconds);
}

function updateDebris(game: Game, deltaSeconds: number): void {
  for (const piece of game.debris) {
    piece.ageSeconds += deltaSeconds;
    piece.velocityY += EFFECTS.debrisGravity * deltaSeconds;
    update(piece, {
      x: piece.x + piece.velocityX * deltaSeconds,
      y: piece.y + piece.velocityY * deltaSeconds,
    });
  }
  game.debris = game.debris.filter((piece) => piece.ageSeconds < EFFECTS.debrisLifetimeSeconds);
}
