import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createInput, pressKey } from '../input/input';
import { PLAYER, TILE_SIZE, WALL_JUMP } from '../shared/constants';
import type { Game, Input, RoomDefinition } from '../shared/types';
import { update } from '../shared/update';
import { updateRunning } from './running';
import { updateWallJump } from './wallJump';

const SHAFT: RoomDefinition = {
  id: 'W',
  name: '벽 통로',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: [
    '#....P.....#',
    '#..........#',
    '#..........#',
    '#..........#',
    '#..........#',
    '#..........#',
    '############',
  ],
};
const STEP = 1 / 60;
const AIR_ROW = 3;
const FALL_SPEED = 300;
const RIGHT_WALL_COLUMN = 11;
const FAR_COLUMNS = 3;

function placeAtWall(game: Game, side: -1 | 1): void {
  const wallX = side < 0 ? TILE_SIZE : RIGHT_WALL_COLUMN * TILE_SIZE - game.player.width;
  update(game.player, { x: wallX, y: AIR_ROW * TILE_SIZE, isOnGround: false });
  game.player.velocityY = FALL_SPEED;
}

function clingingGame(side: -1 | 1, options: { hasWallJump: boolean }): Game {
  const game = createTestGame([SHAFT]);
  placeAtWall(game, side);
  game.abilities.hasWallJump = options.hasWallJump;
  return game;
}

function holding(...codes: string[]): Input {
  const input = createInput();
  for (const code of codes) {
    pressKey(input, code);
  }
  return input;
}

describe('벽 미끄러짐', () => {
  it('벽 점프를 얻었고 벽 쪽을 누르면 낙하 속도가 느려진다', () => {
    const game = clingingGame(-1, { hasWallJump: true });
    updateWallJump({ game, input: holding('ArrowLeft'), deltaSeconds: STEP });
    expect(game.player.velocityY).toBe(WALL_JUMP.slideSpeed);
  });

  it('오른쪽 벽에서도 벽 쪽을 누르면 미끄러진다', () => {
    const game = clingingGame(1, { hasWallJump: true });
    updateWallJump({ game, input: holding('ArrowRight'), deltaSeconds: STEP });
    expect(game.player.velocityY).toBe(WALL_JUMP.slideSpeed);
  });

  it('벽 점프를 얻지 못했으면 속도가 그대로다', () => {
    const game = clingingGame(-1, { hasWallJump: false });
    updateWallJump({ game, input: holding('ArrowLeft'), deltaSeconds: STEP });
    expect(game.player.velocityY).toBe(FALL_SPEED);
  });

  it('벽 반대쪽을 누르고 있으면 미끄러지지 않는다', () => {
    const game = clingingGame(-1, { hasWallJump: true });
    updateWallJump({ game, input: holding('ArrowRight'), deltaSeconds: STEP });
    expect(game.player.velocityY).toBe(FALL_SPEED);
  });

  it('땅에 서 있으면 벽 옆이어도 아무 일도 없다', () => {
    const game = clingingGame(-1, { hasWallJump: true });
    game.player.isOnGround = true;
    updateWallJump({ game, input: holding('ArrowLeft'), deltaSeconds: STEP });
    expect(game.player.velocityY).toBe(FALL_SPEED);
  });

  it('벽에 닿아 있지 않으면 아무 일도 없다', () => {
    const game = clingingGame(-1, { hasWallJump: true });
    game.player.x += FAR_COLUMNS * TILE_SIZE;
    updateWallJump({ game, input: holding('ArrowLeft'), deltaSeconds: STEP });
    expect(game.player.velocityY).toBe(FALL_SPEED);
  });
});

describe('벽 점프', () => {
  it('벽에 붙어 점프를 누르면 벽 반대쪽 위로 튀어 오르고 잠깐 조작이 잠긴다', () => {
    const game = clingingGame(-1, { hasWallJump: true });
    game.player.jumpBufferSeconds = PLAYER.bufferSeconds;
    updateWallJump({ game, input: holding('ArrowLeft'), deltaSeconds: STEP });
    expect([
      game.player.velocityY,
      game.player.velocityX,
      game.player.wallLockSeconds > 0,
      game.player.jumpBufferSeconds,
    ]).toEqual([-PLAYER.jumpSpeed * WALL_JUMP.jumpScale, WALL_JUMP.kickSpeed, true, 0]);
  });

  it('오른쪽 벽에서는 왼쪽으로 튄다', () => {
    const game = clingingGame(1, { hasWallJump: true });
    game.player.jumpBufferSeconds = PLAYER.bufferSeconds;
    updateWallJump({ game, input: holding('ArrowRight'), deltaSeconds: STEP });
    expect(game.player.velocityX).toBe(-WALL_JUMP.kickSpeed);
  });

  it('벽 점프를 얻지 못했으면 점프 입력이 남는다', () => {
    const game = clingingGame(-1, { hasWallJump: false });
    game.player.jumpBufferSeconds = PLAYER.bufferSeconds;
    updateWallJump({ game, input: holding('ArrowLeft'), deltaSeconds: STEP });
    expect(game.player.jumpBufferSeconds).toBe(PLAYER.bufferSeconds);
  });

  it('잠금 시간은 흐르면서 줄어든다', () => {
    const game = clingingGame(-1, { hasWallJump: true });
    game.player.wallLockSeconds = WALL_JUMP.lockSeconds;
    updateWallJump({ game, input: createInput(), deltaSeconds: WALL_JUMP.lockSeconds });
    expect(game.player.wallLockSeconds).toBe(0);
  });
});

describe('벽 점프 직후의 달리기', () => {
  it('잠긴 동안은 방향을 눌러도 달리기가 속도를 바꾸지 않는다', () => {
    const game = clingingGame(-1, { hasWallJump: true });
    game.player.velocityX = WALL_JUMP.kickSpeed;
    game.player.wallLockSeconds = WALL_JUMP.lockSeconds;
    updateRunning({ player: game.player, input: holding('ArrowLeft'), deltaSeconds: STEP });
    expect(game.player.velocityX).toBe(WALL_JUMP.kickSpeed);
  });
});
