// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import { drawSprite, type SpriteDrawing } from './drawSprite';
import { SPRITE_SHEETS } from './sprites';

const SHEET = 'hero/run';
const FRAME_WIDTH = SPRITE_SHEETS[SHEET]?.frameWidth ?? 0;
const FRAME_HEIGHT = SPRITE_SHEETS[SHEET]?.frameHeight ?? 0;
const POSITION = { x: 100, y: 80 };
const ANCHOR = { x: 40, y: 59 };
const FRAME = 2;

function drawing(overrides: Partial<SpriteDrawing>): SpriteDrawing {
  return {
    sheet: SHEET,
    frame: FRAME,
    position: POSITION,
    anchor: ANCHOR,
    isMirrored: false,
    isFlashing: false,
    ...overrides,
  };
}

describe('drawSprite', () => {
  it('기준점이 위치에 오도록 칸 하나를 그린다', () => {
    const renderer = createTestRenderer();
    drawSprite(renderer, drawing({}));
    expect(vi.mocked(renderer.surface.drawImage).mock.calls[0]?.slice(1)).toEqual([
      FRAME * FRAME_WIDTH,
      0,
      FRAME_WIDTH,
      FRAME_HEIGHT,
      POSITION.x - ANCHOR.x,
      POSITION.y - ANCHOR.y,
      FRAME_WIDTH,
      FRAME_HEIGHT,
    ]);
  });

  it('뒤집으면 기준점도 반대편에서 재고 좌우를 뒤집어 그린다', () => {
    const renderer = createTestRenderer();
    drawSprite(renderer, drawing({ isMirrored: true }));
    expect([
      vi.mocked(renderer.surface.translate).mock.calls[0],
      vi.mocked(renderer.surface.scale).mock.calls[0],
    ]).toEqual([
      [POSITION.x - (FRAME_WIDTH - ANCHOR.x) + FRAME_WIDTH, POSITION.y - ANCHOR.y],
      [-1, 1],
    ]);
  });

  it('번쩍이면 칸을 하얗게 칠한 이미지로 그린다', () => {
    const renderer = createTestRenderer();
    drawSprite(renderer, drawing({ isFlashing: true }));
    expect([
      vi.mocked(renderer.flash.surface.fillRect).mock.calls.length,
      vi.mocked(renderer.surface.drawImage).mock.calls[0]?.[0],
    ]).toEqual([1, renderer.flash.canvas]);
  });

  it('칸 번호는 이미지 범위 안으로 맞춘다', () => {
    const renderer = createTestRenderer();
    drawSprite(renderer, drawing({ frame: FRAME_WIDTH }));
    const lastFrame = (SPRITE_SHEETS[SHEET]?.frameCount ?? 1) - 1;
    expect(vi.mocked(renderer.surface.drawImage).mock.calls[0]?.[1]).toBe(lastFrame * FRAME_WIDTH);
  });

  it('칸 정보가 없는 이미지는 알려 준다', () => {
    expect(() => drawSprite(createTestRenderer(), drawing({ sheet: '없는 이미지' }))).toThrow(
      '이미지 칸 정보가 없다: 없는 이미지',
    );
  });
});
