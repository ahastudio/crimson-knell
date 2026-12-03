// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser, setUpPage } from '../../../tests/fixtures/browserFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createGameScreen } from './gameScreen';

const FRAME = { time: 16, updates: 2 };
const WIDTH = 1280;
const HEIGHT = 720;

afterEach(() => {
  vi.restoreAllMocks();
});

function screenOnPage(isDevelopment = true): ReturnType<typeof createGameScreen> {
  fakeBrowser();
  return createGameScreen({
    window,
    progress: { loaded: 1, total: 4 },
    now: () => 0,
    isDevelopment,
  });
}

describe('createGameScreen', () => {
  it('게임을 canvas에 그리고 HTML overlay와 developer information을 고친다', () => {
    const screen = screenOnPage();
    const game = createTestGame();
    game.scene = 'loading';
    screen.show(game, FRAME);
    expect([
      document.getElementById('loading-count')?.textContent,
      document.getElementById('developer-information')?.textContent?.includes('update 2x'),
    ]).toEqual(['1/4', true]);
  });

  it('Production 환경에서는 FPS 같은 developer information을 숨긴다', () => {
    const screen = screenOnPage(false);
    const game = createTestGame();
    game.scene = 'loading';
    screen.show(game, FRAME);
    expect(document.getElementById('developer-information')?.textContent).toBe('');
  });

  it('창 크기에 캔버스를 맞추고 보이는 세상 크기를 돌려준다', () => {
    const screen = screenOnPage();
    Object.assign(window, { innerWidth: WIDTH, innerHeight: HEIGHT, devicePixelRatio: 1 });
    const view = screen.fit();
    const canvas = document.getElementById('screen');
    expect([canvas?.getAttribute('width'), view.height]).toEqual([
      String(WIDTH),
      HEIGHT / screen.renderer.zoom,
    ]);
  });

  it('시작 버튼을 누르면 알린다', () => {
    const screen = screenOnPage();
    const handler = vi.fn();
    screen.onStart(handler);
    document.getElementById('start-button')?.click();
    expect(handler).toHaveBeenCalledOnce();
  });

  it('새로 시작 버튼을 누르면 알린다', () => {
    const screen = screenOnPage();
    const handler = vi.fn();
    screen.onNewGame(handler);
    document.getElementById('new-game-button')?.click();
    expect(handler).toHaveBeenCalledOnce();
  });

  it('게임 화면 캔버스가 없으면 알려 준다', () => {
    fakeBrowser();
    document.getElementById('screen')?.remove();
    expect(() => screenOnPageWithoutReset()).toThrow('캔버스(#screen)가 없다');
    setUpPage();
  });
});

function screenOnPageWithoutReset(): ReturnType<typeof createGameScreen> {
  return createGameScreen({
    window,
    progress: { loaded: 0, total: 0 },
    now: () => 0,
    isDevelopment: true,
  });
}
