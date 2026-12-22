<div align="center">

# ♞ Rxd4!!

**Free chess game analysis in your browser · Tarayıcıda ücretsiz satranç oyun analizi**

Stockfish 19 · brilliant `!!` & great `!` moves · notes · statistics · English & Türkçe

### [▶ Try it now / Hemen dene — halitbarut.com.tr/rxd4](https://halitbarut.com.tr/rxd4/)

<a href="https://halitbarut.com.tr/rxd4/assets/intro.mp4"><img src="docs/intro-play.jpg" alt="Play the 22-second Rxd4!! video / 22 saniyelik tanıtım videosunu oynat" width="900"></a>

**[▶ Watch the 22-second video / 22 saniyelik videoyu izle](https://halitbarut.com.tr/rxd4/assets/intro.mp4)**

<img src="docs/demo.gif" alt="Stepping through Morphy's Opera Game in Rxd4!!: brilliant-move badges, evaluation bar and move list" width="900">

**[English](#english) · [Türkçe](#türkçe)**

</div>

---

## English

> **Why "Rxd4!!"?** It is the move from *Kasparov's Immortal* — Kasparov vs Topalov, Wijk aan Zee 1999 — where
> 24.Rxd4!! sacrifices a rook to launch one of the most famous combinations ever played. Finding moves like that is
> exactly what this app is for.

Free, in-browser chess game analysis powered by Stockfish 19. Paste a PGN or import your games with your
chess.com / lichess username; every move is evaluated and classified — brilliant `!!` and great `!` moves included.
The interface is available in **English and Turkish** (switch with the `TR` / `EN` button or in ⚙ Settings).

No installation: it runs on Windows, macOS, Linux, Android and iOS. Everything happens in your browser — the engine runs
locally, and your games and notes stay in the browser's own storage (IndexedDB). Nothing is sent to a server.

### Screenshots

| Game review | Mistake with the better move |
|---|---|
| ![Analysis screen showing 13.Rxd7 classified as brilliant, with accuracy for both players and the classification table](docs/screenshots/analysis-en.png) | ![A mistake (9...b5) with an arrow showing the better move and the annotated move list](docs/screenshots/moves-en.png) |
| **My Games** | **Statistics** |
| ![Game library with results, openings and accuracy for both sides](docs/screenshots/library-en.png) | ![Statistics: W/D/L summary, accuracy trend and move classification breakdown](docs/screenshots/stats-en.png) |

<details><summary>Adding games: PGN or chess.com / lichess username</summary>

![Add game dialog: fetch games from chess.com or lichess by username, or paste a PGN](docs/screenshots/import-en.png)
</details>

### Features

- **Adding games** — paste a PGN, choose or drag a `.pgn` file (multi-game files, clock comments and `[FEN]` starts are
  supported), or **fetch your last 10–50 games from chess.com / lichess with one click**. Duplicates are skipped.
- **My Games** — search, filters (result, colour, analysis status, favourites), batch analysis.
- **Analysis screen**
  - Move classes: Brilliant `!!`, Great `!`, Best, Excellent, Good, Book, Inaccuracy `?!`, Mistake `?`, Miss, Blunder `??`, Forced
  - Accuracy (%) and average centipawn loss for both players
  - Evaluation bar, clickable advantage graph, "play this instead" arrow on bad moves
  - Live engine (top 3 lines), drag pieces to explore alternative lines
  - 267-line opening book, recognised by position (transpositions included)
- **Notes** — add a note to any move; saved automatically, browsable in the Notes tab.
- **Statistics** — W/D/L, accuracy trend, classification breakdown, White vs Black, opening performance, game phases,
  best/worst games, Elo chart.
- **Engine choice** (⚙ Settings)

  | Engine | Download | When |
  |---|---|---|
  | Lite (Stockfish 19 lite NNUE) | 1.7 MB | Default; fast, fine on phones |
  | Full NNUE (Stockfish 19) | 99 MB, once | Most accurate evaluation; sees deep combinations better |

  A game's positions are independent, so the app runs several engines at once (**parallel engines**, default: half the
  logical cores, at most 8). Measured on an i5-13500H, 88 positions at depth 14: 1 engine 34 s → 4 engines 11 s →
  8 engines 6.5 s. Live analysis uses the multi-threaded engine when the page is cross-origin isolated.

Shortcuts: `←` `→` moves · `↑` `↓` first/last · `F` flip board · `A` arrow · `N` note · `Esc` leave a variation · mouse wheel over the board.

### How are `!!` and `!` decided?

Every position is analysed by the engine (MultiPV 2) and the evaluation is converted to a winning percentage.

- **Brilliant (`!!`)**: the move is a piece sacrifice (the moved piece or another piece is left undefended or attacked by
  a cheaper piece — not an even trade or a recapture; leaving an attacked piece where it is counts too), it loses at most
  3 % compared with the best move, the winning chance afterwards is at least 55 %, and the position was not already
  overwhelming (below 97 %). Follow-up moves of the same combination do not get `!!` again — only the first sacrifice does.
- **Great (`!`)**: the best move, where the second-best move is at least 20 points worse and does not itself keep a good
  result (an "only move"); never given to recaptures, replies to check, or positions with fewer than 4 legal moves.

Thresholds are at the top of [`js/classify.js`](js/classify.js); the calibration test with historical games is
[`tests/calibration.test.mjs`](tests/calibration.test.mjs).
Known limit: very deep combinations (e.g. Kasparov–Topalov 1999, 24.Rxd4!!) are not seen by the lite engine at the default
depth. The full NNUE engine evaluates that move correctly (as best); awarding it `!!` needs a deeper search.

### Running locally

The page has to be served by a web server (double-clicking `index.html` does not work because of the WASM engine).
Python 3 is enough:

| System | How |
|---|---|
| Windows | double-click `baslat.bat` |
| macOS | double-click `baslat.command` (the first time: right-click → Open) |
| Linux | `./baslat.sh` |

Your browser opens <http://127.0.0.1:8765>. `server.py` uses only Python's standard library, disables caching and sends
the isolation headers needed by the multi-threaded engine. On GitHub Pages those headers come from `coi-serviceworker.js`;
the page reloads itself once on the first visit.

### Development

```bash
npm install                              # only for the tests (chess.js, stockfish, …)
npm test                                 # i18n + opening book + analysis + end-to-end tests
npm run test:calibration                 # !! / ! calibration (≈1 min)
ENGINE=single npm run test:calibration   # the same with the full NNUE engine
```

No build step: plain ES modules. All UI text lives in [`js/i18n.js`](js/i18n.js); the module contract is in
[`CONTRACT.md`](CONTRACT.md).

### License

[GPL-3.0-or-later](LICENSE). Stockfish and chessground are GPL-licensed, so this project is distributed under the GPL too.
Third-party components and their licenses: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

This project is not affiliated with chess.com or lichess.org; it only fetches games from their public APIs at the user's request.

---

## Türkçe

> **Neden "Rxd4!!"?** *Kasparov'un ölümsüz oyunu* olarak anılan Kasparov – Topalov (Wijk aan Zee 1999) maçındaki
> 24.Rxd4!! hamlesi: Kasparov bir kale feda ederek tarihin en ünlü kombinasyonlarından birini başlatır. Bu uygulama da
> tam olarak böyle hamleleri bulmak için var.

Tarayıcıda çalışan, Stockfish 19 destekli ücretsiz satranç oyun analizi. PGN'ini yapıştır ya da chess.com / lichess
kullanıcı adınla oyunlarını çek; her hamlen değerlendirilsin, `!!` ve `!` dahil sınıflandırılsın.
Arayüz **Türkçe ve İngilizce** kullanılabilir (`TR` / `EN` düğmesiyle ya da ⚙ Ayarlar'dan değiştir).

Kurulum yok: Windows, macOS, Linux, Android ve iOS'ta çalışır. Her şey senin tarayıcında olur: motor yerelde çalışır,
oyunların ve notların tarayıcının kendi deposunda (IndexedDB) kalır, hiçbir sunucuya gönderilmez.

### Ekran görüntüleri

| Oyun incelemesi | Oyunlarım | İstatistikler |
|---|---|---|
| ![Analiz ekranı: 13.Rxd7 muhteşem hamle olarak işaretli, iki oyuncunun isabeti ve sınıflandırma tablosu](docs/screenshots/analysis-tr.png) | ![Oyun kütüphanesi: sonuçlar, açılışlar ve iki tarafın isabeti](docs/screenshots/library-tr.png) | ![İstatistikler: G/B/M özeti, isabet trendi ve hamle sınıflandırma dağılımı](docs/screenshots/stats-tr.png) |

### Özellikler

- **Oyun ekleme** — PGN yapıştır, `.pgn` dosyası seç/sürükle (çok oyunlu dosyalar, saat yorumları, `[FEN]` başlangıçları
  desteklenir) ya da **chess.com / lichess kullanıcı adınla son 10–50 oyununu tek tıkla çek**. Aynı oyun ikinci kez eklenmez.
- **Oyunlarım** — arama, filtreler (sonuç, renk, analiz durumu, favori), toplu analiz.
- **Analiz ekranı**
  - Hamle sınıfları: Muhteşem `!!`, Harika `!`, En İyi, Mükemmel, İyi, Kitap, Yanlışlık `?!`, Hata `?`, Kaçırılan, Büyük Hata `??`, Zorunlu
  - İki taraf için isabet (%) ve ortalama santipiyon kaybı
  - Değerlendirme çubuğu, tıklanabilir avantaj grafiği, kötü hamlede "bunun yerine" oku
  - Canlı motor (en iyi 3 devam), taş sürükleyerek alternatif varyant deneme
  - 267 açılışlık kitap, transpozisyonlarla birlikte konuma göre tanıma
- **Notlar** — her hamleye not; otomatik kaydedilir, Notlar sekmesinden gezilir.
- **İstatistikler** — G/B/M, isabet trendi, sınıflandırma dağılımı, Beyaz/Siyah, açılış performansı, oyun evreleri,
  en iyi/kötü oyunlar, Elo grafiği.
- **Motor seçimi** (⚙ Ayarlar)

  | Motor | İndirme | Ne zaman |
  |---|---|---|
  | Hafif (Stockfish 19 lite NNUE) | 1.7 MB | Varsayılan; hızlı, telefonlarda da rahat |
  | Tam NNUE (Stockfish 19) | 99 MB, bir kez | En isabetli değerlendirme; derin kombinasyonları daha iyi görür |

  Bir oyunun konumları birbirinden bağımsız olduğu için uygulama aynı anda birden çok motor çalıştırır (**paralel motor
  sayısı**, varsayılan: mantıksal çekirdek sayısının yarısı, en fazla 8). Ölçüm (i5-13500H, 88 konum, derinlik 14):
  1 motor 34 sn → 4 motor 11 sn → 8 motor 6.5 sn. Canlı analiz, sayfa izole ise çok iş parçacıklı motorla çalışır.

Kısayollar: `←` `→` hamleler · `↑` `↓` baş/son · `F` tahtayı çevir · `A` ok · `N` not · `Esc` varyanttan çık · tahta üzerinde fare tekerleği.

### `!!` ve `!` nasıl belirleniyor?

Her konum motorla (MultiPV 2) analiz edilir, değerlendirme kazanma yüzdesine çevrilir.

- **Muhteşem (`!!`)**: hamle bir taş fedası (oynanan taş ya da başka bir taş korumasız/daha değersiz bir taşın saldırısında
  bırakılıyor; eşit takas veya geri alma değil; saldırı altındaki taşı yerinde bırakmak da sayılır), en iyi hamleden en
  fazla %3 kayıp, sonrasında kazanma şansı en az %55 ve konum zaten ezici değil (%97'den az). Aynı kombinasyonun devam
  hamleleri tekrar `!!` almaz; yalnızca ilk feda alır.
- **Harika (`!`)**: en iyi hamle, ikinci en iyi hamle en az 20 puan daha kötü ve kendisi de iyi sonuç vermiyor (yani
  "tek iyi hamle"); geri almalara, şaha cevaplara ve 4'ten az yasal hamlesi olan konumlara verilmez.

Eşikler [`js/classify.js`](js/classify.js) başında; tarihî oyunlarla kalibrasyon testi
[`tests/calibration.test.mjs`](tests/calibration.test.mjs).
Bilinen sınır: çok derin kombinasyonlar (ör. Kasparov–Topalov 1999, 24.Rxd4!!) hafif motorla varsayılan derinlikte görülmez.
Tam NNUE motoru bu hamleyi doğru (en iyi) bulur; `!!` vermesi için daha derin analiz gerekir.

### Yerelde çalıştırma

Sayfa bir web sunucusundan açılmalı (`index.html`'e çift tıklamak WASM motoru yüzünden çalışmaz). Python 3 yeterli:

| Sistem | Nasıl |
|---|---|
| Windows | `baslat.bat` dosyasına çift tıkla |
| macOS | `baslat.command` dosyasına çift tıkla (ilk seferde sağ tık → Aç) |
| Linux | `./baslat.sh` |

Tarayıcı kendiliğinden <http://127.0.0.1:8765> adresini açar. `server.py` yalnızca Python'un standart kütüphanesini
kullanır, önbelleği kapatır ve çok iş parçacıklı motor için gereken izolasyon başlıklarını gönderir. GitHub Pages'te bu
başlıkları `coi-serviceworker.js` sağlar; ilk açılışta sayfa bir kez kendini yeniler.

### Geliştirme

```bash
npm install                              # yalnızca testler için (chess.js, stockfish, …)
npm test                                 # çeviri + açılış kitabı + analiz + uçtan uca testler
npm run test:calibration                 # !! / ! kalibrasyonu (≈1 dk)
ENGINE=single npm run test:calibration   # aynısı, tam NNUE motoruyla
```

Derleme adımı yok: düz ES modülleri. Tüm arayüz metinleri [`js/i18n.js`](js/i18n.js) içinde; modül sözleşmesi
[`CONTRACT.md`](CONTRACT.md) içinde.

### Lisans

[GPL-3.0-or-later](LICENSE). Stockfish ve chessground GPL lisanslı olduğundan proje de GPL ile dağıtılır.
Kullanılan bileşenler ve lisansları: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Bu proje chess.com veya lichess.org ile bağlantılı değildir; yalnızca herkese açık API'lerinden, kullanıcının kendi isteğiyle oyun çeker.
