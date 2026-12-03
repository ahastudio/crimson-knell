import { updateAttack } from '../combat/attack';
import { isHeld, isPressed } from '../input/input';
import { moveHorizontally, moveVertically } from '../player/collision';
import { updateDashing } from '../player/dashing';
import { updateInputBuffers, updateJumping } from '../player/jumping';
import { landOnMovers } from '../player/landOnMovers';
import { updateRunning } from '../player/running';
import { updateWallJump } from '../player/wallJump';
import type { AbilityFlag, Game, Input } from '../shared/types';
import { updateEffects, updateEnemies, updateShots } from './actors';
import { followCamera } from './camera';
import { changeRoomWhenOutside } from './changeRoom';
import { touchCollectibles } from './collectibles';
import { touchDoors } from './doors';
import { touchSpikes, touchStatue } from './hazards';
import { touchRest } from './rest';
import { showEnding } from './scenes';
import { updateMovers } from './updateMovers';

function landOnMoversWhenFalling({
  game,
  landing,
  distance,
}: {
  game: Game;
  landing: { previousBottom: number; isDropping: boolean };
  distance: number;
}): void {
  if (distance > 0 && !game.player.isOnGround) {
    landOnMovers({ movers: game.movers, player: game.player, landing });
  }
}

function moveVerticallyOnGround({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  const player = game.player;
  const distance = player.velocityY * deltaSeconds;
  const landing = { previousBottom: player.y + player.height, isDropping: isHeld(input, 'down') };
  moveVertically({ room: game.room, player, step: { distance, isDropping: landing.isDropping } });
  landOnMoversWhenFalling({ game, landing, distance });
}

function movePlayer({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  const player = game.player;
  moveHorizontally({ room: game.room, player, distance: player.velocityX * deltaSeconds });
  moveVerticallyOnGround({ game, input, deltaSeconds });
  player.invincibleSeconds = Math.max(0, player.invincibleSeconds - deltaSeconds);
  player.animationSeconds += deltaSeconds;
}

function steerPlayer({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  updateRunning({ player: game.player, input, deltaSeconds });
  updateWallJump({ game, input, deltaSeconds });
  updateJumping({ game, input, deltaSeconds });
  updateDashing({ game, input, deltaSeconds });
}

function controlPlayer({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  game.player.hurtSeconds = Math.max(0, game.player.hurtSeconds - deltaSeconds);
  steerPlayer({ game, input, deltaSeconds });
  updateAttack({ game, input, deltaSeconds });
  movePlayer({ game, input, deltaSeconds });
}

function touchPlaces(game: Game): void {
  touchStatue(game);
  touchRest(game);
  touchDoors(game);
}

function checkSurroundings(game: Game, deltaSeconds: number): void {
  updateMovers(game, deltaSeconds);
  touchSpikes(game);
  touchCollectibles(game);
  touchPlaces(game);
}

function simulate({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  controlPlayer({ game, input, deltaSeconds });
  checkSurroundings(game, deltaSeconds);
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
  const isHeld = game.screenEffects.hitStopSeconds > 0;
  game.screenEffects.hitStopSeconds = isHeld
    ? game.screenEffects.hitStopSeconds - deltaSeconds
    : game.screenEffects.hitStopSeconds;
  return isHeld;
}

function advance({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  countDownToEnding(game, deltaSeconds);
  updateInputBuffers({ player: game.player, input, deltaSeconds });
  if (!isHeldByHitStop(game, deltaSeconds)) {
    simulate({ game, input, deltaSeconds });
  }
}

const CHEAT_ABILITIES: readonly AbilityFlag[] = ['hasDoubleJump', 'hasDash', 'hasWallJump'];

function grantByCheat(game: Game, ability: AbilityFlag): void {
  if (!game.abilities[ability]) {
    game.abilities[ability] = true;
    game.abilities.cheatGranted.add(ability);
  }
}

function grantAbilities(game: Game): void {
  if (game.isCheating) {
    for (const ability of CHEAT_ABILITIES) {
      grantByCheat(game, ability);
    }
  }
}

function toggleSwitches(game: Game, input: Input): void {
  if (isPressed(input, 'cheat')) {
    game.isCheating = !game.isCheating;
    grantAbilities(game);
  }
  if (isPressed(input, 'help')) {
    game.isHelpOpen = !game.isHelpOpen;
  }
}

export function updatePlay({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  toggleSwitches(game, input);
  if (!game.isHelpOpen) {
    advance({ game, input, deltaSeconds });
  }
}
