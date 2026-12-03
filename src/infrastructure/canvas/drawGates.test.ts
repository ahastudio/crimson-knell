// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import { GATE_CELL_DRAWERS } from './drawGates';
import { createSpot } from './tileSpot';

const ORIGIN = { x: 0, y: 0 };
const CELL = { x: 1, y: 1 };

const EXPECTED: ReadonlyArray<readonly [string, string]> = [
  ['1', 'items/door-red'],
  ['2', 'items/door-blue'],
  ['3', 'items/door-gold'],
  ['4', 'items/door-green'],
  ['l', 'items/lever-off'],
  ['L', 'items/lever-on-green'],
  ['D', 'items/barrier'],
  ['H', 'items/bell-door'],
];

function drawnPicture(cell: string): unknown {
  const renderer = createTestRenderer();
  GATE_CELL_DRAWERS[cell]?.(
    renderer,
    createSpot({ game: createTestGame(), camera: ORIGIN, cell: CELL }),
  );
  const call = vi.mocked(renderer.surface.drawImage).mock.calls[0];
  return call?.[0] === undefined
    ? undefined
    : [...renderer.pictures].find(([, picture]) => picture === call[0])?.[0];
}

describe('문과 레버 그리기', () => {
  it.each(EXPECTED)('칸 %s는 이미지 %s을 그린다', (cell, name) => {
    expect(drawnPicture(cell)).toBe(name);
  });

  it('레버 여섯 모양 모두 그리는 함수가 있다', () => {
    expect(
      ['l', 'm', 'n', 'L', 'M', 'N'].every((cell) => GATE_CELL_DRAWERS[cell] !== undefined),
    ).toBe(true);
  });
});
