import type { Enemy, Facing, Game, Point } from '../shared/types';

export interface Relation {
  toPlayer: Point;
  distance: number;
}

export function relationToPlayer(game: Game, enemy: Enemy): Relation {
  const player = game.player;
  const x = player.x + player.width / 2 - (enemy.x + enemy.width / 2);
  const y = player.y + player.height / 2 - (enemy.y + enemy.height / 2);
  return { toPlayer: { x, y }, distance: Math.hypot(x, y) };
}

export function facingToward(offset: number, fallback: Facing): Facing {
  if (offset === 0) {
    return fallback;
  }
  return offset > 0 ? 1 : -1;
}

export function isWithin(offset: Point, range: Point): boolean {
  return Math.abs(offset.x) < range.x && Math.abs(offset.y) < range.y;
}
