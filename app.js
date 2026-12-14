/* ==========================================================
   chessForge – game logic
   Needs: chess.min.js (chess.js) and puzzles.js
   ========================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     Helpers & constants
  --------------------------------------------------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(res => setTimeout(res, ms));
  const rand = arr => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FILES = 'abcdefgh';

  const SVG_DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<linearGradient id="cfW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f7f5ef"/><stop offset="1" stop-color="#e3dfd4"/></linearGradient>' +
    '<linearGradient id="cfB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#454a50"/><stop offset=".6" stop-color="#25292e"/><stop offset="1" stop-color="#14171a"/></linearGradient>' +
    '</defs></svg>';

  // King and bishop without crosses: round crown with an orb, mitre with a slash
  const SVG_PIECES = {
    k: '<svg class="ps" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle class="sh" cx="50" cy="13" r="6.2"/>' +
      '<path class="sh" d="M50 20C60.5 20 64.5 28 62 35C70.5 29 84 33 84 46.5C84 57 76.5 62 68.5 64L68.5 70L31.5 70L31.5 64C23.5 62 16 57 16 46.5C16 33 29.5 29 38 35C35.5 28 39.5 20 50 20Z"/>' +
      '<path class="sh" d="M29 70H71L76.5 85.5C63.5 91 36.5 91 23.5 85.5Z"/>' +
      '<path class="ln" d="M33 77C43 80 57 80 67 77M31.5 83.2C43 86.5 57 86.5 68.5 83.2"/>' +
      '<path class="ln" d="M50 25V47"/>' +
      '</svg>',
    q: '<svg class="ps" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle class="sh" cx="15" cy="28" r="5.5"/>' +
      '<circle class="sh" cx="32.5" cy="20" r="5.5"/>' +
      '<circle class="sh" cx="50" cy="17" r="6"/>' +
      '<circle class="sh" cx="67.5" cy="20" r="5.5"/>' +
      '<circle class="sh" cx="85" cy="28" r="5.5"/>' +
      '<path class="sh" d="M18 33L29 67H71L82 33L67.5 53L50 24L32.5 53Z"/>' +
      '<path class="sh" d="M28 67H72L76 84C63 89.5 37 89.5 24 84Z"/>' +
      '<path class="ln" d="M31 74.5C43 77.5 57 77.5 69 74.5M28.5 81C43 84.5 57 84.5 71.5 81"/>' +
      '</svg>',
    r: '<svg class="ps" viewBox="0 0 100 100" aria-hidden="true">' +
      '<path class="sh" d="M24 20H35V29H44.5V20H55.5V29H65V20H76V37L67 43V69H33V43L24 37Z"/>' +
      '<path class="sh" d="M28 69H72L77 85.5C63.5 90.5 36.5 90.5 23 85.5Z"/>' +
      '<path class="ln" d="M33 43H67M32 76.5C43.5 79.5 56.5 79.5 68 76.5M29 82.5C43.5 86 56.5 86 71 82.5"/>' +
      '</svg>',
    b: '<svg class="ps" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle class="sh" cx="50" cy="13" r="6.2"/>' +
      '<path class="sh" d="M50 20C66.5 32 72.5 47 66.5 57.5C63.5 62.5 58.5 63.5 57.5 67.5H42.5C41.5 63.5 36.5 62.5 33.5 57.5C27.5 47 33.5 32 50 20Z"/>' +
      '<path class="sh" d="M39 67.5H61L63 72.5C55 75.5 45 75.5 37 72.5Z"/>' +
      '<path class="sh" d="M50 71.5C44 71.5 40 73.5 37 77.5C30 75.5 20 79.5 12 86C22 84 30 85 38 89H62C70 85 78 84 88 86C80 79.5 70 75.5 63 77.5C60 73.5 56 71.5 50 71.5Z"/>' +
      '<path class="ln" d="M44 36L56 25"/>' +
      '</svg>',
    n: '<svg class="ps" viewBox="0 0 100 100" aria-hidden="true">' +
      '<path class="sh" d="M53 16C64 17 74 26 75 41C76 54 70 64 67 70H32C32 58 38 49 46 43C40 42 33 44 27 48C21 52 17 50 18 44C20 35 30 27 41 23C43 19 47 16 53 16Z"/>' +
      '<path class="sh" d="M27 70H73L78 85.5C64 90.5 36 90.5 22 85.5Z"/>' +
      '<circle class="ln" cx="46" cy="29" r="2.2"/>' +
      '<path class="ln" d="M62 32C66 41 65 53 59 64M31 77.5C43.5 80.5 56.5 80.5 69 77.5"/>' +
      '</svg>',
    p: '<svg class="ps" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle class="sh" cx="50" cy="31" r="14.5"/>' +
      '<path class="sh" d="M36 48C44 46.5 56 46.5 64 48L69 71H31Z"/>' +
      '<path class="sh" d="M26 71H74L78 85.5C64 90.5 36 90.5 22 85.5Z"/>' +
      '<path class="ln" d="M30 78.5C43.5 81.5 56.5 81.5 70 78.5"/>' +
      '</svg>'
  };

  function setGlyph(el, type) {
    if (SVG_PIECES[type]) { el.innerHTML = SVG_PIECES[type]; el.classList.add('hasmk'); }
    else { el.classList.remove('hasmk'); el.textContent = GLYPH[type]; }
  }
  if (document.body) document.body.insertAdjacentHTML('beforeend', SVG_DEFS);
  else document.addEventListener('DOMContentLoaded', () => document.body.insertAdjacentHTML('beforeend', SVG_DEFS));
  const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟︎' };
  const NAME = { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' };
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const CHECK_SVG = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const X_SVG = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const DATA = Object.assign({ easy: [], medium: [], hard: [], brilliant: [] }, window.CHESSFORGE_PUZZLES || {});
  const missing = [];
  if (typeof Chess === 'undefined') missing.push('chess.min.js');
  if (!window.CHESSFORGE_PUZZLES) missing.push('puzzles.js');
  if (missing.length) {
    window.addEventListener('DOMContentLoaded', () => {
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:999;background:#3a1f22;color:#ffd6d6;border:1px solid #e46c6c;border-radius:14px;padding:12px 14px;font:14px system-ui';
      d.textContent = 'Missing file(s): ' + missing.join(', ') + '. Keep all chessForge files in the same folder, or use chessForge-single.html.';
      document.body.appendChild(d);
    });
  }

  const LEVELS = [
    { key: 'easy', title: 'Easy', sub: 'Mate in 1', icon: '♙', desc: 'Find the single move that checkmates the king.' },
    { key: 'medium', title: 'Medium', sub: 'Mate in 2', icon: '♘', desc: 'Two moves to victory. Think about every reply.' },
    { key: 'hard', title: 'Hard', sub: 'Mate in 3+', icon: '♕', desc: 'Deep combinations with sacrifices and quiet moves.' },
    { key: 'brilliant', title: 'Brilliant', sub: 'Sacrifice to win', icon: '♛', desc: 'Offer a piece to win the game. Find the !! move.', extra: true }
  ];

  /* ---------------------------------------------------------
     Coach texts
  --------------------------------------------------------- */
  const TIPS = {
    easy: [
      'List every check first. A checkmate is always a check.',
      'Count the king\'s free squares. If none are left, you are close.',
      'Mate = king attacked, no escape, can\'t capture or block.',
      'Which squares near the king do your pieces already cover?',
      'Don\'t forget captures. Taking a piece can be the mating move.',
      'The king\'s own pawns and pieces can trap it. Use them.'
    ],
    medium: [
      'A quiet move can beat a check. What does the king need to escape?',
      'List ALL of the opponent\'s replies. Can you mate every time?',
      'Forcing moves first. Checks limit the opponent\'s options.',
      'Take away the king\'s last free squares, then strike.',
      'If a check lets the king run, look for a quieter trap.',
      'Two pieces working together beat one working alone.'
    ],
    hard: [
      'Calculate forcing moves first: checks, captures, threats.',
      'Sacrifices are common here. Give something up to open the king.',
      'Every defence needs an answer. The mate has to be forced.',
      'Look for a move that leaves the opponent only one reply.',
      'Shut every door around the king, or drag it into the open.',
      'Don\'t rush. Check each reply in your head before you move.'
    ],
    brilliant: [
      'The winning move gives something up. Offer a piece that cannot be ignored.',
      'If the first idea is a quiet capture, look at the sacrifices instead.',
      'A sacrifice works when the reply is forced. Check what the opponent MUST do.',
      'Ask what the sacrificed piece drags the king into, or takes away from it.',
      'Look at moves that put a piece where it can simply be captured.',
      'Brilliant moves look wrong first. Calculate them anyway.'
    ]
  };

  const THEME_HINT = {
    quiet: 'The key move is quiet: no check, no capture.',
    sacrifice: 'A sacrifice is hiding here. Be brave and give material.',
    smothered: 'The king is smothered by its own pieces. Think knight.',
    backRank: 'The king is boxed in on its back rank.',
    doubleCheck: 'A double check cannot be blocked. The king must move.',
    discovered: 'Try a discovered check: move one piece to unleash another.',
    promotion: 'A pawn promotion plays a role here.',
    queenMate: 'Your queen is the star of this puzzle.',
    rookMate: 'Your rook delivers the final check.',
    bishopMate: 'A bishop delivers the final check.',
    knightMate: 'A knight delivers the final check.',
    pawnMate: 'A humble pawn delivers the final check.'
  };
  const THEME_ORDER = ['quiet', 'sacrifice', 'smothered', 'backRank', 'doubleCheck', 'discovered', 'promotion', 'queenMate', 'rookMate', 'bishopMate', 'knightMate', 'pawnMate'];

  const WIN_THEME = {
    smothered: 'Smothered mate! The king was buried by its own pieces.',
    backRank: 'Back-rank mate! The king had no room behind its pawns.',
    doubleCheck: 'Double check! The king had to run, and had nowhere to go.',
    discovered: 'A discovered check seals it. Beautiful!',
    sacrifice: 'That sacrifice cleared the way. Checkmate!'
  };
  const WIN_GENERIC = ['Checkmate! Nicely done.', 'That\'s mate! Sharp eyes.', 'Brilliant. Checkmate!', 'Clean finish. Checkmate!', 'Exactly right. The king has no escape!'];
  const KEEP_GOING = ['Keep the pressure on.', 'What is the next forcing move?', 'Stay forcing and look for the mate.', 'You are on the right track!'];

  /* ---------------------------------------------------------
     Saved progress
  --------------------------------------------------------- */
  const STORE_KEY = 'chessforge.v1';
  let save = { solved: { easy: [], medium: [], hard: [] }, pos: { easy: 0, medium: 0, hard: 0 } };
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && s.solved && s.pos) save = s;
  } catch (e) { /* storage unavailable */ }
  const solvedSets = {};
  LEVELS.forEach(l => { solvedSets[l.key] = new Set((save.solved && save.solved[l.key]) || []); if (save.pos[l.key] == null) save.pos[l.key] = 0; });
  function persist() {
    save.solved = {};
    LEVELS.forEach(l => { save.solved[l.key] = Array.from(solvedSets[l.key]); });
    try { localStorage.setItem(STORE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
    if (typeof scheduleCloudSave === 'function') scheduleCloudSave();
  }

  /* ---------------------------------------------------------
     Screens
  --------------------------------------------------------- */
  const screens = { home: $('#home'), levels: $('#levels'), game: $('#game') };
  function show(name) {
    Object.keys(screens).forEach(k => screens[k].classList.toggle('active', k === name));
  }

  // Button ripple
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .level-card, .pk, .promo-btn');
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' + (e.clientX - r.left - size / 2) + 'px;top:' + (e.clientY - r.top - size / 2) + 'px';
    b.appendChild(s);
    setTimeout(() => s.remove(), 650);
  });

  // Floating pieces in the background
  (function floaters() {
    const bg = $('#bg');
    const chars = ['♔', '♕', '♖', '♗', '♘', '♙', '♚', '♛', '♜', '♝', '♞', '♟︎'];
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span');
      s.className = 'float';
      s.textContent = chars[i % chars.length];
      s.style.left = Math.random() * 94 + '%';
      s.style.top = Math.random() * 90 + '%';
      s.style.fontSize = 34 + Math.random() * 60 + 'px';
      s.style.animationDuration = 9 + Math.random() * 10 + 's';
      s.style.animationDelay = -Math.random() * 12 + 's';
      bg.appendChild(s);
    }
  })();

  /* ---------------------------------------------------------
     Home & levels
  --------------------------------------------------------- */
  function refreshHome() {
    let total = 0, done = 0;
    LEVELS.forEach(l => { if (l.extra) return; total += DATA[l.key].length; done += solvedSets[l.key].size; });
    $('#homeTotal').textContent = total;
    $('#homeSolved').textContent = done;
  }

  function renderLevels() {
    const wrap = $('#levelList');
    wrap.innerHTML = '';
    LEVELS.forEach(l => {
      const total = DATA[l.key].length;
      const done = solvedSets[l.key].size;
      const started = done > 0 || save.pos[l.key] > 0;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'level-card';
      card.dataset.level = l.key;
      card.innerHTML =
        '<div class="level-icon">' + l.icon + '</div>' +
        '<div class="level-info">' +
          '<h3>' + l.title + '</h3><span class="sub">' + l.sub + '</span>' +
          '<p>' + l.desc + '</p>' +
          '<div class="bar"><i></i></div>' +
          '<div class="bar-label"><span>' + done + ' / ' + total + ' solved</span><span>' + (started ? 'Continue · #' + (save.pos[l.key] + 1) : 'Start') + '</span></div>' +
        '</div>' +
        '<svg class="level-go" viewBox="0 0 24 24" width="26" height="26"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      card.addEventListener('click', () => startLevel(l.key));
      wrap.appendChild(card);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        card.querySelector('.bar i').style.width = (total ? (done / total) * 100 : 0) + '%';
      }));
    });
  }

  $('#playBtn').addEventListener('click', () => { renderLevels(); show('levels'); });
  $('#levelsBack').addEventListener('click', () => { refreshHome(); show('home'); });
  $('#gameBack').addEventListener('click', () => { renderLevels(); refreshHome(); show('levels'); });

  /* ---------------------------------------------------------
     Game state
  --------------------------------------------------------- */
  const boardEl = $('#board');
  const piecesEl = $('#pieces');
  const wrapEl = $('#boardWrap');
  const actionsEl = $('#actions');
  const hintBtn = $('#hintBtn');
  const solveBtn = $('#solveBtn');
  const nextBtn = $('#nextBtn');

  let level = null, idx = 0, puzzle = null;
  let game = null, node = null, remaining = 1;
  let userColor = 'w', orient = 'w';
  let locked = true, solved = false, revealed = false;
  let hintStage = 0, mistakes = 0;
  let selected = null, drag = null, hoverSq = null;
  let sqEls = {};
  let pieces = [];
  const legal = new Set();

  const sqAt = (col, row) => orient === 'w' ? FILES[col] + (8 - row) : FILES[7 - col] + (row + 1);
  function posOf(sq) {
    const f = FILES.indexOf(sq[0]), r = +sq[1] - 1;
    return orient === 'w' ? { col: f, row: 7 - r } : { col: 7 - f, row: r };
  }
  const parseUci = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : undefined });
  const sideName = c => (c === 'w' ? 'White' : 'Black');

  function startLevel(key) {
    level = LEVELS.find(l => l.key === key);
    const total = DATA[key].length;
    if (!total) return;
    show('game');
    loadPuzzle(clamp(save.pos[key] || 0, 0, total - 1));
  }

  /* ---------------------------------------------------------
     Coach
  --------------------------------------------------------- */
  let typer = 0, moodTimer = 0;
  function coachSay(text, mood) {
    clearInterval(typer);
    clearTimeout(moodTimer);
    const el = $('#coachText');
    const av = $('#coachAvatar');
    av.dataset.mood = '';
    void av.offsetWidth;
    av.dataset.mood = mood || 'idle';
    if (mood && mood !== 'idle') moodTimer = setTimeout(() => { av.dataset.mood = 'idle'; }, 1600);
    if (reduceMotion) { el.textContent = text; return; }
    let i = 0;
    el.textContent = '';
    typer = setInterval(() => {
      i += 2;
      el.textContent = text.slice(0, i);
      if (i >= text.length) clearInterval(typer);
    }, 16);
  }

  /* ---------------------------------------------------------
     Loading a puzzle
  --------------------------------------------------------- */
  function loadPuzzle(i) {
    idx = i;
    puzzle = DATA[level.key][i];
    save.pos[level.key] = i;
    persist();

    game = new Chess(puzzle.f);
    node = puzzle.s;
    remaining = puzzle.n;
    userColor = game.turn();
    orient = userColor;
    solved = false; revealed = false; hintStage = 0; mistakes = 0;
    locked = false;
    selected = null; drag = null; hoverSq = null;

    $('#gameTitle').textContent = level.title;
    $('#gameCount').textContent = 'Puzzle ' + (i + 1) + ' / ' + DATA[level.key].length;
    updateStatus();
    resetActions();

    buildBoard();
    resetPieces();
    clearHints();
    updateCheck();
    wrapEl.classList.remove('enter');
    void wrapEl.offsetWidth;
    wrapEl.classList.add('enter');

    coachSay(sideName(userColor) + ' to move. Mate in ' + puzzle.n + '. ' + rand(TIPS[level.key]), 'idle');
  }

  function resetActions() {
    actionsEl.classList.remove('done', 'has-solve');
    solveBtn.classList.remove('show');
  }

  function updateStatus() {
    $('#statusDot').classList.toggle('black', userColor === 'b');
    $('#statusText').textContent = sideName(userColor) + ' to move';
    $('#statusN').textContent = 'Mate in ' + remaining;
  }

  /* ---------------------------------------------------------
     Board & pieces
  --------------------------------------------------------- */
  function buildBoard() {
    boardEl.innerHTML = '';
    sqEls = {};
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const sq = sqAt(col, row);
        const d = document.createElement('div');
        d.className = 'sq ' + ((col + row) % 2 === 0 ? 'l' : 'd');
        d.dataset.sq = sq;
        if (col === 0) { const i = document.createElement('i'); i.className = 'rk'; i.textContent = sq[1]; d.appendChild(i); }
        if (row === 7) { const i = document.createElement('i'); i.className = 'fl'; i.textContent = sq[0]; d.appendChild(i); }
        boardEl.appendChild(d);
        sqEls[sq] = d;
      }
    }
  }

  function place(p) {
    const pos = posOf(p.sq);
    p.el.style.setProperty('--x', pos.col);
    p.el.style.setProperty('--y', pos.row);
  }

  function makePiece(type, color, sq, delay) {
    const el = document.createElement('div');
    el.className = 'piece ' + color + ' in';
    el.style.setProperty('--d', (delay || 0) + 'ms');
    const g = document.createElement('span');
    g.className = 'g';
    setGlyph(g, type);
    el.appendChild(g);
    const p = { el: el, g: g, sq: sq, type: type, color: color };
    place(p);
    piecesEl.appendChild(el);
    pieces.push(p);
    setTimeout(() => el.classList.remove('in'), 800 + (delay || 0));
    return p;
  }

  function removePiece(p) {
    p.el.classList.add('out');
    setTimeout(() => p.el.remove(), 300);
  }

  function resetPieces() {
    piecesEl.innerHTML = '';
    pieces = [];
    const b = game.board();
    let n = 0;
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const p = b[r][f];
        if (p) makePiece(p.type, p.color, FILES[f] + (8 - r), n++ * 14);
      }
    }
  }

  const sqDist = (a, b) => Math.abs(FILES.indexOf(a[0]) - FILES.indexOf(b[0])) + Math.abs(+a[1] - +b[1]);

  function sync(move) {
    if (move && move.promotion) {
      const pc = pieces.find(p => p.sq === move.from && p.type === 'p' && p.color === move.color);
      if (pc) { pc.type = move.promotion; pc.pendingGlyph = true; }
    }
    const board = game.board();
    const target = [];
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const p = board[r][f];
        if (p) target.push({ sq: FILES[f] + (8 - r), type: p.type, color: p.color });
      }
    }
    const bySq = new Map(pieces.map(p => [p.sq, p]));
    const keep = new Set();
    const need = [];
    target.forEach(t => {
      const c = bySq.get(t.sq);
      if (c && c.type === t.type && c.color === t.color) keep.add(c); else need.push(t);
    });
    const free = pieces.filter(p => !keep.has(p));
    need.forEach(t => {
      let bi = -1, bd = 99;
      free.forEach((p, i) => {
        if (p.type === t.type && p.color === t.color) {
          const d = sqDist(p.sq, t.sq);
          if (d < bd) { bd = d; bi = i; }
        }
      });
      if (bi >= 0) {
        const p = free.splice(bi, 1)[0];
        p.sq = t.sq;
        keep.add(p);
        place(p);
        p.el.classList.add('moving');
        setTimeout(() => p.el.classList.remove('moving'), 420);
        if (p.pendingGlyph) {
          p.pendingGlyph = false;
          setTimeout(() => {
            setGlyph(p.g, p.type);
            p.el.classList.add('pop');
            setTimeout(() => p.el.classList.remove('pop'), 560);
          }, 240);
        }
      } else {
        keep.add(makePiece(t.type, t.color, t.sq, 0));
      }
    });
    free.forEach(removePiece);
    pieces = pieces.filter(p => keep.has(p));
  }

  /* ---------------------------------------------------------
     Highlights
  --------------------------------------------------------- */
  function setLast() {
    Object.values(sqEls).forEach(e => e.classList.remove('last'));
    const h = game.history({ verbose: true });
    if (h.length) {
      const m = h[h.length - 1];
      if (sqEls[m.from]) sqEls[m.from].classList.add('last');
      if (sqEls[m.to]) sqEls[m.to].classList.add('last');
    }
  }

  function updateCheck() {
    Object.values(sqEls).forEach(e => e.classList.remove('check', 'mate'));
    if (!game.inCheck()) return;
    const turn = game.turn();
    const b = game.board();
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const p = b[r][f];
        if (p && p.type === 'k' && p.color === turn) {
          const e = sqEls[FILES[f] + (8 - r)];
          e.classList.add('check');
          if (game.isCheckmate()) e.classList.add('mate');
        }
      }
    }
  }

  function clearHints() {
    Object.values(sqEls).forEach(e => e.classList.remove('hintfrom', 'hintto'));
  }

  function clearSelection() {
    if (selected && sqEls[selected]) sqEls[selected].classList.remove('sel');
    selected = null;
    legal.clear();
    Object.values(sqEls).forEach(e => e.classList.remove('legal', 'cap', 'over'));
  }

  function select(sq) {
    clearSelection();
    const moves = game.moves({ square: sq, verbose: true });
    selected = sq;
    sqEls[sq].classList.add('sel');
    moves.forEach(m => {
      legal.add(m.to);
      const e = sqEls[m.to];
      e.classList.add('legal');
      if (m.captured || m.flags.indexOf('e') >= 0) e.classList.add('cap');
    });
  }

  /* ---------------------------------------------------------
     Feedback: glow, badge, big icon
  --------------------------------------------------------- */
  function flash(kind, big) {
    const glow = $('#glow'), tint = $('#tint');
    glow.className = 'glow ' + kind;
    tint.className = 'tint ' + kind;
    if (!glow.animate) return;
    glow.animate(
      [{ opacity: 0 }, { opacity: big ? 1 : .85, offset: .16 }, { opacity: big ? .6 : 0, offset: .7 }, { opacity: big ? .0 : 0 }],
      { duration: big ? 2000 : 1100, easing: 'ease-out' }
    );
    tint.animate(
      [{ opacity: 0 }, { opacity: big ? .9 : .7, offset: .16 }, { opacity: 0 }],
      { duration: big ? 1500 : 900, easing: 'ease-out' }
    );
  }

  function clearBadges() {
    piecesEl.querySelectorAll('.badge').forEach(b => b.remove());
  }

  function showBadge(sq, good) {
    const pos = posOf(sq);
    const b = document.createElement('div');
    b.className = 'badge' + (good ? '' : ' bad');
    b.style.setProperty('--x', pos.col);
    b.style.setProperty('--y', pos.row);
    b.innerHTML = '<span>' + (good ? CHECK_SVG : X_SVG) + '</span>';
    piecesEl.appendChild(b);
    return b;
  }

  function showBrilliant(sq) {
    const pos = posOf(sq);
    const b = document.createElement('div');
    b.className = 'badge brill';
    b.style.setProperty('--x', pos.col);
    b.style.setProperty('--y', pos.row);
    b.innerHTML = '<span>!!</span>';
    piecesEl.appendChild(b);
    const t = document.createElement('div');
    t.className = 'brill-text';
    t.textContent = 'Brilliant';
    $('#boardWrap').appendChild(t);
    setTimeout(() => t.remove(), 1700);
  }

  function showResult(good) {
    const r = $('#result');
    r.className = 'result ' + (good ? 'good' : 'bad');
    r.innerHTML = good ? CHECK_SVG : X_SVG;
    void r.offsetWidth;
    r.classList.add('run');
    if (!r.animate) return;
    r.animate([
      { opacity: 0, transform: 'scale(.3)' },
      { opacity: 1, transform: 'scale(1.14)', offset: .22 },
      { opacity: 1, transform: 'scale(1)', offset: .36 },
      { opacity: 1, transform: 'scale(1)', offset: good ? .78 : .62 },
      { opacity: 0, transform: 'scale(.9)' }
    ], { duration: good ? 1700 : 1000, easing: 'ease-out' });
  }

  /* ---------------------------------------------------------
     Input: drag & drop + tap-to-move
  --------------------------------------------------------- */
  function sqFromPoint(x, y) {
    const r = boardEl.getBoundingClientRect();
    const col = Math.floor((x - r.left) / r.width * 8);
    const row = Math.floor((y - r.top) / r.height * 8);
    if (col < 0 || col > 7 || row < 0 || row > 7) return null;
    return sqAt(col, row);
  }

  boardEl.addEventListener('pointerdown', e => {
    if (locked || solved || !game) return;
    if (e.button !== undefined && e.button > 0) return;
    const sq = sqFromPoint(e.clientX, e.clientY);
    if (!sq) return;

    if (selected && legal.has(sq)) {
      const from = selected;
      clearSelection();
      attempt(from, sq);
      return;
    }
    const piece = game.get(sq);
    if (piece && piece.color === userColor) {
      select(sq);
      const p = pieces.find(x => x.sq === sq);
      if (p) {
        drag = { p: p, id: e.pointerId, sx: e.clientX, sy: e.clientY, active: false, touch: e.pointerType === 'touch' };
        try { boardEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
    } else {
      clearSelection();
    }
  });

  boardEl.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 5) return;
      drag.active = true;
      drag.p.el.classList.add('drag');
    }
    const r = boardEl.getBoundingClientRect();
    const cell = r.width / 8;
    const x = e.clientX - r.left - cell / 2;
    const y = e.clientY - r.top - cell / 2 - (drag.touch ? cell * 0.55 : 0);
    drag.p.el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    const over = sqFromPoint(e.clientX, e.clientY - (drag.touch ? cell * 0.55 : 0));
    if (over !== hoverSq) {
      if (hoverSq && sqEls[hoverSq]) sqEls[hoverSq].classList.remove('over');
      hoverSq = over;
      if (over && legal.has(over)) sqEls[over].classList.add('over');
    }
  });

  function endDrag(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    try { boardEl.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (hoverSq && sqEls[hoverSq]) sqEls[hoverSq].classList.remove('over');
    hoverSq = null;
    if (!d.active) return;
    const cell = boardEl.getBoundingClientRect().width / 8;
    const target = cancelled ? null : sqFromPoint(e.clientX, e.clientY - (d.touch ? cell * 0.55 : 0));
    d.p.el.classList.remove('drag');
    d.p.el.style.transform = '';
    if (target && target !== d.p.sq && legal.has(target)) {
      const from = d.p.sq;
      clearSelection();
      attempt(from, target);
    } else {
      if (target !== d.p.sq) clearSelection();
    }
  }
  boardEl.addEventListener('pointerup', e => endDrag(e, false));
  boardEl.addEventListener('pointercancel', e => endDrag(e, true));

  /* ---------------------------------------------------------
     Promotion picker
  --------------------------------------------------------- */
  function askPromotion(color) {
    return new Promise(resolve => {
      const modal = $('#promo');
      const row = $('#promoRow');
      row.innerHTML = '';
      ['q', 'r', 'b', 'n'].forEach(t => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'promo-btn ' + color;
        setGlyph(b, t);
        b.setAttribute('aria-label', NAME[t]);
        b.addEventListener('click', () => { close(); resolve(t); });
        row.appendChild(b);
      });
      const openedAt = Date.now();
      function close() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); }
      modal.onclick = ev => { if (ev.target === modal && Date.now() - openedAt > 600) { close(); resolve(null); } };
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    });
  }

  /* ---------------------------------------------------------
     Playing a move
  --------------------------------------------------------- */
  async function attempt(from, to) {
    const ms = game.moves({ square: from, verbose: true }).filter(m => m.to === to);
    if (!ms.length) return;
    let promo;
    if (ms[0].promotion) {
      locked = true;
      await sleep(180);
      promo = await askPromotion(userColor);
      locked = false;
      if (!promo) return;
    }
    playUserMove(from, to, promo);
  }

  function explainWrong(mv) {
    const opp = sideName(game.turn());
    const replies = game.moves({ verbose: true });
    const captured = replies.some(m => m.to === mv.to && m.captured);
    const piece = NAME[mv.piece];
    let msg;
    if (game.isStalemate()) {
      msg = 'Careful! That is stalemate, which is only a draw.';
    } else if (game.inCheck()) {
      if (captured) msg = 'That is check, but your ' + piece + ' can simply be captured.';
      else if (puzzle.n === 1) msg = 'Check, but not mate: ' + opp + ' still has ' + replies.length + ' way' + (replies.length > 1 ? 's' : '') + ' to answer. Find the check with none.';
      else msg = 'A check, but it does not force mate. ' + opp + ' can still wriggle out.';
    } else if (captured) {
      msg = 'Your ' + piece + ' would simply be captured there. Look for something more forcing.';
    } else if (puzzle.n === 1) {
      msg = 'That does not even give check. Checkmate needs the king under attack right now.';
    } else {
      msg = 'That does not force checkmate: ' + opp + ' has ' + replies.length + ' legal replies and can slip away.';
    }
    if (mistakes >= 3) msg += ' Stuck? Tap Hint.';
    return msg;
  }

  async function playUserMove(from, to, promotion) {
    locked = true;
    clearHints();
    clearBadges();
    clearSelection();
    const mv = game.move({ from: from, to: to, promotion: promotion });
    sync(mv);
    setLast();
    updateCheck();
    const uci = mv.from + mv.to + (mv.promotion || '');

    if (game.isCheckmate()) { onSolved(mv); return; }

    const PV = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    const brilliant = PV[mv.piece] >= 3 && PV[mv.piece] > (mv.captured ? PV[mv.captured] : 0) &&
      game.moves({ verbose: true }).some(m => m.to === mv.to && m.captured);

    if (node.length > 1 && uci === node[0]) {
      if (brilliant) {
        showBrilliant(mv.to);
        flash('cyan', false);
        coachSay('Brilliant!! You offered your ' + NAME[mv.piece].toLowerCase() + ' and the attack still wins. Let\'s see how ' + sideName(game.turn()) + ' defends...', 'happy');
      } else {
        showBadge(mv.to, true);
        flash('green', false);
        coachSay('Correct! Let\'s see how ' + sideName(game.turn()) + ' defends...', 'happy');
      }
      await sleep(620);
      const keys = Object.keys(node[1]);
      const replyUci = keys[0];
      const child = node[1][replyUci];
      const rmv = game.move(parseUci(replyUci));
      sync(rmv);
      setLast();
      updateCheck();
      node = child;
      remaining = Math.max(1, remaining - 1);
      updateStatus();
      coachSay(sideName(rmv.color) + ' answered ' + rmv.san + '. Mate in ' + remaining + '. ' + rand(KEEP_GOING), 'idle');
      locked = false;
      return;
    }

    mistakes++;
    const reason = explainWrong(mv);
    showBadge(mv.to, false);
    flash('red', false);
    showResult(false);
    if (navigator.vibrate) { try { navigator.vibrate(60); } catch (err) { /* ignore */ } }
    coachSay(reason, 'sad');
    await sleep(900);
    game.undo();
    sync();
    clearBadges();
    setLast();
    updateCheck();
    locked = false;
  }

  function onSolved(mv) {
    solved = true;
    locked = true;
    clearSelection();
    clearHints();
    showBadge(mv.to, true);
    flash('green', true);
    showResult(true);
    remaining = 0;
    $('#statusN').textContent = 'Checkmate!';
    if (!revealed) solvedSets[level.key].add(idx);
    save.pos[level.key] = Math.min(idx + 1, DATA[level.key].length - 1);
    persist();
    actionsEl.classList.add('done');

    const themes = puzzle.t || [];
    let msg = null;
    for (const t of ['smothered', 'backRank', 'doubleCheck', 'discovered', 'sacrifice']) {
      if (themes.indexOf(t) >= 0) { msg = WIN_THEME[t]; break; }
    }
    if (!msg) msg = rand(WIN_GENERIC);
    const last = idx >= DATA[level.key].length - 1;
    if (last) msg += ' Level complete!';
    coachSay(msg, 'happy');
    nextBtn.firstChild.textContent = last ? 'Back to levels ' : 'Next puzzle ';
  }

  /* ---------------------------------------------------------
     Hint / Solve / Retry / Next
  --------------------------------------------------------- */
  hintBtn.addEventListener('click', () => {
    if (locked || solved) return;
    clearSelection();
    clearHints();
    hintStage = Math.min(2, hintStage + 1);
    const mv = parseUci(node[0]);
    const piece = game.get(mv.from);
    sqEls[mv.from].classList.add('hintfrom');
    let msg;
    if (hintStage === 1) {
      msg = 'Hint: look at your ' + NAME[piece.type] + ' on ' + mv.from + '. ';
      const th = (puzzle.t || []);
      for (const t of THEME_ORDER) { if (th.indexOf(t) >= 0) { msg += THEME_HINT[t]; break; } }
    } else {
      sqEls[mv.to].classList.add('hintto');
      msg = 'Hint: move the ' + NAME[piece.type] + ' from ' + mv.from + ' to ' + mv.to + '.';
    }
    coachSay(msg, 'think');
    solveBtn.classList.add('show');
    actionsEl.classList.add('has-solve');
  });

  solveBtn.addEventListener('click', async () => {
    if (locked || solved) return;
    locked = true;
    revealed = true;
    clearSelection();
    clearHints();
    clearBadges();
    coachSay('Watch carefully. Here is the solution.', 'think');
    await sleep(700);
    for (let guard = 0; guard < 12; guard++) {
      const mv = game.move(parseUci(node[0]));
      sync(mv);
      setLast();
      updateCheck();
      showBadge(mv.to, true);
      await sleep(900);
      if (game.isCheckmate() || node.length === 1) break;
      const keys = Object.keys(node[1]);
      const rmv = game.move(parseUci(keys[0]));
      sync(rmv);
      setLast();
      updateCheck();
      clearBadges();
      node = node[1][keys[0]];
      await sleep(850);
    }
    solved = true;
    $('#statusN').textContent = 'Checkmate!';
    save.pos[level.key] = Math.min(idx + 1, DATA[level.key].length - 1);
    persist();
    actionsEl.classList.add('done');
    const last = idx >= DATA[level.key].length - 1;
    nextBtn.firstChild.textContent = last ? 'Back to levels ' : 'Next puzzle ';
    coachSay('That was the solution. Tap Retry and play it yourself to earn the check!', 'idle');
  });

  $('#retryBtn').addEventListener('click', () => {
    if (!puzzle) return;
    clearTimeout(moodTimer);
    game = new Chess(puzzle.f);
    node = puzzle.s;
    remaining = puzzle.n;
    solved = false; revealed = false; hintStage = 0; mistakes = 0;
    locked = false;
    clearSelection();
    clearHints();
    clearBadges();
    resetActions();
    sync();
    setLast();
    updateCheck();
    updateStatus();
    coachSay('Fresh start. ' + sideName(userColor) + ' to move, mate in ' + puzzle.n + '.', 'idle');
  });

  nextBtn.addEventListener('click', () => {
    const total = DATA[level.key].length;
    if (idx + 1 >= total) { renderLevels(); refreshHome(); show('levels'); return; }
    loadPuzzle(idx + 1);
  });

  /* ---------------------------------------------------------
     Puzzle picker
  --------------------------------------------------------- */
  const picker = $('#picker');
  $('#listBtn').addEventListener('click', () => {
    if (!level) return;
    $('#pickerTitle').textContent = level.title + ' · ' + level.sub;
    const grid = $('#pickerGrid');
    grid.innerHTML = '';
    const total = DATA[level.key].length;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < total; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pk' + (solvedSets[level.key].has(i) ? ' solved' : '') + (i === idx ? ' current' : '');
      b.textContent = i + 1;
      b.dataset.i = i;
      frag.appendChild(b);
    }
    grid.appendChild(frag);
    picker.classList.add('open');
    picker.setAttribute('aria-hidden', 'false');
    const cur = grid.querySelector('.current');
    if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center' }), 60);
  });
  function closePicker() { picker.classList.remove('open'); picker.setAttribute('aria-hidden', 'true'); }
  $('#pickerClose').addEventListener('click', closePicker);
  picker.addEventListener('click', e => {
    if (e.target === picker) { closePicker(); return; }
    const b = e.target.closest('.pk');
    if (b) { closePicker(); loadPuzzle(+b.dataset.i); }
  });

  /* ---------------------------------------------------------
     Accounts & cloud sync (Firebase, optional)
  --------------------------------------------------------- */
  const Cloud = window.CFCloud || null;
  let user = null, hadUser = false, cloudReady = false, saveTimer = null, syncState = 'idle';

  const authEl = $('#auth'), accEl = $('#account');
  function openModal(m) { m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); }
  function closeModal(m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); }
  let toastT = null;
  function toast(t) {
    const el = $('#toast'); el.textContent = t; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function friendlyError(e) {
    const c = (e && e.code) || '';
    const map = {
      'auth/invalid-email': 'That email address looks wrong.',
      'auth/missing-email': 'Please enter your email.',
      'auth/missing-password': 'Please enter your password.',
      'auth/weak-password': 'Password must be at least 6 characters.',
      'auth/email-already-in-use': 'That email already has an account. Try signing in.',
      'auth/invalid-credential': 'Wrong email or password.',
      'auth/wrong-password': 'Wrong email or password.',
      'auth/user-not-found': 'Wrong email or password.',
      'auth/too-many-requests': 'Too many attempts. Please wait a bit and try again.',
      'auth/network-request-failed': 'No connection. Check your internet and try again.',
      'auth/popup-blocked': 'The sign-in popup was blocked. Allow popups for this site and try again.',
      'auth/unauthorized-domain': 'This website is not authorised for sign-in yet.',
      'auth/operation-not-allowed': 'This sign-in method is not enabled yet.',
      'auth/user-disabled': 'This account has been disabled.',
      'permission-denied': 'Cloud save was refused. Check the Firestore rules.'
    };
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return '';
    return map[c] || ('Something went wrong' + (c ? ' (' + c + ')' : '') + '.');
  }

  function renderAccountUI() {
    const btn = $('#accountBtn');
    btn.classList.toggle('in', !!user);
    if (user) {
      const nm = user.name || (user.email || 'Player').split('@')[0];
      $('#accountLabel').textContent = nm;
      $('#accountAv').textContent = nm.charAt(0).toUpperCase();
      $('#accName').textContent = nm;
      $('#accEmail').textContent = user.email;
      $('#accAv').textContent = nm.charAt(0).toUpperCase();
    } else {
      $('#accountLabel').textContent = 'Sign in';
      $('#accountAv').innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c1-4.2 4.2-6 8-6s7 1.8 8 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    }
    $('#homeHint').classList.toggle('hide', !!user);
    renderSync();
  }
  function renderSync() {
    const el = $('#accSync');
    el.classList.toggle('busy', syncState === 'busy');
    el.classList.toggle('off', syncState === 'off');
    $('#accSyncText').textContent = syncState === 'busy' ? 'Syncing…' : syncState === 'off' ? 'Offline – will retry automatically' : 'Progress is saved to your account';
  }
  function setSync(s) { syncState = s; renderSync(); }

  function mergeRemote(remote) {
    if (!remote || typeof remote !== 'object') return;
    LEVELS.forEach(l => {
      const n = DATA[l.key].length;
      const rs = remote.solved && Array.isArray(remote.solved[l.key]) ? remote.solved[l.key] : [];
      rs.forEach(i => { if (Number.isInteger(i) && i >= 0 && i < n) solvedSets[l.key].add(i); });
      const rp = remote.pos && Number.isInteger(remote.pos[l.key]) ? remote.pos[l.key] : 0;
      if (rp > (save.pos[l.key] || 0) && rp < n) save.pos[l.key] = rp;
    });
    persistLocalOnly();
    refreshHome();
    if (screens.levels.classList.contains('active')) renderLevels();
  }
  function persistLocalOnly() {
    save.solved = {};
    LEVELS.forEach(l => { save.solved[l.key] = Array.from(solvedSets[l.key]); });
    try { localStorage.setItem(STORE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
  }
  function resetLocal() {
    LEVELS.forEach(l => { solvedSets[l.key].clear(); save.pos[l.key] = 0; });
    persistLocalOnly();
    refreshHome();
    if (screens.levels.classList.contains('active')) renderLevels();
  }

  async function pushNow() {
    if (!Cloud || !user || !cloudReady) return;
    clearTimeout(saveTimer); saveTimer = null;
    persistLocalOnly();
    setSync('busy');
    try {
      await Cloud.save(user.uid, { solved: save.solved, pos: save.pos, updated: Date.now() });
      setSync('idle');
    } catch (e) {
      setSync('off');
      if (e && e.code === 'permission-denied') toast(friendlyError(e));
    }
  }
  function scheduleCloudSave() {
    if (!Cloud || !user || !cloudReady) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(pushNow, 1200);
  }

  let syncing = false;
  async function syncUser(u) {
    if (syncing) return;
    syncing = true; setSync('busy');
    try {
      const remote = await Cloud.load(u.uid);
      if (!user || user.uid !== u.uid) return;
      mergeRemote(remote);
      cloudReady = true;
      await pushNow();
    } catch (e) {
      cloudReady = false; setSync('off');
      if (e && e.code === 'permission-denied') toast(friendlyError(e));
    } finally { syncing = false; }
  }
  window.addEventListener('online', () => { if (user && !cloudReady) syncUser(user); else if (user) pushNow(); });

  /* --- auth modal --- */
  let mode = 'in', busy = false;
  const msg = $('#authMsg');
  function setMsg(t, ok) { msg.textContent = t || ''; msg.classList.toggle('ok', !!ok); }
  function setMode(m) {
    mode = m;
    $('#tabIn').classList.toggle('active', m === 'in');
    $('#tabUp').classList.toggle('active', m === 'up');
    $('#nameField').hidden = m !== 'up';
    $('#authTitle').textContent = m === 'in' ? 'Welcome back' : 'Join chessForge';
    $('#authSubmit .lbl').textContent = m === 'in' ? 'Sign in' : 'Create account';
    $('#authPw').autocomplete = m === 'in' ? 'current-password' : 'new-password';
    $('#forgotBtn').style.display = m === 'in' ? '' : 'none';
    setMsg('');
  }
  function setBusy(b) {
    busy = b;
    $('#authSubmit').classList.toggle('busy', b);
    ['authSubmit', 'googleBtn'].forEach(id => { $('#' + id).disabled = b; });
  }
  function needCloud() {
    if (Cloud) return true;
    setMsg('Sign-in is unavailable. The file cloud.js is missing.');
    return false;
  }
  function openAuth() { setMode('in'); setMsg(''); openModal(authEl); }

  $('#accountBtn').addEventListener('click', () => {
    if (user) { renderAccountUI(); openModal(accEl); } else openAuth();
  });
  $('#authClose').addEventListener('click', () => closeModal(authEl));
  $('#guestBtn').addEventListener('click', () => closeModal(authEl));
  $('#accountClose').addEventListener('click', () => closeModal(accEl));
  authEl.addEventListener('click', e => { if (e.target === authEl) closeModal(authEl); });
  accEl.addEventListener('click', e => { if (e.target === accEl) closeModal(accEl); });
  $('#tabIn').addEventListener('click', () => setMode('in'));
  $('#tabUp').addEventListener('click', () => setMode('up'));
  $('#pwToggle').addEventListener('click', () => {
    const p = $('#authPw'), show = p.type === 'password';
    p.type = show ? 'text' : 'password';
    $('#pwToggle').textContent = show ? 'Hide' : 'Show';
  });

  function done(u) {
    setBusy(false); closeModal(authEl);
    $('#authPw').value = '';
    toast('Signed in as ' + ((u && (u.name || u.email)) || 'player'));
  }
  $('#authForm').addEventListener('submit', async e => {
    e.preventDefault();
    if (busy || !needCloud()) return;
    const email = $('#authEmail').value.trim(), pw = $('#authPw').value;
    if (!email) { setMsg('Please enter your email.'); return; }
    if (!pw) { setMsg('Please enter your password.'); return; }
    if (mode === 'up' && pw.length < 6) { setMsg('Password must be at least 6 characters.'); return; }
    setMsg(''); setBusy(true);
    try {
      const u = mode === 'in' ? await Cloud.signIn(email, pw) : await Cloud.signUp(email, pw, $('#authName').value.trim());
      done(u);
    } catch (err) { setBusy(false); setMsg(friendlyError(err)); }
  });
  $('#googleBtn').addEventListener('click', async () => {
    if (busy || !needCloud()) return;
    setMsg(''); setBusy(true);
    try { done(await Cloud.google()); }
    catch (err) { setBusy(false); setMsg(friendlyError(err)); }
  });
  $('#forgotBtn').addEventListener('click', async () => {
    if (busy || !needCloud()) return;
    const email = $('#authEmail').value.trim();
    if (!email) { setMsg('Type your email above first, then tap "Forgot password?".'); return; }
    try { await Cloud.reset(email); setMsg('Reset link sent. Check your inbox (and spam).', true); }
    catch (err) { setMsg(friendlyError(err)); }
  });
  $('#signOutBtn').addEventListener('click', async () => {
    if (!Cloud) return;
    const b = $('#signOutBtn'); b.disabled = true;
    try {
      await Promise.race([pushNow(), new Promise(r => setTimeout(r, 3000))]);
      await Cloud.signOut();
      closeModal(accEl);
      toast('Signed out');
    } catch (err) { toast(friendlyError(err) || 'Could not sign out.'); }
    b.disabled = false;
  });

  if (Cloud) {
    Cloud.onUser(u => {
      if (u) {
        user = u; hadUser = true; cloudReady = false;
        renderAccountUI();
        syncUser(u);
      } else {
        clearTimeout(saveTimer);
        if (hadUser) resetLocal();
        user = null; hadUser = false; cloudReady = false; setSync('idle');
        renderAccountUI();
      }
    });
  }
  renderAccountUI();

  /* ---------------------------------------------------------
     Init
  --------------------------------------------------------- */
  refreshHome();
})();
```[cite: 7]

ملاحظة: أنا أقدر أعدّل لك الأكواد (`HTML` / `CSS` / `JS`) مباشرة زي ما عملت هنا، لكن ما أقدرش أطلع لك صور معاينة حية لصفحة الويب من الكود نفسه — المعاينة بتشوفها مباشرة لما ترفع الملف على موقعك أو تفتحه في المتصفح[cite: 7].

لو جرّبته على موقعك، في تفصيلة معينة في شكل القطع أو الرقعة حابب نعدلها أكتر؟
