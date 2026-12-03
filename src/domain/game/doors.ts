import { BELL_DOOR_CELL, DOOR_CELLS, SEAL_NAMES } from '../shared/cellKinds';
import { BELL_DOOR_GUARDIANS, EFFECTS } from '../shared/constants';
import { say } from '../shared/messages';
import type { Box, Game, Point } from '../shared/types';
import { cellAt } from '../world/cells';
import { columnsOf, rowsOf } from '../world/cellsInBox';
import { clearAllCells } from '../world/gates';

const REACH_PIXELS = 1;

function reachBox(game: Game): Box {
  const { x, y, width, height } = game.player;
  return {
    x: x - REACH_PIXELS,
    y: y - REACH_PIXELS,
    width: width + REACH_PIXELS * 2,
    height: height + REACH_PIXELS * 2,
  };
}

function cellsAround(game: Game): Point[] {
  const box = reachBox(game);
  return rowsOf(box).flatMap((row) => columnsOf(box).map((column) => ({ x: column, y: row })));
}

function unlock(game: Game, door: { cell: string; name: string }): void {
  clearAllCells(game.room, door.cell);
  game.screenEffects.shakeSeconds = EFFECTS.wallShakeSeconds;
  say({ message: game.message, text: `${door.name} 문이 열렸습니다.` });
}

function warnBellDoor(game: Game): void {
  const needed = String(BELL_DOOR_GUARDIANS);
  say({
    message: game.message,
    text: `중간 보스 ${needed}명을 쓰러뜨려야 열립니다(${String(game.defeatedGuardians.size)}/${needed}).`,
  });
}

function openBellDoor(game: Game): void {
  if (game.defeatedGuardians.size >= BELL_DOOR_GUARDIANS) {
    unlock(game, { cell: BELL_DOOR_CELL, name: '종탑' });
    return;
  }
  warnBellDoor(game);
}

function openSealDoor(game: Game, cell: string): void {
  const kind = DOOR_CELLS[cell];
  if (kind !== undefined && game.seals.has(kind)) {
    unlock(game, { cell, name: SEAL_NAMES[kind] });
  }
}

function openDoor(game: Game, cell: string): void {
  const open =
    cell === BELL_DOOR_CELL ? openBellDoor : (current: Game) => openSealDoor(current, cell);
  open(game);
}

/**
 * 봉인된 문에 닿았을 때 같은 색 봉인이 있으면 그 방의 같은 문을 모두 연다. 한 번 열면 계속 열려 있다.
 */
export function touchDoors(game: Game): void {
  for (const cell of cellsAround(game)) {
    openDoor(game, cellAt(game.room, cell));
  }
}
