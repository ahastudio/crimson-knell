export type Area = 'cemetery' | 'church';
export type EnemyKind = 'skeleton' | 'ghost' | 'cat' | 'ghoul' | 'wizard' | 'angel';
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
export type Action = 'left' | 'right' | 'down' | 'jump' | 'attack' | 'help' | 'start';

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
}

export interface Prop extends Placement {
  picture: string;
}

export interface Room {
  id: string;
  name: string;
  area: Area;
  worldColumn: number;
  worldRow: number;
  columns: number;
  rows: number;
  grid: string[][];
  spawns: Spawn[];
  props: Prop[];
  shrine: Placement | null;
  start: Placement | null;
  wallHp: number;
}

export interface RoomDefinition {
  id: string;
  name: string;
  area: Area;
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
  hp: number;
  invincibleSeconds: number;
  hurtSeconds: number;
  animationSeconds: number;
  safePosition: Point | null;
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

export interface Game {
  rooms: Room[];
  room: Room;
  startRoom: Room;
  startPlacement: Placement;
  player: Player;
  enemies: Enemy[];
  shots: Shot[];
  effects: Effect[];
  debris: Debris[];
  camera: Point;
  visitedRoomIds: Set<string>;
  hasDoubleJump: boolean;
  isBossDefeated: boolean;
  bossHp: number | null;
  isWon: boolean;
  winDelaySeconds: number;
  message: Message;
  scene: Scene;
  sceneSeconds: number;
  isHelpOpen: boolean;
  hitStopSeconds: number;
  shakeSeconds: number;
  fadeLevel: number;
  timeSeconds: number;
  view: View;
  random: () => number;
}

export interface Input {
  held: Set<string>;
  pressed: Set<string>;
}
