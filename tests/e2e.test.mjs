import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const jsDirUrl = pathToFileURL(path.join(projectRoot, 'js') + path.sep).href;
const fixturesDir = path.join(__dirname, 'fixtures');

// package.json uses "type": "commonjs", while js/*.js are browser ES modules.
// Tell Node to treat files under js/ as ESM without modifying package.json.
registerHooks({
  load(url, context, nextLoad) {
    if (url.startsWith(jsDirUrl) && url.endsWith('.js')) {
      return nextLoad(url, { ...context, format: 'module' });
    }
    return nextLoad(url, context);
  },
});

const { Chess } = await import('../js/vendor/chess.js');
const { CLASSES, evalToWin } = await import('../js/classify.js');
const { analyzeGame } = await import('../js/analysis.js');

const require = createRequire(import.meta.url);
const initStockfish = require('stockfish');

const VALID_CLASS_KEYS = new Set(CLASSES.map((c) => c.key));
const HIGHLIGHT_CLASSES = new Set(['brilliant', 'great', 'mistake', 'blunder', 'miss']);

function parseInfoLine(line, sideToMove) {
  if (!line.startsWith('info ')) return null;
  if (/\b(upperbound|lowerbound)\b/.test(line)) return null;

  const depthMatch = line.match(/\bdepth (\d+)/);
  const scoreMatch = line.match(/\bscore (cp|mate) (-?\d+)/);
  const pvMatch = line.match(/\bpv (.+)$/);
  if (!depthMatch || !scoreMatch || !pvMatch) return null;

  const multipvMatch = line.match(/\bmultipv (\d+)/);
  const multipv = multipvMatch ? Number(multipvMatch[1]) : 1;
  const depth = Number(depthMatch[1]);
  const scoreType = scoreMatch[1];
  let scoreVal = Number(scoreMatch[2]);

  if (sideToMove === 'b') {
    scoreVal = scoreVal === 0 ? 0 : -scoreVal;
  }

  return {
    multipv,
    depth,
    eval: scoreType === 'mate' ? { mate: scoreVal } : { cp: scoreVal },
    pv: pvMatch[1].trim().split(/\s+/).filter(Boolean),
  };
}

function createNodeStockfishAdapter() {
  let sf = null;
  let ready = null;
  let active = null;
  let queue = Promise.resolve();

  function onLine(raw) {
    if (typeof raw !== 'string') return;
    for (const line of raw.split(/\r?\n/)) {
      if (!line) continue;
      if (ready && ready.phase === 'uci' && line === 'uciok') {
        ready.phase = 'ready';
        setImmediate(() => {
          sf.processCommand('setoption name Hash value 32');
          sf.processCommand('isready');
        });
        continue;
      }
      if (ready && ready.phase === 'ready' && line === 'readyok') {
        const res = ready.resolve;
        ready = null;
        res();
        continue;
      }
      if (!active) continue;
      if (line.startsWith('info ')) {
        const parsed = parseInfoLine(line, active.sideToMove);
        if (parsed) active.lines.set(parsed.multipv, parsed);
        continue;
      }
      if (line.startsWith('bestmove')) {
        const bm = line.split(/\s+/)[1];
        const bestmove = !bm || bm === '(none)' ? null : bm;
        const lines =
          bestmove === null
            ? []
            : [...active.lines.values()].sort((a, b) => a.multipv - b.multipv);
        const res = active.resolve;
        active = null;
        res({ bestmove, lines });
      }
    }
  }

  function ensureInit() {
    if (!sf) {
      sf = initStockfish('lite-single', onLine);
      const p = new Promise((resolve) => {
        ready = { phase: 'uci', resolve };
      });
      sf.processCommand('uci');
      return p;
    }
    return ready
      ? new Promise((resolve) => {
          const prev = ready.resolve;
          ready.resolve = () => {
            prev();
            resolve();
          };
        })
      : Promise.resolve();
  }

  return {
    analyze(fen, { depth = 10, multipv = 1 } = {}) {
      const run = async () => {
        await ensureInit();
        const sideToMove = fen.split(/\s+/)[1] || 'w';
        return new Promise((resolve) => {
          active = { sideToMove, lines: new Map(), resolve };
          sf.processCommand(`setoption name MultiPV value ${multipv}`);
          sf.processCommand(`position fen ${fen}`);
          sf.processCommand(`go depth ${depth}`);
        });
      };
      const next = queue.then(run, run);
      queue = next.catch(() => {});
      return next;
    },
    terminate() {
      if (sf) {
        sf.terminate();
        sf = null;
      }
    },
  };
}

function assertGameInvariants(name, pgn, result) {
  const loader = new Chess();
  loader.loadPgn(pgn);
  const history = loader.history({ verbose: true });
  const headers = loader.getHeaders();
  const startFen = headers?.FEN || undefined;
  const startTurn = startFen ? startFen.split(/\s+/)[1] : 'w';

  // moves.length == number of plies
  assert.equal(result.moves.length, history.length, `${name}: moves.length != plies`);

  let expectedColor = startTurn;
  let wMoves = 0;
  let bMoves = 0;

  for (let i = 0; i < result.moves.length; i++) {
    const m = result.moves[i];

    // ply numbering 1..N
    assert.equal(m.ply, i + 1, `${name}: ply mismatch at index ${i}`);

    // color alternates correctly from start position
    assert.equal(m.color, expectedColor, `${name}: color mismatch at ply ${m.ply}`);
    if (m.color === 'w') wMoves++;
    else bMoves++;
    expectedColor = expectedColor === 'w' ? 'b' : 'w';

    // fenAfter[i] == fenBefore[i+1] & evalAfter[i] deep-equals evalBefore[i+1]
    if (i < result.moves.length - 1) {
      const next = result.moves[i + 1];
      assert.equal(m.fenAfter, next.fenBefore, `${name}: fenAfter[${i}] != fenBefore[${i + 1}]`);
      assert.deepEqual(m.evalAfter, next.evalBefore, `${name}: evalAfter[${i}] != evalBefore[${i + 1}]`);
    }

    // valid ClassKey
    assert.ok(VALID_CLASS_KEYS.has(m.classification), `${name}: invalid classification ${m.classification} at ply ${m.ply}`);

    // 0 <= accuracy <= 100
    assert.ok(
      typeof m.accuracy === 'number' && m.accuracy >= 0 && m.accuracy <= 100,
      `${name}: accuracy out of range at ply ${m.ply}: ${m.accuracy}`
    );

    // 0 <= cpLoss <= 1000
    assert.ok(
      typeof m.cpLoss === 'number' && m.cpLoss >= 0 && m.cpLoss <= 1000,
      `${name}: cpLoss out of range at ply ${m.ply}: ${m.cpLoss}`
    );

    // winBefore/winAfter in [0, 100]
    assert.ok(
      typeof m.winBefore === 'number' && m.winBefore >= 0 && m.winBefore <= 100,
      `${name}: winBefore out of range at ply ${m.ply}: ${m.winBefore}`
    );
    assert.ok(
      typeof m.winAfter === 'number' && m.winAfter >= 0 && m.winAfter <= 100,
      `${name}: winAfter out of range at ply ${m.ply}: ${m.winAfter}`
    );
  }

  // counts sum per color == number of that color's moves
  for (const c of CLASSES) {
    assert.ok(c.key in result.counts.w, `${name}: missing counts.w.${c.key}`);
    assert.ok(c.key in result.counts.b, `${name}: missing counts.b.${c.key}`);
  }
  const sumW = Object.values(result.counts.w).reduce((a, b) => a + b, 0);
  const sumB = Object.values(result.counts.b).reduce((a, b) => a + b, 0);
  assert.equal(sumW, wMoves, `${name}: counts.w sum (${sumW}) != white moves (${wMoves})`);
  assert.equal(sumB, bMoves, `${name}: counts.b sum (${sumB}) != black moves (${bMoves})`);

  // accuracy.w/b is null or in [0, 100]
  for (const side of ['w', 'b']) {
    const acc = result.accuracy[side];
    assert.ok(
      acc === null || (typeof acc === 'number' && acc >= 0 && acc <= 100),
      `${name}: accuracy.${side} invalid: ${acc}`
    );
  }

  // Final position stalemate check
  const lastMove = result.moves.at(-1);
  if (loader.isStalemate()) {
    assert.deepEqual(lastMove.evalAfter, { cp: 0 }, `${name}: stalemate final eval should be { cp: 0 }, got ${JSON.stringify(lastMove.evalAfter)}`);
  }

  // Decisive mate game check
  if (loader.isCheckmate()) {
    const resStr = headers?.Result;
    if (resStr === '1-0') {
      assert.equal(evalToWin(lastMove.evalAfter, 'w'), 100, `${name}: expected mate eval favoring White`);
      assert.ok((lastMove.evalAfter.cp ?? 0) > 0 || (lastMove.evalAfter.mate ?? 0) > 0);
    } else if (resStr === '0-1') {
      assert.equal(evalToWin(lastMove.evalAfter, 'b'), 100, `${name}: expected mate eval favoring Black`);
      assert.ok((lastMove.evalAfter.cp ?? 0) < 0 || (lastMove.evalAfter.mate ?? 0) < 0);
    }
  }
}

function printSummary(name, result) {
  const accW = result.accuracy.w === null ? 'null' : `${result.accuracy.w}%`;
  const accB = result.accuracy.b === null ? 'null' : `${result.accuracy.b}%`;
  const countsW = Object.entries(result.counts.w).filter(([, n]) => n > 0).map(([k, n]) => `${k}:${n}`).join(', ');
  const countsB = Object.entries(result.counts.b).filter(([, n]) => n > 0).map(([k, n]) => `${k}:${n}`).join(', ');
  const notable = result.moves
    .filter((m) => HIGHLIGHT_CLASSES.has(m.classification))
    .map((m) => `${m.moveNumber}${m.color === 'w' ? '.' : '...'}${m.san}(${m.classification})`)
    .join(', ');

  console.log(`\n=== ${name} (${result.moves.length} plies) ===`);
  console.log(`  Accuracy: W=${accW}  B=${accB}`);
  console.log(`  Counts W: ${countsW || '(none)'}`);
  console.log(`  Counts B: ${countsB || '(none)'}`);
  console.log(`  Key moves: ${notable || '(none)'}`);
}

const fixtures = fs.readdirSync(fixturesDir).filter((f) => f.endsWith('.pgn')).sort();
assert.ok(fixtures.length > 0, 'No PGN fixtures found');

const engine = createNodeStockfishAdapter();
let failures = [];

try {
  for (const file of fixtures) {
    const text = fs.readFileSync(path.join(fixturesDir, file), 'utf8');
    // Uygulama gibi: çok oyunlu dosyaları önce tek tek oyunlara böl
    const games = text.replace(/\r\n?/g, '\n').trim().split(/\n\s*\n(?=\s*\[Event\s)/);
    for (const [gi, pgn] of games.entries()) {
      const label = games.length > 1 ? `${file}#${gi + 1}` : file;
      try {
        const result = await analyzeGame(pgn, engine, { depth: 10 });
        assertGameInvariants(label, pgn, result);
        printSummary(label, result);
      } catch (err) {
        failures.push({ file: label, err });
        console.error(`\n=== ${label} FAILED ===\n  ${err.message}`);
      }
    }
  }
} finally {
  engine.terminate();
}

if (failures.length > 0) {
  console.error(`\nE2E finished with ${failures.length} failure(s): ${failures.map((f) => f.file).join(', ')}`);
  process.exit(1);
}

console.log('\nAll E2E fixture tests passed!');
