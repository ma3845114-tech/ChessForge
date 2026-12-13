const TOTAL_LEVELS = 1000;
const SAVE_KEY = "chessforge_monochrome_save_v1";

const GLYPHS = {
  wK: "♔", wQ: "♕", wR: "♖", wB: "♗", wN: "♘", wP: "♙",
  bK: "♚", bQ: "♛", bR: "♜", bB: "♝", bN: "♞", bP: "♟"
};

const PIECE_NAMES = {
  K: "King",
  Q: "Queen",
  R: "Rook",
  B: "Bishop",
  N: "Knight",
  P: "Pawn"
};

// Board & Piece themes unlocked every 50 solved levels
const BOARD_THEMES = [
  { id: "classic", name: "Classic Monochrome", unlockAt: 0, cls: "theme-board-classic" },
  { id: "silver", name: "Silver & Charcoal", unlockAt: 50, cls: "theme-board-silver" },
  { id: "obsidian", name: "Obsidian & Ash", unlockAt: 100, cls: "theme-board-obsidian" },
  { id: "chalk", name: "Chalk & Graphite", unlockAt: 150, cls: "theme-board-chalk" },
  { id: "highcontrast", name: "Pure Ink Contrast", unlockAt: 200, cls: "theme-board-highcontrast" }
];

const PIECE_THEMES = [
  { id: "classic", name: "Standard Staunton", unlockAt: 0, cls: "theme-pieces-classic" },
  { id: "inverted", name: "Sharp Contrast", unlockAt: 50, cls: "theme-pieces-inverted" },
  { id: "outline", name: "Crisp Outline", unlockAt: 100, cls: "theme-pieces-outline" },
  { id: "bold", name: "Heavy Ink", unlockAt: 150, cls: "theme-pieces-bold" },
  { id: "royal", name: "Monochrome Royal", unlockAt: 200, cls: "theme-pieces-royal" }
];

// Deterministic PRNG per level
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function emptyBoard() {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function cloneBoard(b) {
  return b.map((row) => [...row]);
}

function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function squareName(r, c) {
  return "abcdefgh"[c] + (8 - r);
}

function isSquareAttacked(board, targetR, targetC, byColor) {
  const enemy = byColor === "w" ? "w" : "b";

  if (enemy === "w") {
    for (const dc of [-1, 1]) {
      const r = targetR + 1;
      const c = targetC + dc;
      if (inBounds(r, c) && board[r][c] === "wP") return true;
    }
  } else {
    for (const dc of [-1, 1]) {
      const r = targetR - 1;
      const c = targetC + dc;
      if (inBounds(r, c) && board[r][c] === "bP") return true;
    }
  }

  const knightJumps = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];
  for (const [dr, dc] of knightJumps) {
    const r = targetR + dr;
    const c = targetC + dc;
    if (inBounds(r, c) && board[r][c] === enemy + "N") return true;
  }

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = targetR + dr;
      const c = targetC + dc;
      if (inBounds(r, c) && board[r][c] === enemy + "K") return true;
    }
  }

  const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let r = targetR + dr;
    let c = targetC + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p === enemy + "R" || p === enemy + "Q") return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let r = targetR + dr;
    let c = targetC + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p === enemy + "B" || p === enemy + "Q") return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return false;
}

function findKing(board, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === color + "K") return [r, c];
    }
  }
  return null;
}

function isInCheck(board, color) {
  const kPos = findKing(board, color);
  if (!kPos) return false;
  return isSquareAttacked(board, kPos[0], kPos[1], color === "w" ? "b" : "w");
}

function generatePseudoMoves(board, color) {
  const moves = [];
  const enemyColor = color === "w" ? "b" : "w";

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece[0] !== color) continue;
      const type = piece[1];

      if (type === "P") {
        const dir = color === "w" ? -1 : 1;
        const startRow = color === "w" ? 6 : 1;
        if (inBounds(r + dir, c) && !board[r + dir][c]) {
          moves.push({ from: [r, c], to: [r + dir, c] });
          if (r === startRow && !board[r + 2 * dir][c]) {
            moves.push({ from: [r, c], to: [r + 2 * dir, c] });
          }
        }
        for (const dc of [-1, 1]) {
          const nr = r + dir;
          const nc = c + dc;
          if (inBounds(nr, nc) && board[nr][nc] && board[nr][nc][0] === enemyColor) {
            moves.push({ from: [r, c], to: [nr, nc] });
          }
        }
      } else if (type === "N") {
        const jumps = [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        for (const [dr, dc] of jumps) {
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc][0] === enemyColor)) {
            moves.push({ from: [r, c], to: [nr, nc] });
          }
        }
      } else if (type === "K") {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc][0] === enemyColor)) {
              moves.push({ from: [r, c], to: [nr, nc] });
            }
          }
        }
      } else {
        const dirs = [];
        if (type === "R" || type === "Q") dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
        if (type === "B" || type === "Q") dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (inBounds(nr, nc)) {
            if (!board[nr][nc]) {
              moves.push({ from: [r, c], to: [nr, nc] });
            } else {
              if (board[nr][nc][0] === enemyColor) {
                moves.push({ from: [r, c], to: [nr, nc] });
              }
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      }
    }
  }
  return moves;
}

function applyMoveToBoard(board, move) {
  const next = cloneBoard(board);
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  let moving = next[fr][fc];
  if (moving === "wP" && tr === 0) moving = "wQ";
  if (moving === "bP" && tr === 7) moving = "bQ";
  next[tr][tc] = moving;
  next[fr][fc] = null;
  return next;
}

function generateLegalMoves(board, color) {
  return generatePseudoMoves(board, color).filter((m) => {
    const after = applyMoveToBoard(board, m);
    return !isInCheck(after, color);
  });
}

function isCheckmate(board, color) {
  return isInCheck(board, color) && generateLegalMoves(board, color).length === 0;
}

function sameMove(a, b) {
  return a && b && a.from[0] === b.from[0] && a.from[1] === b.from[1] &&
         a.to[0] === b.to[0] && a.to[1] === b.to[1];
}

// Difficulty tiers:
// 1..400   => Easy (1 move)
// 401..800 => Medium (2 moves)
// 801..1000=> Hard (3+ moves)
function getDifficulty(level) {
  if (level <= 400) return "easy";
  if (level <= 800) return "medium";
  return "hard";
}

function buildPuzzle(level) {
  const diff = getDifficulty(level);
  const rand = mulberry32(level * 9973 + 137);

  let board = emptyBoard();
  const bkR = Math.floor(rand() * 3);
  const bkC = Math.floor(rand() * 8);
  board[bkR][bkC] = "bK";

  let wkR, wkC;
  do {
    wkR = 2 + Math.floor(rand() * 5);
    wkC = Math.floor(rand() * 8);
  } while (Math.abs(wkR - bkR) <= 1 && Math.abs(wkC - bkC) <= 1);
  board[wkR][wkC] = "wK";

  const attackers = ["wQ", "wR", "wB", "wN"];
  const attPiece = attackers[Math.floor(rand() * attackers.length)];
  let placed = false;

  for (let attempt = 0; attempt < 80 && !placed; attempt++) {
    const ar = Math.floor(rand() * 8);
    const ac = Math.floor(rand() * 8);
    if (board[ar][ac]) continue;
    board[ar][ac] = attPiece;

    const helperR = Math.floor(rand() * 8);
    const helperC = Math.floor(rand() * 8);
    const helperPiece = ["wR", "wB", "wN"][Math.floor(rand() * 3)];
    const savedHelper = board[helperR][helperC];
    if (!savedHelper) board[helperR][helperC] = helperPiece;

    if (isCheckmate(board, "b")) {
      placed = true;
    } else {
      if (!savedHelper) board[helperR][helperC] = null;
      board[ar][ac] = null;
    }
  }

  if (!placed) {
    board = emptyBoard();
    board[0][0] = "bK";
    board[2][1] = "wK";
    board[1][2] = "wQ";
  }

  const targetPlies =
    diff === "easy" ? 1 :
    diff === "medium" ? 3 :
    5;

  const solutionLine = [];
  let curBoard = cloneBoard(board);

  for (let step = 0; step < targetPlies; step++) {
    const turnToUndo = step % 2 === 0 ? "w" : "b";
    const legal = generateLegalMoves(curBoard, turnToUndo);
    if (legal.length === 0) break;

    const chosen = legal[Math.floor(rand() * legal.length)];
    curBoard = applyMoveToBoard(curBoard, chosen);
    solutionLine.unshift({ color: turnToUndo, move: { from: chosen.to, to: chosen.from } });
  }

  const whiteMovesCount = solutionLine.filter((s) => s.color === "w").length;
  const firstWhite = solutionLine.find((s) => s.color === "w");
  const pieceType = firstWhite ? curBoard[firstWhite.move.from[0]][firstWhite.move.from[1]][1] : "Q";
  const targetSq = firstWhite ? squareName(firstWhite.move.to[0], firstWhite.move.to[1]) : "e4";

  return {
    level,
    diff,
    startBoard: curBoard,
    line: solutionLine,
    whiteMovesCount: Math.max(1, whiteMovesCount),
    hintText: `Look at moving your ${PIECE_NAMES[pieceType] || "piece"} toward ${targetSq}.`
  };
}

// ==================================================
// Save State, Medals, Themes & Settings
// ==================================================
const defaultState = () => ({
  solved: [],
  boardTheme: "classic",
  pieceTheme: "classic",
  guides: true,
  sound: true,
  autoAdvance: false
});

let state = defaultState();
let currentLevel = 1;
let puzzle = null;
let board = null;
let lineIndex = 0;
let selectedSquare = null;
let legalForSelected = [];
let hintActive = false;

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = {
        ...defaultState(),
        ...parsed,
        solved: Array.isArray(parsed.solved) ? parsed.solved : []
      };
    }
  } catch (_) {}
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function playTone(freq = 520, duration = 0.08) {
  if (!state.sound) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.value = 0.06;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (_) {}
}

function getSolvedCount() {
  return state.solved.length;
}

function getMedalsEarned() {
  return Math.floor(getSolvedCount() / 10);
}

function isThemeUnlocked(unlockAt) {
  return getSolvedCount() >= unlockAt;
}

function applyThemesToBody() {
  const bTheme = BOARD_THEMES.find((t) => t.id === state.boardTheme && isThemeUnlocked(t.unlockAt)) || BOARD_THEMES[0];
  const pTheme = PIECE_THEMES.find((t) => t.id === state.pieceTheme && isThemeUnlocked(t.unlockAt)) || PIECE_THEMES[0];
  state.boardTheme = bTheme.id;
  state.pieceTheme = pTheme.id;

  document.body.className = `${bTheme.cls} ${pTheme.cls}`;
}

function renderProgressAndMedals() {
  const solvedCount = getSolvedCount();
  const medalsCount = getMedalsEarned();
  const unlockedThemesCount = BOARD_THEMES.filter((t) => isThemeUnlocked(t.unlockAt)).length;

  document.getElementById("solved-count").textContent = solvedCount;
  document.getElementById("medal-count").textContent = medalsCount;
  document.getElementById("theme-unlock-count").textContent = unlockedThemesCount;

  const nextMedalTarget = solvedCount + (solvedCount % 10 === 0 ? 10 : 10 - (solvedCount % 10));
  const nextThemeMilestone = (Math.floor(solvedCount / 50) + 1) * 50;

  document.getElementById("next-medal-label").textContent = `Next Medal: ${nextMedalTarget} solved`;
  document.getElementById("next-theme-label").textContent = `Next Theme: ${nextThemeMilestone} solved`;

  const pctInTen = solvedCount === 0 ? 0 : ((solvedCount % 10 === 0 ? 10 : solvedCount % 10) / 10) * 100;
  document.getElementById("medal-progress-fill").style.width = `${pctInTen}%`;

  const medalsGrid = document.getElementById("medals-grid");
  medalsGrid.innerHTML = "";
  const totalSlots = Math.max(5, medalsCount + 1);
  for (let i = 1; i <= totalSlots; i++) {
    const badge = document.createElement("span");
    const earned = i <= medalsCount;
    badge.className = "medal-badge" + (earned ? " earned" : "");
    badge.textContent = earned ? `Medal #${i} (${i * 10})` : `Locked • ${i * 10} solves`;
    medalsGrid.appendChild(badge);
  }
}

function renderSettingsModal() {
  applyThemesToBody();

  const boardListEl = document.getElementById("board-theme-list");
  boardListEl.innerHTML = "";
  BOARD_THEMES.forEach((t) => {
    const unlocked = isThemeUnlocked(t.unlockAt);
    const active = state.boardTheme === t.id;
    const item = document.createElement("div");
    item.className = `theme-option ${active ? "active" : ""} ${!unlocked ? "locked" : ""}`;
    item.innerHTML = `
      <span>${t.name}</span>
      <span class="theme-tag">${active ? "Active" : unlocked ? "Unlocked" : `Unlock at ${t.unlockAt}`}</span>
    `;
    if (unlocked) {
      item.onclick = () => {
        state.boardTheme = t.id;
        saveState();
        renderSettingsModal();
      };
    }
    boardListEl.appendChild(item);
  });

  const pieceListEl = document.getElementById("piece-theme-list");
  pieceListEl.innerHTML = "";
  PIECE_THEMES.forEach((t) => {
    const unlocked = isThemeUnlocked(t.unlockAt);
    const active = state.pieceTheme === t.id;
    const item = document.createElement("div");
    item.className = `theme-option ${active ? "active" : ""} ${!unlocked ? "locked" : ""}`;
    item.innerHTML = `
      <span>${t.name}</span>
      <span class="theme-tag">${active ? "Active" : unlocked ? "Unlocked" : `Unlock at ${t.unlockAt}`}</span>
    `;
    if (unlocked) {
      item.onclick = () => {
        state.pieceTheme = t.id;
        saveState();
        renderSettingsModal();
      };
    }
    pieceListEl.appendChild(item);
  });

  document.getElementById("opt-guides").checked = state.guides;
  document.getElementById("opt-sound").checked = state.sound;
  document.getElementById("opt-autoadvance").checked = state.autoAdvance;
}

// ==================================================
// Puzzle Gameplay
// ==================================================
function setFeedback(msg, cls = "") {
  const el = document.getElementById("feedback");
  el.textContent = msg;
  el.className = "feedback " + cls;
}

function loadLevel(lvl) {
  currentLevel = Math.max(1, Math.min(TOTAL_LEVELS, Number(lvl) || 1));
  puzzle = buildPuzzle(currentLevel);
  board = cloneBoard(puzzle.startBoard);
  lineIndex = 0;
  selectedSquare = null;
  legalForSelected = [];
  hintActive = false;

  document.getElementById("level-input").value = currentLevel;
  document.getElementById("level-title").textContent = `Level #${currentLevel}`;

  const badge = document.getElementById("diff-badge");
  if (puzzle.diff === "easy") badge.textContent = "Easy • 1 Move";
  else if (puzzle.diff === "medium") badge.textContent = "Medium • 2 Moves";
  else badge.textContent = `Hard • ${puzzle.whiteMovesCount} Moves`;

  document.getElementById("turn-banner").textContent = "White to move";
  document.getElementById("btn-next").disabled = !state.solved.includes(currentLevel);
  document.getElementById("hint-box").innerHTML =
    "<strong>Hint:</strong> Click <em>Hint</em> to highlight the key move idea.";

  setFeedback(
    state.solved.includes(currentLevel)
      ? "Already solved — replay or go to the next level."
      : "Select a white piece and click a legal target square."
  );
  renderBoard();
}

function renderBoard() {
  const boardEl = document.getElementById("board");
  boardEl.innerHTML = "";

  const firstWhite = puzzle.line.find((s) => s.color === "w");

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = document.createElement("div");
      const isLight = (r + c) % 2 === 0;
      sq.className = "square " + (isLight ? "light" : "dark");

      if (state.guides) {
        if (c === 0) {
          const rankSpan = document.createElement("span");
          rankSpan.className = "coord-rank";
          rankSpan.textContent = 8 - r;
          sq.appendChild(rankSpan);
        }
        if (r === 7) {
          const fileSpan = document.createElement("span");
          fileSpan.className = "coord-file";
          fileSpan.textContent = "abcdefgh"[c];
          sq.appendChild(fileSpan);
        }
      }

      if (selectedSquare && selectedSquare[0] === r && selectedSquare[1] === c) {
        sq.classList.add("selected");
      }

      if (legalForSelected.some((m) => m.to[0] === r && m.to[1] === c)) {
        sq.classList.add("legal-target");
        if (state.guides) sq.classList.add("show-guides");
      }

      if (hintActive && firstWhite && firstWhite.move.from[0] === r && firstWhite.move.from[1] === c) {
        sq.classList.add("hint-mark");
      }

      const piece = board[r][c];
      if (piece) {
        const span = document.createElement("span");
        span.className = "piece " + (piece[0] === "w" ? "white" : "black");
        span.textContent = GLYPHS[piece];
        sq.appendChild(span);
      }

      sq.addEventListener("click", () => handleSquareClick(r, c));
      boardEl.appendChild(sq);
    }
  }
}

function handleSquareClick(r, c) {
  if (lineIndex >= puzzle.line.length) return;
  const expectedStep = puzzle.line[lineIndex];
  if (!expectedStep || expectedStep.color !== "w") return;

  const clickedPiece = board[r][c];

  if (selectedSquare) {
    const targetMove = legalForSelected.find((m) => m.to[0] === r && m.to[1] === c);
    if (targetMove) {
      executePlayerMove(targetMove);
      return;
    }
  }

  if (clickedPiece && clickedPiece[0] === "w") {
    selectedSquare = [r, c];
    legalForSelected = generateLegalMoves(board, "w").filter(
      (m) => m.from[0] === r && m.from[1] === c
    );
    renderBoard();
  } else {
    selectedSquare = null;
    legalForSelected = [];
    renderBoard();
  }
}

function onPuzzleSolved() {
  const prevMedals = getMedalsEarned();
  const prevThemes = BOARD_THEMES.filter((t) => isThemeUnlocked(t.unlockAt)).length;

  if (!state.solved.includes(currentLevel)) {
    state.solved.push(currentLevel);
    saveState();
  }

  renderProgressAndMedals();
  document.getElementById("btn-next").disabled = false;

  const newMedals = getMedalsEarned();
  const newThemes = BOARD_THEMES.filter((t) => isThemeUnlocked(t.unlockAt)).length;

  let extra = "";
  if (newThemes > prevThemes) {
    extra = " • New Board & Piece Theme unlocked in Settings!";
  } else if (newMedals > prevMedals) {
    extra = ` • Medal #${newMedals} earned!`;
  }

  playTone(760, 0.14);
  setFeedback(`Puzzle solved!${extra}`, "ok");

  if (state.autoAdvance && currentLevel < TOTAL_LEVELS) {
    setTimeout(() => loadLevel(currentLevel + 1), 850);
  }
}

function executePlayerMove(move) {
  const expected = puzzle.line[lineIndex];
  selectedSquare = null;
  legalForSelected = [];

  if (!sameMove(move, expected.move)) {
    playTone(230, 0.12);
    setFeedback("Not the best move here — try another line.", "err");
    renderBoard();
    return;
  }

  board = applyMoveToBoard(board, move);
  lineIndex++;
  playTone(540, 0.07);
  renderBoard();

  if (lineIndex >= puzzle.line.length || isCheckmate(board, "b")) {
    onPuzzleSolved();
    return;
  }

  const oppStep = puzzle.line[lineIndex];
  if (oppStep && oppStep.color === "b") {
    document.getElementById("turn-banner").textContent = "Black to move...";
    setTimeout(() => {
      board = applyMoveToBoard(board, oppStep.move);
      lineIndex++;
      document.getElementById("turn-banner").textContent = "White to move";
      renderBoard();
      setFeedback("Opponent replied — find the continuation.");
    }, 320);
  }
}

// Event Listeners
document.getElementById("btn-go").onclick = () => {
  loadLevel(document.getElementById("level-input").value);
};

document.getElementById("btn-retry").onclick = () => {
  loadLevel(currentLevel);
};

document.getElementById("btn-hint").onclick = () => {
  hintActive = true;
  document.getElementById("hint-box").innerHTML = `<strong>Hint:</strong> ${puzzle.hintText}`;
  renderBoard();
};

document.getElementById("btn-next").onclick = () => {
  if (currentLevel < TOTAL_LEVELS) {
    loadLevel(currentLevel + 1);
  } else {
    setFeedback("Congratulations! You reached Level #1000.", "ok");
  }
};

// Settings Modal Controls
const modalEl = document.getElementById("settings-modal");
document.getElementById("btn-open-settings").onclick = () => {
  renderSettingsModal();
  modalEl.classList.remove("hidden");
};
document.getElementById("btn-close-settings").onclick = () => {
  modalEl.classList.add("hidden");
};
modalEl.addEventListener("click", (e) => {
  if (e.target === modalEl) modalEl.classList.add("hidden");
});

document.getElementById("opt-guides").onchange = (e) => {
  state.guides = e.target.checked;
  saveState();
  renderBoard();
};

document.getElementById("opt-sound").onchange = (e) => {
  state.sound = e.target.checked;
  saveState();
};

document.getElementById("opt-autoadvance").onchange = (e) => {
  state.autoAdvance = e.target.checked;
  saveState();
};

document.getElementById("btn-reset-all").onclick = () => {
  state = defaultState();
  saveState();
  applyThemesToBody();
  renderProgressAndMedals();
  renderSettingsModal();
  loadLevel(currentLevel);
  setFeedback("All progress and settings have been reset.");
};

// Initial boot
loadState();
applyThemesToBody();
renderProgressAndMedals();
loadLevel(1);
