import { ENEMY_BEHAVIOR, ENEMY_TYPES } from '../shared/constants';
import type { EnemyState } from '../shared/types';
import { type Behavior, changeState } from './behavior';
import { facingToward, isWithin } from './relation';
import { turnTowardEvery } from './turning';
import { stepWalker } from './walker';

const WAKE_RANGE = {
  x: ENEMY_BEHAVIOR.skeletonWakeRangeXPixels,
  y: ENEMY_BEHAVIOR.skeletonWakeRangeYPixels,
};

const waitUnderground: Behavior = ({ enemy, frame }) => {
  if (isWithin(frame.relation.toPlayer, WAKE_RANGE)) {
    changeState(enemy, 'rise');
  }
};

const riseFromGround: Behavior = ({ enemy, frame }) => {
  if (enemy.stateSeconds > ENEMY_BEHAVIOR.skeletonRiseSeconds) {
    changeState(enemy, 'walk');
    enemy.facing = facingToward(frame.relation.toPlayer.x, -1);
  }
};

const walkTowardPlayer: Behavior = ({ game, enemy, frame }) => {
  turnTowardEvery(enemy, {
    offsetX: frame.relation.toPlayer.x,
    everySeconds: ENEMY_BEHAVIOR.skeletonTurnSeconds,
  });
  stepWalker({
    room: game.room,
    enemy,
    step: {
      speed: ENEMY_TYPES.skeleton.speed,
      deltaSeconds: frame.deltaSeconds,
    },
  });
};

const SKELETON_STEPS: Partial<Record<EnemyState, Behavior>> = {
  hidden: waitUnderground,
  rise: riseFromGround,
};

export const updateSkeleton: Behavior = ({ game, enemy, frame }) => {
  const step = SKELETON_STEPS[enemy.state] ?? walkTowardPlayer;
  step({ game, enemy, frame });
};
