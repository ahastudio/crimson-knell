import { describe, expect, it } from 'vitest';
import { boxAround, centerOf, overlaps, shrinkBox } from './boxes';

const UNIT = { x: 0, y: 0, width: 10, height: 10 };

describe('overlaps', () => {
  it('겹치는 상자는 참이다', () => {
    expect(overlaps(UNIT, { x: 5, y: 5, width: 10, height: 10 })).toBe(true);
  });

  it('가로로 맞닿기만 하거나 떨어지면 거짓이다', () => {
    expect([overlaps(UNIT, { ...UNIT, x: 10 }), overlaps(UNIT, { ...UNIT, x: -10 })]).toEqual([
      false,
      false,
    ]);
  });

  it('세로로 맞닿기만 하거나 떨어지면 거짓이다', () => {
    expect([overlaps(UNIT, { ...UNIT, y: 10 }), overlaps(UNIT, { ...UNIT, y: -10 })]).toEqual([
      false,
      false,
    ]);
  });
});

describe('상자 계산', () => {
  it('상자의 가운데를 돌려준다', () => {
    expect(centerOf({ x: 2, y: 4, width: 6, height: 8 })).toEqual({ x: 5, y: 8 });
  });

  it('사방을 같은 폭만큼 줄인다', () => {
    expect(shrinkBox(UNIT, 2)).toEqual({ x: 2, y: 2, width: 6, height: 6 });
  });

  it('가운데와 반 폭으로 정사각형 상자를 만든다', () => {
    expect(boxAround({ x: 5, y: 5 }, 2)).toEqual({ x: 3, y: 3, width: 4, height: 4 });
  });
});
