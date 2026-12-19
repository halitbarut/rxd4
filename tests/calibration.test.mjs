// !! / ! kalibrasyon testi: tarihî oyunlardaki bilinen parlak hamleler ve "parlak olmaması gereken" hamleler.
// Uygulamadaki varsayılan derinlikle (14) analiz eder. Çalıştır: node tests/calibration.test.mjs
import { SAMPLE_GAMES } from '../js/openings.js';
import { analyzeGame } from '../js/analysis.js';
import { createNodeStockfishAdapter } from './stockfish-adapter.mjs';

const DEPTH = +(process.env.DEPTH || 14);
const game = name => SAMPLE_GAMES.find(g => g.pgn.includes(name)).pgn;

// must: bu sınıflardan biri OLMALI · not: bu sınıflardan biri OLMAMALI · soft: sadece raporlanır
const CASES = [
  { game: 'Isouard', ply: 19, san: 'Nxb5', must: ['brilliant'] },
  { game: 'Isouard', ply: 25, san: 'Rxd7', must: ['brilliant'] },
  { game: 'Isouard', ply: 9, san: 'Qxf3', not: ['brilliant', 'great'] },      // geri alma
  { game: 'Isouard', ply: 10, san: 'dxe5', not: ['brilliant', 'great'] },     // geri alma
  { game: 'Isouard', ply: 32, san: 'Nxb8', not: ['brilliant', 'great'] },     // zorunlu geri alma
  { game: 'Fischer', ply: 34, san: 'Be6', must: ['brilliant'] },              // vezir fedası
  { game: 'Fischer', ply: 22, san: 'Na4', soft: true },
  { game: 'Topalov', ply: 47, san: 'Rxd4', soft: true }, // ~derinlik 25+ gerektirir; DEPTH=26 ile dene
  { game: 'Kieseritzky', ply: 35, san: 'Bd6', soft: true },
];
// "Yüzyılın oyunu" gibi şaheserlerde bile 5ten fazla !! şüphelidir
const MAX_BRILLIANT_PER_GAME = 5;
// Kasparov–Topalov gibi keskin oyunlar gerçekten çok sayıda "tek hamle" içerir
const MAX_GREAT_PER_GAME = 12;

const engine = createNodeStockfishAdapter();
const cache = new Map();
let failures = 0;
const fail = msg => { failures++; console.log('  ✗ ' + msg); };

for (const name of [...new Set(CASES.map(c => c.game))]) {
  process.stdout.write(`${name} analiz ediliyor (derinlik ${DEPTH})… `);
  const t = Date.now();
  const res = await analyzeGame(game(name), engine, { depth: DEPTH });
  cache.set(name, res);
  const brill = res.moves.filter(m => m.classification === 'brilliant');
  const great = res.moves.filter(m => m.classification === 'great');
  console.log(`${((Date.now() - t) / 1000).toFixed(0)} sn · !!: ${brill.map(m => m.san).join(', ') || '—'} · !: ${great.map(m => m.san).join(', ') || '—'}`);
  if (brill.length > MAX_BRILLIANT_PER_GAME) fail(`${name}: ${brill.length} adet !! (en fazla ${MAX_BRILLIANT_PER_GAME} beklenir)`);
  if (great.length > MAX_GREAT_PER_GAME) fail(`${name}: ${great.length} adet ! (en fazla ${MAX_GREAT_PER_GAME} beklenir)`);
  for (const m of res.moves.slice(0, 6)) if (['brilliant', 'great'].includes(m.classification)) fail(`${name}: açılış hamlesi ${m.san} → ${m.classification}`);
}

console.log('\nHamle                     sınıf        beklenen');
for (const c of CASES) {
  const m = cache.get(c.game).moves[c.ply - 1];
  if (m.san !== c.san) { fail(`${c.game} ply ${c.ply}: ${c.san} beklendi, ${m.san} bulundu`); continue; }
  const exp = c.must ? c.must.join('|') : c.not ? '¬' + c.not.join('|') : '(rapor)';
  const ok = c.must ? c.must.includes(m.classification) : c.not ? !c.not.includes(m.classification) : true;
  console.log(`${ok ? '✓' : '✗'} ${(c.game + ' ' + m.moveNumber + (m.color === 'w' ? '.' : '...') + m.san).padEnd(24)} ${m.classification.padEnd(12)} ${exp}`);
  if (!ok) failures++;
}
engine.terminate?.();
console.log(failures ? `\n${failures} kalibrasyon hatası` : '\nKalibrasyon testi geçti.');
process.exit(failures ? 1 : 0);
