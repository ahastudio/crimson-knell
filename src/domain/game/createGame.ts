import { createPlayer } from '../player/player';
import { createMessage } from '../shared/messages';
import type { Game, Room, View } from '../shared/types';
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
    player: createPlayer(),
    enemies: [],
    shots: [],
    effects: [],
    debris: [],
    camera: { x: 0, y: 0 },
    visitedRoomIds: new Set(),
    hasDoubleJump: false,
    isBossDefeated: false,
    bossHp: null,
    isWon: false,
    winDelaySeconds: 0,
    message: createMessage(),
    scene: 'loading',
    sceneSeconds: 0,
    isHelpOpen: false,
    hitStopSeconds: 0,
    shakeSeconds: 0,
    fadeLevel: 0,
    timeSeconds: 0,
    view: options.view,
    random: options.random,
  };
}
