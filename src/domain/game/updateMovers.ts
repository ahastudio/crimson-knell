import { overlaps } from '../shared/boxes';
import { MOVERS } from '../shared/constants';
import type { Game, Mover, Player } from '../shared/types';
import { hurtPlayer } from './hurtPlayer';

function isRiding(player: Player, platform: Mover): boolean {
  const gap = Math.abs(player.y + player.height - platform.y);
  const isOver = player.x < platform.x + platform.width && player.x + player.width > platform.x;
  return (
    player.isOnGround && platform.kind !== 'flame' && gap <= MOVERS.ridingTolerancePixels && isOver
  );
}

function positionOf(mover: Mover): number {
  return mover[mover.axis];
}

function flip(direction: Mover['direction']): Mover['direction'] {
  return direction === 1 ? -1 : 1;
}

function nextPosition(mover: Mover, deltaSeconds: number): number {
  const next = positionOf(mover) + mover.direction * mover.speed * deltaSeconds;
  const clamped = Math.min(mover.origin + mover.range, Math.max(mover.origin, next));
  mover.direction = clamped === next ? mover.direction : flip(mover.direction);
  return clamped;
}

function moveMover({
  game,
  mover,
  deltaSeconds,
}: {
  game: Game;
  mover: Mover;
  deltaSeconds: number;
}): void {
  const wasRiding = isRiding(game.player, mover);
  const before = positionOf(mover);
  mover[mover.axis] = nextPosition(mover, deltaSeconds);
  game.player[mover.axis] += wasRiding ? positionOf(mover) - before : 0;
}

function touchFlames(game: Game): void {
  const burned = game.movers.some(
    (mover) => mover.kind === 'flame' && overlaps(game.player, mover),
  );
  if (burned) {
    hurtPlayer({ game, fromX: game.player.x + game.player.width / 2 });
  }
}

/**
 * 움직이는 발판과 불덩이 함정을 한 걸음 움직인다. 발판 위에 선 주인공은 함께 움직이고, 불덩이에 닿으면 다친다.
 */
export function updateMovers(game: Game, deltaSeconds: number): void {
  for (const mover of game.movers) {
    moveMover({ game, mover, deltaSeconds });
  }
  touchFlames(game);
}
