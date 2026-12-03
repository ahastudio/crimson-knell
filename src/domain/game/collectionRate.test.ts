import { describe, expect, it } from 'vitest';
import type { Game } from '../shared/types';
import { collectionPercent } from './collectionRate';

const ALL_RELICS = 428;
const ONE_THIRD_PERCENT = 33;
const COMPLETE_PERCENT = 100;
const THREE = 3;

function withRelics(relicCount: number, totalRelics: number): Pick<Game, 'collection'> {
  return { collection: { relicCount, totalRelics, healthFragments: 0 } };
}

describe('수집률', () => {
  it('얻은 유물 수를 전체 유물 수로 나눈 백분율을 내림해 돌려준다', () => {
    expect(collectionPercent(withRelics(1, THREE))).toBe(ONE_THIRD_PERCENT);
  });

  it('전부 얻으면 100이다', () => {
    expect(collectionPercent(withRelics(ALL_RELICS, ALL_RELICS))).toBe(COMPLETE_PERCENT);
  });

  it('유물이 하나도 없는 세계는 0이다', () => {
    expect(collectionPercent(withRelics(0, 0))).toBe(0);
  });
});
