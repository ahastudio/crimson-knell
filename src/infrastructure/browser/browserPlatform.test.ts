// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser, runScheduledFrames } from '../../../tests/fixtures/browserFixtures';
import { createBrowserPlatform } from './browserPlatform';

const FRAME_MILLISECONDS = { first: 16, second: 33 };
const FRAME_TIMES = [FRAME_MILLISECONDS.first, FRAME_MILLISECONDS.second];

afterEach(() => {
  vi.restoreAllMocks();
});

function sendKey(type: string, code: string): KeyboardEvent {
  const event = new KeyboardEvent(type, { code, cancelable: true });
  window.dispatchEvent(event);
  return event;
}

function listenWithDownCaptured(releaseAll: () => void = vi.fn()): string[] {
  fakeBrowser();
  const released: string[] = [];
  createBrowserPlatform({ window, random: Math.random, isDevelopment: true }).listenKeys({
    press: (code) => code === 'ArrowDown',
    release: (code) => released.push(code),
    releaseAll,
  });
  return released;
}

function hideDocument(hidden: boolean): void {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden);
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('createBrowserPlatform', () => {
  it('애니메이션 프레임마다 알리고 다음 프레임을 다시 예약한다', () => {
    const browser = fakeBrowser();
    const times: number[] = [];
    createBrowserPlatform({
      window,
      random: Math.random,
      isDevelopment: true,
    }).requestFrames((time) => times.push(time));
    runScheduledFrames(browser, FRAME_TIMES);
    expect([times, browser.frames.length]).toEqual([FRAME_TIMES, FRAME_TIMES.length + 1]);
  });

  it('게임이 쓰는 키는 브라우저 기본 동작을 막고, 뗀 키도 알린다', () => {
    const released = listenWithDownCaptured();
    const prevented = [sendKey('keydown', 'ArrowDown'), sendKey('keydown', 'KeyA')].map(
      (event) => event.defaultPrevented,
    );
    sendKey('keyup', 'ArrowDown');
    expect([prevented, released]).toEqual([[true, false], ['ArrowDown']]);
  });

  it('화면의 점프 버튼을 누르면 터치 조작이 키를 누른다', () => {
    fakeBrowser();
    const press = vi.fn();
    createBrowserPlatform({
      window,
      random: Math.random,
      isDevelopment: true,
    }).listenTouchControls({ press, release: vi.fn(), releaseAll: vi.fn() });
    document
      .getElementById('touch-jump')
      ?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
    expect(press).toHaveBeenCalledWith('KeyX');
  });

  it('창 크기가 바뀌면 알린다', () => {
    fakeBrowser();
    const handler = vi.fn();
    createBrowserPlatform({ window, random: Math.random, isDevelopment: true }).onResize(handler);
    window.dispatchEvent(new Event('resize'));
    expect(handler).toHaveBeenCalledOnce();
  });

  it('창이 포커스를 잃거나 숨겨지면 모든 키를 뗀 것으로 알리고, 다시 보일 때는 알리지 않는다', () => {
    const releaseAll = vi.fn();
    listenWithDownCaptured(releaseAll);
    window.dispatchEvent(new Event('blur'));
    [true, false].forEach(hideDocument);
    expect(releaseAll).toHaveBeenCalledTimes(2);
  });
});
