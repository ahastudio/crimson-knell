import { showTitle } from '../domain/game/scenes';
import type { Game } from '../domain/shared/types';
import type { AssetStore } from './ports';

export async function loadGame(game: Game, assets: AssetStore): Promise<void> {
  await assets.loadAll();
  showTitle(game);
}
