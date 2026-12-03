import { createEnemy } from '../enemies/createEnemy';
import { placePlayer } from '../player/player';
import { ENEMY_TYPES, PLAYER } from '../shared/constants';
import { say } from '../shared/messages';
import type { Game, Room, Spawn } from '../shared/types';
import { update } from '../shared/update';

const ROOM_NAME_SECONDS = 2.2;
const BOSS_WARNING_SECONDS = 3;

function announceRoom(game: Game, room: Room): void {
  if (!game.visitedRoomIds.has(room.id)) {
    say({ message: game.message, text: room.name, options: { seconds: ROOM_NAME_SECONDS } });
  }
  game.visitedRoomIds.add(room.id);
}

function warnAboutBoss(game: Game, room: Room): void {
  const hasBoss = room.spawns.some((spawn) => ENEMY_TYPES[spawn.kind].isBoss);
  if (hasBoss && !game.isBossDefeated) {
    say({
      message: game.message,
      text: '종탑 꼭대기에서 날개 달린 것이 종을 울립니다.',
      options: {
        seconds: BOSS_WARNING_SECONDS,
        isQueued: true,
      },
    });
  }
}

function isDefeated({ game, room, spawn }: { game: Game; room: Room; spawn: Spawn }): boolean {
  const isBossGone = ENEMY_TYPES[spawn.kind].isBoss && game.isBossDefeated;
  return isBossGone || (spawn.isGuardian === true && game.defeatedGuardians.has(room.id));
}

export function enterRoom(game: Game, room: Room): void {
  announceRoom(game, room);
  game.room = room;
  placeRoomActors(game, room);
  clearRoomActors(game, room);
}

function placeRoomActors(game: Game, room: Room): void {
  const spawns = room.spawns.filter((spawn) => !isDefeated({ game, room, spawn }));
  game.enemies = spawns.map((spawn) =>
    createEnemy(spawn, { bossHp: game.bossHp, random: game.random }),
  );
  game.movers = room.movers.map((mover) => ({ ...mover }));
}

function clearRoomActors(game: Game, room: Room): void {
  update(game, {
    shots: [],
    effects: [],
    debris: [],
  });
  warnAboutBoss(game, room);
}

export function respawn(game: Game): void {
  const target = game.checkpoint ?? { room: game.startRoom, placement: game.startPlacement };
  enterRoom(game, target.room);
  placePlayer(game.player, target.placement);
  update(game.player, {
    hp: game.maxHp,
    invincibleSeconds: PLAYER.respawnInvincibleSeconds,
    attack: null,
    facing: 1,
    hurtSeconds: 0,
    jumpCount: 0,
  });
}
