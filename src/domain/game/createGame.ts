import { createPlayer } from '../player/player';
import { RELIC_CELL } from '../shared/cellKinds';
import { PLAYER } from '../shared/constants';
import { createMessage } from '../shared/messages';
import type { Game, Room, View } from '../shared/types';
import { countCells } from '../world/cells';
import { findStartPoint } from '../world/rooms';

interface GameOptions {
  rooms: Room[];
  view: View;
  random: () => number;
}

export function createGame(options: GameOptions): Game {
  const start = findStartPoint(options.rooms);
  return {
    rooms: options.rooms,
    room: start.room,
    startRoom: start.room,
    startPlacement: start.placement,
    checkpoint: null,
    defeatedGuardians: new Set(),
    player: createPlayer(),
    enemies: [],
    shots: [],
    effects: [],
    debris: [],
    camera: { x: 0, y: 0 },
    visitedRoomIds: new Set(),
    abilities: {
      hasDoubleJump: false,
      hasDash: false,
      hasWallJump: false,
      cheatGranted: new Set(),
    },
    maxHp: PLAYER.maxHp,
    collection: {
      relicCount: 0,
      totalRelics: countCells(options.rooms, RELIC_CELL),
      healthFragments: 0,
    },
    seals: new Set(),
    isBossDefeated: false,
    bossHp: null,
    isWon: false,
    isCheating: false,
    movers: [],
    winDelaySeconds: 0,
    message: createMessage(),
    scene: 'loading',
    sceneSeconds: 0,
    isHelpOpen: false,
    hasLoadFailed: false,
    screenEffects: { hitStopSeconds: 0, shakeSeconds: 0, fadeLevel: 0 },
    timeSeconds: 0,
    view: options.view,
    random: options.random,
  };
}
