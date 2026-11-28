import { createEnemy } from '../enemies/createEnemy';
import { placePlayer } from '../player/player';
import { PLAYER } from '../shared/constants';
import { say } from '../shared/messages';
import type { Game, Room } from '../shared/types';

const ROOM_NAME_SECONDS = 2.2;
const BOSS_WARNING_SECONDS = 3;

function announceRoom(game: Game, room: Room): void {
  if (!game.visitedRoomIds.has(room.id)) {
    say(game.message, room.name, { seconds: ROOM_NAME_SECONDS });
  }
  game.visitedRoomIds.add(room.id);
}

function warnAboutBoss(game: Game, room: Room): void {
  const hasBoss = room.spawns.some((spawn) => spawn.kind === 'angel');
  if (hasBoss && !game.isBossDefeated) {
    say(game.message, '종탑 꼭대기에서 날개 달린 것이 종을 울립니다.', {
      seconds: BOSS_WARNING_SECONDS,
      isQueued: true,
    });
  }
}

export function enterRoom(game: Game, room: Room): void {
  announceRoom(game, room);
  game.room = room;
  const spawns = room.spawns.filter((spawn) => !(spawn.kind === 'angel' && game.isBossDefeated));
  game.enemies = spawns.map((spawn) =>
    createEnemy(spawn, { bossHp: game.bossHp, random: game.random }),
  );
  clearRoomActors(game, room);
}

function clearRoomActors(game: Game, room: Room): void {
  game.shots = [];
  game.effects = [];
  game.debris = [];
  game.player.safePosition = null;
  warnAboutBoss(game, room);
}

export function respawn(game: Game): void {
  enterRoom(game, game.startRoom);
  placePlayer(game.player, game.startPlacement);
  Object.assign(game.player, {
    hp: PLAYER.maxHp,
    invincibleSeconds: PLAYER.respawnInvincibleSeconds,
    attack: null,
    facing: 1,
    hurtSeconds: 0,
    jumpCount: 0,
  });
}
