// Level rules: each level unlocks the next possible answer. Levels start at 0.
// - Addition: level N allows sums up to N (level 10 adds 0+10, 1+9 … 10+0). Top: 100.
// - Subtraction: level N allows starting numbers up to N (15 − 7 is 7 + 8 = 15 backwards). Top: 100.
// - Multiplication: both numbers stay 10 or less, and each level unlocks the next product that
//   can actually happen (0, 1, 2 … 10, 12, 14, 15 … 81, 90, 100).

const MULT_MAX_FACTOR = 10;
const upTo = n => Array.from({ length: n + 1 }, (_, i) => i);

function products() {
  const set = new Set();
  for (const a of upTo(MULT_MAX_FACTOR)) for (const b of upTo(MULT_MAX_FACTOR)) set.add(a * b);
  return [...set].sort((x, y) => x - y);
}

// The answer each level unlocks: STEPS[op][level].
const STEPS = {
  addition: upTo(100),
  subtraction: upTo(100),
  multiplication: products(),
};

// The number a problem is leveled by: the answer (subtraction: the number you start from).
export function difficulty(op, a, b) {
  return op === 'addition' ? a + b : op === 'subtraction' ? a : a * b;
}

// The biggest difficulty allowed at this level.
export function levelCap(op, level) {
  return STEPS[op][level];
}

export function maxLevel(op) {
  return STEPS[op].length - 1;
}

// Every problem allowed at this level, as {a, b}. 0+2 and 2+0 are different problems.
export function problemsForLevel(op, level) {
  const cap = levelCap(op, level), qs = [];
  if (op === 'addition') {
    for (const a of upTo(cap)) for (const b of upTo(cap - a)) qs.push({ a, b });
  } else if (op === 'subtraction') {
    for (const a of upTo(cap)) for (const b of upTo(a)) qs.push({ a, b }); // never negative
  } else {
    for (const a of upTo(MULT_MAX_FACTOR)) for (const b of upTo(MULT_MAX_FACTOR)) if (a * b <= cap) qs.push({ a, b });
  }
  return qs;
}
