import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { PLAYER } from '../shared/constants';
import { itemAt } from '../shared/itemAt';
import type { Game } from '../shared/types';
import { ROOM_DEFINITIONS } from '../world/roomDefinitions';
import { enterRoom, respawn } from './enterRoom';

const BOSS_ROOM_INDEX = 3;
const REMEMBERED_HP = 5;

function enteredRoom(index: number, setUp: (game: Game) => void = () => undefined): Game {
  const game = createTestGame([...ROOM_DEFINITIONS]);
  setUp(game);
  enterRoom(game, itemAt(game.rooms, index));
  return game;
}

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

describe('방을 옮길 때', () => {
  it('이전 방에서 기억한 안전한 위치는 지운다', () => {
    const game = enteredRoom(1, (setUp) => {
      setUp.player.safePosition = { x: 10, y: 20 };
    });
    expect(game.player.safePosition).toBeNull();
  });
});

describe('respawn', () => {
  it('시작 방의 시작 위치에서 체력을 채워 잠깐 무적으로 되살아난다', () => {
    const game = createTestGame();
    Object.assign(game.player, { hp: 1, facing: -1, x: 0 });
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
    Object.assign(game.player, { hurtSeconds: 1, jumpCount: 2 });
    respawn(game);
    expect([game.player.hurtSeconds, game.player.jumpCount]).toEqual([0, 0]);
  });
});
