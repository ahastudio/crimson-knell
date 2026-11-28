import { describe, expect, it } from 'vitest';
import {
  FIXED_STEP_SECONDS,
  MAX_FRAME_SECONDS,
  MILLISECONDS_PER_SECOND,
} from '../domain/shared/constants';
import { countSteps, createFrameClock } from './frameClock';

const STEP_MILLISECONDS = FIXED_STEP_SECONDS * MILLISECONDS_PER_SECOND;
const STEPS = 3;
const LONG_PAUSE_MILLISECONDS = 5000;

describe('countSteps', () => {
  it('첫 프레임은 갱신하지 않고 이후에는 흐른 시간만큼 갱신한다', () => {
    const clock = createFrameClock();
    const first = countSteps(clock, 0);
    expect([first, countSteps(clock, STEP_MILLISECONDS * STEPS + 1)]).toEqual([0, STEPS]);
  });

  it('한 프레임이 너무 길면 0.1초까지만 따라잡는다', () => {
    const clock = createFrameClock();
    countSteps(clock, 0);
    expect(countSteps(clock, LONG_PAUSE_MILLISECONDS)).toBe(
      Math.floor(MAX_FRAME_SECONDS / FIXED_STEP_SECONDS),
    );
  });

  it('멈춘 동안에는 갱신하지 않는다', () => {
    const clock = createFrameClock();
    countSteps(clock, 0);
    clock.isPaused = true;
    expect(countSteps(clock, STEP_MILLISECONDS * STEPS)).toBe(0);
  });
});
