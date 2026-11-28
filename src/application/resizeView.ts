import type { Game, View } from '../domain/shared/types';

export function resizeView(game: Game, view: View): void {
  game.view = view;
}
