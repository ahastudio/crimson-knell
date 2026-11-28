import { updateAttack } from '../combat/attack';
import { isHeld, isPressed } from '../input/input';
import { moveHorizontally, moveVertically } from '../player/collision';
import { updateInputBuffers, updateJumping } from '../player/jumping';
import { updateRunning } from '../player/running';
import type { Game, Input } from '../shared/types';
import { updateEffects, updateEnemies, updateShots } from './actors';
import { followCamera } from './camera';
import { changeRoomWhenOutside } from './changeRoom';
import { rememberSafeGround, touchShrine, touchSpikes } from './hazards';
import { showEnding } from './scenes';

function movePlayer(game: Game, input: Input, deltaSeconds: number): void {
  const player = game.player;
  moveHorizontally(game.room, player, player.velocityX * deltaSeconds);
  moveVertically(game.room, player, {
    distance: player.velocityY * deltaSeconds,
    isDropping: isHeld(input, 'down'),
  });
  player.invincibleSeconds = Math.max(0, player.invincibleSeconds - deltaSeconds);
  player.animationSeconds += deltaSeconds;
}

function controlPlayer(game: Game, input: Input, deltaSeconds: number): void {
  game.player.hurtSeconds = Math.max(0, game.player.hurtSeconds - deltaSeconds);
  updateRunning(game.player, input, deltaSeconds);
  updateJumping(game, input, deltaSeconds);
  updateAttack(game, input, deltaSeconds);
  movePlayer(game, input, deltaSeconds);
}

function checkSurroundings(game: Game): void {
  rememberSafeGround(game);
  touchSpikes(game);
  touchShrine(game);
}

function simulate(game: Game, input: Input, deltaSeconds: number): void {
  controlPlayer(game, input, deltaSeconds);
  checkSurroundings(game);
  updateEnemies(game, deltaSeconds);
  updateShots(game, deltaSeconds);
  finishStep(game, deltaSeconds);
}

function finishStep(game: Game, deltaSeconds: number): void {
  updateEffects(game, deltaSeconds);
  changeRoomWhenOutside(game);
  followCamera(game, deltaSeconds);
}

function countDownToEnding(game: Game, deltaSeconds: number): void {
  if (game.winDelaySeconds <= 0) {
    return;
  }
  game.winDelaySeconds -= deltaSeconds;
  if (game.winDelaySeconds <= 0) {
    showEnding(game);
  }
}

function isHeldByHitStop(game: Game, deltaSeconds: number): boolean {
  const isHeld = game.hitStopSeconds > 0;
  game.hitStopSeconds = isHeld ? game.hitStopSeconds - deltaSeconds : game.hitStopSeconds;
  return isHeld;
}

function advance(game: Game, input: Input, deltaSeconds: number): void {
  countDownToEnding(game, deltaSeconds);
  updateInputBuffers(game.player, input, deltaSeconds);
  if (!isHeldByHitStop(game, deltaSeconds)) {
    simulate(game, input, deltaSeconds);
  }
}

export function updatePlay(game: Game, input: Input, deltaSeconds: number): void {
  if (isPressed(input, 'help')) {
    game.isHelpOpen = !game.isHelpOpen;
  }
  if (!game.isHelpOpen) {
    advance(game, input, deltaSeconds);
  }
}
