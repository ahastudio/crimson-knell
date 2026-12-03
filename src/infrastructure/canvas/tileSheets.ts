export const CEMETERY = {
  picture: 'tiles/cemetery',
  columns: 28,
  grassTop: 116,
  dirt: 144,
  grassTuft: 88,
  spikes: 120,
  fill: '#000022',
};
export const CHURCH = {
  picture: 'tiles/church',
  columns: 21,
  slabTop: 210,
  slabMiddle: 231,
  slabBottom: 252,
  stoneBlock: 148,
  fill: '#1b0f2b',
};
export const SWAMP = {
  picture: 'tiles/swamp',
  columns: 21,
  top: 3,
  dirt: 24,
  fill: '#1e211c',
};
export const SWAMP_ROOT = { picture: 'tiles/swamp-root', columns: 3 };
export const CRACK = { picture: 'items/crack', columns: 1 };

export interface TileSheet {
  picture: string;
  columns: number;
}
