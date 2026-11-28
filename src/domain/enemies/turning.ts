import { ENEMY_BEHAVIOR } from '../shared/constants';
import type { Enemy } from '../shared/types';
import { facingToward } from './relation';

interface Turn {
  offsetX: number;
  everySeconds: number;
}

export function turnTowardEvery(enemy: Enemy, turn: Turn): void {
  if (enemy.stateSeconds <= turn.everySeconds) {
    return;
  }
  enemy.stateSeconds = 0;
  if (Math.abs(turn.offsetX) > ENEMY_BEHAVIOR.turnDeadZonePixels) {
    enemy.facing = facingToward(turn.offsetX, enemy.facing);
  }
}

export function faceToward(enemy: Enemy, offsetX: number): void {
  if (Math.abs(offsetX) > ENEMY_BEHAVIOR.facingDeadZonePixels) {
    enemy.facing = facingToward(offsetX, enemy.facing);
  }
}
