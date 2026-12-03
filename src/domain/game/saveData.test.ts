import { describe, expect, it } from 'vitest';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import type { RoomDefinition } from '../shared/types';
import { update } from '../shared/update';
import { cellAt } from '../world/cells';
import { touchCollectibles } from './collectibles';
import { touchRest } from './rest';
import { applySave, createSave } from './saveData';

const ROOM: RoomDefinition = {
  id: 'S',
  name: '저장 방',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '.P.oR.....', '##########'],
};
const RELIC_COLUMN = 3;
const REST_COLUMN = 4;
const ROW = 1;
const HALF = 0.5;
const TILE = 16;

function collectedGame() {
  const game = createTestGame([ROOM]);
  standAt({ game, column: RELIC_COLUMN, row: ROW });
  touchCollectibles(game);
  update(game, {
    seals: new Set(['red' as const]),
    abilities: { ...game.abilities, hasDash: true },
  });
  return game;
}

function restedGame() {
  const game = collectedGame();
  standAt({ game, column: REST_COLUMN, row: ROW });
  touchRest(game);
  return game;
}

describe('저장 데이터', () => {
  it('쉼터에서 쉬지 않았으면 저장할 것이 없다', () => {
    expect(createSave(createTestGame([ROOM]), [ROOM])).toBeNull();
  });

  it('되살리면 치트 기록을 비운다', () => {
    const save = createSave(restedGame(), [ROOM]);
    const loaded = createTestGame([ROOM]);
    loaded.abilities.cheatGranted.add('hasDash');
    if (save !== null) {
      applySave(loaded, save);
    }
    expect(loaded.abilities.cheatGranted.size).toBe(0);
  });

  it('저장한 것을 새 게임에 되살리면 모은 것과 쉼터와 바뀐 칸이 그대로다', () => {
    const save = createSave(restedGame(), [ROOM]);
    const loaded = createTestGame([ROOM]);
    if (save !== null) {
      applySave(loaded, save);
    }
    expect([
      loaded.collection.relicCount,
      loaded.abilities.hasDash,
      [...loaded.seals],
      cellAt(loaded.room, { x: RELIC_COLUMN, y: ROW }),
      loaded.checkpoint?.placement.centerX,
      loaded.player.x + loaded.player.width / 2,
    ]).toEqual([1, true, ['red'], '.', (REST_COLUMN + HALF) * TILE, (REST_COLUMN + HALF) * TILE]);
  });

  it('저장 데이터는 글로 바꿨다 되돌려도 같다', () => {
    const save = createSave(restedGame(), [ROOM]);
    expect(JSON.parse(JSON.stringify(save))).toEqual(save);
  });

  it('없는 방을 가리키는 저장은 시작 방에 세우고 없는 방의 바뀐 칸은 버린다', () => {
    const save = createSave(restedGame(), [ROOM]);
    const loaded = createTestGame([ROOM]);
    if (save !== null) {
      applySave(loaded, { ...save, roomId: 'none', changes: { none: ['0,0,#'] } });
    }
    expect(loaded.room.id).toBe(ROOM.id);
  });

  it('정의에 없는 방은 바뀐 칸이 없는 것으로 본다', () => {
    expect(createSave(restedGame(), [])?.changes).toEqual({});
  });

  it('쓰러뜨린 중간 보스의 방도 저장하고 되살린다', () => {
    const game = restedGame();
    game.defeatedGuardians.add('S');
    const save = createSave(game, [ROOM]);
    const loaded = createTestGame([ROOM]);
    if (save !== null) {
      applySave(loaded, save);
    }
    expect([...loaded.defeatedGuardians]).toEqual(['S']);
  });
});

describe('치트로 얻은 능력', () => {
  it('저장하지 않는다', () => {
    const game = restedGame();
    update(game.abilities, { hasWallJump: true });
    game.abilities.cheatGranted.add('hasDash');
    const abilities = createSave(game, [ROOM])?.abilities;
    expect([abilities?.dash, abilities?.wallJump]).toEqual([false, true]);
  });
});
