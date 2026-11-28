import { describe, expect, it } from 'vitest';
import { PLAYER } from '../shared/constants';
import { createPlayer, placePlayer, playerCenterX } from './player';

const CENTER_X = 40;
const FEET_Y = 64;

describe('주인공', () => {
  it('처음에는 최대 체력으로 오른쪽을 보고 공격 중이 아니다', () => {
    const player = createPlayer();
    expect([player.hp, player.facing, player.attack, player.width, player.height]).toEqual([
      PLAYER.maxHp,
      1,
      null,
      PLAYER.width,
      PLAYER.height,
    ]);
  });

  it('가운데 x와 발 높이에 세우고 속도를 멈춘다', () => {
    const player = { ...createPlayer(), velocityX: CENTER_X, velocityY: FEET_Y };
    placePlayer(player, { centerX: CENTER_X, feetY: FEET_Y });
    expect([
      playerCenterX(player),
      player.y + player.height,
      player.velocityX,
      player.velocityY,
    ]).toEqual([CENTER_X, FEET_Y, 0, 0]);
  });
});
