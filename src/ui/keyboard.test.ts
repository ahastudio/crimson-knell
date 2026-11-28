import { describe, expect, it } from 'vitest';
import { createFakePlatform } from '../../tests/fixtures/platformFixtures';
import { createControls } from '../application/handleKeys';
import { isHeld, isPressed } from '../domain/input/input';
import { bindKeyboard } from './keyboard';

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
