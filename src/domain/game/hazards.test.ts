import { describe, expect, it } from 'vitest';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import { EFFECTS, PLAYER } from '../shared/constants';
import type { Game, RoomDefinition } from '../shared/types';
import { rememberSafeGround, touchShrine, touchSpikes } from './hazards';

const SPIKE_ROOM: RoomDefinition = {
  id: 'S',
  name: '가시밭',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '.P....^...', '##########'],
};
const SHRINE_ROOM: RoomDefinition = {
  id: 'H',
  name: '석상',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '.P...S....', '##########'],
};
const SAFE_COLUMN = 1;
const NEAR_SPIKE_COLUMN = 5;
const SPIKE_COLUMN = 6;
const SHRINE_COLUMN = 5;
const SAFE_SPOT = { x: 1, y: 2 };

function standingIn(room: RoomDefinition, column: number, row = 1): Game {
  const game = createTestGame([room]);
  standAt(game, column, row);
  return game;
}

describe('안전한 위치', () => {
  it('땅에 서 있고 가시에서 멀면 그 자리를 기억한다', () => {
    const game = standingIn(SPIKE_ROOM, SAFE_COLUMN);
    rememberSafeGround(game);
    expect(game.player.safePosition).toEqual({ x: game.player.x, y: game.player.y });
  });

  it('가시 가까이에서는 기억하지 않는다', () => {
    const game = standingIn(SPIKE_ROOM, NEAR_SPIKE_COLUMN);
    rememberSafeGround(game);
    expect(game.player.safePosition).toBeNull();
  });

  it('공중에서는 기억하지 않는다', () => {
    const game = createTestGame([SPIKE_ROOM]);
    rememberSafeGround(game);
    expect(game.player.safePosition).toBeNull();
  });
});

describe('가시', () => {
  it('가시에 닿으면 다치고 기억한 안전한 위치로 돌아간다', () => {
    const game = standingIn(SPIKE_ROOM, SPIKE_COLUMN);
    game.player.safePosition = SAFE_SPOT;
    touchSpikes(game);
    expect([game.player.hp, game.player.x, game.player.y, game.player.hurtSeconds]).toEqual([
      PLAYER.maxHp - 1,
      SAFE_SPOT.x,
      SAFE_SPOT.y,
      0,
    ]);
  });

  it('기억한 위치가 없으면 그 자리에 두고, 무적인 동안 다시 닿아도 다치지 않는다', () => {
    const game = standingIn(SPIKE_ROOM, SPIKE_COLUMN);
    const startX = game.player.x;
    touchSpikes(game);
    touchSpikes(game);
    expect([game.player.x, game.player.hp]).toEqual([startX, PLAYER.maxHp - 1]);
  });

  it('마지막 체력을 가시에서 잃으면 돌아가지 않고 게임 오버다', () => {
    const game = standingIn(SPIKE_ROOM, SPIKE_COLUMN);
    Object.assign(game.player, { hp: 1, safePosition: SAFE_SPOT });
    touchSpikes(game);
    expect([game.scene, game.player.x === SAFE_SPOT.x]).toEqual(['gameover', false]);
  });

  it('가시에 닿지 않으면 아무 일도 없다', () => {
    const game = standingIn(SPIKE_ROOM, SAFE_COLUMN);
    touchSpikes(game);
    expect(game.player.hp).toBe(PLAYER.maxHp);
  });
});

describe('석상', () => {
  it('석상 앞에 서면 이단 점프를 얻는다', () => {
    const game = standingIn(SHRINE_ROOM, SHRINE_COLUMN);
    touchShrine(game);
    expect([
      game.hasDoubleJump,
      game.hitStopSeconds,
      game.message.text.includes('X를 한 번 더'),
    ]).toEqual([true, EFFECTS.shrineStopSeconds, true]);
  });

  it('멀거나 높이가 다르면 얻지 못한다', () => {
    const far = standingIn(SHRINE_ROOM, SAFE_COLUMN);
    const high = standingIn(SHRINE_ROOM, SHRINE_COLUMN, 0);
    touchShrine(far);
    touchShrine(high);
    expect([far.hasDoubleJump, high.hasDoubleJump]).toEqual([false, false]);
  });

  it('이미 얻었거나 석상이 없는 방이면 아무 일도 없다', () => {
    const owned = standingIn(SHRINE_ROOM, SHRINE_COLUMN);
    owned.hasDoubleJump = true;
    const none = createTestGame();
    [owned, none].forEach(touchShrine);
    expect([owned.hitStopSeconds, none.hasDoubleJump]).toEqual([0, false]);
  });
});
