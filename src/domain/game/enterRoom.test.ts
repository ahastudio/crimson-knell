import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { PLAYER } from '../shared/constants';
import { itemAt } from '../shared/itemAt';
import type { Game, RoomDefinition } from '../shared/types';
import { update } from '../shared/update';
import { ROOM_DEFINITIONS } from '../world/roomDefinitions';
import { enterRoom, respawn } from './enterRoom';

const BOSS_ROOM_INDEX = ROOM_DEFINITIONS.findIndex((definition) =>
  definition.map.some((line) => line.includes('A')),
);
const GUARDED_ROOM: RoomDefinition = {
  id: 'V',
  name: '중간 보스 방',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['.P.G.s', '######'],
};
const REMEMBERED_HP = 5;
const CHECKPOINT_X = 120;
const CHECKPOINT_Y = 160;

function enteredRoom(index: number, setUp: (game: Game) => void = () => undefined): Game {
  const game = createTestGame([...ROOM_DEFINITIONS]);
  setUp(game);
  enterRoom(game, itemAt(game.rooms, index));
  return game;
}

const MOVED_PIXELS = 30;

describe('enterRoom 움직이는 칸', () => {
  it('방에 들어가면 그 방의 움직이는 발판을 새로 복사해 둔다', () => {
    const game = createTestGame([
      {
        id: 'M',
        name: '움직임',
        area: 'cemetery',
        worldColumn: 0,
        worldRow: 0,
        map: ['P~..', '####'],
      },
    ]);
    const original = game.room.movers[0]?.x;
    (game.movers[0] as { x: number }).x += MOVED_PIXELS;
    enterRoom(game, game.room);
    expect([game.movers.length, game.movers[0]?.x, original]).toEqual([1, original, original]);
  });
});

describe('enterRoom', () => {
  it('처음 들어간 방은 이름을 보이고 다녀간 방으로 적는다', () => {
    const game = enteredRoom(1);
    expect([game.message.text, game.visitedRoomIds.has(game.room.id), game.room]).toEqual([
      game.room.name,
      true,
      itemAt(game.rooms, 1),
    ]);
  });

  it('보스 방에 들어가면 보스를 기억한 체력으로 만들고 경고를 이어 보인다', () => {
    const game = enteredRoom(BOSS_ROOM_INDEX, (setUp) => {
      setUp.bossHp = REMEMBERED_HP;
    });
    expect([
      game.enemies.find((enemy) => enemy.kind === 'angel')?.hp,
      game.message.queue.length,
    ]).toEqual([REMEMBERED_HP, 1]);
  });

  it('보스를 쓰러뜨린 뒤에는 보스가 나오지 않고 경고도 없다', () => {
    const game = enteredRoom(BOSS_ROOM_INDEX, (setUp) => {
      setUp.isBossDefeated = true;
    });
    expect([game.enemies.length, game.message.queue.length]).toEqual([0, 0]);
  });

  it('다시 들어간 방은 이름을 다시 보이지 않고 불덩이와 효과를 비운다', () => {
    const game = createTestGame();
    game.message.text = '';
    game.shots.push({ x: 0, y: 0, velocityX: 0, velocityY: 0, ageSeconds: 0, isDead: false });
    enterRoom(game, game.room);
    expect([game.message.text, game.shots, game.effects, game.debris]).toEqual(['', [], [], []]);
  });
});

describe('respawn', () => {
  it('시작 방의 시작 위치에서 체력을 채워 잠깐 무적으로 되살아난다', () => {
    const game = createTestGame();
    update(game.player, { hp: 1, facing: -1, x: 0 });
    respawn(game);
    expect([
      game.player.hp,
      game.player.invincibleSeconds,
      game.player.facing,
      game.player.x + game.player.width / 2,
    ]).toEqual([PLAYER.maxHp, PLAYER.respawnInvincibleSeconds, 1, game.startPlacement.centerX]);
  });

  it('다친 모습과 점프 횟수도 처음으로 돌린다', () => {
    const game = createTestGame();
    update(game.player, { hurtSeconds: 1, jumpCount: 2 });
    respawn(game);
    expect([game.player.hurtSeconds, game.player.jumpCount]).toEqual([0, 0]);
  });

  it('쉼터를 기억하고 있으면 시작 방이 아니라 그 쉼터에서 되살아난다', () => {
    const game = createTestGame([...ROOM_DEFINITIONS]);
    const room = itemAt(game.rooms, 1);
    game.checkpoint = { room, placement: { centerX: CHECKPOINT_X, feetY: CHECKPOINT_Y } };
    respawn(game);
    expect([game.room.id, game.player.x + game.player.width / 2]).toEqual([room.id, CHECKPOINT_X]);
  });

  it('쓰러뜨린 방의 중간 보스는 다시 나오지 않고 다른 적은 나온다', () => {
    const guarded = createTestGame([GUARDED_ROOM]);
    const before = guarded.enemies.length;
    guarded.defeatedGuardians.add(GUARDED_ROOM.id);
    enterRoom(guarded, guarded.room);
    expect([before, guarded.enemies.map((enemy) => enemy.kind)]).toEqual([2, ['skeleton']]);
  });
});
