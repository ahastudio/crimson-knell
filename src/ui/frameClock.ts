import {
  FIXED_STEP_SECONDS,
  MAX_FRAME_SECONDS,
  MILLISECONDS_PER_SECOND,
} from '../domain/shared/constants';

export interface FrameClock {
  lastTime: number | null;
  carriedSeconds: number;
  isPaused: boolean;
}

export function createFrameClock(): FrameClock {
  return { lastTime: null, carriedSeconds: 0, isPaused: false };
}

/**
 * 지난 프레임부터 흐른 시간을 고정 간격(1/120초)의 갱신 횟수로 바꾼다. 남은 시간은 다음 프레임으로 넘긴다.
 */
function elapsedSeconds(clock: FrameClock, time: number): number {
  const elapsed = clock.lastTime === null ? 0 : (time - clock.lastTime) / MILLISECONDS_PER_SECOND;
  clock.lastTime = time;
  return Math.min(MAX_FRAME_SECONDS, elapsed);
}

export function countSteps(clock: FrameClock, time: number): number {
  const elapsed = elapsedSeconds(clock, time);
  clock.carriedSeconds = clock.isPaused ? 0 : clock.carriedSeconds + elapsed;
  const steps = Math.floor(clock.carriedSeconds / FIXED_STEP_SECONDS);
  clock.carriedSeconds -= steps * FIXED_STEP_SECONDS;
  return steps;
}
