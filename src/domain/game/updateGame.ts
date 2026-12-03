import { EFFECTS } from '../shared/constants';
import { tickMessage } from '../shared/messages';
import type { Game, Input, Scene } from '../shared/types';
import { update } from '../shared/update';
import { createNewGame } from './createNewGame';
import { isReadyToLeaveEnding, showTitle, updateGameOver, updateTitle } from './scenes';
import { updatePlay } from './updatePlay';

interface SceneFrame {
  game: Game;
  input: Input;
  deltaSeconds: number;
}

type SceneUpdate = (frame: SceneFrame) => void;

const SCENE_UPDATES: Readonly<Record<Scene, SceneUpdate>> = {
  loading: () => undefined,
  title: ({ game, input }) => updateTitle(game, input),
  play: updatePlayOrEnding,
  gameover: ({ game, input }) => updateGameOver(game, input),
};

function updatePlayOrEnding({ game, input, deltaSeconds }: SceneFrame): void {
  if (isReadyToLeaveEnding(game, input)) {
    returnToTitle(game);
    return;
  }
  if (!game.isWon) {
    updatePlay({ game, input, deltaSeconds });
  }
}

export function returnToTitle(game: Game): void {
  update(game, createNewGame({ view: game.view, random: game.random }));
  showTitle(game);
}

function tickClocks(game: Game, deltaSeconds: number): void {
  game.timeSeconds += deltaSeconds;
  game.sceneSeconds += deltaSeconds;
  tickMessage(game.message, deltaSeconds);
  update(game.screenEffects, {
    shakeSeconds: Math.max(0, game.screenEffects.shakeSeconds - deltaSeconds),
    fadeLevel: Math.max(0, game.screenEffects.fadeLevel - deltaSeconds * EFFECTS.fadeOutPerSecond),
  });
}

export function updateGame({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  tickClocks(game, deltaSeconds);
  SCENE_UPDATES[game.scene]({ game, input, deltaSeconds });
}
