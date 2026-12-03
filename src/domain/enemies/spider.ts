import { ENEMY_TYPES } from '../shared/constants';
import type { Behavior } from './behavior';
import { stepWalker } from './walker';

export const updateSpider: Behavior = ({ game, enemy, frame }) => {
  stepWalker({
    room: game.room,
    enemy,
    step: {
      speed: ENEMY_TYPES.spider.speed,
      deltaSeconds: frame.deltaSeconds,
    },
  });
};
