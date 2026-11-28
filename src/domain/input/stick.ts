import type { Action } from '../shared/types';
import { KEY_BINDINGS } from './keyBindings';

/**
 * 스틱 중심에서 손가락까지의 거리를 스틱 반지름으로 나눈 값이다. 가장자리가 1이다.
 */
export interface StickOffset {
  x: number;
  y: number;
}

const STICK_DEAD_ZONE = 0.4;

const STICK_DIRECTIONS: readonly { action: Action; isActive: (offset: StickOffset) => boolean }[] =
  [
    { action: 'left', isActive: (offset) => offset.x < -STICK_DEAD_ZONE },
    { action: 'right', isActive: (offset) => offset.x > STICK_DEAD_ZONE },
    { action: 'down', isActive: (offset) => offset.y > STICK_DEAD_ZONE },
  ];

export const STICK_KEYS: readonly string[] = STICK_DIRECTIONS.flatMap(
  ({ action }) => KEY_BINDINGS[action],
);

/**
 * 스틱을 민 방향에 해당하는 키를 돌려준다. 가운데 데드 존 안은 아무 키도 아니다.
 */
export function readStickKeys(offset: StickOffset): string[] {
  return STICK_DIRECTIONS.filter(({ isActive }) => isActive(offset)).flatMap(
    ({ action }) => KEY_BINDINGS[action],
  );
}
