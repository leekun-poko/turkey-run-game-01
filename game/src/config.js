// Gobble & Run — tuning constants in one place, so the chase stays fair:
// the farmer is quick, but never quite as quick as a turkey that means it.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const HUD_H = 64;

export const PLAYER = {
  radius: 20,
  walkSpeed: 238,
  dashSpeed: 455,
  dashSeconds: 0.18,
  dashCooldown: 1.5,
  decoyCooldown: 6,
  invulnerableSeconds: 1.3,
  startHearts: 3,
};

export const FARMER = {
  radius: 22,
  patrolSpeed: 102,
  searchSpeed: 158,
  chaseSpeed: 216,
  visionRange: 305,
  catchDistance: 36,
  loseSightSeconds: 1.6,
  searchLookSeconds: 2.1,
  decoySeconds: 2.6,
};

export const COOK = {
  throwEvery: 2.35,
  telegraphSeconds: 0.62,
  knifeSpeed: 395,
  knifeRadius: 10,
  range: 560,
};

export const SCORE = {
  corn: 100,
  closeCall: 25,
  stageClear: 500,
  heartBonus: 150,
  secondBonus: 4,
};

export const STAGE_COUNT = 3;
