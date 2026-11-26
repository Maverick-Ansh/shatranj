// Small DOM, sound and dialog helpers.
import { S } from './store.js';
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let toastTimer;
export function toast(msg, ms = 2200) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg; document.body.appendChild(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), ms);
}
export function modal(html, buttons = [{ label: 'OK', primary: true }]) {
  return new Promise((resolve) => {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="card">${html}<div class="btns">${buttons.map((b, i) => `<button class="btn ${b.primary ? 'primary' : ''}" data-i="${i}">${b.label}</button>`).join('')}</div></div>`;
    m.addEventListener('click', (e) => { const i = e.target.dataset.i; if (i !== undefined) { m.remove(); resolve(+i); } });
    document.body.appendChild(m);
  });
}

// Sounds are synthesised, so the app ships no audio files.
let ac;
function tone(freq, dur, type = 'sine', vol = 0.15, delay = 0) {
  if (!S.settings.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
export const sfx = {
  move: () => tone(420, 0.06, 'triangle', 0.2),
  capture: () => { tone(260, 0.08, 'square', 0.08); tone(180, 0.1, 'triangle', 0.15, 0.03); },
  check: () => tone(700, 0.12, 'sawtooth', 0.06),
  good: () => { tone(660, 0.1); tone(880, 0.16, 'sine', 0.15, 0.09); },
  bad: () => tone(150, 0.25, 'sawtooth', 0.08),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'sine', 0.14, i * 0.1)),
};
export function moveSound(m) { if (!m) return; if (m.san.includes('+') || m.san.includes('#')) sfx.check(); else if (m.captured) sfx.capture(); else sfx.move(); }
