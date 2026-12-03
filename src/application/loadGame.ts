import { showTitle } from '../domain/game/scenes';
import type { Game } from '../domain/shared/types';
import type { AssetStore } from './ports';

async function loadAssets(game: Game, assets: AssetStore): Promise<void> {
  try {
    await assets.loadAll();
  } catch (error) {
    game.hasLoadFailed = true;
    throw error;
  }
}

export async function loadGame(game: Game, assets: AssetStore): Promise<void> {
  await loadAssets(game, assets);
  showTitle(game);
}
