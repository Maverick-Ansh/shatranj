// Stockfish 19 (lite, single-threaded WebAssembly) in a Web Worker. One search at a time.
let worker, readyP, lines = [], waiting = null, chain = Promise.resolve();
const listeners = [];
function start() {
  if (readyP) return readyP;
  worker = new Worker('vendor/stockfish/stockfish-19-lite-single.js');
  worker.onmessage = (e) => { const s = typeof e.data === 'string' ? e.data : String(e.data); listeners.forEach((f) => f(s)); };
  readyP = new Promise((res) => {
    const f = (s) => { if (s === 'readyok') { listeners.splice(listeners.indexOf(f), 1); res(); } };
    listeners.push(f); send('uci'); send('isready');
  });
  listeners.push(onLine);
  return readyP;
}
const send = (c) => worker.postMessage(c);
function onLine(s) {
  if (!waiting) return;
  if (s.startsWith('info') && s.includes(' pv ')) {
    const mp = +(s.match(/ multipv (\d+)/)?.[1] || 1);
    const cp = s.match(/ score cp (-?\d+)/), mate = s.match(/ score mate (-?\d+)/);
    const depth = +(s.match(/ depth (\d+)/)?.[1] || 0);
    lines[mp - 1] = { depth, cp: cp ? +cp[1] : null, mate: mate ? +mate[1] : null, pv: s.split(' pv ')[1].trim().split(' ') };
  } else if (s.startsWith('bestmove')) {
    const best = s.split(' ')[1];
    const w = waiting; waiting = null;
    w({ best: best === '(none)' ? null : best, lines: lines.filter(Boolean) });
  }
}
// Score from White's point of view, in pawns (mate = ±100).
export function whiteScore(fen, line) {
  if (!line) return 0;
  const sgn = fen.split(' ')[1] === 'w' ? 1 : -1;
  const v = line.mate !== null ? (line.mate > 0 ? 100 : -100) : line.cp / 100;
  return sgn * v;
}
export function fmt(v) { return Math.abs(v) >= 99 ? (v > 0 ? '+M' : '-M') : (v > 0 ? '+' : '') + v.toFixed(1); }

// opts: depth | movetime, multipv, skill (0-20), elo (1320-3190)
export function search(fen, opts = {}) {
  const run = async () => {
    await start();
    lines = [];
    send(`setoption name MultiPV value ${opts.multipv || 1}`);
    if (opts.elo) { send('setoption name UCI_LimitStrength value true'); send(`setoption name UCI_Elo value ${opts.elo}`); }
    else { send('setoption name UCI_LimitStrength value false'); }
    send(`setoption name Skill Level value ${opts.skill ?? 20}`);
    send('isready');
    send(`position fen ${fen}`);
    const p = new Promise((res) => { waiting = res; });
    send(opts.depth ? `go depth ${opts.depth}` : `go movetime ${opts.movetime || 600}`);
    return p;
  };
  const p = chain.then(run, run);
  chain = p.catch(() => {});
  return p;
}
export function stop() { if (worker && waiting) send('stop'); }
export function warm() { start(); }

// Opponent strength ladder. Low levels limit depth + skill; higher ones use Stockfish's Elo limiter.
export const LEVELS = [
  { name: 'Newcomer', elo: '~400', o: { skill: 0, depth: 1 } },
  { name: 'Beginner', elo: '~700', o: { skill: 1, depth: 2 } },
  { name: 'Casual', elo: '~1000', o: { skill: 3, depth: 3 } },
  { name: 'Club', elo: '~1250', o: { skill: 6, depth: 5 } },
  { name: 'Strong club', elo: '1500', o: { elo: 1500, movetime: 400 } },
  { name: 'Expert', elo: '1800', o: { elo: 1800, movetime: 500 } },
  { name: 'Master', elo: '2100', o: { elo: 2100, movetime: 600 } },
  { name: 'Int. Master', elo: '2400', o: { elo: 2400, movetime: 800 } },
  { name: 'Grandmaster', elo: '2700', o: { elo: 2700, movetime: 1000 } },
  { name: 'Stockfish', elo: 'max', o: { movetime: 1500 } },
];
