import { isPressed } from '../input/input';
import { DASH_BARRIER_CELL } from '../shared/cellKinds';
import { DASH, EFFECTS } from '../shared/constants';
import { say } from '../shared/messages';
import type { Box, Game, Input } from '../shared/types';
import { update } from '../shared/update';
import { hasCellInBox } from '../world/cellsInBox';
import { clearAllCells } from '../world/gates';

function canStartDash(game: Game, input: Input): boolean {
  const { player } = game;
  const hasAirDash = player.isOnGround || !player.hasAirDashed;
  const isReady = player.dashCooldownSeconds <= 0 && player.hurtSeconds <= 0;
  return game.abilities.hasDash && isPressed(input, 'dash') && isReady && hasAirDash;
}

function startDash(game: Game): void {
  const { player } = game;
  update(player, {
    dashSeconds: DASH.seconds,
    dashCooldownSeconds: DASH.cooldownSeconds,
    hasAirDashed: player.hasAirDashed || !player.isOnGround,
  });
  game.effects.push({
    kind: 'ring',
    sheet: '',
    firstFrame: 0,
    ageSeconds: 0,
    x: player.x + player.width / 2,
    y: player.y + player.height,
  });
}

function boxAhead(game: Game): Box {
  const { x, y, width, height, facing } = game.player;
  const reach = DASH.barrierReachPixels;
  return { x: facing > 0 ? x : x - reach, y, width: width + reach, height };
}

function breakBarrier(game: Game): void {
  if (hasCellInBox({ room: game.room, box: boxAhead(game), cell: DASH_BARRIER_CELL })) {
    clearAllCells(game.room, DASH_BARRIER_CELL);
    game.screenEffects.shakeSeconds = EFFECTS.wallShakeSeconds;
    say({ message: game.message, text: '수정 장벽이 부서졌습니다.' });
  }
}

function keepDashing(game: Game, deltaSeconds: number): void {
  const { player } = game;
  update(player, {
    velocityX: player.facing * DASH.speed,
    velocityY: 0,
    dashSeconds: Math.max(0, player.dashSeconds - deltaSeconds),
  });
  breakBarrier(game);
}

function refreshDash(game: Game, deltaSeconds: number): void {
  const { player } = game;
  player.hasAirDashed = player.hasAirDashed && !player.isOnGround;
  player.dashCooldownSeconds -= deltaSeconds;
}

/**
 * 대시를 정한다. C 키를 누르면 바라보는 쪽으로 짧게 돌진하고, 돌진하는 동안 중력을 받지 않으며 수정 장벽을 부순다.
 * 공중에서는 착지하기 전에 한 번만 쓸 수 있다.
 */
export function updateDashing({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  refreshDash(game, deltaSeconds);
  if (canStartDash(game, input)) {
    startDash(game);
  }
  if (game.player.dashSeconds > 0) {
    keepDashing(game, deltaSeconds);
  }
}
