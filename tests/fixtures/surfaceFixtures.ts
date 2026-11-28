import { vi } from 'vitest';
import type { DrawingSurface, Picture } from '../../src/infrastructure/canvas/canvas';
import { PICTURE_NAMES } from '../../src/infrastructure/canvas/sprites';
import type { Renderer } from '../../src/infrastructure/canvas/surface';

const FAKE_PICTURE_SIZE = 64;

export function createRecordingSurface(): DrawingSurface {
  const gradient = { addColorStop: vi.fn() };
  return {
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    setTransform: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    createRadialGradient: vi.fn(() => gradient),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    imageSmoothingEnabled: true,
  };
}

export function createFakePicture(size = FAKE_PICTURE_SIZE): Picture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

export function createTestRenderer(): Renderer {
  const pictures = new Map(PICTURE_NAMES.map((name) => [name, createFakePicture()]));
  return {
    surface: createRecordingSurface(),
    pictures,
    zoom: 2,
    flash: { canvas: createFakePicture(), surface: createRecordingSurface() },
  };
}
