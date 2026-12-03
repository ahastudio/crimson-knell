import { describe, expect, it } from 'vitest';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import { DASH_STATUE_CELL } from '../shared/cellKinds';
import { HEALTH_FRAGMENTS_PER_HEART, PLAYER } from '../shared/constants';
import type { Game, RoomDefinition } from '../shared/types';
import { update } from '../shared/update';
import { cellAt } from '../world/cells';
import { touchCollectibles } from './collectibles';
import { respawn } from './enterRoom';

const COLLECT_ROOM: RoomDefinition = {
  id: 'C',
  name: '수집방',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '.P.o.h....', '##########'],
};
const SEAL_ROOM: RoomDefinition = {
  id: 'Q',
  name: '봉인방',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '.P&.......', '##########'],
};
const STATUE_ROOM: RoomDefinition = {
  id: 'T',
  name: '석상방',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '.P.E.W....', '##########'],
};
const DASH_STATUE_COLUMN = 3;
const WALL_STATUE_COLUMN = 5;
const SEAL_COLUMN = 2;
const RELIC_COLUMN = 3;
const FRAGMENT_COLUMN = 5;
const EMPTY_COLUMN = 8;
const ROW = 1;

function standingAt(column: number): Game {
  const game = createTestGame([COLLECT_ROOM]);
  standAt({ game, column, row: ROW });
  return game;
}

describe('유물', () => {
  it('유물 위에 서면 줍고 칸이 비며 개수가 하나 는다', () => {
    const game = standingAt(RELIC_COLUMN);
    touchCollectibles(game);
    expect([game.collection.relicCount, cellAt(game.room, { x: RELIC_COLUMN, y: ROW })]).toEqual([
      1,
      '.',
    ]);
  });

  it('아무것도 없는 곳에서는 아무것도 줍지 않는다', () => {
    const game = standingAt(EMPTY_COLUMN);
    touchCollectibles(game);
    expect([game.collection.relicCount, game.collection.healthFragments]).toEqual([0, 0]);
  });

  it('같은 유물을 두 번 줍지 않는다', () => {
    const game = standingAt(RELIC_COLUMN);
    touchCollectibles(game);
    touchCollectibles(game);
    expect(game.collection.relicCount).toBe(1);
  });

  it('세계 전체의 유물 수를 처음에 센다', () => {
    expect(createTestGame([COLLECT_ROOM]).collection.totalRelics).toBe(1);
  });
});

describe('능력 석상', () => {
  it('대시 석상에 서면 대시를 얻고 석상은 그대로 남는다', () => {
    const game = createTestGame([STATUE_ROOM]);
    standAt({ game, column: DASH_STATUE_COLUMN, row: ROW });
    touchCollectibles(game);
    expect([
      game.abilities.hasDash,
      game.abilities.hasWallJump,
      cellAt(game.room, { x: DASH_STATUE_COLUMN, y: ROW }),
    ]).toEqual([true, false, DASH_STATUE_CELL]);
  });

  it('치트로 받은 능력도 석상 앞에 서면 진짜로 얻는다', () => {
    const game = createTestGame([STATUE_ROOM]);
    update(game.abilities, { hasDash: true });
    game.abilities.cheatGranted.add('hasDash');
    standAt({ game, column: DASH_STATUE_COLUMN, row: ROW });
    touchCollectibles(game);
    expect(game.abilities.cheatGranted.has('hasDash')).toBe(false);
  });

  it('벽 점프 석상에 서면 벽 점프를 얻고 알림이 뜬다', () => {
    const game = createTestGame([STATUE_ROOM]);
    standAt({ game, column: WALL_STATUE_COLUMN, row: ROW });
    touchCollectibles(game);
    expect([game.abilities.hasWallJump, game.message.text]).toEqual([
      true,
      '벽 점프를 얻었습니다. 벽에 붙어 미끄러질 때 X로 벽을 찹니다.',
    ]);
  });
});

describe('봉인', () => {
  it('봉인 위에 서면 그 색 봉인을 얻고 알림이 뜬다', () => {
    const game = createTestGame([SEAL_ROOM]);
    standAt({ game, column: SEAL_COLUMN, row: ROW });
    touchCollectibles(game);
    expect([[...game.seals], game.message.text]).toEqual([['red'], '붉은 봉인을 얻었습니다.']);
  });
});

describe('생명 조각', () => {
  it('생명 조각을 주우면 개수만 늘고 최대 체력은 그대로다', () => {
    const game = standingAt(FRAGMENT_COLUMN);
    touchCollectibles(game);
    expect([game.collection.healthFragments, game.maxHp]).toEqual([1, PLAYER.maxHp]);
  });

  it('조각을 네 개 모으면 최대 체력이 한 칸 늘고 체력이 가득 찬다', () => {
    const game = standingAt(FRAGMENT_COLUMN);
    game.collection.healthFragments = HEALTH_FRAGMENTS_PER_HEART - 1;
    game.player.hp = 1;
    touchCollectibles(game);
    expect([game.maxHp, game.player.hp]).toEqual([PLAYER.maxHp + 1, PLAYER.maxHp + 1]);
  });

  it('다시 시작해도 늘어난 최대 체력으로 시작한다', () => {
    const game = standingAt(FRAGMENT_COLUMN);
    game.collection.healthFragments = HEALTH_FRAGMENTS_PER_HEART - 1;
    touchCollectibles(game);
    respawn(game);
    expect(game.player.hp).toBe(PLAYER.maxHp + 1);
  });
});

describe('능력 석상이 남는다', () => {
  it('다시 서도 능력 알림이 되풀이되지 않는다', () => {
    const game = createTestGame([STATUE_ROOM]);
    standAt({ game, column: DASH_STATUE_COLUMN, row: ROW });
    touchCollectibles(game);
    game.screenEffects.hitStopSeconds = 0;
    touchCollectibles(game);
    expect(game.screenEffects.hitStopSeconds).toBe(0);
  });
});
