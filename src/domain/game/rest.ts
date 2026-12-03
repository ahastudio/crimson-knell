import { REST_CELL } from '../shared/cellKinds';
import { say } from '../shared/messages';
import type { Game, Point } from '../shared/types';
import { cellAt } from '../world/cells';
import { columnsOf, rowsOf } from '../world/cellsInBox';
import { placementAt } from '../world/rooms';

function restCell(game: Game): Point | null {
  const cells = rowsOf(game.player).flatMap((row) =>
    columnsOf(game.player).map((column) => ({ x: column, y: row })),
  );
  return cells.find((cell) => cellAt(game.room, cell) === REST_CELL) ?? null;
}

function remember(game: Game, cell: Point): void {
  game.checkpoint = { room: game.room, placement: placementAt(cell) };
  game.player.hp = game.maxHp;
  say({ message: game.message, text: '쉼터에서 쉽니다. 쓰러지면 여기서 다시 시작합니다.' });
}

function isRemembered(game: Game, cell: Point): boolean {
  const { checkpoint } = game;
  return (
    checkpoint?.room === game.room && checkpoint.placement.centerX === placementAt(cell).centerX
  );
}

/**
 * 쉼터 위에 서면 그곳을 되살아날 곳으로 기억하고 체력을 채운다. 이미 기억한 쉼터는 다시 채우지 않는다.
 */
export function touchRest(game: Game): void {
  const cell = restCell(game);
  if (cell !== null && !isRemembered(game, cell)) {
    remember(game, cell);
  }
}
