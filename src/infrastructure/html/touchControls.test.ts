// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { setUpPage } from '../../../tests/fixtures/browserFixtures';
import { listenTouchControls } from './touchControls';

const STICK_BOX = { left: 0, top: 0, width: 100, height: 100 };
const HALF = 50;
const FINGER = 1;
const OTHER_FINGER = 2;
const FAR_RATIO = 3;
const INSIDE_RATIO = 0.75;
const ALL_STICK_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowDown'];
const START_KEYS = ['KeyZ', 'Enter'];
const ALL_KEYS = [...ALL_STICK_KEYS, 'KeyX', 'KeyZ', 'KeyC', ...START_KEYS, ...START_KEYS];

interface Calls {
  pressed: string[];
  released: string[];
}

interface Touch {
  target?: string;
  id?: number;
  x?: number;
  y?: number;
}

function element(id: string): HTMLElement {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error(`요소가 없다: ${id}`);
  }
  return found;
}

function createEvent(type: string, touch: Touch): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    pointerId: touch.id ?? FINGER,
    clientX: touch.x ?? HALF,
    clientY: touch.y ?? HALF,
  });
}

function fire(type: string, touch: Touch = {}): PointerEvent {
  const event = createEvent(type, touch);
  const target = touch.target === undefined ? document : element(touch.target);
  target.dispatchEvent(event);
  return event;
}

function stubStickBox(): void {
  const box = new DOMRect(STICK_BOX.left, STICK_BOX.top, STICK_BOX.width, STICK_BOX.height);
  vi.spyOn(element('touch-stick'), 'getBoundingClientRect').mockReturnValue(box);
}

function recordKeys(calls: Calls): {
  press: (code: string) => number;
  release: (code: string) => number;
} {
  return {
    press: (code) => calls.pressed.push(code),
    release: (code) => calls.released.push(code),
  };
}

function setUpControls(): Calls {
  setUpPage();
  stubStickBox();
  const calls: Calls = { pressed: [], released: [] };
  listenTouchControls(document, recordKeys(calls));
  return calls;
}

function fireOtherFinger(): void {
  fire('pointerdown', { target: 'touch-stick', id: OTHER_FINGER, x: 0 });
  fire('pointermove', { id: OTHER_FINGER, x: 0 });
  fire('pointerup', { id: OTHER_FINGER });
}

function pushStick(x: number, y: number): void {
  fire('pointerdown', { target: 'touch-stick', x, y });
}

function stickX(): string {
  return element('touch-stick-knob').style.getPropertyValue('--stick-x');
}

function isPressedLook(id: string): boolean {
  return element(id).classList.contains('is-pressed');
}

describe('스틱이 누르는 키', () => {
  it('오른쪽 끝을 누르면 오른쪽 키를 누르고 나머지 방향 키는 뗀다', () => {
    const calls = setUpControls();
    pushStick(STICK_BOX.width, HALF);
    expect([calls.pressed, calls.released]).toEqual([['ArrowRight'], ['ArrowLeft', 'ArrowDown']]);
  });

  it('왼쪽 끝을 누르면 왼쪽 키를 누른다', () => {
    const calls = setUpControls();
    pushStick(0, HALF);
    expect(calls.pressed).toEqual(['ArrowLeft']);
  });

  it('오른쪽 아래를 누르면 오른쪽과 아래 키를 함께 누른다', () => {
    const calls = setUpControls();
    pushStick(STICK_BOX.width, STICK_BOX.height);
    expect(calls.pressed).toEqual(['ArrowRight', 'ArrowDown']);
  });

  it('가운데를 누르면 방향 키를 모두 뗀다', () => {
    const calls = setUpControls();
    pushStick(HALF, HALF);
    expect([calls.pressed, calls.released]).toEqual([[], ALL_STICK_KEYS]);
  });

  it('누른 채 반대쪽으로 끌면 방향이 바뀐다', () => {
    const calls = setUpControls();
    pushStick(STICK_BOX.width, HALF);
    fire('pointermove', { x: 0, y: HALF });
    expect(calls.pressed).toEqual(['ArrowRight', 'ArrowLeft']);
  });
});

describe('스틱을 누른 손가락', () => {
  it('스틱 밖으로 끌어도 계속 따라간다', () => {
    const calls = setUpControls();
    pushStick(HALF, HALF);
    fire('pointermove', { x: STICK_BOX.width * FAR_RATIO, y: HALF });
    expect(calls.pressed).toEqual(['ArrowRight']);
  });

  it('손가락을 떼면 방향 키를 모두 떼고 knob이 가운데로 돌아온다', () => {
    const calls = setUpControls();
    pushStick(STICK_BOX.width, HALF);
    fire('pointerup');
    expect([calls.released.slice(-ALL_STICK_KEYS.length), stickX()]).toEqual([ALL_STICK_KEYS, '0']);
  });

  it('손가락이 취소되어도 방향 키를 떼고 다시 누를 수 있다', () => {
    const calls = setUpControls();
    pushStick(STICK_BOX.width, HALF);
    fire('pointercancel');
    pushStick(0, HALF);
    expect(calls.pressed).toEqual(['ArrowRight', 'ArrowLeft']);
  });

  it('knob은 스틱 가장자리를 넘지 않고, 안쪽에서는 손가락을 그대로 따라간다', () => {
    setUpControls();
    pushStick(STICK_BOX.width * FAR_RATIO, HALF);
    const outside = stickX();
    fire('pointermove', { x: STICK_BOX.width * INSIDE_RATIO, y: HALF });
    expect([outside, stickX()]).toEqual(['1', '0.5']);
  });
});

describe('여러 손가락', () => {
  it('누르는 동안 다른 손가락이 눌러도 무시하고, 다른 손가락의 움직임과 뗌도 무시한다', () => {
    const calls = setUpControls();
    pushStick(STICK_BOX.width, HALF);
    fireOtherFinger();
    expect([calls.pressed, calls.released.length]).toEqual([['ArrowRight'], 2]);
  });

  it('누르는 손가락이 없을 때 움직이거나 떼도 아무 일이 없다', () => {
    const calls = setUpControls();
    fire('pointermove');
    fire('pointerup');
    expect([calls.pressed, calls.released]).toEqual([[], []]);
  });

  it('누르면 브라우저 기본 동작을 막는다', () => {
    setUpControls();
    const event = fire('pointerdown', { target: 'touch-stick' });
    expect(event.defaultPrevented).toBe(true);
  });
});

describe('버튼', () => {
  it('X 버튼은 누르는 동안 X 키를 누르고 눌린 모양이 된다', () => {
    const calls = setUpControls();
    fire('pointerdown', { target: 'touch-jump' });
    expect([calls.pressed, isPressedLook('touch-jump')]).toEqual([['KeyX'], true]);
  });

  it('X 버튼에서 손가락을 떼면 X 키를 떼고 눌린 모양이 사라진다', () => {
    const calls = setUpControls();
    fire('pointerdown', { target: 'touch-jump' });
    fire('pointerup');
    expect([calls.released, isPressedLook('touch-jump')]).toEqual([['KeyX'], false]);
  });

  it('Z 버튼은 누르는 동안 Z 키를 누른다', () => {
    const calls = setUpControls();
    fire('pointerdown', { target: 'touch-attack' });
    expect(calls.pressed).toEqual(['KeyZ']);
  });

  it('C 버튼은 누르는 동안 C 키를 누른다', () => {
    const calls = setUpControls();
    fire('pointerdown', { target: 'touch-dash' });
    expect(calls.pressed).toEqual(['KeyC']);
  });

  it('버튼 두 개를 두 손가락으로 함께 누를 수 있다', () => {
    const calls = setUpControls();
    fire('pointerdown', { target: 'touch-jump', id: FINGER });
    fire('pointerdown', { target: 'touch-attack', id: OTHER_FINGER });
    expect(calls.pressed).toEqual(['KeyX', 'KeyZ']);
  });
});

describe('화면의 시작 버튼', () => {
  it('게임 오버의 다시 시작 버튼은 시작 키(Z, Enter)를 누른다', () => {
    const calls = setUpControls();
    fire('pointerdown', { target: 'restart-button' });
    expect(calls.pressed).toEqual(START_KEYS);
  });

  it('엔딩의 타이틀로 버튼은 시작 키(Z, Enter)를 누른다', () => {
    const calls = setUpControls();
    fire('pointerdown', { target: 'ending-button' });
    expect(calls.pressed).toEqual(START_KEYS);
  });
});

function hideDocument(isHidden: boolean): void {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(isHidden);
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('화면이 가려질 때', () => {
  it('화면이 가려지면 스틱 방향 키와 버튼 키를 모두 뗀다', () => {
    const calls = setUpControls();
    pushStick(STICK_BOX.width, HALF);
    hideDocument(true);
    expect(calls.released.slice(-ALL_KEYS.length)).toEqual(ALL_KEYS);
  });

  it('화면이 가려진 뒤에도 스틱을 다시 눌러 쓸 수 있다', () => {
    const calls = setUpControls();
    pushStick(STICK_BOX.width, HALF);
    hideDocument(true);
    pushStick(0, HALF);
    expect(calls.pressed).toEqual(['ArrowRight', 'ArrowLeft']);
  });

  it('화면이 다시 보일 때는 누르던 키를 그대로 둔다', () => {
    const calls = setUpControls();
    pushStick(STICK_BOX.width, HALF);
    hideDocument(false);
    expect(calls.released.length).toBe(2);
  });
});

describe('크기가 0인 스틱', () => {
  it('크기가 0이어도 knob 위치가 유한한 값이다', () => {
    setUpControls();
    vi.spyOn(element('touch-stick'), 'getBoundingClientRect').mockReturnValue(new DOMRect());
    pushStick(HALF, HALF);
    expect(Number.isFinite(Number(stickX()))).toBe(true);
  });
});

describe('화면 요소', () => {
  it('스틱이나 버튼 요소가 없으면 오류로 알린다', () => {
    setUpPage();
    element('touch-jump').remove();
    const keys = { press: vi.fn(), release: vi.fn() };
    expect(() => listenTouchControls(document, keys)).toThrow('#touch-jump');
  });
});
