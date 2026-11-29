// Number words: parsing recognizer text into numbers, and the recognizer's grammar.

export const WORDS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
export const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

// How young kids often say some numbers. Each one is added to the recognizer's word list, so it
// has a close match for e.g. "fray" instead of forcing it onto a real number like "forty".
// Every word here must be in the speech model's vocabulary, or the recognizer ignores it.
export const KID_WORDS = { fray: 3, frey: 3, free: 3 };

export function numberToWords(n) {
  const ones = Object.keys(WORDS), tens = Object.keys(TENS);
  if (n < 20) return ones[n];
  if (n === 100) return 'one hundred';
  const t = tens[Math.floor(n / 10) - 2], u = n % 10;
  return u ? `${t} ${ones[u]}` : t;
}

// Returns every number found in a transcript, e.g. "seven two" -> [7, 2], "twenty one" -> [21].
export function parseNumbers(transcript) {
  const found = new Set();
  const tokens = transcript.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  let total = null;
  const flush = () => { if (total !== null) found.add(total); total = null; };
  for (const w of tokens) {
    const unit = w in WORDS ? WORDS[w] : KID_WORDS[w];
    if (w in TENS) { flush(); total = TENS[w]; }
    else if (unit !== undefined) {
      if (total !== null && total % 10 === 0 && total >= 20 && unit < 10) total += unit;
      else { flush(); total = unit; }
    }
    else if (w === 'hundred') { total = (total ?? 1) * 100; }
    else flush();
  }
  flush();
  return [...found];
}

// The recognizer's word list: numbers 0..max, each as a whole phrase (so it weighs "seventy" as
// one unit against "seven"). Keeping max to the biggest possible answer means it can't mishear
// "three" as "forty" when 40 isn't an option. [unk] catches anything that isn't a number.
export function grammarUpTo(max = 100) {
  const words = Array.from({ length: max + 1 }, (_, n) => numberToWords(n));
  if (max >= 100) words.push('a hundred'); // 10 × 10
  for (const [w, n] of Object.entries(KID_WORDS)) if (n <= max) words.push(w);
  words.push('[unk]');
  return JSON.stringify(words);
}
export const GRAMMAR = grammarUpTo(100);
