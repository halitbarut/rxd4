import { Chess } from './vendor/chess.js';
import { Chessground } from './vendor/chessground.js';
import * as store from './storage.js';
import { Engine, EnginePool } from './engine.js';
import { analyzeGame } from './analysis.js';
import { CLASSES, evalToWin } from './classify.js';
import { OPENINGS, SAMPLE_GAMES } from './openings.js';
import { renderEvalGraph } from './evalgraph.js';
import { renderStats } from './stats.js';
import { fetchUserGames, sourceKey } from './fetchgames.js';

const $ = (sel, root = document) => root.querySelector(sel);
const view = $('#view');
const CLASS = Object.fromEntries(CLASSES.map(c => [c.key, c]));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ------------------------------------------------------------------ yardımcılar
function toast(msg, kind = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function fmtEval(ev) {
  if (!ev) return '…';
  if ('mate' in ev && ev.mate !== undefined) {
    if (ev.mate === 0) return '#';
    return (ev.mate > 0 ? '' : '-') + 'M' + Math.abs(ev.mate);
  }
  if (Math.abs(ev.cp) >= 50000) return ev.cp > 0 ? '1-0' : '0-1';
  const v = ev.cp / 100;
  return (v > 0 ? '+' : '') + v.toFixed(2);
}
const evalNeg = ev => ev && (('mate' in ev && ev.mate !== undefined) ? ev.mate < 0 : ev.cp < 0);
const whiteWin = ev => ev ? evalToWin(ev, 'w') : 50;

function classIcon(key, extra = '') {
  const c = CLASS[key];
  if (!c) return '';
  return `<span class="cicon ${extra}" style="background:${c.color}" title="${esc(c.label)}">${esc(c.symbol)}</span>`;
}

// "12." / "12..." önekini hamleden ÖNCEKİ konumun FEN'inden üretir (FEN'le başlayan oyunlarda da doğru)
function movePrefix(fenBefore, forceBlackDots = true) {
  const [, turn, , , , full] = fenBefore.split(' ');
  return turn === 'w' ? `${full}. ` : (forceBlackDots ? `${full}... ` : '');
}

function splitPgn(text) {
  const t = text.replace(/\r\n?/g, '\n').trim();
  if (!t) return [];
  const parts = t.split(/\n\s*\n(?=\s*\[Event\s)/);
  return parts.map(p => p.trim()).filter(Boolean);
}

function resultFor(game) {
  const r = game.headers?.Result;
  if (r === '1/2-1/2') return 'D';
  if (r === '1-0') return game.userColor === 'w' ? 'W' : 'L';
  if (r === '0-1') return game.userColor === 'b' ? 'W' : 'L';
  return 'U';
}
const RES_LABEL = { W: 'G', L: 'M', D: '½', U: '–' };
const RES_TEXT = { W: 'Galibiyet', L: 'Mağlubiyet', D: 'Beraberlik', U: 'Sonuçsuz' };

function fmtDate(game) {
  const t = store.parseDate(game.headers?.Date);
  const d = new Date(t || game.importedAt);
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ------------------------------------------------------------------ açılış tanıma (konuma göre, transpozisyonları da yakalar)
let openingIndex = null;
function posKey(fen) { return fen.split(' ').slice(0, 3).join(' '); }
function buildOpeningIndex() {
  openingIndex = new Map();
  for (const o of OPENINGS) {
    const c = new Chess();
    try {
      for (const san of o.moves.split(/\s+/)) c.move(san);
      const key = posKey(c.fen());
      const prev = openingIndex.get(key);
      // aynı konuma birden fazla isim düşerse daha uzun (daha özel) satırı tut
      if (!prev || prev.len < o.moves.length) openingIndex.set(key, { eco: o.eco, name: o.name, len: o.moves.length });
    } catch { /* geçersiz satırı atla */ }
  }
}
function detectOpening(pgn) {
  if (!openingIndex) buildOpeningIndex();
  const c = new Chess();
  c.loadPgn(pgn);
  const hist = c.history();
  const start = c.getHeaders().FEN;
  const g = start ? new Chess(start) : new Chess();
  let found = null, ply = 0, misses = 0;
  for (let i = 0; i < hist.length && i < 40; i++) {
    g.move(hist[i]);
    const hit = openingIndex.get(posKey(g.fen()));
    if (hit) { found = hit; ply = i + 1; misses = 0; }
    else if (found && ++misses > 6) break;
  }
  return found ? { eco: found.eco, name: found.name, ply } : null;
}

// ------------------------------------------------------------------ içe aktarma
function userColorFor(headers, choice) {
  if (choice === 'w' || choice === 'b') return choice;
  const names = store.getSettings().username.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const w = (headers.White || '').toLowerCase(), b = (headers.Black || '').toLowerCase();
  if (names.some(n => n === b)) return 'b';
  if (names.some(n => n === w)) return 'w';
  if (names.some(n => b.includes(n))) return 'b';
  return 'w';
}

async function importPgnText(text, colorChoice = 'auto') {
  const chunks = splitPgn(text);
  if (!chunks.length) throw new Error('PGN boş görünüyor.');
  const added = [], errors = [];
  let skipped = 0;
  const known = new Set(store.getAll().map(g => g.sourceKey || sourceKey(g.headers)));
  for (const [i, pgn] of chunks.entries()) {
    try {
      const c = new Chess();
      c.loadPgn(pgn);
      if (!c.history().length) throw new Error('hamle yok');
      const headers = c.getHeaders();
      const key = sourceKey(headers);
      if (known.has(key)) { skipped++; continue; }
      known.add(key);
      const opening = detectOpening(pgn);
      const game = {
        id: store.newId(), pgn, headers, userColor: userColorFor(headers, colorChoice),
        opening: opening ? { eco: opening.eco, name: opening.name } : (headers.ECO ? { eco: headers.ECO, name: headers.Opening || headers.ECO } : null),
        bookPly: opening?.ply || 0,
        importedAt: Date.now() - i, analysis: null, notes: {}, favorite: false, sourceKey: key,
      };
      await store.save(game);
      added.push(game);
    } catch (e) {
      errors.push(`Oyun ${i + 1}: ${e.message}`);
    }
  }
  return { added, errors, skipped };
}

function setupImportDialog() {
  const dlg = $('#dlg-import'), ta = $('#pgn-input'), err = $('#import-error'), dz = $('#dropzone');
  $('#btn-import').onclick = () => { err.hidden = true; dlg.showModal(); ta.focus(); };
  const readFiles = async files => {
    const texts = await Promise.all([...files].map(f => f.text()));
    ta.value = (ta.value.trim() ? ta.value.trim() + '\n\n' : '') + texts.join('\n\n');
  };
  $('#pgn-file').onchange = e => readFiles(e.target.files);
  dz.ondragover = e => { e.preventDefault(); dz.classList.add('drag'); };
  dz.ondragleave = () => dz.classList.remove('drag');
  dz.ondrop = e => { e.preventDefault(); dz.classList.remove('drag'); readFiles(e.dataTransfer.files); };
  // chess.com / lichess hesabından çek
  const s0 = store.getSettings();
  if (s0.fetchSite) $('#fetch-site').value = s0.fetchSite;
  if (s0.fetchUser) $('#fetch-user').value = s0.fetchUser;
  $('#fetch-user').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#fetch-btn').click(); } };
  $('#fetch-btn').onclick = async () => {
    const site = $('#fetch-site').value, user = $('#fetch-user').value.trim();
    const status = $('#fetch-status'), btn = $('#fetch-btn');
    err.hidden = true;
    if (!user) { status.textContent = 'Kullanıcı adını yaz.'; $('#fetch-user').focus(); return; }
    btn.disabled = true;
    try {
      const pgns = await fetchUserGames(site, user, +$('#fetch-max').value, m => { status.textContent = m; });
      if (!pgns.length) { status.textContent = 'Oyun bulunamadı.'; return; }
      // kullanıcı adını ayarlara ekle ki taraf otomatik bulunsun
      const names = store.getSettings().username.split(',').map(x => x.trim()).filter(Boolean);
      if (!names.some(n => n.toLowerCase() === user.toLowerCase())) names.push(user);
      store.setSettings({ username: names.join(', '), fetchSite: site, fetchUser: user });
      const { added, errors, skipped } = await importPgnText(pgns.join('\n\n'), 'auto');
      status.textContent = `${added.length} yeni oyun eklendi${skipped ? ` · ${skipped} zaten vardı` : ''}${errors.length ? ` · ${errors.length} okunamadı` : ''}.`;
      if (added.length) {
        toast(`${added.length} oyun eklendi`, 'ok');
        if ($('#import-analyze').checked) queueAnalysis(added.map(g => g.id));
        setTimeout(() => { dlg.close(); status.textContent = ''; location.hash = '#/oyunlar'; route(); }, 700);
      }
    } catch (ex) {
      status.textContent = '';
      err.textContent = (ex instanceof TypeError ? 'Bağlantı kurulamadı (internet bağlantını kontrol et).' : ex.message);
      err.hidden = false;
    } finally { btn.disabled = false; }
  };

  $('#import-submit').onclick = async e => {
    e.preventDefault();
    err.hidden = true;
    try {
      const { added, errors, skipped } = await importPgnText(ta.value, $('#import-color').value);
      if (errors.length) { err.textContent = 'Bazı oyunlar okunamadı:\n' + errors.join('\n'); err.hidden = false; }
      if (!added.length) { if (skipped) toast(`${skipped} oyun zaten kütüphanede`); return; }
      ta.value = '';
      if (!errors.length) dlg.close();
      toast(`${added.length} oyun eklendi`, 'ok');
      const analyze = $('#import-analyze').checked;
      if (added.length === 1) location.hash = `#/analiz/${added[0].id}${analyze ? '?analiz=1' : ''}`;
      else { if (analyze) queueAnalysis(added.map(g => g.id)); route(); }
    } catch (ex) { err.textContent = ex.message; err.hidden = false; }
  };
}

function setupSettings() {
  const dlg = $('#dlg-settings');
  $('#btn-settings').onclick = () => {
    const s = store.getSettings();
    $('#set-username').value = s.username;
    $('#set-depth').value = String(s.depth);
    $('#set-arrow').checked = s.showBestArrow;
    $('#set-live').checked = s.liveEngine;
    const sel = $('#set-engine');
    sel.innerHTML = Object.entries(ENGINES).map(([k, e]) => `<option value="${k}">${e.label}</option>`).join('');
    sel.value = engineConfig().key;
    const poolEl = $('#set-threads');
    const syncPool = () => { poolEl.max = Math.min(CORES, ENGINES[sel.value].maxPool); poolEl.value = Math.min(+poolEl.value || defaultPool(sel.value), +poolEl.max); };
    poolEl.value = engineConfig().pool;
    sel.onchange = () => { poolEl.value = defaultPool(sel.value); syncPool(); };
    syncPool();
    $('#cores-info').textContent = `Bu cihazda ${CORES} mantıksal çekirdek var. Daha fazla motor = daha hızlı analiz, ama daha çok bellek ve işlemci.`
      + (MT_OK ? '' : ' (Canlı analiz tek çekirdekte çalışıyor: sayfa izole değil.)');
    dlg.showModal();
  };
  $('#settings-save').onclick = async () => {
    const before = store.getSettings().username;
    const engBefore = JSON.stringify([engineConfig().key, engineConfig().pool]);
    const s = store.setSettings({
      username: $('#set-username').value.trim(), depth: +$('#set-depth').value,
      showBestArrow: $('#set-arrow').checked, liveEngine: $('#set-live').checked,
      engine: $('#set-engine').value, pool: Math.max(1, Math.min(CORES, +$('#set-threads').value || defaultPool($('#set-engine').value))),
    });
    if (JSON.stringify([engineConfig().key, engineConfig().pool]) !== engBefore) resetEngines();
    // Kullanıcı adı değiştiyse otomatik renkleri yeniden belirle
    if (s.username && s.username !== before) {
      for (const g of store.getAll()) { g.userColor = userColorFor(g.headers, 'auto'); await store.save(g); }
    }
    toast('Ayarlar kaydedildi', 'ok');
    route();
  };
}

// ------------------------------------------------------------------ motor seçimi
// Toplu analizde konumlar birbirinden bağımsızdır: tek çekirdekli motorlardan oluşan bir havuz
// (EnginePool) çok iş parçacıklı tek motordan çok daha hızlıdır (ölçüm: 88 konum, 8 motor ≈ 6.5 sn).
// Canlı analizde ise tek bir konum derinleşir; orada çok iş parçacıklı motor işe yarar
// (sayfa "cross-origin isolated" olmalı: server.py ya da coi-serviceworker.js sağlar).
export const ENGINES = {
  lite: { label: 'Hafif (1.7 MB) — hızlı, önerilen', batch: 'js/vendor/stockfish-19-lite-single.js',
    liveMt: 'js/vendor/stockfish-19-lite.js', live: 'js/vendor/stockfish-19-lite-single.js', maxPool: 16 },
  full: { label: 'Tam NNUE (99 MB) — en isabetli', batch: 'js/vendor/stockfish-19-single.js',
    live: 'js/vendor/stockfish-19-single.js', maxPool: 6 }, // her motor ~100+ MB bellek kullanır
};
const CORES = navigator.hardwareConcurrency || 2;
const MT_OK = typeof SharedArrayBuffer !== 'undefined' && self.crossOriginIsolated === true;
const defaultPool = key => Math.max(1, Math.min(ENGINES[key].maxPool, key === 'full' ? 4 : 8, Math.floor(CORES / 2)));

function engineConfig() {
  const s = store.getSettings();
  const key = ENGINES[s.engine] ? s.engine : 'lite';
  const e = ENGINES[key];
  const pool = Math.max(1, Math.min(e.maxPool, CORES, +s.pool || defaultPool(key)));
  return { key, ...e, pool, hash: 16 };
}
function makeBatchEngine() {
  const c = engineConfig();
  return c.pool > 1 ? new EnginePool(c.batch, c.pool, { hash: c.hash }) : new Engine(c.batch, { hash: c.hash });
}
function makeLiveEngine() {
  const c = engineConfig();
  if (c.liveMt && MT_OK) return new Engine(c.liveMt, { threads: Math.max(1, Math.min(4, Math.floor(CORES / 4))), hash: 64 });
  return new Engine(c.live, { hash: 32 });
}
function resetEngines() {
  if (liveEngine) { liveEngine.terminate(); liveEngine = null; }
  if (batchEngine && !running) { batchEngine.terminate(); batchEngine = null; }
  else if (batchEngine) staleBatchEngine = true;
}
let staleBatchEngine = false;

// ------------------------------------------------------------------ analiz kuyruğu (arka planda, tek motor)
let batchEngine = null;
const queue = [];
let running = null; // { id, done, total }
const progressListeners = new Set();

async function getBatchEngine() {
  if (batchEngine && staleBatchEngine) { batchEngine.terminate(); batchEngine = null; staleBatchEngine = false; }
  if (!batchEngine) { batchEngine = makeBatchEngine(); await batchEngine.init(); }
  return batchEngine;
}
function queueAnalysis(ids) {
  for (const id of ids) if (!queue.includes(id) && running?.id !== id) queue.push(id);
  pump();
}
async function pump() {
  if (running || !queue.length) return;
  const id = queue.shift();
  const game = store.get(id);
  if (!game) return pump();
  running = { id, done: 0, total: 1 };
  emitProgress();
  try {
    const engine = await getBatchEngine();
    const depth = store.getSettings().depth;
    const analysis = await analyzeGame(game.pgn, engine, {
      depth, bookPly: game.bookPly || 0,
      onProgress: (done, total) => { running.done = done; running.total = total; emitProgress(); },
    });
    const fresh = store.get(id);
    if (fresh) { fresh.analysis = analysis; await store.save(fresh); }
    toast(`Analiz tamamlandı: ${game.headers.White || '?'} – ${game.headers.Black || '?'}`, 'ok');
  } catch (e) {
    console.error(e);
    toast('Analiz başarısız: ' + e.message, 'err');
  }
  const finished = running.id;
  running = null;
  emitProgress(finished);
  pump();
}
function emitProgress(finishedId) { for (const fn of progressListeners) fn(running, finishedId); }

// ------------------------------------------------------------------ yönlendirme
let cleanup = null;
function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  const [page, id] = path.split('/');
  const params = new URLSearchParams(query || '');
  document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.dataset.nav === (page || 'oyunlar')));
  if (page === 'analiz') cleanup = renderAnalysis(id, params);
  else if (page === 'istatistik') cleanup = renderStatsPage();
  else cleanup = renderLibrary();
  window.scrollTo(0, 0);
}

// ------------------------------------------------------------------ kütüphane
const libState = { q: '', filter: 'all' };

function renderLibrary() {
  const games = store.getAll();
  if (!games.length) {
    view.innerHTML = `
      <div class="page-head"><div><h1>Oyunlarım</h1><div class="sub">Oyunlarını yükle, analiz et, geliş.</div></div></div>
      <div class="empty">
        <div class="big">♟️</div>
        <h2>Henüz oyun yok</h2>
        <p>Bir oyunun PGN'ini yapıştırarak başla ya da tanınmış örnek oyunlarla uygulamayı dene.</p>
        <div class="row gap" style="justify-content:center">
          <button class="btn btn-primary" id="e-import">＋ Oyun Ekle</button>
          <button class="btn" id="e-samples">✨ Örnek oyunları yükle</button>
        </div>
      </div>`;
    $('#e-import').onclick = () => $('#btn-import').click();
    $('#e-samples').onclick = loadSamples;
    return null;
  }
  const analysed = games.filter(g => g.analysis).length;
  view.innerHTML = `
    <div class="page-head">
      <div><h1>Oyunlarım</h1><div class="sub">${games.length} oyun · ${analysed} analiz edildi</div></div>
      <div class="row gap"><button class="btn" id="analyze-all">⚡ Tümünü analiz et</button></div>
    </div>
    <div class="toolbar">
      <label class="search"><input class="input" id="lib-q" placeholder="Oyuncu, açılış, etkinlik ara…" value="${esc(libState.q)}"></label>
      <div class="chips" id="lib-filters">
        ${[['all', 'Tümü'], ['analysed', 'Analiz edilmiş'], ['pending', 'Analiz bekleyen'], ['W', 'Galibiyetler'], ['L', 'Mağlubiyetler'], ['D', 'Beraberlikler'], ['w', 'Beyazla'], ['b', 'Siyahla'], ['fav', '★ Favoriler']]
          .map(([k, l]) => `<button class="chip ${libState.filter === k ? 'active' : ''}" data-f="${k}">${l}</button>`).join('')}
      </div>
    </div>
    <div class="game-list" id="game-list"></div>`;

  const list = $('#game-list');
  const draw = () => {
    const q = libState.q.toLowerCase();
    const f = libState.filter;
    const shown = store.getAll().filter(g => {
      const hay = [g.headers.White, g.headers.Black, g.headers.Event, g.opening?.name, g.headers.Date].join(' ').toLowerCase();
      if (q && !hay.includes(q)) return false;
      if (f === 'analysed') return !!g.analysis;
      if (f === 'pending') return !g.analysis;
      if (f === 'fav') return g.favorite;
      if (f === 'w' || f === 'b') return g.userColor === f;
      if (['W', 'L', 'D'].includes(f)) return resultFor(g) === f;
      return true;
    });
    if (!shown.length) { list.innerHTML = `<div class="empty"><p>Bu filtreye uyan oyun yok.</p></div>`; return; }
    list.innerHTML = shown.map(gameCard).join('');
  };
  draw();

  const qEl = $('#lib-q');
  qEl.oninput = () => { libState.q = qEl.value; draw(); };
  $('#lib-filters').onclick = e => {
    const b = e.target.closest('[data-f]');
    if (!b) return;
    libState.filter = b.dataset.f;
    document.querySelectorAll('#lib-filters .chip').forEach(c => c.classList.toggle('active', c === b));
    draw();
  };
  $('#analyze-all').onclick = () => {
    const ids = store.getAll().filter(g => !g.analysis).map(g => g.id);
    if (!ids.length) return toast('Tüm oyunlar zaten analiz edilmiş');
    queueAnalysis(ids);
    toast(`${ids.length} oyun analiz kuyruğuna eklendi`);
  };
  list.onclick = async e => {
    const card = e.target.closest('.game-card');
    if (!card) return;
    const id = card.dataset.id;
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'fav') {
      const g = store.get(id); g.favorite = !g.favorite; await store.save(g); draw(); return;
    }
    if (act === 'del') {
      const g = store.get(id);
      if (!confirm(`"${g.headers.White} – ${g.headers.Black}" oyunu silinsin mi? Notlar ve analiz de silinir.`)) return;
      await store.remove(id); toast('Oyun silindi'); route(); return;
    }
    if (act === 'analyze') { queueAnalysis([id]); draw(); return; }
    location.hash = `#/analiz/${id}`;
  };
  const onProg = () => draw();
  progressListeners.add(onProg);
  return () => progressListeners.delete(onProg);
}

function gameCard(g) {
  const r = resultFor(g);
  const h = g.headers;
  const me = g.userColor;
  const a = g.analysis;
  let accHtml;
  if (a) accHtml = `<div class="acc-pair"><span class="acc w ${me === 'w' ? 'me' : ''}" title="Beyaz isabeti">${a.accuracy.w ?? '–'}</span><span class="acc b ${me === 'b' ? 'me' : ''}" title="Siyah isabeti">${a.accuracy.b ?? '–'}</span></div>`;
  else if (running?.id === g.id) accHtml = `<div class="not-analyzed">Analiz ediliyor… %${Math.round(100 * running.done / running.total)}</div>`;
  else if (queue.includes(g.id)) accHtml = `<div class="not-analyzed">Sırada…</div>`;
  else accHtml = `<button class="btn btn-sm" data-act="analyze">Analiz et</button>`;
  const notes = Object.keys(g.notes || {}).length;
  const plies = Math.ceil((g.analysis?.moves.length || 0) / 2);
  return `
    <div class="game-card" data-id="${g.id}">
      <div class="res-badge res-${r}" title="${RES_TEXT[r]}">${RES_LABEL[r]}</div>
      <div class="players">
        <div class="player ${me === 'w' ? 'me' : ''}"><span class="dot w"></span>${esc(h.White || '?')} <span class="elo">${h.WhiteElo ? '(' + esc(h.WhiteElo) + ')' : ''}</span></div>
        <div class="player ${me === 'b' ? 'me' : ''}"><span class="dot b"></span>${esc(h.Black || '?')} <span class="elo">${h.BlackElo ? '(' + esc(h.BlackElo) + ')' : ''}</span></div>
      </div>
      <div class="meta">
        <div class="opening">${esc(g.opening?.name || 'Bilinmeyen açılış')}</div>
        <div>${esc(fmtDate(g))}${h.Event && h.Event !== '?' ? ' · ' + esc(h.Event) : ''}${plies ? ' · ' + plies + ' hamle' : ''}${notes ? ' · 📝 ' + notes : ''}</div>
      </div>
      <div class="acc-cell">${accHtml}</div>
      <div class="card-actions">
        <button class="btn btn-ghost btn-icon fav ${g.favorite ? 'on' : ''}" data-act="fav" title="Favori">${g.favorite ? '★' : '☆'}</button>
        <button class="btn btn-ghost btn-icon" data-act="del" title="Sil">🗑</button>
      </div>
    </div>`;
}

async function loadSamples() {
  let n = 0;
  for (const s of SAMPLE_GAMES) {
    const { added } = await importPgnText(s.pgn, 'w');
    for (const g of added) { g.userColor = /Fischer/.test(g.headers.Black) ? 'b' : 'w'; await store.save(g); }
    n += added.length;
  }
  toast(`${n} örnek oyun eklendi`, 'ok');
  route();
}

// ------------------------------------------------------------------ istatistikler
function renderStatsPage() {
  view.innerHTML = `<div id="stats-root"></div>`;
  renderStats($('#stats-root'), store.getAll(), { onOpenGame: id => { location.hash = `#/analiz/${id}`; } });
  return null;
}

// ------------------------------------------------------------------ analiz ekranı
let liveEngine = null;
async function getLiveEngine() {
  if (!liveEngine) { liveEngine = makeLiveEngine(); await liveEngine.init(); }
  return liveEngine;
}

const HEADLINE = {
  brilliant: 'muhteşem bir hamle!', great: 'harika bir hamle!', best: 'en iyi hamle', excellent: 'mükemmel',
  good: 'iyi bir hamle', book: 'kitap hamlesi', inaccuracy: 'bir yanlışlık', mistake: 'bir hata', miss: 'kaçırılan fırsat',
  blunder: 'büyük bir hata', forced: 'zorunlu hamle',
};
const PIECE_VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const PIECE_GLYPH = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' };

function renderAnalysis(id, params) {
  const games = store.getAll();
  if (!id) {
    const last = localStorage.getItem('sa.last');
    const target = (last && store.get(last)) || games[0];
    if (target) { location.replace(`#/analiz/${target.id}`); return null; }
    view.innerHTML = `<div class="empty"><div class="big">🔍</div><h2>Analiz edilecek oyun yok</h2><p>Önce bir PGN yükle.</p><button class="btn btn-primary" id="e-imp">＋ Oyun Ekle</button></div>`;
    $('#e-imp').onclick = () => $('#btn-import').click();
    return null;
  }
  const game = store.get(id);
  if (!game) { view.innerHTML = `<div class="empty"><h2>Oyun bulunamadı</h2><p><a href="#/oyunlar">Oyunlarıma dön</a></p></div>`; return null; }
  localStorage.setItem('sa.last', id);
  if (params.get('analiz') === '1' && !game.analysis) { queueAnalysis([id]); history.replaceState(null, '', `#/analiz/${id}`); }

  // Ana hat konumları
  const chess = new Chess();
  chess.loadPgn(game.pgn);
  const hist = chess.history({ verbose: true });
  const startFen = game.headers.FEN || new Chess().fen();
  const fens = [startFen, ...hist.map(m => m.after)];
  const settings = store.getSettings();

  const st = {
    ply: 0,                // ana hattaki konum
    variation: null,       // { basePly, moves:[{san,from,to,fen}], idx }
    orientation: game.userColor === 'b' ? 'black' : 'white',
    tab: 'review',
    live: settings.liveEngine,
    liveLines: [], liveDepth: 0,
    showArrow: settings.showBestArrow,
  };

  const h = game.headers;
  view.innerHTML = `
    <div class="analysis">
      <div class="board-col">
        <div class="board-area">
          <div class="evalbar" id="evalbar"><div class="fill" id="evalfill"></div><span class="lbl top" id="eval-top"></span><span class="lbl bottom" id="eval-bottom"></span></div>
          <div class="board-stack">
            <div class="pstrip" id="strip-top"></div>
            <div class="board-wrap" id="board-wrap"><div id="board" class="cg-wrap-host" style="width:100%;height:100%"></div><div class="badge-layer" id="badges"></div></div>
            <div class="pstrip" id="strip-bottom"></div>
          </div>
        </div>
        <div class="controls">
          <button class="btn" data-nav="first" title="Başa (Home)">⏮</button>
          <button class="btn" data-nav="prev" title="Geri (←)">◀</button>
          <button class="btn" data-nav="next" title="İleri (→)">▶</button>
          <button class="btn" data-nav="last" title="Sona (End)">⏭</button>
          <button class="btn" data-nav="flip" title="Tahtayı çevir (F)">⇅</button>
          <button class="btn" data-nav="arrow" title="En iyi hamle oku (A)" id="btn-arrow">➶</button>
        </div>
        <div class="graph-box" id="graph"></div>
        <div class="kbd-hint"><kbd>←</kbd> <kbd>→</kbd> hamleler · <kbd>↑</kbd> <kbd>↓</kbd> baş/son · <kbd>F</kbd> çevir · <kbd>A</kbd> ok · <kbd>N</kbd> not · taşları sürükleyerek alternatif dene</div>
      </div>
      <aside class="side">
        <div class="side-head">
          <a class="btn btn-ghost btn-icon" href="#/oyunlar" title="Oyunlarım">←</a>
          <div class="title">${esc(h.White || '?')} – ${esc(h.Black || '?')} <span class="muted">${esc(h.Result || '')}</span></div>
          <button class="btn btn-sm" id="reanalyze" title="Yeniden analiz et">↻</button>
        </div>
        <div class="tabs" id="tabs">
          <button data-tab="review">İnceleme</button>
          <button data-tab="moves">Hamleler</button>
          <button data-tab="notes">Notlar</button>
        </div>
        <div class="side-body" id="side-body"></div>
      </aside>
    </div>`;

  // Tahta
  const cg = Chessground($('#board'), {
    fen: startFen, orientation: st.orientation, coordinates: true,
    animation: { enabled: true, duration: 180 },
    highlight: { lastMove: true, check: true },
    movable: { free: false, color: 'both', showDests: true, events: { after: onUserMove } },
    premovable: { enabled: false },
    draggable: { showGhost: true },
    drawable: { enabled: true, visible: true },
  });

  // Eval grafiği
  const a = () => game.analysis;
  const graphEvals = () => a() ? [a().initialEval, ...a().moves.map(m => m.evalAfter)] : fens.map(() => null);
  const graphClasses = () => a() ? [null, ...a().moves.map(m => m.classification)] : fens.map(() => null);
  const graph = renderEvalGraph($('#graph'), { evals: graphEvals(), classes: graphClasses(), current: 0, onSelect: p => goTo(p) });

  function curFen() {
    if (st.variation) return st.variation.idx < 0 ? fens[st.variation.basePly] : st.variation.moves[st.variation.idx].fen;
    return fens[st.ply];
  }
  function curMove() { return st.ply > 0 ? a()?.moves[st.ply - 1] : null; }

  function goTo(p) {
    st.variation = null;
    st.ply = Math.max(0, Math.min(fens.length - 1, p));
    refresh();
  }

  function onUserMove(orig, dest) {
    const base = new Chess(curFen());
    let mv;
    try { mv = base.move({ from: orig, to: dest, promotion: 'q' }); } catch { refresh(); return; }
    // Ana hattaki hamleyle aynıysa sadece ilerle
    if (!st.variation && st.ply < hist.length && hist[st.ply].from === orig && hist[st.ply].to === dest) { st.ply++; refresh(); return; }
    if (!st.variation) st.variation = { basePly: st.ply, moves: [], idx: -1 };
    const v = st.variation;
    v.moves = v.moves.slice(0, v.idx + 1);
    v.moves.push({ san: mv.san, from: orig, to: dest, fen: base.fen() });
    v.idx = v.moves.length - 1;
    refresh();
  }

  function dests(fen) {
    const c = new Chess(fen);
    const m = new Map();
    for (const mv of c.moves({ verbose: true })) {
      if (!m.has(mv.from)) m.set(mv.from, []);
      if (!m.get(mv.from).includes(mv.to)) m.get(mv.from).push(mv.to);
    }
    return m;
  }

  function step(d) {
    if (st.variation) {
      const v = st.variation;
      const ni = v.idx + d;
      if (ni < -1) { st.variation = null; st.ply = v.basePly; }
      else if (ni < v.moves.length) v.idx = ni;
      refresh(); return;
    }
    goTo(st.ply + d);
  }

  // ---------- çizim
  function refresh() {
    const fen = curFen();
    const c = new Chess(fen);
    let lastMove;
    if (st.variation && st.variation.idx >= 0) { const m = st.variation.moves[st.variation.idx]; lastMove = [m.from, m.to]; }
    else if (!st.variation && st.ply > 0) lastMove = [hist[st.ply - 1].from, hist[st.ply - 1].to];
    else if (st.variation && st.variation.basePly > 0) lastMove = [hist[st.variation.basePly - 1].from, hist[st.variation.basePly - 1].to];
    cg.set({
      fen, orientation: st.orientation, lastMove, check: c.inCheck(),
      turnColor: c.turn() === 'w' ? 'white' : 'black',
      movable: { color: c.turn() === 'w' ? 'white' : 'black', dests: dests(fen) },
    });
    drawShapes();
    drawBadge();
    drawStrips(c);
    drawEvalBar();
    graph.update({ current: st.variation ? st.variation.basePly : st.ply });
    renderSide();
    $('#btn-arrow').classList.toggle('btn-primary', st.showArrow);
    runLive();
  }

  function drawShapes() {
    const shapes = [];
    const m = curMove();
    if (st.showArrow && !st.variation && m && m.bestMove && m.bestMove !== m.uci &&
        !['best', 'book', 'forced', 'brilliant', 'great'].includes(m.classification)) {
      // Oynanan hamle yerine oynanması gereken en iyi hamle ()
      shapes.push({ orig: m.bestMove.slice(0, 2), dest: m.bestMove.slice(2, 4), brush: 'green' });
    }
    if (st.showArrow && st.variation && st.liveLines[0]?.pv?.[0]) {
      const u = st.liveLines[0].pv[0];
      shapes.push({ orig: u.slice(0, 2), dest: u.slice(2, 4), brush: 'blue' });
    }
    cg.setAutoShapes(shapes);
  }

  function squareCenter(sq) {
    const f = sq.charCodeAt(0) - 97, r = +sq[1] - 1;
    const x = st.orientation === 'white' ? f : 7 - f;
    const y = st.orientation === 'white' ? 7 - r : r;
    return { left: ((x + 1) / 8) * 100 - 1.2, top: (y / 8) * 100 + 1.2 };
  }
  function drawBadge() {
    const layer = $('#badges');
    const m = curMove();
    if (st.variation || !m) { layer.innerHTML = ''; return; }
    const c = CLASS[m.classification];
    if (!c) { layer.innerHTML = ''; return; }
    const p = squareCenter(m.to);
    layer.innerHTML = `<div class="sq-badge" style="left:${p.left}%;top:${p.top}%;background:${c.color}" title="${esc(c.label)}">${esc(c.symbol)}</div>`;
  }

  function material(c) {
    const cnt = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
    for (const row of c.board()) for (const pc of row) if (pc && pc.type !== 'k') cnt[pc.color][pc.type]++;
    const full = { p: 8, n: 2, b: 2, r: 2, q: 1 };
    const captured = col => { // col'un aldığı rakip taşları
      const opp = col === 'w' ? 'b' : 'w';
      let s = '';
      for (const t of ['q', 'r', 'b', 'n', 'p']) s += PIECE_GLYPH[t].repeat(Math.max(0, full[t] - cnt[opp][t]));
      return s;
    };
    const score = col => Object.entries(cnt[col]).reduce((x, [t, n]) => x + PIECE_VAL[t] * n, 0);
    return { captured, diff: score('w') - score('b') };
  }
  function drawStrips(c) {
    const mat = material(c);
    const strip = col => {
      const name = col === 'w' ? h.White : h.Black, elo = col === 'w' ? h.WhiteElo : h.BlackElo;
      const d = col === 'w' ? mat.diff : -mat.diff;
      const me = game.userColor === col ? ' <span class="muted" style="font-weight:500">(sen)</span>' : '';
      return `<div class="who"><span class="avatar ${col}">${col === 'w' ? '♔' : '♚'}</span><span class="name">${esc(name || '?')}${me}</span><span class="elo">${elo ? '(' + esc(elo) + ')' : ''}</span></div>
        <span class="material">${mat.captured(col)}${d > 0 ? ' +' + d : ''}</span>`;
    };
    const topCol = st.orientation === 'white' ? 'b' : 'w';
    $('#strip-top').innerHTML = strip(topCol);
    $('#strip-bottom').innerHTML = strip(topCol === 'w' ? 'b' : 'w');
  }

  function currentEval() {
    if (st.variation) return st.liveLines[0]?.eval || null;
    if (a()) return st.ply === 0 ? a().initialEval : a().moves[st.ply - 1].evalAfter;
    return st.liveLines[0]?.eval || null;
  }
  function drawEvalBar() {
    const ev = currentEval();
    const w = whiteWin(ev);
    const bar = $('#evalbar');
    const flipped = st.orientation === 'black';
    bar.classList.toggle('flipped', flipped);
    $('#evalfill').style.height = w + '%';
    const txt = ev ? fmtEval(ev).replace(/^[+-]/, '') : '';
    const whiteAhead = w >= 50;
    // Etiket önde olan tarafın ucunda
    const atBottom = whiteAhead !== flipped;
    $('#eval-bottom').textContent = atBottom ? txt : '';
    $('#eval-top').textContent = atBottom ? '' : txt;
    $('#eval-bottom').style.color = whiteAhead ? '#333' : '#eee';
    $('#eval-top').style.color = whiteAhead ? '#333' : '#eee';
  }

  // ---------- canlı motor
  let liveToken = 0;
  let liveThrottle = null;
  async function runLive() {
    const token = ++liveToken;
    if (!st.live) { if (liveEngine) liveEngine.stop(); return; }
    clearTimeout(liveThrottle);
    liveThrottle = setTimeout(async () => {
      const fen = curFen();
      st.liveLines = []; st.liveDepth = 0; drawEngineLines();
      const c = new Chess(fen);
      if (c.isGameOver()) {
        const box = $('#engine-lines');
        if (box) box.innerHTML = `<div class="muted">Oyun bitti — ${c.isCheckmate() ? 'şah mat' : c.isStalemate() ? 'pat' : 'beraberlik'}</div>`;
        return;
      }
      const eng = await getLiveEngine();
      if (token !== liveToken) return;
      eng.startInfinite(fen, { multipv: 3 }, lines => {
        if (token !== liveToken) return;
        st.liveLines = lines; st.liveDepth = lines[0]?.depth || 0;
        drawEngineLines();
        if (st.variation || !a()) { drawEvalBar(); if (st.variation) drawShapes(); }
        if (st.liveDepth >= 22) eng.stop();
      });
    }, 120);
  }

  function pvToSan(fen, pv, max = 10) {
    const c = new Chess(fen);
    const out = [];
    for (const u of pv.slice(0, max)) {
      try {
        const mv = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
        const num = mv.color === 'w' ? `${c.moveNumber() - 0}. ` : (out.length === 0 ? `${c.moveNumber() - 1}... ` : '');
        out.push(num + mv.san);
      } catch { break; }
    }
    return out;
  }
  function drawEngineLines() {
    const box = $('#engine-lines');
    if (!box) return;
    const depthEl = $('#engine-depth');
    if (depthEl) depthEl.textContent = st.liveDepth ? `derinlik ${st.liveDepth}` : '';
    if (!st.live) { box.innerHTML = `<div class="muted">Motor kapalı</div>`; return; }
    const fen = curFen();
    const over = new Chess(fen);
    if (over.isGameOver()) { box.innerHTML = `<div class="muted">Oyun bitti — ${over.isCheckmate() ? 'şah mat' : over.isStalemate() ? 'pat' : 'beraberlik'}</div>`; return; }
    if (!st.liveLines.length) { box.innerHTML = `<div class="muted">Hesaplanıyor…</div>`; return; }
    box.innerHTML = st.liveLines.map(l => {
      const san = pvToSan(fen, l.pv || []);
      return `<div class="eline"><span class="evalchip ${evalNeg(l.eval) ? 'neg' : ''}">${fmtEval(l.eval)}</span><span class="pv"><b>${esc(san[0] || '')}</b> ${esc(san.slice(1).join(' '))}</span></div>`;
    }).join('');
  }

  // ---------- yan panel
  function renderSide() {
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === st.tab));
    const body = $('#side-body');
    const scroll = body.scrollTop;
    let html = '';
    const analysing = running?.id === id || queue.includes(id);
    if (!a()) {
      html += analysing ? `<div class="section analyzing"><div class="spinner"></div><div style="font-weight:700">Oyun analiz ediliyor…</div>
          <div class="muted" id="prog-txt" style="margin:6px 0 12px">${running?.id === id ? `${running.done} / ${running.total} konum` : 'Sırada bekliyor'}</div>
          <div class="progress"><div id="prog-bar" style="width:${running?.id === id ? (100 * running.done / running.total) : 0}%"></div></div></div>`
        : `<div class="section analyzing"><div style="font-size:40px">🔬</div><div style="font-weight:700;margin:6px 0">Bu oyun henüz analiz edilmedi</div>
          <p class="muted" style="margin:0 0 14px">Stockfish her hamleyi değerlendirip Muhteşem (!!), Harika (!), Hata (?) gibi sınıflandırmalar yapacak.</p>
          <button class="btn btn-primary" id="start-analysis">Analizi başlat</button></div>`;
    }
    html += moveCardHtml();
    if (st.tab === 'review') html += reviewHtml();
    if (st.tab === 'moves') html += movesHtml();
    if (st.tab === 'notes') html += notesListHtml();
    html += noteBoxHtml();
    html += `<div class="section"><div class="engine-head"><h3 style="margin:0">Motor</h3><label class="switch" title="Canlı motor"><input type="checkbox" id="live-toggle" ${st.live ? 'checked' : ''}><span></span></label><span class="depth" id="engine-depth"></span></div><div id="engine-lines" style="margin-top:8px"></div></div>`;
    body.innerHTML = html;
    body.scrollTop = scroll;
    drawEngineLines();
    const act = body.querySelector('.mv.active');
    if (act && st.tab === 'moves') {
      const br = body.getBoundingClientRect(), ar = act.getBoundingClientRect();
      if (ar.top < br.top + 40 || ar.bottom > br.bottom - 40) body.scrollTop += ar.top - br.top - br.height / 3;
    }
  }

  function moveCardHtml() {
    if (st.variation) {
      const v = st.variation;
      const items = v.moves.map((m, i) => {
        const before = i === 0 ? fens[v.basePly] : v.moves[i - 1].fen;
        const label = movePrefix(before, i === 0) + m.san;
        return `<span class="vm ${i === v.idx ? 'active' : ''}" data-vi="${i}">${esc(label)}</span>`;
      }).join(' ');
      return `<div class="section"><h3>Alternatif varyant</h3><div class="variation">${items}</div>
        <div class="row gap" style="margin-top:10px"><button class="btn btn-sm" id="exit-var">↩ Oyuna dön</button><span class="muted" style="font-size:12px">Taşları sürükleyerek devam edebilirsin</span></div></div>`;
    }
    const m = curMove();
    if (!m) {
      const op = game.opening;
      return `<div class="section"><div class="move-card"><span class="cicon" style="background:var(--panel-3)">♟</span><div class="txt"><div class="headline">Başlangıç konumu</div>
        <div class="detail">${op ? `${esc(op.eco || '')} <b>${esc(op.name)}</b>` : 'İlerlemek için → tuşuna bas'}</div></div>
        ${a() ? `<span class="evalchip ${evalNeg(a().initialEval) ? 'neg' : ''}">${fmtEval(a().initialEval)}</span>` : ''}</div></div>`;
    }
    const c = CLASS[m.classification];
    const moveLabel = `${m.moveNumber}${m.color === 'w' ? '.' : '...'} ${m.san}`;
    let detail = '';
    if (!['best', 'book', 'forced', 'brilliant', 'great'].includes(m.classification) && m.bestSan) {
      const line = (m.bestLine || []).slice(1, 6).join(' ');
      detail = `<div class="best-line">En iyi hamle: <span class="san" data-best="1">${esc(m.bestSan)}</span> ${esc(line)}</div>`;
    } else if (m.classification === 'brilliant') detail = `<div class="best-line">Taş fedası içeren, oyunun gidişatını değiştiren bir hamle.</div>`;
    else if (m.classification === 'great') detail = `<div class="best-line">Bu konumda iyi olan tek hamleyi buldun.</div>`;
    return `<div class="section"><div class="move-card">${classIcon(m.classification)}<div class="txt">
        <div class="headline" style="color:${c?.color}">${esc(moveLabel)} ${esc(HEADLINE[m.classification] || '')}</div>
        <div class="detail">Kayıp: <b>${(m.cpLoss / 100).toFixed(2)}</b> · Hamle isabeti: <b>${Math.round(m.accuracy)}</b></div>
        ${detail}</div><span class="evalchip ${evalNeg(m.evalAfter) ? 'neg' : ''}">${fmtEval(m.evalAfter)}</span></div></div>`;
  }

  function reviewHtml() {
    if (!a()) return '';
    const an = a();
    const op = game.opening;
    const rows = CLASSES.filter(c => c.key !== 'forced').map(c => {
      const w = an.counts.w[c.key] || 0, b = an.counts.b[c.key] || 0;
      return `<tr class="${w + b === 0 ? 'zero' : ''}" data-cls="${c.key}"><td class="num">${w}</td><td><div class="lbl">${classIcon(c.key)}<span style="color:${c.color}">${esc(c.label)}</span></div></td><td class="num">${b}</td></tr>`;
    }).join('');
    return `<div class="section"><h3>Oyun incelemesi</h3>
        <div class="summary-players">
          <div class="sp w"><div class="n">${esc(h.White || 'Beyaz')}</div><div class="a">${an.accuracy.w ?? '–'}</div><div class="l">İsabet · ACPL ${Math.round(an.acpl.w)}</div></div>
          <div class="sp b"><div class="n">${esc(h.Black || 'Siyah')}</div><div class="a">${an.accuracy.b ?? '–'}</div><div class="l">İsabet · ACPL ${Math.round(an.acpl.b)}</div></div>
        </div>
        ${op ? `<div class="muted" style="margin-top:10px">📖 ${esc(op.eco || '')} ${esc(op.name)}</div>` : ''}
      </div>
      <div class="section"><table class="class-table" id="class-table"><tbody>${rows}</tbody></table>
        <div class="muted" style="font-size:12px;margin-top:6px">Bir satıra tıkla: o türdeki bir sonraki hamleye git</div></div>`;
  }

  function movesHtml() {
    let html = '<div class="section" style="padding:8px"><div class="moves">';
    let i = 0, row = 0;
    while (i < hist.length) {
      const alt = row++ % 2 ? 'row-alt' : '';
      const num = fens[i].split(' ')[5];
      if (hist[i].color === 'b') { // satır siyah hamleyle başlıyor
        html += `<div class="num">${num}.</div><div class="mv ${alt}" style="cursor:default;color:var(--muted)">…</div>${moveCell(i + 1, alt)}`;
        i += 1; continue;
      }
      html += `<div class="num">${num}.</div>${moveCell(i + 1, alt)}${i + 1 < hist.length ? moveCell(i + 2, alt) : '<div></div>'}`;
      i += 2;
    }
    html += `</div><div class="muted" style="padding:8px 4px 0;font-size:12px">Sonuç: ${esc(h.Result || '*')}${h.Termination ? ' · ' + esc(h.Termination) : ''}</div></div>`;
    return html;
  }
  function moveCell(ply, alt) {
    const m = a()?.moves[ply - 1];
    const san = hist[ply - 1].san;
    const icon = m && !['best', 'excellent', 'good', 'book', 'forced'].includes(m.classification) ? classIcon(m.classification, 'mini') : '';
    const note = game.notes?.[ply] ? '<span class="note-dot" title="Not var">📝</span>' : '';
    const active = !st.variation && st.ply === ply ? 'active' : '';
    return `<div class="mv ${active} ${alt}" data-ply="${ply}">${icon}<span>${esc(san)}</span>${note}</div>`;
  }

  function notesListHtml() {
    const entries = Object.entries(game.notes || {}).filter(([, t]) => t.trim()).sort((x, y) => x[0] - y[0]);
    if (!entries.length) return `<div class="section"><h3>Notlar</h3><div class="muted">Henüz not yok. Bir hamleye gelip aşağıdaki kutuya yazarak not ekleyebilirsin (kısayol: <kbd>N</kbd>).</div></div>`;
    return `<div class="section notes-list"><h3>Notlar (${entries.length})</h3>${entries.map(([p, t]) => {
      const ply = +p;
      const mv = ply > 0 ? hist[ply - 1] : null;
      const label = ply === 0 ? 'Başlangıç' : movePrefix(fens[ply - 1]) + mv.san;
      const m = a()?.moves[ply - 1];
      return `<div class="ni" data-ply="${ply}"><div class="h">${m ? classIcon(m.classification, 'mini') : ''} ${esc(label)}</div><div class="t">${esc(t)}</div></div>`;
    }).join('')}</div>`;
  }

  function noteBoxHtml() {
    if (st.variation) return '';
    const ply = st.ply;
    const mv = ply > 0 ? hist[ply - 1] : null;
    const label = ply === 0 ? 'başlangıç konumuna' : movePrefix(fens[ply - 1]) + mv.san + ' hamlesine';
    return `<div class="section note-box"><h3>📝 Not — ${esc(label)}</h3>
      <textarea id="note" placeholder="Bu hamle hakkında düşüncelerini yaz… (otomatik kaydedilir)">${esc(game.notes?.[ply] || '')}</textarea>
      <div class="note-status" id="note-status"></div></div>`;
  }

  // ---------- olaylar
  let noteTimer = null;
  const body = $('#side-body');
  body.addEventListener('input', e => {
    if (e.target.id !== 'note') return;
    const ply = st.ply, val = e.target.value;
    $('#note-status').textContent = 'Kaydediliyor…';
    clearTimeout(noteTimer);
    noteTimer = setTimeout(async () => {
      game.notes = game.notes || {};
      if (val.trim()) game.notes[ply] = val; else delete game.notes[ply];
      await store.save(game);
      const s = $('#note-status');
      if (s) s.textContent = '✓ Kaydedildi';
      // hamle listesindeki not işaretini güncelle
      const cell = body.querySelector(`.mv[data-ply="${ply}"]`);
      if (cell && !!val.trim() !== !!cell.querySelector('.note-dot')) {
        if (val.trim()) cell.insertAdjacentHTML('beforeend', '<span class="note-dot">📝</span>'); else cell.querySelector('.note-dot')?.remove();
      }
    }, 450);
  });
  body.addEventListener('click', e => {
    const t = e.target;
    const mv = t.closest('[data-ply]');
    if (mv) { goTo(+mv.dataset.ply); return; }
    const vi = t.closest('[data-vi]');
    if (vi) { st.variation.idx = +vi.dataset.vi; refresh(); return; }
    if (t.closest('#exit-var')) { goTo(st.variation.basePly); return; }
    if (t.closest('#start-analysis')) { queueAnalysis([id]); renderSide(); return; }
    if (t.closest('[data-best]')) { // en iyi hamleyi varyant olarak oyna
      const m = curMove();
      if (m) { goTo(m.ply - 1); onUserMove(m.bestMove.slice(0, 2), m.bestMove.slice(2, 4)); }
      return;
    }
    const row = t.closest('[data-cls]');
    if (row) {
      const key = row.dataset.cls;
      const moves = a().moves;
      const n = moves.length;
      for (let k = 1; k <= n; k++) {
        const m = moves[(st.ply - 1 + k + n) % n];
        if (m.classification === key) { goTo(m.ply); return; }
      }
      return;
    }
  });
  body.addEventListener('change', e => {
    if (e.target.id === 'live-toggle') { st.live = e.target.checked; store.setSettings({ liveEngine: st.live }); runLive(); drawEngineLines(); }
  });
  $('#tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { st.tab = b.dataset.tab; renderSide(); } };
  document.querySelector('.controls').onclick = e => {
    const b = e.target.closest('[data-nav]');
    if (!b) return;
    const k = b.dataset.nav;
    if (k === 'first') goTo(0);
    if (k === 'prev') step(-1);
    if (k === 'next') step(1);
    if (k === 'last') goTo(fens.length - 1);
    if (k === 'flip') { st.orientation = st.orientation === 'white' ? 'black' : 'white'; refresh(); }
    if (k === 'arrow') { st.showArrow = !st.showArrow; store.setSettings({ showBestArrow: st.showArrow }); refresh(); }
  };
  $('#reanalyze').onclick = () => {
    if (running?.id === id || queue.includes(id)) return toast('Bu oyun zaten analiz ediliyor');
    game.analysis = null; store.save(game); queueAnalysis([id]); renderSide();
    graph.update({ current: st.ply, evals: graphEvals(), classes: graphClasses() });
  };
  const onKey = e => {
    if (e.target?.closest?.('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
    else if (e.key === 'ArrowUp' || e.key === 'Home') { goTo(0); e.preventDefault(); }
    else if (e.key === 'ArrowDown' || e.key === 'End') { goTo(fens.length - 1); e.preventDefault(); }
    else if (e.key === 'f' || e.key === 'F') { st.orientation = st.orientation === 'white' ? 'black' : 'white'; refresh(); }
    else if (e.key === 'a' || e.key === 'A') { st.showArrow = !st.showArrow; refresh(); }
    else if (e.key === 'n' || e.key === 'N') { const n = $('#note'); if (n) { n.focus(); e.preventDefault(); } }
    else if (e.key === 'Escape' && st.variation) goTo(st.variation.basePly);
  };
  document.addEventListener('keydown', onKey);
  const board = $('#board-wrap');
  const onWheel = e => { e.preventDefault(); step(e.deltaY > 0 ? 1 : -1); };
  board.addEventListener('wheel', onWheel, { passive: false });

  const onProg = (r, finishedId) => {
    if (finishedId === id) {
      game.analysis = store.get(id)?.analysis || null;
      graph.update({ current: st.ply, evals: graphEvals(), classes: graphClasses() });
      refresh();
      return;
    }
    if (r?.id === id) {
      const bar = $('#prog-bar'), txt = $('#prog-txt');
      if (bar) bar.style.width = (100 * r.done / r.total) + '%';
      if (txt) txt.textContent = `${r.done} / ${r.total} konum`;
      else renderSide();
    }
  };
  progressListeners.add(onProg);

  // Açılışta: analiz yeni bittiyse kullanıcıyı ilk hamleye değil başlangıca koy
  refresh();

  return () => {
    progressListeners.delete(onProg);
    document.removeEventListener('keydown', onKey);
    board.removeEventListener('wheel', onWheel);
    clearTimeout(liveThrottle);
    liveToken++;
    if (liveEngine) liveEngine.stop();
    graph.destroy();
    cg.destroy();
  };
}

// ------------------------------------------------------------------ başlangıç
(async function main() {
  setupImportDialog();
  setupSettings();
  await store.loadAll();
  window.addEventListener('hashchange', route);
  route();
})();
