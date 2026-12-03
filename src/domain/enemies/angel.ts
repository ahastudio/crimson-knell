import { ENEMY_BEHAVIOR, TILE_SIZE } from '../shared/constants';
import type { Enemy, EnemyState, Room } from '../shared/types';
import { update } from '../shared/update';
import { arenaBounds } from './arena';
import { type Behavior, changeState } from './behavior';
import { facingToward } from './relation';

const HOVER_OFFSET = ENEMY_BEHAVIOR.angelHoverTopPixels + ENEMY_BEHAVIOR.angelHoverDropPixels;

function hoverY(room: Room): number {
  return HOVER_OFFSET + arenaBounds(room).topY - TILE_SIZE;
}

function hoverTargetX({
  room,
  enemy,
  playerX,
}: {
  room: Room;
  enemy: Enemy;
  playerX: number;
}): number {
  const side = playerX < (room.columns * TILE_SIZE) / 2 ? 1 : -1;
  return playerX + side * ENEMY_BEHAVIOR.angelHoverOffsetXPixels - enemy.width / 2;
}

const hover: Behavior = ({ game, enemy, frame }) => {
  const playerX = game.player.x + game.player.width / 2;
  const limit = ENEMY_BEHAVIOR.angelHoverSpeed * frame.deltaSeconds;
  enemy.x += Math.max(
    -limit,
    Math.min(limit, hoverTargetX({ room: game.room, enemy, playerX }) - enemy.x),
  );
  enemy.y =
    hoverY(game.room) +
    Math.sin(enemy.ageSeconds * ENEMY_BEHAVIOR.angelBobRate) * ENEMY_BEHAVIOR.angelBobPixels;
  enemy.facing = facingToward(frame.relation.toPlayer.x, 1);
};

const hoverThenWind: Behavior = ({ game, enemy, frame }) => {
  hover({ game, enemy, frame });
  if (enemy.stateSeconds > ENEMY_BEHAVIOR.angelHoverSeconds) {
    changeState(enemy, 'wind');
  }
};

const windUp: Behavior = ({ enemy, frame }) => {
  enemy.y -= ENEMY_BEHAVIOR.angelWindRiseSpeed * frame.deltaSeconds;
  if (enemy.stateSeconds > ENEMY_BEHAVIOR.angelWindSeconds) {
    changeState(enemy, 'swoop');
    aimSwoop({ enemy, toPlayer: frame.relation.toPlayer, distance: frame.relation.distance });
  }
};

function aimSwoop({
  enemy,
  toPlayer,
  distance,
}: {
  enemy: Enemy;
  toPlayer: { x: number; y: number };
  distance: number;
}): void {
  const scale = ENEMY_BEHAVIOR.angelSwoopSpeed / (distance || 1);
  update(enemy, {
    velocityX: toPlayer.x * scale,
    velocityY: toPlayer.y * scale,
  });
}

function keepInArena(room: Room, enemy: Enemy): void {
  const { floorY } = arenaBounds(room);
  update(enemy, {
    velocityY: enemy.y + enemy.height > floorY ? 0 : enemy.velocityY,
    y: Math.min(enemy.y, floorY - enemy.height),
    x: Math.max(TILE_SIZE, Math.min((room.columns - 1) * TILE_SIZE - enemy.width, enemy.x)),
  });
}

const swoop: Behavior = ({ game, enemy, frame }) => {
  enemy.x += enemy.velocityX * frame.deltaSeconds;
  enemy.y += enemy.velocityY * frame.deltaSeconds;
  keepInArena(game.room, enemy);
  if (enemy.stateSeconds > ENEMY_BEHAVIOR.angelSwoopSeconds) {
    changeState(enemy, 'back');
  }
};

const flyBack: Behavior = ({ game, enemy, frame }) => {
  enemy.y +=
    (hoverY(game.room) - enemy.y) * Math.min(1, frame.deltaSeconds * ENEMY_BEHAVIOR.angelBackRate);
  if (enemy.stateSeconds > ENEMY_BEHAVIOR.angelBackSeconds) {
    changeState(enemy, 'hover');
  }
};

const ANGEL_STEPS: Partial<Record<EnemyState, Behavior>> = { wind: windUp, swoop, back: flyBack };

export const updateAngel: Behavior = ({ game, enemy, frame }) => {
  const step = ANGEL_STEPS[enemy.state] ?? hoverThenWind;
  step({ game, enemy, frame });
};
