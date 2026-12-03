import { placePlayer } from '../player/player';
import type {
  AbilityFlag,
  Checkpoint,
  Game,
  Placement,
  RoomDefinition,
  SealKind,
} from '../shared/types';
import { update } from '../shared/update';
import { parseRoom } from '../world/rooms';
import { WORLD_HASH } from '../world/worldHash';
import { enterRoom } from './enterRoom';

/**
 * 쉼터에서 쉴 때 만드는 저장 데이터다. 글(JSON)로 바꿔 저장할 수 있는 값만 담는다.
 */
export interface SaveData {
  world: string;
  roomId: string;
  centerX: number;
  feetY: number;
  relicCount: number;
  healthFragments: number;
  maxHp: number;
  abilities: { doubleJump: boolean; dash: boolean; wallJump: boolean };
  seals: SealKind[];
  visited: string[];
  guardians: string[];
  boss: { isDefeated: boolean; hp: number | null };
  changes: Record<string, string[]>;
}

function changedCells(grid: readonly string[][], original: readonly string[][]): string[] {
  return grid.flatMap((line, row) =>
    line.flatMap((cell, column) =>
      cell === original[row]?.[column] ? [] : [`${String(column)},${String(row)},${cell}`],
    ),
  );
}

function changesOf(game: Game, definitions: readonly RoomDefinition[]): Record<string, string[]> {
  const visited = game.rooms.filter((room) => game.visitedRoomIds.has(room.id));
  const pairs = visited.map((room) => {
    const definition = definitions.find((found) => found.id === room.id);
    const original = definition === undefined ? room.grid : parseRoom(definition).grid;
    return [room.id, changedCells(room.grid, original)] as const;
  });
  return Object.fromEntries(pairs.filter(([, cells]) => cells.length > 0));
}

function isEarned(game: Game, ability: AbilityFlag): boolean {
  return game.abilities[ability] && !game.abilities.cheatGranted.has(ability);
}

function progressOf(game: Game): Omit<SaveData, 'roomId' | 'centerX' | 'feetY' | 'changes'> {
  return {
    world: WORLD_HASH,
    relicCount: game.collection.relicCount,
    healthFragments: game.collection.healthFragments,
    maxHp: game.maxHp,
    abilities: {
      doubleJump: isEarned(game, 'hasDoubleJump'),
      dash: isEarned(game, 'hasDash'),
      wallJump: isEarned(game, 'hasWallJump'),
    },
    seals: [...game.seals],
    visited: [...game.visitedRoomIds],
    guardians: [...game.defeatedGuardians],
    boss: { isDefeated: game.isBossDefeated, hp: game.bossHp },
  };
}

/**
 * 지금 게임에서 저장 데이터를 만든다. 쉼터에서 쉰 적이 없으면 저장할 곳이 없어 null이다.
 */
export function createSave(game: Game, definitions: readonly RoomDefinition[]): SaveData | null {
  const { checkpoint } = game;
  return checkpoint === null ? null : saveAt({ game, checkpoint, definitions });
}

/**
 * 정해진 쉼터를 기준으로 저장 데이터를 만든다.
 */
export function saveAt({
  game,
  checkpoint,
  definitions,
}: {
  game: Game;
  checkpoint: Checkpoint;
  definitions: readonly RoomDefinition[];
}): SaveData {
  const { room, placement } = checkpoint;
  const where = { roomId: room.id, centerX: placement.centerX, feetY: placement.feetY };
  return { ...progressOf(game), ...where, changes: changesOf(game, definitions) };
}

function applyChanges(game: Game, changes: Record<string, string[]>): void {
  for (const [roomId, cells] of Object.entries(changes)) {
    const room = game.rooms.find((found) => found.id === roomId);
    for (const entry of cells) {
      const [column, row, cell] = entry.split(',');
      room?.grid[Number(row)]?.splice(Number(column), 1, cell as string);
    }
  }
}

function applyProgress(game: Game, save: SaveData): void {
  game.abilities.cheatGranted.clear();
  update(game.collection, {
    relicCount: save.relicCount,
    healthFragments: save.healthFragments,
  });
  update(game, {
    maxHp: save.maxHp,
    seals: new Set(save.seals),
    visitedRoomIds: new Set(save.visited),
    defeatedGuardians: new Set(save.guardians),
    isBossDefeated: save.boss.isDefeated,
    bossHp: save.boss.hp,
  });
  update(game.abilities, {
    hasDoubleJump: save.abilities.doubleJump,
    hasDash: save.abilities.dash,
    hasWallJump: save.abilities.wallJump,
  });
}

function standAtCheckpoint(game: Game, save: SaveData): void {
  const room = game.rooms.find((found) => found.id === save.roomId) ?? game.startRoom;
  const placement: Placement = { centerX: save.centerX, feetY: save.feetY };
  game.checkpoint = { room, placement };
  enterRoom(game, room);
  placePlayer(game.player, placement);
}

/**
 * 저장 데이터를 새 게임에 되살린다. 저장한 쉼터에 세우고 체력을 채운다.
 */
export function applySave(game: Game, save: SaveData): void {
  applyChanges(game, save.changes);
  applyProgress(game, save);
  standAtCheckpoint(game, save);
  game.player.hp = game.maxHp;
}
