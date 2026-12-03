import { spriteSheetOf } from './sprites';

export interface Pose {
  sheet: string;
  frame: number;
}

interface Timing {
  seconds: number;
  framesPerSecond: number;
}

export function loopFrame(sheet: string, timing: Timing): Pose {
  const frame = Math.floor(timing.seconds * timing.framesPerSecond);
  return { sheet, frame: frame % spriteSheetOf(sheet).frameCount };
}
