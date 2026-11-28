import { ENEMY_BEHAVIOR, ENEMY_TYPES } from '../shared/constants';
import type { Enemy } from '../shared/types';
import type { Behavior, EnemyFrame } from './behavior';
import { faceToward } from './turning';

function chase(enemy: Enemy, frame: EnemyFrame): void {
  const { toPlayer, distance } = frame.relation;
  const step = (ENEMY_TYPES.ghost.speed * frame.deltaSeconds) / distance;
  enemy.x += toPlayer.x * step;
  enemy.homeY += toPlayer.y * step * ENEMY_BEHAVIOR.ghostVerticalScale;
}

function slideBack(enemy: Enemy, deltaSeconds: number): void {
  enemy.knockbackSeconds -= deltaSeconds;
  enemy.x += enemy.knockbackSpeed * deltaSeconds;
}

function isInChaseRange(distance: number): boolean {
  return distance > 0 && distance < ENEMY_BEHAVIOR.ghostChaseRangePixels;
}

function drift(enemy: Enemy, frame: EnemyFrame): void {
  if (enemy.knockbackSeconds > 0) {
    slideBack(enemy, frame.deltaSeconds);
    return;
  }
  if (isInChaseRange(frame.relation.distance)) {
    chase(enemy, frame);
  }
}

export const updateGhost: Behavior = (_game, enemy, frame) => {
  drift(enemy, frame);
  enemy.y =
    enemy.homeY +
    Math.sin(enemy.ageSeconds * ENEMY_BEHAVIOR.ghostBobRate) * ENEMY_BEHAVIOR.ghostBobPixels;
  faceToward(enemy, frame.relation.toPlayer.x);
};
