import { describe, expect, it } from 'vitest';
import { isHeld, isPressed } from '../domain/input/input';
import { createControls, pressGameKey, releaseAllGameKeys, releaseGameKey } from './handleKeys';

describe('handleKeys', () => {
  it('누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다', () => {
    const controls = createControls();
    const results = [pressGameKey(controls, 'ArrowRight'), pressGameKey(controls, 'KeyZ')];
    expect([results, isPressed(controls, 'right'), isPressed(controls, 'attack')]).toEqual([
      [true, false],
      true,
      true,
    ]);
  });

  it('치트 키도 브라우저가 화면 포커스를 옮기지 않게 알려 준다', () => {
    expect(pressGameKey(createControls(), 'Tab')).toBe(true);
  });

  it('뗀 키는 입력에서 빠진다', () => {
    const controls = createControls();
    pressGameKey(controls, 'ArrowRight');
    releaseGameKey(controls, 'ArrowRight');
    expect(isHeld(controls, 'right')).toBe(false);
  });

  it('모든 키를 한꺼번에 떼면 입력에서 모두 빠진다', () => {
    const controls = createControls();
    pressGameKey(controls, 'ArrowRight');
    releaseAllGameKeys(controls);
    expect([isHeld(controls, 'right'), isPressed(controls, 'right')]).toEqual([false, false]);
  });
});
