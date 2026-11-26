// Progress lives on this device (localStorage). Nothing is sent anywhere.
import { RANKS } from './course.js';
const KEY = 'shatranj.v1';
const fresh = () => ({
  xp: 0, pr: 800, pn: 0, solved: {}, lessons: {}, read: {}, games: {}, wins: {}, draws: {},
  streak: { last: '', n: 0, best: 0 }, day: { date: '', xp: 0, puz: 0 }, wood: null, vision: 0, rush: 0,
  settings: { sound: true, coords: true, eval: false, coachOn: true },
});
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { const f = fresh(); return { ...f, ...s, settings: { ...f.settings, ...s.settings } }; } } catch {}
  return fresh();
}
export const S = load();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
export function reset() { Object.assign(S, fresh()); save(); }

const today = () => new Date().toISOString().slice(0, 10);
function touchDay() {
  const t = today();
  if (S.day.date !== t) S.day = { date: t, xp: 0, puz: 0 };
  if (S.streak.last !== t) {
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    S.streak.n = S.streak.last === y ? S.streak.n + 1 : 1;
    S.streak.last = t; S.streak.best = Math.max(S.streak.best, S.streak.n);
  }
}
export function rankOf(xp = S.xp, pr = S.pr) {
  let r = 0;
  RANKS.forEach((k, i) => { if (xp >= k.xp && pr >= k.pr) r = i; });
  return r;
}
let onRankUp = () => {}, onXP = () => {};
export function hooks(h) { onRankUp = h.rankUp || onRankUp; onXP = h.xp || onXP; }
export function addXP(n, why = '') {
  touchDay();
  const before = rankOf();
  S.xp += n; S.day.xp += n; save();
  onXP(n, why);
  const after = rankOf();
  if (after > before) onRankUp(RANKS[after].name);
}
export function puzzleResult(rating, win) {
  touchDay();
  const before = rankOf();
  const K = S.pn < 20 ? 48 : 24;
  const exp = 1 / (1 + 10 ** ((rating - S.pr) / 400));
  const d = Math.round(K * ((win ? 1 : 0) - exp));
  S.pr = Math.max(400, S.pr + d); S.pn++; if (win) S.day.puz++;
  save();
  if (rankOf() > before) onRankUp(RANKS[rankOf()].name);
  return d;
}
export const DAILY_GOAL = 120;
