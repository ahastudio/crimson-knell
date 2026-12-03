import { centerOf } from '../shared/boxes';
import { BREAKABLE_CELL, EMPTY_CELL } from '../shared/cellKinds';
import { ATTACK, EFFECTS } from '../shared/constants';
import { say } from '../shared/messages';
import type { Box, Facing, Game } from '../shared/types';
import { update } from '../shared/update';

function scatterDebris({ game, box, facing }: { game: Game; box: Box; facing: Facing }): void {
  const center = centerOf(box);
  for (let piece = 0; piece < EFFECTS.debrisCount; piece += 1) {
    game.debris.push({
      x: center.x + facing * EFFECTS.debrisOffsetPixels,
      y: center.y,
      velocityX: (game.random() * EFFECTS.debrisSpeedRange + EFFECTS.debrisMinimumSpeed) * facing,
      velocityY: -game.random() * EFFECTS.debrisLiftRange,
      ageSeconds: 0,
    });
  }
}

function collapseWall(game: Game): void {
  for (const line of game.room.grid) {
    line.forEach((cell, column) => {
      line[column] = cell === BREAKABLE_CELL ? EMPTY_CELL : cell;
    });
  }
  say({ message: game.message, text: '금 간 벽이 무너졌습니다.' });
}

function shakeForWallHit(game: Game): void {
  update(game.screenEffects, {
    shakeSeconds: EFFECTS.wallShakeSeconds,
    hitStopSeconds: ATTACK.hitStopSeconds,
  });
}

export function hitWall({ game, box, facing }: { game: Game; box: Box; facing: Facing }): void {
  game.room.wallHp -= 1;
  shakeForWallHit(game);
  scatterDebris({ game, box, facing });
  if (game.room.wallHp <= 0) {
    collapseWall(game);
  }
}
