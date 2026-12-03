import { describe, expect, it } from 'vitest';
import { TILE_SIZE } from '../shared/constants';
import type { Room } from '../shared/types';
import { arenaBounds } from './arena';

function roomOf(lines: string[]): Room {
  return {
    grid: lines.map((line) => [...line]),
    columns: lines[0]?.length ?? 0,
    rows: lines.length,
  } as Room;
}

const FLOOR_ROW = 4;

describe('arenaBounds', () => {
  it('가운데 열의 천장 아래와 바닥 윗면 높이를 돌려준다', () => {
    const room = roomOf(['###', '#.#', '#.#', '#.#', '###']);
    expect(arenaBounds(room)).toEqual({ topY: TILE_SIZE, floorY: FLOOR_ROW * TILE_SIZE });
  });

  it('칸이 없는 줄은 바위로 본다', () => {
    const room = { ...roomOf(['###', '#.#']), rows: 4 };
    expect(arenaBounds(room)).toEqual({ topY: TILE_SIZE, floorY: 2 * TILE_SIZE });
  });
});
