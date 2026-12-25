// Run with: node --test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ART } from './art.js';
import { EVENTS } from './events.js';
import { LIVES, ROUND, fits, game, play, rightSlot, yearText } from './game.js';

const perfect = (s) => rightSlot(s.line, s.queue[0]), wrong = (s) => s.line.findIndex((_, i) => !fits(s.line, s.queue[0], i));

test('the same seed always deals the same game, and seeds differ', () => {
  const titles = (seed) => { const s = game(EVENTS, seed); return [...s.line, ...s.queue].map((e) => e.title); };
  assert.deepEqual(titles(5), titles(5)); assert.notDeepEqual(titles(5), titles(6)); assert.notDeepEqual(titles(4294967295), titles(4294967294));
});

test('you can keep playing for as long as you have chances, without meeting an event again for 30 rounds', () => {
  for (let seed = 0; seed < 60; seed++) {
    const s = game(EVENTS, seed), seen = new Set();
    for (let r = 1; r <= 80; r++) {
      const hand = [...s.line, ...s.queue]; assert.equal(s.round, r); assert.equal(new Set(hand.map((e) => e.title)).size, ROUND + 1);
      for (const a of hand) { for (const b of hand) if (a !== b && a.approx) assert.ok(Math.abs(a.year - b.year) > 10, `${a.title} / ${b.title}`); if (r <= 30) { assert.ok(!seen.has(a.title), `${a.title} came back in round ${r}`); seen.add(a.title); } }
      while (!s.finished()) assert.equal(s.place(perfect(s)).mark, 'right'); assert.ok(s.line.every((e, i) => !i || s.line[i - 1].year <= e.year)); s.next();
    }
    assert.equal(s.score, 80 * ROUND); assert.equal(s.lives, LIVES);
  }
});

test('mistakes cost a chance, an early round gives one back, and running out ends it', () => {
  const s = game(EVENTS, 9), at = []; const go = (f) => { let i = -1; while (i < 0) { i = f(s); if (i < 0) { at.push(perfect(s)); s.place(at.at(-1)); if (s.finished()) s.next(); } } at.push(i); return s.place(i); };
  go(wrong); assert.equal(s.lives, 2); while (!s.finished()) go(perfect); s.next(); assert.deepEqual([s.lives, s.round], [3, 2]);
  while (!s.over()) { if (s.finished()) s.next(); go(wrong); }
  assert.equal(s.place(0), null); assert.equal(play(EVENTS, 9, at), s.score); assert.equal(play(EVENTS, 9, at.slice(0, -1)), -1, 'not over yet'); assert.equal(play(EVENTS, 9, [...at, 0]), -1); assert.equal(play(EVENTS, 9, [99]), -1);
});

test('wrong places are refused', () => {
  const line = [{ year: 1000 }, { year: 1500 }];
  assert.deepEqual([0, 1, 2].map((i) => fits(line, { year: 1200 }, i)), [false, true, false]);
  assert.deepEqual([1, 2].map((i) => fits(line, { year: 1500 }, i)), [true, true], 'same year either side is fine');
});

test('years read correctly', () => { assert.equal(yearText({ year: -508, approx: true }), 'c. 508 BCE'); assert.equal(yearText({ year: 1969 }), '1969'); });

test('events are in order and unique, and every one has a drawing', () => {
  assert.ok(EVENTS.every((e, i) => !i || EVENTS[i - 1].year <= e.year)); assert.equal(new Set(EVENTS.map((e) => e.title)).size, EVENTS.length); for (const e of EVENTS) assert.ok(ART[e.art], e.title);
});
