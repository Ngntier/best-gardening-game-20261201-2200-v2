// Petal & Plow — configuration: crops, season, economy and palette.
// One clear job: every tunable number and colour lives here, nowhere else.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const SEASON_NAME = 'SPRING';
export const SEASON_DAYS = 14;
export const GOAL_COINS = 150;

// Beds: two rows of four. Each bed is a plot of soil with its own moisture.
export const BED_COLS = 4;
export const BED_ROWS = 2;
export const BED_W = 168;
export const BED_H = 148;
export const BED_GAP_X = 18;
export const BED_GAP_Y = 20;
export const BEDS_X = 268;
export const BEDS_Y = 118;

// Crops: growDays is how many watered dawns a seed needs to be ready.
// price is the per-unit order value; seedPrice is what a seed costs at the stall.
export const CROPS = {
  radish: {
    name: 'Radish', key: 'radish', growDays: 2, price: 6, seedPrice: 2,
    sprout: '#7ed957', leaf: '#3fae4a', fruit: '#e84a6b', fruitDark: '#c22e50',
    blurb: 'Fast & punchy',
  },
  carrot: {
    name: 'Carrot', key: 'carrot', growDays: 3, price: 9, seedPrice: 3,
    sprout: '#8fd94f', leaf: '#2f9e44', fruit: '#ff8c2e', fruitDark: '#e06e00',
    blurb: 'Steady earner',
  },
  sunflower: {
    name: 'Sunflower', key: 'sunflower', growDays: 4, price: 12, seedPrice: 4,
    sprout: '#a5d84f', leaf: '#3d8b37', fruit: '#ffd23e', fruitDark: '#8a5a19',
    blurb: 'Bees love it',
  },
  pumpkin: {
    name: 'Pumpkin', key: 'pumpkin', growDays: 5, price: 18, seedPrice: 6,
    sprout: '#9ccc4f', leaf: '#2e7d32', fruit: '#ff7a1a', fruitDark: '#c85a00',
    blurb: 'Slow, big pay',
  },
};
export const CROP_KEYS = ['radish', 'carrot', 'sunflower', 'pumpkin'];

// Water: a full can holds 120; one watering pours 60 into a bed.
// A bed needs moisture >= 25 at dawn to grow that day; each dawn dries it by 25,
// so one good watering covers two dawns of growth.
export const CAN_CAPACITY = 120;
export const POUR_AMOUNT = 60;
export const GROW_MOISTURE = 25;
export const DRY_PER_DAY = 25;
export const MAX_ORDERS = 3;

// Palette: warm soil, leaf green, cream panels, ink text.
export const PALETTE = {
  sky: '#bfe8d9',
  grass: '#8fce6e',
  grassDark: '#6db352',
  soil: '#7a5230',
  soilDark: '#5d3d22',
  soilWet: '#4e3a24',
  panel: '#fff8e7',
  panelEdge: '#e8d9ae',
  ink: '#2b2118',
  inkSoft: '#6b5a44',
  gold: '#ffb703',
  goldDark: '#d98e00',
  red: '#e63946',
  blue: '#2a9d8f',
  white: '#ffffff',
};

export const STAR_THRESHOLDS = [60, 110, 150];
