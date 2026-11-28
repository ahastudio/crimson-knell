// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import { pictureUrl } from './sprites';
import { pictureOf, snapToPixel } from './surface';

const QUARTER_AFTER_TWO = 2.25;
const HALF_AFTER_TWO = 2.5;

describe('그리기 바탕', () => {
  it('좌표를 기기 화소에 맞춘다', () => {
    expect(snapToPixel(createTestRenderer(), QUARTER_AFTER_TWO)).toBe(HALF_AFTER_TWO);
  });

  it('불러온 그림을 이름으로 찾는다', () => {
    const renderer = createTestRenderer();
    expect(pictureOf(renderer, 'hero/idle')).toBe(renderer.pictures.get('hero/idle'));
  });

  it('불러오지 않은 그림을 찾으면 알려 준다', () => {
    expect(() => pictureOf(createTestRenderer(), '없는 그림')).toThrow(
      '그림을 불러오지 않았다: 없는 그림',
    );
  });

  it('그림 이름으로 주소를 만든다', () => {
    expect(pictureUrl('hero/idle')).toBe('assets/sprites/hero/idle.png');
  });
});
