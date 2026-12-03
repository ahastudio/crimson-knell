import type { Game } from '../shared/types';

const PERCENT = 100;

/**
 * 유물을 얼마나 모았는지 정수 백분율로 돌려준다.
 */
export function collectionPercent(game: Pick<Game, 'collection'>): number {
  return game.collection.totalRelics === 0
    ? 0
    : Math.floor((game.collection.relicCount * PERCENT) / game.collection.totalRelics);
}
