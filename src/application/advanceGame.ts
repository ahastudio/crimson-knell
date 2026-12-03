import { updateGame } from '../domain/game/updateGame';
import { clearPressed } from '../domain/input/input';
import { FIXED_STEP_SECONDS } from '../domain/shared/constants';
import type { Game, Input } from '../domain/shared/types';
import type { GameScreen } from './ports';

interface Frame {
  input: Input;
  steps: number;
  time: number;
}

/**
 * 한 프레임 동안 고정 간격으로 게임을 돌리고 화면에 보인다.
 */
export function advanceGame({
  game,
  frame,
  screen,
}: {
  game: Game;
  frame: Frame;
  screen: GameScreen;
}): void {
  for (let step = 0; step < frame.steps; step += 1) {
    updateGame({ game, input: frame.input, deltaSeconds: FIXED_STEP_SECONDS });
    clearPressed(frame.input);
  }
  screen.show(game, { time: frame.time, updates: frame.steps });
}
