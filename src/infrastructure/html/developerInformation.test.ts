import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { computeScreenLayout } from '../canvas/screenLayout';
import {
  createFrameStats,
  describeDeveloperInformation,
  recordFrame,
} from './developerInformation';

const FRAME_MILLISECONDS = 20;
const SAMPLES = 70;
const KEPT_SAMPLES = 61;
const UPDATES = 2;
const DRAW_MILLISECONDS = 0.5;
const LAYOUT = computeScreenLayout({ innerWidth: 1920, innerHeight: 1080, devicePixelRatio: 1 });

const LINE_COUNT = 4;

describe('개발용 정보', () => {
  it('최근 프레임만 남기고 마지막 갱신 수와 그리기 시간을 적는다', () => {
    const stats = createFrameStats();
    for (let index = 0; index < SAMPLES; index += 1) {
      recordFrame(stats, {
        time: index * FRAME_MILLISECONDS,
        updates: UPDATES,
        drawMilliseconds: DRAW_MILLISECONDS,
      });
    }
    expect([stats.times.length, stats.updates, stats.drawMilliseconds]).toEqual([
      KEPT_SAMPLES,
      UPDATES,
      DRAW_MILLISECONDS,
    ]);
  });

  it('FPS, 화면, 장면, 주인공 정보를 네 줄로 보인다', () => {
    const stats = createFrameStats();
    recordFrame(stats, { time: 0, updates: 1, drawMilliseconds: 0 });
    recordFrame(stats, { time: FRAME_MILLISECONDS, updates: 1, drawMilliseconds: 0 });
    const lines = describeDeveloperInformation({
      game: createTestGame(),
      stats,
      screen: {
        layout: LAYOUT,
        pixelRatio: 1,
      },
    }).split('\n');
    expect([
      lines.length,
      lines[0]?.startsWith('FPS 50.0'),
      lines[1]?.includes('zoom 5x'),
      lines[2]?.startsWith('scene play  room F'),
      lines[3]?.includes('hp 5'),
    ]).toEqual([LINE_COUNT, true, true, true, true]);
  });

  it('프레임이 하나뿐이면 FPS는 0이다', () => {
    const stats = createFrameStats();
    recordFrame(stats, { time: 0, updates: 0, drawMilliseconds: 0 });
    expect(
      describeDeveloperInformation({
        game: createTestGame(),
        stats,
        screen: {
          layout: LAYOUT,
          pixelRatio: 1,
        },
      }).startsWith('FPS 0.0  frame 0.00ms'),
    ).toBe(true);
  });

  it('남은 적은 쓰러지지 않은 적만 센다', () => {
    const game = createTestGame();
    addEnemy({ game, kind: 'ghoul' });
    addEnemy({ game, kind: 'cat', overrides: { isDead: true } });
    const text = describeDeveloperInformation({
      game,
      stats: createFrameStats(),
      screen: {
        layout: LAYOUT,
        pixelRatio: 1,
      },
    });
    expect(text.includes('enemies 1')).toBe(true);
  });
});
