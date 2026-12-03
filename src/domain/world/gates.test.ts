import { describe, expect, it } from 'vitest';
import type { Room } from '../shared/types';
import { clearAllCells, clearCellEverywhere } from './gates';
import { parseRoom } from './rooms';

const GATE = '4';
const TWO_GATES = 2;
const THREE_GATES = 3;

function roomOf(id: string, map: readonly string[]): Room {
  return parseRoom({ id, name: id, area: 'cemetery', worldColumn: 0, worldRow: 0, map });
}

function linesOf(room: Room): string[] {
  return room.grid.map((line) => line.join(''));
}

describe('문 비우기', () => {
  it('한 방에서 같은 기호의 칸만 모두 비우고 비운 수를 돌려준다', () => {
    const room = roomOf('F', ['4.4', '#.#']);
    expect([clearAllCells(room, GATE), linesOf(room)]).toEqual([TWO_GATES, ['...', '#.#']]);
  });

  it('모든 방에서 같은 기호를 비우고 비운 수를 모두 더한다', () => {
    const rooms = [roomOf('A', ['4.4']), roomOf('B', ['.4.'])];
    expect([clearCellEverywhere(rooms, GATE), linesOf(rooms[1] ?? roomOf('Z', []))]).toEqual([
      THREE_GATES,
      ['...'],
    ]);
  });
});
