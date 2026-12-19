# ♞ Satranç Analiz

Tarayıcıda çalışan, Stockfish 19 destekli satranç oyun analizi. PGN'ini yapıştır ya da chess.com / lichess
kullanıcı adınla oyunlarını çek; her hamlen değerlendirilsin, `!!` ve `!` dahil sınıflandırılsın.

**▶ Hemen dene: <https://halitbarut.github.io/satranc-analiz/>** — kurulum yok, Windows, macOS, Linux, Android ve iOS'ta çalışır.

Her şey senin tarayıcında olur: motor yerelde çalışır, oyunların ve notların tarayıcının kendi deposunda (IndexedDB) kalır, hiçbir sunucuya gönderilmez.

## Özellikler

- **Oyun ekleme** — PGN yapıştır, `.pgn` dosyası seç/sürükle (çok oyunlu dosyalar, saat yorumları, `[FEN]` başlangıçları desteklenir) ya da **chess.com / lichess kullanıcı adınla son 10–50 oyununu tek tıkla çek**. Aynı oyun ikinci kez eklenmez.
- **Oyunlarım** — arama, filtreler (sonuç, renk, analiz durumu, favori), toplu analiz.
- **Analiz ekranı**
  - Hamle sınıfları: Muhteşem `!!`, Harika `!`, En İyi, Mükemmel, İyi, Kitap, Yanlışlık `?!`, Hata `?`, Kaçırılan, Büyük Hata `??`, Zorunlu
  - İki taraf için isabet (%) ve ortalama santipiyon kaybı
  - Değerlendirme çubuğu, tıklanabilir avantaj grafiği, kötü hamlede "bunun yerine" oku
  - Canlı motor (en iyi 3 devam), taş sürükleyerek alternatif varyant deneme
  - 267 açılışlık kitap, transpozisyonlarla birlikte konuma göre tanıma
- **Notlar** — her hamleye not; otomatik kaydedilir, Notlar sekmesinden gezilir.
- **İstatistikler** — G/B/M, isabet trendi, sınıflandırma dağılımı, Beyaz/Siyah, açılış performansı, oyun evreleri, en iyi/kötü oyunlar, Elo grafiği.
- **Motor seçimi** (⚙ Ayarlar)

  | Motor | İndirme | Ne zaman |
  |---|---|---|
  | Hafif (Stockfish 19 lite NNUE) | 1.7 MB | Varsayılan; hızlı, telefonlarda da rahat |
  | Tam NNUE (Stockfish 19) | 99 MB, bir kez | En isabetli değerlendirme; derin kombinasyonları daha iyi görür |

  Bir oyunun konumları birbirinden bağımsız olduğu için uygulama aynı anda birden çok motor çalıştırır
  (**paralel motor sayısı**, varsayılan: çekirdek sayısının yarısı, en fazla 8). Ölçüm (i5-13500H, 88 konum, derinlik 14):
  1 motor 34 sn → 4 motor 11 sn → 8 motor 6.5 sn. Canlı analiz, sayfa izole ise çok iş parçacıklı motorla çalışır.

Kısayollar: `←` `→` hamleler · `↑` `↓` baş/son · `F` tahtayı çevir · `A` ok · `N` not · `Esc` varyanttan çık · tahta üzerinde fare tekerleği.

## `!!` ve `!` nasıl belirleniyor?

Her konum motorla (MultiPV 2) analiz edilir, değerlendirme kazanma yüzdesine çevrilir.

- **Muhteşem (`!!`)**: hamle bir taş fedası (oynanan taş ya da başka bir taş korumasız/daha değersiz bir taşın saldırısında bırakılıyor; eşit takas veya geri alma değil), en iyi hamleden en fazla %3 kayıp, sonrasında kazanma şansı en az %55 ve konum zaten ezici değil (%94'ten az).
- **Harika (`!`)**: en iyi hamle, ikinci en iyi hamle en az 20 puan daha kötü ve kendisi de iyi sonuç vermiyor (yani "tek iyi hamle"); geri alma, şaha cevap ya da 3'ten az seçenekli konumlarda verilmez.

Eşikler [`js/classify.js`](js/classify.js) başında; tarihî oyunlarla kalibrasyon testi [`tests/calibration.test.mjs`](tests/calibration.test.mjs).
Aynı kombinasyonun devam hamleleri tekrar `!!` almaz; yalnızca ilk feda alır.
Bilinen sınır: çok derin kombinasyonlar (ör. Kasparov–Topalov 1999, 24.Rxd4!!) hafif motorla varsayılan derinlikte görülmez. Tam NNUE motoru bu hamleyi doğru (en iyi) bulur; `!!` vermesi için daha derin analiz gerekir.

## Yerelde çalıştırma

Sayfa bir web sunucusundan açılmalı (`index.html`'e çift tıklamak WASM motoru yüzünden çalışmaz). Python 3 yeterli:

| Sistem | Nasıl |
|---|---|
| Windows | `baslat.bat` dosyasına çift tıkla |
| macOS | `baslat.command` dosyasına çift tıkla (ilk seferde sağ tık → Aç) |
| Linux | `./baslat.sh` |

Tarayıcı kendiliğinden <http://127.0.0.1:8765> adresini açar. `server.py` yalnızca Python'un standart kütüphanesini kullanır, önbelleği kapatır ve çok iş parçacıklı motor için gereken izolasyon başlıklarını gönderir. GitHub Pages'te bu başlıkları `coi-serviceworker.js` sağlar; ilk açılışta sayfa bir kez kendini yeniler.

## Geliştirme

```bash
npm install                    # yalnızca testler için (chess.js, stockfish, …)
npm test                       # açılış kitabı + analiz + uçtan uca testler
npm run test:calibration       # !! / ! kalibrasyonu (≈1 dk)
ENGINE=single npm run test:calibration   # aynısı, tam NNUE motoruyla
```

Derleme adımı yok: düz ES modülleri. Modül sözleşmesi [`CONTRACT.md`](CONTRACT.md) içinde.

## Lisans

[GPL-3.0-or-later](LICENSE). Stockfish ve chessground GPL lisanslı olduğundan proje de GPL ile dağıtılır.
Kullanılan bileşenler ve lisansları: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Bu proje chess.com veya lichess.org ile bağlantılı değildir; yalnızca herkese açık API'lerinden, kullanıcının kendi isteğiyle oyun çeker.
