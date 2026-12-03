import manifest from '../../../public/assets/sprites/manifest.json';
import type { EnemyKind } from '../../domain/shared/types';

export interface SpriteSheet {
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
}

export interface Anchor {
  x: number;
  y: number;
}

export const SPRITE_SHEETS: Readonly<Record<string, SpriteSheet>> = manifest;

export function spriteSheetOf(name: string): SpriteSheet {
  const sheet = SPRITE_SHEETS[name];
  if (sheet === undefined) {
    throw new Error(`이미지 칸 정보가 없다: ${name}`);
  }
  return sheet;
}

export const PICTURE_NAMES: readonly string[] = [
  ...Object.keys(SPRITE_SHEETS),
  'backgrounds/cemetery-sky',
  'backgrounds/cemetery-mountains',
  'backgrounds/cemetery-graves',
  'backgrounds/church-walls',
  'backgrounds/swamp-sky',
  'backgrounds/swamp-mid-1',
  'backgrounds/swamp-mid-2',
  'tiles/cemetery',
  'tiles/church',
  'tiles/swamp',
  'tiles/swamp-root',
  'props/dead-tree-1',
  'props/dead-tree-2',
  'props/dead-tree-3',
  'props/gravestone-1',
  'props/gravestone-2',
  'props/gravestone-3',
  'props/gravestone-4',
  'props/bush-large',
  'props/bush-small',
  'props/swamp-plant-1',
  'props/swamp-plant-2',
  'props/swamp-plant-3',
  'props/gravekeeper-statue',
  'items/relic-gem',
  'items/crack',
  'items/health-heart',
  'items/seal-red',
  'items/seal-blue',
  'items/seal-gold',
  'items/rest-lamp',
  'items/statue-dash',
  'items/statue-wall-jump',
  'items/lever-off',
  'items/lever-on',
  'items/lever-on-green',
  'items/lever-on-purple',
  'items/lever-on-orange',
  'items/door-red',
  'items/door-blue',
  'items/door-gold',
  'items/door-green',
  'items/door-purple',
  'items/door-orange',
  'items/barrier',
  'items/bell-door',
];

export function pictureUrl(name: string): string {
  return `assets/sprites/${name}.png`;
}

interface EnemyLook {
  sheet: string;
  anchor: Anchor;
  isDrawnFacingRight: boolean;
}

export const ENEMY_LOOKS: Readonly<Record<EnemyKind, EnemyLook>> = {
  skeleton: { sheet: 'enemies/skeleton-walk', anchor: { x: 22, y: 52 }, isDrawnFacingRight: false },
  ghost: { sheet: 'enemies/ghost', anchor: { x: 18, y: 60 }, isDrawnFacingRight: true },
  spider: { sheet: 'enemies/spider-walk', anchor: { x: 16, y: 21 }, isDrawnFacingRight: false },
  cat: { sheet: 'enemies/hell-cat', anchor: { x: 48, y: 53 }, isDrawnFacingRight: false },
  ghoul: { sheet: 'enemies/burning-ghoul', anchor: { x: 24, y: 60 }, isDrawnFacingRight: false },
  wizard: { sheet: 'enemies/wizard-idle', anchor: { x: 38, y: 66 }, isDrawnFacingRight: true },
  angel: { sheet: 'enemies/angel-fly', anchor: { x: 61, y: 86 }, isDrawnFacingRight: true },
};

interface HeroFrame {
  anchorX: number;
  behind: number;
  ahead: number;
}

export const HERO_FEET_Y = 59;

export type HeroSheet = 'hero/idle' | 'hero/run' | 'hero/jump' | 'hero/attack' | 'hero/hurt';

export const HERO_POSES: Readonly<Record<HeroSheet, readonly HeroFrame[]>> = {
  'hero/idle': [
    { anchorX: 50, behind: 12, ahead: 13 },
    { anchorX: 52, behind: 14, ahead: 13 },
    { anchorX: 52, behind: 14, ahead: 14 },
    { anchorX: 52, behind: 14, ahead: 13 },
  ],
  'hero/run': [
    { anchorX: 46, behind: 15, ahead: 16 },
    { anchorX: 46, behind: 16, ahead: 15 },
    { anchorX: 48, behind: 15, ahead: 14 },
    { anchorX: 48, behind: 16, ahead: 15 },
    { anchorX: 50, behind: 17, ahead: 16 },
    { anchorX: 50, behind: 15, ahead: 14 },
  ],
  'hero/jump': [
    { anchorX: 54, behind: 15, ahead: 16 },
    { anchorX: 56, behind: 17, ahead: 16 },
    { anchorX: 56, behind: 18, ahead: 17 },
    { anchorX: 56, behind: 18, ahead: 17 },
  ],
  'hero/attack': [
    { anchorX: 43, behind: 16, ahead: 16 },
    { anchorX: 42, behind: 15, ahead: 15 },
    { anchorX: 48, behind: 19, ahead: 18 },
    { anchorX: 48, behind: 19, ahead: 18 },
    { anchorX: 48, behind: 19, ahead: 18 },
  ],
  'hero/hurt': [{ anchorX: 41, behind: 19, ahead: 19 }],
};
