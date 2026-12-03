import { ENEMY_BEHAVIOR, GUARDIAN_SPEED_FACTOR } from '../shared/constants';
import type { Enemy, Room } from '../shared/types';
import { isFloorAt, isSolidAt } from '../world/cells';

function canStepTo({ room, enemy, edgeX }: { room: Room; enemy: Enemy; edgeX: number }): boolean {
  const hasWall = isSolidAt(room, { x: edgeX, y: enemy.y + enemy.height / 2 });
  const hasFloor = isFloorAt(room, {
    x: edgeX,
    y: enemy.y + enemy.height + ENEMY_BEHAVIOR.edgeProbePixels,
  });
  return !hasWall && hasFloor;
}

function slideBack({
  room,
  enemy,
  deltaSeconds,
}: {
  room: Room;
  enemy: Enemy;
  deltaSeconds: number;
}): void {
  enemy.knockbackSeconds -= deltaSeconds;
  const nextX = enemy.x + enemy.knockbackSpeed * deltaSeconds;
  const edgeX = enemy.knockbackSpeed > 0 ? nextX + enemy.width : nextX;
  enemy.x = canStepTo({ room, enemy, edgeX }) ? nextX : enemy.x;
}

function walk({ room, enemy, distance }: { room: Room; enemy: Enemy; distance: number }): void {
  const edgeX = enemy.facing > 0 ? enemy.x + enemy.width + 1 : enemy.x - 1;
  if (!canStepTo({ room, enemy, edgeX })) {
    enemy.facing = enemy.facing > 0 ? -1 : 1;
    return;
  }
  enemy.x += enemy.facing * distance;
}

interface WalkStep {
  speed: number;
  deltaSeconds: number;
}

export function stepWalker({
  room,
  enemy,
  step,
}: {
  room: Room;
  enemy: Enemy;
  step: WalkStep;
}): void {
  if (enemy.knockbackSeconds > 0) {
    slideBack({ room, enemy, deltaSeconds: step.deltaSeconds });
    return;
  }
  const factor = enemy.isGuardian ? GUARDIAN_SPEED_FACTOR : 1;
  walk({ room, enemy, distance: step.speed * factor * step.deltaSeconds });
}
