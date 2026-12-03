import {
  BELL_DOOR_CELL,
  DASH_BARRIER_CELL,
  DOOR_CELLS,
  LEVER_CELLS,
} from '../../domain/shared/cellKinds';
import { drawSpotPicture } from './drawSpotPicture';
import type { Renderer } from './surface';
import type { TileSpot } from './tileSpot';

type SpotDrawer = (renderer: Renderer, spot: TileSpot) => void;

const DOOR_DRAWERS = Object.entries(DOOR_CELLS).map(
  ([cell, kind]) => [cell, drawSpotPicture(`items/door-${kind}`)] as const,
);
const GATE_DRAWERS = [...LEVER_CELLS.values()].map(
  (lever) => [lever.gateCell, drawSpotPicture(`items/door-${lever.color}`)] as const,
);
const LEVER_DRAWERS = [...LEVER_CELLS].flatMap(([leverCell, lever]) => [
  [leverCell, drawSpotPicture('items/lever-off')] as const,
  [lever.onCell, drawSpotPicture(`items/lever-on-${lever.color}`)] as const,
]);

/**
 * 봉인된 문, 레버 문, 레버(꺼진 것과 켜진 것), 대시로 부수는 수정 장벽, 종탑 문 칸을 이미지로 그린다.
 */
export const GATE_CELL_DRAWERS: Readonly<Record<string, SpotDrawer>> = {
  ...Object.fromEntries([...DOOR_DRAWERS, ...GATE_DRAWERS, ...LEVER_DRAWERS]),
  [DASH_BARRIER_CELL]: drawSpotPicture('items/barrier'),
  [BELL_DOOR_CELL]: drawSpotPicture('items/bell-door'),
};
