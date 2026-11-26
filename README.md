# Shatranj ♔ a chess trainer from first moves to grandmaster thinking

**Play it:** https://maverick-ansh.github.io/shatranj/ · **Android APK:** [Releases](https://github.com/Maverick-Ansh/shatranj/releases)

Shatranj (शतरंज, the Hindi/Persian name for chess) is a free, offline-first chess trainer for your phone. It takes what the
great chess books teach, turns each idea into a short lesson, and makes you prove it straight away with a drill.

## What's inside

| | |
|---|---|
| **The Path** | 9 stages, 55 lessons, all unlocked: Foundations → Tactics → Art of Checkmate → How a GM Thinks → Strategy (*My System*) → Endgame Mastery → Openings → Attack like Tal → The Grandmaster Path |
| **Drills** | Every lesson ends with a test: themed puzzle sets, endgame drills against Stockfish (KQ/KR mates, opposition, Lucena, Philidor), guess-the-move games, coached games, board vision |
| **Legendary games** | 13 games (Opera Game, Immortal, Evergreen, Game of the Century, Kasparov–Topalov, Rubinstein's Immortal, Fischer–Spassky G6, Botvinnik–Capablanca, Short–Timman, Deep Blue–Kasparov…). Replay with notes, or play the hero and guess each key move |
| **Puzzles** | 1,299 puzzles from the Lichess database across 44 themes, rated mode with your own puzzle rating, Puzzle Rush, Woodpecker cycles, mistakes review, Lichess daily puzzle |
| **Play** | Stockfish 19 on-device at 10 levels (~400 to full strength), with a coach that runs a blunder check on every move and lets you take it back |
| **Library** | 25 books by world champions (Capablanca, Lasker, Steinitz, Nimzowitsch, Tarrasch, Fischer, Tal, Botvinnik, Petrosian, Kasparov) and the training books coaches use (Kotov, Aagaard, Silman, Dvoretsky, Shereshevsky, Yusupov, Polgar, Woodpecker, Renaud & Kahn, Vuković, Chernev, Heisman, Soltis, Steps). Each card links to the lessons built on it |
| **Titles** | XP + puzzle rating unlock titles from Beginner to Grandmaster. Streaks and a daily goal |

Book summaries are written in our own words. The books themselves are the real teachers.

## Open source it stands on

- [Stockfish 19](https://stockfishchess.org/) via [stockfish.js](https://github.com/nmrugg/stockfish.js) (GPL-3.0), lite single-threaded WebAssembly build
- [chessground](https://github.com/lichess-org/chessground) (GPL-3.0), the lichess.org board
- [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause), move rules
- [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0)

Shatranj is GPL-3.0-or-later.

## Develop

Plain ES modules, no bundler.

```bash
npm install
npm run vendor          # copy engine/board libs from node_modules into vendor/
npm test                # every game PGN is legal, every lesson FEN/theme/puzzle checks out
python -m http.server   # open http://localhost:8000
node test/e2e.mjs       # headless Chrome at phone size: all screens + Stockfish
node test/flow.mjs      # taps squares: solves puzzles, guesses a master move
```

Android: `npm run android:sync` builds `www/` and syncs the Capacitor project. GitHub Actions builds an APK on every push
and attaches it to a Release on every `v*` tag.

Content lives in `js/course.js` (stages, lessons, ranks), `js/books.js` (library) and `js/games.js` (games with notes;
`'12.'` = White's 12th move, a leading `!` marks a guess-the-move moment).
