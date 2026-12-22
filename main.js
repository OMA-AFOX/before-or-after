import { EVENTS } from './events.js';
import { LIVES, ROUND, dayNumber, fits, pick, rightSlot, yearText } from './game.js';

const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => { const n = document.createElement(tag); if (className) n.className = className; if (text != null) n.textContent = text; return n; };
const today = dayNumber(new Date());
const KEY = 'before-or-after';
const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode */ } };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };

let s;
function begin(daily, moves = []) {
  const [first, ...queue] = pick(EVENTS, daily ? today : 1e5 + Math.floor(Math.random() * 1e6));
  s = { daily, line: [{ ...first, mark: '' }], queue, results: [], moves: [], lives: LIVES, fresh: null };
  for (const slot of moves) guess(slot, true); // pick up today's puzzle where it was left
  draw();
}

const done = () => !s.lives || !s.queue.length;

function guess(slot, silent) {
  if (done()) return;
  const event = s.queue.shift(), ok = fits(s.line, event, slot);
  const at = ok ? slot : rightSlot(s.line, event);
  s.fresh = { ...event, mark: ok ? 'right' : 'wrong' };
  s.line.splice(at, 0, s.fresh);
  s.results.push(ok); s.moves.push(slot);
  if (!ok) s.lives--;
  if (silent) { s.fresh = null; return; }
  if (s.daily) save({ day: today, moves: s.moves });
  draw();
  document.querySelector('.fresh')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function button(label, className, onClick) { const b = el('button', className, label); b.type = 'button'; b.addEventListener('click', onClick); return b; }

async function share(e) {
  const text = `Before or After #${today}  ${s.results.filter(Boolean).length}/${ROUND}\n${s.results.map((r) => (r ? '🟩' : '🟥')).join('')}\n${location.href.split('#')[0]}`;
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { prompt('Copy your result:', text); }
}

function draw() {
  $('lives').textContent = '●'.repeat(s.lives) + '○'.repeat(LIVES - s.lives);
  $('lives').setAttribute('aria-label', `${s.lives} of ${LIVES} chances left`);

  const now = $('now'); now.replaceChildren();
  if (done()) {
    const right = s.results.filter(Boolean).length;
    now.append(el('h2', '', s.lives ? `${right} of ${ROUND} in the right place` : `Out of chances after ${s.results.length}`));
    now.append(el('p', '', right === ROUND ? 'A perfect line.' : s.daily ? 'A new puzzle arrives at midnight.' : 'Have another go.'));
    const row = el('div', 'row');
    if (s.daily) row.append(button('Copy result', 'main', share));
    row.append(button('Play a practice round', s.daily ? 'quiet' : 'main', () => { begin(false); scrollTo(0, 0); }));
    now.append(row);
  } else {
    now.append(el('h2', '', s.queue[0].title));
    now.append(el('p', '', s.moves.length ? `${s.queue.length} to go` : 'Where does it go? Tap a gap in the line below.'));
  }

  const line = $('line'); line.replaceChildren();
  const gap = (i) => {
    if (done()) return;
    const li = el('li');
    const label = i === 0 ? 'Before this' : i === s.line.length ? 'After this' : 'Between these';
    const b = button(label, 'slot', () => guess(i));
    b.setAttribute('aria-label', i === 0 ? `Before ${s.line[0].title}` : `After ${s.line[i - 1].title}`);
    li.append(b); line.append(li);
  };
  gap(0);
  s.line.forEach((e, i) => {
    const li = el('li', `event ${e.mark}${e === s.fresh ? ' fresh' : ''}`), text = el('div');
    text.append(el('span', '', e.title), el('small', '', e.fact));
    li.append(el('b', '', yearText(e)), text); line.append(li);
    gap(i + 1);
  });
}

const saved = load();
begin(true, saved?.day === today && Array.isArray(saved.moves) ? saved.moves : []);
