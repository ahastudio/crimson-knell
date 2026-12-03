import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../tests/fixtures/gameFixtures';
import { createInput, pressKey } from '../domain/input/input';
import { FIXED_STEP_SECONDS } from '../domain/shared/constants';
import { advanceGame } from './advanceGame';
import type { FrameReport } from './ports';

const STEPS = 3;
const TIME = 500;

function inputWithSpace(): ReturnType<typeof createInput> {
  const input = createInput();
  pressKey(input, 'Space');
  return input;
}

describe('advanceGame', () => {
  it('정한 횟수만큼 고정 간격으로 갱신하고, 누름은 한 번만 쓰고, 화면에 보인다', () => {
    const game = createTestGame();
    const input = inputWithSpace();
    const shown: FrameReport[] = [];
    advanceGame({
      game,
      frame: { input, steps: STEPS, time: TIME },
      screen: { show: (_game, frame) => shown.push(frame) },
    });
    expect([game.timeSeconds, game.isHelpOpen, input.pressed.size, shown]).toEqual([
      FIXED_STEP_SECONDS * STEPS,
      true,
      0,
      [{ time: TIME, updates: STEPS }],
    ]);
  });
});
