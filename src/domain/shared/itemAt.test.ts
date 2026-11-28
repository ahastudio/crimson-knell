import { describe, expect, it } from 'vitest';
import { itemAt } from './itemAt';

describe('itemAt', () => {
  it('번호의 항목을 돌려주고 없으면 알려 준다', () => {
    expect(itemAt(['첫', '둘'], 1)).toBe('둘');
    expect(() => itemAt([], 0)).toThrow('목록에 0번 항목이 없다');
  });
});
