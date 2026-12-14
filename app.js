/* ==========================================================
   chessForge – styles
   Calm dark UI + a soft sage board that is easy on the eyes
   ========================================================== */

:root {
  --bg: #11161a;
  --bg-2: #182027;
  --panel: #1d262d;
  --panel-2: #25313a;
  --line: #2d3943;
  --text: #e9eef1;
  --muted: #9aa9b3;

  --accent: #e8b24f;
  --accent-2: #f29a56;
  --good: #62c27e;
  --bad: #e46c6c;

  /* board – muted sage tones, no harsh whites */
  --sq-light: #c9d3bf;
  --sq-dark: #7b9784;
  --coord-on-light: #6b8574;
  --coord-on-dark: #d3ddc9;

  --board: max(260px, min(calc(100vw - 24px), 520px, calc(100vh - 290px)));
  --ease: cubic-bezier(.22, .8, .25, 1);
  --spring: cubic-bezier(.34, 1.56, .64, 1);
}
@supports (height: 100svh) {
  :root { --board: max(260px, min(calc(100vw - 24px), 520px, calc(100svh - 290px))); }
}

* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
html, body { height: 100%; margin: 0; }
body {
  background: var(--bg);
  color: var(--text);
  font-family: ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif;
  overflow: hidden;
  overscroll-behavior: none;
  -webkit-font-smoothing: antialiased;
}
button { font: inherit; color: inherit; }

#bg {
  position: fixed; inset: 0; z-index: 0; overflow: hidden;
  background:
    radial-gradient(900px 500px at 50% -10%, rgba(232, 178, 79, .10), transparent 60%),
    radial-gradient(700px 500px at 100% 100%, rgba(98, 150, 130, .10), transparent 60%),
    linear-gradient(180deg, #131a1f 0%, #0f1418 100%);
}
#bg .float {
  position: absolute; font-size: 54px; color: #fff; opacity: .045;
  animation: drift linear infinite; user-select: none;
  font-family: "Segoe UI Symbol", "Noto Sans Symbols 2", "Apple Symbols", "DejaVu Sans", sans-serif;
}
@keyframes drift {
  0%   { transform: translateY(0) rotate(0deg); }
  50%  { transform: translateY(-28px) rotate(8deg); }
  100% { transform: translateY(0) rotate(0deg); }
}

/* ---------- screens ---------- */
#app { position: fixed; inset: 0; z-index: 1; }
.screen {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  padding: max(10px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom));
  opacity: 0; transform: translateY(16px) scale(.985);
  pointer-events: none; visibility: hidden;
  transition: opacity .38s var(--ease), transform .38s var(--ease), visibility 0s .38s;
  overflow-y: auto; overflow-x: hidden;
}
.screen.active {
  opacity: 1; transform: none; pointer-events: auto; visibility: visible;
  transition: opacity .38s var(--ease), transform .38s var(--ease), visibility 0s;
}

/* ---------- buttons ---------- */
.btn {
  position: relative; overflow: hidden;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  border: 1px solid var(--line); background: var(--panel-2); color: var(--text);
  padding: 12px 16px; border-radius: 14px; font-weight: 650; font-size: 15px; letter-spacing: .2px;
  cursor: pointer; user-select: none; touch-action: manipulation;
  transition: transform .18s var(--spring), box-shadow .22s ease, background .22s ease, border-color .22s ease, opacity .22s ease;
}
.btn:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(0, 0, 0, .28); border-color: #3a4854; }
.btn:active { transform: scale(.94); box-shadow: none; }
.btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.btn[disabled] { opacity: .45; pointer-events: none; }
.btn svg { flex: none; transition: transform .25s var(--spring); }
.btn:hover svg { transform: scale(1.12); }

.btn.primary {
  background: linear-gradient(180deg, #f0be62, #e0a13c); color: #2a1d06; border-color: transparent;
  box-shadow: 0 6px 18px rgba(232, 178, 79, .25);
}
.btn.primary:hover { box-shadow: 0 10px 26px rgba(232, 178, 79, .38); }
.btn.amber { background: rgba(232, 178, 79, .14); border-color: rgba(232, 178, 79, .45); color: #f3c978; }
.btn.amber:hover { background: rgba(232, 178, 79, .22); }
.btn.danger { background: rgba(228, 108, 108, .13); border-color: rgba(228, 108, 108, .42); color: #f09a9a; }
.btn.danger:hover { background: rgba(228, 108, 108, .22); }
.btn.ghost { background: transparent; }
.btn.icon { width: 44px; height: 44px; padding: 0; border-radius: 13px; }
.btn.icon.small { width: 38px; height: 38px; }
.btn.big { padding: 16px 44px; font-size: 20px; border-radius: 18px; gap: 10px; }

.btn.pulse::after {
  content: ""; position: absolute; inset: -2px; border-radius: inherit;
  border: 2px solid rgba(240, 190, 98, .65); opacity: 0;
  animation: ring 2.2s ease-out infinite; pointer-events: none;
}
@keyframes ring {
  0% { transform: scale(.96); opacity: .75; }
  100% { transform: scale(1.22); opacity: 0; }
}
.ripple {
  position: absolute; border-radius: 50%; pointer-events: none;
  background: rgba(255, 255, 255, .38); transform: scale(0);
  animation: ripple .6s ease-out forwards;
}
@keyframes ripple { to { transform: scale(1); opacity: 0; } }

/* ---------- HOME ---------- */
#home { align-items: center; justify-content: center; }
.home-inner {
  position: relative; display: flex; flex-direction: column; align-items: center; text-align: center;
  padding: 24px 10px; margin: auto 0;
}
.forge-glow {
  position: absolute; top: 4px; left: 50%; width: 280px; height: 280px; margin-left: -140px;
  background: radial-gradient(circle, rgba(232, 178, 79, .30), rgba(232, 178, 79, 0) 68%);
  filter: blur(6px); animation: breathe 3.6s ease-in-out infinite; pointer-events: none;
}
@keyframes breathe {
  0%, 100% { transform: scale(.9); opacity: .65; }
  50% { transform: scale(1.12); opacity: 1; }
}
.logo-mark {
  position: relative; width: 104px; height: 104px; border-radius: 30px;
  display: grid; place-items: center; font-size: 68px; line-height: 1;
  color: #2a1d06; background: linear-gradient(160deg, #f6cd7b, #e0a13c);
  box-shadow: 0 14px 40px rgba(232, 178, 79, .28), inset 0 -6px 14px rgba(160, 100, 10, .25);
  font-family: "Segoe UI Symbol", "Noto Sans Symbols 2", "Apple Symbols", "DejaVu Sans", sans-serif;
  animation: bob 3.4s ease-in-out infinite;
}
@keyframes bob {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-9px) rotate(2deg); }
}
.logo {
  position: relative; margin: 26px 0 4px; font-size: clamp(40px, 12vw, 58px); font-weight: 500;
  letter-spacing: -1px; animation: rise .8s var(--ease) both .1s;
}
.logo b { font-weight: 800; color: var(--accent); }
.tagline { position: relative; margin: 0 0 38px; color: var(--muted); font-size: 17px; animation: rise .8s var(--ease) both .22s; }
#playBtn { animation: rise .8s var(--ease) both .34s; }
.home-meta { position: relative; margin: 26px 0 0; color: var(--muted); font-size: 14px; animation: rise .8s var(--ease) both .5s; }
.home-meta span { color: var(--text); font-weight: 700; }
@keyframes rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }

/* ---------- top bar ---------- */
.topbar {
  display: flex; align-items: center; gap: 10px; width: 100%; max-width: 560px; margin: 0 auto 8px;
}
.topbar-title { flex: 1; min-width: 0; text-align: center; line-height: 1.15; }
.topbar-title h2 { margin: 0; font-size: 18px; font-weight: 750; }
.topbar-title span { color: var(--muted); font-size: 13px; }
.topbar-spacer { width: 44px; }

/* ---------- LEVELS ---------- */
.level-list { display: flex; flex-direction: column; gap: 14px; width: 100%; max-width: 560px; margin: 14px auto auto; padding-bottom: 20px; }
.level-card {
  --c1: #62c27e; --c2: #3e9a73;
  position: relative; overflow: hidden; text-align: left; cursor: pointer;
  display: grid; grid-template-columns: 64px 1fr auto; gap: 14px; align-items: center;
  padding: 16px; border-radius: 20px; border: 1px solid var(--line);
  background: linear-gradient(180deg, var(--panel), #19222a);
  transition: transform .22s var(--spring), box-shadow .25s ease, border-color .25s ease;
  opacity: 0; transform: translateY(24px);
}
.screen.active .level-card { animation: cardIn .55s var(--ease) forwards; }
.screen.active .level-card:nth-child(1) { animation-delay: .08s; }
.screen.active .level-card:nth-child(2) { animation-delay: .18s; }
.screen.active .level-card:nth-child(3) { animation-delay: .28s; }
@keyframes cardIn { to { opacity: 1; transform: none; } }
.level-card:hover { transform: translateY(-3px); border-color: var(--c1); box-shadow: 0 14px 30px rgba(0, 0, 0, .35), 0 0 0 1px var(--c1) inset; }
.level-card:active { transform: scale(.97); }
.level-card[data-level="medium"] { --c1: #e8b24f; --c2: #d98a34; }
.level-card[data-level="hard"] { --c1: #e8786f; --c2: #c9505a; }
.level-icon {
  width: 64px; height: 64px; border-radius: 18px; display: grid; place-items: center; font-size: 40px; color: #10171b;
  background: linear-gradient(150deg, var(--c1), var(--c2));
  font-family: "Segoe UI Symbol", "Noto Sans Symbols 2", "Apple Symbols", "DejaVu Sans", sans-serif;
  transition: transform .35s var(--spring);
}
.level-card:hover .level-icon { transform: rotate(-8deg) scale(1.08); }
.level-info h3 { margin: 0; font-size: 20px; font-weight: 780; }
.level-info .sub { display: inline-block; margin-top: 2px; font-size: 13px; font-weight: 700; color: var(--c1); }
.level-info p { margin: 6px 0 10px; color: var(--muted); font-size: 13.5px; line-height: 1.35; }
.bar { height: 7px; border-radius: 99px; background: #0f1418; overflow: hidden; }
.bar i { display: block; height: 100%; width: 0; border-radius: inherit; background: linear-gradient(90deg, var(--c1), var(--c2)); transition: width .9s var(--ease) .3s; }
.bar-label { margin-top: 6px; font-size: 12px; color: var(--muted); display: flex; justify-content: space-between; }
.level-go { color: var(--c1); transition: transform .25s var(--spring); }
.level-card:hover .level-go { transform: translateX(4px); }

/* ---------- GAME ---------- */
.game-body { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; max-width: 560px; margin: 0 auto; }

.coach {
  width: var(--board); display: flex; gap: 12px; align-items: flex-start;
  background: var(--panel); border: 1px solid var(--line); border-radius: 18px; padding: 10px 14px 10px 10px;
}
.coach-avatar {
  flex: none; width: 46px; height: 46px; border-radius: 15px; display: grid; place-items: center; font-size: 30px; line-height: 1;
  color: #2a1d06; background: linear-gradient(150deg, #f6cd7b, #e0a13c);
  font-family: "Segoe UI Symbol", "Noto Sans Symbols 2", "Apple Symbols", "DejaVu Sans", sans-serif;
}
.coach-avatar[data-mood="idle"] { animation: bob 3.6s ease-in-out infinite; }
.coach-avatar[data-mood="happy"] { animation: hop .7s var(--spring) 2; background: linear-gradient(150deg, #8fe0a6, #4fb374); }
.coach-avatar[data-mood="sad"] { animation: shake .45s ease; background: linear-gradient(150deg, #f4a3a3, #d96a6a); }
.coach-avatar[data-mood="think"] { animation: tilt 1.6s ease-in-out infinite; }
@keyframes hop { 0%, 100% { transform: translateY(0); } 40% { transform: translateY(-9px) scale(1.06); } }
@keyframes shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-5px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(3px); } }
@keyframes tilt { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
.coach-main { min-width: 0; flex: 1; }
.coach-name { font-size: 11.5px; font-weight: 800; letter-spacing: 1.1px; text-transform: uppercase; color: var(--accent); }
.coach-text { margin: 3px 0 0; font-size: 14.5px; line-height: 1.38; height: calc(1.38em * 3); overflow-y: auto; scrollbar-width: none; }
.coach-text::-webkit-scrollbar { display: none; }

.status { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 650; color: var(--muted); }
.status .dot { width: 14px; height: 14px; border-radius: 50%; background: #f1eee4; border: 2px solid #2b2f33; transition: background .3s; }
.status .dot.black { background: #25282d; border-color: #8c969d; }
.status-n { color: var(--accent); }
.status-sep { opacity: .5; }

/* board */
.board-wrap { position: relative; width: var(--board); height: var(--board); flex: none; }
.board-wrap.enter { animation: boardIn .55s var(--ease); }
@keyframes boardIn { from { opacity: 0; transform: scale(.94) translateY(10px); } to { opacity: 1; transform: none; } }
.board {
  position: absolute; inset: 0; z-index: 1; display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr);
  border-radius: 12px; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none;
  box-shadow: 0 12px 34px rgba(0, 0, 0, .5), 0 0 0 4px #222c33;
  cursor: pointer;
}
.sq { position: relative; }
.sq.l { background: var(--sq-light); }
.sq.d { background: var(--sq-dark); }
.sq i {
  position: absolute; font-style: normal; font-size: calc(var(--board) * .026 + 5px); font-weight: 800; line-height: 1; pointer-events: none; z-index: 2;
}
.sq i.rk { top: 4%; left: 6%; }
.sq i.fl { bottom: 4%; right: 6%; }
.sq.l i { color: var(--coord-on-light); }
.sq.d i { color: var(--coord-on-dark); }
.sq::before { content: ""; position: absolute; inset: 0; pointer-events: none; transition: background .2s ease, box-shadow .2s ease; }
.sq.last::before { background: rgba(232, 178, 79, .36); }
.sq.sel::before { background: rgba(232, 178, 79, .58); }
.sq.over::before { box-shadow: inset 0 0 0 4px rgba(255, 255, 255, .75); }
.sq.hintfrom::before { box-shadow: inset 0 0 0 4px #f4c868; background: rgba(244, 200, 104, .30); animation: hintPulse 1.1s ease-in-out infinite; }
.sq.hintto::before { box-shadow: inset 0 0 0 4px #7fd69a; background: rgba(127, 214, 154, .30); animation: hintPulse 1.1s ease-in-out infinite .15s; }
@keyframes hintPulse { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
.sq.check::before { background: radial-gradient(circle, rgba(228, 90, 90, .95) 0%, rgba(228, 90, 90, .55) 42%, rgba(228, 90, 90, 0) 74%); }
.sq.mate::before { animation: matePulse 1s ease-in-out infinite; }
@keyframes matePulse { 0%, 100% { opacity: .65; } 50% { opacity: 1; } }
.sq::after { content: ""; position: absolute; pointer-events: none; opacity: 0; transform: scale(.4); transition: opacity .18s ease, transform .22s var(--spring); }
.sq.legal::after { opacity: 1; transform: none; left: 35%; top: 35%; width: 30%; height: 30%; border-radius: 50%; background: rgba(28, 44, 36, .30); }
.sq.legal.cap::after { left: 5%; top: 5%; width: 90%; height: 90%; border-radius: 50%; background: transparent; border: 5px solid rgba(28, 44, 36, .30); }

/* pieces */
.pieces { position: absolute; inset: 0; z-index: 4; pointer-events: none; }
.piece {
  position: absolute; left: 0; top: 0; width: 12.5%; height: 12.5%;
  display: flex; align-items: center; justify-content: center;
  transform: translate(calc(var(--x) * 100%), calc(var(--y) * 100%));
  transition: transform .34s var(--ease);
  will-change: transform; z-index: 1;
}
.piece.moving { z-index: 6; }
.piece.drag { transition: none; z-index: 30; }
.piece .g {
  display: block; line-height: 1; font-size: calc(var(--board) * .105);
  font-family: "Segoe UI Symbol", "Noto Sans Symbols 2", "Apple Symbols", "DejaVu Sans", "Arial Unicode MS", sans-serif;
  transition: transform .2s var(--spring), filter .2s ease;
  transform-origin: 50% 55%;
}
.piece.w .g {
  color: #f8f5ec;
  text-shadow: 1px 0 #2a2f33, -1px 0 #2a2f33, 0 1px #2a2f33, 0 -1px #2a2f33, 1px 1px #2a2f33, -1px -1px #2a2f33, 1px -1px #2a2f33, -1px 1px #2a2f33, 0 3px 4px rgba(0, 0, 0, .28);
}
.piece.b .g {
  color: #22262b;
  text-shadow: 0 0 1px rgba(255, 255, 255, .35), 0 3px 4px rgba(0, 0, 0, .3);
}
.piece.drag .g { transform: scale(1.22); filter: drop-shadow(0 10px 8px rgba(0, 0, 0, .38)); }
.piece.in .g { animation: pieceIn .45s var(--spring) both; animation-delay: var(--d, 0s); }
.piece.pop .g { animation: piecePop .5s var(--spring); }
.piece.out { pointer-events: none; }
.piece.out .g { animation: pieceOut .26s ease-in forwards; }
@keyframes pieceIn { from { opacity: 0; transform: scale(.2) translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes piecePop { 0% { transform: scale(.4); } 60% { transform: scale(1.3); } 100% { transform: scale(1); } }
@keyframes pieceOut { to { opacity: 0; transform: scale(.2) rotate(25deg); } }

/* badges (✓ / ✗ on the destination square) */
.badge { position: absolute; left: 0; top: 0; width: 12.5%; height: 12.5%; z-index: 40; pointer-events: none; transform: translate(calc(var(--x) * 100%), calc(var(--y) * 100%)); }
.badge span {
  position: absolute; right: -6%; top: -6%; width: 44%; height: 44%; border-radius: 50%; display: grid; place-items: center;
  background: var(--good); box-shadow: 0 3px 10px rgba(0, 0, 0, .35); animation: badgeIn .5s var(--spring) both;
}
.badge.bad span { background: var(--bad); }
.badge svg { width: 66%; height: 66%; }
.badge.fade { transition: opacity .35s ease; opacity: 0; }
@keyframes badgeIn { from { transform: scale(0) rotate(-40deg); } to { transform: none; } }

/* feedback light */
.glow { position: absolute; inset: -10px; border-radius: 24px; opacity: 0; pointer-events: none; z-index: 0; }
.glow.green { box-shadow: 0 0 0 2px rgba(98, 194, 126, .55), 0 0 36px 10px rgba(98, 194, 126, .42); }
.glow.red { box-shadow: 0 0 0 2px rgba(228, 108, 108, .55), 0 0 36px 10px rgba(228, 108, 108, .42); }
.tint { position: absolute; inset: 0; z-index: 3; border-radius: 12px; opacity: 0; pointer-events: none; }
.tint.green { background: radial-gradient(circle at 50% 50%, rgba(98, 194, 126, .28), rgba(98, 194, 126, .10) 70%); }
.tint.red { background: radial-gradient(circle at 50% 50%, rgba(228, 108, 108, .28), rgba(228, 108, 108, .10) 70%); }

/* big result icon */
.result {
  position: absolute; left: 50%; top: 50%; width: 30%; aspect-ratio: 1; margin: -15% 0 0 -15%; z-index: 50;
  border-radius: 50%; display: grid; place-items: center; opacity: 0; pointer-events: none;
  box-shadow: 0 12px 40px rgba(0, 0, 0, .45);
}
.result.good { background: rgba(98, 194, 126, .94); }
.result.bad { background: rgba(228, 108, 108, .94); }
.result svg { width: 58%; height: 58%; }
.result svg path { stroke-dasharray: 40; stroke-dashoffset: 40; }
.result.run svg path { animation: draw .5s .12s ease-out forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }

/* actions */
.actions { width: var(--board); display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.actions .btn { padding: 12px 8px; }
.btn-solve { display: none; }
.btn-solve.show { display: inline-flex; animation: popIn .5s var(--spring); }
.btn-next { display: none; grid-column: span 2; }
.actions.done .btn-hint, .actions.done .btn-solve { display: none; }
.actions.done .btn-next { display: inline-flex; animation: popIn .5s var(--spring), nudge 2.4s ease-in-out 1s infinite; }
.actions.done #retryBtn { grid-column: span 1; }
.actions.has-solve { grid-template-columns: repeat(3, 1fr); }
@keyframes popIn { from { opacity: 0; transform: scale(.6); } to { opacity: 1; transform: none; } }
@keyframes nudge { 0%, 100% { box-shadow: 0 6px 18px rgba(232, 178, 79, .25); } 50% { box-shadow: 0 6px 30px rgba(232, 178, 79, .6); } }
/* when the Solve button is hidden, Hint stretches */
.actions:not(.has-solve):not(.done) { grid-template-columns: 1fr 2fr; }

/* ---------- modals ---------- */
.modal {
  position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 18px;
  background: rgba(7, 10, 12, .62); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);
  opacity: 0; visibility: hidden; transition: opacity .25s ease, visibility 0s .25s;
}
.modal.open { opacity: 1; visibility: visible; transition: opacity .25s ease; }
.modal-card {
  width: min(100%, 420px); background: var(--panel); border: 1px solid var(--line); border-radius: 22px; padding: 18px;
  transform: translateY(24px) scale(.94); transition: transform .35s var(--spring);
  box-shadow: 0 24px 60px rgba(0, 0, 0, .55);
}
.modal.open .modal-card { transform: none; }
.modal-card h3 { margin: 0 0 12px; font-size: 18px; }
.promo-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.promo-btn {
  position: relative; overflow: hidden; aspect-ratio: 1; border-radius: 16px; border: 1px solid var(--line); background: var(--sq-light); cursor: pointer;
  font-size: 46px; line-height: 1; display: grid; place-items: center; transition: transform .2s var(--spring), box-shadow .2s ease;
  font-family: "Segoe UI Symbol", "Noto Sans Symbols 2", "Apple Symbols", "DejaVu Sans", sans-serif;
}
.promo-btn:hover { transform: translateY(-4px) scale(1.05); box-shadow: 0 10px 20px rgba(0, 0, 0, .35); }
.promo-btn:active { transform: scale(.92); }
.promo-btn.w { color: #f8f5ec; text-shadow: 1px 0 #2a2f33, -1px 0 #2a2f33, 0 1px #2a2f33, 0 -1px #2a2f33; }
.promo-btn.b { color: #22262b; }

.picker-card { max-height: min(80vh, 560px); display: flex; flex-direction: column; }
.picker-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.picker-head h3 { margin: 0; }
.picker-grid { overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(50px, 1fr)); gap: 8px; padding: 2px 2px 6px; }
.pk {
  position: relative; overflow: hidden; height: 46px; border-radius: 13px; border: 1px solid var(--line); background: var(--panel-2);
  font-weight: 700; font-size: 14px; cursor: pointer; transition: transform .18s var(--spring), background .2s ease, border-color .2s ease;
}
.pk:hover { transform: translateY(-2px); border-color: #435463; }
.pk:active { transform: scale(.9); }
.pk.solved { background: rgba(98, 194, 126, .14); border-color: rgba(98, 194, 126, .5); color: #9be0b2; }
.pk.solved::after { content: "✓"; position: absolute; top: 1px; right: 5px; font-size: 10px; }
.pk.current { background: rgba(232, 178, 79, .18); border-color: var(--accent); color: #f3c978; }

/* ---------- small screens ---------- */
@media (max-width: 380px) {
  .btn { font-size: 14px; }
  .coach-text { font-size: 13.5px; height: calc(1.38em * 4); }
  :root { --board: max(250px, min(calc(100vw - 24px), 520px, calc(100vh - 314px))); }
}
@media (max-height: 640px) {
  .coach-text { height: calc(1.38em * 3); }
  .coach { padding: 8px 12px 8px 8px; }
  .coach-avatar { width: 38px; height: 38px; font-size: 24px; }
  :root { --board: max(240px, min(calc(100vw - 24px), 520px, calc(100vh - 282px))); }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}

/* ---------- accounts ---------- */
.account-btn {
  position: absolute; top: max(12px, env(safe-area-inset-top)); right: 12px; z-index: 3;
  padding: 7px 14px 7px 8px; font-size: 14px; border-radius: 999px; gap: 8px;
}
.account-btn .av {
  width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center;
  background: rgba(232, 178, 79, .16); color: var(--accent); font-weight: 800; font-size: 13px;
}
.account-btn.in .av { background: var(--accent); color: #1b1608; }
#accountLabel { max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.home-hint { position: relative; margin: 8px 0 0; color: var(--muted); font-size: 13px; animation: rise .8s var(--ease) both .6s; }
.home-hint.hide { display: none; }

.auth-card { max-height: calc(100vh - 36px); max-height: calc(100dvh - 36px); overflow-y: auto; }
.tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; background: rgba(0, 0, 0, .22); border-radius: 14px; margin-bottom: 14px; }
.tab {
  border: 0; background: transparent; color: var(--muted); font: inherit; font-weight: 700; font-size: 14px;
  padding: 10px 6px; border-radius: 10px; cursor: pointer; transition: background .25s ease, color .25s ease, transform .15s ease;
}
.tab:active { transform: scale(.96); }
.tab.active { background: var(--accent); color: #1b1608; }
.field { display: block; margin-bottom: 12px; }
.field[hidden] { display: none; }
.field > span { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; font-weight: 600; }
.field > span i { font-weight: 400; opacity: .7; }
.field input {
  width: 100%; box-sizing: border-box; font: inherit; font-size: 16px; color: var(--text);
  background: #151c21; border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; outline: none;
  transition: border-color .2s ease, box-shadow .2s ease;
}
.field input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(232, 178, 79, .18); }
.pw { position: relative; }
.pw input { padding-right: 64px; }
.pw-toggle {
  position: absolute; right: 6px; top: 50%; transform: translateY(-50%); border: 0; background: transparent;
  color: var(--accent); font: inherit; font-size: 13px; font-weight: 700; padding: 8px; cursor: pointer;
}
.msg { min-height: 18px; margin: 0 0 10px; font-size: 13px; line-height: 1.35; color: var(--bad); }
.msg.ok { color: var(--good); }
.btn.wide { width: 100%; }
.link { display: block; margin: 12px auto 0; border: 0; background: transparent; color: var(--muted); font: inherit; font-size: 13px; cursor: pointer; padding: 6px; text-decoration: underline; text-underline-offset: 3px; }
.link:hover { color: var(--text); }
.or { display: flex; align-items: center; gap: 10px; color: var(--muted); font-size: 12px; margin: 14px 0; }
.or::before, .or::after { content: ""; flex: 1; height: 1px; background: var(--line); }
.btn.google { background: #f4f6f7; color: #23282c; border-color: #f4f6f7; font-weight: 700; }
.btn.google:hover { background: #fff; border-color: #fff; }
.btn.primary .spin, .btn .spin { display: none; }
.btn.busy .lbl { display: none; }
.btn.busy .spin {
  display: inline-block; width: 18px; height: 18px; border-radius: 50%;
  border: 3px solid rgba(27, 22, 8, .28); border-top-color: #1b1608; animation: spin .7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.acc-head { display: flex; align-items: center; gap: 14px; margin: 4px 0 14px; }
.acc-av { width: 52px; height: 52px; border-radius: 50%; background: var(--accent); color: #1b1608; display: grid; place-items: center; font-size: 22px; font-weight: 800; flex: none; }
.acc-who { min-width: 0; display: flex; flex-direction: column; }
.acc-who b { font-size: 17px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.acc-who span { font-size: 13px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sync { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); margin: 0 0 14px; }
.sync-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--good); box-shadow: 0 0 8px var(--good); }
.sync.busy .sync-dot { background: var(--accent); box-shadow: 0 0 8px var(--accent); animation: blink 1s ease infinite; }
.sync.off .sync-dot { background: var(--bad); box-shadow: 0 0 8px var(--bad); }
@keyframes blink { 50% { opacity: .35; } }
.fine { margin: 12px 0 0; font-size: 12px; color: var(--muted); text-align: center; line-height: 1.4; }
.toast {
  position: fixed; left: 50%; bottom: max(24px, env(safe-area-inset-bottom)); z-index: 200; max-width: min(92vw, 380px);
  transform: translate(-50%, 20px); opacity: 0; pointer-events: none; background: #26323a; color: var(--text);
  border: 1px solid var(--line); border-radius: 14px; padding: 11px 16px; font-size: 14px; text-align: center;
  box-shadow: 0 12px 30px rgba(0, 0, 0, .5); transition: opacity .3s ease, transform .35s var(--spring);
}
.toast.show { opacity: 1; transform: translate(-50%, 0); }
