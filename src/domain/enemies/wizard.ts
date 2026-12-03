import { SHOT } from '../shared/constants';
import type { Enemy, Game, Shot } from '../shared/types';
import { type Behavior, changeState } from './behavior';
import { isWithin } from './relation';
import { faceToward } from './turning';

const CAST_RANGE = { x: SHOT.castRangeXPixels, y: SHOT.castRangeYPixels };

function aimShot(game: Game, enemy: Enemy): Shot {
  const start = {
    x: enemy.x + enemy.width / 2 + enemy.facing * SHOT.handOffsetXPixels,
    y: enemy.y + SHOT.handOffsetYPixels,
  };
  const target = {
    x: game.player.x + game.player.width / 2,
    y: game.player.y + game.player.height / 2,
  };
  const distance = Math.hypot(target.x - start.x, target.y - start.y) || 1;
  const speed = SHOT.speed / distance;
  return {
    ...start,
    velocityX: (target.x - start.x) * speed,
    velocityY: (target.y - start.y) * speed,
    ageSeconds: 0,
    isDead: false,
  };
}

function fireOnce(game: Game, enemy: Enemy): void {
  if (!enemy.hasFired && enemy.stateSeconds > SHOT.castFireSeconds) {
    enemy.hasFired = true;
    game.shots.push(aimShot(game, enemy));
  }
}

const continueCast: Behavior = ({ game, enemy }) => {
  fireOnce(game, enemy);
  if (enemy.stateSeconds > SHOT.castDurationSeconds) {
    changeState(enemy, 'idle');
  }
};

const waitToCast: Behavior = ({ enemy, frame }) => {
  const isRested = enemy.stateSeconds > SHOT.castIntervalSeconds;
  if (isRested && isWithin(frame.relation.toPlayer, CAST_RANGE)) {
    changeState(enemy, 'cast');
    enemy.hasFired = false;
  }
};

export const updateWizard: Behavior = ({ game, enemy, frame }) => {
  faceToward(enemy, frame.relation.toPlayer.x);
  const step = enemy.state === 'cast' ? continueCast : waitToCast;
  step({ game, enemy, frame });
};
