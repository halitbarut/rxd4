const SVG_NS = 'http://www.w3.org/2000/svg';

const NOTABLE_CLASSES = {
  brilliant: { color: '#a855f7', r: 3.6 },
  great: { color: '#3b82f6', r: 3.6 },
  miss: { color: '#ec4899', r: 3.6 },
  mistake: { color: '#f97316', r: 3.6 },
  blunder: { color: '#ef4444', r: 3.8 },
  inaccuracy: { color: '#eab308', r: 2.5 },
};

const PAD_Y = 3;
const CHECKMATE_CP = 50000;

function el(tag, attrs, parent) {
  const node = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
  }
  if (parent) parent.appendChild(node);
  return node;
}

function evalToWhiteWin(ev) {
  if (!ev || typeof ev !== 'object') return null;
  if ('mate' in ev && ev.mate !== null && ev.mate !== undefined) {
    const m = Number(ev.mate);
    if (!Number.isFinite(m) || m === 0) return 50;
    return m > 0 ? 100 : 0;
  }
  if ('cp' in ev && ev.cp !== null && ev.cp !== undefined) {
    const cp = Number(ev.cp);
    if (!Number.isFinite(cp)) return null;
    if (cp >= CHECKMATE_CP) return 100;
    if (cp <= -CHECKMATE_CP) return 0;
    return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
  }
  return null;
}

function formatEval(ev) {
  if (!ev || typeof ev !== 'object') return '—';
  if ('mate' in ev && ev.mate !== null && ev.mate !== undefined) {
    const m = Number(ev.mate);
    if (!Number.isFinite(m)) return '—';
    if (m === 0) return 'M0';
    return m > 0 ? `M${m}` : `-M${Math.abs(m)}`;
  }
  if ('cp' in ev && ev.cp !== null && ev.cp !== undefined) {
    const cp = Number(ev.cp);
    if (!Number.isFinite(cp)) return '—';
    if (cp >= CHECKMATE_CP) return '#';
    if (cp <= -CHECKMATE_CP) return '-#';
    const val = cp / 100;
    if (Math.abs(val) < 0.005) return '0.00';
    return `${val > 0 ? '+' : ''}${val.toFixed(2)}`;
  }
  return '—';
}

function formatPly(ply) {
  if (ply <= 0) return '0';
  const moveNo = Math.ceil(ply / 2);
  return ply % 2 === 1 ? `${moveNo}.` : `${moveNo}...`;
}

export function renderEvalGraph(container, options = {}) {
  let evals = Array.isArray(options.evals) ? options.evals : [];
  let classes = Array.isArray(options.classes) ? options.classes : [];
  let current = typeof options.current === 'number' ? options.current : 0;
  const onSelect = typeof options.onSelect === 'function' ? options.onSelect : null;

  const root = document.createElement('div');
  root.className = 'eg-root';

  const svg = el('svg', {
    class: 'eg-svg',
    preserveAspectRatio: 'none',
    role: 'img',
    'aria-label': 'Evaluation graph',
  }, root);

  const bgRect = el('rect', { class: 'eg-bg', x: 0, y: 0, width: 0, height: 0 }, svg);
  const areaGroup = el('g', { class: 'eg-areas' }, svg);
  const midline = el('line', { class: 'eg-midline', x1: 0, x2: 0, y1: 0, y2: 0 }, svg);
  const dotsGroup = el('g', { class: 'eg-dots' }, svg);

  const hoverLine = el('line', {
    class: 'eg-hover-line',
    x1: 0,
    x2: 0,
    y1: 0,
    y2: 0,
    visibility: 'hidden',
  }, svg);

  const markerLine = el('line', {
    class: 'eg-marker',
    x1: 0,
    x2: 0,
    y1: 0,
    y2: 0,
    visibility: 'hidden',
  }, svg);

  const markerDot = el('circle', {
    class: 'eg-marker-dot',
    cx: 0,
    cy: 0,
    r: 3.5,
    visibility: 'hidden',
  }, svg);

  const tooltip = document.createElement('div');
  tooltip.className = 'eg-tooltip';
  const tipDot = document.createElement('span');
  tipDot.className = 'eg-tooltip-dot';
  tipDot.style.display = 'none';
  const tipPly = document.createElement('span');
  tipPly.className = 'eg-tooltip-ply';
  const tipEval = document.createElement('span');
  tipEval.className = 'eg-tooltip-eval';
  tooltip.append(tipDot, tipPly, tipEval);
  root.appendChild(tooltip);

  container.textContent = '';
  container.appendChild(root);

  let width = 0;
  let height = 0;
  let wins = [];
  let destroyed = false;

  function xFor(i) {
    const n = evals.length;
    if (n <= 1) return width / 2;
    return (i / (n - 1)) * width;
  }

  function yFor(win) {
    const usable = Math.max(1, height - PAD_Y * 2);
    return PAD_Y + ((100 - win) / 100) * usable;
  }

  function nearestPly(clientX) {
    const n = evals.length;
    if (n === 0) return -1;
    if (n === 1) return 0;
    const rect = root.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const ratio = rect.width > 0 ? x / rect.width : 0;
    return Math.round(ratio * (n - 1));
  }

  function updateMarker() {
    if (width <= 0 || height <= 0 || evals.length === 0) {
      markerLine.setAttribute('visibility', 'hidden');
      markerDot.setAttribute('visibility', 'hidden');
      return;
    }
    if (typeof current !== 'number' || !Number.isFinite(current) || current < 0) {
      markerLine.setAttribute('visibility', 'hidden');
      markerDot.setAttribute('visibility', 'hidden');
      return;
    }
    const idx = Math.max(0, Math.min(evals.length - 1, Math.round(current)));
    const x = xFor(idx);
    markerLine.setAttribute('x1', String(x));
    markerLine.setAttribute('x2', String(x));
    markerLine.setAttribute('y1', '0');
    markerLine.setAttribute('y2', String(height));
    markerLine.setAttribute('visibility', 'visible');

    const w = wins[idx];
    if (w !== null && w !== undefined) {
      markerDot.setAttribute('cx', String(x));
      markerDot.setAttribute('cy', String(yFor(w)));
      markerDot.setAttribute('visibility', 'visible');
    } else {
      markerDot.setAttribute('visibility', 'hidden');
    }
  }

  function hideHover() {
    hoverLine.setAttribute('visibility', 'hidden');
    tooltip.classList.remove('eg-tooltip-visible');
  }

  function showHover(clientX) {
    if (width <= 0 || height <= 0 || evals.length === 0) {
      hideHover();
      return;
    }
    const ply = nearestPly(clientX);
    if (ply < 0) {
      hideHover();
      return;
    }
    const x = xFor(ply);
    hoverLine.setAttribute('x1', String(x));
    hoverLine.setAttribute('x2', String(x));
    hoverLine.setAttribute('y1', '0');
    hoverLine.setAttribute('y2', String(height));
    hoverLine.setAttribute('visibility', 'visible');

    tipPly.textContent = formatPly(ply);
    tipEval.textContent = formatEval(evals[ply]);

    const cls = classes[ply];
    const meta = cls ? NOTABLE_CLASSES[cls] : null;
    if (meta) {
      tipDot.style.display = '';
      tipDot.style.background = meta.color;
    } else {
      tipDot.style.display = 'none';
    }

    tooltip.classList.add('eg-tooltip-visible');
    const tipWidth = tooltip.offsetWidth || 64;
    const minX = tipWidth / 2 + 4;
    const maxX = Math.max(minX, width - tipWidth / 2 - 4);
    const clampedX = Math.max(minX, Math.min(maxX, x));
    tooltip.style.left = `${clampedX}px`;
  }

  function redraw() {
    const rect = root.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    wins = evals.map(evalToWhiteWin);

    if (width <= 0 || height <= 0) return;

    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    bgRect.setAttribute('width', String(width));
    bgRect.setAttribute('height', String(height));

    const midY = yFor(50);
    midline.setAttribute('x1', '0');
    midline.setAttribute('x2', String(width));
    midline.setAttribute('y1', String(midY));
    midline.setAttribute('y2', String(midY));

    areaGroup.textContent = '';
    dotsGroup.textContent = '';

    const n = evals.length;
    if (n > 0) {
      let run = [];

      const flushRun = () => {
        if (run.length === 0) return;
        if (run.length === 1) {
          const p = run[0];
          const half = n === 1 ? width / 2 : Math.max(1.5, width / (n * 2));
          const x0 = Math.max(0, p.x - half);
          const x1 = Math.min(width, p.x + half);
          const areaD = `M ${x0} ${height} L ${x0} ${p.y} L ${x1} ${p.y} L ${x1} ${height} Z`;
          el('path', { class: 'eg-area', d: areaD }, areaGroup);
          el('path', { class: 'eg-line', d: `M ${x0} ${p.y} L ${x1} ${p.y}` }, areaGroup);
        } else {
          const first = run[0];
          const last = run[run.length - 1];
          const lineParts = run.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
          const areaD = `M ${first.x.toFixed(2)} ${height} ${run.map((p) => `L ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ')} L ${last.x.toFixed(2)} ${height} Z`;
          el('path', { class: 'eg-area', d: areaD }, areaGroup);
          el('path', { class: 'eg-line', d: lineParts.join(' ') }, areaGroup);
        }
        run = [];
      };

      for (let i = 0; i < n; i++) {
        const w = wins[i];
        if (w === null) {
          flushRun();
          continue;
        }
        run.push({ i, x: xFor(i), y: yFor(w) });
      }
      flushRun();

      for (let i = 0; i < n; i++) {
        const w = wins[i];
        if (w === null) continue;
        const cls = classes[i];
        const meta = cls ? NOTABLE_CLASSES[cls] : null;
        if (!meta) continue;
        el('circle', {
          class: cls === 'inaccuracy' ? 'eg-dot eg-dot-inaccuracy' : 'eg-dot',
          cx: xFor(i).toFixed(2),
          cy: yFor(w).toFixed(2),
          r: meta.r,
          fill: meta.color,
        }, dotsGroup);
      }
    }

    updateMarker();
  }

  function onPointerMove(e) {
    if (e.pointerType === 'touch') return;
    showHover(e.clientX);
  }

  function onPointerLeave() {
    hideHover();
  }

  function onClick(e) {
    if (!onSelect || evals.length === 0) return;
    const ply = nearestPly(e.clientX);
    if (ply >= 0) onSelect(ply);
  }

  function onTouchEnd(e) {
    if (!onSelect || evals.length === 0) return;
    const touch = e.changedTouches && e.changedTouches[0];
    if (!touch) return;
    const ply = nearestPly(touch.clientX);
    if (ply >= 0) {
      e.preventDefault();
      onSelect(ply);
    }
  }

  root.addEventListener('pointermove', onPointerMove);
  root.addEventListener('pointerleave', onPointerLeave);
  root.addEventListener('click', onClick);
  root.addEventListener('touchend', onTouchEnd, { passive: false });

  let resizeObserver = null;
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => {
      if (!destroyed) redraw();
    });
    resizeObserver.observe(root);
  }

  redraw();

  return {
    update(patch = {}) {
      if (destroyed) return;
      let needsRedraw = false;
      if ('evals' in patch) {
        evals = Array.isArray(patch.evals) ? patch.evals : [];
        needsRedraw = true;
      }
      if ('classes' in patch) {
        classes = Array.isArray(patch.classes) ? patch.classes : [];
        needsRedraw = true;
      }
      if ('current' in patch) {
        current = patch.current;
      }
      if (needsRedraw) {
        redraw();
      } else {
        updateMarker();
      }
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerleave', onPointerLeave);
      root.removeEventListener('click', onClick);
      root.removeEventListener('touchend', onTouchEnd);
      if (root.parentNode === container) {
        container.removeChild(root);
      }
    },
  };
}
