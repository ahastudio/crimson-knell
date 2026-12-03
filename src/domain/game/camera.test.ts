import { describe, expect, it } from 'vitest';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import { CAMERA, TILE_SIZE } from '../shared/constants';
import type { Game, RoomDefinition } from '../shared/types';
import { cameraTarget, followCamera, snapCamera } from './camera';

const WIDE_COLUMNS = 60;
const WIDE_ROWS = 20;
const WIDE: RoomDefinition = {
  id: 'W',
  name: '넓은 방',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: [
    'P'.padEnd(WIDE_COLUMNS, '.'),
    ...Array.from({ length: WIDE_ROWS }, () => '.'.repeat(WIDE_COLUMNS)),
  ],
};
const MIDDLE_COLUMN = 30;
const MIDDLE_ROW = 10;

function gameInMiddle(): Game {
  const game = createTestGame([WIDE]);
  standAt({ game, column: MIDDLE_COLUMN, row: MIDDLE_ROW });
  return game;
}

describe('카메라 목표', () => {
  it('방이 화면보다 좁으면 방을 가운데에 둔다', () => {
    const game = createTestGame();
    expect(cameraTarget(game).x).toBe((game.room.columns * TILE_SIZE - game.view.width) / 2);
  });

  it('넓은 방에서는 주인공 앞쪽을 미리 본다', () => {
    const game = gameInMiddle();
    expect(cameraTarget(game).x).toBe(
      game.player.x + game.player.width / 2 - game.view.width / 2 + CAMERA.lookAheadPixels,
    );
  });

  it('방 끝을 넘어가지 않는다', () => {
    const game = createTestGame([WIDE]);
    standAt({ game, column: 0, row: 0 });
    expect(cameraTarget(game)).toEqual({ x: 0, y: 0 });
  });
});

describe('카메라 움직임', () => {
  it('바로 맞추면 목표에 놓인다', () => {
    const game = gameInMiddle();
    snapCamera(game);
    expect(game.camera).toEqual(cameraTarget(game));
  });

  it('따라가면 목표 쪽으로 다가가되 한 번에 닿지는 않는다', () => {
    const game = gameInMiddle();
    followCamera(game, 1);
    expect([game.camera.x > 0, game.camera.x < cameraTarget(game).x]).toEqual([true, true]);
  });
});
