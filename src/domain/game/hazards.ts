import { SPIKE_CELL } from '../shared/cellKinds';
import { PLAYER } from '../shared/constants';
import type { Box, Game, Player } from '../shared/types';
import { hasCellInBox } from '../world/cellsInBox';
import { announceStatue } from './announceStatue';
import { hurtPlayer } from './hurtPlayer';

function spikeTouchBox(player: Player): Box {
  const inset = PLAYER.spikeInsetPixels;
  return {
    x: player.x + inset,
    y: player.y + PLAYER.spikeTopInsetPixels,
    width: player.width - inset * 2,
    height: player.height - PLAYER.spikeTopInsetPixels,
  };
}

function isTouchingSpikes(game: Game): boolean {
  return hasCellInBox({ room: game.room, box: spikeTouchBox(game.player), cell: SPIKE_CELL });
}

export function touchSpikes(game: Game): void {
  if (isTouchingSpikes(game)) {
    hurtPlayer({ game, fromX: game.player.x + game.player.width / 2 + game.player.facing });
  }
}

function isEarnedDoubleJump({ abilities }: Game): boolean {
  return abilities.hasDoubleJump && !abilities.cheatGranted.has('hasDoubleJump');
}

function isAtStatue(game: Game): boolean {
  const { statue } = game.room;
  if (statue === null || isEarnedDoubleJump(game)) {
    return false;
  }
  const isNearX =
    Math.abs(game.player.x + game.player.width / 2 - statue.centerX) < PLAYER.statueReachPixels;
  return (
    isNearX &&
    Math.abs(game.player.y + game.player.height - statue.feetY) < PLAYER.statueFeetTolerancePixels
  );
}

function earnDoubleJump(game: Game): void {
  game.abilities.cheatGranted.delete('hasDoubleJump');
  game.abilities.hasDoubleJump = true;
}

export function touchStatue(game: Game): void {
  if (!isAtStatue(game)) {
    return;
  }
  earnDoubleJump(game);
  announceStatue(game, '첫 묘지기의 발걸음을 이어받았습니다. 공중에서 X를 한 번 더 누릅니다.');
}
