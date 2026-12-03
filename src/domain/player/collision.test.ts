import { describe, expect, it } from 'vitest';
import { TILE_SIZE } from '../shared/constants';
import type { Player } from '../shared/types';
import { parseRoom } from '../world/rooms';
import { moveHorizontally, moveVertically } from './collision';
import { createPlayer, placePlayer } from './player';

const ROOM = parseRoom({
  id: 'C',
  name: '충돌',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['########', '#......#', '#......#', '#..==..#', '#......#', '#......#', '########'],
});
const LEFT_WALL_EDGE = TILE_SIZE;
const CELLS = { rightWall: 7, floor: 6, platform: 3, platformCenter: 4, open: 2 };
const RIGHT_WALL_EDGE = TILE_SIZE * CELLS.rightWall;
const FLOOR_TOP = TILE_SIZE * CELLS.floor;
const CEILING_BOTTOM = TILE_SIZE;
const PLATFORM_TOP = TILE_SIZE * CELLS.platform;
const PLATFORM_CENTER_X = TILE_SIZE * CELLS.platformCenter;
const OPEN_CENTER_X = TILE_SIZE * CELLS.open;
const STEP = 6;

function playerAt(centerX: number, feetY: number): Player {
  const player = createPlayer();
  placePlayer(player, { centerX, feetY });
  return player;
}

describe('moveHorizontally', () => {
  it('벽이 없으면 그만큼 움직인다', () => {
    const player = playerAt(OPEN_CENTER_X * 2, FLOOR_TOP);
    const startX = player.x;
    moveHorizontally({ room: ROOM, player, distance: STEP });
    expect(player.x).toBe(startX + STEP);
  });

  it('오른쪽 벽에 닿으면 벽 앞에 멈추고 속도를 없앤다', () => {
    const player = { ...playerAt(RIGHT_WALL_EDGE - STEP, FLOOR_TOP), velocityX: 1 };
    moveHorizontally({ room: ROOM, player, distance: STEP });
    expect([player.x + player.width, player.velocityX]).toEqual([RIGHT_WALL_EDGE, 0]);
  });

  it('왼쪽 벽에 닿으면 벽 앞에 멈춘다', () => {
    const player = playerAt(LEFT_WALL_EDGE + createPlayer().width / 2 + STEP / 2, FLOOR_TOP);
    moveHorizontally({ room: ROOM, player, distance: -STEP });
    expect(player.x).toBe(LEFT_WALL_EDGE);
  });

  it('움직이지 않으면 벽을 검사하지 않는다', () => {
    const player = playerAt(OPEN_CENTER_X, FLOOR_TOP);
    const startX = player.x;
    moveHorizontally({ room: ROOM, player, distance: 0 });
    expect(player.x).toBe(startX);
  });
});

describe('moveVertically 아래로', () => {
  it('땅에 떨어지면 땅 위에 서고 속도를 없앤다', () => {
    const player = { ...playerAt(OPEN_CENTER_X, FLOOR_TOP - 1), velocityY: 1 };
    moveVertically({ room: ROOM, player, step: { distance: STEP, isDropping: false } });
    expect([player.y + player.height, player.velocityY, player.isOnGround]).toEqual([
      FLOOR_TOP,
      0,
      true,
    ]);
  });

  it('위에서 내려오면 한쪽 발판에 선다', () => {
    const player = playerAt(PLATFORM_CENTER_X, PLATFORM_TOP);
    moveVertically({ room: ROOM, player, step: { distance: STEP, isDropping: false } });
    expect([player.y + player.height, player.isOnGround]).toEqual([PLATFORM_TOP, true]);
  });

  it('아래 키를 누르고 있으면 한쪽 발판을 지나 내려간다', () => {
    const player = playerAt(PLATFORM_CENTER_X, PLATFORM_TOP);
    moveVertically({ room: ROOM, player, step: { distance: STEP, isDropping: true } });
    expect([player.y + player.height, player.isOnGround]).toEqual([PLATFORM_TOP + STEP, false]);
  });

  it('아래에서 오르면 한쪽 발판을 지나간다', () => {
    const player = playerAt(PLATFORM_CENTER_X, PLATFORM_TOP + STEP);
    moveVertically({ room: ROOM, player, step: { distance: STEP, isDropping: false } });
    expect(player.isOnGround).toBe(false);
  });
});

describe('moveVertically 위로', () => {
  it('천장에 부딪히면 천장 아래에 멈춘다', () => {
    const player = {
      ...playerAt(OPEN_CENTER_X, CEILING_BOTTOM + heightWithMargin()),
      velocityY: -1,
    };
    moveVertically({ room: ROOM, player, step: { distance: -STEP, isDropping: false } });
    expect([player.y, player.velocityY]).toEqual([CEILING_BOTTOM, 0]);
  });

  it('천장이 없으면 그만큼 오른다', () => {
    const player = playerAt(OPEN_CENTER_X, FLOOR_TOP);
    const startY = player.y;
    moveVertically({ room: ROOM, player, step: { distance: -STEP, isDropping: false } });
    expect(player.y).toBe(startY - STEP);
  });
});

function heightWithMargin(): number {
  return createPlayer().height + 2;
}
