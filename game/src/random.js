// Small seeded random helper: the same seed always lays out the same
// decorations, which keeps the staged screenshots reproducible.
export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function pick(rand, list) {
  return list[Math.floor(rand() * list.length) % list.length];
}

export function between(rand, low, high) {
  return low + rand() * (high - low);
}
