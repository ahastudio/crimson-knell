import { isPressed } from '../input/input';
import { say } from '../shared/messages';
import type { Game, Input } from '../shared/types';
import { snapCamera } from './camera';
import { enterRoom, respawn } from './enterRoom';

const STORY_SECONDS = 4;
const CONTROLS_SECONDS = 6;
const GAME_OVER_WAIT_SECONDS = 0.8;
const ENDING_WAIT_SECONDS = 0.5;

function changeScene(game: Game, scene: Game['scene']): void {
  game.scene = scene;
  game.sceneSeconds = 0;
}

export function showTitle(game: Game): void {
  enterRoom(game, game.startRoom);
  changeScene(game, 'title');
}

export function beginPlay(game: Game): void {
  respawn(game);
  game.player.invincibleSeconds = 0;
  snapCamera(game);
  say(game.message, '붉은 달이 뜬 밤, 종소리에 죽은 이들이 일어납니다.', {
    seconds: STORY_SECONDS,
  });
  beginPlayScene(game);
}

function beginPlayScene(game: Game): void {
  changeScene(game, 'play');
  game.fadeLevel = 1;
  say(game.message, '← → 이동   X 점프   Z 공격   Space 도움말', {
    seconds: CONTROLS_SECONDS,
    isQueued: true,
  });
}

export function updateTitle(game: Game, input: Input): void {
  if (isPressed(input, 'start')) {
    beginPlay(game);
  }
}

export function updateGameOver(game: Game, input: Input): void {
  if (game.sceneSeconds > GAME_OVER_WAIT_SECONDS && isPressed(input, 'start')) {
    respawn(game);
    changeScene(game, 'play');
    game.fadeLevel = 1;
    say(game.message, '묘지 입구에서 다시 시작합니다.');
  }
}

export function isReadyToLeaveEnding(game: Game, input: Input): boolean {
  return game.isWon && game.sceneSeconds > ENDING_WAIT_SECONDS && isPressed(input, 'start');
}

export function showEnding(game: Game): void {
  game.isWon = true;
  game.sceneSeconds = 0;
}
