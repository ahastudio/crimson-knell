import { HEALTH_FRAGMENTS_PER_HEART, PLAYER } from './constants';
import { say } from './messages';
import type { Game } from './types';

function growHeart(game: Game): void {
  game.maxHp =
    PLAYER.maxHp + Math.floor(game.collection.healthFragments / HEALTH_FRAGMENTS_PER_HEART);
  game.player.hp = game.maxHp;
  say({ message: game.message, text: '생명 조각이 모여 최대 체력이 한 칸 늘었습니다.' });
}

/**
 * 생명 조각을 하나 얻는다. 네 개마다 최대 체력이 한 칸 늘고 체력이 가득 찬다.
 */
export function takeHealthFragment(game: Game): void {
  game.collection.healthFragments += 1;
  if (game.collection.healthFragments % HEALTH_FRAGMENTS_PER_HEART === 0) {
    growHeart(game);
    return;
  }
  say({
    message: game.message,
    text: `생명 조각 ${String(game.collection.healthFragments % HEALTH_FRAGMENTS_PER_HEART)}/${String(HEALTH_FRAGMENTS_PER_HEART)}`,
  });
}

/**
 * 생명 조각을 채워 최대 체력을 한 칸 늘린다. 구역 중간 보스를 쓰러뜨린 보상이다.
 */
export function takeHeart(game: Game): void {
  game.collection.healthFragments +=
    HEALTH_FRAGMENTS_PER_HEART - (game.collection.healthFragments % HEALTH_FRAGMENTS_PER_HEART);
  growHeart(game);
}
