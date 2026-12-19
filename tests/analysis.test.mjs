import assert from 'node:assert/strict';
import { createRequire, registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const jsDirUrl = pathToFileURL(path.join(projectRoot, 'js') + path.sep).href;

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

const {
  CLASSES,
  CLASS_MAP,
  winPercent,
  evalToWin,
  evalToCp,
  moveAccuracy,
  gameAccuracy,
  classifyMove,
} = await import('../js/classify.js');
const { analyzeGame, isSacrifice } = await import('../js/analysis.js');
const { Engine } = await import('../js/engine.js');

const require = createRequire(import.meta.url);
const initStockfish = require('stockfish');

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
    return ready ? new Promise((resolve) => {
      const prev = ready.resolve;
      ready.resolve = () => { prev(); resolve(); };
    }) : Promise.resolve();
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

async function runUnitTests() {
  // Engine export smoke check (no Worker instantiated)
  assert.equal(typeof Engine, 'function');

  // CLASSES order & CLASS_MAP
  const expectedKeys = [
    'brilliant', 'great', 'best', 'excellent', 'good',
    'book', 'inaccuracy', 'mistake', 'miss', 'blunder', 'forced',
  ];
  assert.deepEqual(CLASSES.map((c) => c.key), expectedKeys);
  // Etiketler seçili dile göre gelir
  const { setLang } = await import('../js/i18n.js');
  setLang('tr'); assert.equal(CLASS_MAP.brilliant.label, 'Muhteşem'); assert.equal(CLASS_MAP.blunder.label, 'Büyük Hata');
  setLang('en'); assert.equal(CLASS_MAP.brilliant.label, 'Brilliant'); assert.equal(CLASS_MAP.blunder.label, 'Blunder');
  assert.equal(CLASS_MAP.blunder.symbol, '??');
  assert.equal(CLASS_MAP.forced.symbol, '□');

  // winPercent / evalToWin / evalToCp
  assert.equal(Math.round(winPercent(0)), 50);
  assert.ok(winPercent(100000) > 99.99);
  assert.ok(winPercent(-100000) < 0.01);

  assert.equal(evalToWin({ mate: 3 }, 'w'), 100);
  assert.equal(evalToWin({ mate: 3 }, 'b'), 0);
  assert.equal(evalToWin({ mate: -2 }, 'w'), 0);
  assert.equal(evalToWin({ mate: -2 }, 'b'), 100);
  assert.equal(evalToWin({ cp: 100 }, 'w') > 50, true);
  assert.equal(evalToWin({ cp: 100 }, 'b') < 50, true);
  assert.equal(evalToWin({ cp: 100000 }, 'w'), 100);
  assert.equal(evalToWin({ cp: 100000 }, 'b'), 0);

  assert.equal(evalToCp({ mate: 1 }, 'w'), 9990);
  assert.equal(evalToCp({ mate: 1 }, 'b'), -9990);
  assert.equal(evalToCp({ mate: -3 }, 'w'), -9970);
  assert.equal(evalToCp({ mate: -3 }, 'b'), 9970);
  assert.equal(evalToCp({ cp: 150 }, 'b'), -150);

  // moveAccuracy & gameAccuracy
  assert.equal(moveAccuracy(50, 55), 100);
  assert.equal(moveAccuracy(50, 50), 100);
  assert.ok(moveAccuracy(60, 40) < 50 && moveAccuracy(60, 40) > 0);
  assert.equal(moveAccuracy(100, 0), 0);

  assert.equal(gameAccuracy([], 'w'), null);
  assert.equal(
    gameAccuracy([
      { color: 'w', classification: 'book', accuracy: 90 },
      { color: 'w', classification: 'forced', accuracy: 100 },
    ], 'w'),
    null
  );
  assert.equal(
    gameAccuracy([
      { color: 'w', classification: 'best', accuracy: 100 },
      { color: 'w', classification: 'book', accuracy: 20 },
      { color: 'b', classification: 'blunder', accuracy: 0 },
    ], 'w'),
    100
  );
  const mixed = gameAccuracy([
    { color: 'w', classification: 'best', accuracy: 100 },
    { color: 'w', classification: 'blunder', accuracy: 0 },
  ], 'w');
  assert.ok(mixed !== null && mixed > 20 && mixed < 50, `unexpected mixed accuracy: ${mixed}`);

  // classifyMove handcrafted contexts
  assert.equal(classifyMove({ legalMoveCount: 1, winBefore: 50, winAfter: 10, inBook: true }), 'forced');
  assert.equal(classifyMove({ legalMoveCount: 20, winBefore: 50, winAfter: 46, inBook: true }), 'book');
  assert.equal(classifyMove({ legalMoveCount: 20, winBefore: 50, winAfter: 42, inBook: true }), 'inaccuracy');
  assert.equal(
    classifyMove({
      legalMoveCount: 20, isBest: true, isSacrifice: true,
      winBefore: 70, winAfter: 69, secondBestWin: 50,
    }),
    'brilliant'
  );
  // Already totally winning (>97) -> not brilliant
  assert.equal(
    classifyMove({
      legalMoveCount: 20, isBest: true, isSacrifice: true,
      winBefore: 98, winAfter: 98, secondBestWin: 95,
    }),
    'best'
  );
  assert.equal(
    classifyMove({
      legalMoveCount: 20, isBest: true, isSacrifice: false,
      winBefore: 65, winAfter: 65, secondBestWin: 45,
    }),
    'great'
  );
  assert.equal(
    classifyMove({
      legalMoveCount: 20, isBest: false, isSacrifice: false,
      winBefore: 65, winAfter: 64.5, secondBestWin: 60,
    }),
    'best'
  );
  assert.equal(
    classifyMove({
      legalMoveCount: 20, isBest: false, winBefore: 70, winAfter: 60,
      opponentPrevClass: 'blunder',
    }),
    'miss'
  );
  // Low winAfter (<30) should not be 'miss'
  assert.equal(
    classifyMove({
      legalMoveCount: 20, isBest: false, winBefore: 35, winAfter: 20,
      opponentPrevClass: 'mistake',
    }),
    'mistake'
  );
  assert.equal(classifyMove({ legalMoveCount: 20, isBest: false, winBefore: 50, winAfter: 48.5 }), 'excellent');
  assert.equal(classifyMove({ legalMoveCount: 20, isBest: false, winBefore: 50, winAfter: 46 }), 'good');
  assert.equal(classifyMove({ legalMoveCount: 20, isBest: false, winBefore: 50, winAfter: 42 }), 'inaccuracy');
  assert.equal(classifyMove({ legalMoveCount: 20, isBest: false, winBefore: 50, winAfter: 35 }), 'mistake');
  assert.equal(classifyMove({ legalMoveCount: 20, isBest: false, winBefore: 50, winAfter: 20 }), 'blunder');

  // isSacrifice quick checks
  assert.equal(
    isSacrifice(
      'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
      'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
      { color: 'w', from: 'd1', to: 'd8', piece: 'q', captured: 'q' }
    ),
    false
  );
  assert.equal(
    isSacrifice(
      '8/P7/8/8/8/8/8/k6K w - - 0 1',
      'Q7/8/8/8/8/8/8/k6K b - - 0 1',
      { color: 'w', from: 'a7', to: 'a8', piece: 'p', promotion: 'q' }
    ),
    false
  );

  console.log('Unit tests passed!');
}

function formatEval(ev) {
  if (!ev) return '?';
  if ('mate' in ev && ev.mate !== undefined) return `M${ev.mate}`;
  if (Math.abs(ev.cp) >= 100000) return ev.cp > 0 ? '+#' : '-#';
  return (ev.cp >= 0 ? '+' : '') + (ev.cp / 100).toFixed(2);
}

function printGameReport(title, result) {
  console.log(`\n=== ${title} (depth=${result.depth}) ===`);
  console.log(`Initial eval: ${formatEval(result.initialEval)}`);
  console.log('ply  move   side  class       cpLoss  winB->winA      best');
  console.log('---  -----  ----  ----------  ------  --------------  ----');
  for (const m of result.moves) {
    const ply = String(m.ply).padStart(3);
    const san = `${m.moveNumber}${m.color === 'w' ? '.' : '...'}${m.san}`.padEnd(9);
    const cls = m.classification.padEnd(10);
    const cpl = String(m.cpLoss).padStart(6);
    const win = `${m.winBefore.toFixed(1)}->${m.winAfter.toFixed(1)}`.padEnd(14);
    console.log(`${ply}  ${san}  ${m.color}   ${cls}  ${cpl}  ${win}  ${m.bestSan}`);
  }
  console.log(`Accuracy: W=${result.accuracy.w}%  B=${result.accuracy.b}%`);
  console.log(`ACPL:     W=${result.acpl.w}   B=${result.acpl.b}`);
  const nonZeroW = Object.entries(result.counts.w).filter(([, n]) => n > 0).map(([k, n]) => `${k}:${n}`).join(', ');
  const nonZeroB = Object.entries(result.counts.b).filter(([, n]) => n > 0).map(([k, n]) => `${k}:${n}`).join(', ');
  console.log(`Counts W: ${nonZeroW}`);
  console.log(`Counts B: ${nonZeroB}`);
}

await runUnitTests();

const engine = createNodeStockfishAdapter();
try {
  const operaPgn =
    '1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8# 1-0';
  const blunderPgn =
    '1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qxf7# 1-0';

  const progress1 = [];
  const opera = await analyzeGame(operaPgn, engine, {
    depth: 10,
    onProgress: (done, total) => progress1.push([done, total]),
  });
  printGameReport('Opera Game (Morphy 1858)', opera);

  assert.equal(opera.moves.length, 33);
  assert.equal(progress1.length, 34);
  assert.deepEqual(progress1.at(-1), [34, 34]);
  const totalCountW = Object.values(opera.counts.w).reduce((a, b) => a + b, 0);
  const totalCountB = Object.values(opera.counts.b).reduce((a, b) => a + b, 0);
  assert.equal(totalCountW, 17);
  assert.equal(totalCountB, 16);
  for (const c of CLASSES) {
    assert.ok(c.key in opera.counts.w);
    assert.ok(c.key in opera.counts.b);
  }

  const blunder = await analyzeGame(blunderPgn, engine, { depth: 10 });
  printGameReport("Scholar's Mate Blunder Game", blunder);

  assert.equal(blunder.moves.length, 7);
  const nf6 = blunder.moves.find((m) => m.ply === 6);
  assert.equal(nf6.san, 'Nf6');
  assert.equal(nf6.classification, 'blunder', `Expected 3...Nf6 to be blunder, got ${nf6.classification}`);
  const mateMove = blunder.moves.at(-1);
  assert.equal(mateMove.evalAfter.cp, 100000);

  const keyMoves = [19, 25, 31].map((ply) => opera.moves.find((m) => m.ply === ply));
  console.log('\nKey Opera Game moves:', keyMoves.map((m) => `${m.moveNumber}.${m.san}=${m.classification}`).join(', '));
  const hasBrilliantOrGreat = keyMoves.some((m) => m.classification === 'brilliant' || m.classification === 'great');
  assert.ok(hasBrilliantOrGreat, 'Expected at least one of 10.Nxb5 / 13.Rxd7 / 16.Qb8+ to be brilliant or great');

  console.log('\nAll analysis integration tests passed!');
} finally {
  engine.terminate();
}
