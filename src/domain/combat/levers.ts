import { LEVER_CELLS } from '../shared/cellKinds';
import { EFFECTS } from '../shared/constants';
import { say } from '../shared/messages';
import type { Box, Game, Point } from '../shared/types';
import { cellAt } from '../world/cells';
import { columnsOf, rowsOf } from '../world/cellsInBox';
import { clearCellEverywhere } from '../world/gates';

interface Pull {
  cell: Point;
  onCell: string;
  gateCell: string;
}

function activate(game: Game, pull: Pull): void {
  game.room.grid[pull.cell.y]?.splice(pull.cell.x, 1, pull.onCell);
  clearCellEverywhere(game.rooms, pull.gateCell);
  game.screenEffects.shakeSeconds = EFFECTS.wallShakeSeconds;
  say({ message: game.message, text: '레버를 당겼습니다. 멀리서 문이 열리는 소리가 납니다.' });
}

function pullLever(game: Game, cell: Point): void {
  const lever = LEVER_CELLS.get(cellAt(game.room, cell));
  if (lever !== undefined) {
    activate(game, { cell, ...lever });
  }
}

/**
 * 공격이 닿은 칸에 레버가 있으면 당긴다. 짝이 되는 문은 모든 방에서 열리고, 레버는 켜진 모양으로 남는다.
 */
export function pullLevers(game: Game, box: Box): void {
  for (const row of rowsOf(box)) {
    for (const column of columnsOf(box)) {
      pullLever(game, { x: column, y: row });
    }
  }
}
