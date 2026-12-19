/**
 * Chess opening database, prefix-matching identifier, and famous historical sample games.
 * Plain ES module, no imports.
 */

export const OPENINGS = [
  // ── ECO A: Flank Openings, English, Réti, Benoni, Benko, Dutch, Bird, Larsen ──
  { eco: 'A00', name: "Anderssen's Opening", moves: 'a3' },
  { eco: 'A00', name: 'Polish Opening (Orangutan)', moves: 'b4' },
  { eco: 'A00', name: 'Mieses Opening', moves: 'd3' },
  { eco: 'A00', name: 'Saragossa Opening', moves: 'c3' },
  { eco: 'A00', name: 'Grob Opening', moves: 'g4' },
  { eco: 'A00', name: "Van 't Kruijs Opening", moves: 'e3' },
  { eco: 'A00', name: 'Nimzowitsch-Larsen Attack', moves: 'b3' },
  { eco: 'A01', name: "Nimzowitsch-Larsen Attack: Modern Variation", moves: 'b3 e5' },
  { eco: 'A01', name: "Nimzowitsch-Larsen Attack: Classical Variation", moves: 'b3 d5' },
  { eco: 'A02', name: "Bird's Opening", moves: 'f4' },
  { eco: 'A03', name: "Bird's Opening: Dutch Variation", moves: 'f4 d5' },
  { eco: 'A03', name: "Bird's Opening: From's Gambit", moves: 'f4 e5' },
  { eco: 'A03', name: "Bird's Opening: From's Gambit Accepted", moves: 'f4 e5 fxe5 d6 exd6 Bxd6' },
  { eco: 'A04', name: 'Réti Opening', moves: 'Nf3' },
  { eco: 'A04', name: 'Réti Opening: King\'s Indian Attack', moves: 'Nf3 d5 g3' },
  { eco: 'A05', name: 'Réti Opening: King\'s Indian Attack Setup', moves: 'Nf3 Nf6' },
  { eco: 'A06', name: 'Réti Opening', moves: 'Nf3 d5' },
  { eco: 'A07', name: "King's Indian Attack", moves: 'Nf3 d5 g3 Nf6 Bg2' },
  { eco: 'A08', name: "King's Indian Attack: French Variation", moves: 'e4 e6 d3 d5 Nd2' },
  { eco: 'A09', name: 'Réti Opening: Advance Variation', moves: 'Nf3 d5 c4 d4' },
  { eco: 'A09', name: 'Réti Opening: Accepted', moves: 'Nf3 d5 c4 dxc4' },
  { eco: 'A10', name: 'English Opening', moves: 'c4' },
  { eco: 'A11', name: 'English Opening: Caro-Kann Defensive System', moves: 'c4 c6' },
  { eco: 'A13', name: 'English Opening: Agincourt Defense', moves: 'c4 e6' },
  { eco: 'A15', name: 'English Opening: Anglo-Indian Defense', moves: 'c4 Nf6' },
  { eco: 'A16', name: 'English Opening: Anglo-Grünfeld', moves: 'c4 Nf6 Nc3 d5' },
  { eco: 'A20', name: 'English Opening: Reversed Sicilian', moves: 'c4 e5' },
  { eco: 'A21', name: 'English Opening: Reversed Sicilian, Kramnik-Shirov', moves: 'c4 e5 Nc3 Bb4' },
  { eco: 'A22', name: 'English Opening: Bremen System', moves: 'c4 e5 Nc3 Nf6' },
  { eco: 'A25', name: 'English Opening: Closed System', moves: 'c4 e5 Nc3 Nc6' },
  { eco: 'A28', name: 'English Opening: Four Knights Variation', moves: 'c4 e5 Nc3 Nf6 Nf3 Nc6' },
  { eco: 'A29', name: 'English Opening: Four Knights, Fianchetto', moves: 'c4 e5 Nc3 Nf6 Nf3 Nc6 g3' },
  { eco: 'A30', name: 'English Opening: Symmetrical Variation', moves: 'c4 c5' },
  { eco: 'A34', name: 'English Opening: Symmetrical, Three Knights', moves: 'c4 c5 Nc3 Nf6 Nf3 Nc6' },
  { eco: 'A36', name: 'English Opening: Symmetrical, Botvinnik System', moves: 'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 e4' },
  { eco: 'A40', name: "Queen's Pawn Opening", moves: 'd4' },
  { eco: 'A40', name: 'Englund Gambit', moves: 'd4 e5' },
  { eco: 'A40', name: 'Englund Gambit Accepted', moves: 'd4 e5 dxe5' },
  { eco: 'A40', name: 'Englund Gambit: Main Line Trap', moves: 'd4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4' },
  { eco: 'A40', name: 'Modern Defense (vs d4)', moves: 'd4 g6' },
  { eco: 'A40', name: 'Polish Defense', moves: 'd4 b5' },
  { eco: 'A41', name: 'Old Indian / Wade Defense', moves: 'd4 d6' },
  { eco: 'A43', name: 'Old Benoni Defense', moves: 'd4 c5' },
  { eco: 'A45', name: 'Trompowsky Attack', moves: 'd4 Nf6 Bg5' },
  { eco: 'A45', name: 'Trompowsky Attack: Classical', moves: 'd4 Nf6 Bg5 Ne4' },
  { eco: 'A45', name: 'Trompowsky Attack: Raptor Variation', moves: 'd4 Nf6 Bg5 d5' },
  { eco: 'A45', name: 'Jobava London System', moves: 'd4 d5 Nc3 Nf6 Bf4' },
  { eco: 'A46', name: 'Torre Attack', moves: 'd4 Nf6 Nf3 e6 Bg5' },
  { eco: 'A46', name: 'London System (vs Nf6)', moves: 'd4 Nf6 Nf3 e6 Bf4' },
  { eco: 'A46', name: 'Colle System', moves: 'd4 Nf6 Nf3 e6 e3' },
  { eco: 'A48', name: 'London System (vs g6)', moves: 'd4 Nf6 Nf3 g6 Bf4' },
  { eco: 'A50', name: 'Indian Game', moves: 'd4 Nf6 c4' },
  { eco: 'A51', name: 'Budapest Gambit', moves: 'd4 Nf6 c4 e5' },
  { eco: 'A52', name: 'Budapest Gambit: Accepted', moves: 'd4 Nf6 c4 e5 dxe5 Ng4' },
  { eco: 'A52', name: 'Budapest Gambit: Adler Variation', moves: 'd4 Nf6 c4 e5 dxe5 Ng4 Nf3' },
  { eco: 'A52', name: 'Budapest Gambit: Alekhine Variation', moves: 'd4 Nf6 c4 e5 dxe5 Ng4 e4' },
  { eco: 'A53', name: 'Old Indian Defense', moves: 'd4 Nf6 c4 d6' },
  { eco: 'A56', name: 'Benoni Defense', moves: 'd4 Nf6 c4 c5' },
  { eco: 'A57', name: 'Benko Gambit', moves: 'd4 Nf6 c4 c5 d5 b5' },
  { eco: 'A58', name: 'Benko Gambit Accepted', moves: 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6' },
  { eco: 'A59', name: 'Benko Gambit: Main Line', moves: 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1' },
  { eco: 'A60', name: 'Modern Benoni', moves: 'd4 Nf6 c4 c5 d5 e6' },
  { eco: 'A61', name: 'Modern Benoni: Fianchetto / Knight Tour', moves: 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 Nf3 g6' },
  { eco: 'A70', name: 'Modern Benoni: Classical Variation', moves: 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7' },
  { eco: 'A80', name: 'Dutch Defense', moves: 'd4 f5' },
  { eco: 'A81', name: 'Dutch Defense: Fianchetto Variation', moves: 'd4 f5 g3' },
  { eco: 'A83', name: 'Dutch Defense: Staunton Gambit', moves: 'd4 f5 e4 fxe4 Nc3 Nf6 Bg5' },
  { eco: 'A84', name: 'Dutch Defense: Rubinstein Variation', moves: 'd4 f5 c4' },
  { eco: 'A85', name: 'Dutch Defense: Classical Variation', moves: 'd4 f5 c4 Nf6 Nc3 e6' },
  { eco: 'A87', name: 'Dutch Defense: Leningrad Variation', moves: 'd4 f5 c4 Nf6 g3 g6 Bg2 Bg7 Nf3' },
  { eco: 'A90', name: 'Dutch Defense: Stonewall Variation', moves: 'd4 f5 c4 Nf6 g3 e6 Bg2 d5' },

  // ── ECO B: Semi-Open Games (Scandinavian, Alekhine, Pirc, Modern, Caro-Kann, Sicilian) ──
  { eco: 'B00', name: "King's Pawn Opening", moves: 'e4' },
  { eco: 'B00', name: 'Owen Defense', moves: 'e4 b6' },
  { eco: 'B00', name: 'Nimzowitsch Defense', moves: 'e4 Nc6' },
  { eco: 'B01', name: 'Scandinavian Defense', moves: 'e4 d5' },
  { eco: 'B01', name: 'Scandinavian Defense: Main Line', moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5' },
  { eco: 'B01', name: 'Scandinavian Defense: Modern Variation', moves: 'e4 d5 exd5 Nf6' },
  { eco: 'B01', name: 'Scandinavian Defense: Classical Variation', moves: 'e4 d5 exd5 Qxd5 Nc3 Qd6' },
  { eco: 'B01', name: 'Scandinavian Defense: Richter Variation', moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3' },
  { eco: 'B02', name: "Alekhine's Defense", moves: 'e4 Nf6' },
  { eco: 'B03', name: "Alekhine's Defense: Four Pawns Attack", moves: 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4' },
  { eco: 'B03', name: "Alekhine's Defense: Exchange Variation", moves: 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 exd6' },
  { eco: 'B04', name: "Alekhine's Defense: Modern Variation", moves: 'e4 Nf6 e5 Nd5 d4 d6 Nf3' },
  { eco: 'B06', name: 'Modern Defense', moves: 'e4 g6' },
  { eco: 'B06', name: 'Modern Defense: Standard Line', moves: 'e4 g6 d4 Bg7 Nc3 d6' },
  { eco: 'B07', name: 'Pirc Defense', moves: 'e4 d6 d4 Nf6 Nc3' },
  { eco: 'B07', name: 'Pirc Defense: Classical Variation', moves: 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7' },
  { eco: 'B08', name: 'Pirc Defense: Two Knights System', moves: 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2' },
  { eco: 'B09', name: 'Pirc Defense: Austrian Attack', moves: 'e4 d6 d4 Nf6 Nc3 g6 f4' },
  { eco: 'B10', name: 'Caro-Kann Defense', moves: 'e4 c6' },
  { eco: 'B11', name: 'Caro-Kann Defense: Two Knights Variation', moves: 'e4 c6 Nc3 d5 Nf3' },
  { eco: 'B12', name: 'Caro-Kann Defense: Advance Variation', moves: 'e4 c6 d4 d5 e5' },
  { eco: 'B12', name: 'Caro-Kann Defense: Advance, Short Variation', moves: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2' },
  { eco: 'B12', name: 'Caro-Kann Defense: Advance, Tal Variation', moves: 'e4 c6 d4 d5 e5 Bf5 h4' },
  { eco: 'B13', name: 'Caro-Kann Defense: Exchange Variation', moves: 'e4 c6 d4 d5 exd5 cxd5' },
  { eco: 'B13', name: 'Caro-Kann Defense: Panov-Botvinnik Attack', moves: 'e4 c6 d4 d5 exd5 cxd5 c4' },
  { eco: 'B14', name: 'Caro-Kann Defense: Panov Attack, Main Line', moves: 'e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6' },
  { eco: 'B15', name: 'Caro-Kann Defense: Gurgenidze / Modern', moves: 'e4 c6 d4 d5 Nc3' },
  { eco: 'B17', name: 'Caro-Kann Defense: Karpov Variation', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7' },
  { eco: 'B18', name: 'Caro-Kann Defense: Classical Variation', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5' },
  { eco: 'B19', name: 'Caro-Kann Defense: Classical, Main Line', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7' },
  { eco: 'B20', name: 'Sicilian Defense', moves: 'e4 c5' },
  { eco: 'B21', name: 'Sicilian Defense: Smith-Morra Gambit', moves: 'e4 c5 d4 cxd4 c3' },
  { eco: 'B21', name: 'Sicilian Defense: Smith-Morra Gambit Accepted', moves: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3' },
  { eco: 'B22', name: 'Sicilian Defense: Alapin Variation', moves: 'e4 c5 c3' },
  { eco: 'B22', name: 'Sicilian Defense: Alapin, Main Line', moves: 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4' },
  { eco: 'B23', name: 'Sicilian Defense: Closed Sicilian', moves: 'e4 c5 Nc3' },
  { eco: 'B23', name: 'Sicilian Defense: Grand Prix Attack', moves: 'e4 c5 Nc3 Nc6 f4' },
  { eco: 'B25', name: 'Sicilian Defense: Closed, Botvinnik System', moves: 'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6' },
  { eco: 'B27', name: 'Sicilian Defense: Hyperaccelerated Dragon', moves: 'e4 c5 Nf3 g6' },
  { eco: 'B30', name: 'Sicilian Defense: Rossolimo Variation', moves: 'e4 c5 Nf3 Nc6 Bb5' },
  { eco: 'B32', name: 'Sicilian Defense: Open', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4' },
  { eco: 'B33', name: 'Sicilian Defense: Sveshnikov Variation', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5' },
  { eco: 'B33', name: 'Sicilian Defense: Sveshnikov, Main Line', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5' },
  { eco: 'B35', name: 'Sicilian Defense: Accelerated Dragon', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6' },
  { eco: 'B36', name: 'Sicilian Defense: Maroczy Bind', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 c4' },
  { eco: 'B40', name: 'Sicilian Defense: French Variation', moves: 'e4 c5 Nf3 e6' },
  { eco: 'B42', name: 'Sicilian Defense: Kan Variation', moves: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6' },
  { eco: 'B44', name: 'Sicilian Defense: Taimanov Variation', moves: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6' },
  { eco: 'B50', name: 'Sicilian Defense: Modern Variations', moves: 'e4 c5 Nf3 d6' },
  { eco: 'B51', name: 'Sicilian Defense: Moscow Variation', moves: 'e4 c5 Nf3 d6 Bb5+' },
  { eco: 'B54', name: 'Sicilian Defense: Open, Prins / Modern', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3' },
  { eco: 'B70', name: 'Sicilian Defense: Dragon Variation', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6' },
  { eco: 'B76', name: 'Sicilian Defense: Dragon, Yugoslav Attack', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6' },
  { eco: 'B80', name: 'Sicilian Defense: Scheveningen Variation', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6' },
  { eco: 'B81', name: 'Sicilian Defense: Scheveningen, Keres Attack', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 g4' },
  { eco: 'B90', name: 'Sicilian Defense: Najdorf Variation', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6' },
  { eco: 'B90', name: 'Sicilian Defense: Najdorf, English Attack', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3' },
  { eco: 'B92', name: 'Sicilian Defense: Najdorf, Opocensky', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2' },
  { eco: 'B96', name: 'Sicilian Defense: Najdorf, Main Line', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5' },
  { eco: 'B97', name: 'Sicilian Defense: Najdorf, Poisoned Pawn', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Qb6' },

  // ── ECO C: Open Games & French Defense ──
  { eco: 'C00', name: 'French Defense', moves: 'e4 e6' },
  { eco: 'C01', name: 'French Defense: Exchange Variation', moves: 'e4 e6 d4 d5 exd5 exd5' },
  { eco: 'C02', name: 'French Defense: Advance Variation', moves: 'e4 e6 d4 d5 e5' },
  { eco: 'C02', name: 'French Defense: Advance, Main Line', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3' },
  { eco: 'C03', name: 'French Defense: Tarrasch Variation', moves: 'e4 e6 d4 d5 Nd2' },
  { eco: 'C05', name: 'French Defense: Tarrasch, Closed', moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7' },
  { eco: 'C07', name: 'French Defense: Tarrasch, Open', moves: 'e4 e6 d4 d5 Nd2 c5' },
  { eco: 'C10', name: 'French Defense: Rubinstein Variation', moves: 'e4 e6 d4 d5 Nc3 dxe4' },
  { eco: 'C11', name: 'French Defense: Classical Variation', moves: 'e4 e6 d4 d5 Nc3 Nf6' },
  { eco: 'C11', name: 'French Defense: Steinitz Variation', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4' },
  { eco: 'C15', name: 'French Defense: Winawer Variation', moves: 'e4 e6 d4 d5 Nc3 Bb4' },
  { eco: 'C18', name: 'French Defense: Winawer, Poisoned Pawn', moves: 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4' },
  { eco: 'C20', name: 'Open Game', moves: 'e4 e5' },
  { eco: 'C20', name: "Scholar's Mate Attempt (Wayward Queen)", moves: 'e4 e5 Qh5' },
  { eco: 'C20', name: "Scholar's Mate Attempt (Bishop First)", moves: 'e4 e5 Bc4 Bc5 Qh5' },
  { eco: 'C21', name: 'Center Game', moves: 'e4 e5 d4 exd4' },
  { eco: 'C21', name: 'Danish Gambit', moves: 'e4 e5 d4 exd4 c3' },
  { eco: 'C21', name: 'Danish Gambit Accepted', moves: 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2' },
  { eco: 'C22', name: 'Center Game: Paulsen Attack', moves: 'e4 e5 d4 exd4 Qxd4 Nc6 Qe3' },
  { eco: 'C23', name: "Bishop's Opening", moves: 'e4 e5 Bc4' },
  { eco: 'C24', name: "Bishop's Opening: Berlin Defense", moves: 'e4 e5 Bc4 Nf6' },
  { eco: 'C25', name: 'Vienna Game', moves: 'e4 e5 Nc3' },
  { eco: 'C26', name: 'Vienna Game: Falkbeer Variation', moves: 'e4 e5 Nc3 Nf6' },
  { eco: 'C29', name: 'Vienna Gambit', moves: 'e4 e5 Nc3 Nf6 f4' },
  { eco: 'C30', name: "King's Gambit", moves: 'e4 e5 f4' },
  { eco: 'C30', name: "King's Gambit Declined: Classical", moves: 'e4 e5 f4 Bc5' },
  { eco: 'C31', name: "King's Gambit Declined: Falkbeer Countergambit", moves: 'e4 e5 f4 d5' },
  { eco: 'C33', name: "King's Gambit Accepted", moves: 'e4 e5 f4 exf4' },
  { eco: 'C33', name: "King's Gambit Accepted: Bishop's Gambit", moves: 'e4 e5 f4 exf4 Bc4' },
  { eco: 'C36', name: "King's Gambit Accepted: Modern Defense", moves: 'e4 e5 f4 exf4 Nf3 d5' },
  { eco: 'C39', name: "King's Gambit Accepted: Kieseritzky Gambit", moves: 'e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5' },
  { eco: 'C40', name: "King's Knight Opening", moves: 'e4 e5 Nf3' },
  { eco: 'C40', name: 'Latvian Gambit', moves: 'e4 e5 Nf3 f5' },
  { eco: 'C41', name: 'Philidor Defense', moves: 'e4 e5 Nf3 d6' },
  { eco: 'C41', name: 'Philidor Defense: Hanham Variation', moves: 'e4 e5 Nf3 d6 d4 Nd7' },
  { eco: 'C42', name: "Petrov's Defense (Russian Game)", moves: 'e4 e5 Nf3 Nf6' },
  { eco: 'C42', name: 'Stafford Gambit', moves: 'e4 e5 Nf3 Nf6 Nxe5 Nc6' },
  { eco: 'C42', name: 'Stafford Gambit Accepted', moves: 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6' },
  { eco: 'C42', name: "Petrov's Defense: Classical Variation", moves: 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5' },
  { eco: 'C43', name: "Petrov's Defense: Steinitz Attack", moves: 'e4 e5 Nf3 Nf6 d4' },
  { eco: 'C44', name: 'Scotch Game', moves: 'e4 e5 Nf3 Nc6 d4' },
  { eco: 'C44', name: 'Ponziani Opening', moves: 'e4 e5 Nf3 Nc6 c3' },
  { eco: 'C44', name: 'Scotch Gambit', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4' },
  { eco: 'C45', name: 'Scotch Game: Classical Variation', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5' },
  { eco: 'C45', name: 'Scotch Game: Schmidt Variation', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6' },
  { eco: 'C46', name: 'Three Knights Opening', moves: 'e4 e5 Nf3 Nc6 Nc3' },
  { eco: 'C47', name: 'Four Knights Game', moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6' },
  { eco: 'C47', name: 'Four Knights Game: Scotch Variation', moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6 d4' },
  { eco: 'C48', name: 'Four Knights Game: Spanish Variation', moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5' },
  { eco: 'C49', name: 'Four Knights Game: Symmetrical Variation', moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4' },
  { eco: 'C50', name: 'Italian Game', moves: 'e4 e5 Nf3 Nc6 Bc4' },
  { eco: 'C50', name: 'Giuoco Pianissimo', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6' },
  { eco: 'C51', name: 'Evans Gambit', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4' },
  { eco: 'C52', name: 'Evans Gambit Accepted', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3' },
  { eco: 'C53', name: 'Giuoco Piano', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3' },
  { eco: 'C54', name: 'Giuoco Piano: Classical Main Line', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+' },
  { eco: 'C55', name: 'Two Knights Defense', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6' },
  { eco: 'C57', name: 'Fried Liver Attack', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7' },
  { eco: 'C57', name: 'Traxler Counterattack', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5' },
  { eco: 'C58', name: 'Two Knights Defense: Polerio Defense', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5' },
  { eco: 'C60', name: 'Ruy Lopez (Spanish Opening)', moves: 'e4 e5 Nf3 Nc6 Bb5' },
  { eco: 'C62', name: 'Ruy Lopez: Old Steinitz Defense', moves: 'e4 e5 Nf3 Nc6 Bb5 d6' },
  { eco: 'C63', name: 'Ruy Lopez: Schliemann Defense', moves: 'e4 e5 Nf3 Nc6 Bb5 f5' },
  { eco: 'C65', name: 'Ruy Lopez: Berlin Defense', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6' },
  { eco: 'C67', name: 'Ruy Lopez: Berlin Defense, Rio de Janeiro / Endgame', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8' },
  { eco: 'C68', name: 'Ruy Lopez: Exchange Variation', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6' },
  { eco: 'C70', name: 'Ruy Lopez: Morphy Defense', moves: 'e4 e5 Nf3 Nc6 Bb5 a6' },
  { eco: 'C78', name: 'Ruy Lopez: Archangel Variation', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O b5 Bb3 Bb7' },
  { eco: 'C80', name: 'Ruy Lopez: Open Variation', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4' },
  { eco: 'C84', name: 'Ruy Lopez: Closed', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7' },
  { eco: 'C88', name: 'Ruy Lopez: Anti-Marshall', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4' },
  { eco: 'C89', name: 'Ruy Lopez: Marshall Attack', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5' },
  { eco: 'C92', name: 'Ruy Lopez: Closed, Zaitsev / Main Line', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3' },
  { eco: 'C95', name: 'Ruy Lopez: Closed, Breyer Variation', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8' },

  { eco: 'A00', name: 'Barnes Opening', moves: 'f3' },
  { eco: 'A00', name: "Barnes Opening: Fool's Mate", moves: 'f3 e5 g4 Qh4#' },
  // ── ECO D: Closed Games (QGD, QGA, Slav, Semi-Slav, Grünfeld, London) ──
  { eco: 'D00', name: 'Closed Game', moves: 'd4 d5' },
  { eco: 'D00', name: 'Blackmar-Diemer Gambit', moves: 'd4 d5 e4 dxe4 Nc3 Nf6 f3' },
  { eco: 'D02', name: 'London System', moves: 'd4 d5 Nf3 Nf6 Bf4' },
  { eco: 'D02', name: 'London System (Immediate)', moves: 'd4 d5 Bf4' },
  { eco: 'D05', name: 'Colle System (vs d5)', moves: 'd4 d5 Nf3 Nf6 e3 e6 Bd3' },
  { eco: 'D06', name: "Queen's Gambit", moves: 'd4 d5 c4' },
  { eco: 'D07', name: 'Chigorin Defense', moves: 'd4 d5 c4 Nc6' },
  { eco: 'D08', name: 'Albin Countergambit', moves: 'd4 d5 c4 e5' },
  { eco: 'D10', name: 'Slav Defense', moves: 'd4 d5 c4 c6' },
  { eco: 'D11', name: 'Slav Defense: Quiet Variation', moves: 'd4 d5 c4 c6 Nf3 Nf6 e3' },
  { eco: 'D13', name: 'Slav Defense: Exchange Variation', moves: 'd4 d5 c4 c6 cxd5 cxd5' },
  { eco: 'D15', name: 'Slav Defense: Main Line', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3' },
  { eco: 'D17', name: 'Slav Defense: Czech Variation', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5' },
  { eco: 'D20', name: "Queen's Gambit Accepted", moves: 'd4 d5 c4 dxc4' },
  { eco: 'D21', name: "Queen's Gambit Accepted: Normal Variation", moves: 'd4 d5 c4 dxc4 Nf3 Nf6' },
  { eco: 'D27', name: "Queen's Gambit Accepted: Classical Main Line", moves: 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6' },
  { eco: 'D30', name: "Queen's Gambit Declined", moves: 'd4 d5 c4 e6' },
  { eco: 'D31', name: "Queen's Gambit Declined: Noteboom / Semi-Slav Setup", moves: 'd4 d5 c4 e6 Nc3' },
  { eco: 'D32', name: 'Tarrasch Defense', moves: 'd4 d5 c4 e6 Nc3 c5' },
  { eco: 'D35', name: "Queen's Gambit Declined: Exchange Variation", moves: 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5' },
  { eco: 'D37', name: "Queen's Gambit Declined: Three Knights", moves: 'd4 d5 c4 e6 Nc3 Nf6 Nf3' },
  { eco: 'D38', name: "Queen's Gambit Declined: Ragozin Defense", moves: 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4' },
  { eco: 'D43', name: 'Semi-Slav Defense', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6' },
  { eco: 'D44', name: 'Semi-Slav Defense: Botvinnik Variation', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4' },
  { eco: 'D45', name: 'Semi-Slav Defense: Anti-Meran', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3' },
  { eco: 'D47', name: 'Semi-Slav Defense: Meran Variation', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5' },
  { eco: 'D52', name: "Queen's Gambit Declined: Cambridge Springs Defense", moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5' },
  { eco: 'D53', name: "Queen's Gambit Declined: Orthodox / Modern", moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7' },
  { eco: 'D58', name: "Queen's Gambit Declined: Tartakower Defense", moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6' },
  { eco: 'D63', name: "Queen's Gambit Declined: Orthodox Defense", moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7' },
  { eco: 'D70', name: 'Neo-Grünfeld Defense', moves: 'd4 Nf6 c4 g6 g3 d5' },
  { eco: 'D80', name: 'Grünfeld Defense', moves: 'd4 Nf6 c4 g6 Nc3 d5' },
  { eco: 'D85', name: 'Grünfeld Defense: Exchange Variation', moves: 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7' },
  { eco: 'D90', name: 'Grünfeld Defense: Three Knights', moves: 'd4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7' },
  { eco: 'D97', name: 'Grünfeld Defense: Russian System', moves: 'd4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3' },
  { eco: 'D92', name: 'Grünfeld Defense: Three Knights, 5.Bf4', moves: 'd4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Bf4 O-O' },

  // ── ECO E: Indian Defenses (Catalan, Bogo-Indian, Queen's Indian, Nimzo-Indian, King's Indian) ──
  { eco: 'E00', name: 'Catalan Opening', moves: 'd4 Nf6 c4 e6 g3' },
  { eco: 'E04', name: 'Catalan Opening: Open Variation', moves: 'd4 Nf6 c4 e6 g3 d5 Bg2 dxc4' },
  { eco: 'E06', name: 'Catalan Opening: Closed Variation', moves: 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O' },
  { eco: 'E11', name: 'Bogo-Indian Defense', moves: 'd4 Nf6 c4 e6 Nf3 Bb4+' },
  { eco: 'E12', name: "Queen's Indian Defense", moves: 'd4 Nf6 c4 e6 Nf3 b6' },
  { eco: 'E15', name: "Queen's Indian Defense: Fianchetto Variation", moves: 'd4 Nf6 c4 e6 Nf3 b6 g3' },
  { eco: 'E17', name: "Queen's Indian Defense: Classical Variation", moves: 'd4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7' },
  { eco: 'E20', name: 'Nimzo-Indian Defense', moves: 'd4 Nf6 c4 e6 Nc3 Bb4' },
  { eco: 'E21', name: 'Nimzo-Indian Defense: Three Knights Variation', moves: 'd4 Nf6 c4 e6 Nc3 Bb4 Nf3' },
  { eco: 'E24', name: 'Nimzo-Indian Defense: Sämisch Variation', moves: 'd4 Nf6 c4 e6 Nc3 Bb4 a3' },
  { eco: 'E32', name: 'Nimzo-Indian Defense: Classical Variation', moves: 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2' },
  { eco: 'E41', name: 'Nimzo-Indian Defense: Huebner Variation', moves: 'd4 Nf6 c4 e6 Nc3 Bb4 e3 c5' },
  { eco: 'E46', name: 'Nimzo-Indian Defense: Rubinstein Variation', moves: 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O' },
  { eco: 'E54', name: 'Nimzo-Indian Defense: Gligoric System', moves: 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Nf3 d5 Bd3 c5 O-O dxc4 Bxc4' },
  { eco: 'E60', name: "King's Indian Defense", moves: 'd4 Nf6 c4 g6' },
  { eco: 'E61', name: "King's Indian Defense: Normal", moves: 'd4 Nf6 c4 g6 Nc3 Bg7' },
  { eco: 'E62', name: "King's Indian Defense: Fianchetto Variation", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 Nf3 d6 g3' },
  { eco: 'E70', name: "King's Indian Defense: Normal Variation", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6' },
  { eco: 'E73', name: "King's Indian Defense: Averbakh Variation", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5' },
  { eco: 'E76', name: "King's Indian Defense: Four Pawns Attack", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4' },
  { eco: 'E80', name: "King's Indian Defense: Sämisch Variation", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3' },
  { eco: 'E91', name: "King's Indian Defense: Classical Variation", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2' },
  { eco: 'E92', name: "King's Indian Defense: Petrosian Variation", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 d5' },
  { eco: 'E97', name: "King's Indian Defense: Mar del Plata Variation", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7' },
];

function stripMove(san) {
  return san.replace(/[+#!?]+$/g, '');
}

// Precompute prefix trie keyed by stripped SAN move tokens.
const TRIE_ROOT = { children: new Map(), match: null };

for (const entry of OPENINGS) {
  const tokens = entry.moves.split(' ');
  let node = TRIE_ROOT;
  for (const raw of tokens) {
    const move = stripMove(raw);
    let next = node.children.get(move);
    if (!next) {
      next = { children: new Map(), match: null };
      node.children.set(move, next);
    }
    node = next;
  }
  node.match = { eco: entry.eco, name: entry.name, ply: tokens.length };
}

/**
 * Find the longest OPENINGS line that is a prefix of sanMoves.
 * Strips check/mate symbols (+, #) and annotation glyphs (!, ?) when comparing.
 * @param {string[]} sanMoves
 * @returns {{ eco: string, name: string, ply: number } | null}
 */
export function identifyOpening(sanMoves) {
  if (!Array.isArray(sanMoves) || sanMoves.length === 0) return null;
  let node = TRIE_ROOT;
  let best = null;
  for (let i = 0; i < sanMoves.length; i++) {
    const key = stripMove(String(sanMoves[i]).trim());
    const next = node.children.get(key);
    if (!next) break;
    node = next;
    if (node.match) best = node.match;
  }
  return best ? { ...best } : null;
}

export const SAMPLE_GAMES = [
  {
    title: 'Morphy vs. Duke of Brunswick & Count Isouard (Opera Game, 1858)',
    pgn: `[Event "Paris Opera"]
[Site "Paris FRA"]
[Date "1858.??.??"]
[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7
8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7
14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
  },
  {
    title: 'Anderssen vs. Kieseritzky (Immortal Game, 1851)',
    pgn: `[Event "London (casual)"]
[Site "London ENG"]
[Date "1851.06.21"]
[White "Adolf Anderssen"]
[Black "Lionel Kieseritzky"]
[Result "1-0"]

1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5
8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8
15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6
21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0`,
  },
  {
    title: 'Anderssen vs. Dufresne (Evergreen Game, 1852)',
    pgn: `[Event "Berlin (casual)"]
[Site "Berlin GER"]
[Date "1852.??.??"]
[White "Adolf Anderssen"]
[Black "Jean Dufresne"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O d3
8. Qb3 Qf6 9. e5 Qg6 10. Re1 Nge7 11. Ba3 b5 12. Qxb5 Rb8 13. Qa4 Bb6
14. Nbd2 Bb7 15. Ne4 Qf5 16. Bxd3 Qh5 17. Nf6+ gxf6 18. exf6 Rg8 19. Rad1 Qxf3
20. Rxe7+ Nxe7 21. Qxd7+ Kxd7 22. Bf5+ Ke8 23. Bd7+ Kf8 24. Bxe7# 1-0`,
  },
  {
    title: 'Donald Byrne vs. Bobby Fischer (Game of the Century, 1956)',
    pgn: `[Event "Third Rosenwald Trophy"]
[Site "New York, NY USA"]
[Date "1956.10.17"]
[White "Donald Byrne"]
[Black "Robert James Fischer"]
[Result "0-1"]

1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6
8. e4 Nbd7 9. Rd1 Nb6 10. Qc5 Bg4 11. Bg5 Na4 12. Qa3 Nxc3 13. bxc3 Nxe4
14. Bxe7 Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1 Be6 18. Bxb6 Bxc4+ 19. Kg1 Ne2+
20. Kf1 Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6 24. Qb4 Ra4 25. Qxb6 Nxd1
26. h3 Rxa2 27. Kh2 Nxf2 28. Re1 Rxe1 29. Qd8+ Bf8 30. Nxe1 Bd5 31. Nf3 Ne4
32. Qb8 b5 33. h4 h5 34. Ne5 Kg7 35. Kg1 Bc5+ 36. Kf1 Ng3+ 37. Ke1 Bb4+
38. Kd1 Bb3+ 39. Kc1 Ne2+ 40. Kb1 Nc3+ 41. Kc1 Rc2# 0-1`,
  },
  {
    title: "Kasparov vs. Topalov (Wijk aan Zee, 1999)",
    pgn: `[Event "Hoogovens Group A"]
[Site "Wijk aan Zee NED"]
[Date "1999.01.20"]
[White "Garry Kasparov"]
[Black "Veselin Topalov"]
[Result "1-0"]

1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 Bg7 5. Qd2 c6 6. f3 b5 7. Nge2 Nbd7
8. Bh6 Bxh6 9. Qxh6 Bb7 10. a3 e5 11. O-O-O Qe7 12. Kb1 a6 13. Nc1 O-O-O
14. Nb3 exd4 15. Rxd4 c5 16. Rd1 Nb6 17. g3 Kb8 18. Na5 Ba8 19. Bh3 d5
20. Qf4+ Ka7 21. Rhe1 d4 22. Nd5 Nbxd5 23. exd5 Qd6 24. Rxd4 cxd4 25. Re7+ Kb6
26. Qxd4+ Kxa5 27. b4+ Ka4 28. Qc3 Qxd5 29. Ra7 Bb7 30. Rxb7 Qc4 31. Qxf6 Kxa3
32. Qxa6+ Kxb4 33. c3+ Kxc3 34. Qa1+ Kd2 35. Qb2+ Kd1 36. Bf1 Rd2 37. Rd7 Rxd7
38. Bxc4 bxc4 39. Qxh8 Rd3 40. Qa8 c3 41. Qa4+ Ke1 42. f4 f5 43. Kc1 Rd2
44. Qa7 1-0`,
  },
];
