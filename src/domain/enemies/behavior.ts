import type { Enemy, EnemyState, Game } from '../shared/types';
import { update } from '../shared/update';
import type { Relation } from './relation';

export interface EnemyFrame {
  deltaSeconds: number;
  relation: Relation;
}

interface BehaviorInput {
  game: Game;
  enemy: Enemy;
  frame: EnemyFrame;
}

export type Behavior = (input: BehaviorInput) => void;

export function changeState(enemy: Enemy, state: EnemyState): void {
  update(enemy, {
    state: state,
    stateSeconds: 0,
  });
}
