import { describe, expect, it } from 'vitest';
import {
  clearPressed,
  createInput,
  isHeld,
  isPressed,
  pressKey,
  releaseAllKeys,
  releaseKey,
} from './input';

describe('입력', () => {
  it('처음 누른 키는 누름과 누르고 있음이 모두 참이다', () => {
    const input = createInput();
    pressKey(input, 'KeyX');
    expect([isPressed(input, 'jump'), isHeld(input, 'jump')]).toEqual([true, true]);
  });

  it('누르고 있는 키를 다시 눌러도 새 누름이 아니다', () => {
    const input = createInput();
    pressKey(input, 'KeyZ');
    clearPressed(input);
    pressKey(input, 'KeyZ');
    expect([isPressed(input, 'attack'), isHeld(input, 'attack')]).toEqual([false, true]);
  });

  it('키를 떼면 누르고 있지 않다', () => {
    const input = createInput();
    pressKey(input, 'ArrowLeft');
    releaseKey(input, 'ArrowLeft');
    expect(isHeld(input, 'left')).toBe(false);
  });

  it('모든 키를 한꺼번에 떼면 누르고 있는 키와 방금 누른 키가 모두 사라진다', () => {
    const input = createInput();
    pressKey(input, 'ArrowLeft');
    releaseAllKeys(input);
    expect([isHeld(input, 'left'), isPressed(input, 'left')]).toEqual([false, false]);
  });

  it('Z와 Enter는 모두 시작이고 Z만 공격이다', () => {
    const input = createInput();
    pressKey(input, 'Enter');
    expect([isPressed(input, 'start'), isPressed(input, 'attack')]).toEqual([true, false]);
  });
});
