import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

// package.json sets "type": "commonjs", while js/*.js are browser ES modules.
// Tell Node to parse files under /js/ as ES modules when loading them.
const jsDirUrl = new URL('../js/', import.meta.url).href;
registerHooks({
  load(url, context, nextLoad) {
    if (url.startsWith(jsDirUrl) && url.endsWith('.js')) {
      return {
        format: 'module',
        shortCircuit: true,
        source: readFileSync(fileURLToPath(url), 'utf8'),
      };
    }
    return nextLoad(url, context);
  },
});

const { Chess } = await import('../js/vendor/chess.js');
const { OPENINGS, identifyOpening, SAMPLE_GAMES } = await import('../js/openings.js');

// 1. Minimum count & ECO family coverage
assert.ok(Array.isArray(OPENINGS), 'OPENINGS must be an array');
assert.ok(
  OPENINGS.length >= 180,
  `Expected at least 180 openings, got ${OPENINGS.length}`
);

const ecoFamilies = new Map([
  ['A', 0],
  ['B', 0],
  ['C', 0],
  ['D', 0],
  ['E', 0],
]);

// 2. Validate every opening line is legal and no duplicate move strings
const seenMoves = new Set();
for (const entry of OPENINGS) {
  assert.ok(entry.eco && typeof entry.eco === 'string', `Missing eco on ${entry.name}`);
  assert.ok(entry.name && typeof entry.name === 'string', `Missing name for ${entry.eco}`);
  assert.ok(entry.moves && typeof entry.moves === 'string', `Missing moves on ${entry.name}`);

  const family = entry.eco[0];
  assert.ok(ecoFamilies.has(family), `Invalid ECO family "${entry.eco}" on ${entry.name}`);
  ecoFamilies.set(family, ecoFamilies.get(family) + 1);

  if (seenMoves.has(entry.moves)) {
    throw new Error(`Duplicate move string "${entry.moves}" on opening "${entry.name}"`);
  }
  seenMoves.add(entry.moves);

  const chess = new Chess();
  const tokens = entry.moves.split(' ');
  for (let i = 0; i < tokens.length; i++) {
    const san = tokens[i];
    if (!san || /^\d+\./.test(san)) {
      throw new Error(`Invalid token "${san}" in opening "${entry.name}" (${entry.moves})`);
    }
    try {
      const moved = chess.move(san);
      if (!moved) {
        throw new Error(`Illegal move "${san}" at ply ${i + 1}`);
      }
    } catch (err) {
      throw new Error(
        `Illegal move "${san}" at ply ${i + 1} in opening "${entry.name}" (${entry.eco}): ${err.message}`
      );
    }
  }
}

for (const [fam, count] of ecoFamilies.entries()) {
  assert.ok(count > 0, `ECO family ${fam} has no openings`);
}

// 3. Test identifyOpening behavior
assert.equal(identifyOpening([]), null, 'Empty moves should return null');
assert.equal(identifyOpening(['h4', 'a5']), null, 'Unlisted opening should return null');

const italian = identifyOpening(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']);
assert.deepEqual(italian, { eco: 'C50', name: 'Italian Game', ply: 5 });

// Longest prefix match + stripping check/mate and annotation glyphs
const giuoco = identifyOpening(['e4!', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+!', 'Nc3']);
assert.deepEqual(giuoco, { eco: 'C54', name: 'Giuoco Piano: Classical Main Line', ply: 12 });

const moscow = identifyOpening(['e4', 'c5', 'Nf3', 'd6', 'Bb5']);
assert.deepEqual(moscow, { eco: 'B51', name: 'Sicilian Defense: Moscow Variation', ply: 5 });

const parentFallback = identifyOpening(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'b5', 'Bb3', 'Na5']);
assert.deepEqual(parentFallback, { eco: 'C70', name: 'Ruy Lopez: Morphy Defense', ply: 6 });

const frenchParent = identifyOpening(['e4', 'e6', 'g3']);
assert.deepEqual(frenchParent, { eco: 'C00', name: 'French Defense', ply: 2 });

// 4. Validate SAMPLE_GAMES
assert.equal(SAMPLE_GAMES.length, 5, `Expected 5 sample games, got ${SAMPLE_GAMES.length}`);
const requiredHeaders = ['Event', 'Site', 'Date', 'White', 'Black', 'Result'];
const mateExpected = new Set([
  'Morphy vs. Duke of Brunswick & Count Isouard (Opera Game, 1858)',
  'Anderssen vs. Kieseritzky (Immortal Game, 1851)',
  'Anderssen vs. Dufresne (Evergreen Game, 1852)',
  'Donald Byrne vs. Bobby Fischer (Game of the Century, 1956)',
]);

for (const game of SAMPLE_GAMES) {
  assert.ok(game.title && typeof game.title === 'string', 'Sample game missing title');
  assert.ok(game.pgn && typeof game.pgn === 'string', `Sample game "${game.title}" missing pgn`);

  const chess = new Chess();
  chess.loadPgn(game.pgn);

  const headers = chess.getHeaders();
  for (const h of requiredHeaders) {
    assert.ok(headers[h], `Sample game "${game.title}" missing header ${h}`);
  }

  const moves = chess.history();
  assert.ok(moves.length > 0, `Sample game "${game.title}" has no moves`);

  if (mateExpected.has(game.title)) {
    assert.ok(chess.isCheckmate(), `Expected checkmate in "${game.title}"`);
    const winner = chess.turn() === 'w' ? '0-1' : '1-0';
    assert.equal(
      headers.Result,
      winner,
      `Result mismatch in "${game.title}": header=${headers.Result}, board=${winner}`
    );
  } else {
    assert.equal(headers.Result, '1-0', `Unexpected result in "${game.title}"`);
  }

  const opening = identifyOpening(moves);
  assert.ok(opening, `Expected an opening match for "${game.title}"`);
}

console.log(`PASS: ${OPENINGS.length} openings validated (no duplicates, all legal)`);
console.log(
  'ECO breakdown:',
  [...ecoFamilies.entries()].map(([k, v]) => `${k}=${v}`).join(', ')
);
console.log(`PASS: ${SAMPLE_GAMES.length} sample games loaded and verified`);
for (const game of SAMPLE_GAMES) {
  const c = new Chess();
  c.loadPgn(game.pgn);
  const op = identifyOpening(c.history());
  console.log(
    `  - ${game.title}: ${c.history().length} plies, result ${c.getHeaders().Result}, mate=${c.isCheckmate()}, opening=${op?.eco} ${op?.name}`
  );
}
