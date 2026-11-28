import { describe, expect, it } from 'vitest';
import { readStickKeys, STICK_KEYS } from './stick';

const PUSH = 0.9;

describe('readStickKeys 방향', () => {
  it('오른쪽으로 밀면 오른쪽 키다', () => {
    expect(readStickKeys({ x: PUSH, y: 0 })).toEqual(['ArrowRight']);
  });

  it('왼쪽으로 밀면 왼쪽 키다', () => {
    expect(readStickKeys({ x: -PUSH, y: 0 })).toEqual(['ArrowLeft']);
  });

  it('아래로 밀면 아래 키다', () => {
    expect(readStickKeys({ x: 0, y: PUSH })).toEqual(['ArrowDown']);
  });
});

describe('readStickKeys 그 밖', () => {
  it('위로 밀어도 키가 없다', () => {
    expect(readStickKeys({ x: 0, y: -PUSH })).toEqual([]);
  });

  it('비스듬히 밀면 두 방향 키를 함께 누른다', () => {
    expect(readStickKeys({ x: PUSH, y: PUSH })).toEqual(['ArrowRight', 'ArrowDown']);
  });

  it('가운데 데드 존 안은 아무 키도 아니다', () => {
    expect(readStickKeys({ x: 0.2, y: -0.2 })).toEqual([]);
  });

  it('스틱이 쓰는 키는 왼쪽, 오른쪽, 아래다', () => {
    expect(STICK_KEYS).toEqual(['ArrowLeft', 'ArrowRight', 'ArrowDown']);
  });
});
