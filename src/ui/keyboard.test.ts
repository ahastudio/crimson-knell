import { describe, expect, it } from 'vitest';
import { createFakePlatform } from '../../tests/fixtures/platformFixtures';
import { createControls } from '../application/handleKeys';
import { isHeld, isPressed } from '../domain/input/input';
import { bindKeyboard, bindTouchControls } from './keyboard';

function boundKeyboard(): {
  platform: ReturnType<typeof createFakePlatform>;
  controls: ReturnType<typeof createControls>;
} {
  const platform = createFakePlatform();
  const controls = createControls();
  bindKeyboard(platform, controls);
  return { platform, controls };
}

describe('bindKeyboard', () => {
  it('누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다', () => {
    const { platform, controls } = boundKeyboard();
    const listener = platform.recorded.keyListeners[0];
    const captured = [listener?.press('ArrowRight'), listener?.press('KeyZ')];
    expect([captured, isPressed(controls, 'right')]).toEqual([[true, false], true]);
  });

  it('뗀 키는 입력에서 빠진다', () => {
    const { platform, controls } = boundKeyboard();
    platform.recorded.keyListeners[0]?.press('ArrowRight');
    platform.recorded.keyListeners[0]?.release('ArrowRight');
    expect(isHeld(controls, 'right')).toBe(false);
  });

  it('모든 키를 한꺼번에 떼라고 하면 입력에서 모두 빠진다', () => {
    const { platform, controls } = boundKeyboard();
    platform.recorded.keyListeners[0]?.press('ArrowRight');
    platform.recorded.keyListeners[0]?.releaseAll();
    expect(isHeld(controls, 'right')).toBe(false);
  });
});

describe('bindTouchControls', () => {
  function boundTouch(): {
    platform: ReturnType<typeof createFakePlatform>;
    controls: ReturnType<typeof createControls>;
  } {
    const platform = createFakePlatform();
    const controls = createControls();
    bindTouchControls(platform, controls);
    return { platform, controls };
  }

  it('스틱과 버튼이 누른 키는 키보드와 같은 입력에 들어간다', () => {
    const { platform, controls } = boundTouch();
    platform.recorded.touchListeners[0]?.press('ArrowRight');
    platform.recorded.touchListeners[0]?.press('KeyX');
    expect([isHeld(controls, 'right'), isPressed(controls, 'jump')]).toEqual([true, true]);
  });

  it('뗀 키는 입력에서 빠진다', () => {
    const { platform, controls } = boundTouch();
    platform.recorded.touchListeners[0]?.press('KeyZ');
    platform.recorded.touchListeners[0]?.release('KeyZ');
    expect(isHeld(controls, 'attack')).toBe(false);
  });

  it('모든 키를 한꺼번에 떼라고 하면 입력에서 모두 빠진다', () => {
    const { platform, controls } = boundTouch();
    platform.recorded.touchListeners[0]?.press('ArrowLeft');
    platform.recorded.touchListeners[0]?.releaseAll();
    expect(isHeld(controls, 'left')).toBe(false);
  });
});
