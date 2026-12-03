import { ENEMY_BEHAVIOR, ENEMY_TYPES } from '../shared/constants';
import type { Behavior } from './behavior';
import { isWithin } from './relation';
import { turnTowardEvery } from './turning';
import { stepWalker } from './walker';

const CHASE_RANGE = {
  x: ENEMY_BEHAVIOR.ghoulChaseRangeXPixels,
  y: ENEMY_BEHAVIOR.ghoulChaseRangeYPixels,
};

export const updateGhoul: Behavior = ({ game, enemy, frame }) => {
  const isChasing = isWithin(frame.relation.toPlayer, CHASE_RANGE);
  const offsetX = isChasing ? frame.relation.toPlayer.x : 0;
  turnTowardEvery(enemy, { offsetX, everySeconds: ENEMY_BEHAVIOR.ghoulTurnSeconds });
  const speed = isChasing ? ENEMY_TYPES.ghoul.speed : ENEMY_BEHAVIOR.ghoulWanderSpeed;
  stepWalker({ room: game.room, enemy, step: { speed, deltaSeconds: frame.deltaSeconds } });
};
