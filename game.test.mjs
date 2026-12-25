// Run with: node --test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ART } from './art.js';
import { EARLY, EVENTS } from './events.js';
import { ROUND, dayNumber, deal, fits, pick, puzzle, record, rightSlot, streakNow, yearText } from './game.js';

test('the same day always gives the same puzzle, and days differ', () => {
  assert.deepEqual(puzzle(EARLY, EVENTS, 5), puzzle(EARLY, EVENTS, 5));
  assert.notDeepEqual(puzzle(EARLY, EVENTS, 5), puzzle(EARLY, EVENTS, 6));
  assert.equal(new Set(puzzle(EARLY, EVENTS, 5).map((e) => e.title)).size, ROUND + 1);
});

test('the right slot always fits, for every puzzle this year', () => {
  for (let day = 1; day <= 800; day++) {
    const line = [];
    for (const e of puzzle(EARLY, EVENTS, day)) { const at = rightSlot(line, e); assert.ok(fits(line, e, at)); line.splice(at, 0, e); }
    assert.ok(line.every((e, i) => !i || line[i - 1].year <= e.year));
  }
});

test('wrong places are refused', () => {
  const line = [{ year: 1000 }, { year: 1500 }];
  assert.equal(fits(line, { year: 1200 }, 0), false);
  assert.equal(fits(line, { year: 1200 }, 1), true);
  assert.equal(fits(line, { year: 1200 }, 2), false);
  assert.equal(fits(line, { year: 1500 }, 1), true, 'same year either side is fine');
  assert.equal(fits(line, { year: 1500 }, 2), true);
});

test('years and day numbers read correctly', () => {
  assert.equal(yearText({ year: -508, approx: true }), 'c. 508 BCE');
  assert.equal(yearText({ year: 1969 }), '1969');
  assert.equal(dayNumber(new Date(2026, 0, 1)), 1);
  assert.equal(dayNumber(new Date(2027, 0, 1)), 366);
});

test('events are in order and unique', () => {
  assert.ok(EVENTS.every((e, i) => !i || EVENTS[i - 1].year <= e.year));
  assert.equal(new Set(EVENTS.map((e) => e.title)).size, EVENTS.length);
});

test('every event has a drawing', () => { for (const e of EVENTS) assert.ok(ART[e.art], e.title); });

test('streaks grow daily, reset after a loss or a missed day, and never count a day twice', () => {
  let s = record(null, 10, 8, true); s = record(s, 11, 6, true);
  assert.deepEqual([s.played, s.streak, s.best, s.scores[8]], [2, 2, 2, 1]);
  assert.deepEqual(record(s, 11, 8, true), s);
  assert.equal(streakNow(s, 12), 2); assert.equal(streakNow(s, 13), 0);
  assert.equal(record(s, 13, 8, true).streak, 1);
  s = record(s, 12, 2, false); assert.deepEqual([s.streak, s.best, s.wins], [0, 2, 2]);
});

test('every event has a drawing', () => { for (const e of EVENTS) assert.ok(ART[e.art], e.title); });

test('days dealt from the big list never put two events in an order you could argue about, and don’t repeat for weeks', () => {
  const seen = new Map(); let soonest = 1e9;
  for (let day = 360; day < 1200; day++) {
    const hand = deal(EVENTS, day); assert.equal(new Set(hand.map((e) => e.title)).size, ROUND + 1);
    for (const a of hand) { for (const b of hand) if (a !== b && a.approx) assert.ok(Math.abs(a.year - b.year) > 10, `${a.title} / ${b.title}`); if (day < 400 && seen.has(a.title)) soonest = Math.min(soonest, day - seen.get(a.title)); seen.set(a.title, day); }
  }
  assert.ok(seen.size > EVENTS.length * 0.98); assert.ok(soonest > 30, `back after ${soonest} days`);
});
