import type { Enemy, EnemyState, Game } from '../shared/types';
import type { Relation } from './relation';

export interface EnemyFrame {
  deltaSeconds: number;
  relation: Relation;
}

export type Behavior = (game: Game, enemy: Enemy, frame: EnemyFrame) => void;

export function changeState(enemy: Enemy, state: EnemyState): void {
  enemy.state = state;
  enemy.stateSeconds = 0;
}
