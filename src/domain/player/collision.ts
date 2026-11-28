import { ONE_WAY_CELL, TILE_SIZE } from '../shared/constants';
import type { Player, Room } from '../shared/types';
import { cellAt, isSolidCell } from '../world/cells';
import { columnsOf, rowsOf } from '../world/cellsInBox';

const FOOT_PROBE_PIXELS = 0.001;
const ONE_WAY_TOLERANCE_PIXELS = 0.01;

interface VerticalStep {
  distance: number;
  isDropping: boolean;
}

interface Landing {
  previousBottom: number;
  isDropping: boolean;
}

function leadingColumn(player: Player, distance: number): number {
  const edge = distance > 0 ? player.x + player.width - 1 : player.x;
  return Math.floor(edge / TILE_SIZE);
}

function hasSolidInColumn(room: Room, player: Player, column: number): boolean {
  return rowsOf(player).some((row) => isSolidCell(cellAt(room, { x: column, y: row })));
}

function stopAtColumn(player: Player, wall: { column: number; distance: number }): void {
  const { column, distance } = wall;
  player.x = distance > 0 ? column * TILE_SIZE - player.width : (column + 1) * TILE_SIZE;
  player.velocityX = 0;
}

export function moveHorizontally(room: Room, player: Player, distance: number): void {
  player.x += distance;
  const column = leadingColumn(player, distance);
  if (distance !== 0 && hasSolidInColumn(room, player, column)) {
    stopAtColumn(player, { column, distance });
  }
}

function canStandOn(cell: string, row: number, landing: Landing): boolean {
  const isAboveOneWay = landing.previousBottom <= row * TILE_SIZE + ONE_WAY_TOLERANCE_PIXELS;
  return isSolidCell(cell) || (cell === ONE_WAY_CELL && isAboveOneWay && !landing.isDropping);
}

function landOnFloor(room: Room, player: Player, landing: Landing): void {
  const row = Math.floor((player.y + player.height - FOOT_PROBE_PIXELS) / TILE_SIZE);
  const hasFloor = columnsOf(player).some((column) =>
    canStandOn(cellAt(room, { x: column, y: row }), row, landing),
  );
  if (hasFloor) {
    standOnRow(player, row);
  }
}

function standOnRow(player: Player, row: number): void {
  player.y = row * TILE_SIZE - player.height;
  player.velocityY = 0;
  player.isOnGround = true;
}

function bumpCeiling(room: Room, player: Player): void {
  const row = Math.floor(player.y / TILE_SIZE);
  const isBlocked = columnsOf(player).some((column) =>
    isSolidCell(cellAt(room, { x: column, y: row })),
  );
  if (isBlocked) {
    player.y = (row + 1) * TILE_SIZE;
    player.velocityY = 0;
  }
}

export function moveVertically(room: Room, player: Player, step: VerticalStep): void {
  const landing = { previousBottom: player.y + player.height, isDropping: step.isDropping };
  player.y += step.distance;
  player.isOnGround = false;
  const resolve = step.distance > 0 ? landOnFloor : bumpCeiling;
  resolve(room, player, landing);
}
