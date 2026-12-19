# Satranç Analiz — module contract

Static browser app (no build step, no server code). Plain ES modules, served by any static
HTTP server from this folder. UI language: **Turkish**. All modules live in `js/`, styles in `css/`.

Vendored libraries (do not edit):
- `js/vendor/chess.js` — chess.js ESM: `import { Chess } from './vendor/chess.js'`
- `js/vendor/chessground.js` — board (ESM, exports `Chessground`)
- `js/vendor/stockfish-19-lite-single.js`, `stockfish-19-lite.js` (multi-thread), `stockfish-19-single.js` (full NNUE, 99 MB) + `.wasm` — Stockfish 19 as Web Workers speaking UCI via postMessage.
  In Node: `require('stockfish')('lite-single', onLine)` → `.processCommand(cmd)`, `.terminate()` (package in node_modules).

## Shared types

```
Eval = { cp: number } | { mate: number }   // ALWAYS from WHITE's point of view.
                                           // mate: +3 = white mates in 3, -2 = black mates in 2, 0 = side to move is mated
ClassKey = 'brilliant'|'great'|'best'|'excellent'|'good'|'book'|'inaccuracy'|'mistake'|'miss'|'blunder'|'forced'
```

Win% (mover or white perspective) from centipawns: `50 + 50 * (2 / (1 + exp(-0.00368208 * cp)) - 1)`;
mate for the side ⇒ 100, mated ⇒ 0.

### MoveAnalysis
```
{
  ply,                 // 1-based half-move index
  moveNumber,          // full move number
  color,               // 'w' | 'b'  (who played it)
  san, uci, from, to,
  fenBefore, fenAfter,
  evalBefore: Eval,    // engine eval of position before the move (best play), white POV
  evalAfter: Eval,     // engine eval of position after the move, white POV
  bestMove: string,    // uci of engine best move in fenBefore
  bestSan: string,
  bestLine: string[],  // SAN principal variation from fenBefore, up to 8 plies
  winBefore, winAfter, // MOVER's win% 0..100
  cpLoss,              // >= 0, mover POV, capped at 1000
  accuracy,            // 0..100 move accuracy
  classification: ClassKey
}
```

### AnalysisResult
```
{
  version: 1,
  depth,
  initialEval: Eval,
  moves: MoveAnalysis[],
  accuracy: { w: number, b: number },     // 0..100
  acpl:     { w: number, b: number },     // average centipawn loss
  counts:   { w: {<ClassKey>: n, ...}, b: {...} }   // every ClassKey present, 0 if none
}
```

### Game (stored record, what the library & stats see)
```
{
  id: string,
  pgn: string,
  headers: { White, Black, Result, Date, Event, Site, WhiteElo, BlackElo, TimeControl, ECO, Termination },  // strings, may be missing
  userColor: 'w' | 'b',          // which side the user played
  opening: { eco, name } | null,
  importedAt: number,             // ms epoch
  analysis: AnalysisResult | null,
  notes: { [ply: number]: string },
  favorite: boolean
}
```

## Modules

- `js/classify.js` — pure functions, no DOM:
  `CLASSES` (ordered meta: `{ key, label, symbol, color }` per ClassKey, Turkish labels),
  `winPercent(cp)`, `evalToWin(eval, color)` (win% for `color`), `moveAccuracy(winBefore, winAfter)`,
  `classifyMove(ctx)`, `gameAccuracy(moves, color)`.
- `js/engine.js` — `export class Engine` (browser Worker wrapper):
  `constructor(path = 'js/vendor/stockfish-19-lite-single.js')`, `init(): Promise`,
  `analyze(fen, { depth = 14, multipv = 1 }): Promise<{ bestmove, lines: [{ multipv, depth, eval: Eval, pv: uci[] }] }>`
  (calls are queued/serialised), `startInfinite(fen, { multipv = 3 }, onUpdate(lines))`, `stop(): Promise`, `terminate()`.
  `constructor(path, { threads = 1, hash = 32 })`. `export class EnginePool(path, size, opts)` has the same `analyze()`
  and spreads calls over `size` single-thread engines; the app uses a pool for batch game analysis and a separate Engine for live analysis.
- `js/fetchgames.js` — `fetchUserGames(site: 'chesscom'|'lichess', username, max, onStatus) → Promise<string[]>` (PGNs), `sourceKey(headers)`.
- `js/analysis.js` — `analyzeGame(pgn, engine, { depth = 14, bookPly = 0, onProgress(done, total) }) → Promise<AnalysisResult>`.
  `engine` only needs `analyze(fen, opts)` (so it can be tested in Node with an adapter).
- `js/openings.js` — `OPENINGS` list and `identifyOpening(sanMoves: string[]) → { eco, name, ply } | null`
  (longest matching line; `ply` = number of matched half-moves = book depth).
  Also `SAMPLE_GAMES: { title, pgn }[]` (famous historical games, valid PGN).
- `js/evalgraph.js` — `renderEvalGraph(container, { evals: Eval[], classes: (ClassKey|null)[], current, onSelect(ply) }) → { update({ current }), destroy() }`.
  `evals[0]` = start position, `evals[i]` = after ply i.
- `js/stats.js` — `renderStats(container, games: Game[], { onOpenGame(id) })`. Styles in `css/stats.css`.
- `js/storage.js`, `js/app.js`, `index.html`, `css/style.css` — app shell (owned by the orchestrator).

## Design tokens (defined on :root in css/style.css — use these, do not redefine)
```
--bg:#12151a; --panel:#1b2028; --panel-2:#232a34; --panel-3:#2c3440; --border:#333c48;
--text:#e6eaf0; --muted:#94a0b0; --accent:#10b981; --accent-2:#0e8f6a; --danger:#ef4444;
--radius:10px; --font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
Classification colors: brilliant #a855f7, great #3b82f6, best #10b981, excellent #34d399, good #7fa38a,
book #d4a373, inaccuracy #eab308, mistake #f97316, miss #ec4899, blunder #ef4444, forced #7fa38a
```
Dark theme, dark slate look.
