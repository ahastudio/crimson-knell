export type Area = 'cemetery' | 'church' | 'swamp';
export type SealKind = 'red' | 'blue' | 'gold';
export type LeverColor = 'green' | 'purple' | 'orange';
export type EnemyKind = 'skeleton' | 'ghost' | 'cat' | 'ghoul' | 'wizard' | 'angel' | 'spider';
export type EnemyState =
  | 'hidden'
  | 'rise'
  | 'walk'
  | 'idle'
  | 'cast'
  | 'hover'
  | 'wind'
  | 'swoop'
  | 'back';
export type Scene = 'loading' | 'title' | 'play' | 'gameover';
export type Facing = -1 | 1;
type AttackDirection = 'side' | 'down';
export type Action =
  | 'left'
  | 'right'
  | 'down'
  | 'jump'
  | 'attack'
  | 'dash'
  | 'help'
  | 'start'
  | 'cheat';

export interface Point {
  x: number;
  y: number;
}

export interface Box extends Point {
  width: number;
  height: number;
}

export interface Placement {
  centerX: number;
  feetY: number;
}

export interface Spawn extends Placement {
  kind: EnemyKind;
  isGuardian?: boolean;
}

export interface Prop extends Placement {
  picture: string;
}

export interface Room {
  id: string;
  name: string;
  area: Area;
  tint?: string;
  worldColumn: number;
  worldRow: number;
  columns: number;
  rows: number;
  grid: string[][];
  spawns: Spawn[];
  props: Prop[];
  statue: Placement | null;
  start: Placement | null;
  wallHp: number;
  movers: Mover[];
}

export type MoverKind = 'platformX' | 'platformY' | 'flame';

/**
 * 움직이는 발판과 불덩이 함정이다. axis 방향으로 origin에서 origin + range까지 오간다.
 */
export interface Mover extends Box {
  kind: MoverKind;
  axis: 'x' | 'y';
  origin: number;
  range: number;
  speed: number;
  direction: 1 | -1;
}

export interface RoomDefinition {
  id: string;
  name: string;
  area: Area;
  tint?: string;
  worldColumn: number;
  worldRow: number;
  map: readonly string[];
}

export interface Attack {
  elapsedSeconds: number;
  direction: AttackDirection;
  hitEnemies: Set<Enemy>;
  hasHitWall: boolean;
  hasBounced: boolean;
}

export interface Player extends Box {
  velocityX: number;
  velocityY: number;
  facing: Facing;
  isOnGround: boolean;
  coyoteSeconds: number;
  jumpBufferSeconds: number;
  attackBufferSeconds: number;
  attackCooldownSeconds: number;
  jumpCount: number;
  dashSeconds: number;
  dashCooldownSeconds: number;
  hasAirDashed: boolean;
  wallLockSeconds: number;
  hp: number;
  invincibleSeconds: number;
  hurtSeconds: number;
  animationSeconds: number;
  attack: Attack | null;
}

export interface Enemy extends Box {
  kind: EnemyKind;
  hp: number;
  facing: Facing;
  velocityX: number;
  velocityY: number;
  knockbackSeconds: number;
  knockbackSpeed: number;
  flashSeconds: number;
  ageSeconds: number;
  stateSeconds: number;
  state: EnemyState;
  hasFired: boolean;
  homeY: number;
  isDead: boolean;
  isGuardian: boolean;
}

export interface Shot extends Point {
  velocityX: number;
  velocityY: number;
  ageSeconds: number;
  isDead: boolean;
}

export interface Effect extends Point {
  kind: 'burst' | 'spark' | 'ring';
  sheet: string;
  firstFrame: number;
  ageSeconds: number;
}

interface Debris extends Point {
  velocityX: number;
  velocityY: number;
  ageSeconds: number;
}

export interface Message {
  text: string;
  remainingSeconds: number;
  queue: { text: string; seconds: number }[];
}

export interface View {
  width: number;
  height: number;
}

export interface Checkpoint {
  room: Room;
  placement: Placement;
}

export type AbilityFlag = 'hasDoubleJump' | 'hasDash' | 'hasWallJump';

/**
 * 얻은 능력이다. cheatGranted는 Tab 치트가 준 능력이며 저장하지 않는다.
 */
interface Abilities {
  hasDoubleJump: boolean;
  hasDash: boolean;
  hasWallJump: boolean;
  cheatGranted: Set<AbilityFlag>;
}

interface Collection {
  relicCount: number;
  totalRelics: number;
  healthFragments: number;
}

interface ScreenEffects {
  hitStopSeconds: number;
  shakeSeconds: number;
  fadeLevel: number;
}

export interface Game {
  rooms: Room[];
  room: Room;
  startRoom: Room;
  startPlacement: Placement;
  checkpoint: Checkpoint | null;
  defeatedGuardians: Set<string>;
  player: Player;
  enemies: Enemy[];
  shots: Shot[];
  effects: Effect[];
  debris: Debris[];
  camera: Point;
  visitedRoomIds: Set<string>;
  abilities: Abilities;
  maxHp: number;
  collection: Collection;
  seals: Set<SealKind>;
  isBossDefeated: boolean;
  bossHp: number | null;
  isWon: boolean;
  isCheating: boolean;
  movers: Mover[];
  winDelaySeconds: number;
  message: Message;
  scene: Scene;
  sceneSeconds: number;
  isHelpOpen: boolean;
  hasLoadFailed: boolean;
  screenEffects: ScreenEffects;
  timeSeconds: number;
  view: View;
  random: () => number;
}

export interface Input {
  held: Set<string>;
  pressed: Set<string>;
}
