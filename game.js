// The rules, kept apart from the page so they can be tested.
export const ROUND = 8; // events to place, after the first one is given
export const LIVES = 3;

/** Small seeded random number generator, so everyone gets the same puzzle each day */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Days since 1 January 2026, in the player's own time zone */
export function dayNumber(date) {
  return Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(2026, 0, 1)) / 864e5) + 1;
}

export function pick(events, seed, count = ROUND + 1) {
  const rand = seeded(seed * 7919 + 17), pool = [...events];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, count);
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

/** Adds a finished day to the player's record. A day counts towards the streak if it was finished with a chance left */
export function record(stats, day, right, survived) {
  const s = { played: 0, streak: 0, best: 0, last: 0, wins: 0, scores: Array(ROUND + 1).fill(0), ...stats };
  if (s.last === day) return s;
  const streak = survived ? (s.last === day - 1 ? s.streak : 0) + 1 : 0;
  return { played: s.played + 1, wins: s.wins + (survived ? 1 : 0), streak, best: Math.max(s.best, streak), last: day, scores: s.scores.map((n, i) => n + (i === right ? 1 : 0)) };
}
/** The streak to show today: it's gone if a day was missed */
export const streakNow = (s, day) => (s && s.last >= day - 1 ? s.streak : 0);
