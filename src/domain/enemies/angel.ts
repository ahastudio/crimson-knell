import { ENEMY_BEHAVIOR, TILE_SIZE } from '../shared/constants';
import type { Enemy, EnemyState, Room } from '../shared/types';
import { type Behavior, changeState } from './behavior';
import { facingToward } from './relation';

const HOVER_Y = ENEMY_BEHAVIOR.angelHoverTopPixels + ENEMY_BEHAVIOR.angelHoverDropPixels;
const FLOOR_ROWS = 3;

function hoverTargetX(room: Room, enemy: Enemy, playerX: number): number {
  const side = playerX < (room.columns * TILE_SIZE) / 2 ? 1 : -1;
  return playerX + side * ENEMY_BEHAVIOR.angelHoverOffsetXPixels - enemy.width / 2;
}

const hover: Behavior = (game, enemy, frame) => {
  const playerX = game.player.x + game.player.width / 2;
  const limit = ENEMY_BEHAVIOR.angelHoverSpeed * frame.deltaSeconds;
  enemy.x += Math.max(-limit, Math.min(limit, hoverTargetX(game.room, enemy, playerX) - enemy.x));
  enemy.y =
    HOVER_Y +
    Math.sin(enemy.ageSeconds * ENEMY_BEHAVIOR.angelBobRate) * ENEMY_BEHAVIOR.angelBobPixels;
  enemy.facing = facingToward(frame.relation.toPlayer.x, 1);
};

const hoverThenWind: Behavior = (game, enemy, frame) => {
  hover(game, enemy, frame);
  if (enemy.stateSeconds > ENEMY_BEHAVIOR.angelHoverSeconds) {
    changeState(enemy, 'wind');
  }
};

const windUp: Behavior = (_game, enemy, frame) => {
  enemy.y -= ENEMY_BEHAVIOR.angelWindRiseSpeed * frame.deltaSeconds;
  if (enemy.stateSeconds > ENEMY_BEHAVIOR.angelWindSeconds) {
    changeState(enemy, 'swoop');
    aimSwoop(enemy, frame.relation.toPlayer, frame.relation.distance);
  }
};

function aimSwoop(enemy: Enemy, toPlayer: { x: number; y: number }, distance: number): void {
  const scale = ENEMY_BEHAVIOR.angelSwoopSpeed / (distance || 1);
  enemy.velocityX = toPlayer.x * scale;
  enemy.velocityY = toPlayer.y * scale;
}

function keepInArena(room: Room, enemy: Enemy): void {
  const floorY = (room.rows - FLOOR_ROWS) * TILE_SIZE;
  enemy.velocityY = enemy.y + enemy.height > floorY ? 0 : enemy.velocityY;
  enemy.y = Math.min(enemy.y, floorY - enemy.height);
  enemy.x = Math.max(TILE_SIZE, Math.min((room.columns - 1) * TILE_SIZE - enemy.width, enemy.x));
}

const swoop: Behavior = (game, enemy, frame) => {
  enemy.x += enemy.velocityX * frame.deltaSeconds;
  enemy.y += enemy.velocityY * frame.deltaSeconds;
  keepInArena(game.room, enemy);
  if (enemy.stateSeconds > ENEMY_BEHAVIOR.angelSwoopSeconds) {
    changeState(enemy, 'back');
  }
};

const flyBack: Behavior = (_game, enemy, frame) => {
  enemy.y += (HOVER_Y - enemy.y) * Math.min(1, frame.deltaSeconds * ENEMY_BEHAVIOR.angelBackRate);
  if (enemy.stateSeconds > ENEMY_BEHAVIOR.angelBackSeconds) {
    changeState(enemy, 'hover');
  }
};

const ANGEL_STEPS: Partial<Record<EnemyState, Behavior>> = { wind: windUp, swoop, back: flyBack };

export const updateAngel: Behavior = (game, enemy, frame) => {
  const step = ANGEL_STEPS[enemy.state] ?? hoverThenWind;
  step(game, enemy, frame);
};
