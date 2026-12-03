import { applySave, saveAt } from '../domain/game/saveData';
import type { Checkpoint, Game } from '../domain/shared/types';
import { ROOM_DEFINITIONS } from '../domain/world/roomDefinitions';
import type { SaveStore } from './ports';

/**
 * 마지막으로 저장한 쉼터다. 같은 쉼터를 다시 저장하지 않으려고 기억한다.
 */
export interface SaveMemory {
  savedCheckpoint: Checkpoint | null;
}

/**
 * 저장해 둔 것이 있으면 게임에 되살린다.
 */
export function restoreSave({
  game,
  saves,
  memory,
}: {
  game: Game;
  saves: SaveStore;
  memory: SaveMemory;
}): void {
  const save = saves.read();
  if (save !== null) {
    applySave(game, save);
    memory.savedCheckpoint = game.checkpoint;
  }
}

/**
 * 새 쉼터에서 쉬었으면 그때 저장한다.
 */
export function saveWhenRested({
  game,
  saves,
  memory,
}: {
  game: Game;
  saves: SaveStore;
  memory: SaveMemory;
}): void {
  const { checkpoint } = game;
  if (checkpoint !== null && checkpoint !== memory.savedCheckpoint) {
    saves.write(saveAt({ game, checkpoint, definitions: ROOM_DEFINITIONS }));
    memory.savedCheckpoint = checkpoint;
  }
}
