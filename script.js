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
    { name: "Magnus Carlsen", key: "magnus", season: 1, elo: 2804, img: "mc_player.jpg", flag: "🇳🇴",
      taunts: ["I could play this blindfolded.", " Simply, simply excellent.", "Just slightly easier than my usual opponents.", "Hmm, interesting choice."],
      mateWin: ["Simply, simply checkmate.", "Blindfolded. Obviously."], mateLose: ["Interesting. Very interesting."] },
    { name: "Hikaru", key: "hikaru", season: 1, elo: 2792, img: "hik_player.jpg", flag: "🇺🇸",
      taunts: ["I'M NOT INDIAN!", "How big is it?", "Wanna crack?", "Wow that was so hot."],
      mateWin: ["GG. Too easy.", "That was so hot."], mateLose: ["No. Rematch. NOW."] },
    { name: "GothamChess", key: "gotham", season: 1, elo: 2318, img: "gc_player.jpg", flag: "🇺🇸",
      taunts: ["THE ROOK!!!", "Brilliant!!!", "Watch this, chat.", "Ingibergur you larper."],
      mateWin: ["Hey good game man!"], mateLose: ["I guess you are better then I thought."] },
        // ---- Season 1: No Limit to Larp ----
    { name: "Larp", key: "larp", season: 1, elo: 200, level: { depth: 1, noise: 250, random: 0.5 }, img: "bot_larp.png", flag: "🇮🇸",
      taunts: ["Wait knights move in an L??", "Is this the one where horses jump?", "I forgor my pawn existed.", "Omg bro you suck"],
      mateWin: ["Wait, THAT'S checkmate?? I win?", "Omg bro YOU lost"], mateLose: ["Wait the game ended?? I was still looking at my pawn."] },
    { name: "Martin", key: "martin", season: 1, elo: 250, level: { depth: 1, noise: 180, random: 0.35 }, img: "bot_martin.png", flag: "🇮🇸",
      taunts: ["I'm just happy to be here!", "Good game! Wait, we're still playing?", "Oops. My bad, friend.", "That was on purpose! ...Probably."],
      mateWin: ["Oh! I won! That was on purpose!", "Good game, friend!"], mateLose: ["Oops. My bad, king.", "Good game! Wait, we're done?"] },
    { name: "Addih", key: "addih", season: 1, elo: 1150, level: { depth: 2, noise: 60, random: 0.08 }, img: "bot_addih.png", flag: "🇮🇸",
      taunts: ["PLAY CHESS! Alien Gambit", "Scholar's Mate speedrun, any%.", "Fork incoming. Count on it.", "Bb5?? No no. Ba3!!"],
      mateWin: ["SCHOLAR'S MATE SPEEDRUN, 100%.", "GG. Alien Gambit never loses."], mateLose: ["speedrun failed, chat. new PB next time."] },
    { name: "Evil GothamChess", key: "evilgotham", season: 1, elo: 1650, level: { depth: 6, noise: 12, time: 1500 }, img: "bot_evilgotham.png", flag: "🇺🇸", boss: true,
      taunts: ["THe rook is? Roooook? Rookk? I'm gotham no wait goth- no rook? I feel no wait rook?", "I sacrifice... EVERYTHING.", "AISHFKJLXHNHHHHHHHHHLNKM;ÆJ?", "The Queen sac is ALWAYS correct."],
      mateWin: ["THE CHECKMATE!!! AISHFKJLXHNHHHHHHHHHLNKM;ÆJ?", "I sacrificed... everything. It worked."], mateLose: ["No no no wait rook? ROOK?? AISHFKJLXHNHH"] },
    { name: "Gabbi", key: "gabbi", season: 1, elo: 1900, level: { depth: 8, noise: 0, time: 1800 }, img: "bot_gabbi.png", flag: "🇮🇸",
      taunts: ["Up half a pawn.", "This endgame will outlive you.", "Trade. Trade. Trade. Trade.", "Boring? Yes. Winning? Also yes."],
      mateWin: ["Boring? Yes. Checkmate? Also yes.", "Up half a pawn. And mate."], mateLose: ["A draw was a win for me anyway. This was not a draw."] },
    { name: "Mittens", key: "mittens", season: 1, elo: 1, level: { depth: 40, noise: 0, time: 3000 }, img: "bot_mittens.png", flag: "🐈",
      taunts: ["Meow. :3 (You are mated in 5.)", "elo 1 :3 hehe", "Just a smol kitty move.", "Purr... you suck."],
      mateWin: ["Meow. :3 (I told you. Mated in 5.)", "Purr... smol kitty, big mate."], mateLose: ["...meow. :3 (this changes nothing)"] },
    { name: "Evil Mittens", key: "evilmittens", season: 1, elo: 3200, level: { depth: 40, noise: 0, time: 6000 }, img: "bot_evilmittens.png", flag: "🐈‍⬛", boss: true,
      taunts: ["Your king belongs to the void now. Meow. :3", "I'll kill your entire bloodline Meow. :3", "Mated in 4. Purr.", "Just wait until Ingibergur in Season 5."],
      mateWin: ["Mated in 4. Purr. :3", "Your king belongs to the void now. Meow. :3"], mateLose: ["Impossible. I'll see you in Season 5, Ingibergur."] }
  ];

  // ================= SEASON 2: SCHOOL OF LARPERS =================
  var BOTS_S2 = [
    { name: "Marcel", key: "marcel", season: 2, elo: "6,7", level: { depth: 1, noise: 400, random: 0.95 }, img: "bot_marcel.png", flag: "🇮🇸",
      tag: "The full laper",
      taunts: ["I Tried my best and thats all that matters!", "Which one is the horse again?", "I moved! That counts right?", "Blunder is just a word."] },
    { name: "Eryk", key: "eryk", season: 2, elo: 950, level: { depth: 2, noise: 120, random: 0.18 }, img: "bot_eryk.png", flag: "🇮🇸",
      tag: "The Trap Hunter",
      taunts: ["Which do you think is better? Pierogi or Bigos?", "Do you like kebab? If not, then you fucking should.", "Is Marcel majestic or is he frankly just a fatass?" ],
      mateWin: ["Learn how to play the game, ty chuju jebany"], mateLose: ["Kurwa mać!"] },
    { name: "Breki", key: "breki", season: 2, elo: 1100, level: { depth: 2, noise: 90, random: 0.12 }, img: "bot_breki.png", flag: "🇮🇸",
      tag: "The Chaos Gambiteer",
      taunts: ["Defense is for cowards.", "Every pawn. Forward. NOW.", "King safety is a myth.", "Gambit everything."] },
    { name: "Jökull", key: "jokull", season: 2, elo: 1200, level: { depth: 3, noise: 50, random: 0.06 }, img: "bot_jokull.png", flag: "🇮🇸",
      tag: "The Ice Wall",
      taunts: ["Niger, Ahh autocorrect sorry. I tried to say nice move.", "Kys.", "Draw is a win for the wall.", "Everything must go (be traded)."] },
    { name: "Jón", key: "jon", season: 2, elo: 1450, level: { depth: 4, noise: 20, random: 0.03 }, img: "bot_jon.png", flag: "🇮🇸",
      tag: "The Calculated Tactician",
      taunts: ["bro, are we deadass?", "Fork. Two moves. Trust.", "I saw that three moves ago.", "That was the plan. Probably."] },
    { name: "Egill", key: "egill", season: 2, elo: 1700, level: { depth: 6, noise: 8, time: 1500 }, img: "bot_egill.png", flag: "🇮🇸",
      tag: "The Berserker",
      taunts: ["Ummm I love anime and uhh... chess hehe", "Nxf7!! It works this time. Trust me.", "The knight MUST die on f7.", "Sacrifices are personality."] },
    { name: "Erna Kennari", key: "erna", season: 2, elo: 2032, level: { depth: 10, noise: 0, time: 2200 }, img: "bot_erna.png", flag: "🇮🇸", boss: true,
      tag: "Icelandic Queen · Season 2 Final Boss 4",
      taunts: ["Hættu að spila skák og farðu að vinna í íslensku.", "Þetta er ekki skák, þetta er harmleikur.", "Næst: umritun. Tvísvar. Í kvöld.", "Kennir þér skák eftir prófið."] },
    { name: "Tryggvi", key: "tryggvi", season: 2, elo: 2500, level: { depth: 16, noise: 0, time: 3000 }, img: "bot_tryggvi.png", flag: "🇮🇸",
      tag: "The Endgame Machine",
      taunts: ["Rook endgames are easy.", "Half a pawn is a whole universe.", "Move 60 of 60. You are losing.", "Technique."] },
    { name: "Tóti", key: "toti", season: 2, elo: 2348, level: { depth: 12, noise: 60, time: 1200 }, img: "bot_toti.png", flag: "🇮🇸", boss: true,
      tag: "Season 2 Final Boss 3 · The Anger",
      taunts: ["If you win i'm kicking you out of the school", "FAST. ANGRY. QUEEN OUT.", "No elaboration.", "HANGING MY QUEEN WAS ON PURPOSE. MOVE."] },
    { name: "Stefán", key: "stefan", season: 2, elo: 2850, level: { depth: 22, noise: 0, time: 4000 }, img: "bot_stefan.png", flag: "🇮🇸", boss: true,
      tag: "Season 2 Final Boss",
      taunts: ["This is my first time playing chess. This also must be your first match right? Couse you blundered", "eval: -4.2. eval: -9. eval: resignation.", "I calculated your doom during your thinking time.", "Oh no. Anyway."] },
    { name: "Kári Kennari", key: "kari", season: 2, elo: 2950, level: { depth: 26, noise: 0, time: 5000 }, img: "bot_kari.png", flag: "🇮🇸", boss: true,
      tag: "The Windstorm · Season 2 Final Boss 2",
      taunts: ["You almost got me there", "Blitz openings, happy face.", "Storm's here! ☔", "So close! Try again tomorrow."] }
  ];
  BOTS = BOTS.concat(BOTS_S2);

  // ================= SEASON 3: LARPERS NEVER PLAY =================
  // Personalities are applied to legal root moves after the normal search. The
  // displayed Elo remains bravado; `stockfish` bots use the real local UCI engine.
  var BOTS_S3 = [
    { name: "Wyatt", key: "wyatt", season: 3, elo: 2500,
      level: { depth: 14, noise: 0, time: 2600, style: "wyatt" },
      img: "wyatt.png", flag: "🤠", tag: "The Alien Gambit Cowboy",
      taunts: ["This is my town boy!", "Alien Gambit. No refunds."] },
    { name: "Pearl", key: "pearl", season: 3, elo: 1240,
      level: { depth: 4, noise: 45, random: 0.08, time: 900, style: "pearl" },
      img: "pearl.png", flag: "🤠", tag: "Pawn Enthusiast",
      taunts: ["Pawns are the best pieces", "Every pawn deserves its moment."] },
    { name: "Bandit", key: "bandit", season: 3, elo: 100,
      level: { depth: 1, noise: 350, random: 0.55, time: 500, style: "bandit" },
      img: "bandit.png", flag: "🤠", tag: "Recruiter · Not Here to Win",
      taunts: ["Me and the boys are plannig to CheckMate the Sheriff you in?", "Forget winning. Join the posse!"] },
    { name: "Cactus", key: "cactus", season: 3, elo: 420,
      level: { depth: 2, noise: 120, random: 0.12, time: 700, style: "cactus" },
      img: "cactus.png", flag: "🌵", tag: "Capture Happy · Hugs Hurting",
      taunts: ["Give me a hug", "Even a pawn looks huggable. Wait…"] },
    { name: "Bartender", key: "bartender", season: 3, elo: 69,
      level: { depth: 1, noise: 500, random: 0.9, time: 400, style: "bartender" },
      img: "bartender.png", flag: "🤠", tag: "Just Here for the Money",
      taunts: ["Do ya need a drink or just chess?", "Your money is good at this saloon."] },
    { name: "Horse", key: "horse", season: 3, elo: 4000, boss: true,
      level: { depth: 30, noise: 0, time: 4500, style: "horse" },
      img: "horse.png", flag: "🐴", tag: "Final Boss · Knight Rider",
      voice: "horse.wav", voiceText: "Neeeeeigh",
      taunts: ["Neeeeeigh", "Knight move. Knight move. KNIGHT MOVE."] },
    { name: "StockFish CowBoy", key: "stockfish_cowboy", season: 3, elo: 3650, boss: true,
      regularOnly: true, stockfish: { depth: 20, movetime: 2800 },
      level: { depth: 30, noise: 0, time: 4500 },
      img: "stockfish_cowboy.png", flag: "🤠", tag: "Final Boss · Real Stockfish 19",
      taunts: ["Its like shooting fish in a barrel!", "UCI says your cowboy hat is losing."] },
    { name: "Sheriff", key: "sheriff", season: 3, elo: 3500, boss: true,
      level: { depth: 22, noise: 0, time: 3800, style: "sheriff" },
      img: "sheriff.png", flag: "⭐", tag: "Final Boss · Aggressive Lawman",
      taunts: ["You Outlaws know guns but don't know chess", "This town ain't big enough for your king."] },
    { name: "Tumbleweed", key: "tumbleweed", season: 3, elo: "?", boss: true,
      regularOnly: true, stockfish: { depth: 26, movetime: 4200 },
      level: { depth: 36, noise: 0, time: 6000, style: "tumbleweed" },
      img: "tumbleweed.png", flag: "🌵", tag: "Final Boss · Really Hard to Beat",
      voice: "tumbleweed.wav", voiceText: "... whistling wind noises ...",
      taunts: ["*... whistling wind noises ...*", "*... rolls ominously toward your king ...*"] }
  ];
  BOTS = BOTS.concat(BOTS_S3);



  // ================= SEASON 4: A CHRISTMAS CAROL =================
  // `vibe` nudges the search towards a personality (see think()).
  var BOTS_S4 = [
    { name: "Scrooge", key: "scrooge", season: 4, elo: 1600,
      level: { depth: 4, noise: 30, time: 1300, vibe: "miser" },
      img: "bot_scrooge.png", flag: "🇬🇧", tag: "The Miser",
      taunts: ["Bah! Humbug!", "That pawn is MINE. I counted it.", "Sacrifice? Give something away? Never."],
      mateWin: ["Checkmate. I shall be charging interest."], mateLose: ["Take the king, but leave my money!"] },
    { name: "Marley", key: "marley", season: 4, elo: 1650,
      level: { depth: 4, noise: 25, time: 1500, vibe: "defend" },
      img: "bot_marley.png", flag: "🇬🇧", tag: "Chained Business Partner",
      taunts: ["*clank* ... *clank* ...", "I defend this position forever.", "Every blunder is another link in my chain."],
      mateWin: ["Business is concluded."], mateLose: ["Another link for the chain..."] },
    { name: "Ghost of Christmas Past", key: "past", season: 4, elo: 2050,
      level: { depth: 8, noise: 0, time: 2200, vibe: "book" },
      img: "bot_past.png", flag: "🇬🇧", tag: "Opening Theorist",
      taunts: ["I have seen this opening before.", "Remember move two? I do.", "This was not in the old books..."],
      mateWin: ["It has always ended this way."], mateLose: ["That line... I do not remember it."] },
    { name: "Ghost of Christmas Present", key: "present", season: 4, elo: 1200,
      level: { depth: 2, noise: 110, random: 0.12, time: 800, vibe: "wild" },
      img: "bot_present.png", flag: "🇬🇧", tag: "The Generous Attacker",
      taunts: ["Have my bishop! It's Christmas!", "SACRIFICE! And pass the turkey.", "Live in the moment! What moment was my queen in?"],
      mateWin: ["CHECKMATE! A feast for everyone!"], mateLose: ["Marvellous! Let us eat!"] },
    { name: "Ghost of Christmas Yet to Come", key: "yettocome", season: 4, elo: 2600, boss: true,
      level: { depth: 22, noise: 0, time: 4500 },
      img: "bot_yettocome.png", flag: "🇬🇧", tag: "Silent Phantom · Final Boss",
      taunts: ["...", "*points at your king*", "*points at an empty grave*"],
      mateWin: ["..."], mateLose: ["..."] },
    { name: "Tiny Tim", key: "tinytim", season: 4, elo: 4500, boss: true,
      level: { depth: 32, noise: 0, time: 5500, vibe: "pawns" },
      img: "bot_tinytim.png", flag: "🇬🇧", tag: "Never Resigns · Final Boss",
      taunts: ["God bless us, every one!", "My little pawn is going all the way!", "I never give up!"],
      mateWin: ["My pawns and I did it!"], mateLose: ["What a lovely game! Again?"] },
    { name: "Bob Cratchit", key: "cratchit", season: 4, elo: 1350,
      level: { depth: 3, noise: 55, time: 1000, vibe: "defend" },
      img: "bot_cratchit.png", flag: "🇬🇧", tag: "Humble Defender",
      taunts: ["May I have one more piece of coal?", "Short on time, sir. Short on everything.", "A stalemate would do nicely."],
      mateWin: ["Oh! Me? Thank you, sir!"], mateLose: ["Back to work, then."] },
    { name: "Fred", key: "fred", season: 4, elo: 1450,
      level: { depth: 3, noise: 40, time: 1100, vibe: "attack" },
      img: "bot_fred.png", flag: "🇬🇧", tag: "Cheerful Nephew",
      taunts: ["Merry Christmas, uncle!", "You took my rook? No hard feelings!", "Open files and open hearts!"],
      mateWin: ["Checkmate! Do come to dinner."], mateLose: ["Well played! Dinner is still on."] },
    { name: "Mr. Fezziwig", key: "fezziwig", season: 4, elo: 1850,
      level: { depth: 5, noise: 35, time: 1700, vibe: "knights" },
      img: "bot_fezziwig.png", flag: "🇬🇧", tag: "Life of the Party",
      taunts: ["Clear the floor! My knights want to dance!", "A romantic sacrifice, my boy!", "No more work tonight. Only chess!"],
      mateWin: ["What a splendid ball!"], mateLose: ["Bravo! Strike up the fiddle!"] },
    { name: "Belle", key: "belle", season: 4, elo: 5900, boss: true,
      level: { depth: 40, noise: 0, time: 7000 },
      img: "bot_belle.png", flag: "🇬🇧", tag: "Cold Precision · Final Boss",
      taunts: ["This trade no longer makes sense. Goodbye.", "You chose material over me.", "Enjoy your endgame. Alone."],
      mateWin: ["I release you."], mateLose: ["I wish you happiness."] }
  ];
  BOTS = BOTS.concat(BOTS_S4);


  // ================= SEASON 2: RANDOM EVENTS =================
  // Up to 3 random events per match, rolled at game start. Frequent, but not
  // every game. // season 2 — events only change the larp rules humans play
  // with; bots are never affected.
  var EVENTS = [
    { id: "killKing", name: "Regicide Only", desc: "Checkmate means nothing. You must KILL the king. Checks can be ignored." },
    { id: "anyEP", name: "Universal En Passant", desc: "Any pawn can en passant, any time." },
    { id: "anyCastle", name: "Wild Castling", desc: "Kings castle with ANY piece, ANY distance, any time." },
    { id: "ownKill", name: "Friendly Fire", desc: "You can capture your own pieces." },
    { id: "jumpOwn", name: "Ghost Pieces", desc: "Your sliding pieces jump over your own pieces." },
    { id: "unicorn", name: "Unicorns! 🦄", desc: "Your knights are replaced by unicorns with a strange leap pattern." }
  ];
  var activeEvents = [];

  function ev(id) { return activeEvents.some(function (e) { return e.id === id; }); }

  function rollEvents() {
    activeEvents = [];
    // happens frequently, but not every game
    if (Math.random() < 0.6) {
      var count = 1 + (Math.random() * 3 | 0); // 1..3 events
      var pool = EVENTS.slice();
      for (var i = 0; i < count && pool.length; i++) {
        activeEvents.push(pool.splice(Math.random() * pool.length | 0, 1)[0]);
      }
    }
    updateEventUI();
  }

  function updateEventUI() {
    var banner = document.getElementById("event-banner");
    if (!activeEvents.length) {
      banner.classList.remove("on");
      banner.innerHTML = "";
      return;
    }
    banner.classList.add("on");
    banner.innerHTML = "🎲 " + activeEvents.map(function (e) {
      return "<b>" + e.name + "</b> — " + e.desc;
    }).join(" &nbsp;•&nbsp; ");
  }

  function showEventReveal() {
    var list = document.getElementById("event-list");
    var sub = document.getElementById("event-sub");
    list.innerHTML = "";
    if (!activeEvents.length) {
      sub.textContent = "The school gods rolled the dice... nothing happened this time. Plain larp chess!";
    } else {
      sub.textContent = "The school gods rolled the dice for this match:";
      activeEvents.forEach(function (e) {
        var d = document.createElement("div");
        d.className = "event-card";
        d.innerHTML = e.name + "<br><small style='font-weight:600;color:#6b6b8f'>" + e.desc + "</small>";
        list.appendChild(d);
      });
    }
    document.getElementById("event-overlay").classList.remove("hidden");
  }


  var DEFAULT_TOP = { name: "Spillari 2", rating: "(2500)", flag: "🇮🇸" };

  // ================= SEASON 1 ENGINE =================
  // Self-contained (it gets copied into a Web Worker), so it must not use anything outside itself.
  function larpEngine() {
    // squares 0..63 (row*8+col, row 0 = rank 8). pieces: 1..6 = white P N B R Q K, +8 = black
    var P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
    var VAL = [0, 100, 310, 330, 500, 900, 0];
    var LARPVAL = [0, 100, 300, 450, 500, 1100, 0]; // jumping bishops are scary
    var MATE = 100000, INF = 1000000;
    var bd = new Int8Array(64), kings = [0, 0], larp = [true, false];
    var rights = 0, ep = -1, hA = 0, hB = 0, nodes = 0, deadline = 0, stop = false;
    var tt = new Map(), killers = [], hist = new Int32Array(64 * 64), seen = {};

    var KN = [], KG = [], RAYS = [];
    var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    var JUMPS = [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]];
    function on(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
    for (var s = 0; s < 64; s++) {
      var sr = s >> 3, sc = s & 7;
      KN.push(JUMPS.filter(function (d) { return on(sr + d[0], sc + d[1]); }).map(function (d) { return s + d[0] * 8 + d[1]; }));
      KG.push(DIRS.filter(function (d) { return on(sr + d[0], sc + d[1]); }).map(function (d) { return s + d[0] * 8 + d[1]; }));
      RAYS.push(DIRS.map(function (d) {
        var out = [];
        for (var i = 1; on(sr + d[0] * i, sc + d[1] * i); i++) out.push(s + (d[0] * i) * 8 + d[1] * i);
        return out;
      }));
    }
    var Z1 = [], Z2 = [];
    for (var z = 0; z < 16 * 64 + 100; z++) { Z1.push(Math.random() * 4294967296 | 0); Z2.push(Math.random() * 4294967296 | 0); }

    function set(sq, p) {
      var old = bd[sq];
      if (old) {
        hA ^= Z1[old * 64 + sq]; hB ^= Z2[old * 64 + sq];
        if ((old & 7) === K) kings[old >> 3]--;
      }
      bd[sq] = p;
      if (p) {
        hA ^= Z1[p * 64 + sq]; hB ^= Z2[p * 64 + sq];
        if ((p & 7) === K) kings[p >> 3]++;
      }
    }

    function attacked(s, by) {
      var base = by << 3, i, j, ray, p, list = KN[s];
      for (i = 0; i < list.length; i++) if (bd[list[i]] === base + N) return true;
      list = KG[s];
      for (i = 0; i < list.length; i++) if (bd[list[i]] === base + K) return true;
      var r = s >> 3, c = s & 7, isLarp = larp[by];
      // pawns: larp pawns hit both ways, regular ones only forward
      if (r < 7 && (isLarp || by === 0)) {
        if (c > 0 && bd[s + 7] === base + P) return true;
        if (c < 7 && bd[s + 9] === base + P) return true;
      }
      if (r > 0 && (isLarp || by === 1)) {
        if (c > 0 && bd[s - 9] === base + P) return true;
        if (c < 7 && bd[s - 7] === base + P) return true;
      }
      for (i = 0; i < 8; i++) {
        ray = RAYS[s][i];
        var diag = i >= 4;
        for (j = 0; j < ray.length; j++) {
          p = bd[ray[j]];
          if (!p) continue;
          if ((p >> 3) === by) {
            var t = p & 7;
            if (diag ? (t === B || t === Q) : (t === R || t === Q)) return true;
            if (!diag && j === 0 && isLarp && t === B) return true; // adjacent bishop
          }
          if (!(diag && isLarp)) break; // larp diagonals jump over everything
        }
      }
      return false;
    }
    function inCheck(side) {
      if (!kings[side]) return true;
      var k = (side << 3) + K, left = kings[side];
      for (var s = 0; left && s < 64; s++) {
        if (bd[s] !== k) continue;
        left--;
        if (attacked(s, side ^ 1)) return true;
      }
      return false;
    }

    // move = from | to<<6 | promo<<12 | flag<<15   (flag 1 = en passant, 2 = castle, 3 = double push)
    function generate(side, capturesOnly) {
      var out = [], isLarp = larp[side], s, i, j, t, ray;
      function add(f, to, promo, flag) { out.push(f | (to << 6) | (promo << 12) | (flag << 15)); }
      function step(f, to) { // non-pawn: empty or enemy
        var q = bd[to];
        if (q ? (q >> 3) !== side : !capturesOnly) add(f, to, 0, 0);
      }
      function pawn(f, to, flag) {
        if ((to >> 3) === (side ? 7 : 0)) {
          add(f, to, Q, flag); add(f, to, N, flag);
          if (!capturesOnly) { add(f, to, R, flag); add(f, to, B, flag); if (isLarp) add(f, to, K, flag); }
        } else add(f, to, 0, flag);
      }
      for (s = 0; s < 64; s++) {
        var p = bd[s];
        if (!p || (p >> 3) !== side) continue;
        t = p & 7;
        var r = s >> 3, c = s & 7;
        if (t === P) {
          var fwd = side ? 1 : -1;
          for (var d = 0; d < (isLarp ? 2 : 1); d++) {
            var dr = d ? -fwd : fwd, nr = r + dr;
            if (nr < 0 || nr > 7) continue;
            var one = nr * 8 + c;
            if (!bd[one] && (!capturesOnly || nr === (side ? 7 : 0))) {
              pawn(s, one, 0);
              var two = one + dr * 8;
              if (nr + dr >= 0 && nr + dr <= 7 && !bd[two] && (isLarp || r === (side ? 1 : 6))) add(s, two, 0, 3);
            }
            for (var dc = -1; dc <= 1; dc += 2) {
              if (c + dc < 0 || c + dc > 7) continue;
              var to = one + dc;
              if (bd[to]) { if ((bd[to] >> 3) !== side) pawn(s, to, 0); }
              else if (to === ep && bd[r * 8 + c + dc] === ((side ^ 1) << 3) + P) add(s, to, 0, 1);
            }
          }
        } else if (t === N) {
          for (i = 0; i < KN[s].length; i++) step(s, KN[s][i]);
        } else if (t === K) {
          for (i = 0; i < KG[s].length; i++) step(s, KG[s][i]);
          var home = side ? 4 : 60;
          if (s === home && !capturesOnly) {
            for (var w = 0; w < 2; w++) { // 0 = queenside, 1 = kingside
              var corner = home + (w ? 3 : -4), mid = home + (w ? 1 : -1), dest = home + (w ? 2 : -2);
              var cp = bd[corner];
              if (!(rights & (1 << (side * 3))) || !cp || (cp >> 3) !== side || (cp & 7) === K || bd[mid] || bd[dest]) continue;
              if (!isLarp) {
                if ((cp & 7) !== R || !(rights & (1 << (side * 3 + 1 + w))) || (!w && bd[home - 3])) continue;
                if (attacked(s, side ^ 1) || attacked(mid, side ^ 1)) continue;
              }
              add(s, dest, 0, 2);
            }
          }
        } else {
          var from = t === B ? 4 : 0, end = t === R ? 4 : 8;
          for (i = from; i < end; i++) {
            ray = RAYS[s][i];
            var jumps = isLarp && i >= 4;
            for (j = 0; j < ray.length; j++) {
              step(s, ray[j]);
              if (bd[ray[j]] && !jumps) break;
            }
          }
          if (t === B && isLarp) {
            for (i = 0; i < 4; i++) {
              ray = RAYS[s][i];
              if (ray.length && bd[ray[0]] && (bd[ray[0]] >> 3) !== side) add(s, ray[0], 0, 0);
            }
          }
        }
      }
      return out;
    }

    // returns an undo record
    function make(m) {
      var from = m & 63, to = (m >> 6) & 63, promo = (m >> 12) & 7, flag = m >> 15;
      var p = bd[from], side = p >> 3;
      var u = { sq: [from, to], was: [p, bd[to]], rights: rights, ep: ep, hA: hA, hB: hB };
      function touch(sq, v) { u.sq.push(sq); u.was.push(bd[sq]); set(sq, v); }
      set(from, 0);
      set(to, promo ? (side << 3) + promo : p);
      if (flag === 1) touch((from & 56) + (to & 7), 0);
      if (flag === 2) {
        var corner = (from & 56) + (to > from ? 7 : 0);
        var moved = bd[corner];
        touch(corner, 0);
        touch((from + to) >> 1, moved);
      }
      // castling rights: per side, bit 0 = king unmoved, 1 = a-corner, 2 = h-corner
      if (from === 60) rights &= ~1; if (from === 4) rights &= ~8;
      if (from === 56) rights &= ~2; if (from === 63) rights &= ~4;
      if (from === 0) rights &= ~16; if (from === 7) rights &= ~32;
      ep = flag === 3 ? (from + to) >> 1 : -1;
      return u;
    }
    function unmake(u) {
      for (var i = u.sq.length - 1; i >= 0; i--) set(u.sq[i], u.was[i]);
      rights = u.rights; ep = u.ep; hA = u.hA; hB = u.hB;
    }
    // a side that follows check rules may not leave a king hanging; a cheating bot doesn't care
    var ignoreCheck = [false, false];
    function play(m, side) {
      var u = make(m);
      if (!ignoreCheck[side] && inCheck(side)) { unmake(u); return null; }
      return u;
    }

    function evaluate(side) {
      var score = 0, heavy = 0, s, p;
      for (s = 0; s < 64; s++) { p = bd[s] & 7; if (p > P && p < K) heavy += VAL[p]; }
      var endgame = heavy < 2600;
      var bishops = [0, 0];
      for (s = 0; s < 64; s++) {
        p = bd[s];
        if (!p) continue;
        var side2 = p >> 3, t = p & 7, r = s >> 3, c = s & 7;
        var adv = side2 ? r : 7 - r; // 0 = own back rank
        var centre = 6 - (Math.abs(2 * r - 7) + Math.abs(2 * c - 7)) / 2; // 6 middle, -1 corner
        var v = (larp[side2] ? LARPVAL : VAL)[t];
        if (t === P) {
          v += adv * (endgame ? 12 : 4) + (c > 1 && c < 6 ? adv * 4 : 0);
          if (adv === 6) v += 60;
        } else if (t === N) v += centre * 9;
        else if (t === B) { v += centre * 4 - (adv === 0 ? 12 : 0); bishops[side2]++; }
        else if (t === R) v += adv === 6 ? 25 : (c === 3 || c === 4 ? 8 : 0);
        else if (t === Q) v += centre * 2;
        else if (t === K) {
          if (endgame) v += centre * 12;
          else {
            v += -adv * 22 + (c <= 2 || c >= 6 ? 30 : 0);
            var front = s + (side2 ? 8 : -8);
            if (adv < 2) for (var k = -1; k <= 1; k++) if (c + k >= 0 && c + k < 8 && bd[front + k] === (side2 << 3) + P) v += 12;
          }
        }
        score += side2 === side ? v : -v;
      }
      if (bishops[side] > 1) score += 30;
      if (bishops[side ^ 1] > 1) score -= 30;
      return score + 10;
    }

    function order(moves, first, ply) {
      var scores = moves.map(function (m) {
        if (m === first) return 1e9;
        var victim = bd[(m >> 6) & 63] & 7, promo = (m >> 12) & 7;
        if (victim || promo) return 1e8 + (victim === K ? 1e6 : VAL[victim] * 10) + VAL[promo] - VAL[bd[m & 63] & 7] / 10;
        if (killers[ply] && (killers[ply][0] === m || killers[ply][1] === m)) return 1e7;
        return hist[m & 4095];
      });
      var idx = moves.map(function (_, i) { return i; }).sort(function (a, b) { return scores[b] - scores[a]; });
      return idx.map(function (i) { return moves[i]; });
    }

    function tick() {
      if ((++nodes & 1023) === 0 && deadline && Date.now() > deadline) stop = true;
    }

    function quiesce(side, alpha, beta, ply) {
      tick();
      if (stop) return 0;
      if (!kings[side]) return -MATE + ply;
      var stand = evaluate(side);
      if (stand >= beta || ply > 40) return stand;
      if (stand > alpha) alpha = stand;
      var moves = order(generate(side, true), 0, ply);
      for (var i = 0; i < moves.length; i++) {
        var victim = bd[(moves[i] >> 6) & 63] & 7;
        if (victim && victim !== K && !((moves[i] >> 12) & 7) && stand + LARPVAL[victim] + 200 < alpha) continue;
        var u = play(moves[i], side);
        if (!u) continue;
        var score = -quiesce(side ^ 1, -beta, -alpha, ply + 1);
        unmake(u);
        if (score >= beta) return score;
        if (score > alpha) alpha = score;
      }
      return alpha;
    }

    function search(side, depth, alpha, beta, ply) {
      tick();
      if (stop) return 0;
      if (!kings[side]) return -MATE + ply;
      var key = (hA >>> 0) * 2097152 + ((hB ^ Z1[1024 + side] ^ Z2[1032 + rights] ^ Z1[1100 + ep + 1]) >>> 11);
      if (seen[key]) return 0; // going back to an old position = draw
      var check = !ignoreCheck[side] && inCheck(side);
      if (check && ply < 20) depth++;
      if (depth <= 0) return quiesce(side, alpha, beta, ply);
      var e = tt.get(key), best = 0;
      if (e) {
        best = e.move;
        if (e.depth >= depth && Math.abs(e.score) < MATE - 1000) {
          if (e.flag === 0) return e.score;
          if (e.flag > 0 && e.score >= beta) return e.score;
          if (e.flag < 0 && e.score <= alpha) return e.score;
        }
      }
      var moves = order(generate(side, false), best, ply);
      var bestScore = -INF, bestMove = 0, legal = 0, a0 = alpha;
      seen[key] = true;
      for (var i = 0; i < moves.length; i++) {
        var m = moves[i];
        var quiet = !bd[(m >> 6) & 63] && !((m >> 12) & 7);
        var u = play(m, side);
        if (!u) continue;
        legal++;
        var score;
        if (legal === 1) score = -search(side ^ 1, depth - 1, -beta, -alpha, ply + 1);
        else {
          var cut = depth >= 3 && quiet && !check && legal > 4 ? (legal > 12 && depth >= 5 ? 2 : 1) : 0;
          score = -search(side ^ 1, depth - 1 - cut, -alpha - 1, -alpha, ply + 1);
          if (score > alpha && (cut || score < beta)) score = -search(side ^ 1, depth - 1, -beta, -alpha, ply + 1);
        }
        unmake(u);
        if (stop) break;
        if (score > bestScore) { bestScore = score; bestMove = m; }
        if (score > alpha) alpha = score;
        if (alpha >= beta) {
          if (quiet) {
            if (!killers[ply]) killers[ply] = [0, 0];
            if (killers[ply][0] !== m) { killers[ply][1] = killers[ply][0]; killers[ply][0] = m; }
            hist[m & 4095] += depth * depth;
          }
          break;
        }
      }
      delete seen[key];
      if (stop) return 0;
      if (!legal) return check ? -MATE + ply : 0;
      if (tt.size > 400000) tt.clear();
      tt.set(key, { depth: depth, score: bestScore, move: bestMove, flag: bestScore >= beta ? 1 : bestScore <= a0 ? -1 : 0 });
      return bestScore;
    }

    // pos: { board, lastMove, moves, cheat }   level: { depth, time, noise, random }
    function think(pos, level) {
      var codes = { p: P, n: N, b: B, r: R, q: Q, k: K };
      var r, c, i;
      bd.fill(0); kings = [0, 0]; hA = hB = 0; tt.clear(); killers = []; hist.fill(0); seen = {};
      for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) {
        var x = pos.board[r][c];
        if (x) set(r * 8 + c, (x[0] === "b" ? 8 : 0) + codes[x[1]]);
      }
      larp = [true, !!pos.cheat];
      ignoreCheck = [false, !!pos.cheat];
      rights = 63;
      pos.moves.forEach(function (m) {
        var f = m.from[0] * 8 + m.from[1];
        if (f === 60) rights &= ~1; if (f === 4) rights &= ~8;
        if (f === 56) rights &= ~2; if (f === 63) rights &= ~4;
        if (f === 0) rights &= ~16; if (f === 7) rights &= ~32;
      });
      ep = -1;
      var lm = pos.lastMove;
      if (lm && lm.from[1] === lm.to[1] && Math.abs(lm.from[0] - lm.to[0]) === 2 && (bd[lm.to[0] * 8 + lm.to[1]] & 7) === P) {
        ep = ((lm.from[0] + lm.to[0]) / 2) * 8 + lm.to[1];
      }

      var side = 1; // the bot is always black
      var root = generate(side, false).filter(function (m) {
        var u = play(m, side);
        if (u) unmake(u);
        return !!u;
      });
      if (!root.length) return null;
      function out(m) {
        var f = m & 63, t = (m >> 6) & 63, promo = (m >> 12) & 7;
        return { from: [f >> 3, f & 7], to: [t >> 3, t & 7], promo: promo ? " pnbrqk"[promo] : null };
      }
      function styled(fallback) {
        var style = level.style;
        if (!style) return fallback;
        function at(fr, fc, tr, tc) {
          for (var k = 0; k < root.length; k++) {
            if ((root[k] & 63) === fr * 8 + fc && ((root[k] >> 6) & 63) === tr * 8 + tc) return root[k];
          }
          return null;
        }
        function randomOf(pool) { return pool.length ? pool[Math.random() * pool.length | 0] : fallback; }
        function matching(type) {
          return root.filter(function (m) { return (bd[m & 63] & 7) === type; });
        }
        function captures() {
          return root.filter(function (m) { return !!bd[(m >> 6) & 63] || (m >> 15) === 1; });
        }
        var pool, preferred, blackMoves;
        if (style === "wyatt") {
          blackMoves = pos.moves.filter(function (m) { return m.color === "b"; }).length;
          // e7e5, b8c6, then c6d4: the saloon's very questionable Alien Gambit.
          preferred = blackMoves === 0 ? at(1, 4, 3, 4) : blackMoves === 1 ? at(0, 1, 2, 2) : blackMoves === 2 ? at(2, 2, 3, 3) : null;
          if (preferred !== null && Math.random() < 0.94) return preferred;
          pool = captures();
          return pool.length && Math.random() < 0.35 ? randomOf(pool) : fallback;
        }
        if (style === "pearl") {
          pool = matching(P);
          return pool.length && Math.random() < 0.8 ? randomOf(pool) : fallback;
        }
        if (style === "bandit") {
          pool = root.filter(function (m) { return !bd[(m >> 6) & 63] && !(m >> 15) && !((m >> 12) & 7); });
          return pool.length && Math.random() < 0.9 ? randomOf(pool) : fallback;
        }
        if (style === "cactus") {
          pool = captures();
          // Uniform among captures means a pawn is just as huggable as a queen.
          return pool.length && Math.random() < 0.94 ? randomOf(pool) : fallback;
        }
        if (style === "bartender") return Math.random() < 0.88 ? randomOf(root) : fallback;
        if (style === "horse") {
          pool = matching(N);
          return pool.length && Math.random() < 0.76 ? randomOf(pool) : fallback;
        }
        if (style === "sheriff") {
          pool = root.filter(function (m) {
            var u = play(m, side);
            if (!u) return false;
            var check = inCheck(side ^ 1);
            unmake(u);
            return check;
          });
          if (pool.length && Math.random() < 0.78) return randomOf(pool);
          pool = captures();
          return pool.length && Math.random() < 0.58 ? randomOf(pool) : fallback;
        }
        if (style === "tumbleweed" && Math.random() < 0.08) return randomOf(root);
        return fallback;
      }
      // Beginners sometimes just move something. Styled bots apply their
      // personality after search instead of bypassing it here.
      if (!level.style && Math.random() < (level.random || 0)) return out(root[Math.random() * root.length | 0]);

      nodes = 0; stop = false;
      deadline = level.time ? Date.now() + level.time : 0;
      var list = order(root, 0, 0), best = list[0];
      var noisy = level.noise > 0;
      var noise = {};
      list.forEach(function (m) { noise[m] = noisy ? (Math.random() - 0.5) * 2 * level.noise : 0; });
      // Season 4 personalities: a small centipawn bonus, so a bot only indulges
      // its habit when that move is nearly as good as the best one.
      var bias = {};
      var played = pos.moves.filter(function (m) { return m.color === "b"; }).length;
      list.forEach(function (m) { bias[m] = level.vibe ? vibeBonus(m) : 0; noise[m] += bias[m]; });
      function vibeBonus(m) {
        var f = m & 63, t = (m >> 6) & 63, type = bd[f] & 7, victim = bd[t] & 7;
        var advance = (t >> 3) - (f >> 3); // positive = towards white
        function gives() {
          var u = play(m, side);
          if (!u) return false;
          var check = inCheck(0);
          unmake(u);
          return check;
        }
        switch (level.vibe) {
          case "miser": return victim ? 40 : 0;
          case "defend": return advance < 0 ? 25 : advance === 0 ? 10 : 0;
          case "wild": return (victim ? 120 : 0) + (gives() ? 120 : 0) + advance * 20;
          case "attack": return (gives() ? 50 : 0) + advance * 8;
          case "knights": return type === N ? 40 : 0;
          case "pawns": return type === P && advance > 0 ? 25 : 0;
          case "book": {
            // [from, to] squares for e5/Nc6/Nf6/Bc5/castle, or d5 setups vs 1.d4
            var first = pos.moves[0];
            var queenPawn = first && first.to[1] === 3;
            var lines = queenPawn ? [[11, 27], [6, 21], [12, 20], [5, 12], [4, 6]]
                                  : [[12, 28], [1, 18], [6, 21], [5, 26], [4, 6]];
            var next = lines[played];
            return next && next[0] === f && next[1] === t ? 70 : 0;
          }
        }
        return 0;
      }
      // the Ghost of the Past gets lost once the old books run out
      if (level.vibe === "book" && played >= 12) {
        noisy = true;
        list.forEach(function (m) { noise[m] += (Math.random() - 0.5) * 90; });
      }
      for (var depth = 1; depth <= level.depth && !stop; depth++) {
        var alpha = -INF, iterBest = 0, scored = [];
        for (i = 0; i < list.length; i++) {
          var u = play(list[i], side);
          var score;
          if (noisy) { // every move needs an exact score so the noise is fair
            score = -search(side ^ 1, depth - 1, -INF, INF, 1) + noise[list[i]];
          } else {
            var extra = bias[list[i]], floor = alpha - extra;
            if (i === 0) score = -search(side ^ 1, depth - 1, -INF, -floor, 1);
            else {
              score = -search(side ^ 1, depth - 1, -floor - 1, -floor, 1);
              if (score > floor) score = -search(side ^ 1, depth - 1, -INF, -floor, 1);
            }
            score += extra;
          }
          unmake(u);
          if (stop) break;
          scored.push(score);
          if (score > alpha) { alpha = score; iterBest = list[i]; }
        }
        if (iterBest) {
          best = iterBest;
          list = [best].concat(list.filter(function (m) { return m !== best; }));
        }
        if (alpha > MATE - 100) break;
      }
      return out(styled(best));
    }
    return { think: think, _generate: generate, _play: play, _unmake: unmake };
  }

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
  var moveRecords = [];    // immutable before/after positions used by game review
  var gameResult = null;   // { winner: "w" | "b" | null, reason: string }
  var reviewTimer = null;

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

  // ---- Season 3 music and bot voices ----
  var s3Music = new Audio("s3_music.mp3");
  s3Music.loop = true;
  s3Music.volume = 0;
  var s3MusicTimer = null;
  var voiceCache = {};
  var botVoice = null;

  function updateS3Music() {
    var pickerOpen = !document.getElementById("bot-overlay").classList.contains("hidden");
    var browsingOtherSeason = pickerOpen && typeof rosterSeason !== "undefined" && rosterSeason !== 3;
    var wanted = soundOn && mode === "bot" && bot && bot.season === 3 && !browsingOtherSeason;
    if (s3MusicTimer) { clearInterval(s3MusicTimer); s3MusicTimer = null; }
    var target = wanted ? 0.32 : 0;
    if (wanted) {
      try {
        var promise = s3Music.play();
        if (promise && promise.catch) promise.catch(function () {});
      } catch (e) {}
    }
    s3MusicTimer = setInterval(function () {
      var difference = target - s3Music.volume;
      if (Math.abs(difference) < 0.015) {
        s3Music.volume = target;
        clearInterval(s3MusicTimer);
        s3MusicTimer = null;
        if (!wanted) s3Music.pause();
        return;
      }
      s3Music.volume = Math.max(0, Math.min(1, s3Music.volume + difference * 0.16));
    }, 45);
  }

  function playBotVoice(who) {
    if (!soundOn || !who || !who.voice) return;
    if (botVoice) { botVoice.pause(); botVoice = null; }
    var a = voiceCache[who.voice];
    if (!a) { a = new Audio(who.voice); voiceCache[who.voice] = a; }
    botVoice = a;
    try {
      a.currentTime = 0;
      a.volume = 0.9;
      var promise = a.play();
      if (promise && promise.catch) promise.catch(function () {
        // Speech fallback is only for browsers that block or cannot decode WAV.
        if (soundOn && who.voiceText && "speechSynthesis" in window) {
          var utterance = new SpeechSynthesisUtterance(who.voiceText);
          utterance.rate = 0.95;
          window.speechSynthesis.speak(utterance);
        }
      });
    } catch (e) {}
  }

  // ================= SEASON 4 SOUNDS =================
  // All files sit next to script.js. Names are case-sensitive on GitHub Pages.
  var S4_FILES = {
    checkmate: ["Checkmate1.mp3", "Checkmate2.mp3"],
    checkmated: ["get_checkmated.mp3"],
    intro: ["intro.mp3"],
    press: ["pressbutton.mp3"],
    music: ["have-a-jolly-chess-match.mp3"]
  };
  var s4Audio = {};
  Object.keys(S4_FILES).forEach(function (k) {
    s4Audio[k] = S4_FILES[k].map(function (file) { return new Audio(file); });
  });
  var s4Music = s4Audio.music[0];
  s4Music.loop = true;
  s4Music.volume = 0.32;
  var s4MusicOn = load("s4Music", "on") === "on";
  var s4IntroPlaying = false;

  function playS4(kind) {
    if (!soundOn) return null;
    var list = s4Audio[kind];
    var a = list[Math.random() * list.length | 0];
    try {
      a.currentTime = 0;
      var promise = a.play();
      if (promise && promise.catch) promise.catch(function () {
        if (kind === "intro") endS4Intro();
      });
    } catch (e) {}
    return a;
  }

  // the loop waits for the intro to finish so they don't talk over each other
  function updateS4Music() {
    var inS4 = document.body.classList.contains("s4");
    if (s4IntroPlaying && (!inS4 || !soundOn)) {
      s4Audio.intro[0].pause();
      s4IntroPlaying = false;
    }
    if (inS4 && soundOn && s4MusicOn && !s4IntroPlaying) {
      if (s4Music.paused) {
        var promise = s4Music.play();
        if (promise && promise.catch) promise.catch(function () {});
      }
    } else if (!s4Music.paused) {
      s4Music.pause();
    }
  }
  function endS4Intro() {
    s4IntroPlaying = false;
    updateS4Music();
  }
  function startS4Intro() {
    if (!soundOn) return;
    s4IntroPlaying = true;
    updateS4Music();
    var a = playS4("intro");
    a.onended = endS4Intro;
    a.onerror = endS4Intro;
    if (a.error) endS4Intro(); // file missing or unreadable
  }

  // every button press while Season 4 is showing (the S4 tab plays the intro instead)
  document.addEventListener("click", function (e) {
    if (!document.body.classList.contains("s4")) return;
    var button = e.target.closest && e.target.closest('button, [role="button"], .season-tab');
    if (!button || button.dataset.season === "4") return;
    playS4("press");
  }, true);

  // Browsers may require one more gesture before allowing looping audio.
  document.addEventListener("pointerdown", function () { updateS3Music(); updateS4Music(); }, { passive: true });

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
  // // season 2 event "anyEP": any pawn can en passant any time
  function canEP(r, c, rr, cc, color) {
    // universal en passant: just needs an enemy pawn sitting beside us
    if (ev("anyEP")) {
      var anyEp = board[r] && board[r][cc];
      return !!anyEp && anyEp[1] === "p" && anyEp[0] !== color && !board[rr][cc];
    }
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
  // Stockfish bots always play regular chess, even if global cheat mode is on.
  function botUsesCheat() { return botCheat && !(bot && bot.regularOnly); }
  // the honest bot (black, bot mode, cheating off) plays regular chess
  function usesNormalRules(color) { return mode === "bot" && color === "b" && !botUsesCheat(); }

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
  function pieceDests(r, c, human) {
    var p = board[r][c];
    var color = p[0], type = p[1];
    var out = [];
    // // season 2: random events only ever apply to human larp moves, never bots
    var hEv = function (id) { return human === true && ev(id); };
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
      // // season 2 event "unicorn": knights become unicorns with a special leap pattern
      if (hEv("unicorn")) {
        // X squares: move & capture (leaps over pieces)
        [[0, 2], [0, -2], [1, 2], [1, -2], [-1, 2], [-1, -2], [2, -1], [2, 0], [2, 1], [-2, -1], [-2, 0], [-2, 1]].forEach(function (d) { add(r + d[0], c + d[1]); });
        // o squares: move only, cannot capture
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) {
          var rr = r + d[0], cc = c + d[1];
          if (!inB(rr, cc)) return;
          if (board[rr][cc]) unicornMoveOnly.push(rr * 8 + cc);
          else out.push([rr, cc]);
        });
        return out;
      }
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
          if (board[rr][cc]) {
            var q2 = board[rr][cc];
            if (q2[0] === color) {
              // // season 2: "ownKill" lets you capture your own pieces; "jumpOwn" lets you jump them
              if (hEv("ownKill")) out.push([rr, cc]);
              if (!hEv("jumpOwn")) break;
              continue;
            }
            out.push([rr, cc]); break;
          }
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
          if (board[rr][cc]) {
            var q3 = board[rr][cc];
            if (q3[0] === color) {
              // // season 2: ownKill / jumpOwn (see rook)
              if (hEv("ownKill")) out.push([rr, cc]);
              if (!hEv("jumpOwn")) break;
              continue;
            }
            out.push([rr, cc]); break;
          }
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
      // // season 2 event "anyCastle": castle with ANY piece at ANY distance,
      // any time, even in check. King rides along its rank, partner joins it.
      if (hEv("anyCastle")) {
        [-1, 1].forEach(function (dc) {
          for (var i = 2; i < 8; i++) {
            var cc = c + dc * i;
            if (cc < 0 || cc > 7) break;
            if (!board[r][cc]) out.push([r, cc]); // the ride; partner picked in makeMove
          }
        });
        return out;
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
  var unicornMoveOnly = []; // // season 2: unicorn "o" squares (move only, no capture)
  function legalDests(r, c) {
    var p = board[r][c];
    if (!p) return [];
    var color = p[0];
    unicornMoveOnly = [];
    return pieceDests(r, c, true).filter(function (d) {
      var t = board[d[0]][d[1]];
      var key = d[0] * 8 + d[1];
      // // season 2 event "unicorn": o-squares can never capture
      if (unicornMoveOnly.indexOf(key) !== -1 && t) return false;
      if (t && t[0] === color) {
        // // season 2 event "ownKill": capturing your own pieces is allowed
        if (!ev("ownKill")) return false;
      }
      // pawn diagonal to empty square must be a real en passant (already filtered in pieceDests)
      if (p[1] === "p" && !t && d[1] !== c && !canEP(r, c, d[0], d[1], color)) return false;
      // // season 2 event "killKing": check rules are off, only killing the king wins
      if (ev("killKing")) return true;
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
    // // season 2 event "anyCastle": the king's ride along its rank is also a castle
    var isCastle = type === "k" && from[0] === to[0] && Math.abs(to[1] - from[1]) >= 2 &&
                   (!ev("anyCastle") || !target || target[0] !== color || Math.abs(to[1] - from[1]) === 2);

    // promotion: ask (rule 4, includes king)
    if (type === "p" && to[0] === promoRow(color) && !promoChoice) {
      pendingPromo = { from: from, to: to };
      document.getElementById("promo-overlay").classList.remove("hidden");
      return true;
    }

    var capturedPiece = target;
    var reviewBefore = JSON.parse(snapshot());
    history.push(snapshot());

    // en passant
    if (type === "p" && !target && from[1] !== to[1] && canEP(from[0], from[1], to[0], to[1], color)) {
      capturedPiece = board[from[0]][to[1]];
      board[from[0]][to[1]] = null;
      capture = true;
    }

    board[to[0]][to[1]] = piece;
    board[from[0]][from[1]] = null;

    var san;
    if (isCastle) {
      var kingside = to[1] > from[1];
      // // season 2 "anyCastle": partner is the FIRST piece scanning from the
      // edge inward (any piece, any distance). Otherwise it's the corner piece.
      var rookFrom = kingside ? 7 : 0;
      if (ev("anyCastle") && Math.abs(to[1] - from[1]) !== 2) {
        rookFrom = -1;
        var scan = kingside ? 7 : 0, sstep = kingside ? -1 : 1;
        for (var x = scan; x !== to[1]; x += sstep) {
          if (board[to[0]][x] && x !== from[1]) { rookFrom = x; break; }
        }
        if (rookFrom === -1) rookFrom = kingside ? 7 : 0;
      }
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
    moveRecords.push({
      san: san, color: color, piece: type, from: from.slice(), to: to.slice(),
      promo: promoChoice || null, captured: capturedPiece || null,
      before: reviewBefore, after: JSON.parse(snapshot())
    });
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
      finishGame(color, "king-captured");
      setBubble(ev("killKing")
        ? "REGICIDE! The king has been SLAIN. " + (color === "w" ? "White" : "Black") + " wins 💀👑"
        : "FUCK!!!");
      render();
      return true;
    }
    if (ev("killKing")) {
      // // season 2 event "killKing": checkmate does nothing. Only killing the
      // king ends the game (checks are ignored while this event is active).
      if (sideInCheck(opp)) setBubble("The king is in DANGER. Kill it to win! 💀");
    } else {
      var oppInCheck = sideInCheck(opp);
      if (!sideHasMove(opp)) {
        finishGame(oppInCheck ? color : null, oppInCheck ? "checkmate" : "stalemate");
        if (oppInCheck) {
          var base = "Checkmate! " + (color === "w" ? "White" : "Black") + " wins 👑";
          if (mode === "bot") base += " " + botMateLine(color === "b" ? "win" : "lose");
          setBubble(base);
        } else {
          setBubble("Stalemate... AH Almost almost");
        }
      } else if (oppInCheck) {
        setBubble("CHECK!");
      }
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
      if (botUsesCheat()) {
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
        if (!botUsesCheat() && attacked(m.to[0], m.to[1], "w")) {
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
      return botUsesCheat()
        ? ["q", "q", "r", "n", "b", "k"][Math.floor(Math.random() * 6)] // larp promo
        : ["q", "q", "q", "r", "n", "b"][Math.floor(Math.random() * 6)]; // regular promo
    }
    return null;
  }

  // Season 1 bots (the ones with a `level`) think in a Web Worker so the page doesn't freeze.
  // Magnus, Hikaru and GothamChess still follow the difficulty setting.
  var worker = null, localEngine = null, stockfishWorker = null;

  function thinkHere(pos, level, done) {
    // fallback without workers: cap the think time, since the page is frozen meanwhile
    setTimeout(function () {
      localEngine = localEngine || larpEngine();
      var capped = { depth: level.depth, noise: level.noise, random: level.random, style: level.style, time: Math.min(level.time || 1500, 1500) };
      done(localEngine.think(pos, capped));
    }, 30);
  }
  function think(pos, level, done) {
    stopThinking();
    try {
      var src = larpEngine.toString() +
        "\nvar engine = larpEngine(); onmessage = function (e) { postMessage(engine.think(e.data.pos, e.data.level)); };";
      var url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
      worker = new Worker(url);
      worker.onmessage = function (e) { URL.revokeObjectURL(url); done(e.data); };
      worker.onerror = function (e) { e.preventDefault(); URL.revokeObjectURL(url); stopThinking(); thinkHere(pos, level, done); };
      worker.postMessage({ pos: pos, level: level });
    } catch (e) { thinkHere(pos, level, done); }
  }
  function stopThinking() {
    if (worker) { worker.terminate(); worker = null; }
    if (stockfishWorker) { stockfishWorker.terminate(); stockfishWorker = null; }
  }

  function positionFEN() {
    var kings = { w: 0, b: 0 };
    var rows = [];
    for (var r = 0; r < 8; r++) {
      var row = "", empty = 0;
      for (var c = 0; c < 8; c++) {
        var p = board[r][c];
        if (!p) { empty++; continue; }
        if (empty) { row += empty; empty = 0; }
        if (p[1] === "k") kings[p[0]]++;
        if (p[1] === "p" && (r === 0 || r === 7)) return null;
        row += p[0] === "w" ? p[1].toUpperCase() : p[1];
      }
      if (empty) row += empty;
      rows.push(row);
    }
    // Promoted extra kings and other non-standard positions are not valid UCI FEN.
    if (kings.w !== 1 || kings.b !== 1 || !botMoves().length) return null;
    function right(color, rookCol, letter) {
      var home = color === "w" ? 7 : 0;
      if (board[home][4] !== color + "k" || board[home][rookCol] !== color + "r") return "";
      var moved = moves.some(function (m) {
        return m.color === color && ((m.from[0] === home && (m.from[1] === 4 || m.from[1] === rookCol)) ||
          (m.to[0] === home && m.to[1] === rookCol));
      });
      return moved ? "" : letter;
    }
    var castling = right("w", 7, "K") + right("w", 0, "Q") + right("b", 7, "k") + right("b", 0, "q") || "-";
    var ep = "-";
    if (lastMove && lastMove.from[1] === lastMove.to[1] && Math.abs(lastMove.from[0] - lastMove.to[0]) === 2) {
      var lp = board[lastMove.to[0]][lastMove.to[1]];
      if (lp && lp[1] === "p") ep = sqName((lastMove.from[0] + lastMove.to[0]) / 2, lastMove.from[1]);
    }
    return rows.join("/") + " b " + castling + " " + ep + " 0 " + (Math.floor(moves.length / 2) + 1);
  }

  function uciToMove(uci) {
    if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return null;
    return {
      from: [8 - parseInt(uci[1], 10), uci.charCodeAt(0) - 97],
      to: [8 - parseInt(uci[3], 10), uci.charCodeAt(2) - 97],
      promo: uci.length === 5 ? uci[4] : null
    };
  }

  function thinkStockfish(pos, options, done) {
    stopThinking();
    var fen = positionFEN();
    if (!fen) { done(null); return; }
    var finished = false;
    var timeout = null;
    var sf = null;
    function finish(move) {
      if (finished) return;
      finished = true;
      if (timeout) clearTimeout(timeout);
      if (sf) {
        sf.terminate();
        if (stockfishWorker === sf) stockfishWorker = null;
      }
      done(move);
    }
    try {
      sf = new Worker("stockfish.js");
      stockfishWorker = sf;
      sf.onmessage = function (e) {
        if (finished || typeof e.data !== "string") return;
        var match = e.data.match(/^bestmove\s+(\S+)/);
        if (!match) return;
        var move = uciToMove(match[1]);
        if (move) {
          var legal = botMoves().some(function (m) {
            return m.from[0] === move.from[0] && m.from[1] === move.from[1] && m.to[0] === move.to[0] && m.to[1] === move.to[1];
          });
          if (!legal) move = null;
        }
        finish(move);
      };
      sf.onerror = function (e) { e.preventDefault(); finish(null); };
      timeout = setTimeout(function () { finish(null); }, (options.movetime || 3000) + 6000);
      sf.postMessage("uci");
      sf.postMessage("setoption name Threads value 1");
      sf.postMessage("setoption name Hash value 16");
      sf.postMessage("isready");
      sf.postMessage("ucinewgame");
      sf.postMessage("position fen " + fen);
      sf.postMessage("go depth " + (options.depth || 20) + " movetime " + (options.movetime || 3000));
    } catch (e) { finish(null); }
  }

  // picks a move for black and hands it to done(); does nothing if the game changed meanwhile
  function chooseBotMove(done) {
    var gid = gameId;
    var pos = { board: board, moves: moves, lastMove: lastMove, cheat: botUsesCheat() };
    function localThink() {
      think(pos, bot.level, function (m) {
        if (gid !== gameId) return;
        botBusy = false;
        if (!m || gameOver || mode !== "bot") return;
        done(m, m.promo);
      });
    }
    if (bot.stockfish) {
      botBusy = true;
      thinkStockfish(pos, bot.stockfish, function (m) {
        if (gid !== gameId) return;
        if (!m || gameOver || mode !== "bot") { botBusy = false; if (!gameOver) localThink(); return; }
        botBusy = false;
        done(m, m.promo || botPromoFor(m));
      });
      return;
    }
    if (!bot.level) {
      var all = botMoves();
      if (!all.length) return;
      var m = pickBotMove(all);
      done(m, botPromoFor(m));
      return;
    }
    botBusy = true;
    localThink();
  }

  function botMove() {
    botBusy = false;
    if (gameOver || mode !== "bot") return;
    chooseBotMove(function (m, promo) {
      makeMove(m.from, m.to, promo, true);
      if (bot && !gameOver && !sideInCheck("w") && Math.random() < 0.25) {
        setBubble(bot.taunts[Math.floor(Math.random() * bot.taunts.length)]);
        playBotVoice(bot);
      }
      // cheat perk: sometimes a sneaky second move
      if (botUsesCheat() && !gameOver && Math.random() < 0.25) {
        var gid2 = gameId;
        botBusy = true;
        setTimeout(function () {
          if (gid2 !== gameId) return;
          botBusy = false;
          if (gameOver || mode !== "bot") return;
          chooseBotMove(function (m2, promo2) {
            makeMove(m2.from, m2.to, promo2, true);
            if (!gameOver) setBubble("Did you see that? No? Exactly. 😈");
          });
        }, 600);
      }
    });
  }

  // ================= GAME REVIEW COACH =================
  // The coach is deliberately conservative: ordinary moves are skipped. Tactical
  // claims are checked against the recorded position rather than guessed from SAN.
  var reviewData = null, reviewRows = [], reviewIndex = 0;
  var reviewAudio = null, reviewAdvanceTimer = null, reviewPlaying = false;
  var reviewToken = 0;
  var REVIEW_VOICE = {
    blunder: { label: "Blunder", files: ["levy_blunder.wav", "levy_blunder2.wav", "levy_blunder3.wav"], speech: ["That was horrible. What were you thinking?", "You really just handed that over.", "Are you serious?"] },
    mateFail: { label: "Mate in one missed", files: ["levy_checkmate_in_one_fail.wav", "levy_checkmate_in_one_fail2.wav"], speech: ["How do you miss that? Mate in one.", "Mate in one!"] },
    checkmate: { label: "Checkmate — you win", files: ["levy_checkmate.wav"], speech: ["Checkmate! Finally."] },
    checkmated: { label: "You were checkmated", files: ["levy_checkmated.wav", "levy_checkmated2.wav"], speech: ["It's over.", "Are we deadass? You got checkmated."] },
    goodOpening: { label: "Good opening", files: ["levy_good_opening.wav"], speech: ["Nice opening! Good opening."] },
    queenKill: { label: "You captured the enemy queen", files: ["levy_kill_enemy_queen.wav"], speech: ["Nice! You got his queen."] },
    badOpening: { label: "Questionable opening", files: ["levy_opening_bad.wav", "levy_opening_bad2.wav", "levy_opening_bad3.wav"], speech: ["What is this opening?", "What is this opening? My eyes are hurting.", "What is this opening?"] },
    queenDies: { label: "Your queen was captured", files: ["levy_queen_dies.wav"], speech: ["Boom. Queen gone."] }
  };

  function reviewVoice(kind) {
    var def = REVIEW_VOICE[kind];
    var i = Math.floor(Math.random() * def.files.length);
    return { kind: kind, label: def.label, file: def.files[i], speech: def.speech[i] };
  }

  function cloneReviewValue(value) { return JSON.parse(JSON.stringify(value)); }

  function withReviewPosition(pos, callback) {
    var saved = { board: board, moves: moves, lastMove: lastMove };
    board = cloneReviewValue(pos.board);
    moves = cloneReviewValue(pos.moves || []);
    lastMove = cloneReviewValue(pos.lastMove || null);
    try { return callback(); } finally { board = saved.board; moves = saved.moves; lastMove = saved.lastMove; }
  }

  function reviewLegalMoves(color) {
    var out = [];
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var p = board[r][c];
      if (!p || p[0] !== color) continue;
      var dests = usesNormalRules(color) ? normalDests(r, c) : legalDests(r, c);
      dests.forEach(function (d) { out.push({ from: [r, c], to: [d[0], d[1]], promo: "q" }); });
    }
    return out;
  }

  function applyReviewMove(move, color) {
    var from = move.from, to = move.to;
    var p = board[from[0]][from[1]];
    if (!p) return [];
    var changes = [];
    function put(r, c, value) { changes.push([r, c, board[r][c]]); board[r][c] = value; }
    put(from[0], from[1], null);
    put(to[0], to[1], p);
    if (p[1] === "p" && from[1] !== to[1] && !changes[1][2]) put(from[0], to[1], null);
    if (p[1] === "k" && from[0] === to[0] && Math.abs(to[1] - from[1]) >= 2) {
      var corner = to[1] > from[1] ? 7 : 0;
      var rookTo = to[1] > from[1] ? to[1] - 1 : to[1] + 1;
      var rook = board[to[0]][corner];
      put(to[0], corner, null);
      put(to[0], rookTo, rook);
    }
    if (p[1] === "p" && to[0] === promoRow(color)) board[to[0]][to[1]] = color + (move.promo || "q");
    return changes;
  }

  function restoreReviewMove(changes) {
    for (var i = changes.length - 1; i >= 0; i--) board[changes[i][0]][changes[i][1]] = changes[i][2];
  }

  function reviewMatePosition(pos, color) {
    return withReviewPosition(pos, function () {
      if (!allKings(color).length) return true;
      return sideInCheck(color) && !sideHasMove(color);
    });
  }

  function reviewMateInOne(pos, color) {
    return withReviewPosition(pos, function () {
      var foe = color === "w" ? "b" : "w";
      var legal = reviewLegalMoves(color);
      for (var i = 0; i < legal.length; i++) {
        var changes = applyReviewMove(legal[i], color);
        var mate = !allKings(foe).length || (sideInCheck(foe) && !sideHasMove(foe));
        restoreReviewMove(changes);
        if (mate) return legal[i];
      }
      return null;
    });
  }

  function reviewHangsMajor(pos, color) {
    return withReviewPosition(pos, function () {
      var foe = color === "w" ? "b" : "w";
      var legal = reviewLegalMoves(foe);
      for (var i = 0; i < legal.length; i++) {
        var m = legal[i], target = board[m.to[0]][m.to[1]];
        if (!target || target[0] !== color || (target[1] !== "q" && target[1] !== "r")) continue;
        var changes = applyReviewMove(m, foe);
        var recapture = reviewLegalMoves(color).some(function (reply) {
          return reply.to[0] === m.to[0] && reply.to[1] === m.to[1];
        });
        restoreReviewMove(changes);
        if (!recapture) return true;
      }
      return false;
    });
  }

  function reviewOpening(record) {
    var dr = record.to[0] - record.from[0];
    if (record.piece === "q" || record.piece === "k" || record.piece === "r") return "badOpening";
    if (record.piece === "p") {
      if (record.to[1] === 0 || record.to[1] === 7 || dr > 0) return "badOpening";
      if (record.to[1] >= 2 && record.to[1] <= 5 && dr < 0) return "goodOpening";
    }
    if ((record.piece === "n" || record.piece === "b") && record.from[0] === 7 && record.to[0] <= 5) return "goodOpening";
    return null;
  }

  function analyzeReview() {
    var records = reviewData.records;
    var result = reviewData.result;
    var whiteMoves = 0;
    reviewRows = records.map(function (record, index) {
      var row = { record: record, index: index, voice: null };
      var terminal = result && index === records.length - 1;
      if (record.color === "w") {
        whiteMoves++;
        if (record.captured === "bq") row.voice = reviewVoice("queenKill");
        if (!terminal && !row.voice) {
          var missed = whiteMoves > 1 && !reviewMatePosition(record.after, "b") && reviewMateInOne(record.before, "w");
          if (missed) row.voice = reviewVoice("mateFail");
          else if (reviewHangsMajor(record.after, "w") || reviewMateInOne(record.after, "b")) row.voice = reviewVoice("blunder");
          else if (whiteMoves === 1) {
            var opening = reviewOpening(record);
            if (opening) row.voice = reviewVoice(opening);
          }
        }
      } else if (record.captured === "wq") row.voice = reviewVoice("queenDies");
      return row;
    });
    if (result && records.length && (result.reason === "checkmate" || result.reason === "king-captured")) {
      reviewRows[records.length - 1].voice = reviewVoice(result.winner === "w" ? "checkmate" : "checkmated");
    }
  }

  function renderReviewRows() {
    var list = document.getElementById("review-moves");
    list.innerHTML = "";
    reviewRows.forEach(function (row, i) {
      var el = document.createElement("div");
      el.className = "review-move";
      el.dataset.index = i;
      var number = Math.floor(i / 2) + 1 + (row.record.color === "w" ? ". " : "… ");
      var move = document.createElement("span");
      move.className = "review-san";
      move.textContent = number + row.record.san;
      var comment = document.createElement("span");
      comment.className = "review-comment";
      comment.textContent = row.voice ? row.voice.label : "No comment";
      el.appendChild(move); el.appendChild(comment);
      list.appendChild(el);
      row.el = el;
    });
  }

  function updateReviewProgress() {
    var percent = reviewRows.length ? (reviewIndex / reviewRows.length) * 100 : 100;
    document.getElementById("review-progress-bar").style.width = percent + "%";
  }

  function stopReview() {
    reviewToken++;
    reviewPlaying = false;
    if (reviewAdvanceTimer) { clearTimeout(reviewAdvanceTimer); reviewAdvanceTimer = null; }
    if (reviewAudio) { reviewAudio.pause(); reviewAudio = null; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function scheduleReviewAdvance(token, delay) {
    if (reviewAdvanceTimer) clearTimeout(reviewAdvanceTimer);
    reviewAdvanceTimer = setTimeout(function () {
      if (token !== reviewToken || !reviewPlaying) return;
      reviewIndex++;
      playReviewStep(token);
    }, delay);
  }

  function playReviewSpeech(row, token, done) {
    if (!soundOn || !("speechSynthesis" in window)) { done(); return; }
    var utterance = new SpeechSynthesisUtterance(row.voice.speech);
    utterance.rate = 1.02;
    utterance.onend = done;
    utterance.onerror = done;
    window.speechSynthesis.speak(utterance);
  }

  function playReviewVoice(row, token) {
    if (!soundOn) { scheduleReviewAdvance(token, 850); return; }
    var finished = false;
    function done() {
      if (finished || token !== reviewToken) return;
      finished = true;
      scheduleReviewAdvance(token, 260);
    }
    var a = new Audio("" + row.voice.file);
    var speechStarted = false;
    function fallback() {
      if (speechStarted || finished) return;
      speechStarted = true;
      playReviewSpeech(row, token, done);
    }
    reviewAudio = a;
    a.volume = 0.95;
    a.onended = done;
    a.onerror = fallback;
    var promise = a.play();
    if (promise && promise.catch) promise.catch(fallback);
    reviewAdvanceTimer = setTimeout(done, 9000);
  }

  function playReviewStep(token) {
    if (token !== reviewToken || !reviewPlaying) return;
    if (reviewAdvanceTimer) { clearTimeout(reviewAdvanceTimer); reviewAdvanceTimer = null; }
    if (reviewIndex >= reviewRows.length) {
      reviewPlaying = false;
      document.getElementById("review-status").textContent = "Review complete. The rook has spoken.";
      document.getElementById("review-current").textContent = "Replay the review or close this terminal.";
      updateReviewProgress();
      return;
    }
    var row = reviewRows[reviewIndex];
    reviewRows.forEach(function (r) { if (r.el) r.el.classList.remove("active"); });
    row.el.classList.add("active");
    row.el.classList.add(row.voice ? "voiced" : "skipped");
    row.el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    document.getElementById("review-current").textContent = row.record.san + " — " + (row.voice ? row.voice.label : "No comment; skipping.");
    document.getElementById("review-status").textContent = row.voice ? "Coach commentary:" : "Evil GothamChess says nothing.";
    updateReviewProgress();
    if (row.voice) playReviewVoice(row, token);
    else scheduleReviewAdvance(token, 240);
  }

  function startReview() {
    stopReview();
    var token = reviewToken;
    reviewIndex = 0;
    reviewPlaying = true;
    reviewRows.forEach(function (row) { if (row.el) row.el.className = "review-move"; });
    document.getElementById("review-status").textContent = reviewRows.length ? "Reviewing every move. Silence means no comment." : "No moves to review yet.";
    updateReviewProgress();
    if (!reviewRows.length) {
      reviewPlaying = false;
      document.getElementById("review-current").textContent = "Play a move first, then come back for coaching.";
      return;
    }
    playReviewStep(token);
  }

  function openReview() {
    stopReview();
    reviewData = {
      records: cloneReviewValue(moveRecords), result: cloneReviewValue(gameResult),
      mode: mode, events: activeEvents.map(function (e) { return e.id; })
    };
    document.getElementById("review-overlay").classList.remove("hidden");
    document.getElementById("review-status").textContent = "Evil GothamChess is studying the game…";
    analyzeReview();
    renderReviewRows();
    startReview();
  }

  function closeReview() {
    stopReview();
    document.getElementById("review-overlay").classList.add("hidden");
  }

  function finishGame(winner, reason) {
    if (gameOver) return;
    gameOver = true;
    gameResult = { winner: winner, reason: reason };
    var s4Game = mode === "bot" && bot && bot.season === 4;
    if (s4Game && winner && (reason === "checkmate" || reason === "king-captured")) {
      playS4(winner === "w" ? "checkmate" : "checkmated");
    }
    var gid = gameId;
    if (reviewTimer) clearTimeout(reviewTimer);
    reviewTimer = setTimeout(function () {
      if (gid === gameId && gameOver && moveRecords.length) openReview();
    }, s4Game ? 4500 : 1800);
  }

  document.getElementById("btn-review").onclick = openReview;
  document.getElementById("review-replay").onclick = startReview;
  document.getElementById("review-close").onclick = closeReview;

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
        var pieceImg = document.body.classList.contains("s3") ? "" + p + ".png" : PIECE_URL + p + ".png";
        // // season 2 event "unicorn": knights become unicorns (human knights only, bots unaffected)
        if (ev("unicorn") && p[1] === "n" && !(mode === "bot" && p[0] === "b")) {
          pieceImg = p[0] === "w" ? "white_unicorn.png" : "black_unicorn.png";
          el.classList.add("unicorn");
        }
        el.style.backgroundImage = "url(" + pieceImg + ")";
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
    stopThinking();
    if (reviewTimer) { clearTimeout(reviewTimer); reviewTimer = null; }
    closeReview();
    botBusy = false;
    function whiteMoves() { return moves.filter(function (m) { return m.color === "w"; }).length; }
    var before = whiteMoves();
    restore(history.pop());
    // vs bot: go all the way back to before your own last move (incl. bot double moves)
    while (mode === "bot" && history.length && whiteMoves() === before) {
      restore(history.pop());
    }
    gameOver = false;
    gameResult = null;
    moveRecords = moveRecords.slice(0, moves.length);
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
    if (!soundOn && botVoice) { botVoice.pause(); botVoice = null; }
    if (!soundOn && reviewPlaying) {
      if (reviewAudio) { reviewAudio.pause(); reviewAudio = null; }
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      scheduleReviewAdvance(reviewToken, 300);
    }
    if (!soundOn) Object.keys(s4Audio).forEach(function (k) { s4Audio[k].forEach(function (a) { a.pause(); }); });
    updateS3Music();
    updateS4Music();
  };
  document.getElementById("btn-mode").onclick = function () {
    document.getElementById("mode-overlay").classList.remove("hidden");
  };

  // ---- settings menu: difficulty + cheating ----
  var difficulty = load("botDifficulty", "easy");
  var botCheat = load("botCheat", "off") === "on";
  var $settings = document.getElementById("settings-overlay");

  // Season 4 music on/off, built here so index.html doesn't need editing
  (function addS4MusicSetting() {
    var cheatOn = document.getElementById("cheat-on");
    var done = document.getElementById("btn-settings-done");
    if (!done || document.getElementById("s4music-on")) return;
    var label = document.createElement("div");
    label.className = "settings-label";
    label.textContent = "Season 4 music";
    var row = document.createElement("div");
    row.className = cheatOn.parentNode.querySelectorAll("button").length === 2 ? cheatOn.parentNode.className : "";
    [["s4music-on", "On"], ["s4music-off", "Off"]].forEach(function (x) {
      var b = cheatOn.cloneNode(false);
      b.id = x[0];
      b.textContent = x[1];
      row.appendChild(b);
    });
    done.parentNode.insertBefore(label, done);
    done.parentNode.insertBefore(row, done);
  })();
  ["on", "off"].forEach(function (state) {
    var b = document.getElementById("s4music-" + state);
    if (!b) return;
    b.onclick = function () {
      s4MusicOn = state === "on";
      store("s4Music", state);
      refreshSettings();
      updateS4Music();
    };
  });

  function refreshSettings() {
    document.querySelectorAll("#difficulty-choices button").forEach(function (b) {
      b.classList.toggle("active", b.dataset.diff === difficulty);
    });
    document.getElementById("cheat-on").classList.toggle("active", botCheat);
    document.getElementById("cheat-off").classList.toggle("active", !botCheat);
    var on = document.getElementById("s4music-on"), off = document.getElementById("s4music-off");
    if (on) on.classList.toggle("active", s4MusicOn);
    if (off) off.classList.toggle("active", !s4MusicOn);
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
      if (mode === "bot") setBubble(bot.level ? bot.name + " plays at their own elo. Difficulty doesn't apply 🧠"
        : "Difficulty set to " + difficulty + ". Same elo, different brain 🧠");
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

  // // season 2: random event reveal overlay
  document.getElementById("btn-events-done").onclick = function () {
    document.getElementById("event-overlay").classList.add("hidden");
  };

  // ---- bot picker: side panel menu to choose a bot ----
  var $botOverlay = document.getElementById("bot-overlay");
  var $botRoster = document.getElementById("bot-roster");
  var rosterSeason = 1; // bots are split into season tabs

  function applySeasonTheme(season) {
    document.body.classList.toggle("s2", season === 2);
    document.body.classList.toggle("s3", season === 3);
    document.body.classList.toggle("s4", season === 4);
    document.title = season === 3 ? "Chesslarp Season 3: Larpers never play" : season === 4 ? "Chesslarp Season 4: A Christmas Carol" : "ChessLarp";
    updateS4Music();
  }

  function refreshSeasonTabs() {
    document.querySelectorAll(".season-tab").forEach(function (tab) {
      var season = parseInt(tab.dataset.season, 10) || 1;
      tab.classList.toggle("active-s1", season === 1 && rosterSeason === 1);
      tab.classList.toggle("active-s2", season === 2 && rosterSeason === 2);
      tab.classList.toggle("active-s3", season === 3 && rosterSeason === 3);
      tab.classList.toggle("active-s4", season === 4 && rosterSeason === 4);
      tab.setAttribute("aria-pressed", rosterSeason === season ? "true" : "false");
    });
  }

  function renderBotRoster() {
    $botRoster.innerHTML = "";
    BOTS.filter(function (b) { return (b.season || 1) === rosterSeason; }).forEach(function (b) {
      var card = document.createElement("div");
      card.className = "bot-card" + (b.boss ? " boss" : "") + (mode === "bot" && bot && bot.key === b.key ? " current" : "");
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", "Play against " + b.name + ", Elo " + b.elo);
      card.onkeydown = function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); card.click(); }
      };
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
      el.textContent = (b.tag ? b.tag + " · " : "") + "Elo " + b.elo;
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

  // add the Season 4 tab if index.html doesn't have one yet
  (function addS4Tab() {
    var tabs = document.querySelectorAll(".season-tab");
    if (!tabs.length || document.querySelector('.season-tab[data-season="4"]')) return;
    var tab = tabs[tabs.length - 1].cloneNode(false);
    tab.className = "season-tab";
    tab.removeAttribute("id");
    tab.dataset.season = "4";
    tab.textContent = "Season 4";
    tabs[tabs.length - 1].parentNode.appendChild(tab);
  })();

  // Season tabs also preview the theme; cancelling restores the active game.
  document.querySelectorAll(".season-tab").forEach(function (tab) {
    tab.onclick = function () {
      rosterSeason = parseInt(tab.dataset.season, 10) || 1;
      refreshSeasonTabs();
      applySeasonTheme(rosterSeason);
      renderBotRoster();
      updateS3Music();
      if (rosterSeason === 4) startS4Intro();
    };
  });

  function openBotPicker() {
    if (mode === "bot" && bot) rosterSeason = bot.season || 1;
    refreshSeasonTabs();
    applySeasonTheme(rosterSeason);
    renderBotRoster();
    document.getElementById("mode-overlay").classList.add("hidden");
    $botOverlay.classList.remove("hidden");
    updateS3Music();
  }

  document.getElementById("btn-change-bot").onclick = openBotPicker;
  document.getElementById("btn-bot-cancel").onclick = function () {
    $botOverlay.classList.add("hidden");
    if (!mode) document.getElementById("mode-overlay").classList.remove("hidden");
    applySeasonTheme(mode === "bot" && bot ? (bot.season || 1) : 0);
    updateS3Music();
  };

  // ---- editable text (saved in this browser only) ----
  function store(k, v) { try { localStorage.setItem("chesslarp_" + k, v); } catch (e) {} }
  function load(k, d) { try { var v = localStorage.getItem("chesslarp_" + k); return v === null ? d : v; } catch (e) { return d; } }

  // ---- per-bot checkmate lines ----
  // Bots can define their own mateWin (they delivered mate) / mateLose
  // (they got mated) line arrays. Falls back to their normal taunts.
  function botMateLine(kind) {
    if (!bot) return "";
    var arr = kind === "win" ? (bot.mateWin || bot.taunts) : (bot.mateLose || bot.taunts);
    return arr[Math.floor(Math.random() * arr.length)];
  }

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
    stopThinking();
    if (reviewTimer) { clearTimeout(reviewTimer); reviewTimer = null; }
    closeReview();
    moveRecords = [];
    gameResult = null;
    flipped = false;
    document.querySelector(".board-col").classList.remove("flipped");
    board = freshBoard();
    moves = []; history = []; lastMove = null; selected = null; legalCache = null;

    // // season 2: roll up to 3 random events for this match (humans only, bots unaffected)
    rollEvents();
    showEventReveal();

    if (m === "bot") {
      bot = botKey ? BOTS.filter(function (b) { return b.key === botKey; })[0] : BOTS[Math.floor(Math.random() * BOTS.length)]; // chosen or random
      // Season themes are mutually exclusive.
      applySeasonTheme(bot ? (bot.season || 1) : 1);
      if (bot && bot.season === 3) {
        activeEvents = [];
        updateEventUI();
        document.getElementById("event-overlay").classList.add("hidden");
      }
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
      document.getElementById("panel-mode").textContent = bot.season === 3 ? "S3 · Larpers never play" : bot.season === 4 ? "S4 · A Christmas Carol" : "Online Chess";
      document.querySelector(".panel").classList.toggle("boss-mode", !!bot.boss);
      setBubble(bot.name + " (" + bot.elo + ") has entered the lobby. Good luck!");
      refreshAvatars();
      var greetId = gameId;
      setTimeout(function () {
        if (greetId !== gameId || moves.length) return;
        setBubble(bot.taunts[Math.floor(Math.random() * bot.taunts.length)]);
        playBotVoice(bot);
      }, 2500);
    } else {
      bot = null;
      applySeasonTheme(0);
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
    updateS3Music();
  }

  refreshAvatars();
  board = freshBoard();
  render();
  // mode overlay is shown by default; startGame() runs when the user picks one
})();
