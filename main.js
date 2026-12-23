// Opt-in. Only the player's initials, score and pseudonymous device key are submitted.
function arcade(game){
 const daily=game==='before-or-after',host=document.createElement('div')
 document.body.append(host)
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=`<style>
 :host{position:fixed;bottom:max(12px,env(safe-area-inset-bottom));right:12px;z-index:9999;font:15px system-ui;color:#fff}button,input{font:600 15px system-ui;border:1px solid #ffffff33;border-radius:14px;background:#142237;color:white;padding:10px 13px;cursor:pointer}dialog{font:15px system-ui;background:#101c30;color:white;max-width:85vw;width:320px;border:1px solid #425670;border-radius:20px;padding:19px}dialog::backdrop{background:#050f20aa}h2{margin:6px 0 16px}#close{float:right}button[aria-pressed=true],#send{background:#a2f4de;color:#102235}input{width:54px;text-transform:uppercase}form{margin:14px 0}ol{padding:0;list-style:none;max-height:36vh;overflow:auto}li{padding:7px;border-bottom:1px solid #ffffff1a;font:16px monospace;white-space:pre}b{float:right}.you{color:#a2f4de}small{color:#bbcfdf;display:block;margin-top:6px}#open{box-shadow:0 3px 12px #0003}#open[hidden]{display:none}</style>
 <button id="open">🏆 Scores</button><dialog><button id="close" aria-label="Close">×</button><h2>High scores</h2><button id="a">${daily?'Today':'All time'}</button> <button id="b">${daily?'Best streak':'This week'}</button>
 <form hidden><p id="result"></p><input aria-label="Three initials" required pattern="[A-Za-z]{3}" maxlength="3" placeholder="FOX"> <button id="send">Post score</button><small>Your initials and score will be public.</small></form><p id="msg" role="status"></p><ol></ol><div id="mine"></div></dialog>`
 const q=s=>root.querySelector(s),dialog=q('dialog'),btn=q('#open'),form=q('form')
 let key=crypto.randomUUID(),period='',last,version=0
 try{key=localStorage.arcadeKey||key;localStorage.arcadeKey=key;q('input').value=localStorage.arcadeName||''}catch{}
 let ticket,preparing
 const day=()=>Math.floor(Date.now()/864e5)
 const url='https://afox-arcade-scores.afoxx.chatgpt.site/'+game
 async function begin(){
  if(preparing)return preparing
  btn.hidden=true;last=null;ticket=null;form.hidden=true;btn.textContent='🏆 Scores'
  preparing=(async()=>{
   try{
    const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,action:'begin'}),signal:AbortSignal.timeout(3500)})
    if(res.ok){ticket=await res.json();return ticket.seed}
   }catch{}
   return Math.floor(Math.random()*4294967296)
  })()
  const seed=await preparing;preparing=null;return seed
 }
 async function load(post=false){
  const id=++version
  q('#msg').textContent='Loading…';q('ol').replaceChildren();q('#mine').textContent=''
  q('#a').setAttribute('aria-pressed',!period);q('#b').setAttribute('aria-pressed',!!period)
  try{
   let initials=q('input').value.toUpperCase()
   const res=await fetch('https://afox-arcade-scores.afoxx.chatgpt.site/'+game+'?period='+period+'&day='+(last?.day||day()),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(post?{key,initials,action:'finish',id:ticket.id,moves:last.moves}:{key}),signal:AbortSignal.timeout(8000)})
   if(!res.ok)throw Error(res.status)
   let {top,me}=await res.json()
   if(id!==version)return
   if(post){form.hidden=true;try{localStorage.arcadeName=initials}catch{}}
   q('#msg').textContent=top.length?(post?'Score saved.':''):'No scores yet.'
   let rank=0
   top.forEach((x,i)=>{if(!i||x.points!==top[i-1].points)rank=i+1
    const li=document.createElement('li'),b=document.createElement('b');li.textContent=String(rank).padStart(2,'0')+'   '+x.initials+(x.mine?'  You':'');b.textContent=x.points;li.append(b);if(x.mine)li.className='you';q('ol').append(li)})
   if(me)q('#mine').textContent='Your best · #'+me.rank+' · '+me.points
  }catch(e){if(id===version)q('#msg').textContent=e.message==='429'?'Try again in a minute.':['409','422'].includes(e.message)?'Could not verify this run, or already posted.':'Scores unavailable. You can still play.'}
 }
 btn.onclick=()=>{dialog.showModal();load()};q('#close').onclick=()=>dialog.close()
 q('#a').onclick=()=>{period='';load()};q('#b').onclick=()=>{period=daily?'streak':'week';load()}
 form.onsubmit=async e=>{e.preventDefault();q('#send').disabled=true;await load(true);q('#send').disabled=false}

 return {begin,hide(){btn.hidden=true;dialog.close()},show(){btn.hidden=false;form.hidden=true;btn.textContent='🏆 Scores'},async end(points,moves){
  if(preparing)await preparing
  last={moves:moves.slice()};form.hidden=!ticket;btn.hidden=false;btn.textContent=ticket?'🏆 Post '+points+' · Scores':'🏆 Scores';q('#result').textContent='Your score · '+points;period=''
 }}
}
function randomSource(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}

const board=arcade('before-or-after');let random=Math.random,moves=[],ticks=0,acc=0,busy=false
async function ranked(){busy=true;board.hide();random=randomSource(await board.begin());moves=[];ticks=0;acc=0;busy=false}
import { stamp } from './art.js';
import { EVENTS } from './events.js';
import { LIVES, ROUND, dayNumber, fits, pick, record, rightSlot, streakNow, yearText } from './game.js';

const $ = (id) => document.getElementById(id);
const el = (tag, className, ...kids) => { const n = document.createElement(tag); if (className) n.className = className; n.append(...kids.filter((k) => k != null)); return n; };
const button = (label, className, onClick) => { const b = el('button', className, label); b.type = 'button'; b.addEventListener('click', onClick); return b; };
const today = Math.floor(Date.now()/864e5)-Date.UTC(2026,0,1)/864e5+1, calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = (key, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(key)); localStorage.setItem(key, JSON.stringify(v)); } catch { return null; } };
const KEY = 'before-or-after', STATS = 'before-or-after-stats';

let s;
const done = () => !s.lives || !s.queue.length;
const score = () => s.results.filter(Boolean).length;

function begin(daily, moves = []) {
  if(daily)board.begin().then(()=>board.show());else board.show();
  const [first, ...queue] = pick(EVENTS, daily ? today : 1e5 + Math.floor(random() * 1e6));
  s = { daily, line: [{ ...first, mark: 'given' }], queue, results: [], moves: [], lives: LIVES, says: null };
  for (const slot of moves) place(slot); // pick up today's puzzle where it was left
  s.says = null; draw();
}

function place(slot) {
  if (done() || !(slot >= 0 && slot <= s.line.length)) return null;
  const event = s.queue.shift(), ok = fits(s.line, event, slot), placed = { ...event, mark: ok ? 'right' : 'wrong' };
  s.line.splice(ok ? slot : rightSlot(s.line, event), 0, placed);
  s.results.push(ok); s.moves.push(slot); if (!ok) s.lives--;
  s.says = placed;
  return placed;
}

function guess(slot, from) {
  const before = new Map([...$('line').querySelectorAll('.event')].map((n) => [n.dataset.title, n.getBoundingClientRect()]));
  const hand = from ?? $('hand').querySelector('.stamp')?.getBoundingClientRect(), placed = place(slot);
  if (!placed) return;
  if (s.daily) { store(KEY, { day: today, moves: s.moves }); if (done()) store(STATS, record(store(STATS), today, score(), s.lives > 0)); }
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
  const pic = stamp(e, true), li = el('li', `event ${e.mark}${e === s.says ? ' latest' : ''}`);
  if (e.mark !== 'given') pic.append(el('span', 'tick', e.mark === 'right' ? '✓' : '✗'));
  const b = button('', 'open', () => { s.says = e; draw(true); });
  b.append(pic, el('b', '', yearText(e)), el('span', 'title', e.title)); b.setAttribute('aria-label', `${yearText(e)}: ${e.title}${e.mark === 'wrong' ? ', placed wrongly' : ''}. Read more`);
  li.dataset.title = e.title; li.append(b);
  return li;
}

function gap(i) {
  const b = button('', 'slot', () => guess(i)); b.append(el('i', '', '+'));
  b.setAttribute('aria-label', i === 0 ? `Before ${s.line[0].title}` : i === s.line.length ? `After ${s.line[i - 1].title}` : `Between ${s.line[i - 1].title} and ${s.line[i].title}`);
  const li = el('li', 'gap', b); li.dataset.slot = i; return li;
}

function told() { // what happened with the last stamp, or the one you tapped
  const e = s.says; if (!e) return null;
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
  $('hand').replaceChildren(told() ?? el('p', 'told', 'When did this happen? Drag it into the line, or tap a gap.'), card, el('p', 'left', s.queue.length === 1 ? 'The last one' : `${s.queue.length} to place`));
}

function ending() {
  if(s.daily)board.end(score(),s.moves);
  const right = score(), stats = store(STATS), row = el('div', 'row');
  if (s.daily) row.append(button('Copy result', 'main', share));
  row.append(button('Play a practice round', s.daily ? 'quiet' : 'main', () => { begin(false); scrollTo(0, 0); }));
  const kids = [told(), el('h2', 'big', s.lives ? `${right} of ${ROUND} in the right place` : `Out of chances after ${s.results.length}`),
    el('p', '', `${right === ROUND ? 'A perfect line. ' : ''}${s.daily ? 'A new puzzle arrives at midnight UTC. ' : ''}Tap any stamp to read about it.`), row];
  if (s.daily && stats) {
    const top = Math.max(1, ...stats.scores), n = streakNow(stats, today);
    const bars = el('div', 'bars', ...stats.scores.map((c, i) => { const b = el('i', i === right ? 'now' : ''); b.style.height = `${4 + (c / top) * 52}px`; return el('span', '', b, String(i)); }));
    bars.setAttribute('role', 'img'); bars.setAttribute('aria-label', `Your scores so far: ${stats.scores.map((c, i) => c && `${i} right, ${c} ${c === 1 ? 'time' : 'times'}`).filter(Boolean).join('; ')}`);
    kids.push(el('div', 'stats', el('dl', '', ...[['Played', stats.played], ['Day streak', n], ['Best streak', stats.best]].map(([k, v]) => el('div', '', el('dt', '', k), el('dd', '', String(v))))), bars));
  }
  $('hand').replaceChildren(...kids.filter(Boolean));
}

async function share(e) {
  const b = e.currentTarget, text = `Before or After #${today}  ${score()}/${ROUND}\n${s.results.map((r) => (r ? '🟩' : '🟥')).join('')}\n${location.href.split(/[?#]/)[0]}`;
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

const saved = store(KEY);
begin(true, saved?.day === today && Array.isArray(saved.moves) ? saved.moves : []);
{ const l = document.querySelector('.event'), rail = $('rail'); rail.scrollLeft = l.offsetLeft + l.offsetWidth / 2 - rail.clientWidth / 2; }