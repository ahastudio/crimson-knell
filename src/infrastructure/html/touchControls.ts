import { KEY_BINDINGS } from '../../domain/input/keyBindings';
import { readStickKeys, STICK_KEYS, type StickOffset } from '../../domain/input/stick';
import type { Action } from '../../domain/shared/types';

/**
 * 터치로 누르고 떼는 키를 받는 쪽이다. Application Layer의 KeyListener가 이 모양을 채운다.
 */
interface TouchKeys {
  press: (code: string) => unknown;
  release: (code: string) => void;
}

interface PointerHandlers {
  update: (event: PointerEvent) => void;
  end: () => void;
}

interface Tracker {
  pointerId: number | null;
  handlers: PointerHandlers;
}

interface ButtonSpec {
  id: string;
  action: Action;
}

interface StickParts {
  base: HTMLElement;
  knob: HTMLElement;
}

const STICK_ID = 'touch-stick';
const STICK_KNOB_ID = 'touch-stick-knob';
const PRESSED_CLASS = 'is-pressed';
const MIN_STICK_RADIUS_PIXELS = 1;
const TOUCH_BUTTONS: readonly ButtonSpec[] = [
  { id: 'touch-jump', action: 'jump' },
  { id: 'touch-attack', action: 'attack' },
  { id: 'touch-dash', action: 'dash' },
];
const SCREEN_BUTTONS: readonly ButtonSpec[] = [
  { id: 'restart-button', action: 'start' },
  { id: 'ending-button', action: 'start' },
];

function findTouchElement(document: Document, id: string): HTMLElement {
  const element = document.getElementById(id);
  if (element === null) {
    throw new Error(`터치 조작 요소가 없다: #${id}`);
  }
  return element;
}

function startTracking(tracker: Tracker, event: PointerEvent): void {
  if (tracker.pointerId !== null) {
    return;
  }
  event.preventDefault();
  tracker.pointerId = event.pointerId;
  tracker.handlers.update(event);
}

function moveTracking(tracker: Tracker, event: PointerEvent): void {
  if (event.pointerId === tracker.pointerId) {
    tracker.handlers.update(event);
  }
}

function abandonTracking(tracker: Tracker): void {
  tracker.pointerId = null;
  tracker.handlers.end();
}

function stopTracking(tracker: Tracker, event: PointerEvent): void {
  if (event.pointerId === tracker.pointerId) {
    abandonTracking(tracker);
  }
}

/**
 * 다른 앱으로 넘어가면 pointerup을 받지 못할 수 있으므로 화면이 가려질 때 손가락을 놓은 것으로 본다.
 */
function abandonWhenHidden(document: Document, tracker: Tracker): void {
  if (document.hidden) {
    abandonTracking(tracker);
  }
}

function listenPointerEnds(document: Document, tracker: Tracker): void {
  document.addEventListener('pointermove', (event) => moveTracking(tracker, event));
  document.addEventListener('pointerup', (event) => stopTracking(tracker, event));
  document.addEventListener('pointercancel', (event) => stopTracking(tracker, event));
  document.addEventListener('visibilitychange', () => abandonWhenHidden(document, tracker));
}

/**
 * 요소를 누른 손가락 하나만 따라간다. 손가락이 요소 밖으로 나가도 뗄 때까지 이어진다.
 */
function trackPointer(element: HTMLElement, handlers: PointerHandlers): void {
  const tracker: Tracker = { pointerId: null, handlers };
  element.addEventListener('pointerdown', (event) => startTracking(tracker, event));
  listenPointerEnds(element.ownerDocument, tracker);
}

function readOffset(base: HTMLElement, event: PointerEvent): StickOffset {
  const box = base.getBoundingClientRect();
  const radius = Math.max(box.width / 2, MIN_STICK_RADIUS_PIXELS);
  return {
    x: (event.clientX - box.left - radius) / radius,
    y: (event.clientY - box.top - radius) / radius,
  };
}

function clampToCircle(offset: StickOffset): StickOffset {
  const length = Math.hypot(offset.x, offset.y);
  const scale = length > 1 ? 1 / length : 1;
  return { x: offset.x * scale, y: offset.y * scale };
}

function moveKnob(knob: HTMLElement, offset: StickOffset): void {
  const clamped = clampToCircle(offset);
  knob.style.setProperty('--stick-x', String(clamped.x));
  knob.style.setProperty('--stick-y', String(clamped.y));
}

function applyKeys({
  keys,
  codes,
  isDown,
}: {
  keys: TouchKeys;
  codes: readonly string[];
  isDown: (code: string) => boolean;
}): void {
  for (const code of codes) {
    const action = isDown(code) ? 'press' : 'release';
    keys[action](code);
  }
}

function updateStick(context: { parts: StickParts; keys: TouchKeys }, event: PointerEvent): void {
  const offset = readOffset(context.parts.base, event);
  const downKeys = readStickKeys(offset);
  applyKeys({ keys: context.keys, codes: STICK_KEYS, isDown: (code) => downKeys.includes(code) });
  moveKnob(context.parts.knob, offset);
}

function resetStick(context: { parts: StickParts; keys: TouchKeys }): void {
  applyKeys({ keys: context.keys, codes: STICK_KEYS, isDown: () => false });
  moveKnob(context.parts.knob, { x: 0, y: 0 });
}

function listenStick(document: Document, keys: TouchKeys): void {
  const parts = {
    base: findTouchElement(document, STICK_ID),
    knob: findTouchElement(document, STICK_KNOB_ID),
  };
  const context = { parts, keys };
  trackPointer(parts.base, {
    update: (event) => updateStick(context, event),
    end: () => resetStick(context),
  });
}

interface TouchButton {
  element: HTMLElement;
  action: Action;
}

function setButton({
  button,
  keys,
  isDown,
}: {
  button: TouchButton;
  keys: TouchKeys;
  isDown: boolean;
}): void {
  applyKeys({ keys, codes: KEY_BINDINGS[button.action], isDown: () => isDown });
  button.element.classList.toggle(PRESSED_CLASS, isDown);
}

function listenButton(button: TouchButton, keys: TouchKeys): void {
  trackPointer(button.element, {
    update: () => setButton({ button, keys, isDown: true }),
    end: () => setButton({ button, keys, isDown: false }),
  });
}

function listenButtons({
  document,
  specs,
  keys,
}: {
  document: Document;
  specs: readonly ButtonSpec[];
  keys: TouchKeys;
}): void {
  for (const { id, action } of specs) {
    listenButton({ element: findTouchElement(document, id), action }, keys);
  }
}

/**
 * 화면의 스틱과 버튼을 눌렀을 때 키를 누르고 떼게 한다.
 * 스틱은 왼쪽, 오른쪽, 아래 키를 맡고 점프 버튼은 X 키, 공격 버튼은 Z 키와 같다.
 * 게임 오버의 다시 시작 버튼과 엔딩의 타이틀로 버튼은 시작 키(Z, Enter)와 같다.
 */
export function listenTouchControls(document: Document, keys: TouchKeys): void {
  listenStick(document, keys);
  listenButtons({ document, specs: TOUCH_BUTTONS, keys });
  listenButtons({ document, specs: SCREEN_BUTTONS, keys });
}
