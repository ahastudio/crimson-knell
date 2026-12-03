import { describe, expect, it } from 'vitest';
import { update } from './update';

describe('update', () => {
  it('바꿀 필드만 덮어쓴다', () => {
    const target = { hp: 3, name: 'a' };
    update(target, { hp: 1 });
    expect(target).toEqual({ hp: 1, name: 'a' });
  });
});
