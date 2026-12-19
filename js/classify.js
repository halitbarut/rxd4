// Pure chess move classification and accuracy helpers (no DOM, no imports).

export const CLASSES = [
  { key: 'brilliant',  label: 'Muhteşem',   symbol: '!!', color: '#a855f7' },
  { key: 'great',      label: 'Harika',     symbol: '!',  color: '#3b82f6' },
  { key: 'best',       label: 'En İyi',     symbol: '✔',  color: '#10b981' },
  { key: 'excellent',  label: 'Mükemmel',   symbol: '✓',  color: '#34d399' },
  { key: 'good',       label: 'İyi',        symbol: '+',  color: '#7fa38a' },
  { key: 'book',       label: 'Kitap',      symbol: '≡',  color: '#d4a373' },
  { key: 'inaccuracy', label: 'Yanlışlık',  symbol: '?!', color: '#eab308' },
  { key: 'mistake',    label: 'Hata',       symbol: '?',  color: '#f97316' },
  { key: 'miss',       label: 'Kaçırılan',  symbol: '×',  color: '#ec4899' },
  { key: 'blunder',    label: 'Büyük Hata', symbol: '??', color: '#ef4444' },
  { key: 'forced',     label: 'Zorunlu',    symbol: '□',  color: '#94a3b8' },
];

export const CLASS_MAP = Object.fromEntries(CLASSES.map((c) => [c.key, c]));

// Tunable classification thresholds (win% loss L = winBefore - winAfter, clamped >= 0).
export const BOOK_MAX_LOSS = 5;
export const BRILLIANT_MAX_LOSS = 3;
// fedadan sonra konum belirgin iyi olmalı (eşit bir karmaşada her feda !! sayılmasın)
export const BRILLIANT_MIN_WIN_AFTER = 55;
// zaten ezici üstünlükteyken (≈ +4 ve üstü) yapılan "feda" artık sürpriz değildir
export const BRILLIANT_MAX_WIN_BEFORE = 97;
export const GREAT_MAX_LOSS = 1;
export const GREAT_MIN_GAP = 20;
// 2. en iyi hamle hâlâ bu kadar iyi sonuç veriyorsa hamle "tek hamle" sayılmaz
export const GREAT_MAX_SECOND_WIN = 55;
export const GREAT_MIN_WIN_AFTER = 35;
// 3 veya daha az yasal hamle varsa (çoğu zaman şah kaçışı) "tek iyi hamle" bulmak marifet sayılmaz
export const GREAT_MIN_LEGAL_MOVES = 4;
export const GREAT_MAX_WIN_BEFORE = 97;
export const BEST_MAX_LOSS = 0.5;
export const MISS_MIN_LOSS = 7;
export const MISS_MIN_WIN_AFTER = 30;
export const EXCELLENT_MAX_LOSS = 2;
export const GOOD_MAX_LOSS = 5;
export const INACCURACY_MAX_LOSS = 10;
export const MISTAKE_MAX_LOSS = 20;

export const MATE_CP_BASE = 10000;
export const MATE_CP_STEP = 10;

export const THRESHOLDS = {
  BOOK_MAX_LOSS,
  BRILLIANT_MAX_LOSS,
  BRILLIANT_MIN_WIN_AFTER,
  BRILLIANT_MAX_WIN_BEFORE,
  GREAT_MAX_LOSS,
  GREAT_MIN_GAP,
  GREAT_MAX_WIN_BEFORE,
  BEST_MAX_LOSS,
  MISS_MIN_LOSS,
  MISS_MIN_WIN_AFTER,
  EXCELLENT_MAX_LOSS,
  GOOD_MAX_LOSS,
  INACCURACY_MAX_LOSS,
  MISTAKE_MAX_LOSS,
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Convert centipawns (from the perspective of interest) to winning percentage 0..100.
 * Handles very large cp values (e.g. ±100000 used for terminal checkmates) safely.
 */
export function winPercent(cp) {
  const win = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
  return clamp(win, 0, 100);
}

/**
 * Convert a white-POV Eval object ({ cp } | { mate }) to win% (0..100) for `color` ('w'|'b').
 * Note: analysis.js encodes terminal checkmates as { cp: -100000 } (white mated) or
 * { cp: 100000 } (black mated) so eval sign is unambiguous without side-to-move context.
 * If a raw { mate: 0 } is passed directly, -0 is treated as white mated and +0 as mated (0).
 */
export function evalToWin(evalObj, color = 'w') {
  if (!evalObj) return 50;
  if ('mate' in evalObj && evalObj.mate !== undefined && evalObj.mate !== null) {
    const m = evalObj.mate;
    if (m > 0) return color === 'w' ? 100 : 0;
    if (m < 0 || Object.is(m, -0)) return color === 'w' ? 0 : 100;
    // Un-signed { mate: 0 }: side to move is mated.
    return 0;
  }
  const cp = evalObj.cp ?? 0;
  return winPercent(color === 'w' ? cp : -cp);
}

/**
 * Convert a white-POV Eval object to centipawns from `color`'s perspective.
 * Mate scores map to ±(10000 - |n| * 10), preserving mate distance ordering.
 */
export function evalToCp(evalObj, color = 'w') {
  if (!evalObj) return 0;
  if ('mate' in evalObj && evalObj.mate !== undefined && evalObj.mate !== null) {
    const m = evalObj.mate;
    if (m > 0) {
      const wcp = Math.max(MATE_CP_BASE - Math.abs(m) * MATE_CP_STEP, 1000);
      return color === 'w' ? wcp : -wcp;
    }
    if (m < 0 || Object.is(m, -0)) {
      const wcp = -Math.max(MATE_CP_BASE - Math.abs(m) * MATE_CP_STEP, 1000);
      return color === 'w' ? wcp : -wcp;
    }
    // Un-signed { mate: 0 }: side to move is mated.
    return -MATE_CP_BASE;
  }
  const cp = evalObj.cp ?? 0;
  return color === 'w' ? cp : -cp;
}

/**
 * Lichess move accuracy formula (0..100).
 */
export function moveAccuracy(winBefore, winAfter) {
  if (winAfter >= winBefore) return 100;
  const raw = 103.1668 * Math.exp(-0.04354 * (winBefore - winAfter)) - 3.1669;
  return clamp(raw, 0, 100);
}

/**
 * Compute overall game accuracy (0..100, rounded to 1 decimal) for `color`.
 * Excludes 'book' and 'forced' moves. Returns null if there are no eligible moves.
 * Uses the average of arithmetic mean and shifted harmonic mean (smooth at 0).
 */
export function gameAccuracy(moves, color) {
  const eligible = moves.filter(
    (m) => m.color === color && m.classification !== 'book' && m.classification !== 'forced'
  );
  if (eligible.length === 0) return null;

  let sum = 0;
  let invSum = 0;
  for (const m of eligible) {
    const acc = clamp(m.accuracy ?? 0, 0, 100);
    sum += acc;
    invSum += 1 / (acc + 1);
  }
  const arith = sum / eligible.length;
  const harm = clamp(eligible.length / invSum - 1, 0, 100);
  const combined = (arith + harm) / 2;
  return Math.round(clamp(combined, 0, 100) * 10) / 10;
}

/**
 * Classify a single move using mover-POV win percentages and tactical context.
 */
export function classifyMove(ctx) {
  const {
    isBest = false,
    winBefore = 50,
    winAfter = 50,
    secondBestWin = null,
    legalMoveCount,
    isSacrifice = false,
    opponentPrevClass = null,
    inBook = false,
    isRecapture = false,
    inCheck = false,
    ownPrevClass = null,
  } = ctx;

  const loss = Math.max(0, winBefore - winAfter);

  if (legalMoveCount === 1) return 'forced';
  if (inBook && loss < BOOK_MAX_LOSS) return 'book';

  if (
    isSacrifice &&
    // aynı kombinasyonun devamı: sadece ilk feda !! alır
    ownPrevClass !== 'brilliant' &&
    loss <= BRILLIANT_MAX_LOSS &&
    winAfter >= BRILLIANT_MIN_WIN_AFTER &&
    winBefore <= BRILLIANT_MAX_WIN_BEFORE
  ) {
    return 'brilliant';
  }

  if (
    (isBest || loss <= GREAT_MAX_LOSS) &&
    secondBestWin !== null &&
    winBefore - secondBestWin >= GREAT_MIN_GAP &&
    secondBestWin <= GREAT_MAX_SECOND_WIN &&
    winAfter >= GREAT_MIN_WIN_AFTER &&
    !isRecapture &&
    !inCheck &&
    !(legalMoveCount <= GREAT_MIN_LEGAL_MOVES - 1) &&
    winBefore < GREAT_MAX_WIN_BEFORE
  ) {
    return 'great';
  }

  if (isBest || loss <= BEST_MAX_LOSS) return 'best';

  if (
    (opponentPrevClass === 'mistake' || opponentPrevClass === 'blunder') &&
    loss >= MISS_MIN_LOSS &&
    winAfter >= MISS_MIN_WIN_AFTER
  ) {
    return 'miss';
  }

  if (loss < EXCELLENT_MAX_LOSS) return 'excellent';
  if (loss < GOOD_MAX_LOSS) return 'good';
  if (loss < INACCURACY_MAX_LOSS) return 'inaccuracy';
  if (loss < MISTAKE_MAX_LOSS) return 'mistake';
  return 'blunder';
}
