// Player progress, stored in this browser only (localStorage). No accounts or server.
import { maxLevel } from './levels.js';

// v2: levels mean "biggest answer", starting at 0. Progress saved under v1 (levels meant
// "biggest number") is ignored, so everyone starts over at level 0.
const KEY = 'mathsplode.v2';
const OLD_KEYS = ['mathsplode.v1'];
export const OPERATIONS = ['addition', 'subtraction', 'multiplication'];

try { OLD_KEYS.forEach(k => localStorage.removeItem(k)); } catch { /* storage blocked */ }

function defaults() {
  return { levels: Object.fromEntries(OPERATIONS.map(op => [op, 0])) };
}

function load() {
  const data = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.levels) {
      for (const op of OPERATIONS) {
        const lvl = Number(saved.levels[op]);
        if (Number.isInteger(lvl) && lvl >= 0) data.levels[op] = Math.min(lvl, maxLevel(op));
      }
    }
  } catch { /* storage blocked or corrupt: fall back to defaults */ }
  return data;
}

function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage blocked */ }
}

export function getLevel(op) {
  return load().levels[op];
}

export function setLevel(op, level) {
  const data = load();
  data.levels[op] = Math.max(0, Math.min(level, maxLevel(op)));
  save(data);
}
