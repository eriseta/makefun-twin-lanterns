// Twin Lanterns — a complete spot-the-difference hunt across six scenes.
// Click either picture (or steer the keyboard ring) to mark a difference.
import { SCENES, PANEL_W, PANEL_H, totalDifferences } from "./scenes.js";
import { paintScene, roundRect } from "./draw.js";
import { playFound, playWrong, playHint, playClear, playTick, setMuted, isMuted } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const W = 1280;
const H = 800;
const PANEL_Y = 148;
const PANEL_X = [34, 686];

const state = {
  mode: "title",
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hints: 3,
  hintId: null,
  hintUntil: 0,
  timeLeft: SCENES[0].seconds,
  message: "Find every difference hiding between the twin pictures.",
  messageUntil: 0,
  wrongMarks: [],
  sparkles: [],
  cursor: { panel: 0, x: 280, y: 215, visible: false },
  lastTickSecond: -1,
  startedAt: 0,
  totalFound: 0,
};

const buttons = [
  { id: "hint", x: 34, y: 704, w: 196, h: 54, label: () => `HINT  ·  ${state.hints} left` },
  { id: "pause", x: 246, y: 704, w: 170, h: 54, label: () => (state.mode === "paused" ? "RESUME" : "PAUSE") },
  { id: "restart", x: 432, y: 704, w: 196, h: 54, label: () => "RESTART SCENE" },
  { id: "sound", x: 644, y: 704, w: 170, h: 54, label: () => (isMuted() ? "SOUND OFF" : "SOUND ON") },
  { id: "next", x: 830, y: 704, w: 416, h: 54, label: () => nextButtonLabel() },
];

function scene() { return SCENES[state.sceneIndex]; }
function remaining() { return scene().differences.length - state.found.size; }
function nextButtonLabel() {
  if (state.mode === "title") return "START THE HUNT  →";
  if (state.mode === "clear") return state.sceneIndex >= SCENES.length - 1 ? "SEE FINAL SCORE  →" : "NEXT SCENE  →";
  if (state.mode === "over") return "TRY THIS SCENE AGAIN  →";
  if (state.mode === "victory") return "PLAY AGAIN  →";
  return `SCENE ${state.sceneIndex + 1} OF ${SCENES.length}  ·  ${remaining()} TO FIND`;
}
function say(text) {
  state.message = text;
  state.messageUntil = performance.now() + 4200;
  statusEl.textContent = text;
}
function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function loadScene(index, keepScore = true) {
  state.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  state.found = new Set();
  state.combo = 0;
  state.hintId = null;
  state.wrongMarks = [];
  state.sparkles = [];
  state.timeLeft = scene().seconds;
  state.lastTickSecond = -1;
  if (!keepScore) {
    state.score = 0;
    state.mistakes = 0;
    state.hints = 3;
    state.totalFound = 0;
    state.bestCombo = 0;
  }
  state.mode = "playing";
  say(`${scene().name}: find ${scene().differences.length} differences. ${remaining()} remain.`);
}

function startGame() {
  state.startedAt = performance.now();
  loadScene(0, false);
}

function clearScene() {
  const bonus = Math.ceil(state.timeLeft) * 5;
  state.score += bonus;
  state.mode = "clear";
  if (state.hints < 3) state.hints += 1;
  playClear();
  say(`Scene clear! Time bonus +${bonus}. Every difference found.`);
  burst(PANEL_X[0] + 280, PANEL_Y + 190);
  burst(PANEL_X[1] + 280, PANEL_Y + 190);
}

function burst(x, y) {
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    state.sparkles.push({
      x, y,
      vx: Math.cos(a) * (1.2 + (i % 5) * 0.55),
      vy: Math.sin(a) * (1.2 + (i % 7) * 0.45) - 0.8,
      life: 1,
      color: ["#ffd166", "#7fe7dc", "#ff8fab", "#b8f26d"][i % 4],
    });
  }
}

function markAt(panel, x, y) {
  if (state.mode !== "playing") return;
  const diffs = scene().differences;
  let best = null;
  let bestDist = Infinity;
  for (const diff of diffs) {
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist < bestDist) { bestDist = dist; best = diff; }
  }
  if (best && bestDist <= best.r + 10) {
    if (state.found.has(best.id)) {
      say(`Already found: ${best.label}. ${remaining()} still hide.`);
      return;
    }
    state.found.add(best.id);
    state.totalFound += 1;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = 100 + (state.combo - 1) * 25;
    state.score += points;
    if (state.hintId === best.id) state.hintId = null;
    playFound(state.combo);
    burst(PANEL_X[panel] + best.x, PANEL_Y + best.y);
    if (remaining() === 0) clearScene();
    else say(`Found! ${best.label}. +${points} · ${remaining()} remain.`);
    return;
  }
  state.combo = 0;
  state.mistakes += 1;
  state.score = Math.max(0, state.score - 25);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMarks.push({ panel, x, y, until: performance.now() + 900 });
  playWrong();
  say(`Not a difference — minus 5 seconds. ${remaining()} remain.`);
  if (state.timeLeft <= 0) timeUp();
}

function timeUp() {
  state.mode = "over";
  say(`Time up in ${scene().name}. ${remaining()} differences stayed hidden.`);
}

function useHint() {
  if (state.mode !== "playing") return;
  if (state.hints <= 0) { say("No hints left. Trust your eyes — compare edge to edge."); return; }
  const hidden = scene().differences.filter((diff) => !state.found.has(diff.id));
  if (!hidden.length) return;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  state.hints -= 1;
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 5200;
  state.score = Math.max(0, state.score - 50);
  playHint();
  say(`Hint: watch the pulsing amber ring. ${remaining()} remain.`);
}

function advance() {
  if (state.mode === "title" || state.mode === "victory") startGame();
  else if (state.mode === "over") loadScene(state.sceneIndex, true);
  else if (state.mode === "clear") {
    if (state.sceneIndex >= SCENES.length - 1) {
      state.mode = "victory";
      say(`All six scenes cleared. Final score ${state.score}.`);
    } else loadScene(state.sceneIndex + 1, true);
  }
}

function togglePause() {
  if (state.mode === "playing") { state.mode = "paused"; say("Paused. Press P or Resume when ready."); }
  else if (state.mode === "paused") { state.mode = "playing"; say(`${remaining()} differences remain.`); }
}

// ---------- drawing the frame ----------
function text(str, x, y, size, color, align = "left", weight = "700", font = "Georgia, serif") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function drawBackground(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#141834");
  g.addColorStop(0.55, "#1d2147");
  g.addColorStop(1, "#11142b");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // drifting lantern glows behind the frame
  for (let i = 0; i < 18; i++) {
    const x = (i * 173 + 60) % W;
    const y = 36 + ((i * 97) % 720) + Math.sin(now / 1600 + i) * 5;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 34);
    glow.addColorStop(0, "rgba(255,184,77,0.20)");
    glow.addColorStop(1, "rgba(255,184,77,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,209,102,0.55)";
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHeader() {
  text("🏮 TWIN LANTERNS", 34, 38, 34, "#ffe9a8", "left", "800");
  text("SPOT THE DIFFERENCE", 36, 74, 16, "#aab6e8", "left", "700", "Arial, sans-serif");
  text(scene().name, 640, 34, 31, "#ffffff", "center", "800");
  text(scene().subtitle, 640, 68, 17, "#c9d2ff", "center", "400", "Arial, sans-serif");
  // remaining counter — the number the whole game hangs on
  roundRect(ctx, 872, 16, 178, 76, 18);
  ctx.fillStyle = remaining() <= 2 && state.mode === "playing" ? "#7a2436" : "#26305e";
  ctx.fill();
  ctx.strokeStyle = scene().accent; ctx.lineWidth = 3; ctx.stroke();
  text(`${remaining()} LEFT`, 961, 44, 34, "#ffffff", "center", "900", "Arial, sans-serif");
  text(`${state.found.size} / ${scene().differences.length} found`, 961, 74, 16, "#ffe9a8", "center", "700", "Arial, sans-serif");
  // score + timer
  roundRect(ctx, 1066, 16, 180, 76, 18);
  ctx.fillStyle = "#1b2147"; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 2; ctx.stroke();
  text(`SCORE ${state.score}`, 1156, 38, 21, "#ffffff", "center", "900", "Arial, sans-serif");
  const urgent = state.timeLeft <= 15 && state.mode === "playing";
  text(`⏱ ${formatTime(state.timeLeft)}`, 1156, 68, 24, urgent ? "#ff8fab" : "#7fe7dc", "center", "900", "Arial, sans-serif");
  // timer bar
  roundRect(ctx, 34, 104, 1212, 14, 7);
  ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill();
  const frac = Math.max(0, Math.min(1, state.timeLeft / scene().seconds));
  if (frac > 0) {
    roundRect(ctx, 34, 104, 1212 * frac, 14, 7);
    ctx.fillStyle = urgent ? "#ff5d7a" : scene().accent;
    ctx.fill();
  }
  if (state.combo >= 2 && state.mode === "playing") {
    text(`COMBO ×${state.combo}`, 640, 111, 15, "#141834", "center", "900", "Arial, sans-serif");
  }
}

function drawPanel(side, now) {
  const x = PANEL_X[side];
  // frame + shadow
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  roundRect(ctx, x - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 20);
  ctx.fillStyle = "#f4e3c1";
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 20);
  ctx.strokeStyle = scene().accent; ctx.lineWidth = 3; ctx.stroke();
  ctx.save();
  roundRect(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  paintScene(ctx, scene().id, side);
  ctx.restore();
  // panel label
  roundRect(ctx, x + 14, PANEL_Y + 12, 118, 30, 15);
  ctx.fillStyle = "rgba(16,20,43,0.78)"; ctx.fill();
  text(side === 0 ? "◀ ORIGINAL" : "TWIN ▶", x + 73, PANEL_Y + 28, 15, "#ffe9a8", "center", "900", "Arial, sans-serif");
  drawMarkers(side, now);
}

function drawMarkers(side, now) {
  const x = PANEL_X[side];
  for (const diff of scene().differences) {
    if (!state.found.has(diff.id)) continue;
    const cx = x + diff.x;
    const cy = PANEL_Y + diff.y;
    const r = Math.max(25, diff.r * 0.82);
    ctx.strokeStyle = "#2ee66b";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
    // check badge
    ctx.fillStyle = "#1fa855";
    ctx.beginPath(); ctx.arc(cx + r * 0.72, cy - r * 0.72, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.72 - 6, cy - r * 0.72);
    ctx.lineTo(cx + r * 0.72 - 1.5, cy - r * 0.72 + 5);
    ctx.lineTo(cx + r * 0.72 + 7, cy - r * 0.72 - 6);
    ctx.stroke();
  }
  if (state.hintId && now < state.hintUntil) {
    const diff = scene().differences.find((item) => item.id === state.hintId);
    if (diff && !state.found.has(diff.id)) {
      const pulse = 1 + Math.sin(now / 180) * 0.16;
      ctx.strokeStyle = "#ffb84d";
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.arc(x + diff.x, PANEL_Y + diff.y, Math.max(38, diff.r + 12) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const mark of state.wrongMarks) {
    if (mark.panel !== side || now > mark.until) continue;
    const cx = x + mark.x;
    const cy = PANEL_Y + mark.y;
    ctx.strokeStyle = "#ff4757";
    ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy - 15); ctx.lineTo(cx + 15, cy + 15);
    ctx.moveTo(cx + 15, cy - 15); ctx.lineTo(cx - 15, cy + 15);
    ctx.stroke();
  }
  if (state.cursor.visible && state.cursor.panel === side && state.mode === "playing") {
    const cx = x + state.cursor.x;
    const cy = PANEL_Y + state.cursor.y;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = scene().accent;
    ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawFooter() {
  // message ribbon
  roundRect(ctx, 34, 596, 1212, 52, 16);
  ctx.fillStyle = "rgba(255,246,227,0.96)"; ctx.fill();
  text(state.message, 640, 623, 21, "#26305e", "center", "700");
  // scene progress
  SCENES.forEach((item, i) => {
    const x = 70 + i * 52;
    ctx.fillStyle = i < state.sceneIndex ? "#2ee66b" : i === state.sceneIndex ? scene().accent : "rgba(255,255,255,0.28)";
    ctx.beginPath(); ctx.arc(x, 676, i === state.sceneIndex ? 13 : 10, 0, Math.PI * 2); ctx.fill();
    text(String(i + 1), x, 677, 14, "#141834", "center", "900", "Arial, sans-serif");
  });
  text(`${totalDifferences()} differences · ${SCENES.length} scenes · combo ×${Math.max(1, state.bestCombo)}`,
    420, 677, 17, "#aab6e8", "left", "400", "Arial, sans-serif");
  text("Click either picture · Arrows + Enter · H hint · P pause",
    1246, 677, 16, "#8f9bd8", "right", "400", "Arial, sans-serif");
  for (const button of buttons) {
    const primary = button.id === "next";
    roundRect(ctx, button.x, button.y, button.w, button.h, 16);
    ctx.fillStyle = primary ? scene().accent : "#26305e";
    ctx.fill();
    ctx.strokeStyle = primary ? "#fff6e3" : "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2.5; ctx.stroke();
    text(button.label(), button.x + button.w / 2, button.y + button.h / 2 + 1, primary ? 21 : 18,
      primary ? "#26305e" : "#ffffff", "center", "900", "Arial, sans-serif");
  }
}

function drawOverlay() {
  if (state.mode === "playing") return;
  ctx.fillStyle = "rgba(13,16,38,0.58)";
  ctx.fillRect(0, PANEL_Y - 8, W, PANEL_H + 16);
  const cardW = 640;
  const cardX = (W - cardW) / 2;
  const cardY = PANEL_Y + 58;
  roundRect(ctx, cardX, cardY, cardW, 314, 26);
  ctx.fillStyle = "rgba(255,246,227,0.98)"; ctx.fill();
  ctx.strokeStyle = scene().accent; ctx.lineWidth = 5; ctx.stroke();
  if (state.mode === "title") {
    text("🏮 Twin Lanterns 🏮", 640, cardY + 58, 46, "#26305e", "center", "900");
    text("Two pictures. A handful of sneaky differences.", 640, cardY + 108, 22, "#5b4a6e", "center", "400");
    text("Click a difference in EITHER picture to ring it in green.", 640, cardY + 148, 21, "#26305e", "center", "700");
    text("Wrong clicks cost 5 seconds. Hints pulse amber. Combos pay extra.", 640, cardY + 182, 19, "#5b4a6e", "center", "400");
    text("6 scenes · 47 differences · keyboard ring included", 640, cardY + 226, 20, "#b5533c", "center", "800", "Arial, sans-serif");
    text("Press Enter or START THE HUNT", 640, cardY + 272, 20, "#26305e", "center", "800", "Arial, sans-serif");
  } else if (state.mode === "paused") {
    text("⏸ Paused", 640, cardY + 92, 48, "#26305e", "center", "900");
    text(`${remaining()} differences still hide in ${scene().name}.`, 640, cardY + 156, 23, "#5b4a6e", "center", "400");
    text("Press P to resume", 640, cardY + 216, 21, "#26305e", "center", "800", "Arial, sans-serif");
  } else if (state.mode === "clear") {
    text("✨ Scene Clear! ✨", 640, cardY + 72, 48, "#1fa855", "center", "900");
    text(`${scene().name} — all ${scene().differences.length} differences ringed.`, 640, cardY + 128, 23, "#26305e", "center", "700");
    text(`Score ${state.score} · ${formatTime(state.timeLeft)} to spare · hints ${state.hints}`, 640, cardY + 172, 21, "#5b4a6e", "center", "400", "Arial, sans-serif");
    text(state.sceneIndex >= SCENES.length - 1 ? "One last button…" : "The next twin pictures are trickier.", 640, cardY + 226, 20, "#b5533c", "center", "800");
    text("Press Enter to continue", 640, cardY + 272, 19, "#26305e", "center", "800", "Arial, sans-serif");
  } else if (state.mode === "over") {
    text("⏰ Time Up", 640, cardY + 72, 48, "#d94f70", "center", "900");
    text(`${remaining()} differences stayed hidden in ${scene().name}.`, 640, cardY + 132, 23, "#26305e", "center", "700");
    text("The green rings show what you already found.", 640, cardY + 176, 20, "#5b4a6e", "center", "400");
    text(`Score ${state.score}`, 640, cardY + 226, 22, "#b5533c", "center", "900", "Arial, sans-serif");
    text("Press Enter to retry this scene", 640, cardY + 272, 19, "#26305e", "center", "800", "Arial, sans-serif");
  } else if (state.mode === "victory") {
    text("🏆 Master of Twins 🏆", 640, cardY + 66, 44, "#b8860b", "center", "900");
    text(`All ${totalDifferences()} differences found across six scenes.`, 640, cardY + 122, 23, "#26305e", "center", "700");
    text(`Final score ${state.score} · best combo ×${Math.max(1, state.bestCombo)} · mistakes ${state.mistakes}`, 640, cardY + 168, 21, "#5b4a6e", "center", "400", "Arial, sans-serif");
    text("The lanterns approve of your eyes.", 640, cardY + 220, 21, "#b5533c", "center", "800");
    text("Press Enter to play again", 640, cardY + 270, 19, "#26305e", "center", "800", "Arial, sans-serif");
  }
}

function drawSparkles() {
  for (const p of state.sparkles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4.2 * p.life + 1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (state.mode === "playing") {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole >= 1 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; timeUp(); }
  }
  state.wrongMarks = state.wrongMarks.filter((mark) => now < mark.until);
  for (const p of state.sparkles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.life -= dt * 0.9;
  }
  state.sparkles = state.sparkles.filter((p) => p.life > 0);
  drawBackground(now);
  drawHeader();
  drawPanel(0, now);
  drawPanel(1, now);
  drawFooter();
  drawOverlay();
  drawSparkles();
  requestAnimationFrame(frame);
}

// ---------- input ----------
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener("pointerdown", (event) => {
  const { x, y } = canvasPoint(event);
  for (const button of buttons) {
    if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
      if (button.id === "hint") useHint();
      else if (button.id === "pause") togglePause();
      else if (button.id === "restart") { if (state.mode !== "title") loadScene(state.sceneIndex, true); }
      else if (button.id === "sound") { setMuted(!isMuted()); say(isMuted() ? "Sound off." : "Sound on."); }
      else if (button.id === "next") advance();
      return;
    }
  }
  if (state.mode === "title" || state.mode === "clear" || state.mode === "over" || state.mode === "victory") {
    if (y > PANEL_Y && y < PANEL_Y + PANEL_H) advance();
    return;
  }
  if (state.mode !== "playing") return;
  for (let side = 0; side < 2; side++) {
    const lx = x - PANEL_X[side];
    const ly = y - PANEL_Y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      state.cursor = { panel: side, x: lx, y: ly, visible: false };
      markAt(side, lx, ly);
      return;
    }
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
  if (key === "enter" || key === " ") {
    if (state.mode === "playing" && state.cursor.visible) {
      markAt(state.cursor.panel, state.cursor.x, state.cursor.y);
    } else if (state.mode !== "playing" && state.mode !== "paused") advance();
    else if (state.mode === "paused") togglePause();
    return;
  }
  if (key === "h") useHint();
  else if (key === "p" || key === "escape") togglePause();
  else if (key === "m") { setMuted(!isMuted()); say(isMuted() ? "Sound off." : "Sound on."); }
  else if (key === "r" && state.mode !== "title") loadScene(state.sceneIndex, true);
  else if (key === "tab") {
    event.preventDefault();
    state.cursor.panel = state.cursor.panel === 0 ? 1 : 0;
    state.cursor.visible = true;
  } else {
    const step = event.shiftKey ? 42 : 16;
    const moves = {
      arrowleft: [-step, 0], a: [-step, 0],
      arrowright: [step, 0], d: [step, 0],
      arrowup: [0, -step], w: [0, -step],
      arrowdown: [0, step], s: [0, step],
    };
    const move = moves[key];
    if (move) {
      state.cursor.visible = true;
      state.cursor.x = Math.max(8, Math.min(PANEL_W - 8, state.cursor.x + move[0]));
      state.cursor.y = Math.max(8, Math.min(PANEL_H - 8, state.cursor.y + move[1]));
    }
  }
});

// Deterministic screenshot poses: ?shot=1..4 shows real mid-hunt states.
function applyShotPose() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  if (!shot) return;
  const poses = {
    1: { scene: 0, found: [0, 1, 3], score: 1240, time: 68, combo: 3, hints: 3, msg: "Found! The awning lost a stripe. +150 · 4 remain." },
    2: { scene: 1, found: [1, 3, 4, 5], score: 2680, time: 54, combo: 4, hints: 2, msg: "Found! The big sail changed colour. +175 · 3 remain." },
    3: { scene: 3, found: [0, 2, 3, 4, 6], score: 4310, time: 41, combo: 2, hints: 2, hint: 7, msg: "Hint: watch the pulsing amber ring. 3 remain." },
    4: { scene: 5, found: [1, 3, 4, 5, 6, 7], score: 6890, time: 29, combo: 5, hints: 1, msg: "Found! The snowman's scarf changed. +200 · 3 remain." },
    5: { scene: 2, found: [0, 1, 3, 4], score: 3420, time: 58, combo: 3, hints: 2, msg: "Found! The orange koi turned white. +150 · 4 remain." },
    6: { scene: 4, found: [0, 2, 3, 5], score: 5180, time: 47, combo: 4, hints: 2, msg: "Found! A cupcake lost its cherry. +175 · 4 remain." },
  };
  const pose = poses[shot];
  if (!pose) return;
  state.sceneIndex = pose.scene;
  state.mode = "playing";
  state.found = new Set(pose.found.map((i) => scene().differences[i].id));
  state.totalFound = pose.found.length;
  state.score = pose.score;
  state.timeLeft = pose.time;
  state.combo = pose.combo;
  state.bestCombo = pose.combo;
  state.hints = pose.hints;
  state.message = pose.msg;
  if (pose.hint !== undefined) {
    state.hintId = scene().differences[pose.hint].id;
    state.hintUntil = performance.now() + 60000;
  }
  state.cursor = { panel: 1, x: 356, y: 250, visible: shot === "2" };
}

applyShotPose();
requestAnimationFrame(frame);
