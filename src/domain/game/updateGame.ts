import { EFFECTS } from '../shared/constants';
import { tickMessage } from '../shared/messages';
import type { Game, Input, Scene } from '../shared/types';
import { ROOM_DEFINITIONS } from '../world/roomDefinitions';
import { parseRooms } from '../world/rooms';
import { createGame } from './createGame';
import { isReadyToLeaveEnding, showTitle, updateGameOver, updateTitle } from './scenes';
import { updatePlay } from './updatePlay';

type SceneUpdate = (game: Game, input: Input, deltaSeconds: number) => void;

const SCENE_UPDATES: Readonly<Record<Scene, SceneUpdate>> = {
  loading: () => undefined,
  title: updateTitle,
  play: updatePlayOrEnding,
  gameover: updateGameOver,
};

function updatePlayOrEnding(game: Game, input: Input, deltaSeconds: number): void {
  if (isReadyToLeaveEnding(game, input)) {
    returnToTitle(game);
    return;
  }
  if (!game.isWon) {
    updatePlay(game, input, deltaSeconds);
  }
}

export function returnToTitle(game: Game): void {
  Object.assign(
    game,
    createGame({ rooms: parseRooms(ROOM_DEFINITIONS), view: game.view, random: game.random }),
  );
  showTitle(game);
}

function tickClocks(game: Game, deltaSeconds: number): void {
  game.timeSeconds += deltaSeconds;
  game.sceneSeconds += deltaSeconds;
  tickMessage(game.message, deltaSeconds);
  game.shakeSeconds = Math.max(0, game.shakeSeconds - deltaSeconds);
  game.fadeLevel = Math.max(0, game.fadeLevel - deltaSeconds * EFFECTS.fadeOutPerSecond);
}

export function updateGame(game: Game, input: Input, deltaSeconds: number): void {
  tickClocks(game, deltaSeconds);
  SCENE_UPDATES[game.scene](game, input, deltaSeconds);
}
