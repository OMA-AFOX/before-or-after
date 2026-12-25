import { stamp } from './art.js';
import { EVENTS } from './events.js';
import { LIVES, ROUND, game, yearText } from './game.js';
import { postmaster, verdict } from './fox.js';
import { pausing } from './pause.js';
import { arcade } from './scores.js';
import * as sound from './sound.js';

const board = arcade('before-or-after');

const $ = (id) => document.getElementById(id);
const el = (tag, className, ...kids) => { const n = document.createElement(tag); if (className) n.className = className; n.append(...kids.filter((k) => k != null)); return n; };
const button = (label, className, onClick) => { const b = el('button', className, label); b.type = 'button'; b.addEventListener('click', onClick); return b; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = (key, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(key)); localStorage.setItem(key, JSON.stringify(v)); } catch { return null; } };
const BEST = 'before-or-after-best', SEEN = 'before-or-after-seen';

let s, says = null, last = null, moves = [], best = Number(store(BEST)) || 0;
const done = () => s.over() || s.finished(), right = () => s.results.filter(Boolean).length;
const centre = () => { const l = document.querySelector('.latest, .event'), rail = $('rail'); rail.scrollLeft = l.offsetLeft + l.offsetWidth / 2 - rail.clientWidth / 2; };

/** A new game. Of a few deals, it takes the one with the fewest stamps you've met lately */
function begin() {
  const old = new Set(store(SEEN) ?? []); let seed, fewest = 1e9;
  for (let i = 0; i < 24 && fewest; i++) { const n = board.begin(), g = game(EVENTS, n), met = [...g.line, ...g.queue].filter((e) => old.has(e.title)).length; if (met <= Math.min(fewest, Math.floor(i / 8)) || i === 23) { seed = n; fewest = 0; } }
  board.show(); s = game(EVENTS, seed); moves = []; round();
}
function round() { says = last = null; store(SEEN, [...(store(SEEN) ?? []), ...[...s.line, ...s.queue].map((e) => e.title)].slice(-300)); draw(); centre(); }

function guess(slot, from) {
  const before = new Map([...$('line').querySelectorAll('.event')].map((n) => [n.dataset.title, n.getBoundingClientRect()]));
  const hand = from ?? $('hand').querySelector('.stamp')?.getBoundingClientRect(), placed = s.place(slot);
  if (!placed) return; moves.push(slot); says = last = placed; if (s.over()) finish();
  if (placed.mark === 'right') sound.right(right() - 1); else sound.wrong(); if (done()) sound.end(s.lives > 0);
  draw();
  const node = [...$('line').children].find((n) => n.dataset.title === placed.title);
  const rail = $('rail'), x = node.offsetLeft + node.offsetWidth / 2 - rail.clientWidth / 2, was = rail.scrollLeft;
  rail.scrollLeft = x; const moved = rail.scrollLeft - was;
  if (calm.matches) return;
  for (const n of $('line').querySelectorAll('.event')) {
    const now = n.getBoundingClientRect(), old = n === node ? null : before.get(n.dataset.title);
    if (old && Math.abs(old.left - now.left) > 1) n.animate([{ transform: `translateX(${old.left - now.left}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  if (hand) {
    const to = node.querySelector('.stamp').getBoundingClientRect(), k = hand.width / to.width;
    node.animate([{ transform: `translate(${hand.left + hand.width / 2 - to.left - to.width / 2}px, ${hand.top + hand.height / 2 - to.top - to.height / 2}px) scale(${k}) rotate(-3deg)`, zIndex: 5 }, { transform: 'none', zIndex: 5 }], { duration: 460, easing: 'cubic-bezier(.3,.9,.3,1)' });
  }
}

function eventCard(e) {
  const pic = stamp(e, true), li = el('li', `event ${e.mark}${e === says ? ' latest' : ''}`);
  if (e.mark !== 'given') pic.append(el('span', 'tick', e.mark === 'right' ? '✓' : '✗'));
  const b = button('', 'open', () => { says = e; draw(true); });
  b.append(pic, el('b', '', yearText(e)), el('span', 'title', e.title)); b.setAttribute('aria-label', `${yearText(e)}: ${e.title}${e.mark === 'wrong' ? ', placed wrongly' : ''}. Read more`);
  li.dataset.title = e.title; li.append(b);
  return li;
}

function gap(i) {
  const b = button('', 'slot', () => guess(i)); b.append(el('i', '', '+'));
  b.setAttribute('aria-label', i === 0 ? `Before ${s.line[0].title}` : i === s.line.length ? `After ${s.line[i - 1].title}` : `Between ${s.line[i - 1].title} and ${s.line[i].title}`);
  const li = el('li', 'gap', b); li.dataset.slot = i; return li;
}

/** The postmaster with a speech bubble */
const speak = (mood, bubble) => el('div', 'desk', postmaster(mood), bubble);
const mood = () => (says?.mark === 'right' ? 'happy' : says?.mark === 'wrong' ? 'oops' : 'calm');

function told() { // what happened with the last stamp, or the one you tapped
  const e = says; if (!e) return null;
  return el('p', `told ${e.mark}`, el('b', '', `${e.mark === 'wrong' ? 'Not quite. ' : e.mark === 'right' && s.line.length > 1 ? 'Yes. ' : ''}${yearText(e)}.`), ` ${e.fact}`);
}

function draw(keep) {
  document.body.classList.toggle('over', done());
  $('lives').replaceChildren(...Array.from({ length: LIVES }, (_, i) => el('i', i < s.lives ? '' : 'gone'))); $('lives').setAttribute('aria-label', `${s.lives} of ${LIVES} chances left`);
  const line = [], left = $('rail').scrollLeft;
  s.line.forEach((e, i) => { if (!done()) line.push(gap(i)); line.push(eventCard(e)); });
  if (!done()) line.push(gap(s.line.length));
  $('line').replaceChildren(...line); if (keep) $('rail').scrollLeft = left;

  if (done()) return ending();
  const e = s.queue[0], card = el('div', 'card', stamp(e, false), el('h2', '', e.title));
  drag(card);
  $('hand').replaceChildren(speak(mood(), told() ?? el('p', 'told', s.round === 1 ? 'When did this happen? Drag it into the line, or tap a gap.' : 'Next delivery! When did this happen?')), card, el('p', 'left', `Round ${s.round} · ${s.queue.length === 1 ? 'last one' : `${s.queue.length} to place`} · Score ${s.score}`));
}

let record = false;
function finish() { record = s.score > best; if (record) { best = s.score; store(BEST, best); } board.end(s.score, moves); }

/** Between rounds, and when the chances have run out */
function ending() {
  const n = right(), perfect = n === ROUND, go = (label, f) => button(label, 'main', () => { f(); scrollTo({ top: 0 }); });
  const row = el('div', 'row', s.over() ? go('Play again', begin) : go('Next round', () => { s.next(); round(); })); if (s.over()) row.append(button('Copy result', 'quiet', share));
  const more = s.over() ? `Out of chances. You got to round ${s.round}. ${record && s.score ? 'That’s your best yet.' : `Your best is ${best}.`}`
    : `${verdict(n, ROUND, s.score)} ${s.earned() ? 'Have a chance back.' : s.lives < LIVES ? 'Perfect rounds earn a chance back from here.' : ''}`;
  $('hand').replaceChildren(speak(s.over() && says === last ? 'sad' : says === last && says.mark === 'right' ? 'happy' : mood(), told()),
    el('h2', 'big', s.over() ? `${s.score} in the right place` : perfect ? `Round ${s.round}: perfect!` : `Round ${s.round}: ${n} of ${ROUND}`), el('p', '', more), row, el('p', 'left', s.over() ? 'Tap any stamp to read about it.' : `Score ${s.score}${best ? ` · Best ${best}` : ''}`));
  row.firstChild.focus({ preventScroll: true });
}

async function share(e) {
  const b = e.currentTarget, text = `Before or After: I put ${s.score} ${s.score === 1 ? 'event' : 'events'} in order and got to round ${s.round}.\n${location.href.split(/[?#]/)[0]}`;
  try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { prompt('Copy your result:', text); }
}

// ---------- dragging ----------
function drag(card) {
  let start = null, near = null, x = 0, timer = 0;
  const gaps = () => [...$('line').querySelectorAll('.gap')], rail = $('rail');
  const look = (cx, cy) => {
    const r = rail.getBoundingClientRect(); let best = null, gapTo = 1e9;
    if (cy < r.bottom + 50) for (const g of gaps()) { const b = g.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - cx); if (d < gapTo) { gapTo = d; best = g; } }
    if (best !== near) { near?.classList.remove('near'); best?.classList.add('near'); near = best; }
  };
  const nudge = () => { if (!start) return; const r = rail.getBoundingClientRect(), edge = 70; const v = start.high ? (x < r.left + edge ? -9 : x > r.right - edge ? 9 : 0) : 0; if (v) { rail.scrollLeft += v; look(x, start.y); } timer = requestAnimationFrame(nudge); };
  const stop = (drop) => {
    if (!start) return; cancelAnimationFrame(timer);
    const slot = near ? Number(near.dataset.slot) : null, from = card.querySelector('.stamp').getBoundingClientRect(), moved = start.moved;
    near?.classList.remove('near'); near = null; start = null; card.classList.remove('held'); document.body.classList.remove('dragging');
    if (drop && moved && slot != null) return guess(slot, from);
    const was = card.style.transform; card.style.transform = ''; if (was && !calm.matches) card.animate([{ transform: was }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
  };
  card.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); card.setPointerCapture(e.pointerId); start = { cx: e.clientX, cy: e.clientY, moved: false, y: e.clientY }; x = e.clientX; card.classList.add('held'); document.body.classList.add('dragging'); timer = requestAnimationFrame(nudge); });
  card.addEventListener('pointermove', (e) => {
    if (!start) return; const dx = e.clientX - start.cx, dy = e.clientY - start.cy; if (Math.hypot(dx, dy) > 6) start.moved = true;
    x = e.clientX; start.y = e.clientY; start.high = e.clientY < rail.getBoundingClientRect().bottom + 50;
    card.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-8, Math.min(8, dx / 30))}deg)`; if (start.moved) look(e.clientX, e.clientY - 20);
  });
  card.addEventListener('pointerup', () => stop(true)); card.addEventListener('pointercancel', () => stop(false));
}

pausing({ can: () => Boolean(s) && !done(), auto: false });
const label = () => { $('sound').textContent = sound.isMuted() ? 'Sound off' : 'Sound on'; }; label();
$('sound').addEventListener('click', () => { sound.mute(!sound.isMuted()); label(); });
for (const e of ['pointerup', 'keydown']) addEventListener(e, sound.wake, { once: true }); // browsers only allow sound after a tap or a key

begin();
window.__game = { get s() { return s; }, get moves() { return moves; } };
