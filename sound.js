// The effects are made here on the spot. The tune is tune.mp3, in F major, so the effects are too.
import { playTune, quiet } from './music.js';
let ctx = null, out = null, muted = quiet('before-or-after');
export function wake() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ctx.destination); playTune(ctx, out, { length: 68.5714, volume: 0.4 }); }
  ctx.resume();
}
export function mute(on) { muted = on; quiet('before-or-after', on); if (out) out.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.03); }
export const isMuted = () => muted;
function tone(from, to, length, volume, wait = 0) {
  if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + wait; o.type = 'triangle'; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + length); o.connect(g).connect(out); o.start(t); o.stop(t + length + 0.02);
}
const stamp = () => tone(190, 70, 0.11, 0.3);
export const right = (n) => { stamp(); const f = 349.23 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][n % 8] / 12); tone(f, f, 0.3, 0.08, 0.08); tone(f * 1.5, f * 1.5, 0.4, 0.06, 0.17); };
export const wrong = () => { stamp(); tone(233, 208, 0.2, 0.09, 0.08); tone(175, 131, 0.4, 0.09, 0.24); };
export const end = (won) => { for (const [i, n] of (won ? [0, 4, 7, 12, 16] : [7, 4, 0]).entries()) { const f = 349.23 * 2 ** (n / 12); tone(f, f, won && i === 4 ? 0.8 : 0.35, 0.08, 0.5 + i * 0.13); } };
