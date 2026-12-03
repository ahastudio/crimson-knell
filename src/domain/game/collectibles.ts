import {
  ABILITY_STATUES,
  HEALTH_FRAGMENT_CELL,
  RELIC_CELL,
  SEAL_CELLS,
  SEAL_NAMES,
  type StatueAbility,
} from '../shared/cellKinds';
import { takeHealthFragment } from '../shared/growth';
import { say } from '../shared/messages';
import type { Game, Point, SealKind } from '../shared/types';
import { cellAt, clearCell } from '../world/cells';
import { columnsOf, rowsOf } from '../world/cellsInBox';
import { announceStatue } from './announceStatue';

function takeRelic(game: Game): void {
  game.collection.relicCount += 1;
  say({
    message: game.message,
    text: `유물 ${String(game.collection.relicCount)}/${String(game.collection.totalRelics)}`,
  });
}

function takeSeal(kind: SealKind): (game: Game) => void {
  return (game) => {
    game.seals.add(kind);
    say({ message: game.message, text: `${SEAL_NAMES[kind]} 봉인을 얻었습니다.` });
  };
}

function grantAbility({
  game,
  ability,
  text,
}: {
  game: Game;
  ability: StatueAbility;
  text: string;
}): void {
  game.abilities[ability] = true;
  announceStatue(game, text);
}

function takeAbility(ability: StatueAbility): (game: Game) => void {
  return (game) => {
    if (!game.abilities[ability] || game.abilities.cheatGranted.delete(ability)) {
      grantAbility({ game, ability, text: ABILITY_MESSAGES[ability] });
    }
  };
}

const ABILITY_MESSAGES: Readonly<Record<StatueAbility, string>> = {
  hasDash: '대시를 얻었습니다. C로 돌진하고, 수정 장벽을 부술 수 있습니다.',
  hasWallJump: '벽 점프를 얻었습니다. 벽에 붙어 미끄러질 때 X로 벽을 찹니다.',
};
const STATUE_TAKERS = [...ABILITY_STATUES].map(
  ([cell, ability]) => [cell, takeAbility(ability)] as const,
);
const SEAL_TAKERS = [...SEAL_CELLS].map(([cell, kind]) => [cell, takeSeal(kind)] as const);
const TAKERS: Readonly<Record<string, (game: Game) => void>> = {
  [RELIC_CELL]: takeRelic,
  [HEALTH_FRAGMENT_CELL]: takeHealthFragment,
  ...Object.fromEntries(STATUE_TAKERS),
  ...Object.fromEntries(SEAL_TAKERS),
};

/**
 * 능력 석상은 얻은 뒤에도 방에 남는다.
 */
function clearUnlessStatue(game: Game, taken: { kind: string; cell: Point }): void {
  if (!ABILITY_STATUES.has(taken.kind)) {
    clearCell(game.room, taken.cell);
  }
}

function takeAt(game: Game, cell: Point): void {
  const kind = cellAt(game.room, cell);
  const take = TAKERS[kind];
  if (take !== undefined) {
    clearUnlessStatue(game, { kind, cell });
    take(game);
  }
}

/**
 * 주인공 몸에 닿은 유물과 생명 조각을 줍는다. 주운 칸은 비고, 다시 시작해도 돌아오지 않는다.
 */
export function touchCollectibles(game: Game): void {
  for (const row of rowsOf(game.player)) {
    for (const column of columnsOf(game.player)) {
      takeAt(game, { x: column, y: row });
    }
  }
}
