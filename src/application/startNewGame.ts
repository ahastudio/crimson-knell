import { showTitle } from '../domain/game/scenes';
import type { Game, View } from '../domain/shared/types';
import { createNewGame } from './createNewGame';
import type { RandomSource, SaveStore } from './ports';
import { startPlay } from './startPlay';

interface NewGameSetting {
  view: View;
  random: RandomSource;
  saves: SaveStore;
}

/**
 * 저장을 지우고 새 게임을 만들어 처음 시작 방에서 바로 플레이한다.
 */
export function startNewGame(setting: NewGameSetting): Game {
  setting.saves.clear();
  const game = createNewGame(setting);
  showTitle(game);
  startPlay(game);
  return game;
}
