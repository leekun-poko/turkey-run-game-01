// The three places the escape crosses, each with its own ground, obstacles,
// hiding spots, hazards and patrol route. One clear job: describe the world;
// the chase itself lives in farmer.js and the drawing in render.js.
import { makeRandom, between } from './random.js';

// A solid is a rectangle things cannot walk through: {x, y, w, h, kind}.
// A hide zone is a rectangle that hides a still turkey: {x, y, w, h, kind}.
export function buildStage(index, seed) {
  const rand = makeRandom(seed * 977 + index * 131 + 17);
  const stages = [farmyard, harvestKitchen, dawnForest];
  const stage = stages[index](rand);
  stage.index = index;
  return stage;
}

function farmyard(rand) {
  return {
    name: 'Stage 1 · Miller Farmyard',
    shortName: 'FARMYARD',
    sky: 'dawn',
    start: { x: 120, y: 560 },
    gate: { x: 1172, y: 118, w: 76, h: 96, label: 'TO THE WOODS' },
    cornNeeded: 5,
    corn: scatterCorn(rand, [
      { x: 330, y: 210 }, { x: 620, y: 470 }, { x: 880, y: 200 },
      { x: 1040, y: 520 }, { x: 520, y: 130 },
    ]),
    solids: [
      { x: 210, y: 300, w: 150, h: 34, kind: 'fence' },
      { x: 470, y: 560, w: 170, h: 34, kind: 'fence' },
      { x: 760, y: 330, w: 150, h: 34, kind: 'fence' },
      { x: 980, y: 96, w: 34, h: 150, kind: 'fenceV' },
      { x: 60, y: 96, w: 300, h: 120, kind: 'barn' },
    ],
    hides: [
      { x: 400, y: 380, w: 92, h: 62, kind: 'hay', label: 'HAY' },
      { x: 880, y: 560, w: 92, h: 62, kind: 'hay', label: 'HAY' },
      { x: 640, y: 150, w: 92, h: 62, kind: 'hay', label: 'HAY' },
    ],
    ovens: [],
    hasCook: false,
    cookPost: null,
    waypoints: [
      { x: 640, y: 180 }, { x: 1060, y: 300 }, { x: 860, y: 600 },
      { x: 380, y: 620 }, { x: 180, y: 330 }, { x: 560, y: 330 },
    ],
    farmerStart: { x: 700, y: 240 },
    pumpkins: scatter(rand, 9, 90, 660),
    banner: 'The farmer wants a centrepiece. Be somewhere else.',
  };
}

function harvestKitchen(rand) {
  return {
    name: 'Stage 2 · The Harvest Kitchen',
    shortName: 'KITCHEN',
    sky: 'kitchen',
    start: { x: 110, y: 610 },
    gate: { x: 1172, y: 560, w: 76, h: 96, label: 'BACK DOOR' },
    cornNeeded: 6,
    corn: scatterCorn(rand, [
      { x: 300, y: 160 }, { x: 560, y: 300 }, { x: 840, y: 150 },
      { x: 1060, y: 340 }, { x: 430, y: 560 }, { x: 900, y: 600 },
    ]),
    solids: [
      { x: 180, y: 330, w: 210, h: 44, kind: 'counter' },
      { x: 540, y: 120, w: 44, h: 190, kind: 'counterV' },
      { x: 760, y: 420, w: 210, h: 44, kind: 'counter' },
      { x: 1020, y: 120, w: 150, h: 86, kind: 'table' },
    ],
    hides: [
      { x: 430, y: 430, w: 96, h: 64, kind: 'crates', label: 'CRATES' },
      { x: 980, y: 500, w: 96, h: 64, kind: 'crates', label: 'CRATES' },
      { x: 120, y: 170, w: 96, h: 64, kind: 'sacks', label: 'FLOUR' },
    ],
    ovens: [
      { x: 620, y: 560, w: 120, h: 84, phase: 0 },
      { x: 60, y: 330, w: 104, h: 120, phase: 1.3 },
    ],
    hasCook: true,
    cookPost: { x: 640, y: 250 },
    waypoints: [
      { x: 300, y: 220 }, { x: 700, y: 130 }, { x: 1080, y: 220 },
      { x: 900, y: 520 }, { x: 480, y: 640 }, { x: 200, y: 480 },
    ],
    farmerStart: { x: 900, y: 160 },
    pumpkins: scatter(rand, 5, 90, 660),
    banner: 'Mind the ovens. The cook throws first and bastes later.',
  };
}

function dawnForest(rand) {
  return {
    name: 'Stage 3 · Dawn Forest Edge',
    shortName: 'FOREST',
    sky: 'forest',
    start: { x: 110, y: 130 },
    gate: { x: 1172, y: 300, w: 76, h: 130, label: 'FREEDOM' },
    cornNeeded: 7,
    corn: scatterCorn(rand, [
      { x: 300, y: 560 }, { x: 520, y: 220 }, { x: 700, y: 470 },
      { x: 900, y: 170 }, { x: 1080, y: 580 }, { x: 420, y: 640 }, { x: 1010, y: 330 },
    ]),
    solids: [
      { x: 240, y: 250, w: 46, h: 150, kind: 'tree' },
      { x: 520, y: 420, w: 46, h: 150, kind: 'tree' },
      { x: 800, y: 240, w: 46, h: 150, kind: 'tree' },
      { x: 1010, y: 90, w: 46, h: 130, kind: 'tree' },
      { x: 660, y: 90, w: 150, h: 36, kind: 'log' },
    ],
    hides: [
      { x: 350, y: 480, w: 100, h: 66, kind: 'bush', label: 'FERNS' },
      { x: 880, y: 470, w: 100, h: 66, kind: 'bush', label: 'FERNS' },
      { x: 590, y: 580, w: 100, h: 66, kind: 'bush', label: 'FERNS' },
      { x: 130, y: 360, w: 100, h: 66, kind: 'bush', label: 'FERNS' },
    ],
    ovens: [],
    hasCook: true,
    cookPost: { x: 1150, y: 640 },
    waypoints: [
      { x: 400, y: 160 }, { x: 760, y: 330 }, { x: 1080, y: 140 },
      { x: 960, y: 620 }, { x: 480, y: 560 }, { x: 200, y: 640 },
    ],
    farmerStart: { x: 620, y: 360 },
    pumpkins: scatter(rand, 4, 90, 660),
    banner: 'One last field. The trees are on your side now.',
  };
}

function scatterCorn(rand, spots) {
  return spots.map((s) => ({ x: s.x + between(rand, -14, 14), y: s.y + between(rand, -10, 10), taken: false, bob: rand() * 6 }));
}

function scatter(rand, count, low, high) {
  const out = [];
  for (let i = 0; i < count; i++) out.push({ x: between(rand, 70, 1200), y: between(rand, low, high), s: between(rand, 0.75, 1.2) });
  return out;
}

// Geometry helpers shared by movement, sight lines and projectiles.
export function circleHitsRect(cx, cy, r, rect) {
  const nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < r * r;
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function segmentBlockedByRect(x1, y1, x2, y2, rect) {
  // Sample the sight line; cheap and plenty accurate at this scale.
  const steps = 18;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (pointInRect(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, rect)) return true;
  }
  return false;
}

export function slideMove(entity, dx, dy, solids, bounds) {
  // Move one axis at a time so the turkey and the farmer slide along
  // fences and counters instead of sticking to them.
  entity.x += dx;
  for (const s of solids) {
    if (circleHitsRect(entity.x, entity.y, entity.radius, s)) {
      entity.x = dx > 0 ? s.x - entity.radius - 0.1 : s.x + s.w + entity.radius + 0.1;
    }
  }
  entity.y += dy;
  for (const s of solids) {
    if (circleHitsRect(entity.x, entity.y, entity.radius, s)) {
      entity.y = dy > 0 ? s.y - entity.radius - 0.1 : s.y + s.h + entity.radius + 0.1;
    }
  }
  entity.x = Math.max(bounds.x + entity.radius, Math.min(bounds.x + bounds.w - entity.radius, entity.x));
  entity.y = Math.max(bounds.y + entity.radius, Math.min(bounds.y + bounds.h - entity.radius, entity.y));
}
