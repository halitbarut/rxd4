// Çeviri tutarlılığı: iki dilde aynı anahtarlar var mı, kodda kullanılan her anahtar tanımlı mı?
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { _DICT } from '../js/i18n.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tr = new Set(Object.keys(_DICT.tr)), en = new Set(Object.keys(_DICT.en));
const errors = [];
for (const k of tr) if (!en.has(k)) errors.push(`İngilizcede eksik: ${k}`);
// '.one' tekil biçimleri yalnızca gereken dilde bulunur
for (const k of en) if (!tr.has(k) && !k.endsWith('.one')) errors.push(`Türkçede eksik: ${k}`);

const files = ['index.html', ...fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f)];
const used = new Set();
for (const f of files) {
  const src = fs.readFileSync(path.join(root, f), 'utf8');
  for (const m of src.matchAll(/\bt\(\s*'([\w.]+)'/g)) used.add(m[1]);
  for (const m of src.matchAll(/data-i18n(?:-html|-ph|-title)?="([\w.]+)"/g)) used.add(m[1]);
}
// ('class.' + key gibi) önekler ve i18n.js'teki örnek yorum ('key') atlanır
for (const k of used) if (!tr.has(k) && !k.endsWith('.') && k !== 'key') errors.push(`Tanımsız anahtar: ${k}`);
for (const p of ['class.', 'head.']) for (const c of ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder', 'forced'])
  if (!tr.has(p + c)) errors.push(`Tanımsız anahtar: ${p + c}`);

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`PASS: i18n — ${tr.size} anahtar, iki dilde eşit; kodda ${used.size} anahtar kullanılıyor.`);
