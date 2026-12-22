// Dil desteği / Internationalisation. Tüm arayüz metinleri burada.
// t('key', { var }) → seçili dildeki metin; {var} yer tutucuları doldurulur.

const DICT = {
  tr: {
    'app.name': 'Rxd4!!', 'app.tagline': 'Satranç oyun analizi', 'app.title': 'Rxd4!! — Satranç oyun analizi',
    'nav.games': 'Oyunlarım', 'nav.analysis': 'Analiz', 'nav.stats': 'İstatistikler',
    'btn.addGame': '＋ Oyun Ekle', 'btn.settings': 'Ayarlar', 'btn.cancel': 'Vazgeç', 'btn.close': 'Kapat', 'btn.save': 'Kaydet',
    'lang.toggle': 'EN', 'lang.toggleTitle': 'Switch to English',

    'imp.title': 'Oyun Ekle', 'imp.fetchTitle': '🌐 Hesabından çek', 'imp.username': 'kullanıcı adı', 'imp.lastN': 'Son {n}',
    'imp.fetch': 'Getir', 'imp.or': 'veya PGN yapıştır',
    'imp.desc': 'Oyununun PGN notasyonunu yapıştır veya bir <code>.pgn</code> dosyası seç. Birden fazla oyun içeren dosyalar da desteklenir.',
    'imp.drop': 'Dosyayı buraya sürükleyip bırakabilirsin', 'imp.chooseFile': '📂 Dosya seç', 'imp.me': 'Ben',
    'imp.auto': 'Otomatik (kullanıcı adına göre)', 'imp.analyzeNow': 'Hemen analiz et', 'imp.submit': 'Yükle',
    'color.white': 'Beyaz', 'color.black': 'Siyah',

    'set.title': 'Ayarlar', 'set.language': 'Dil', 'set.username': 'Kullanıcı adın',
    'set.usernameHint': '(oyunlarda hangi tarafta olduğunu bulmak için; virgülle birden fazla)', 'set.usernamePh': 'ör. halit, halit66',
    'set.depth': 'Analiz derinliği', 'set.depthFast': 'Hızlı (derinlik 10)', 'set.depthNormal': 'Normal (derinlik 14)', 'set.depthDeep': 'Derin (derinlik 18 — yavaş)',
    'set.engine': 'Motor', 'set.pool': 'Paralel motor sayısı',
    'set.coresInfo': 'Bu cihazda {n} mantıksal çekirdek var. Daha fazla motor = daha hızlı analiz, ama daha çok bellek ve işlemci.',
    'set.notIsolated': ' (Canlı analiz tek çekirdekte çalışıyor: sayfa izole değil.)',
    'set.arrow': 'En iyi hamle okunu göster', 'set.live': 'Canlı motor satırlarını göster', 'set.saved': 'Ayarlar kaydedildi',
    'engine.lite': 'Hafif (1.7 MB) — hızlı, önerilen', 'engine.full': 'Tam NNUE (99 MB) — en isabetli',

    'err.emptyPgn': 'PGN boş görünüyor.', 'err.game': 'Oyun {i}: {msg}', 'err.noMoves': 'hamle yok', 'err.someFailed': 'Bazı oyunlar okunamadı:',
    'err.network': 'Bağlantı kurulamadı (internet bağlantını kontrol et).',
    'toast.added': '{n} oyun eklendi', 'toast.alreadyIn': '{n} oyun zaten kütüphanede', 'toast.samples': '{n} örnek oyun eklendi',
    'toast.analysisDone': 'Analiz tamamlandı: {w} – {b}', 'toast.analysisFailed': 'Analiz başarısız: {msg}',
    'fetch.needUser': 'Kullanıcı adını yaz.', 'fetch.none': 'Oyun bulunamadı.', 'fetch.result': '{n} yeni oyun eklendi',
    'fetch.skipped': ' · {n} zaten vardı', 'fetch.failed': ' · {n} okunamadı',
    'fx.badUser': 'Geçersiz kullanıcı adı.', 'fx.notFound': 'Kullanıcı bulunamadı.', 'fx.rate': 'Site çok fazla istek aldı, biraz sonra tekrar dene.',
    'fx.server': 'Sunucu hatası ({s}).', 'fx.noGames': 'Bu kullanıcının oyunu yok.', 'fx.archives': 'chess.com arşivleri alınıyor…',
    'fx.month': 'chess.com: {m} ayı alınıyor… ({n}/{max})', 'fx.lichess': 'lichess oyunları alınıyor…',
    'fx.lichessRate': 'lichess çok fazla istek aldı, bir dakika sonra tekrar dene.',

    'lib.title': 'Oyunlarım', 'lib.subEmpty': 'Oyunlarını yükle, analiz et, geliş.', 'lib.emptyTitle': 'Henüz oyun yok',
    'lib.emptyText': "Bir oyunun PGN'ini yapıştırarak ya da chess.com / lichess hesabından çekerek başla; istersen tanınmış örnek oyunlarla dene.",
    'video.watch': 'Videoyu izle', 'video.title': '22 saniyede Rxd4!!',
    'lib.samples': '✨ Örnek oyunları yükle', 'lib.sub': '{n} oyun · {a} analiz edildi', 'lib.analyzeAll': '⚡ Tümünü analiz et',
    'lib.search': 'Oyuncu, açılış, etkinlik ara…',
    'f.all': 'Tümü', 'f.analysed': 'Analiz edilmiş', 'f.pending': 'Analiz bekleyen', 'f.W': 'Galibiyetler', 'f.L': 'Mağlubiyetler',
    'f.D': 'Beraberlikler', 'f.w': 'Beyazla', 'f.b': 'Siyahla', 'f.fav': '★ Favoriler',
    'lib.noMatch': 'Bu filtreye uyan oyun yok.', 'lib.allAnalysed': 'Tüm oyunlar zaten analiz edilmiş', 'lib.queued': '{n} oyun analiz kuyruğuna eklendi',
    'lib.confirmDelete': '"{w} – {b}" oyunu silinsin mi? Notlar ve analiz de silinir.', 'lib.deleted': 'Oyun silindi',
    'lib.analyzing': 'Analiz ediliyor… %{p}', 'lib.inQueue': 'Sırada…', 'lib.analyze': 'Analiz et',
    'lib.accW': 'Beyaz isabeti', 'lib.accB': 'Siyah isabeti', 'lib.unknownOpening': 'Bilinmeyen açılış', 'lib.moves': '{n} hamle',
    'lib.fav': 'Favori', 'lib.del': 'Sil',
    'res.W': 'G', 'res.L': 'M', 'res.D': '½', 'res.U': '–',
    'resText.W': 'Galibiyet', 'resText.L': 'Mağlubiyet', 'resText.D': 'Beraberlik', 'resText.U': 'Sonuçsuz',

    'an.noGameTitle': 'Analiz edilecek oyun yok', 'an.noGameText': 'Önce bir oyun ekle.', 'an.notFound': 'Oyun bulunamadı', 'an.back': 'Oyunlarıma dön',
    'an.first': 'Başa (Home)', 'an.prev': 'Geri (←)', 'an.next': 'İleri (→)', 'an.last': 'Sona (End)', 'an.flip': 'Tahtayı çevir (F)', 'an.arrow': 'En iyi hamle oku (A)',
    'an.kbd': '<kbd>←</kbd> <kbd>→</kbd> hamleler · <kbd>↑</kbd> <kbd>↓</kbd> baş/son · <kbd>F</kbd> çevir · <kbd>A</kbd> ok · <kbd>N</kbd> not · taşları sürükleyerek alternatif dene',
    'an.myGames': 'Oyunlarım', 'an.reanalyze': 'Yeniden analiz et',
    'tab.review': 'İnceleme', 'tab.moves': 'Hamleler', 'tab.notes': 'Notlar', 'an.you': '(sen)',
    'an.analyzing': 'Oyun analiz ediliyor…', 'an.positions': '{d} / {t} konum', 'an.inQueue': 'Sırada bekliyor',
    'an.notYet': 'Bu oyun henüz analiz edilmedi',
    'an.notYetText': 'Stockfish her hamleyi değerlendirip Muhteşem (!!), Harika (!), Hata (?) gibi sınıflandırmalar yapacak.',
    'an.start': 'Analizi başlat', 'an.engine': 'Motor', 'an.liveToggle': 'Canlı motor', 'an.depth': 'derinlik {d}',
    'an.engineOff': 'Motor kapalı', 'an.computing': 'Hesaplanıyor…', 'an.gameOver': 'Oyun bitti — {r}',
    'an.checkmate': 'şah mat', 'an.stalemate': 'pat', 'an.draw': 'beraberlik',
    'an.variation': 'Alternatif varyant', 'an.backToGame': '↩ Oyuna dön', 'an.varHint': 'Taşları sürükleyerek devam edebilirsin',
    'an.startPos': 'Başlangıç konumu', 'an.pressRight': 'İlerlemek için → tuşuna bas',
    'an.bestWas': 'En iyi hamle:', 'an.brilliantNote': 'Taş fedası içeren, oyunun gidişatını değiştiren bir hamle.',
    'an.greatNote': 'Bu konumda iyi olan tek hamleyi buldun.', 'an.loss': 'Kayıp', 'an.moveAcc': 'Hamle isabeti',
    'an.review': 'Oyun incelemesi', 'an.accuracy': 'İsabet', 'an.classHint': 'Bir satıra tıkla: o türdeki bir sonraki hamleye git',
    'an.result': 'Sonuç',
    'an.noNotes': 'Henüz not yok. Bir hamleye gelip aşağıdaki kutuya yazarak not ekleyebilirsin (kısayol: <kbd>N</kbd>).',
    'an.notesN': 'Notlar ({n})', 'an.startShort': 'Başlangıç', 'an.noteFor': '📝 Not — {label}', 'an.noteStart': 'başlangıç konumuna',
    'an.noteMove': '{move} hamlesine', 'an.notePh': 'Bu hamle hakkında düşüncelerini yaz… (otomatik kaydedilir)',
    'an.saving': 'Kaydediliyor…', 'an.saved': '✓ Kaydedildi', 'an.hasNote': 'Not var', 'an.alreadyAnalyzing': 'Bu oyun zaten analiz ediliyor',

    'class.brilliant': 'Muhteşem', 'class.great': 'Harika', 'class.best': 'En İyi', 'class.excellent': 'Mükemmel', 'class.good': 'İyi',
    'class.book': 'Kitap', 'class.inaccuracy': 'Yanlışlık', 'class.mistake': 'Hata', 'class.miss': 'Kaçırılan', 'class.blunder': 'Büyük Hata',
    'class.forced': 'Zorunlu',
    'head.brilliant': '{m} muhteşem bir hamle!', 'head.great': '{m} harika bir hamle!', 'head.best': '{m} en iyi hamle',
    'head.excellent': '{m} mükemmel', 'head.good': '{m} iyi bir hamle', 'head.book': '{m} kitap hamlesi', 'head.inaccuracy': '{m} bir yanlışlık',
    'head.mistake': '{m} bir hata', 'head.miss': '{m} kaçırılan fırsat', 'head.blunder': '{m} büyük bir hata', 'head.forced': '{m} zorunlu hamle',

    'st.title': 'İstatistikler', 'st.subtitle': 'Tüm oyunların performans özeti', 'st.summaryAria': 'Özet istatistikler',
    'st.total': 'Toplam oyun', 'st.unknownResults': '{n} belirsiz sonuç', 'st.allGames': 'Tüm oyunlar',
    'st.wdl': 'Galibiyet / Beraberlik / Mağlubiyet', 'st.winRate': 'Galibiyet oranı:', 'st.avgAcc': 'Ortalama isabet',
    'st.analysedGames': '{n} analizli oyun', 'st.needAnalysis': 'Analiz gerekli', 'st.analysedCount': 'Analiz edilen oyun',
    'st.ofTotal': "Toplamın %{p}'i", 'st.avgAcpl': 'Ortalama ACPL', 'st.acplLong': 'Ortalama santipiyon kaybı',
    'st.trend': 'İsabet trendi', 'st.you': 'Sen', 'st.opp': 'Rakip', 'st.accWord': 'isabet', 'st.trendAria': 'Zaman içinde isabet oranı grafiği',
    'st.classes': 'Hamle sınıflandırma dağılımı', 'st.perGame': '/oyun', 'st.whiteVsBlack': 'Beyaz vs Siyah', 'st.games': '{n} oyun',
    'st.win': 'Galibiyet', 'st.score': 'Skor', 'st.avgAccShort': 'Ort. isabet', 'st.avgAcplShort': 'Ort. ACPL:',
    'st.openings': 'Açılışlar', 'st.openingsN': '{n} farklı açılış', 'st.opening': 'Açılış', 'st.gamesCol': 'Oyun', 'st.wdlShort': 'G / B / M',
    'st.scorePct': 'Skor %', 'st.phases': 'Oyun evreleri', 'st.phasesMeta': 'Hamle başına ortalama isabet',
    'st.phaseOpening': 'Açılış', 'st.phaseMiddle': 'Oyun ortası', 'st.phaseEnd': 'Oyun sonu', 'st.movesRange': 'Hamle {r}',
    'st.movesN': '{n} hamle', 'st.noData': 'Veri yok', 'st.bestWorst': 'En iyi / en kötü oyunlar', 'st.byAcc': 'İsabet oranına göre',
    'st.best': 'En iyi oyunlar', 'st.worst': 'En kötü oyunlar', 'st.rating': 'Puan (Elo) grafiği', 'st.latest': 'Son:', 'st.peak': 'Zirve:',
    'st.low': 'En düşük:', 'st.change': 'Değişim:', 'st.ratingAria': 'Zaman içinde Elo puanı grafiği',
    'st.emptyTitle': 'Henüz kayıtlı oyun yok', 'st.emptyText': 'İstatistiklerini görmek için oyunlarını içe aktar ve analiz et.',
    'st.hint': 'İsabet istatistikleri için oyunlarını analiz et', 'st.unknownOpp': 'Bilinmeyen rakip', 'st.unknown': 'Bilinmeyen',
    'st.res.w': 'G', 'st.res.d': 'B', 'st.res.l': 'M', 'st.res.u': '?',
    'st.resFull.w': 'Galibiyet', 'st.resFull.d': 'Beraberlik', 'st.resFull.l': 'Mağlubiyet', 'st.resFull.u': 'Belirsiz',
  },

  en: {
    'app.name': 'Rxd4!!', 'app.tagline': 'Chess game analysis', 'app.title': 'Rxd4!! — Chess game analysis',
    'nav.games': 'My Games', 'nav.analysis': 'Analysis', 'nav.stats': 'Statistics',
    'btn.addGame': '＋ Add Game', 'btn.settings': 'Settings', 'btn.cancel': 'Cancel', 'btn.close': 'Close', 'btn.save': 'Save',
    'lang.toggle': 'TR', 'lang.toggleTitle': "Türkçe'ye geç",

    'imp.title': 'Add Game', 'imp.fetchTitle': '🌐 Import from your account', 'imp.username': 'username', 'imp.lastN': 'Last {n}',
    'imp.fetch': 'Fetch', 'imp.or': 'or paste PGN',
    'imp.desc': "Paste your game's PGN or choose a <code>.pgn</code> file. Files with multiple games are supported.",
    'imp.drop': 'You can drag and drop a file here', 'imp.chooseFile': '📂 Choose file', 'imp.me': 'I played',
    'imp.auto': 'Automatic (by username)', 'imp.analyzeNow': 'Analyze right away', 'imp.submit': 'Import',
    'color.white': 'White', 'color.black': 'Black',

    'set.title': 'Settings', 'set.language': 'Language', 'set.username': 'Your username',
    'set.usernameHint': '(used to detect which side you played; separate several with commas)', 'set.usernamePh': 'e.g. magnus, DrNykterstein',
    'set.depth': 'Analysis depth', 'set.depthFast': 'Fast (depth 10)', 'set.depthNormal': 'Normal (depth 14)', 'set.depthDeep': 'Deep (depth 18 — slow)',
    'set.engine': 'Engine', 'set.pool': 'Parallel engines',
    'set.coresInfo': 'This device has {n} logical cores. More engines = faster analysis, but more memory and CPU.',
    'set.notIsolated': ' (Live analysis runs on a single core: the page is not cross-origin isolated.)',
    'set.arrow': 'Show best-move arrow', 'set.live': 'Show live engine lines', 'set.saved': 'Settings saved',
    'engine.lite': 'Lite (1.7 MB) — fast, recommended', 'engine.full': 'Full NNUE (99 MB) — most accurate',

    'err.emptyPgn': 'The PGN looks empty.', 'err.game': 'Game {i}: {msg}', 'err.noMoves': 'no moves', 'err.someFailed': 'Some games could not be read:',
    'err.network': 'Could not connect (check your internet connection).',
    'toast.added': '{n} games added', 'toast.alreadyIn': '{n} games are already in your library', 'toast.samples': '{n} sample games added',
    'toast.analysisDone': 'Analysis complete: {w} – {b}', 'toast.analysisFailed': 'Analysis failed: {msg}',
    'fetch.needUser': 'Enter a username.', 'fetch.none': 'No games found.', 'fetch.result': '{n} new games added',
    'fetch.skipped': ' · {n} already existed', 'fetch.failed': ' · {n} unreadable',
    'fx.badUser': 'Invalid username.', 'fx.notFound': 'User not found.', 'fx.rate': 'The site received too many requests, try again shortly.',
    'fx.server': 'Server error ({s}).', 'fx.noGames': 'This user has no games.', 'fx.archives': 'Loading chess.com archives…',
    'fx.month': 'chess.com: loading {m}… ({n}/{max})', 'fx.lichess': 'Loading lichess games…',
    'fx.lichessRate': 'lichess is rate-limiting requests, try again in a minute.',

    'lib.title': 'My Games', 'lib.subEmpty': 'Import your games, analyze them, improve.', 'lib.emptyTitle': 'No games yet',
    'lib.emptyText': "Start by pasting a game's PGN or importing from your chess.com / lichess account — or try famous sample games.",
    'video.watch': 'Watch the video', 'video.title': 'Rxd4!! in 22 seconds',
    'lib.samples': '✨ Load sample games', 'lib.sub': '{n} games · {a} analyzed', 'lib.analyzeAll': '⚡ Analyze all',
    'lib.search': 'Search players, openings, events…',
    'f.all': 'All', 'f.analysed': 'Analyzed', 'f.pending': 'Not analyzed', 'f.W': 'Wins', 'f.L': 'Losses',
    'f.D': 'Draws', 'f.w': 'As White', 'f.b': 'As Black', 'f.fav': '★ Favorites',
    'lib.noMatch': 'No games match this filter.', 'lib.allAnalysed': 'All games are already analyzed', 'lib.queued': '{n} games queued for analysis',
    'lib.confirmDelete': 'Delete "{w} – {b}"? Its notes and analysis will be deleted too.', 'lib.deleted': 'Game deleted',
    'lib.analyzing': 'Analyzing… {p}%', 'lib.inQueue': 'Queued…', 'lib.analyze': 'Analyze',
    'lib.accW': 'White accuracy', 'lib.accB': 'Black accuracy', 'lib.unknownOpening': 'Unknown opening', 'lib.moves': '{n} moves',
    'lib.fav': 'Favorite', 'lib.del': 'Delete',
    'res.W': 'W', 'res.L': 'L', 'res.D': '½', 'res.U': '–',
    'resText.W': 'Win', 'resText.L': 'Loss', 'resText.D': 'Draw', 'resText.U': 'No result',

    'an.noGameTitle': 'No game to analyze', 'an.noGameText': 'Add a game first.', 'an.notFound': 'Game not found', 'an.back': 'Back to my games',
    'an.first': 'First (Home)', 'an.prev': 'Back (←)', 'an.next': 'Forward (→)', 'an.last': 'Last (End)', 'an.flip': 'Flip board (F)', 'an.arrow': 'Best-move arrow (A)',
    'an.kbd': '<kbd>←</kbd> <kbd>→</kbd> moves · <kbd>↑</kbd> <kbd>↓</kbd> first/last · <kbd>F</kbd> flip · <kbd>A</kbd> arrow · <kbd>N</kbd> note · drag pieces to try alternatives',
    'an.myGames': 'My games', 'an.reanalyze': 'Re-analyze',
    'tab.review': 'Review', 'tab.moves': 'Moves', 'tab.notes': 'Notes', 'an.you': '(you)',
    'an.analyzing': 'Analyzing game…', 'an.positions': '{d} / {t} positions', 'an.inQueue': 'Waiting in queue',
    'an.notYet': "This game hasn't been analyzed yet",
    'an.notYetText': 'Stockfish will evaluate every move and classify it as Brilliant (!!), Great (!), Mistake (?) and more.',
    'an.start': 'Start analysis', 'an.engine': 'Engine', 'an.liveToggle': 'Live engine', 'an.depth': 'depth {d}',
    'an.engineOff': 'Engine off', 'an.computing': 'Calculating…', 'an.gameOver': 'Game over — {r}',
    'an.checkmate': 'checkmate', 'an.stalemate': 'stalemate', 'an.draw': 'draw',
    'an.variation': 'Alternative line', 'an.backToGame': '↩ Back to game', 'an.varHint': 'Keep dragging pieces to continue',
    'an.startPos': 'Starting position', 'an.pressRight': 'Press → to step forward',
    'an.bestWas': 'Best move:', 'an.brilliantNote': 'A sacrifice that changes the course of the game.',
    'an.greatNote': 'You found the only good move in this position.', 'an.loss': 'Loss', 'an.moveAcc': 'Move accuracy',
    'an.review': 'Game review', 'an.accuracy': 'Accuracy', 'an.classHint': 'Click a row to jump to the next move of that type',
    'an.result': 'Result',
    'an.noNotes': 'No notes yet. Go to a move and type in the box below to add one (shortcut: <kbd>N</kbd>).',
    'an.notesN': 'Notes ({n})', 'an.startShort': 'Start', 'an.noteFor': '📝 Note — {label}', 'an.noteStart': 'starting position',
    'an.noteMove': '{move}', 'an.notePh': 'Write your thoughts on this move… (saved automatically)',
    'an.saving': 'Saving…', 'an.saved': '✓ Saved', 'an.hasNote': 'Has a note', 'an.alreadyAnalyzing': 'This game is already being analyzed',

    'class.brilliant': 'Brilliant', 'class.great': 'Great', 'class.best': 'Best', 'class.excellent': 'Excellent', 'class.good': 'Good',
    'class.book': 'Book', 'class.inaccuracy': 'Inaccuracy', 'class.mistake': 'Mistake', 'class.miss': 'Miss', 'class.blunder': 'Blunder',
    'class.forced': 'Forced',
    'head.brilliant': '{m} is brilliant!', 'head.great': '{m} is a great move!', 'head.best': '{m} is the best move',
    'head.excellent': '{m} is excellent', 'head.good': '{m} is good', 'head.book': '{m} is a book move', 'head.inaccuracy': '{m} is an inaccuracy',
    'head.mistake': '{m} is a mistake', 'head.miss': '{m} is a missed chance', 'head.blunder': '{m} is a blunder', 'head.forced': '{m} is forced',

    'st.title': 'Statistics', 'st.subtitle': 'Performance summary of all your games', 'st.summaryAria': 'Summary statistics',
    'st.total': 'Total games', 'st.unknownResults': '{n} unknown results', 'st.allGames': 'All games',
    'st.wdl': 'Wins / Draws / Losses', 'st.winRate': 'Win rate:', 'st.avgAcc': 'Average accuracy',
    'st.analysedGames': '{n} analyzed games', 'st.needAnalysis': 'Analysis needed', 'st.analysedCount': 'Analyzed games',
    'st.ofTotal': '{p}% of total', 'st.avgAcpl': 'Average ACPL', 'st.acplLong': 'Average centipawn loss',
    'st.trend': 'Accuracy trend', 'st.you': 'You', 'st.opp': 'Opponent', 'st.accWord': 'accuracy', 'st.trendAria': 'Accuracy over time chart',
    'st.classes': 'Move classification breakdown', 'st.perGame': '/game', 'st.whiteVsBlack': 'White vs Black', 'st.games': '{n} games',
    'st.win': 'Wins', 'st.score': 'Score', 'st.avgAccShort': 'Avg. accuracy', 'st.avgAcplShort': 'Avg. ACPL:',
    'st.openings': 'Openings', 'st.openingsN': '{n} different openings', 'st.opening': 'Opening', 'st.gamesCol': 'Games', 'st.wdlShort': 'W / D / L',
    'st.scorePct': 'Score %', 'st.phases': 'Game phases', 'st.phasesMeta': 'Average accuracy per move',
    'st.phaseOpening': 'Opening', 'st.phaseMiddle': 'Middlegame', 'st.phaseEnd': 'Endgame', 'st.movesRange': 'Moves {r}',
    'st.movesN': '{n} moves', 'st.noData': 'No data', 'st.bestWorst': 'Best / worst games', 'st.byAcc': 'By accuracy',
    'st.best': 'Best games', 'st.worst': 'Worst games', 'st.rating': 'Rating (Elo) chart', 'st.latest': 'Latest:', 'st.peak': 'Peak:',
    'st.low': 'Lowest:', 'st.change': 'Change:', 'st.ratingAria': 'Elo rating over time chart',
    'st.emptyTitle': 'No saved games yet', 'st.emptyText': 'Import and analyze your games to see your statistics.',
    'st.hint': 'Analyze your games to see accuracy statistics', 'st.unknownOpp': 'Unknown opponent', 'st.unknown': 'Unknown',
    'st.res.w': 'W', 'st.res.d': 'D', 'st.res.l': 'L', 'st.res.u': '?',
    // tekil biçimler
    'toast.added.one': '1 game added', 'toast.alreadyIn.one': '1 game is already in your library', 'toast.samples.one': '1 sample game added',
    'fetch.result.one': '1 new game added', 'lib.queued.one': '1 game queued for analysis', 'lib.moves.one': '1 move',
    'st.games.one': '1 game', 'st.analysedGames.one': '1 analyzed game', 'st.movesN.one': '1 move', 'st.openingsN.one': '1 opening',
    'st.unknownResults.one': '1 unknown result',
    'st.resFull.w': 'Win', 'st.resFull.d': 'Draw', 'st.resFull.l': 'Loss', 'st.resFull.u': 'Unknown',
  },
};

export const _DICT = DICT; // testler için
export const LANGS = { tr: 'Türkçe', en: 'English' };
const KEY = 'sa.lang';
const hasStorage = typeof localStorage !== 'undefined';

function detect() {
  const saved = hasStorage ? localStorage.getItem(KEY) : null;
  if (saved && DICT[saved]) return saved;
  const nav = typeof navigator !== 'undefined' ? (navigator.languages?.[0] || navigator.language || '') : '';
  return nav.toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

let lang = detect();

export function getLang() { return lang; }

export function setLang(l) {
  if (!DICT[l]) return;
  lang = l;
  if (hasStorage) localStorage.setItem(KEY, l);
  if (typeof document !== 'undefined') document.documentElement.lang = l;
}

/** Çeviri: anahtar yoksa önce Türkçeye, sonra anahtarın kendisine düşer. */
export function t(key, vars) {
  // tekil biçim: n === 1 ise varsa 'key.one' kullanılır (İngilizcede "1 game")
  const one = vars && Number(vars.n) === 1 ? DICT[lang][key + '.one'] : undefined;
  let s = one ?? DICT[lang][key] ?? DICT.tr[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return s;
}

/** Yüzde biçimi: Türkçede "%91.2", İngilizcede "91.2%". */
export function pct(v) { return lang === 'tr' ? `%${v}` : `${v}%`; }

/** Tarih biçimleri için yerel ayar. */
export function locale() { return lang === 'tr' ? 'tr-TR' : 'en-US'; }

/** Sayfadaki data-i18n* öznitelikli statik metinleri günceller. */
export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  root.querySelectorAll('[data-i18n-n]').forEach(el => { el.textContent = t('imp.lastN', { n: el.dataset.i18nN }); });
  root.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  root.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', t(el.dataset.i18nTitle)); });
  if (typeof document !== 'undefined') { document.documentElement.lang = lang; document.title = t('app.title'); }
}
