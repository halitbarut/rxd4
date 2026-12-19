// Full game analysis pipeline using chess.js and any Engine-like adapter.

import { Chess } from './vendor/chess.js';
import {
  CLASSES,
  evalToWin,
  evalToCp,
  moveAccuracy,
  classifyMove,
  gameAccuracy,
} from './classify.js';

const PIECE_VALUE = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 100,
};

const MAX_CP_LOSS = 1000;
const TERMINAL_MATE_CP = 100000;
const MAX_PV_PLIES = 8;

function moveToUci(move) {
  return move.from + move.to + (move.promotion || '');
}

function createEmptyCounts() {
  const counts = {};
  for (const c of CLASSES) {
    counts[c.key] = 0;
  }
  return counts;
}

/**
 * Determine whether a piece of value >= 3 on `square` (belonging to `color`)
 * is attacked and either undefended or attacked by a lower-value piece.
 */
function isPieceHanging(chess, square, color) {
  const piece = chess.get(square);
  if (!piece || piece.color !== color) return false;
  const pieceVal = PIECE_VALUE[piece.type] ?? 0;
  if (pieceVal < 3 || piece.type === 'k') return false;

  const opp = color === 'w' ? 'b' : 'w';
  const attackers = chess.attackers(square, opp);
  if (attackers.length === 0) return false;

  const defenders = chess.attackers(square, color);
  if (defenders.length === 0) return true;

  let minAttackerVal = Infinity;
  for (const sq of attackers) {
    const attPiece = chess.get(sq);
    if (attPiece) {
      const val = PIECE_VALUE[attPiece.type] ?? 100;
      if (val < minAttackerVal) minAttackerVal = val;
    }
  }
  return minAttackerVal < pieceVal;
}

/**
 * Check whether `move` sacrifices material on `fenBefore` -> `fenAfter`.
 * (a) Moved piece (N/B/R/Q) lands on a square attacked by opponent and is
 *     undefended or attacked by a lower-value piece; OR
 * (b) Another own piece (N/B/R/Q) becomes newly hanging after the move.
 * Excludes queen promotions and captures of equal/higher-value pieces.
 */
export function isSacrifice(fenBefore, fenAfter, move) {
  if (move.promotion === 'q') return false;

  const movedVal = PIECE_VALUE[move.piece] ?? 0;
  const capturedVal = move.captured ? (PIECE_VALUE[move.captured] ?? 0) : 0;

  // Simple recapture / even or winning trade is not a sacrifice.
  if (capturedVal > 0 && capturedVal >= movedVal) return false;

  const afterChess = new Chess(fenAfter);

  // (a) Moved piece itself is sacrificed.
  if (movedVal >= 3 && move.piece !== 'k' && isPieceHanging(afterChess, move.to, move.color)) {
    return true;
  }

  // (b) Another own piece (N/B/R/Q) is left hanging after the move.
  const beforeChess = new Chess(fenBefore);
  const board = afterChess.board();
  for (const row of board) {
    for (const cell of row) {
      if (!cell) continue;
      if (cell.color !== move.color) continue;
      if (cell.square === move.to || cell.square === move.from) continue;
      const val = PIECE_VALUE[cell.type] ?? 0;
      if (val < 3 || cell.type === 'k') continue;

      // Skip squares where a piece wasn't already sitting before (e.g. castling rook).
      const prevCell = beforeChess.get(cell.square);
      if (!prevCell || prevCell.color !== move.color || prevCell.type !== cell.type) continue;

      if (!isPieceHanging(afterChess, cell.square, move.color)) continue;
      // Yeni açıkta kalan taş → feda. Zaten tehdit altındaydı ve kurtarılmadıysa da feda sayılır
      // (ör. Byrne–Fischer 17...Be6!!: saldırılan vezir bilerek yerinde bırakılıyor),
      // ama hamle en az o değerde bir taş alıyorsa bu sadece bir takas/ara hamledir.
      if (!isPieceHanging(beforeChess, cell.square, move.color) || capturedVal < val) return true;
    }
  }

  return false;
}

/**
 * Convert a UCI PV array from `fenBefore` to SAN notation (up to MAX_PV_PLIES).
 */
function pvToSan(fenBefore, pv) {
  if (!Array.isArray(pv) || pv.length === 0) return [];
  const copy = new Chess(fenBefore);
  const sanLine = [];
  const limit = Math.min(pv.length, MAX_PV_PLIES);
  for (let i = 0; i < limit; i++) {
    const uci = pv[i];
    if (!uci || uci.length < 4) break;
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length > 4 ? uci[4] : undefined;
    try {
      const m = copy.move({ from, to, promotion });
      if (!m) break;
      sanLine.push(m.san);
    } catch {
      break;
    }
  }
  return sanLine;
}

function getTerminalEval(chess) {
  if (chess.isCheckmate()) {
    // Side to move is checkmated. Store large cp in white POV so evalToWin/evalToCp are unambiguous.
    return { cp: chess.turn() === 'w' ? -TERMINAL_MATE_CP : TERMINAL_MATE_CP };
  }
  if (chess.isStalemate() || chess.isDraw()) {
    return { cp: 0 };
  }
  return null;
}

/**
 * Analyze a full PGN game using `engine` ({ analyze(fen, { depth, multipv }) }).
 * Terminal positions (checkmate/stalemate/draw) skip engine calls and are assigned
 * { cp: ±100000 } (checkmate, white POV) or { cp: 0 } (stalemate/draw).
 */
export async function analyzeGame(pgn, engine, { depth = 14, bookPly = 0, onProgress } = {}) {
  const loader = new Chess();
  loader.loadPgn(pgn);
  const history = loader.history({ verbose: true });
  const headers = loader.getHeaders();

  const startFen = headers?.FEN || undefined;
  const replay = startFen ? new Chess(startFen) : new Chess();

  const positions = [];
  positions.push({
    fen: replay.fen(),
    terminalEval: getTerminalEval(replay),
    legalMoveCount: replay.moves().length,
  });

  for (const h of history) {
    replay.move({ from: h.from, to: h.to, promotion: h.promotion });
    positions.push({
      fen: replay.fen(),
      terminalEval: getTerminalEval(replay),
      legalMoveCount: replay.moves().length,
    });
  }

  const total = positions.length;
  const evalResults = new Array(total);

  // Konumlar birbirinden bağımsız: hepsini aynı anda iste. Tek bir Engine çağrıları sıraya koyar,
  // EnginePool ise boştaki motorlara dağıtır (çok çekirdekte neredeyse doğrusal hızlanma).
  let done = 0;
  await Promise.all(positions.map(async (pos, i) => {
    if (pos.terminalEval !== null) {
      evalResults[i] = { eval: pos.terminalEval, bestmove: null, lines: [] };
    } else {
      const res = await engine.analyze(pos.fen, { depth, multipv: 2 });
      const lines = Array.isArray(res?.lines) ? res.lines : [];
      const topLine = lines.find((l) => l.multipv === 1) || lines[0];
      evalResults[i] = {
        eval: topLine?.eval ?? { cp: 0 },
        bestmove: res?.bestmove ?? topLine?.pv?.[0] ?? null,
        lines,
      };
    }
    done++;
    if (typeof onProgress === 'function') onProgress(done, total);
  }));

  const moves = [];
  const cpLossSum = { w: 0, b: 0 };
  const moveCounts = { w: 0, b: 0 };
  const counts = {
    w: createEmptyCounts(),
    b: createEmptyCounts(),
  };

  let prevClass = null;
  const ownPrevClass = { w: null, b: null };

  for (let i = 0; i < history.length; i++) {
    const h = history[i];
    const beforePos = positions[i];
    const beforeRes = evalResults[i];
    const afterRes = evalResults[i + 1];

    const color = h.color;
    const uci = moveToUci(h);
    const evalBefore = beforeRes.eval;
    const evalAfter = afterRes.eval;

    const winBefore = evalToWin(evalBefore, color);
    const winAfter = evalToWin(evalAfter, color);

    const bestMove = beforeRes.bestmove || '';
    const isBest = bestMove !== '' && uci === bestMove;

    const topLine = beforeRes.lines.find((l) => l.multipv === 1) || beforeRes.lines[0];
    const pv = topLine?.pv?.length ? topLine.pv : (bestMove ? [bestMove] : []);
    const bestLine = pvToSan(beforePos.fen, pv);
    const bestSan = bestLine[0] || '';

    const secondLine = beforeRes.lines.find((l) => l.multipv === 2) || beforeRes.lines[1];
    const secondBestWin =
      beforePos.legalMoveCount > 1 && secondLine?.eval
        ? evalToWin(secondLine.eval, color)
        : null;

    const rawCpLoss = evalToCp(evalBefore, color) - evalToCp(evalAfter, color);
    const cpLoss = Math.min(MAX_CP_LOSS, Math.max(0, Math.round(rawCpLoss)));

    const accuracy = moveAccuracy(winBefore, winAfter);
    const sacrifice = isSacrifice(beforePos.fen, positions[i + 1].fen, h);

    const classification = classifyMove({
      color,
      isBest,
      winBefore,
      winAfter,
      secondBestWin,
      legalMoveCount: beforePos.legalMoveCount,
      isSacrifice: sacrifice,
      opponentPrevClass: prevClass,
      ownPrevClass: ownPrevClass[color],
      bestWinBefore: winBefore,
      inBook: i < bookPly,
      // Rakibin az önce aldığı karede geri alma: doğal hamle, "Harika" sayılmaz
      // şaha cevap veren hamleler çoğunlukla zorunludur → "Harika" sayılmaz
      inCheck: new Chess(beforePos.fen).inCheck(),
      isRecapture: !!(h.captured && i > 0 && history[i - 1]?.captured && history[i - 1].to === h.to),
    });

    moves.push({
      ply: i + 1,
      moveNumber: Math.floor((i) / 2) + 1,
      color,
      san: h.san,
      uci,
      from: h.from,
      to: h.to,
      fenBefore: beforePos.fen,
      fenAfter: positions[i + 1].fen,
      evalBefore,
      evalAfter,
      bestMove,
      bestSan,
      bestLine,
      winBefore,
      winAfter,
      cpLoss,
      accuracy,
      classification,
    });

    cpLossSum[color] += cpLoss;
    moveCounts[color] += 1;
    counts[color][classification] += 1;
    prevClass = classification;
    ownPrevClass[color] = classification;
  }

  return {
    version: 1,
    depth,
    initialEval: evalResults[0].eval,
    moves,
    accuracy: {
      w: gameAccuracy(moves, 'w'),
      b: gameAccuracy(moves, 'b'),
    },
    acpl: {
      w: moveCounts.w > 0 ? Math.round((cpLossSum.w / moveCounts.w) * 10) / 10 : 0,
      b: moveCounts.b > 0 ? Math.round((cpLossSum.b / moveCounts.b) * 10) / 10 : 0,
    },
    counts,
  };
}
