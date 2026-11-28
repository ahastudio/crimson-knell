import { EFFECTS, PLAYER, SPIKE_CELL } from '../shared/constants';
import { say } from '../shared/messages';
import type { Box, Game, Player } from '../shared/types';
import { hasCellInBox } from '../world/cellsInBox';
import { hurtPlayer } from './hurtPlayer';

const SHRINE_MESSAGE_SECONDS = 4;

function spikeMarginBox(player: Player): Box {
  const margin = PLAYER.safeSpikeMarginPixels;
  return {
    x: player.x - margin,
    y: player.y + player.height - PLAYER.spikeInsetPixels,
    width: player.width + margin * 2,
    height: PLAYER.spikeInsetPixels * 2,
  };
}

function spikeTouchBox(player: Player): Box {
  const inset = PLAYER.spikeInsetPixels;
  return {
    x: player.x + inset,
    y: player.y + PLAYER.spikeTopInsetPixels,
    width: player.width - inset * 2,
    height: player.height - PLAYER.spikeTopInsetPixels,
  };
}

export function rememberSafeGround(game: Game): void {
  const player = game.player;
  const isNearSpikes = hasCellInBox(game.room, spikeMarginBox(player), SPIKE_CELL);
  if (player.isOnGround && !isNearSpikes) {
    player.safePosition = { x: player.x, y: player.y };
  }
}

function returnToSafeGround(game: Game, hpBefore: number): void {
  const { player } = game;
  if (player.hp > 0 && player.hp < hpBefore && player.safePosition !== null) {
    Object.assign(player, { ...player.safePosition, velocityX: 0, velocityY: 0, hurtSeconds: 0 });
  }
}

export function touchSpikes(game: Game): void {
  const hpBefore = game.player.hp;
  if (hasCellInBox(game.room, spikeTouchBox(game.player), SPIKE_CELL)) {
    hurtPlayer(game, game.player.x + game.player.width / 2 + game.player.facing);
    returnToSafeGround(game, hpBefore);
  }
}

function isAtShrine(game: Game): boolean {
  const { shrine } = game.room;
  if (shrine === null || game.hasDoubleJump) {
    return false;
  }
  const isNearX =
    Math.abs(game.player.x + game.player.width / 2 - shrine.centerX) < PLAYER.shrineReachPixels;
  return (
    isNearX &&
    Math.abs(game.player.y + game.player.height - shrine.feetY) < PLAYER.shrineFeetTolerancePixels
  );
}

export function touchShrine(game: Game): void {
  if (!isAtShrine(game)) {
    return;
  }
  Object.assign(game, {
    hasDoubleJump: true,
    hitStopSeconds: EFFECTS.shrineStopSeconds,
    shakeSeconds: EFFECTS.shrineShakeSeconds,
  });
  say(game.message, '첫 묘지기의 발걸음을 이어받았습니다. 공중에서 X를 한 번 더 누릅니다.', {
    seconds: SHRINE_MESSAGE_SECONDS,
  });
}
