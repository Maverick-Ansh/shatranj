// Legendary games. Moves are historical facts (public domain); every note is written for Shatranj.
// notes key: '12.' = White's 12th move, '12...' = Black's 12th move.
// A note starting with '!' is a "guess the move" moment for the hero side.
export const GAMES = [
  {
    id: 'opera', title: 'The Opera Game', white: 'Paul Morphy', black: 'Duke Karl & Count Isouard', year: 1858, event: 'Paris Opera House', result: '1-0', hero: 'w',
    theme: 'Development beats material',
    story: 'Morphy played this during a performance of The Barber of Seville, against two noblemen consulting together. It is the most-taught game in history because every white move follows one rule: bring a new piece into the fight, with tempo, before the opponent can untangle.',
    pgn: '1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8#',
    notes: {
      '3...': 'Bg4 pins the knight but this bishop will soon be traded for nothing. Giving up the bishop pair this early is a positional concession.',
      '4.': 'dxe5 opens the d-file. Morphy wants open lines, because open lines favour the side that develops faster.',
      '6.': '!Bc4. Develop with a threat. Qxf7 is now mate, so Black must spend a move defending instead of developing.',
      '7.': '!Qb3. A double attack: f7 and b7 are both hit. The queen is active, and Black is again forced to react.',
      '7...': 'Qe7 guards f7. If 8.Qxb7 then Qb4+ forces the queens off. Morphy will not trade his attack for a pawn.',
      '8.': '!Nc3. The key moment of the game. Morphy declines the pawn and develops. Capablanca: in the opening, a tempo is worth more than a pawn when the enemy king is in the centre.',
      '9.': '!Bg5. Pin the f6 knight against the queen. Now Black\'s best defender cannot move.',
      '10.': '!Nxb5. A piece sacrifice to tear open the a4-e8 diagonal. Black\'s king never castles.',
      '12.': '!O-O-O. Castling with an attack: the rook lands on d1 and hits the pinned knight on d7 a second time.',
      '13.': '!Rxd7. Remove the defender and keep the initiative. The other rook comes next.',
      '14.': '!Rd1. Every white piece is now in play. Black has only a queen, a knight and a king that has never moved.',
      '16.': '!Qb8+. The queen sacrifice deflects the d7 knight. The Bg5 already controls d8, so the rook will deliver mate.',
      '17.': 'Rd8#. Mate with the last two pieces: rook and bishop. Count Black\'s pieces still on their starting squares: rook h8 and bishop f8 never moved.'
    }
  },
  {
    id: 'immortal', title: 'The Immortal Game', white: 'Adolf Anderssen', black: 'Lionel Kieseritzky', year: 1851, event: 'London (casual)', result: '1-0', hero: 'w',
    theme: 'Sacrifice everything for the king',
    story: 'Anderssen gives away a bishop, both rooks and his queen, and mates with three minor pieces. It is the soul of the Romantic era: activity and king attack outweigh any amount of material.',
    pgn: '1.e4 e5 2.f4 exf4 3.Bc4 Qh4+ 4.Kf1 b5 5.Bxb5 Nf6 6.Nf3 Qh6 7.d3 Nh5 8.Nh4 Qg5 9.Nf5 c6 10.g4 Nf6 11.Rg1 cxb5 12.h4 Qg6 13.h5 Qg5 14.Qf3 Ng8 15.Bxf4 Qf6 16.Nc3 Bc5 17.Nd5 Qxb2 18.Bd6 Bxg1 19.e5 Qxa1+ 20.Ke2 Na6 21.Nxg7+ Kd8 22.Qf6+ Nxf6 23.Be7#',
    notes: {
      '2.': 'The King\'s Gambit. White offers a pawn to pull Black\'s e-pawn away from the centre and open the f-file.',
      '3...': 'Qh4+ forces Kf1. White loses the right to castle, but the black queen will be chased around for the rest of the game.',
      '10.': '!g4. Gain space with tempo. Each pawn move kicks a black piece backwards.',
      '11.': '!Rg1. Anderssen leaves the bishop on b5 hanging. He would rather have a rook ready for the g-file than save a piece.',
      '15.': '!Bxf4. Win back the pawn and develop with a threat to Black\'s queen.',
      '17.': '!Nd5. A centralised knight attacks the queen and c7. Anderssen ignores the threat to b2 and the rook behind it.',
      '18.': '!Bd6. The immortal move. Both rooks are offered. The bishop cuts the f8 square off from the black king and prepares Be7.',
      '19.': '!e5. A quiet move with a huge point: it blocks the long diagonal so the black queen can never return to defend g7.',
      '21.': '!Nxg7+. The knight checks and takes away the escape square.',
      '22.': '!Qf6+. The queen sacrifice deflects the g8 knight from guarding e7.',
      '23.': 'Be7#. Bishop, two knights. Black still has a queen, two rooks and a bishop, none of them able to help the king.'
    }
  },
  {
    id: 'evergreen', title: 'The Evergreen Game', white: 'Adolf Anderssen', black: 'Jean Dufresne', year: 1852, event: 'Berlin', result: '1-0', hero: 'w',
    theme: 'Open lines, then double check',
    story: 'Anderssen gambits a pawn, opens every file towards the black king and ends with a sequence of checks that has stayed "evergreen" for 170 years.',
    pgn: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O d3 8.Qb3 Qf6 9.e5 Qg6 10.Re1 Nge7 11.Ba3 b5 12.Qxb5 Rb8 13.Qa4 Bb6 14.Nbd2 Bb7 15.Ne4 Qf5 16.Bxd3 Qh5 17.Nf6+ gxf6 18.exf6 Rg8 19.Rad1 Qxf3 20.Rxe7+ Nxe7 21.Qxd7+ Kxd7 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7#',
    notes: {
      '4.': 'The Evans Gambit. A pawn is given so that c3 and d4 can build a centre with tempo against the bishop.',
      '7.': '!O-O. Castle first. Development and king safety before grabbing back pawns.',
      '9.': '!e5. Gain space and kick the queen. The e5 pawn also takes f6 away from the black knight.',
      '11.': '!Ba3. The bishop on the a3-f8 diagonal stops Black from ever castling kingside.',
      '15.': '!Ne4. The knight heads for f6 and d6. All white pieces point at the centre-stuck king.',
      '17.': '!Nf6+. A knight sacrifice that opens the g-file and drives a pawn to f6.',
      '19.': '!Rad1. The famous quiet move. Black threatens mate on g2, but Anderssen brings his last piece first. Every move from here is check.',
      '20.': '!Rxe7+. Remove the knight that guards d5 and d7.',
      '21.': '!Qxd7+. The queen is given to drag the king onto the d-file.',
      '22.': '!Bf5+. Double check from the bishop and the d1 rook. The king must move.',
      '24.': 'Bxe7#. The a3 bishop, waiting since move 11, gives the final blow.'
    }
  },
  {
    id: 'century', title: 'The Game of the Century', white: 'Donald Byrne', black: 'Bobby Fischer', year: 1956, event: 'Rosenwald Memorial, New York', result: '0-1', hero: 'b',
    theme: 'The queen sacrifice and the windmill',
    story: 'Fischer was 13. He gives up his queen on move 17 and receives a rook, two bishops and a knight in return, then hunts the white king with the minor pieces. Fischer later included the ideas in his own teaching: punish a lag in development at once.',
    pgn: '1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O 5.Bf4 d5 6.Qb3 dxc4 7.Qxc4 c6 8.e4 Nbd7 9.Rd1 Nb6 10.Qc5 Bg4 11.Bg5 Na4 12.Qa3 Nxc3 13.bxc3 Nxe4 14.Bxe7 Qb6 15.Bc4 Nxc3 16.Bc5 Rfe8+ 17.Kf1 Be6 18.Bxb6 Bxc4+ 19.Kg1 Ne2+ 20.Kf1 Nxd4+ 21.Kg1 Ne2+ 22.Kf1 Nc3+ 23.Kg1 axb6 24.Qb4 Ra4 25.Qxb6 Nxd1 26.h3 Rxa2 27.Kh2 Nxf2 28.Re1 Rxe1 29.Qd8+ Bf8 30.Nxe1 Bd5 31.Nf3 Ne4 32.Qb8 b5 33.h4 h5 34.Ne5 Kg7 35.Kg1 Bc5+ 36.Kf1 Ng3+ 37.Ke1 Bb4+ 38.Kd1 Bb3+ 39.Kc1 Ne2+ 40.Kb1 Nc3+ 41.Kc1 Rc2#',
    notes: {
      '6.': 'Byrne moves his queen twice early. White\'s king is still in the centre on move 11: Fischer will make him pay.',
      '11...': '!Na4. A stunning knight offer. If 12.Nxa4 Nxe4, the white queen and the e7 pawn are both under fire and the white king is stuck on e1.',
      '13...': '!Nxe4. The second knight jumps in. Black opens the e-file toward the uncastled king.',
      '17...': '!Be6. The move of the century. Fischer leaves his queen hanging. In exchange he gets a deadly series of discovered checks.',
      '18...': '!Bxc4+. The windmill begins: bishop check, then knight checks, picking up material each turn.',
      '19...': '!Ne2+. Knight check, the king must step back.',
      '20...': '!Nxd4+. The knight collects a pawn and returns to the attack.',
      '22...': '!Nc3+. Knight and bishop coordinate. Now the rook on d1 is attacked too.',
      '25...': 'Nxd1. Black has rook, two bishops and knight for the queen. More importantly every black piece works together.',
      '41...': 'Rc2#. The minor pieces and one rook mate the king that never found shelter.'
    }
  },
  {
    id: 'kasparov-topalov', title: 'Kasparov\'s Immortal', white: 'Garry Kasparov', black: 'Veselin Topalov', year: 1999, event: 'Wijk aan Zee', result: '1-0', hero: 'w',
    theme: 'Calculate deep, drag the king out',
    story: 'Kasparov sacrifices a rook on move 24 and calculates a king hunt that drives Topalov\'s king from b8 all the way to d1. Kasparov wrote about this game at length in his own annotations: the combination needed a vision fifteen moves deep.',
    pgn: '1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 Bg7 5.Qd2 c6 6.f3 b5 7.Nge2 Nbd7 8.Bh6 Bxh6 9.Qxh6 Bb7 10.a3 e5 11.O-O-O Qe7 12.Kb1 a6 13.Nc1 O-O-O 14.Nb3 exd4 15.Rxd4 c5 16.Rd1 Nb6 17.g3 Kb8 18.Na5 Ba8 19.Bh3 d5 20.Qf4+ Ka7 21.Rhe1 d4 22.Nd5 Nbxd5 23.exd5 Qd6 24.Rxd4 cxd4 25.Re7+ Kb6 26.Qxd4+ Kxa5 27.b4+ Ka4 28.Qc3 Qxd5 29.Ra7 Bb7 30.Rxb7 Qc4 31.Qxf6 Kxa3 32.Qxa6+ Kxb4 33.c3+ Kxc3 34.Qa1+ Kd2 35.Qb2+ Kd1 36.Bf1 Rd2 37.Rd7 Rxd7 38.Bxc4 bxc4 39.Qxh8 Rd3 40.Qa8 c3 41.Qa4+ Ke1 42.f4 f5 43.Kc1 Rd2 44.Qa7',
    notes: {
      '8.': 'Bh6 trades Black\'s best defender, the fianchetto bishop.',
      '18.': '!Na5. The knight burrows into the queenside, next to the black king.',
      '20.': '!Qf4+. The queen swings across to attack along the b8-h2 diagonal and drives the king to a7.',
      '24.': '!Rxd4. The rook sacrifice. If Black takes, the king is dragged forward by force.',
      '25.': '!Re7+. Check on the 7th rank: the king must walk into the open.',
      '26.': '!Qxd4+. The queen joins with check, winning back material and chasing the king to a5.',
      '27.': '!b4+. A pawn check pushes the king further up the board.',
      '28.': '!Qc3. A quiet queen move that threatens mate on b3. Kasparov has calculated all of this from move 24.',
      '29.': '!Ra7. The rook switches to the a-file. The bishop on a8 is attacked and the a-pawn will fall.',
      '31.': '!Qxf6. Grab the knight. Black\'s king is helpless on a3, far from any defender.',
      '33.': '!c3+. Another pawn check: the king is herded onto the c3, d2, d1 squares.',
      '36.': '!Bf1. Defend c4 and threaten to take the queen. White wins it back by force.',
      '37.': '!Rd7. Deflect the black rook. After the exchanges White is a full queen up in the endgame.'
    }
  },
  {
    id: 'reti-tartakower', title: 'The 11-Move Miniature', white: 'Richard Réti', black: 'Savielly Tartakower', year: 1910, event: 'Vienna (casual)', result: '1-0', hero: 'w',
    theme: 'Queen sacrifice into double check',
    story: 'A short game with a perfect pattern: queenside castling puts a rook on the d-file, the queen is sacrificed, and a double check ends the game. Every club player should recognise this pattern instantly.',
    pgn: '1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Qd3 e5 6.dxe5 Qa5+ 7.Bd2 Qxe5 8.O-O-O Nxe4 9.Qd8+ Kxd8 10.Bg5+ Kc7 11.Bd8#',
    notes: {
      '8.': '!O-O-O. Castling puts the rook on the d-file, behind the queen. White leaves the knight on e4 en prise.',
      '8...': 'Nxe4? Greed. Black takes the knight and misses the threat on d8.',
      '9.': '!Qd8+. The queen sacrifice drags the king onto the d-file.',
      '10.': '!Bg5+. Double check: bishop and rook. The king must move, and it has only c7 and e8.',
      '11.': 'Bd8#. The bishop lands on d8, covering c7\'s neighbours while the rook guards the d-file.'
    }
  },
  {
    id: 'lasker-thomas', title: 'The King Hunt', white: 'Edward Lasker', black: 'George Alan Thomas', year: 1912, event: 'London (casual)', result: '1-0', hero: 'w',
    theme: 'Queen sacrifice, king dragged to g1',
    story: 'White sacrifices the queen on h7 and drives the black king through eight squares, from g8 to g1, where a king move delivers mate.',
    pgn: '1.d4 e6 2.Nf3 f5 3.Nc3 Nf6 4.Bg5 Be7 5.Bxf6 Bxf6 6.e4 fxe4 7.Nxe4 b6 8.Ne5 O-O 9.Bd3 Bb7 10.Qh5 Qe7 11.Qxh7+ Kxh7 12.Nxf6+ Kh6 13.Neg4+ Kg5 14.h4+ Kf4 15.g3+ Kf3 16.Be2+ Kg2 17.Rh2+ Kg1 18.Kd2#',
    notes: {
      '10.': 'Qh5 aims at h7. The knights on e4 and e5 are ready to join.',
      '11.': '!Qxh7+. The queen sacrifice. The king is forced out of its shelter.',
      '12.': '!Nxf6+. Double check from the knight and the d3 bishop.',
      '13.': '!Neg4+. Each check pushes the king further up the board.',
      '14.': '!h4+. Even pawns join the hunt.',
      '15.': '!g3+. The king is driven to f3, deep in White\'s camp.',
      '16.': '!Be2+',
      '17.': '!Rh2+. The king reaches g1, its own starting corner on the white side.',
      '18.': '!Kd2#. A king move delivers mate: the discovered check from the a1 rook along the first rank. (O-O-O# would also have mated.)'
    }
  },
  {
    id: 'steinitz', title: 'The Rook That Cannot Be Taken', white: 'Wilhelm Steinitz', black: 'Curt von Bardeleben', year: 1895, event: 'Hastings', result: '1-0', hero: 'w',
    theme: 'Pawn break, outpost, unstoppable rook',
    story: 'Steinitz, the first world champion and the father of positional chess, shows that he could attack too. Von Bardeleben left the hall instead of resigning. Steinitz then showed the audience a forced mate in ten.',
    pgn: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Nc3 d5 8.exd5 Nxd5 9.O-O Be6 10.Bg5 Be7 11.Bxd5 Bxd5 12.Nxd5 Qxd5 13.Bxe7 Nxe7 14.Re1 f6 15.Qe2 Qd7 16.Rac1 c6 17.d5 cxd5 18.Nd4 Kf7 19.Ne6 Rhc8 20.Qg4 g6 21.Ng5+ Ke8 22.Rxe7+ Kf8 23.Rf7+ Kg8 24.Rg7+ Kh8 25.Rxh7+',
    notes: {
      '14.': 'Re1 pins the knight on e7 to the king, which still has not castled. Steinitz\'s principle: attack where the opponent is weak.',
      '17.': '!d5. A pawn sacrifice to clear d4 for the knight and keep the e-file open.',
      '18.': '!Nd4. The knight heads for e6, a perfect outpost next to the king.',
      '19.': '!Ne6',
      '20.': '!Qg4. The queen threatens mate on g7 and joins the knight.',
      '21.': '!Ng5+',
      '22.': '!Rxe7+. The famous rook. If Black captures it with queen or king, White mates or wins the queen. Every white piece is hanging, yet none can be taken.',
      '23.': '!Rf7+. The rook keeps checking, the "desperado" that cannot be captured.',
      '25.': 'Rxh7+. Von Bardeleben walked out. After 25...Kg8 26.Rg7+ Kh8 27.Qh4+ Kxg7 28.Qh7+ the mate is forced.'
    }
  },
  {
    id: 'rubinstein', title: 'Rubinstein\'s Immortal', white: 'Gersz Rotlewi', black: 'Akiba Rubinstein', year: 1907, event: 'Łódź', result: '0-1', hero: 'b',
    theme: 'Bishops on the long diagonals',
    story: 'Rubinstein lines up two bishops at the white king and breaks through with sacrifices of a queen and a rook. Every sacrifice opens a diagonal for a bishop.',
    pgn: '1.d4 d5 2.Nf3 e6 3.e3 c5 4.c4 Nc6 5.Nc3 Nf6 6.dxc5 Bxc5 7.a3 a6 8.b4 Bd6 9.Bb2 O-O 10.Qd2 Qe7 11.Bd3 dxc4 12.Bxc4 b5 13.Bd3 Rd8 14.Qe2 Bb7 15.O-O Ne5 16.Nxe5 Bxe5 17.f4 Bc7 18.e4 Rac8 19.e5 Bb6+ 20.Kh1 Ng4 21.Be4 Qh4 22.g3 Rxc3 23.gxh4 Rd2 24.Qxd2 Bxe4+ 25.Qg2 Rh3',
    notes: {
      '13...': 'Rd8. Rooks to the open file, before anything else.',
      '15...': '!Ne5. Trade a white attacker and free the bishop on b7.',
      '19...': '!Bb6+. Now both black bishops point at the white king: b7 at g2 and b6 at g1.',
      '20...': '!Ng4. Threat: Qh4 and Qxh2 mate. The knight also clears the f6 square.',
      '21...': '!Qh4. The queen offers herself. 22.Bxb7 would lose to Rxc3.',
      '22...': '!Rxc3. The queen is hanging and Rubinstein ignores it. The rook removes the c3 knight that blocks the long diagonal.',
      '23...': '!Rd2. Unbelievable: a second rook offer, deflecting the white queen from e2. Every capture loses.',
      '24...': '!Bxe4+. The long diagonal is open.',
      '25...': 'Rh3. Mate on h2 cannot be stopped. White resigned.'
    }
  },
  {
    id: 'fischer-spassky6', title: 'Fischer\'s Symphony', white: 'Bobby Fischer', black: 'Boris Spassky', year: 1972, event: 'World Championship, Reykjavík, game 6', result: '1-0', hero: 'w',
    theme: 'Hanging pawns, the bad bishop, the f-pawn',
    story: 'Fischer, a lifelong 1.e4 player, opened 1.c4 for the first time in a serious game. He beat the world champion with pure strategy. Spassky himself stood and applauded at the end.',
    pgn: '1.c4 e6 2.Nf3 d5 3.d4 Nf6 4.Nc3 Be7 5.Bg5 O-O 6.e3 h6 7.Bh4 b6 8.cxd5 Nxd5 9.Bxe7 Qxe7 10.Nxd5 exd5 11.Rc1 Be6 12.Qa4 c5 13.Qa3 Rc8 14.Bb5 a6 15.dxc5 bxc5 16.O-O Ra7 17.Be2 Nd7 18.Nd4 Qf8 19.Nxe6 fxe6 20.e4 d4 21.f4 Qe7 22.e5 Rb8 23.Bc4 Kh8 24.Qh3 Nf8 25.b3 a5 26.f5 exf5 27.Rxf5 Nh7 28.Rcf1 Qd8 29.Qg3 Re7 30.h4 Rbb7 31.e6 Rbc7 32.Qe5 Qe8 33.a4 Qd8 34.R1f2 Qe8 35.R2f3 Qd8 36.Bd3 Qe8 37.Qe4 Nf6 38.Rxf6 gxf6 39.Rxf6 Kg8 40.Bc4 Kh8 41.Qf4',
    notes: {
      '1.': 'c4, a shock. Fischer prepared a quiet positional battle instead of the sharp lines Spassky expected.',
      '12.': '!Qa4. Pressure on a7 and c6 provokes ...c5, creating the "hanging pawns" on c5 and d5.',
      '14.': '!Bb5. Provoke ...a6 to weaken the queenside dark squares.',
      '15.': '!dxc5. Now Black has hanging pawns: strong if they advance together, weak if they are blockaded.',
      '19.': '!Nxe6. Remove the bishop. Black gets a pawn on e6 that blocks his own position.',
      '20.': '!e4. Attack the pawns. After ...d4 Black has a protected passer, but the white bishop and f-pawn now rule the kingside.',
      '22.': '!e5. Fix the black pawns and gain space. The knight on d7 has no good square.',
      '23.': 'Bc4 puts the bishop on its best diagonal, hitting e6 and g8.',
      '26.': '!f5. The f-pawn break. Files open on the kingside where White has more pieces.',
      '31.': '!e6. The pawn reaches the sixth rank and splits Black in two.',
      '38.': '!Rxf6. An exchange sacrifice that rips away the king\'s last defender.',
      '41.': 'Qf4. Mate threats on f8 and the e7 rook cannot be met. Spassky resigned and applauded.'
    }
  },
  {
    id: 'botvinnik-capa', title: 'Botvinnik\'s Bishop', white: 'Mikhail Botvinnik', black: 'José Raúl Capablanca', year: 1938, event: 'AVRO, Netherlands', result: '1-0', hero: 'w',
    theme: 'Central pawn mass, then a quiet sacrifice',
    story: 'A future world champion beats a former one. Botvinnik builds a pawn centre, rolls it forward and finishes with a bishop sacrifice that Capablanca could not stop. Botvinnik\'s training method, studying model games in depth, made games like this a textbook.',
    pgn: '1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.e3 d5 5.a3 Bxc3+ 6.bxc3 c5 7.cxd5 exd5 8.Bd3 O-O 9.Ne2 b6 10.O-O Ba6 11.Bxa6 Nxa6 12.Bb2 Qd7 13.a4 Rfe8 14.Qd3 c4 15.Qc2 Nb8 16.Rae1 Nc6 17.Ng3 Na5 18.f3 Nb3 19.e4 Qxa4 20.e5 Nd7 21.Qf2 g6 22.f4 f5 23.exf6 Nxf6 24.f5 Rxe1 25.Rxe1 Re8 26.Re6 Rxe6 27.fxe6 Kg7 28.Qf4 Qe8 29.Qe5 Qe7 30.Ba3 Qxa3 31.Nh5+ gxh5 32.Qg5+ Kf8 33.Qxf6+ Kg8 34.e7 Qc1+ 35.Kf2 Qc2+ 36.Kg3 Qd3+ 37.Kh4 Qe4+ 38.Kxh5 Qe2+ 39.Kh4 Qe4+ 40.g4 Qe1+ 41.Kh5',
    notes: {
      '14...': 'c4 gains space on the queenside, but releases the tension in the centre. Now White is free to push e4.',
      '18.': '!f3. Prepare e4. Botvinnik aims all his pawns at the black king.',
      '19.': '!e4. The central break. Black wins a pawn on a4 but loses the centre.',
      '22.': '!f4. The pawn mass rolls forward.',
      '24.': '!f5. Open lines toward the black king.',
      '27.': 'Passed pawn on e6. It is supported, far advanced, and costs Black a piece to watch.',
      '30.': '!Ba3. A quiet bishop sacrifice that deflects the black queen from e7, the square in front of the pawn.',
      '31.': '!Nh5+. A second sacrifice opens the g-file for the queen.',
      '32.': '!Qg5+',
      '34.': '!e7. The pawn decides. Black can only give checks.',
      '41.': 'Kh5. The king walks to safety and the checks run out. Capablanca resigned.'
    }
  },
  {
    id: 'short-timman', title: 'The King Walk', white: 'Nigel Short', black: 'Jan Timman', year: 1991, event: 'Tilburg', result: '1-0', hero: 'w',
    theme: 'The king as an attacking piece',
    story: 'With queens and rooks on the board, Short marches his king from g1 to h6 to support a mating net. A lesson in thinking beyond rules: when the opponent is paralysed, even the king can attack.',
    pgn: '1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3 g6 5.Bc4 Nb6 6.Bb3 Bg7 7.Qe2 Nc6 8.O-O O-O 9.h3 a5 10.a4 dxe5 11.dxe5 Nd4 12.Nxd4 Qxd4 13.Re1 e6 14.Nd2 Nd5 15.Nf3 Qc5 16.Qe4 Qb4 17.Bc4 Nb6 18.b3 Nxc4 19.bxc4 Re8 20.Rd1 Qc5 21.Qh4 b6 22.Be3 Qc6 23.Bh6 Bh8 24.Rd8 Bb7 25.Rad1 Bg7 26.R8d7 Rf8 27.Bxg7 Kxg7 28.R1d4 Rae8 29.Qf6+ Kg8 30.h4 h5 31.Kh2 Rc8 32.Kg3 Rce8 33.Kf4 Bc8 34.Kg5',
    notes: {
      '23.': '!Bh6. Trade off the defender of the dark squares.',
      '24.': '!Rd8. Invade on the eighth rank.',
      '26.': '!R8d7. The rook on the seventh rank, Nimzowitsch\'s favourite square.',
      '29.': '!Qf6+. The queen sits next to the king. Black can do nothing.',
      '30.': '!h4. Fix the h5 square and prepare the king walk.',
      '31.': '!Kh2. The march begins. Black has no checks and no counterplay.',
      '32.': '!Kg3',
      '33.': '!Kf4',
      '34.': 'Kg5. Next is Kh6 and Qg7 mate. Nothing can stop it. Timman resigned.'
    }
  },
  {
    id: 'deepblue', title: 'Machine Beats Champion', white: 'Deep Blue', black: 'Garry Kasparov', year: 1997, event: 'IBM match, New York, game 6', result: '1-0', hero: 'w',
    theme: 'Know your opening theory',
    story: 'The deciding game of the first match a computer won against a world champion. Kasparov played a line he knew was dangerous, and the machine played the known knight sacrifice on e6. The lesson for humans: openings must be understood, not just memorised.',
    pgn: '1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Ng5 Ngf6 6.Bd3 e6 7.N1f3 h6 8.Nxe6 Qe7 9.O-O fxe6 10.Bg6+ Kd8 11.Bf4 b5 12.a4 Bb7 13.Re1 Nd5 14.Bg3 Kc8 15.axb5 cxb5 16.Qd3 Bc6 17.Bf5 exf5 18.Rxe7 Bxe7 19.c4',
    notes: {
      '7...': 'h6? Kasparov chose a move known to allow a strong sacrifice. Going for a risky line against a perfect calculator was a psychological mistake.',
      '8.': '!Nxe6. The knight sacrifice. Black\'s king is stuck in the centre for the rest of the game.',
      '10.': '!Bg6+. The king cannot castle and must go to d8.',
      '15.': '!axb5. Open the a-file toward the king on c8.',
      '17.': '!Bf5. Give the bishop to drag the e6 pawn away and win the queen.',
      '19.': 'c4. Every white piece is active and Black is helpless. Kasparov resigned in 19 moves, the shortest loss of his career.'
    }
  }
];
