// Copy the open-source engine/board libraries from node_modules into vendor/ (served as plain files, no bundler).
import fs from 'node:fs';
const nm = 'node_modules', v = 'vendor';
fs.rmSync(v, { recursive: true, force: true });
fs.mkdirSync(`${v}/chessground`, { recursive: true });
fs.mkdirSync(`${v}/stockfish`, { recursive: true });
for (const f of fs.readdirSync(`${nm}/chessground/dist`)) if (f.endsWith('.js')) fs.copyFileSync(`${nm}/chessground/dist/${f}`, `${v}/chessground/${f}`);
for (const f of ['chessground.base.css', 'chessground.brown.css', 'chessground.cburnett.css']) fs.copyFileSync(`${nm}/chessground/assets/${f}`, `${v}/chessground/${f}`);
fs.copyFileSync(`${nm}/chess.js/dist/esm/chess.js`, `${v}/chess.js`);
for (const f of ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm']) fs.copyFileSync(`${nm}/stockfish/bin/${f}`, `${v}/stockfish/${f}`);
fs.copyFileSync(`${nm}/stockfish/Copying.txt`, `${v}/stockfish/COPYING.txt`);
console.log('vendor/ ready');
