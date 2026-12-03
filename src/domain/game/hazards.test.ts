import { describe, expect, it } from 'vitest';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import { EFFECTS, PLAYER } from '../shared/constants';
import type { Game, RoomDefinition } from '../shared/types';
import { update } from '../shared/update';
import { touchSpikes, touchStatue } from './hazards';

const SPIKE_ROOM: RoomDefinition = {
  id: 'S',
  name: '가시밭',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '.P....^...', '##########'],
};
const STATUE_ROOM: RoomDefinition = {
  id: 'H',
  name: '석상',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '.P...S....', '##########'],
};
const SAFE_COLUMN = 1;
const SPIKE_COLUMN = 6;
const STATUE_COLUMN = 5;

function standingIn({
  room,
  column,
  row = 1,
}: {
  room: RoomDefinition;
  column: number;
  row?: number;
}): Game {
  const game = createTestGame([room]);
  standAt({ game, column, row });
  return game;
}

describe('가시', () => {
  it('가시에 닿으면 다치고 그 자리에서 한 번 튕기며 무적이 된다', () => {
    const game = standingIn({ room: SPIKE_ROOM, column: SPIKE_COLUMN });
    const startY = game.player.y;
    touchSpikes(game);
    expect([
      game.player.hp,
      game.player.y,
      game.player.velocityY,
      game.player.invincibleSeconds,
      game.room.id,
    ]).toEqual([PLAYER.maxHp - 1, startY, PLAYER.hurtSpeedY, PLAYER.invincibleSeconds, 'S']);
  });

  it('무적인 동안 가시에 닿아도 다치지 않는다', () => {
    const game = standingIn({ room: SPIKE_ROOM, column: SPIKE_COLUMN });
    update(game.player, { invincibleSeconds: 1 });
    touchSpikes(game);
    expect([game.player.hp, game.player.velocityY]).toEqual([PLAYER.maxHp, 0]);
  });

  it('튕긴 뒤 무적인 동안 다시 닿아도 한 번만 다친다', () => {
    const game = standingIn({ room: SPIKE_ROOM, column: SPIKE_COLUMN });
    touchSpikes(game);
    touchSpikes(game);
    expect(game.player.hp).toBe(PLAYER.maxHp - 1);
  });

  it('마지막 체력을 가시에서 잃으면 게임 오버다', () => {
    const game = standingIn({ room: SPIKE_ROOM, column: SPIKE_COLUMN });
    update(game.player, { hp: 1 });
    touchSpikes(game);
    expect(game.scene).toBe('gameover');
  });

  it('가시에 닿지 않으면 아무 일도 없다', () => {
    const game = standingIn({ room: SPIKE_ROOM, column: SAFE_COLUMN });
    touchSpikes(game);
    expect(game.player.hp).toBe(PLAYER.maxHp);
  });
});

describe('석상', () => {
  it('석상 앞에 서면 이단 점프를 얻는다', () => {
    const game = standingIn({ room: STATUE_ROOM, column: STATUE_COLUMN });
    touchStatue(game);
    expect([
      game.abilities.hasDoubleJump,
      game.screenEffects.hitStopSeconds,
      game.message.text.includes('X를 한 번 더'),
    ]).toEqual([true, EFFECTS.statueStopSeconds, true]);
  });

  it('치트로 받은 이단 점프도 석상 앞에 서면 진짜로 얻는다', () => {
    const game = standingIn({ room: STATUE_ROOM, column: STATUE_COLUMN });
    game.abilities.hasDoubleJump = true;
    game.abilities.cheatGranted.add('hasDoubleJump');
    touchStatue(game);
    expect(game.abilities.cheatGranted.has('hasDoubleJump')).toBe(false);
  });

  it('멀거나 높이가 다르면 얻지 못한다', () => {
    const far = standingIn({ room: STATUE_ROOM, column: SAFE_COLUMN });
    const high = standingIn({ room: STATUE_ROOM, column: STATUE_COLUMN, row: 0 });
    touchStatue(far);
    touchStatue(high);
    expect([far.abilities.hasDoubleJump, high.abilities.hasDoubleJump]).toEqual([false, false]);
  });

  it('이미 얻었거나 석상이 없는 방이면 아무 일도 없다', () => {
    const owned = standingIn({ room: STATUE_ROOM, column: STATUE_COLUMN });
    owned.abilities.hasDoubleJump = true;
    const none = createTestGame();
    [owned, none].forEach(touchStatue);
    expect([owned.screenEffects.hitStopSeconds, none.abilities.hasDoubleJump]).toEqual([0, false]);
  });
});
