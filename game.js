// The rules, kept apart from the page so they can be tested.
export const ROUND = 8; // events to place, after the first one is given
export const LIVES = 3;

/** Small seeded random number generator, so a game can be dealt again exactly */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(events, seed, count = ROUND + 1) {
  const rand = seeded(seed * 7919 + 17), pool = [...events];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, count);
}

// How many of the nine come from each part of history. Later rounds lean towards recent times, where the years sit closer together
const PARTS = [[-Infinity, 1500], [1500, 1900], [1900, Infinity]], mix = (round) => (round < 3 ? [2, 3, 4] : round < 5 ? [1, 3, 5] : [1, 2, 6]);
/** Two events sit badly together if their order could be argued about, and they look dull together if they share a drawing */
const clash = (a, b) => ((a.approx || b.approx) && Math.abs(a.year - b.year) <= (a.year < 0 ? 20 : 10) ? 2 : a.art === b.art ? 1 : 0);

/** One whole game: round after round until the chances run out. The same seed always deals the same stamps, so the scoreboard can play a game again.
 * Nothing comes back until its part of the pack is used up, which takes dozens of rounds. */
export function game(events, seed) {
  const packs = PARTS.map(() => []), fresh = (i, n) => pick(events.filter((e) => e.year >= PARTS[i][0] && e.year < PARTS[i][1]), seed + i + n * 7, events.length), shuffles = [0, 0, 0];
  const s = { round: 0, score: 0, lives: LIVES, line: [], queue: [], results: [] };
  s.over = () => s.lives < 1; s.finished = () => !s.queue.length; // out of chances, and through with this round
  /** Whether this round has earned a chance back: any round will do for the first three, and only a perfect one after that */
  s.earned = () => s.finished() && s.round > 0 && s.lives > 0 && s.lives < LIVES && (s.round <= 3 || s.results.every(Boolean));
  function deal() {
    const hand = [];
    mix(s.round).forEach((n, i) => {
      if (packs[i].length < n) packs[i] = fresh(i, shuffles[i]++);
      for (let k = 0; k < n; k++) { const worst = (e) => Math.max(0, ...hand.map((h) => clash(h, e))); let at = -1; for (const bad of [0, 1, 2]) if (at < 0) at = packs[i].findIndex((e) => worst(e) <= bad); hand.push(...packs[i].splice(at, 1)); }
    });
    return pick(hand, seed + s.round, hand.length);
  }
  /** Starts the next round, with a chance back if one was earned */
  s.next = () => { if (s.earned()) s.lives++; s.round++; const [first, ...queue] = deal(); Object.assign(s, { line: [{ ...first, mark: 'given' }], queue, results: [] }); };
  /** Puts the next event at a gap. It goes to its right place either way */
  s.place = (slot) => {
    if (s.over() || s.finished() || !Number.isInteger(slot) || slot < 0 || slot > s.line.length) return null;
    const event = s.queue.shift(), ok = fits(s.line, event, slot), placed = { ...event, mark: ok ? 'right' : 'wrong' };
    s.line.splice(ok ? slot : rightSlot(s.line, event), 0, placed); s.results.push(ok); if (ok) s.score++; else s.lives--; return placed;
  };
  s.next(); return s;
}

/** Plays a game again from its list of gaps. Gives the score, or -1 if it couldn't have happened or isn't over */
export function play(events, seed, moves) {
  const s = game(events, seed);
  for (const slot of moves) { if (s.finished() && !s.over()) s.next(); if (!s.place(slot)) return -1; }
  return s.over() ? s.score : -1;
}

/** Is putting `event` at `slot` right, given a line already in order? */
export function fits(line, event, slot) {
  const before = line[slot - 1], after = line[slot];
  return (!before || before.year <= event.year) && (!after || after.year >= event.year);
}

export function rightSlot(line, event) {
  const i = line.findIndex((e) => e.year > event.year);
  return i === -1 ? line.length : i;
}

export function yearText({ year, approx }) {
  return `${approx ? 'c. ' : ''}${Math.abs(year)}${year < 0 ? ' BCE' : ''}`;
}
