import { EFFECTS } from '../shared/constants';
import { say } from '../shared/messages';
import type { Game } from '../shared/types';
import { update } from '../shared/update';

const STATUE_MESSAGE_SECONDS = 4;

/**
 * 석상에서 능력을 얻을 때의 화면 효과와 안내 글이다.
 */
export function announceStatue(game: Game, text: string): void {
  update(game.screenEffects, {
    hitStopSeconds: EFFECTS.statueStopSeconds,
    shakeSeconds: EFFECTS.statueShakeSeconds,
  });
  say({ message: game.message, text, options: { seconds: STATUE_MESSAGE_SECONDS } });
}
