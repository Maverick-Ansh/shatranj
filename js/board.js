// One board = chess.js (rules) + chessground (lichess's board UI).
import { Chessground } from '../vendor/chessground/chessground.js';
import { Chess } from '../vendor/chess.js';
import { S } from './store.js';
import { moveSound } from './ui.js';

export { Chess };
const live = new Set();
window.addEventListener('resize', () => live.forEach((b) => b.cg.redrawAll()));
const BRUSH = { g: 'green', r: 'red', b: 'blue', y: 'yellow' };
export function parseShapes(arrows = '', circles = '') {
  const out = [];
  for (const a of arrows.split(' ').filter(Boolean)) { const [m, c = 'g'] = a.split(':'); out.push({ orig: m.slice(0, 2), dest: m.slice(2, 4), brush: BRUSH[c] }); }
  for (const a of circles.split(' ').filter(Boolean)) { const [s, c = 'g'] = a.split(':'); out.push({ orig: s, brush: BRUSH[c] }); }
  return out;
}

export class Board {
  // user: 'white' | 'black' | 'both' | null (view only). onMove(move) fires after a user move.
  constructor(el, { fen, orientation = 'white', user = null, onMove = () => {}, coords = S.settings.coords, onSelect } = {}) {
    this.box = el; el.innerHTML = '<div class="cgb"></div>';
    this.empty = fen === 'empty';
    this.chess = new Chess(fen && !this.empty ? fen : undefined);
    this.user = user; this.onMove = onMove; this.last = undefined;
    this.cg = Chessground(el.firstChild, {
      orientation, coordinates: coords, animation: { duration: 220 },
      highlight: { lastMove: true, check: true },
      movable: { free: false, showDests: true, events: { after: (o, d) => this._userMove(o, d) } },
      draggable: { showGhost: true }, premovable: { enabled: false },
      drawable: { enabled: true, visible: true },
      events: onSelect ? { select: onSelect } : {},
    });
    // The status text above a board changes height, which moves the board. chessground caches its
    // screen position, so re-measure on every touch or click before it handles the event.
    for (const ev of ['mousedown', 'touchstart']) el.addEventListener(ev, () => this.cg.state.dom.bounds.clear(), { capture: true, passive: true });
    live.add(this); this.sync();
  }
  destroy() { live.delete(this); this.cg.destroy(); }
  get turn() { return this.chess.turn() === 'w' ? 'white' : 'black'; }
  fen() { return this.chess.fen(); }
  dests() {
    const d = new Map();
    for (const m of this.chess.moves({ verbose: true })) { if (!d.has(m.from)) d.set(m.from, []); d.get(m.from).push(m.to); }
    return d;
  }
  sync() {
    if (this.empty) return this.cg.set({ fen: '8/8/8/8/8/8/8/8', movable: { color: undefined, dests: new Map() } });
    const canMove = this.user && (this.user === 'both' || this.user === this.turn) && !this.chess.isGameOver();
    this.cg.set({
      fen: this.chess.fen(), turnColor: this.turn, lastMove: this.last, check: this.chess.inCheck(),
      movable: { color: canMove ? this.turn : undefined, dests: canMove ? this.dests() : new Map() },
    });
  }
  setUser(u) { this.user = u; this.sync(); }
  load(fen) { this.chess.load(fen); this.last = undefined; this.sync(); }
  flip(o) { this.cg.set({ orientation: o || (this.cg.state.orientation === 'white' ? 'black' : 'white') }); }
  shapes(list) { this.cg.setAutoShapes(list || []); }
  async _userMove(from, to) {
    const p = this.chess.get(from);
    let promotion;
    if (p && p.type === 'p' && (to[1] === '8' || to[1] === '1')) promotion = await this.askPromotion(p.color);
    let m;
    try { m = this.chess.move({ from, to, promotion }); } catch { this.sync(); return; }
    this.last = [from, to]; moveSound(m); this.sync(); this.shapes([]);
    this.onMove(m);
  }
  // play a move given as UCI (e2e4, e7e8q) or SAN
  play(mv, sound = true) {
    let m;
    try { m = /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(mv) ? this.chess.move({ from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] }) : this.chess.move(mv); } catch { return null; }
    this.last = [m.from, m.to]; if (sound) moveSound(m); this.sync();
    return m;
  }
  undo() { const m = this.chess.undo(); const h = this.chess.history({ verbose: true }); const p = h[h.length - 1]; this.last = p ? [p.from, p.to] : undefined; this.sync(); return m; }
  askPromotion(color) {
    return new Promise((res) => {
      const g = color === 'w' ? ['♕', '♖', '♗', '♘'] : ['♛', '♜', '♝', '♞'];
      const d = document.createElement('div'); d.className = 'promo';
      d.innerHTML = `<div>${['q', 'r', 'b', 'n'].map((k, i) => `<button data-p="${k}">${g[i]}</button>`).join('')}</div>`;
      d.addEventListener('click', (e) => { const k = e.target.closest('button')?.dataset.p; if (k) { d.remove(); res(k); } });
      this.box.appendChild(d);
    });
  }
}
export const uci = (m) => m.from + m.to + (m.promotion || '');
