// Browser Web Worker wrapper for Stockfish UCI engine.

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

  // UCI scores are side-to-move POV; convert to WHITE POV.
  if (sideToMove === 'b') {
    scoreVal = scoreVal === 0 ? 0 : -scoreVal;
  }

  const evalObj = scoreType === 'mate' ? { mate: scoreVal } : { cp: scoreVal };
  const pv = pvMatch[1].trim().split(/\s+/).filter(Boolean);

  return { multipv, depth, eval: evalObj, pv };
}

function sortLines(linesMap) {
  return [...linesMap.values()].sort((a, b) => a.multipv - b.multipv);
}

export class Engine {
  /**
   * @param {string} path  motor worker dosyası
   * @param {{threads?: number, hash?: number}} opts  çok çekirdekli motorlarda iş parçacığı sayısı, MB cinsinden hash
   */
  constructor(path = 'js/vendor/stockfish-19-lite-single.js', { threads = 1, hash = 32 } = {}) {
    this.path = path;
    this.threads = Math.max(1, threads | 0);
    this.hash = Math.max(16, hash | 0);
    this._worker = null;
    this._initPromise = null;
    this._terminated = false;

    this._readyWaiters = [];
    this._activeSearch = null;
    this._queue = Promise.resolve();

    this._infiniteGen = 0;
    this._throttleTimer = null;
    this._pendingUpdate = null;
  }

  init() {
    if (this._terminated) {
      return Promise.reject(new Error('Engine is terminated'));
    }
    if (this._initPromise) return this._initPromise;

    this._initPromise = new Promise((resolve, reject) => {
      const worker = new Worker(this.path);
      this._worker = worker;

      let phase = 'uci';

      const onError = (err) => {
        if (phase !== 'ready') {
          this._initPromise = null;
          reject(err instanceof Error ? err : new Error(err?.message || 'Engine worker error'));
        }
        if (this._activeSearch) {
          const search = this._activeSearch;
          this._activeSearch = null;
          search.reject(new Error('Engine worker error'));
        }
      };

      worker.onerror = onError;
      worker.onmessage = (e) => {
        const raw = typeof e === 'string' ? e : e?.data;
        if (typeof raw !== 'string') return;
        const lines = raw.split(/\r?\n/);
        for (const line of lines) {
          if (!line) continue;

          if (phase === 'uci' && line === 'uciok') {
            phase = 'readywait';
            if (this.threads > 1) worker.postMessage(`setoption name Threads value ${this.threads}`);
            worker.postMessage(`setoption name Hash value ${this.hash}`);
            worker.postMessage('isready');
            continue;
          }

          if (phase === 'readywait' && line === 'readyok') {
            phase = 'ready';
            resolve();
            continue;
          }

          this._handleLine(line);
        }
      };

      worker.postMessage('uci');
    });

    return this._initPromise;
  }

  _handleLine(line) {
    if (line === 'readyok') {
      const waiters = this._readyWaiters.splice(0);
      for (const w of waiters) w();
      return;
    }

    const search = this._activeSearch;
    if (!search) {
      // Ignore stale info or bestmove lines when no search is active.
      return;
    }

    if (line.startsWith('info ')) {
      if (search.stopping) return;
      const parsed = parseInfoLine(line, search.sideToMove);
      if (!parsed) return;
      search.lines.set(parsed.multipv, parsed);
      if (search.onUpdate) {
        this._scheduleUpdate(search);
      }
      return;
    }

    if (line.startsWith('bestmove')) {
      this._clearThrottle();
      this._activeSearch = null;
      const parts = line.split(/\s+/);
      const bm = parts[1];
      const bestmove = !bm || bm === '(none)' ? null : bm;
      const lines = bestmove === null ? [] : sortLines(search.lines);
      const result = { bestmove, lines };

      search.resolve(result);
      for (const w of search.stopWaiters) w();
    }
  }

  _scheduleUpdate(search) {
    this._pendingUpdate = search;
    if (this._throttleTimer !== null) return;
    this._throttleTimer = setTimeout(() => {
      this._throttleTimer = null;
      const target = this._pendingUpdate;
      this._pendingUpdate = null;
      if (!target || target !== this._activeSearch || target.stopping || this._terminated) return;
      target.onUpdate(sortLines(target.lines));
    }, 150);
  }

  _clearThrottle() {
    if (this._throttleTimer !== null) {
      clearTimeout(this._throttleTimer);
      this._throttleTimer = null;
    }
    this._pendingUpdate = null;
  }

  _stopActive() {
    this._clearThrottle();
    const search = this._activeSearch;
    if (!search) return Promise.resolve();
    return new Promise((resolve) => {
      // Motor 'bestmove' göndermezse (çok çekirdekli derlemede nadiren olur) sonsuza dek beklemeyelim.
      const guard = setTimeout(() => {
        if (this._activeSearch === search) this._hardRestart();
        resolve();
      }, 4000);
      search.stopWaiters.push(() => { clearTimeout(guard); resolve(); });
      if (!search.stopping) {
        search.stopping = true;
        this._worker?.postMessage('stop');
      }
    });
  }

  /** 'isready' → 'readyok' el sıkışması: motor önceki komutları işlemeden yeni arama başlatılmaz. */
  _waitReady(timeoutMs = 5000) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => {
        const i = this._readyWaiters.indexOf(done);
        if (i >= 0) this._readyWaiters.splice(i, 1);
        reject(Object.assign(new Error('Motor yanıt vermiyor'), { timeout: true }));
      }, timeoutMs);
      const done = () => { clearTimeout(t); resolve(); };
      this._readyWaiters.push(done);
      this._worker.postMessage('isready');
    });
  }

  /** Takılan worker'ı öldürüp bir sonraki init()'te yenisini açar (motor nesnesi kullanılmaya devam eder). */
  _hardRestart() {
    this._clearThrottle();
    const search = this._activeSearch;
    this._activeSearch = null;
    if (search) for (const w of search.stopWaiters) w();
    this._readyWaiters.splice(0);
    if (this._worker) { this._worker.terminate(); this._worker = null; }
    this._initPromise = null;
  }

  /**
   * Serialised depth search. Resolves to { bestmove: string|null, lines: [...] } with white-POV evals.
   */
  analyze(fen, { depth = 14, multipv = 1 } = {}) {
    const run = async () => {
      if (this._terminated) throw new Error('Engine is terminated');
      await this.init();
      if (this._terminated) throw new Error('Engine is terminated');

      // Stop any active infinite search before starting this analysis.
      await this._stopActive();
      if (this._terminated) throw new Error('Engine is terminated');

      const sideToMove = fen.split(/\s+/)[1] || 'w';
      const softMs = 15000 + depth * 1000; // bu süre sonunda 'stop' gönder, eldeki en iyi sonucu al
      const attempt = async () => {
        await this.init();
        this._worker.postMessage(`setoption name MultiPV value ${multipv}`);
        this._worker.postMessage(`position fen ${fen}`);
        await this._waitReady();
        return new Promise((resolve, reject) => {
          let soft = null, hard = null;
          const finish = fn => v => { clearTimeout(soft); clearTimeout(hard); fn(v); };
          const search = {
            sideToMove,
            lines: new Map(),
            onUpdate: null,
            stopping: false,
            stopWaiters: [],
            resolve: finish(resolve),
            reject: finish(reject),
          };
          this._activeSearch = search;
          soft = setTimeout(() => { if (this._activeSearch === search) this._worker?.postMessage('stop'); }, softMs);
          hard = setTimeout(() => {
            if (this._activeSearch !== search) return;
            this._hardRestart();
            reject(Object.assign(new Error('Motor zaman aşımı'), { timeout: true }));
          }, softMs + 5000);
          this._worker.postMessage(`go depth ${depth}`);
        });
      };
      try {
        return await attempt();
      } catch (err) {
        if (!err?.timeout || this._terminated) throw err;
        this._hardRestart(); // motor takıldı: yeniden başlat ve bir kez daha dene
        return attempt();
      }
    };

    const next = this._queue.then(run, run);
    this._queue = next.catch(() => {});
    return next;
  }

  /**
   * Run 'go infinite' for live analysis and call onUpdate(lines) throttled (~150ms).
   * Calling startInfinite again stops the previous search and waits for its bestmove first.
   */
  async startInfinite(fen, { multipv = 3 } = {}, onUpdate) {
    const gen = ++this._infiniteGen;
    if (this._terminated) return;
    await this.init();
    if (this._terminated || gen !== this._infiniteGen) return;

    await this._stopActive();
    if (this._terminated || gen !== this._infiniteGen) return;
    await this.init(); // _stopActive takılan worker'ı yeniden başlatmış olabilir
    this._worker.postMessage(`setoption name MultiPV value ${multipv}`);
    this._worker.postMessage(`position fen ${fen}`);
    try { await this._waitReady(); } catch { this._hardRestart(); return; }
    if (this._terminated || gen !== this._infiniteGen || this._activeSearch) return;

    const sideToMove = fen.split(/\s+/)[1] || 'w';
    new Promise((resolve, reject) => {
      this._activeSearch = {
        sideToMove,
        lines: new Map(),
        onUpdate: typeof onUpdate === 'function' ? onUpdate : null,
        stopping: false,
        stopWaiters: [],
        resolve,
        reject,
      };
      this._worker.postMessage('go infinite');
    }).catch(() => {});
  }

  /**
   * Stop any active search and wait until the engine acknowledges with 'bestmove'.
   */
  stop() {
    this._infiniteGen++;
    if (this._terminated) return Promise.resolve();
    return this._stopActive();
  }

  /**
   * Terminate the worker immediately and release resources.
   */
  terminate() {
    this._terminated = true;
    this._infiniteGen++;
    this._clearThrottle();
    if (this._activeSearch) {
      const search = this._activeSearch;
      this._activeSearch = null;
      for (const w of search.stopWaiters) w();
      search.reject(new Error('Engine terminated'));
    }
    this._readyWaiters.splice(0);
    if (this._worker) {
      this._worker.terminate();
      this._worker = null;
    }
  }
}

/**
 * Aynı anda birden çok konumu analiz etmek için tek çekirdekli motorlardan oluşan havuz.
 * analyze() arayüzü Engine ile aynıdır; çağrılar boştaki motora dağıtılır.
 */
export class EnginePool {
  constructor(path, size = 2, opts = {}) {
    this.engines = Array.from({ length: Math.max(1, size | 0) }, () => new Engine(path, { ...opts, threads: 1 }));
    this._idle = [...this.engines];
    this._waiting = [];
  }

  async init() {
    await Promise.all(this.engines.map(e => e.init()));
  }

  _acquire() {
    if (this._idle.length) return Promise.resolve(this._idle.pop());
    return new Promise(resolve => this._waiting.push(resolve));
  }

  _release(engine) {
    const next = this._waiting.shift();
    if (next) next(engine); else this._idle.push(engine);
  }

  async analyze(fen, opts) {
    const engine = await this._acquire();
    try { return await engine.analyze(fen, opts); }
    finally { this._release(engine); }
  }

  stop() { return Promise.all(this.engines.map(e => e.stop())); }

  terminate() {
    for (const e of this.engines) e.terminate();
    this._waiting.splice(0);
  }
}
