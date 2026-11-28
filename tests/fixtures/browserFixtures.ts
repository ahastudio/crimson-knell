import { vi } from 'vitest';
import page from '../../index.html?raw';
import { createRecordingSurface } from './surfaceFixtures';

export interface FakeBrowser {
  frames: FrameRequestCallback[];
}

export function setUpPage(): void {
  document.documentElement.innerHTML = page.replace(/^<!doctype html>/i, '');
}

function loadImagesInstantly(): void {
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true,
    set(this: HTMLImageElement) {
      queueMicrotask(() => this.dispatchEvent(new Event('load')));
    },
  });
}

function stubCanvas(): void {
  // jsdom에는 캔버스 2D가 없다. 게임 코드는 DrawingSurface에 있는 것만 쓰므로 기록용 표면으로 대신한다.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () => createRecordingSurface() as unknown as CanvasRenderingContext2D,
  );
}

function stubBrowser(frames: FrameRequestCallback[]): void {
  stubCanvas();
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => frames.push(callback));
  loadImagesInstantly();
}

export function fakeBrowser(): FakeBrowser {
  const frames: FrameRequestCallback[] = [];
  setUpPage();
  stubBrowser(frames);
  return { frames };
}

export function runScheduledFrames(browser: FakeBrowser, times: readonly number[]): void {
  times.forEach((time, index) => {
    browser.frames[index]?.(time);
  });
}
