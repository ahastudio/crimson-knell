import { beginPlay } from '../domain/game/scenes';
import type { Game } from '../domain/shared/types';

export function startPlay(game: Game): void {
  if (game.scene === 'title') {
    beginPlay(game);
  }
}
