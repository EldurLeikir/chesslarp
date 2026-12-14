// ChessLarp - larp chess: normal rules, except the house rules below.
(function () {
  "use strict";

  var PIECE_URL = "https://assets-themes.chess.com/image/ejgfv/150/";
  var START = [
    "rnbqkbnr",
    "pppppppp",
    "........",
    "........",
    "........",
    "........",
    "PPPPPPPP",
    "RNBQKBNR"
  ];
  var HINTS = [
    "Idk",
    "Always promot to a King.",
    "Have you considered sacrificing the queen?",
    "SACRIFICE THE ROOK.",
    "Mate in two moves"
  ];

  // ---- the pros ----
  var BOTS = [
    { name: "Magnus Carlsen", key: "magnus", elo: 2804, img: "mc_player.jpg", flag: "🇳🇴",
      taunts: ["I could play this blindfolded.", " Simply, simply excellent.", "Just slightly easier than my usual opponents.", "Hmm, interesting choice."] },
    { name: "Hikaru", key: "hikaru", elo: 2792, img: "hik_player.jpg", flag: "🇺🇸",
      taunts: ["I'M NOT INDIAN!", "How big is it?", "Wanna crack?", "Wow that was so hot."] },
    { name: "GothamChess", key: "gotham", elo: 2318, img: "gc_player.jpg", flag: "🇺🇸",
      taunts: ["THE ROOK!!!", "Brilliant!!!", "Watch this, chat.", "Ingibergur you larper."] },
        // ---- Season 1: No Limit to Larp ----
    { name: "Larp", key: "larp", elo: 200, img: "bot_larp.png", flag: "🇮🇸",
      taunts: ["Wait, knights move in an L??", "Is this the one where horses jump?", "I forgor my pawn existed.", "Edge pawns are OP, trust me."] },
    { name: "Martin", key: "martin", elo: 250, img: "bot_martin.png", flag: "🇮🇸",
      taunts: ["I'm just happy to be here!", "Good game! Wait, we're still playing?", "Oops. My bad, friend.", "That was on purpose! ...Probably."] },
    { name: "Addih", key: "addih", elo: 1150, img: "bot_addih.png", flag: "🇮🇸",
      taunts: ["PLAY CHESS! Alien Gambit", "Scholar's Mate speedrun, any%.", "Fork incoming. Count on it.", "Bb5?? No no. Ba3!!"] },
    { name: "Evil GothamChess", key: "evilgotham", elo: 1650, img: "bot_evilgotham.png", flag: "🇺🇸", boss: true,
      taunts: ["THe rook is? Roooook? Rookk? I'm gotham no wait goth- no rook? I feel no wait rook?", "I sacrifice... EVERYTHING.", "Chat, clip that. Wait, what did I just do?", "The rook sac is ALWAYS correct."] },
    { name: "Gabbi", key: "gabbi", elo: 1900, img: "bot_gabbi.png", flag: "🇮🇸",
      taunts: ["Up half a pawn.", "This endgame will outlive you.", "Trade. Trade. Trade. Trade.", "Boring? Yes. Winning? Also yes."] },
    { name: "Mittens", key: "mittens", elo: 1, img: "bot_mittens.png", flag: "🐈",
      taunts: ["Meow. :3 (You are mated in 5.)", "elo 1 :3 hehe", "Just a smol kitty move.", "Purr... your king is trapped."] },
    { name: "Evil Mittens", key: "evilmittens", elo: 3200, img: "bot_evilmittens.png", flag: "🐈‍⬛", boss: true,
      taunts: ["Your king belongs to the void now. Meow. :3", "I was never a cat. I am the abyss.", "Mated in 4. Purr.", "Bow before the final boss."] }
  ];

  var DEFAULT_TOP = { name: "Spillari 2", rating: "(2500)", flag: "🇮🇸" };

  // ---- state ----
  var board;            // board[row][col], row 0 = rank 8. value: "wp","bk",... or null
  var flipped = false;
  var moves = [];       // {san, color, from:[r,c], to:[r,c]}
  var history = [];     // snapshots for undo
  var lastMove = null;
  var selected = null;  // [r,c]
  var soundOn = true;
  var mode = null;      // "1v1" | "bot"
  var bot = null;       // BOTS entry in bot mode
  var gameOver = false;
  var pendingPromo = null; // {from, to}
  var legalCache = null;   // legal moves for selected: [[r,c],...]
  var gameId = 0;          // bumped on new game / undo so stale bot timers do nothing
  var botBusy = false;     // true while the bot still has a move coming

  // ---- elements ----
  var $squares = document.getElementById("squares");
  var $hints = document.getElementById("hints");
  var $pieces = document.getElementById("pieces");
  var $coords = document.getElementById("coords");
  var $board = document.getElementById("board");
  var $moves = document.getElementById("moves");

  // ---- sounds ----
  var sounds = {};
  ["move-self", "move-opponent", "capture", "castle", "premove"].forEach(function (n) {
    sounds[n] = new Audio("" + n + ".mp3");
  });
  function play(name) {
    if (!soundOn) return;
    var a = sounds[name];
    try { a.currentTime = 0; a.play().catch(function () {}); } catch (e) {}
  }

  // ---- helpers ----
  function freshBoard() {
    return START.map(function (row) {
      return row.split("").map(function (ch) {
        if (ch === ".") return null;
        var white = ch === ch.toUpperCase();
        return (white ? "w" : "b") + ch.toLowerCase();
      });
    });
  }
  function snapshot() {
    return JSON.stringify({ board: board, moves: moves, lastMove: lastMove });
  }
  function restore(s) {
    var o = JSON.parse(s);
    board = o.board; moves = o.moves; lastMove = o.lastMove;
  }
  function sqName(r, c) { return "abcdefgh"[c] + (8 - r); }
  function inB(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
  function enemyAt(r, c, color) { var p = board[r] && board[r][c]; return !!p && p[0] !== color; }
  function findKing(color) {
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var p = board[r][c];
      if (p === color + "k") return [r, c];
    }
    return null;
  }
  function allKings(color) {
    var out = [];
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      if (board[r][c] === color + "k") out.push([r, c]);
    }
    return out;
  }

  // en passant: only valid right after an enemy pawn's double step
  function canEP(r, c, rr, cc, color) {
    if (!lastMove) return false;
    var t = board[lastMove.to[0]][lastMove.to[1]];
    if (!t || t[1] !== "p" || t[0] === color) return false;
    if (lastMove.from[1] !== lastMove.to[1] || Math.abs(lastMove.from[0] - lastMove.to[0]) !== 2) return false;
    return lastMove.to[0] === r && lastMove.to[1] === cc &&
           (lastMove.from[0] + lastMove.to[0]) / 2 === rr;
  }
  // castling only from the king's home square, and only if that king never moved
  function kingCanCastle(color, r, c) {
    var home = color === "w" ? 7 : 0;
    if (r !== home || c !== 4) return false;
    return !moves.some(function (m) { return m.color === color && m.from[0] === home && m.from[1] === 4; });
  }
  function promoRow(color) { return color === "w" ? 0 : 7; }
  // the honest bot (black, bot mode, cheating off) plays regular chess
  function usesNormalRules(color) { return mode === "bot" && color === "b" && !botCheat; }

  // visual position of a board square (accounts for flip)
  function vis(r, c) { return flipped ? [7 - r, 7 - c] : [r, c]; }
  var unvis = vis;
  function placeEl(el, r, c) {
    var v = vis(r, c);
    el.style.left = v[1] * 12.5 + "%";
    el.style.top = v[0] * 12.5 + "%";
  }

  // ================= LARP RULES =================
  // Normal chess legality, EXCEPT:
  //  1. You may castle while in / through check, and "castle" with ANY piece
  //     parked on the corner square (the king still does the two-square ride).
  //  2. Pawns may move (and capture) backwards, one or two squares.
  //  3. A bishop may capture ANY enemy piece standing right next to it.
  //  4. A pawn may promote into a KING.
  //  5. A bishop (and the bishop half of the queen) JUMPS over anything.
  //  6. The knight moves like a normal knight (classic L-shape).

  // raw move patterns for a piece (pseudo-legal destinations)
  function pieceDests(r, c) {
    var p = board[r][c];
    var color = p[0], type = p[1];
    var out = [];
    function add(rr, cc) { if (inB(rr, cc) && !(rr === r && cc === c)) out.push([rr, cc]); }

    if (type === "p") {
      // rule 2: forward AND backward, 1 or 2 squares
      [1, -1].forEach(function (dr) {
        if (inB(r + dr, c) && !board[r + dr][c]) {
          add(r + dr, c);
          var r2 = r + 2 * dr;
          if (inB(r2, c) && !board[r2][c]) add(r2, c); // double push always allowed (larp)
        }
      });
      // diagonal captures forward and backward, incl. en passant
      [1, -1].forEach(function (dr) {
        [-1, 1].forEach(function (dc) {
          var rr = r + dr, cc = c + dc;
          if (!inB(rr, cc)) return;
          if (enemyAt(rr, cc, color)) add(rr, cc);
          else if (!board[rr][cc] && canEP(r, c, rr, cc, color)) add(rr, cc); // en passant
        });
      });
    }

    if (type === "n") {
      // rule 6: the knight moves like a normal knight (classic L-shape)
      [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]].forEach(function (d) { add(r + d[0], c + d[1]); });
    }

    if (type === "b") {
      // rule 5 + 3: slides through anything diagonally; captures any adjacent enemy
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) {
        for (var i = 1; i < 8; i++) add(r + d[0] * i, c + d[1] * i);
      });
      // rule 3: up/down/left/right neighbours are capture-only
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        if (enemyAt(r + d[0], c + d[1], color)) add(r + d[0], c + d[1]);
      });
    }

    if (type === "r") {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        for (var i = 1; i < 8; i++) {
          var rr = r + d[0] * i, cc = c + d[1] * i;
          if (!inB(rr, cc)) break;
          if (board[rr][cc]) { if (enemyAt(rr, cc, color)) out.push([rr, cc]); break; }
          out.push([rr, cc]);
        }
      });
    }

    if (type === "q") {
      // rook half: normal. bishop half: jumps (rule 5).
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        for (var i = 1; i < 8; i++) {
          var rr = r + d[0] * i, cc = c + d[1] * i;
          if (!inB(rr, cc)) break;
          if (board[rr][cc]) { if (enemyAt(rr, cc, color)) out.push([rr, cc]); break; }
          out.push([rr, cc]);
        }
      });
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) {
        for (var i = 1; i < 8; i++) add(r + d[0] * i, c + d[1] * i);
      });
    }

    if (type === "k") {
      for (var dr2 = -1; dr2 <= 1; dr2++) for (var dc2 = -1; dc2 <= 1; dc2++) {
        if (dr2 || dc2) add(r + dr2, c + dc2);
      }
      // rule 1: castle with the piece on the corner (rook, knight, anything friendly)
      [[0, 2, 3], [7, 6, 5]].forEach(function (cs) {
        var corner = board[r][cs[0]];
        if (kingCanCastle(color, r, c) && corner && corner[0] === color && corner[1] !== "k" && !board[r][cs[2]] && !board[r][cs[1]]) {
          out.push([r, cs[1]]);
        }
      });
    }
    return out;
  }

  // is (r,c) attacked by color?
  function attacked(r, c, by) {
    // pawns capture diagonally both ways (rule 2)
    for (var dr = -1; dr <= 1; dr += 2) {
      for (var dc = -1; dc <= 1; dc += 2) {
        var pp = board[r + dr] && board[r + dr][c + dc];
        if (pp === by + "p") return true;
      }
    }
    // knight: normal L-shaped moves (rule 6)
    var kd = [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]];
    for (var i = 0; i < 8; i++) {
      if (board[r + kd[i][0]] && board[r + kd[i][0]][c + kd[i][1]] === by + "n") return true;
    }
    // king adjacency
    for (var dr2 = -1; dr2 <= 1; dr2++) for (var dc2 = -1; dc2 <= 1; dc2++) {
      if ((dr2 || dc2) && board[r + dr2] && board[r + dr2][c + dc2] === by + "k") return true;
    }
    // bishop lines jump over anything (rule 5), plus adjacent bishop (rule 3)
    var bd = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (i = 0; i < 4; i++) {
      for (var j = 1; j < 8; j++) {
        var rr = r + bd[i][0] * j, cc = c + bd[i][1] * j;
        if (!inB(rr, cc)) break;
        if (board[rr][cc] === by + "b") return true;
      }
    }
    // rule 3: a bishop right next to you (up/down/left/right) can take you
    var od = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (i = 0; i < 4; i++) {
      if (board[r + od[i][0]] && board[r + od[i][0]][c + od[i][1]] === by + "b") return true;
    }
    // rook lines (blocked)
    var rd = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (i = 0; i < 4; i++) {
      for (j = 1; j < 8; j++) {
        var r2 = r + rd[i][0] * j, c2 = c + rd[i][1] * j;
        if (!inB(r2, c2)) break;
        var q = board[r2][c2];
        if (q) {
          if (q === by + "r" || q === by + "q") return true;
          break;
        }
      }
    }
    // queen diagonal lines jump over anything (rule 5)
    for (i = 0; i < 4; i++) {
      for (j = 1; j < 8; j++) {
        var r3 = r + bd[i][0] * j, c3 = c + bd[i][1] * j;
        if (!inB(r3, c3)) break;
        if (board[r3][c3] === by + "q") return true;
      }
    }
    return false;
  }

  // legal destinations for the piece at (r,c)
  function legalDests(r, c) {
    var p = board[r][c];
    if (!p) return [];
    var color = p[0];
    return pieceDests(r, c).filter(function (d) {
      var t = board[d[0]][d[1]];
      if (t && t[0] === color) {
        // only exception: nothing. own pieces block (bishop adjacency is capture-only of enemies)
        return false;
      }
      // pawn diagonal to empty square must be a real en passant (already filtered in pieceDests)
      if (p[1] === "p" && !t && d[1] !== c && !canEP(r, c, d[0], d[1], color)) return false;
      return safeAfter([r, c], d, color);
    });
  }

    // ---- regular chess (used by the honest bot) ----
  function normalAttacked(r, c, by) {
    var pd = by === "w" ? 1 : -1; // pawns capture forward only
    for (var dc = -1; dc <= 1; dc += 2) {
      if (board[r + pd] && board[r + pd][c + dc] === by + "p") return true;
    }
    var kd = [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]];
    for (var i = 0; i < 8; i++) {
      if (board[r + kd[i][0]] && board[r + kd[i][0]][c + kd[i][1]] === by + "n") return true;
    }
    for (var dr2 = -1; dr2 <= 1; dr2++) for (var dc2 = -1; dc2 <= 1; dc2++) {
      if ((dr2 || dc2) && board[r + dr2] && board[r + dr2][c + dc2] === by + "k") return true;
    }
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (i = 0; i < 8; i++) {
      for (var j = 1; j < 8; j++) {
        var rr = r + dirs[i][0] * j, cc = c + dirs[i][1] * j;
        if (!inB(rr, cc)) break;
        var q = board[rr][cc];
        if (q) {
          if (q[0] === by && (q[1] === "q" || (i >= 4 ? q[1] === "b" : q[1] === "r"))) return true;
          break;
        }
      }
    }
    return false;
  }

  // is (r,c) attacked by `by`, using the rules that attacker actually plays with
  function threatened(r, c, by) {
    return usesNormalRules(by) ? normalAttacked(r, c, by) : attacked(r, c, by);
  }

  // try a move on the board (incl. en passant and the castling partner), test, then put it back
  function safeAfter(from, to, color) {
    var p = board[from[0]][from[1]];
    var changes = [[from[0], from[1], null], [to[0], to[1], p]];
    if (p[1] === "p" && from[1] !== to[1] && !board[to[0]][to[1]]) changes.push([from[0], to[1], null]);
    if (p[1] === "k" && from[0] === to[0] && Math.abs(to[1] - from[1]) === 2) {
      var corner = to[1] > from[1] ? 7 : 0;
      changes.push([to[0], (from[1] + to[1]) / 2, board[to[0]][corner]], [to[0], corner, null]);
    }
    var saved = changes.map(function (ch) { return board[ch[0]][ch[1]]; });
    changes.forEach(function (ch) { board[ch[0]][ch[1]] = ch[2]; });
    var foe = color === "w" ? "b" : "w";
    var safe = !allKings(color).some(function (k) { return threatened(k[0], k[1], foe); });
    changes.forEach(function (ch, i) { board[ch[0]][ch[1]] = saved[i]; });
    return safe;
  }

  function normalDests(r, c) {
    var p = board[r][c];
    if (!p) return [];
    var color = p[0], type = p[1];
    var out = [];
    function add(rr, cc) { if (inB(rr, cc)) out.push([rr, cc]); }
    function slide(dirs) {
      dirs.forEach(function (d) {
        for (var i = 1; i < 8; i++) {
          var rr = r + d[0] * i, cc = c + d[1] * i;
          if (!inB(rr, cc)) break;
          if (board[rr][cc]) { if (board[rr][cc][0] !== color) add(rr, cc); break; }
          add(rr, cc);
        }
      });
    }
    if (type === "p") {
      var dr = color === "w" ? -1 : 1; // no backwards pawns here
      var start = color === "w" ? 6 : 1;
      if (inB(r + dr, c) && !board[r + dr][c]) {
        add(r + dr, c);
        if (r === start && !board[r + 2 * dr][c]) add(r + 2 * dr, c);
      }
      [-1, 1].forEach(function (dc) {
        if (inB(r + dr, c + dc) && enemyAt(r + dr, c + dc, color)) add(r + dr, c + dc);
      });
      [-1, 1].forEach(function (dc) { // en passant, only right after the double step
        if (inB(r + dr, c + dc) && !board[r + dr][c + dc] && canEP(r, c, r + dr, c + dc, color)) add(r + dr, c + dc);
      });
    }
    if (type === "n") {
      [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]].forEach(function (d) { add(r + d[0], c + d[1]); });
    }
    if (type === "b") slide([[1, 1], [1, -1], [-1, 1], [-1, -1]]); // blocked like normal, no jumping
    if (type === "r") slide([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    if (type === "q") slide([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]);
    if (type === "k") {
      for (var dr2 = -1; dr2 <= 1; dr2++) for (var dc2 = -1; dc2 <= 1; dc2++) {
        if (dr2 || dc2) add(r + dr2, c + dc2);
      }
      // real castling: rook only, clear path, never in/through check
      [[0, 2, 3], [7, 6, 5]].forEach(function (cs) {
        var foe = color === "w" ? "b" : "w";
        var rookMoved = moves.some(function (m) { return m.from[0] === r && m.from[1] === cs[0]; });
        if (kingCanCastle(color, r, c) && !rookMoved && board[r][cs[0]] === color + "r" &&
            !board[r][cs[2]] && !board[r][cs[1]] && (cs[0] !== 0 || !board[r][1]) &&
            !threatened(r, c, foe) && !threatened(r, cs[2], foe)) {
          add(r, cs[1]);
        }
      });
    }
    return out.filter(function (d) {
      var t = board[d[0]][d[1]];
      if (t && t[0] === color) return false;
      return safeAfter([r, c], d, color);
    });
  }

  function sideInCheck(color) {
    var foe = color === "w" ? "b" : "w";
    return allKings(color).some(function (k) {
      return threatened(k[0], k[1], foe);
    });
  }
  function sideHasMove(color) {
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      if (board[r][c] && board[r][c][0] === color &&
          (usesNormalRules(color) ? normalDests(r, c) : legalDests(r, c)).length) return true;
    }
    return false;
  }
  // ---- making a move ----
  // isBot: true only when the engine makes its own move (black, bot mode)
  function makeMove(from, to, promoChoice, isBot) {
    var piece = board[from[0]][from[1]];
    if (!piece) return false;

    var color0 = piece[0];
    // hard gate: the engine owns black in bot mode, humans may never move it
    if (mode === "bot" && color0 === "b" && !isBot) return false;

    // the bot's moves come from its own generator (regular or larp), so only humans are validated here
    if (!isBot) {
      if (color0 !== sideToMove()) return false;
      var dests = legalDests(from[0], from[1]);
      var ok = dests.some(function (d) { return d[0] === to[0] && d[1] === to[1]; });
      if (!ok) return false;
    }

    var color = piece[0], type = piece[1];
    var target = board[to[0]][to[1]];
    var capture = !!target;
    var isCastle = type === "k" && from[0] === to[0] && Math.abs(to[1] - from[1]) === 2;

    // promotion: ask (rule 4, includes king)
    if (type === "p" && to[0] === promoRow(color) && !promoChoice) {
      pendingPromo = { from: from, to: to };
      document.getElementById("promo-overlay").classList.remove("hidden");
      return true;
    }

    history.push(snapshot());

    // en passant
    if (type === "p" && !target && from[1] !== to[1] && canEP(from[0], from[1], to[0], to[1], color)) {
      board[from[0]][to[1]] = null;
      capture = true;
    }

    board[to[0]][to[1]] = piece;
    board[from[0]][from[1]] = null;

    var san;
    if (isCastle) {
      var kingside = to[1] > from[1];
      var rookFrom = kingside ? 7 : 0;
      var rookTo = kingside ? to[1] - 1 : to[1] + 1;
      board[to[0]][rookTo] = board[to[0]][rookFrom];
      board[to[0]][rookFrom] = null;
      san = kingside ? "O-O" : "O-O-O";
    } else {
      san = (type === "p" ? (capture ? "abcdefgh"[from[1]] : "") : type.toUpperCase()) +
            (capture ? "x" : "") + sqName(to[0], to[1]);
    }

    if (type === "p" && to[0] === promoRow(color)) {
      board[to[0]][to[1]] = color + promoChoice;
      san += "=" + promoChoice.toUpperCase();
    }

    moves.push({ san: san, color: color, from: from, to: to });
    lastMove = { from: from, to: to };
    selected = null;
    legalCache = null;

    var lastColor = moves.length > 1 ? moves[moves.length - 2].color : "b";
    if (isCastle) play("castle");
    else if (capture) play("capture");
    else if (color === lastColor) play("premove");
    else play(color === "w" ? "move-self" : "move-opponent");

    // game end?
    var opp = color === "w" ? "b" : "w";
    if (!allKings(opp).length) {
      // a cheating bot (or a promoted pawn) made the king disappear
      gameOver = true;
      setBubble(opp === "w"
        ? "FUCK!!!"
        : "FUCK!!!");
      render();
      return true;
    }
    var oppInCheck = sideInCheck(opp);
    if (!sideHasMove(opp)) {
      gameOver = true;
      if (oppInCheck) {
        setBubble("Checkmate! " + (color === "w" ? "White" : "Black") + " wins 👑");
      } else {
        setBubble("Stalemate... AH Almost almost");
      }
    } else if (oppInCheck) {
      setBubble("CHECK!");
    }

    render();
    if (!gameOver && mode === "bot" && color === "w") {
      var gid = gameId;
      botBusy = true;
      setTimeout(function () { if (gid === gameId) botMove(); }, 700);
    }
    return true;
  }

  // ---- the "online" bot ----
  // difficulty (settings): easy = random, medium = capture-hungry, hard = greedy + self-preserving
  // cheat (settings): ignores check rules and sometimes moves twice in a row
  var PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 50 };

    function botMoves() {
    var all = [];
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var p = board[r][c];
      if (!p || p[0] !== "b") continue;
      if (botCheat) {
        // cheating: plays larp chess just like you, ignores check rules
        pieceDests(r, c).forEach(function (d) {
          var t = board[d[0]][d[1]];
          if (t && t[0] === p[0]) return;
          if (p[1] === "p" && !t && d[1] !== c) {
            var ep = board[r][d[1]];
            if (!(ep && ep[1] === "p" && ep[0] !== p[0])) return;
          }
          all.push({ from: [r, c], to: d });
        });
      } else {
        // honest: strict regular chess only
        normalDests(r, c).forEach(function (d) { all.push({ from: [r, c], to: d }); });
      }
    }
    return all;
  }
  
  function pickBotMove(all) {
    if (difficulty === "hard") {
      var best = null, bestScore = -1e9;
      all.forEach(function (m) {
        var t = board[m.to[0]][m.to[1]];
        var score = t ? PIECE_VALUE[t[1]] * 10 : 0;
        // don't walk into a capture (unless cheating makes us fearless)
        var moved = board[m.from[0]][m.from[1]];
        board[m.to[0]][m.to[1]] = moved;
        board[m.from[0]][m.from[1]] = null;
        if (!botCheat && attacked(m.to[0], m.to[1], "w")) {
          score -= PIECE_VALUE[moved[1]] * 6;
        }
        board[m.from[0]][m.from[1]] = moved;
        board[m.to[0]][m.to[1]] = t;
        score += Math.random() * 0.5; // tiny spice so it isn't robotic
        if (score > bestScore) { bestScore = score; best = m; }
      });
      return best;
    }
    if (difficulty === "medium") {
      var caps = all.filter(function (m) { return !!board[m.to[0]][m.to[1]]; });
      var pool = (caps.length && Math.random() < 0.5) ? caps : all;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    return all[Math.floor(Math.random() * all.length)]; // easy
  }

  function botPromoFor(m) {
    var bp = board[m.from[0]][m.from[1]];
    if (bp[1] === "p" && m.to[0] === promoRow(bp[0])) {
      return botCheat
        ? ["q", "q", "r", "n", "b", "k"][Math.floor(Math.random() * 6)] // larp promo
        : ["q", "q", "q", "r", "n", "b"][Math.floor(Math.random() * 6)]; // regular promo
    }
    return null;
  }

  function botMove() {
    botBusy = false;
    if (gameOver || mode !== "bot") return;
    var all = botMoves();
    if (!all.length) return;
    var m = pickBotMove(all);
    makeMove(m.from, m.to, botPromoFor(m), true);
    if (bot && !gameOver && !sideInCheck("w") && Math.random() < 0.25) {
      setBubble(bot.taunts[Math.floor(Math.random() * bot.taunts.length)]);
    }
    // cheat perk: sometimes a sneaky second move
    if (botCheat && !gameOver && Math.random() < 0.25) {
      var gid2 = gameId;
      botBusy = true;
      setTimeout(function () {
        if (gid2 !== gameId) return;
        botBusy = false;
        if (gameOver || mode !== "bot") return;
        var more = botMoves();
        if (!more.length) return;
        var m2 = pickBotMove(more);
        makeMove(m2.from, m2.to, botPromoFor(m2), true);
        if (!gameOver) setBubble("Did you see that? No? Exactly. 😈");
      }, 600);
    }
  }

  // ---- rendering ----
  function render() {
    // squares (last move + selection + check)
    $squares.innerHTML = "";
    var kings = allKindsOfKingsInCheckSquares();
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var cls = null;
        if (lastMove && ((lastMove.from[0] === r && lastMove.from[1] === c) ||
                         (lastMove.to[0] === r && lastMove.to[1] === c))) cls = "last";
        if (selected && selected[0] === r && selected[1] === c) cls = "selected";
        if (kings.some(function (k) { return k[0] === r && k[1] === c; })) cls = "check";
        if (!cls) continue;
        var s = document.createElement("div");
        s.className = "sq " + cls;
        placeEl(s, r, c);
        $squares.appendChild(s);
      }
    }

    // legal move dots
    $hints.innerHTML = "";
    if (selected && legalCache) {
      legalCache.forEach(function (d) {
        var h = document.createElement("div");
        h.className = board[d[0]][d[1]] ? "ring" : "dot";
        placeEl(h, d[0], d[1]);
        $hints.appendChild(h);
      });
    }

    // coordinates
    $coords.innerHTML = "";
    for (var i = 0; i < 8; i++) {
      var rr = unvis(i, 0);
      var rank = document.createElement("div");
      rank.className = "coord rank " + (i % 2 === 0 ? "on-light" : "on-dark");
      rank.textContent = 8 - rr[0];
      rank.style.top = i * 12.5 + 0.5 + "%";
      $coords.appendChild(rank);

      var ff = unvis(7, i);
      var file = document.createElement("div");
      file.className = "coord file " + ((7 + i) % 2 === 0 ? "on-light" : "on-dark");
      file.textContent = "abcdefgh"[ff[1]];
      file.style.left = i * 12.5 + "%";
      file.style.width = "12.5%";
      file.style.right = "auto";
      file.style.textAlign = "right";
      file.style.paddingRight = "0.6%";
      file.style.bottom = "0.5%";
      $coords.appendChild(file);
    }

    // pieces
    $pieces.innerHTML = "";
    for (r = 0; r < 8; r++) {
      for (c = 0; c < 8; c++) {
        var p = board[r][c];
        if (!p) continue;
        var el = document.createElement("div");
        el.className = "piece";
        el.style.backgroundImage = "url(" + PIECE_URL + p + ".png)";
        el.dataset.r = r; el.dataset.c = c;
        placeEl(el, r, c);
        $pieces.appendChild(el);
      }
    }

    renderMoves();
  }

  function allKindsOfKingsInCheckSquares() {
    var out = [];
    ["w", "b"].forEach(function (col) {
      allKings(col).forEach(function (k) {
        var foe = col === "w" ? "b" : "w";
        if (threatened(k[0], k[1], foe)) out.push(k);
      });
    });
    return out;
  }

  function renderMoves() {
    $moves.innerHTML = "";
    var rows = [];
    moves.forEach(function (m, idx) {
      var row = rows[rows.length - 1];
      if (m.color === "w") {
        row = { w: m, widx: idx };
        rows.push(row);
      } else {
        if (!row || row.b) { row = {}; rows.push(row); }
        row.b = m; row.bidx = idx;
      }
    });
    rows.forEach(function (row, i) {
      var d = document.createElement("div");
      d.className = "move-row";
      d.innerHTML = '<span class="move-num">' + (i + 1) + ".</span>" +
        mvHtml(row.w, row.widx) + mvHtml(row.b, row.bidx);
      $moves.appendChild(d);
    });
    $moves.scrollTop = $moves.scrollHeight;
  }
  function mvHtml(m, idx) {
    if (!m) return "<span></span>";
    var cur = idx === moves.length - 1 ? " current" : "";
    return '<span class="mv' + cur + '">' + m.san + "</span>";
  }

  // ---- input: click + drag ----
  var drag = null;

  function squareFromEvent(e) {
    var rect = $board.getBoundingClientRect();
    var x = (e.clientX - rect.left) / rect.width;
    var y = (e.clientY - rect.top) / rect.height;
    if (x < 0 || x >= 1 || y < 0 || y >= 1) return null;
    var v = [Math.floor(y * 8), Math.floor(x * 8)];
    return unvis(v[0], v[1]);
  }

  // whose turn is it, and can a human act for that color right now?
  // by the colour of the last mover, so the cheating bot's double moves can't flip the turn
  function sideToMove() { return moves.length && moves[moves.length - 1].color === "w" ? "b" : "w"; }
  function humanTurn(color) {
    if (gameOver || pendingPromo || botBusy) return false;
    var c = color || sideToMove();
    if (mode === "bot") return sideToMove() === "w" && c === "w"; // human is white only
    return c === sideToMove(); // 1v1: both humans, in turn order
  }

  $board.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    if (!mode) return; // must pick a mode first
    var sq = squareFromEvent(e);
    if (!sq) return;
    var piece = board[sq[0]][sq[1]];

    // click-to-move: a piece is already selected
    if (selected && legalCache) {
      var isDest = legalCache.some(function (d) { return d[0] === sq[0] && d[1] === sq[1]; });
      if (isDest && humanTurn()) {
        makeMove(selected, sq);
        return;
      }
    }

    // only the side to move may pick up a piece (blocks black in bot mode)
    if (piece && !humanTurn(piece[0])) { selected = null; legalCache = null; render(); return; }

    if (!piece) { selected = null; legalCache = null; render(); return; }

    selected = sq;
    legalCache = legalDests(sq[0], sq[1]);
    render();

    var el = $pieces.querySelector('.piece[data-r="' + sq[0] + '"][data-c="' + sq[1] + '"]');
    if (!el) return;
    var rect = $board.getBoundingClientRect();
    drag = { el: el, from: sq, rect: rect, moved: false, startX: e.clientX, startY: e.clientY };
    el.classList.add("dragging");
    moveDrag(e);
    try { $board.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });

  function moveDrag(e) {
    if (!drag) return;
    var size = drag.rect.width / 8;
    var x = e.clientX - drag.rect.left - size / 2;
    var y = e.clientY - drag.rect.top - size / 2;
    drag.el.style.left = (x / drag.rect.width) * 100 + "%";
    drag.el.style.top = (y / drag.rect.height) * 100 + "%";
    if (Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) > 4) drag.moved = true;
  }

  $board.addEventListener("pointermove", moveDrag);

  $board.addEventListener("pointerup", function (e) {
    if (!drag) return;
    var d = drag; drag = null;
    d.el.classList.remove("dragging");
    var sq = squareFromEvent(e);
    var dragPiece = board[d.from[0]] && board[d.from[0]][d.from[1]];
    var legal = dragPiece ? legalDests(d.from[0], d.from[1]) : [];
    var isDest = sq && legal.some(function (x) { return x[0] === sq[0] && x[1] === sq[1]; });
    if (d.moved && sq && isDest && humanTurn(dragPiece && dragPiece[0])) {
      makeMove(d.from, sq);
      if (board[d.from[0]] && board[d.from[0]][d.from[1]]) render(); // snap back
    } else {
      render(); // plain click (or illegal drop): keep selection, snap back
    }
  });

  $board.addEventListener("pointercancel", function () {
    if (!drag) return;
    drag.el.classList.remove("dragging");
    drag = null;
    render();
  });

  // ---- promotion choice ----
  document.querySelectorAll("#promo-overlay button").forEach(function (b) {
    b.onclick = function () {
      var pp = pendingPromo;
      pendingPromo = null;
      document.getElementById("promo-overlay").classList.add("hidden");
      if (pp) makeMove(pp.from, pp.to, b.dataset.promo);
    };
  });

  // ---- buttons ----
  document.getElementById("btn-undo").onclick = function () {
    if (pendingPromo) return;
    if (!history.length) return;
    gameId++;
    botBusy = false;
    function whiteMoves() { return moves.filter(function (m) { return m.color === "w"; }).length; }
    var before = whiteMoves();
    restore(history.pop());
    // vs bot: go all the way back to before your own last move (incl. bot double moves)
    while (mode === "bot" && history.length && whiteMoves() === before) {
      restore(history.pop());
    }
    gameOver = false;
    selected = null; legalCache = null;
    render();
  };
  document.getElementById("btn-resign").onclick = function () {
    if (!confirm("Resign and reset the board?")) return;
    startGame(mode || "1v1");
  };
  document.getElementById("btn-flip").onclick = function () {
    flipped = !flipped;
    document.querySelector(".board-col").classList.toggle("flipped", flipped);
    render();
  };
  document.getElementById("btn-hint").onclick = function () {
    setBubble(HINTS[Math.floor(Math.random() * HINTS.length)]);
  };
  document.getElementById("btn-sound").onclick = function () {
    soundOn = !soundOn;
    this.textContent = soundOn ? "🔊" : "🔇";
  };
  document.getElementById("btn-mode").onclick = function () {
    document.getElementById("mode-overlay").classList.remove("hidden");
  };

  // ---- settings menu: difficulty + cheating ----
  var difficulty = load("botDifficulty", "easy");
  var botCheat = load("botCheat", "off") === "on";
  var $settings = document.getElementById("settings-overlay");

  function refreshSettings() {
    document.querySelectorAll("#difficulty-choices button").forEach(function (b) {
      b.classList.toggle("active", b.dataset.diff === difficulty);
    });
    document.getElementById("cheat-on").classList.toggle("active", botCheat);
    document.getElementById("cheat-off").classList.toggle("active", !botCheat);
  }
  document.getElementById("btn-settings").onclick = function () {
    refreshSettings();
    $settings.classList.remove("hidden");
  };
  document.getElementById("btn-settings-done").onclick = function () {
    $settings.classList.add("hidden");
  };
  document.querySelectorAll("#difficulty-choices button").forEach(function (b) {
    b.onclick = function () {
      difficulty = b.dataset.diff;
      store("botDifficulty", difficulty);
      refreshSettings();
      if (mode === "bot") setBubble("Difficulty set to " + difficulty + ". Same elo, different brain 🧠");
    };
  });
  document.getElementById("cheat-on").onclick = function () {
    botCheat = true;
    store("botCheat", "on");
    refreshSettings();
    setBubble("Cheat mode armed. The bot feels its power growing 😈");
  };
  document.getElementById("cheat-off").onclick = function () {
    botCheat = false;
    store("botCheat", "off");
    refreshSettings();
    setBubble("The bot promises to behave. For now. 🙂");
  };
  document.getElementById("mode-1v1").onclick = function () { startGame("1v1"); };
  document.getElementById("mode-bot").onclick = function () { openBotPicker(); };

  // ---- bot picker: side panel menu to choose a bot ----
  var $botOverlay = document.getElementById("bot-overlay");
  var $botRoster = document.getElementById("bot-roster");

  function renderBotRoster() {
    $botRoster.innerHTML = "";
    BOTS.forEach(function (b) {
      var card = document.createElement("div");
      card.className = "bot-card" + (b.boss ? " boss" : "") + (mode === "bot" && bot && bot.key === b.key ? " current" : "");
      var img = document.createElement("img");
      img.alt = b.name;
      setImg(img, b.img, letterAvatar(b.name, b.boss ? 345 : 268));
      var info = document.createElement("div");
      info.className = "bot-info";
      var nm = document.createElement("div");
      nm.className = "bot-name";
      nm.textContent = b.name + (b.boss ? " ☠" : "");
      var el = document.createElement("div");
      el.className = "bot-elo";
      el.textContent = "Elo " + b.elo;
      info.appendChild(nm);
      info.appendChild(el);
      card.appendChild(img);
      card.appendChild(info);
      card.onclick = function () {
        $botOverlay.classList.add("hidden");
        startGame("bot", b.key);
      };
      $botRoster.appendChild(card);
    });
  }

  function openBotPicker() {
    renderBotRoster();
    document.getElementById("mode-overlay").classList.add("hidden");
    $botOverlay.classList.remove("hidden");
  }

  document.getElementById("btn-change-bot").onclick = openBotPicker;
  document.getElementById("btn-bot-cancel").onclick = function () {
    $botOverlay.classList.add("hidden");
    if (!mode) document.getElementById("mode-overlay").classList.remove("hidden");
  };

  // ---- editable text (saved in this browser only) ----
  function store(k, v) { try { localStorage.setItem("chesslarp_" + k, v); } catch (e) {} }
  function load(k, d) { try { var v = localStorage.getItem("chesslarp_" + k); return v === null ? d : v; } catch (e) { return d; } }

  function setBubble(t) { document.getElementById("bubble").textContent = t; }

  function editable(id, key, transform) {
    var el = document.getElementById(id);
    var saved = load(key, null);
    if (saved !== null) el.textContent = saved;
    el.addEventListener("click", function () {
      if (el.dataset.locked === "1") return; // bot name is not editable
      var v = prompt("Edit text:", el.textContent);
      if (v === null) return;
      el.textContent = transform ? transform(v) : v;
      store(key, el.textContent);
      if (id === "top-name" || id === "bottom-name") refreshAvatars();
    });
  }
  editable("top-name", "topName");
  editable("top-rating", "topRating", function (v) { return v && v.charAt(0) !== "(" ? "(" + v + ")" : v; });
  editable("bottom-name", "bottomName");
  editable("bottom-rating", "bottomRating", function (v) { return v && v.charAt(0) !== "(" ? "(" + v + ")" : v; });
  editable("bubble", "bubble");
  editable("opening", "opening");

  // ---- avatars ----
  function letterAvatar(name, hue) {
    var letter = (name || "?").trim().charAt(0).toUpperCase() || "?";
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">' +
      '<rect width="64" height="64" fill="hsl(' + hue + ',45%,40%)"/>' +
      '<text x="32" y="44" font-size="34" font-family="Arial" font-weight="700" fill="#fff" text-anchor="middle">' +
      letter.replace(/[<>&]/g, "") + "</text></svg>";
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }
  function setImg(id, src, fallback) {
    var img = typeof id === "string" ? document.getElementById(id) : id;
    img.onerror = function () { img.onerror = null; img.src = fallback; };
    img.src = src;
  }
  function avatarFor(name, hue) {
    return name === "Ingibergur" ? "ingibergur.png" : letterAvatar(name, hue);
  }
  function refreshAvatars() {
    var tn = document.getElementById("top-name").textContent;
    var bn = document.getElementById("bottom-name").textContent;
    var topSrc = mode === "bot" && bot ? bot.img : avatarFor(tn, 20);
    setImg("top-avatar", topSrc, letterAvatar(tn, 20));
    setImg("bottom-avatar", avatarFor(bn, 210), letterAvatar(bn, 210));
    setImg("bot-avatar", topSrc, letterAvatar(tn, 20));
  }

  // ---- game setup ----
  function startGame(m, botKey) {
    mode = m;
    gameOver = false;
    pendingPromo = null;
    botBusy = false;
    document.getElementById("promo-overlay").classList.add("hidden");
    document.getElementById("mode-overlay").classList.add("hidden");
    document.getElementById("bot-overlay").classList.add("hidden");
    gameId++;
    flipped = false;
    document.querySelector(".board-col").classList.remove("flipped");
    board = freshBoard();
    moves = []; history = []; lastMove = null; selected = null; legalCache = null;

    if (m === "bot") {
      bot = botKey ? BOTS.filter(function (b) { return b.key === botKey; })[0] : BOTS[Math.floor(Math.random() * BOTS.length)]; // chosen or random
      flipped = false;
      // bot takes the top (black) seat
      var topName = document.getElementById("top-name");
      var topRating = document.getElementById("top-rating");
      var topFlag = document.getElementById("top-flag");
      topName.textContent = bot.name;
      topName.dataset.locked = "1";
      topRating.textContent = "(" + bot.elo + ")";
      topRating.dataset.locked = "1";
      topFlag.textContent = bot.flag;
      document.getElementById("panel-mode").textContent = "Online Chess";
      document.querySelector(".panel").classList.toggle("boss-mode", !!bot.boss);
      setBubble(bot.name + " (" + bot.elo + ") has entered the lobby. Good luck!");
      refreshAvatars();
      var greetId = gameId;
      setTimeout(function () {
        if (greetId !== gameId || moves.length) return;
        setBubble(bot.taunts[Math.floor(Math.random() * bot.taunts.length)]);
      }, 2500);
    } else {
      bot = null;
      document.querySelector(".panel").classList.remove("boss-mode");
      document.getElementById("top-name").dataset.locked = "";
      document.getElementById("top-rating").dataset.locked = "";
      document.getElementById("top-flag").textContent = DEFAULT_TOP.flag;
      document.getElementById("top-name").textContent = load("topName", DEFAULT_TOP.name);
      document.getElementById("top-rating").textContent = load("topRating", DEFAULT_TOP.rating);
      document.getElementById("panel-mode").textContent = "1v1 Local";
      setBubble("Pass the device. White moves first. House rules apply 😏");
      refreshAvatars();
    }
    render();
  }

  refreshAvatars();
  board = freshBoard();
  render();
  // mode overlay is shown by default; startGame() runs when the user picks one
})();
