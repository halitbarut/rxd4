// chess.com ve lichess'in herkese açık API'lerinden bir kullanıcının son oyunlarını PGN olarak çeker.
// İstekler doğrudan kullanıcının tarayıcısından ilgili siteye gider; başka bir sunucu yoktur.

/**
 * @param {'chesscom'|'lichess'} site
 * @param {string} username
 * @param {number} max  en fazla kaç oyun
 * @param {(msg: string) => void} [onStatus]
 * @returns {Promise<string[]>} en yeniden eskiye PGN listesi
 */
export async function fetchUserGames(site, username, max = 20, onStatus = () => {}) {
  const user = username.trim();
  if (!/^[A-Za-z0-9_-]{2,30}$/.test(user)) throw new Error('Geçersiz kullanıcı adı.');
  return site === 'lichess' ? fetchLichess(user, max, onStatus) : fetchChessCom(user, max, onStatus);
}

async function getJson(url) {
  const r = await fetch(url, { headers: { Accept: 'application/json' } });
  if (r.status === 404) throw new Error('Kullanıcı bulunamadı.');
  if (r.status === 429) throw new Error('Site çok fazla istek aldı, biraz sonra tekrar dene.');
  if (!r.ok) throw new Error(`Sunucu hatası (${r.status}).`);
  return r.json();
}

async function fetchChessCom(user, max, onStatus) {
  onStatus('chess.com arşivleri alınıyor…');
  const { archives = [] } = await getJson(`https://api.chess.com/pub/player/${encodeURIComponent(user.toLowerCase())}/games/archives`);
  if (!archives.length) throw new Error('Bu kullanıcının oyunu yok.');
  const out = [];
  for (const url of archives.slice().reverse()) { // en yeni ay önce
    if (out.length >= max) break;
    const month = url.split('/').slice(-2).join('/');
    onStatus(`chess.com: ${month} ayı alınıyor… (${out.length}/${max})`);
    const { games = [] } = await getJson(url);
    const pgns = games
      .filter(g => g.rules === 'chess' && g.pgn)
      .sort((a, b) => (b.end_time || 0) - (a.end_time || 0))
      .map(g => g.pgn);
    out.push(...pgns.slice(0, max - out.length));
  }
  return out;
}

async function fetchLichess(user, max, onStatus) {
  onStatus('lichess oyunları alınıyor…');
  const url = `https://lichess.org/api/games/user/${encodeURIComponent(user)}?max=${max}&clocks=true&opening=true&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence`;
  const r = await fetch(url, { headers: { Accept: 'application/x-chess-pgn' } });
  if (r.status === 404) throw new Error('Kullanıcı bulunamadı.');
  if (r.status === 429) throw new Error('lichess çok fazla istek aldı, bir dakika sonra tekrar dene.');
  if (!r.ok) throw new Error(`Sunucu hatası (${r.status}).`);
  const text = await r.text();
  return text.replace(/\r\n?/g, '\n').trim().split(/\n\s*\n(?=\[Event\s)/).map(s => s.trim()).filter(Boolean);
}

/** Bir oyunu kaynağına göre tekil tanımlayan anahtar (yinelenenleri atlamak için). */
export function sourceKey(headers) {
  const link = headers.Link || (/^https?:\/\//.test(headers.Site || '') ? headers.Site : '');
  if (link) return link.replace(/^http:/, 'https:');
  return [headers.White, headers.Black, headers.Date, headers.UTCTime || headers.EndTime || '', headers.Result].join('|');
}
