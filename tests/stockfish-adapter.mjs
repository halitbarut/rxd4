// Node'da Stockfish npm paketini analyzeGame'in beklediği { analyze(fen, opts) } arayüzüne saran yardımcı.
import { createRequire } from 'node:module';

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

export function createNodeStockfishAdapter() {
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
      sf = initStockfish(process.env.ENGINE || 'lite-single', onLine); // ENGINE=single → tam NNUE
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

