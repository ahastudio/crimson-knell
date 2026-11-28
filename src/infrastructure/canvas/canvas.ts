export type Picture = CanvasImageSource & { width: number; height: number };

export type DrawingSurface = Pick<
  CanvasRenderingContext2D,
  | 'drawImage'
  | 'fillRect'
  | 'clearRect'
  | 'save'
  | 'restore'
  | 'translate'
  | 'scale'
  | 'setTransform'
  | 'beginPath'
  | 'closePath'
  | 'rect'
  | 'clip'
  | 'moveTo'
  | 'lineTo'
  | 'ellipse'
  | 'fill'
  | 'stroke'
  | 'createRadialGradient'
  | 'fillStyle'
  | 'strokeStyle'
  | 'lineWidth'
  | 'globalAlpha'
  | 'globalCompositeOperation'
  | 'imageSmoothingEnabled'
>;

interface CanvasSize {
  pixelWidth: number;
  pixelHeight: number;
  cssWidth: number;
  cssHeight: number;
}

export function findCanvas(document: Document, id: string): HTMLCanvasElement {
  const canvas = document.getElementById(id);
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error(`캔버스(#${id})가 없다`);
  }
  return canvas;
}

export function surfaceOf(canvas: HTMLCanvasElement): DrawingSurface {
  const surface = canvas.getContext('2d');
  if (surface === null) {
    throw new Error('캔버스 2D 그리기를 쓸 수 없다');
  }
  return surface;
}

export function resizeCanvas(canvas: HTMLCanvasElement, size: CanvasSize): void {
  canvas.width = size.pixelWidth;
  canvas.height = size.pixelHeight;
  canvas.style.width = `${String(size.cssWidth)}px`;
  canvas.style.height = `${String(size.cssHeight)}px`;
}
