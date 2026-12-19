// İstatistikler (Statistics) screen renderer.
// Pure ES module, no external dependencies. Charts are rendered with inline SVG.
// Expects CSS variables from CONTRACT.md to be defined on :root and css/stats.css loaded.

const SVG_NS = 'http://www.w3.org/2000/svg';

import { CLASSES } from './classify.js';
import { t, pct } from './i18n.js';

/** Hamle sınıflandırma meta verisi (tek kaynak: classify.js). */
const CLASS_META = CLASSES;

const RESULT_LABELS = new Proxy({}, { get: (_, k) => t('st.res.' + String(k)) });

const RESULT_FULL = new Proxy({}, { get: (_, k) => t('st.resFull.' + String(k)) });

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isFiniteNum(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function fmtPct(v, digits = 1) {
  return isFiniteNum(v) ? pct(v.toFixed(digits)) : '—';
}

function fmtNum(v, digits = 1) {
  return isFiniteNum(v) ? v.toFixed(digits) : '—';
}

function avg(arr) {
  if (!arr.length) return null;
  let sum = 0;
  for (let i = 0; i < arr.length; i++) sum += arr[i];
  return sum / arr.length;
}

function getUserColor(game) {
  return game?.userColor === 'b' ? 'b' : 'w';
}

function getOppColor(userColor) {
  return userColor === 'w' ? 'b' : 'w';
}

function getResult(game) {
  const res = game?.headers?.Result;
  const userColor = getUserColor(game);
  if (res === '1-0') return userColor === 'w' ? 'w' : 'l';
  if (res === '0-1') return userColor === 'b' ? 'w' : 'l';
  if (res === '1/2-1/2') return 'd';
  return 'u';
}

function getOpponentName(game) {
  const h = game?.headers || {};
  const name = getUserColor(game) === 'w' ? h.Black : h.White;
  return (name && String(name).trim() && name !== '?') ? String(name).trim() : t('st.unknownOpp');
}

function parseElo(raw) {
  if (raw === null || raw === undefined) return null;
  const n = Number.parseInt(String(raw).trim(), 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function getUserElo(game) {
  const h = game?.headers || {};
  return parseElo(getUserColor(game) === 'w' ? h.WhiteElo : h.BlackElo);
}

/**
 * Parse headers.Date ('YYYY.MM.DD') into a timestamp for sorting.
 * Falls back to game.importedAt when Date is missing or invalid.
 */
function getGameTimestamp(game) {
  const raw = game?.headers?.Date;
  if (typeof raw === 'string') {
    const m = raw.trim().match(/^(\d{4})\.(\d{2}|\?\?)\.(\d{2}|\?\?)$/);
    if (m) {
      const year = Number.parseInt(m[1], 10);
      const month = m[2] === '??' ? 1 : Number.parseInt(m[2], 10);
      const day = m[3] === '??' ? 1 : Number.parseInt(m[3], 10);
      if (year >= 1000 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        return Date.UTC(year, month - 1, day);
      }
    }
  }
  return isFiniteNum(game?.importedAt) ? game.importedAt : 0;
}

function formatGameDate(game) {
  const raw = game?.headers?.Date;
  if (typeof raw === 'string') {
    const m = raw.trim().match(/^(\d{4})\.(\d{2}|\?\?)\.(\d{2}|\?\?)$/);
    if (m) {
      const day = m[3] === '??' ? '??' : m[3];
      const month = m[2] === '??' ? '??' : m[2];
      return `${day}.${month}.${m[1]}`;
    }
  }
  if (isFiniteNum(game?.importedAt) && game.importedAt > 0) {
    const d = new Date(game.importedAt);
    if (!Number.isNaN(d.getTime())) {
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return `${dd}.${mm}.${d.getFullYear()}`;
    }
  }
  return '—';
}

function formatShortDate(game) {
  const raw = game?.headers?.Date;
  if (typeof raw === 'string') {
    const m = raw.trim().match(/^(\d{4})\.(\d{2}|\?\?)\.(\d{2}|\?\?)$/);
    if (m) {
      const mm = m[2] === '??' ? '01' : m[2];
      const dd = m[3] === '??' ? '' : `${m[3]}.`;
      return `${dd}${mm}.${m[1].slice(2)}`;
    }
  }
  if (isFiniteNum(game?.importedAt) && game.importedAt > 0) {
    const d = new Date(game.importedAt);
    if (!Number.isNaN(d.getTime())) {
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return `${dd}.${mm}.${String(d.getFullYear()).slice(2)}`;
    }
  }
  return '';
}

function getOpeningInfo(game) {
  const eco = game?.opening?.eco || (game?.headers?.ECO && game.headers.ECO !== '?' ? game.headers.ECO : '');
  const name = game?.opening?.name || (eco ? eco : t('st.unknown'));
  return {
    key: name,
    name,
    eco: eco && eco !== name ? eco : '',
  };
}

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function createWdlBarHtml(w, d, l, extraClass = '') {
  const total = w + d + l;
  if (total === 0) {
    return `<div class="st-wdl-bar ${extraClass}" aria-label="${t('st.noData')}"></div>`;
  }
  const wp = (w / total) * 100;
  const dp = (d / total) * 100;
  const lp = (l / total) * 100;
  return `
    <div class="st-wdl-bar ${extraClass}" role="img" aria-label="${RESULT_FULL.w} ${w}, ${RESULT_FULL.d} ${d}, ${RESULT_FULL.l} ${l}">
      ${w > 0 ? `<div class="st-wdl-seg st-wdl-seg--w" style="width:${wp.toFixed(2)}%" title="${RESULT_FULL.w}: ${w} (${pct(wp.toFixed(1))})"></div>` : ''}
      ${d > 0 ? `<div class="st-wdl-seg st-wdl-seg--d" style="width:${dp.toFixed(2)}%" title="${RESULT_FULL.d}: ${d} (${pct(dp.toFixed(1))})"></div>` : ''}
      ${l > 0 ? `<div class="st-wdl-seg st-wdl-seg--l" style="width:${lp.toFixed(2)}%" title="${RESULT_FULL.l}: ${l} (${pct(lp.toFixed(1))})"></div>` : ''}
    </div>
  `;
}

function getAccTierClass(acc) {
  if (!isFiniteNum(acc)) return '';
  if (acc >= 80) return 'st-acc-pill--good';
  if (acc >= 60) return 'st-acc-pill--mid';
  return 'st-acc-pill--low';
}

/* -------------------------------------------------------------------------- */
/* Stats Aggregation                                                          */
/* -------------------------------------------------------------------------- */

function computeStats(rawGames) {
  const games = Array.isArray(rawGames) ? rawGames.filter(Boolean) : [];

  const totals = { w: 0, d: 0, l: 0, u: 0 };
  const byColor = {
    w: { count: 0, w: 0, d: 0, l: 0, u: 0, accs: [], acpls: [] },
    b: { count: 0, w: 0, d: 0, l: 0, u: 0, accs: [], acpls: [] },
  };
  const classCounts = {};
  for (const meta of CLASS_META) classCounts[meta.key] = 0;

  const openingsMap = new Map();
  const phaseAccs = { opening: [], middle: [], endgame: [] };
  const allUserAccs = [];
  const allUserAcpls = [];
  const analysed = [];
  const rated = [];

  for (const game of games) {
    const uc = getUserColor(game);
    const oc = getOppColor(uc);
    const res = getResult(game);
    const ts = getGameTimestamp(game);

    totals[res]++;
    byColor[uc].count++;
    byColor[uc][res]++;

    // Opening aggregation
    const op = getOpeningInfo(game);
    let opEntry = openingsMap.get(op.key);
    if (!opEntry) {
      opEntry = { name: op.name, eco: op.eco, games: 0, w: 0, d: 0, l: 0, u: 0, accs: [] };
      openingsMap.set(op.key, opEntry);
    } else if (!opEntry.eco && op.eco) {
      opEntry.eco = op.eco;
    }
    opEntry.games++;
    opEntry[res]++;

    // Rating series
    const userElo = getUserElo(game);
    if (userElo !== null) {
      rated.push({ game, ts, elo: userElo, res });
    }

    // Analysis aggregation
    const analysis = game.analysis;
    if (!analysis) continue;

    const userAcc = analysis.accuracy?.[uc];
    const oppAcc = analysis.accuracy?.[oc];
    const userAcpl = analysis.acpl?.[uc];

    if (isFiniteNum(userAcc)) {
      allUserAccs.push(userAcc);
      byColor[uc].accs.push(userAcc);
      opEntry.accs.push(userAcc);
    }
    if (isFiniteNum(userAcpl)) {
      allUserAcpls.push(userAcpl);
      byColor[uc].acpls.push(userAcpl);
    }

    // Classification counts (handle missing keys safely)
    const counts = analysis.counts?.[uc];
    if (counts && typeof counts === 'object') {
      for (const meta of CLASS_META) {
        const n = counts[meta.key];
        if (isFiniteNum(n) && n > 0) classCounts[meta.key] += n;
      }
    }

    // Game phase accuracy from user moves
    if (Array.isArray(analysis.moves)) {
      for (const m of analysis.moves) {
        if (!m || m.color !== uc || !isFiniteNum(m.accuracy) || !isFiniteNum(m.ply)) continue;
        if (m.ply <= 20) phaseAccs.opening.push(m.accuracy);
        else if (m.ply <= 60) phaseAccs.middle.push(m.accuracy);
        else phaseAccs.endgame.push(m.accuracy);
      }
    }

    analysed.push({
      game,
      ts,
      res,
      uc,
      userAcc: isFiniteNum(userAcc) ? userAcc : null,
      oppAcc: isFiniteNum(oppAcc) ? oppAcc : null,
    });
  }

  // Chronological order for trend charts (oldest -> newest)
  analysed.sort((a, b) => a.ts - b.ts);
  rated.sort((a, b) => a.ts - b.ts);

  // Openings sorted by game count desc, then score% desc, then name asc
  const openings = Array.from(openingsMap.values()).map((o) => {
    const decided = o.w + o.d + o.l;
    const scorePct = decided > 0 ? ((o.w + 0.5 * o.d) / decided) * 100 : null;
    return {
      ...o,
      scorePct,
      avgAcc: avg(o.accs),
    };
  });
  openings.sort((a, b) => {
    if (b.games !== a.games) return b.games - a.games;
    const sa = a.scorePct ?? -1;
    const sb = b.scorePct ?? -1;
    if (sb !== sa) return sb - sa;
    return a.name.localeCompare(b.name, 'tr');
  });

  // Best / worst games by user accuracy
  const rankedByAcc = analysed
    .filter((entry) => isFiniteNum(entry.userAcc))
    .sort((a, b) => b.userAcc - a.userAcc);

  const bestGames = rankedByAcc.slice(0, 3);
  const bestIds = new Set(bestGames.map((e) => e.game.id));
  const worstGames = rankedByAcc
    .filter((e) => !bestIds.has(e.game.id))
    .slice(-3)
    .reverse();

  return {
    totalGames: games.length,
    totals,
    byColor,
    analysedCount: analysed.length,
    avgAccuracy: avg(allUserAccs),
    avgAcpl: avg(allUserAcpls),
    classCounts,
    openings,
    phases: {
      opening: { avg: avg(phaseAccs.opening), count: phaseAccs.opening.length },
      middle: { avg: avg(phaseAccs.middle), count: phaseAccs.middle.length },
      endgame: { avg: avg(phaseAccs.endgame), count: phaseAccs.endgame.length },
    },
    analysed,
    bestGames,
    worstGames,
    rated,
  };
}

/* -------------------------------------------------------------------------- */
/* Tooltip Controller                                                         */
/* -------------------------------------------------------------------------- */

function createTooltip(root) {
  const el = document.createElement('div');
  el.className = 'st-tooltip';
  el.setAttribute('role', 'tooltip');
  root.appendChild(el);

  function show(targetEl, html) {
    el.innerHTML = html;
    el.classList.add('st-tooltip--visible');

    const rect = targetEl.getBoundingClientRect();
    let x = rect.left + rect.width / 2;
    const y = rect.top;

    // Keep tooltip within horizontal viewport bounds
    const pad = 12;
    const halfW = Math.min(el.offsetWidth || 160, 240) / 2;
    x = Math.max(pad + halfW, Math.min(window.innerWidth - pad - halfW, x));

    el.style.left = `${x}px`;
    el.style.top = `${Math.max(10, y)}px`;
  }

  function hide() {
    el.classList.remove('st-tooltip--visible');
  }

  return { show, hide };
}

/* -------------------------------------------------------------------------- */
/* SVG Line Chart Builders                                                    */
/* -------------------------------------------------------------------------- */

function buildLineChartSvg(opts) {
  const {
    series,
    points,
    yMin,
    yMax,
    yTicks,
    yFormatter,
    onPointClick,
    tooltip,
    ariaLabel,
  } = opts;

  const width = 760;
  const height = 240;
  const padL = 44;
  const padR = 18;
  const padT = 16;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const ySpan = Math.max(1, yMax - yMin);

  const svg = createSvgEl('svg', {
    viewBox: `0 0 ${width} ${height}`,
    class: 'st-chart-svg',
    role: 'img',
    'aria-label': ariaLabel,
  });

  const xOf = (idx) => {
    if (points.length <= 1) return padL + plotW / 2;
    return padL + (idx / (points.length - 1)) * plotW;
  };
  const yOf = (val) => padT + plotH - ((val - yMin) / ySpan) * plotH;

  // Horizontal gridlines & Y labels
  for (const tick of yTicks) {
    const y = yOf(tick);
    svg.appendChild(createSvgEl('line', {
      x1: padL, y1: y, x2: width - padR, y2: y,
      class: 'st-chart-grid',
    }));
    const label = createSvgEl('text', {
      x: padL - 8, y: y + 4,
      'text-anchor': 'end',
      class: 'st-chart-axis-text',
    });
    label.textContent = yFormatter(tick);
    svg.appendChild(label);
  }

  // X-axis date labels (start, middle, end)
  const labelIndices = new Set([0]);
  if (points.length > 2) labelIndices.add(Math.floor((points.length - 1) / 2));
  if (points.length > 1) labelIndices.add(points.length - 1);
  for (const idx of labelIndices) {
    const lblText = points[idx]?.xLabel;
    if (!lblText) continue;
    const x = xOf(idx);
    const anchor = idx === 0 ? 'start' : idx === points.length - 1 ? 'end' : 'middle';
    const text = createSvgEl('text', {
      x, y: height - 8,
      'text-anchor': anchor,
      class: 'st-chart-axis-text',
    });
    text.textContent = lblText;
    svg.appendChild(text);
  }

  // Optional area fill for the first series when requested
  for (const s of series) {
    const coords = [];
    for (let i = 0; i < points.length; i++) {
      const v = s.getValue(points[i]);
      if (isFiniteNum(v)) coords.push([xOf(i), yOf(v)]);
    }
    if (s.areaColor && coords.length > 1) {
      const d = `M ${coords[0][0].toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
        coords.map(([x, y]) => `L ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') +
        ` L ${coords[coords.length - 1][0].toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
      svg.appendChild(createSvgEl('path', {
        d,
        fill: s.areaColor,
        'fill-opacity': '0.12',
      }));
    }
    if (coords.length > 1) {
      const d = coords
        .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
        .join(' ');
      svg.appendChild(createSvgEl('path', {
        d,
        class: `st-chart-line ${s.lineClass || ''}`,
      }));
    }
  }

  // Interactive points (primary series)
  const primary = series[0];
  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    const val = primary.getValue(pt);
    if (!isFiniteNum(val)) continue;
    const x = xOf(i);
    const y = yOf(val);

    const g = createSvgEl('g', {
      class: 'st-chart-point',
      tabindex: '0',
      role: 'button',
      'aria-label': pt.ariaText || pt.titleText || '',
    });

    const titleEl = createSvgEl('title');
    titleEl.textContent = pt.titleText || '';
    g.appendChild(titleEl);

    g.appendChild(createSvgEl('circle', {
      cx: x, cy: y, r: 11,
      class: 'st-chart-point-hit',
    }));

    g.appendChild(createSvgEl('circle', {
      cx: x, cy: y, r: 4,
      fill: primary.pointFill || '#10b981',
      stroke: '#12151a',
      'stroke-width': 1.8,
      class: 'st-chart-point-dot',
    }));

    g.addEventListener('mouseenter', () => tooltip.show(g, pt.tooltipHtml));
    g.addEventListener('mouseleave', () => tooltip.hide());
    g.addEventListener('focus', () => tooltip.show(g, pt.tooltipHtml));
    g.addEventListener('blur', () => tooltip.hide());

    if (onPointClick && pt.gameId !== undefined) {
      g.addEventListener('click', () => {
        tooltip.hide();
        onPointClick(pt.gameId);
      });
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tooltip.hide();
          onPointClick(pt.gameId);
        }
      });
    }

    svg.appendChild(g);
  }

  return svg;
}

/* -------------------------------------------------------------------------- */
/* Section Renderers                                                          */
/* -------------------------------------------------------------------------- */

function renderSummarySection(stats) {
  const { totalGames, totals, analysedCount, avgAccuracy, avgAcpl } = stats;
  const decided = totals.w + totals.d + totals.l;
  const winRate = decided > 0 ? (totals.w / decided) * 100 : null;
  const analysedPct = totalGames > 0 ? ((analysedCount / totalGames) * 100).toFixed(0) : '0';

  const section = document.createElement('section');
  section.className = 'st-summary-grid';
  section.setAttribute('aria-label', t('st.summaryAria'));
  section.innerHTML = `
    <div class="st-card">
      <div class="st-card-label">${t('st.total')}</div>
      <div class="st-card-value">${totalGames}</div>
      <div class="st-card-sub">${totals.u > 0 ? t('st.unknownResults', { n: totals.u }) : t('st.allGames')}</div>
    </div>

    <div class="st-card st-card-wide">
      <div class="st-card-label">${t('st.wdl')}</div>
      <div class="st-wdl-row">
        <span class="st-wdl-stat"><span class="st-wdl-dot st-wdl-dot--w"></span><strong>${totals.w}</strong> ${t('st.res.w')}</span>
        <span class="st-wdl-stat"><span class="st-wdl-dot st-wdl-dot--d"></span><strong>${totals.d}</strong> ${t('st.res.d')}</span>
        <span class="st-wdl-stat"><span class="st-wdl-dot st-wdl-dot--l"></span><strong>${totals.l}</strong> ${t('st.res.l')}</span>
        <span class="st-card-sub" style="margin-left:auto">${t('st.winRate')} <strong style="color:var(--text)">${fmtPct(winRate)}</strong></span>
      </div>
      ${createWdlBarHtml(totals.w, totals.d, totals.l)}
    </div>

    <div class="st-card">
      <div class="st-card-label">${t('st.avgAcc')}</div>
      <div class="st-card-value st-card-value--accent">${fmtPct(avgAccuracy)}</div>
      <div class="st-card-sub">${analysedCount > 0 ? t('st.analysedGames', { n: analysedCount }) : t('st.needAnalysis')}</div>
    </div>

    <div class="st-card">
      <div class="st-card-label">${t('st.analysedCount')}</div>
      <div class="st-card-value">${analysedCount}</div>
      <div class="st-card-sub">${t('st.ofTotal', { p: analysedPct })}</div>
    </div>

    <div class="st-card">
      <div class="st-card-label">${t('st.avgAcpl')}</div>
      <div class="st-card-value">${fmtNum(avgAcpl)}</div>
      <div class="st-card-sub">${t('st.acplLong')}</div>
    </div>
  `;
  return section;
}

function renderAccuracyTrendSection(stats, tooltip, onOpenGame) {
  const valid = stats.analysed.filter((e) => isFiniteNum(e.userAcc));
  if (!valid.length) return null;

  const section = document.createElement('section');
  section.className = 'st-section';
  section.innerHTML = `
    <div class="st-section-head">
      <h2 class="st-section-title">${t('st.trend')}</h2>
      <div class="st-legend">
        <span class="st-legend-item"><span class="st-legend-swatch st-legend-swatch--user"></span>${t('st.you')}</span>
        <span class="st-legend-item"><span class="st-legend-swatch st-legend-swatch--opp"></span>${t('st.opp')}</span>
      </div>
    </div>
  `;

  const wrap = document.createElement('div');
  wrap.className = 'st-chart-wrap';

  const points = valid.map((e) => {
    const opp = getOpponentName(e.game);
    const dateStr = formatGameDate(e.game);
    const resLabel = RESULT_FULL[e.res];
    const userAccStr = fmtPct(e.userAcc);
    const oppAccStr = fmtPct(e.oppAcc);
    return {
      gameId: e.game.id,
      userAcc: e.userAcc,
      oppAcc: e.oppAcc,
      xLabel: formatShortDate(e.game),
      titleText: `${dateStr} — ${opp} (${resLabel}) | ${t('st.you')}: ${userAccStr} | ${t('st.opp')}: ${oppAccStr}`,
      ariaText: `${dateStr}, ${opp}, ${resLabel}, ${t('st.accWord')} ${userAccStr}`,
      tooltipHtml: `
        <div class="st-tooltip-title">${escapeHtml(opp)}</div>
        <div class="st-tooltip-row">${escapeHtml(dateStr)} · <strong>${escapeHtml(resLabel)}</strong></div>
        <div class="st-tooltip-row">${t('st.you')}: <strong>${userAccStr}</strong></div>
        ${isFiniteNum(e.oppAcc) ? `<div class="st-tooltip-row">${t('st.opp')}: <strong>${oppAccStr}</strong></div>` : ''}
      `,
    };
  });

  const svg = buildLineChartSvg({
    series: [
      {
        getValue: (p) => p.userAcc,
        lineClass: 'st-chart-line--user',
        pointFill: '#10b981',
        areaColor: '#10b981',
      },
      {
        getValue: (p) => p.oppAcc,
        lineClass: 'st-chart-line--opp',
      },
    ],
    points,
    yMin: 0,
    yMax: 100,
    yTicks: [0, 25, 50, 75, 100],
    yFormatter: (v) => pct(v),
    onPointClick: onOpenGame,
    tooltip,
    ariaLabel: t('st.trendAria'),
  });

  wrap.appendChild(svg);
  section.appendChild(wrap);
  return section;
}

function renderClassificationsSection(stats) {
  if (stats.analysedCount === 0) return null;

  const maxCount = Math.max(1, ...CLASS_META.map((m) => stats.classCounts[m.key] || 0));
  const rowsHtml = CLASS_META.map((meta) => {
    const count = stats.classCounts[meta.key] || 0;
    const perGame = count / stats.analysedCount;
    const pct = (count / maxCount) * 100;
    const badgeContent = meta.symbol ? escapeHtml(meta.symbol) : '•';
    return `
      <div class="st-class-row">
        <div class="st-class-label">
          <span class="st-class-badge" style="background:${meta.color}">${badgeContent}</span>
          <span>${escapeHtml(meta.label)}</span>
        </div>
        <div class="st-class-track">
          <div class="st-class-fill" style="width:${pct.toFixed(2)}%;background:${meta.color}"></div>
        </div>
        <div class="st-class-nums">
          <strong>${count}</strong>
          <span class="st-class-avg">(${perGame.toFixed(1)}${t('st.perGame')})</span>
        </div>
      </div>
    `;
  }).join('');

  const section = document.createElement('section');
  section.className = 'st-section';
  section.innerHTML = `
    <div class="st-section-head">
      <h2 class="st-section-title">${t('st.classes')}</h2>
      <span class="st-section-meta">${t('st.analysedGames', { n: stats.analysedCount })}</span>
    </div>
    <div class="st-class-list">${rowsHtml}</div>
  `;
  return section;
}

function renderColorSplitSection(stats) {
  const renderCard = (colorKey, label) => {
    const c = stats.byColor[colorKey];
    const decided = c.w + c.d + c.l;
    const winRate = decided > 0 ? (c.w / decided) * 100 : null;
    const scorePct = decided > 0 ? ((c.w + 0.5 * c.d) / decided) * 100 : null;
    const avgAcc = avg(c.accs);
    const avgAcpl = avg(c.acpls);

    return `
      <div class="st-color-card">
        <div class="st-color-head">
          <span class="st-color-name">
            <span class="st-piece-swatch st-piece-swatch--${colorKey}"></span>
            ${label}
          </span>
          <span class="st-section-meta">${t('st.games', { n: c.count })}</span>
        </div>
        ${createWdlBarHtml(c.w, c.d, c.l)}
        <div class="st-wdl-row" style="font-size:0.84rem">
          <span class="st-wdl-stat"><span class="st-wdl-dot st-wdl-dot--w"></span>${c.w} ${t('st.res.w')}</span>
          <span class="st-wdl-stat"><span class="st-wdl-dot st-wdl-dot--d"></span>${c.d} ${t('st.res.d')}</span>
          <span class="st-wdl-stat"><span class="st-wdl-dot st-wdl-dot--l"></span>${c.l} ${t('st.res.l')}</span>
        </div>
        <div class="st-color-metrics">
          <div class="st-mini-stat">
            <span class="st-mini-label">${t('st.win')}</span>
            <span class="st-mini-value">${fmtPct(winRate)}</span>
          </div>
          <div class="st-mini-stat">
            <span class="st-mini-label">${t('st.score')}</span>
            <span class="st-mini-value">${fmtPct(scorePct)}</span>
          </div>
          <div class="st-mini-stat">
            <span class="st-mini-label">${t('st.avgAccShort')}</span>
            <span class="st-mini-value" style="color:var(--accent)">${fmtPct(avgAcc)}</span>
          </div>
        </div>
        ${isFiniteNum(avgAcpl) ? `<div class="st-card-sub">${t('st.avgAcplShort')} <strong style="color:var(--text)">${fmtNum(avgAcpl)}</strong></div>` : ''}
      </div>
    `;
  };

  const section = document.createElement('section');
  section.className = 'st-section';
  section.innerHTML = `
    <div class="st-section-head">
      <h2 class="st-section-title">${t('st.whiteVsBlack')}</h2>
    </div>
    <div class="st-color-grid">
      ${renderCard('w', t('color.white'))}
      ${renderCard('b', t('color.black'))}
    </div>
  `;
  return section;
}

function renderOpeningsSection(stats) {
  if (!stats.openings.length) return null;

  const rowsHtml = stats.openings.map((o) => {
    const scoreText = isFiniteNum(o.scorePct) ? pct(o.scorePct.toFixed(0)) : '—';
    const ecoHtml = o.eco ? `<span class="st-opening-eco">${escapeHtml(o.eco)}</span>` : '';
    return `
      <tr>
        <td>
          ${ecoHtml}<span class="st-opening-name">${escapeHtml(o.name)}</span>
        </td>
        <td class="st-table-num">${o.games}</td>
        <td class="st-table-num">${o.w} / ${o.d} / ${o.l}</td>
        <td>
          <div class="st-score-cell">
            <div class="st-score-bar">
              ${createWdlBarHtml(o.w, o.d, o.l)}
            </div>
            <span class="st-score-pct">${scoreText}</span>
          </div>
        </td>
        <td class="st-table-num">${fmtPct(o.avgAcc)}</td>
      </tr>
    `;
  }).join('');

  const section = document.createElement('section');
  section.className = 'st-section';
  section.innerHTML = `
    <div class="st-section-head">
      <h2 class="st-section-title">${t('st.openings')}</h2>
      <span class="st-section-meta">${t('st.openingsN', { n: stats.openings.length })}</span>
    </div>
    <div class="st-table-wrap">
      <table class="st-table">
        <thead>
          <tr>
            <th>${t('st.opening')}</th>
            <th class="st-table-num">${t('st.gamesCol')}</th>
            <th class="st-table-num">${t('st.wdlShort')}</th>
            <th>${t('st.scorePct')}</th>
            <th class="st-table-num">${t('st.avgAccShort')}</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;
  return section;
}

function renderPhasesSection(stats) {
  const { opening, middle, endgame } = stats.phases;
  if (opening.count === 0 && middle.count === 0 && endgame.count === 0) return null;

  const renderPhase = (name, range, data) => {
    const pct = isFiniteNum(data.avg) ? Math.max(0, Math.min(100, data.avg)) : 0;
    const barColor = !isFiniteNum(data.avg)
      ? 'var(--panel-3)'
      : data.avg >= 80 ? '#10b981' : data.avg >= 60 ? '#eab308' : '#ef4444';
    return `
      <div class="st-phase-card">
        <div class="st-phase-head">
          <span class="st-phase-name">${name}</span>
          <span class="st-phase-range">${range}</span>
        </div>
        <div class="st-phase-value">${fmtPct(data.avg)}</div>
        <div class="st-phase-track">
          <div class="st-phase-fill" style="width:${pct.toFixed(1)}%;background:${barColor}"></div>
        </div>
        <div class="st-phase-sub">${data.count > 0 ? t('st.movesN', { n: data.count }) : t('st.noData')}</div>
      </div>
    `;
  };

  const section = document.createElement('section');
  section.className = 'st-section';
  section.innerHTML = `
    <div class="st-section-head">
      <h2 class="st-section-title">${t('st.phases')}</h2>
      <span class="st-section-meta">${t('st.phasesMeta')}</span>
    </div>
    <div class="st-phase-grid">
      ${renderPhase(t('st.phaseOpening'), t('st.movesRange', { r: '1–10' }), opening)}
      ${renderPhase(t('st.phaseMiddle'), t('st.movesRange', { r: '11–30' }), middle)}
      ${renderPhase(t('st.phaseEnd'), t('st.movesRange', { r: '31+' }), endgame)}
    </div>
  `;
  return section;
}

function renderBestWorstSection(stats, onOpenGame) {
  if (!stats.bestGames.length) return null;

  const section = document.createElement('section');
  section.className = 'st-section';
  section.innerHTML = `
    <div class="st-section-head">
      <h2 class="st-section-title">${t('st.bestWorst')}</h2>
      <span class="st-section-meta">${t('st.byAcc')}</span>
    </div>
  `;

  const grid = document.createElement('div');
  grid.className = 'st-bw-grid';

  const buildCol = (title, items) => {
    const col = document.createElement('div');
    col.className = 'st-bw-col';
    const h = document.createElement('h3');
    h.className = 'st-bw-title';
    h.textContent = title;
    col.appendChild(h);

    for (const e of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-game-row';
      const opp = getOpponentName(e.game);
      const op = getOpeningInfo(e.game);
      const dateStr = formatGameDate(e.game);
      const resCode = e.res;
      btn.innerHTML = `
        <div class="st-game-info">
          <div class="st-game-top">
            <span class="st-piece-swatch st-piece-swatch--${e.uc}" title="${e.uc === 'w' ? t('color.white') : t('color.black')}"></span>
            <span class="st-game-opp">${escapeHtml(opp)}</span>
          </div>
          <div class="st-game-sub">${escapeHtml(op.name)} · ${escapeHtml(dateStr)}</div>
        </div>
        <div class="st-game-right">
          <span class="st-res-badge st-res-badge--${resCode}" title="${RESULT_FULL[resCode]}">${RESULT_LABELS[resCode]}</span>
          <span class="st-acc-pill ${getAccTierClass(e.userAcc)}">${fmtPct(e.userAcc)}</span>
        </div>
      `;
      if (onOpenGame) {
        btn.addEventListener('click', () => onOpenGame(e.game.id));
      }
      col.appendChild(btn);
    }
    return col;
  };

  grid.appendChild(buildCol(t('st.best'), stats.bestGames));
  if (stats.worstGames.length) {
    grid.appendChild(buildCol(t('st.worst'), stats.worstGames));
  } else {
    grid.style.gridTemplateColumns = '1fr';
  }

  section.appendChild(grid);
  return section;
}

function renderRatingSection(stats, tooltip, onOpenGame) {
  if (!stats.rated.length) return null;

  const elos = stats.rated.map((r) => r.elo);
  const first = elos[0];
  const latest = elos[elos.length - 1];
  const peak = Math.max(...elos);
  const low = Math.min(...elos);
  const delta = latest - first;
  const deltaClass = delta > 0 ? 'st-delta-pos' : delta < 0 ? 'st-delta-neg' : '';
  const deltaText = delta > 0 ? `+${delta}` : `${delta}`;

  // Nice rounded Y-axis bounds
  const span = Math.max(40, peak - low);
  const yPad = Math.max(20, Math.round(span * 0.15));
  const yMin = Math.floor((low - yPad) / 10) * 10;
  const yMax = Math.ceil((peak + yPad) / 10) * 10;
  const step = (yMax - yMin) / 4;
  const yTicks = [0, 1, 2, 3, 4].map((i) => Math.round(yMin + step * i));

  const section = document.createElement('section');
  section.className = 'st-section';
  section.innerHTML = `
    <div class="st-section-head">
      <h2 class="st-section-title">${t('st.rating')}</h2>
      <div class="st-rating-stats">
        <span>${t('st.latest')} <strong>${latest}</strong></span>
        <span>${t('st.peak')} <strong>${peak}</strong></span>
        <span>${t('st.low')} <strong>${low}</strong></span>
        <span>${t('st.change')} <strong class="${deltaClass}">${deltaText}</strong></span>
      </div>
    </div>
  `;

  const wrap = document.createElement('div');
  wrap.className = 'st-chart-wrap';

  const points = stats.rated.map((r, idx) => {
    const opp = getOpponentName(r.game);
    const dateStr = formatGameDate(r.game);
    const resLabel = RESULT_FULL[r.res];
    const diff = idx > 0 ? r.elo - stats.rated[idx - 1].elo : null;
    const diffStr = diff === null ? '' : diff > 0 ? ` (+${diff})` : diff < 0 ? ` (${diff})` : ' (0)';
    return {
      gameId: r.game.id,
      elo: r.elo,
      xLabel: formatShortDate(r.game),
      titleText: `${dateStr} — ${opp} (${resLabel}) | Elo: ${r.elo}${diffStr}`,
      ariaText: `${dateStr}, Elo ${r.elo}${diffStr}`,
      tooltipHtml: `
        <div class="st-tooltip-title">${escapeHtml(opp)}</div>
        <div class="st-tooltip-row">${escapeHtml(dateStr)} · <strong>${escapeHtml(resLabel)}</strong></div>
        <div class="st-tooltip-row">Elo: <strong>${r.elo}</strong>${escapeHtml(diffStr)}</div>
      `,
    };
  });

  const svg = buildLineChartSvg({
    series: [
      {
        getValue: (p) => p.elo,
        lineClass: 'st-chart-line--rating',
        pointFill: '#3b82f6',
        areaColor: '#3b82f6',
      },
    ],
    points,
    yMin,
    yMax,
    yTicks,
    yFormatter: (v) => String(v),
    onPointClick: onOpenGame,
    tooltip,
    ariaLabel: t('st.ratingAria'),
  });

  wrap.appendChild(svg);
  section.appendChild(wrap);
  return section;
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Render the İstatistikler (Statistics) screen into `container`.
 * Replaces the container's existing contents.
 *
 * @param {HTMLElement} container
 * @param {Array<object>} games - Game[] (some may have analysis === null)
 * @param {{ onOpenGame?: (id: string) => void }} [options]
 */
export function renderStats(container, games, { onOpenGame } = {}) {
  if (!container) return;

  container.innerHTML = '';

  const root = document.createElement('div');
  root.className = 'st-root';

  const header = document.createElement('header');
  header.className = 'st-header';
  header.innerHTML = `
    <h1 class="st-title">${t('st.title')}</h1>
    <p class="st-subtitle">${t('st.subtitle')}</p>
  `;
  root.appendChild(header);

  const list = Array.isArray(games) ? games.filter(Boolean) : [];
  if (list.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'st-empty';
    empty.innerHTML = `
      <div class="st-empty-icon" aria-hidden="true">📊</div>
      <h2 class="st-empty-title">${t('st.emptyTitle')}</h2>
      <p class="st-empty-text">${t('st.emptyText')}</p>
    `;
    root.appendChild(empty);
    container.appendChild(root);
    return;
  }

  const stats = computeStats(list);
  const openGame = typeof onOpenGame === 'function' ? onOpenGame : null;
  const tooltip = createTooltip(root);

  // 1. Summary cards
  root.appendChild(renderSummarySection(stats));

  // Hint when games exist but none are analysed
  if (stats.analysedCount === 0) {
    const hint = document.createElement('div');
    hint.className = 'st-hint';
    hint.innerHTML = `
      <span class="st-hint-icon" aria-hidden="true">i</span>
      <span>${t('st.hint')}</span>
    `;
    root.appendChild(hint);
  }

  // 2. Accuracy trend (analysed games)
  const trendSection = renderAccuracyTrendSection(stats, tooltip, openGame);
  if (trendSection) root.appendChild(trendSection);

  // 3. Move classification breakdown (analysed games)
  const classSection = renderClassificationsSection(stats);
  if (classSection) root.appendChild(classSection);

  // 4. White vs Black
  root.appendChild(renderColorSplitSection(stats));

  // 5. Openings table
  const openingsSection = renderOpeningsSection(stats);
  if (openingsSection) root.appendChild(openingsSection);

  // 6. Game phases (analysed games)
  const phasesSection = renderPhasesSection(stats);
  if (phasesSection) root.appendChild(phasesSection);

  // 7. Best / worst games (analysed games)
  const bwSection = renderBestWorstSection(stats, openGame);
  if (bwSection) root.appendChild(bwSection);

  // 8. Rating chart (if Elo headers exist)
  const ratingSection = renderRatingSection(stats, tooltip, openGame);
  if (ratingSection) root.appendChild(ratingSection);

  container.appendChild(root);
}
