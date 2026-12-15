// Procedural painting for both panels. Every scene is drawn from the same
// code twice; side 1 flips exactly the differences listed in scenes.js.

export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function circ(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill;
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function poly(c, pts, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, width = 3) {
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = "round";
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function sky(c, top, bottom) {
  const g = c.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  c.fillStyle = g; c.fillRect(0, 0, 560, 430);
}
function stars(c, seed, count = 70, alpha = 0.9) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * 560, y = rnd() * 240, r = 0.8 + rnd() * 1.9;
    c.globalAlpha = alpha * (0.35 + rnd() * 0.65);
    circ(c, x, y, r, "#fff7d6");
  }
  c.globalAlpha = 1;
}
function starShape(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
}
function lantern(c, x, y, r, body, glow = true) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 2, x, y, r * 2.6);
    g.addColorStop(0, "rgba(255,190,90,0.45)");
    g.addColorStop(1, "rgba(255,190,90,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.6, 0, Math.PI * 2); c.fill();
  }
  line(c, x, y - r - 34, x, y - r, "#2b2140", 2);
  ell(c, x, y, r * 0.82, r, body);
  c.strokeStyle = "rgba(90,40,20,0.35)"; c.lineWidth = 1.6;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(r * 0.82 * Math.cos(k * 2)) + 2, r, 0, 0, Math.PI * 2); c.stroke();
  }
  rect(c, x - 9, y - r - 5, 18, 7, "#7a3b2e");
  rect(c, x - 9, y + r - 2, 18, 7, "#7a3b2e");
  line(c, x, y + r + 5, x, y + r + 22, "#e9b44c", 3);
  circ(c, x, y + r + 25, 4, "#e9b44c");
}
function pine(c, x, y, s, color = "#1f5c46", trunk = "#5a3a28") {
  rect(c, x - 5 * s, y - 18 * s, 10 * s, 24 * s, trunk);
  poly(c, [[x, y - 118 * s], [x - 42 * s, y - 42 * s], [x + 42 * s, y - 42 * s]], color);
  poly(c, [[x, y - 92 * s], [x - 50 * s, y - 8 * s], [x + 50 * s, y - 8 * s]], color);
}
function house(c, x, y, w, h, wall, roof) {
  rect(c, x, y, w, h, wall);
  poly(c, [[x - 12, y], [x + w / 2, y - 48], [x + w + 12, y]], roof);
}
function windowLit(c, x, y, w, h, lit = true) {
  rect(c, x, y, w, h, lit ? "#ffd98a" : "#33415e");
  c.strokeStyle = "#26304d"; c.lineWidth = 3; c.strokeRect(x, y, w, h);
  line(c, x + w / 2, y, x + w / 2, y + h, "#26304d", 2);
  line(c, x, y + h / 2, x + w, y + h / 2, "#26304d", 2);
}
function cat(c, x, y, tailUp = true, eyesOpen = false, fur = "#2e2a3d") {
  ell(c, x, y + 12, 30, 18, fur);
  circ(c, x - 24, y - 4, 16, fur);
  poly(c, [[x - 38, y - 14], [x - 34, y - 30], [x - 24, y - 16]], fur);
  poly(c, [[x - 18, y - 16], [x - 10, y - 30], [x - 6, y - 12]], fur);
  c.strokeStyle = fur; c.lineWidth = 8; c.lineCap = "round";
  c.beginPath();
  if (tailUp) { c.moveTo(x + 26, y + 8); c.quadraticCurveTo(x + 52, y - 8, x + 44, y - 34); }
  else { c.moveTo(x + 26, y + 16); c.quadraticCurveTo(x + 56, y + 24, x + 62, y + 6); }
  c.stroke();
  if (eyesOpen) { circ(c, x - 30, y - 6, 3, "#ffd98a"); circ(c, x - 18, y - 6, 3, "#ffd98a"); }
  else {
    line(c, x - 33, y - 6, x - 27, y - 6, "#ffd98a", 2);
    line(c, x - 21, y - 6, x - 15, y - 6, "#ffd98a", 2);
  }
}

function paintMarket(c, side) {
  sky(c, "#1b1f4b", "#5b2a5e");
  stars(c, 11, 80);
  // moon difference
  circ(c, 472, 60, 30, "#ffe9a8");
  if (side === 0) circ(c, 486, 50, 26, "#232257");
  else { circ(c, 462, 52, 6, "#e8cf8a"); circ(c, 482, 72, 4, "#e8cf8a"); }
  // rooftops
  poly(c, [[0, 210], [70, 150], [150, 210]], "#241d47");
  poly(c, [[360, 205], [455, 138], [560, 205]], "#241d47");
  rect(c, 0, 205, 560, 225, "#3a2347");
  // string lights
  c.strokeStyle = "#191430"; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(0, 72); c.quadraticCurveTo(280, 150, 560, 66); c.stroke();
  const bulbCols = ["#ffd166", "#ff8fab", "#7fe7dc", "#ffd166", "#ffb84d", "#ff8fab", "#7fe7dc", "#ffd166"];
  for (let i = 0; i < 8; i++) {
    const t = 0.07 + i * 0.125;
    const x = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * 280 + t * t * 560;
    const y = (1 - t) * (1 - t) * 72 + 2 * (1 - t) * t * 150 + t * t * 66;
    const isDiff = i === 0;
    const lit = !(side === 1 && isDiff);
    circ(c, x, y + 12, 8, lit ? bulbCols[i] : "#4a4266");
    if (lit) circ(c, x, y + 12, 15, "rgba(255,209,102,0.18)");
  }
  lantern(c, 150, 112, 30, "#ff8fab");
  lantern(c, 280, 112, 34, side ? "#2ec4b6" : "#ffb84d");
  lantern(c, 410, 112, 30, "#ff6b6b");
  // left stall + awning difference
  rect(c, 52, 238, 232, 132, "#6b3a4a");
  rect(c, 52, 318, 232, 16, "#8a5a3b");
  for (let i = 0; i < 6; i++) {
    const missing = side === 1 && i === 2;
    poly(c, [[42 + i * 42, 238], [64 + i * 42, 196], [106 + i * 42, 196], [84 + i * 42, 238]],
      missing ? "#f4e3c1" : (i % 2 ? "#f4e3c1" : "#d94f70"));
  }
  // goods: fruit piles
  const fruits = ["#ff9f43", "#ee5253", "#feca57", "#1dd1a1", "#ff6b81"];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) {
    circ(c, 82 + i * 30, 292 - row * 4 + (i % 2) * 5, 12, fruits[(i + row) % fruits.length]);
  }
  rect(c, 64, 300, 208, 20, "#7a4a2f");
  // right stall
  rect(c, 308, 238, 216, 132, "#4a3a6b");
  poly(c, [[298, 238], [330, 196], [502, 196], [534, 238]], "#2ec4b6");
  for (let i = 0; i < 5; i++) line(c, 330 + i * 42, 198, 316 + i * 42, 236, "rgba(255,255,255,0.35)", 7);
  // hanging sign difference
  line(c, 356, 214, 356, 232, "#191430", 3);
  if (side === 0) starShape(c, 356, 252, 22, "#ffd166");
  else { circ(c, 356, 252, 19, "#ffd166"); circ(c, 366, 244, 16, "#4a3a6b"); }
  // spice jars difference
  const jarCols = ["#e17055", "#fdcb6e", "#00b894"];
  const jarCount = side ? 2 : 3;
  for (let i = 0; i < jarCount; i++) {
    const x = 402 + i * 38;
    roundRect(c, x, 306, 30, 52, 7); c.fillStyle = jarCols[i]; c.fill();
    rect(c, x + 3, 298, 24, 10, "#5a3a28");
    ell(c, x + 15, 330, 9, 13, "rgba(255,255,255,0.35)");
  }
  rect(c, 388, 358, 128, 14, "#7a4a2f");
  // bunting + ground
  rect(c, 0, 370, 560, 60, "#2b1b3d");
  for (let i = 0; i < 14; i++) ell(c, 24 + i * 40, 402 + (i % 3) * 7, 17, 6, "rgba(255,255,255,0.07)");
  cat(c, 98, 360, side === 0);
  // shopper silhouettes
  for (const [x, col] of [[252, "#ffd166"], [318, "#7fe7dc"]]) {
    circ(c, x, 330, 13, "#f2c49b");
    roundRect(c, x - 15, 343, 30, 52, 12); c.fillStyle = col; c.fill();
  }
}

function paintHarbor(c, side) {
  sky(c, "#2a4d8f", "#ffb37a");
  circ(c, 92, 150, 34, "#fff0b3");
  circ(c, 92, 150, 52, "rgba(255,220,150,0.25)");
  // clouds
  for (const [x, y, s] of [[180, 70, 1], [330, 52, 0.8], [70, 210, 0.7]]) {
    ell(c, x, y, 52 * s, 17 * s, "rgba(255,240,220,0.85)");
    ell(c, x + 34 * s, y + 4, 38 * s, 14 * s, "rgba(255,240,220,0.8)");
  }
  // gulls difference
  const gull = (x, y, s) => {
    c.strokeStyle = "#ffffff"; c.lineWidth = 3.4; c.lineCap = "round";
    c.beginPath(); c.arc(x - 13 * s, y, 13 * s, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.beginPath(); c.arc(x + 13 * s, y, 13 * s, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  };
  if (side === 0) gull(118, 82, 1);
  gull(196, 104, 0.8); gull(300, 78, 0.9); gull(392, 116, 0.7);
  // sea
  const g = c.createLinearGradient(0, 250, 0, 430);
  g.addColorStop(0, "#2e7fa8"); g.addColorStop(1, "#174a75");
  c.fillStyle = g; c.fillRect(0, 252, 560, 178);
  const rnd = seeded(23);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 540, y = 266 + rnd() * 150;
    line(c, x, y, x + 18 + rnd() * 26, y, "rgba(255,255,255,0.28)", 2.4);
  }
  // distant headland + lighthouse differences
  poly(c, [[390, 252], [470, 190], [560, 252]], "#33546e");
  poly(c, [[452, 252], [462, 104], [494, 104], [504, 252]], "#f7f3e8");
  poly(c, [[459, 196], [497, 196], [500, 232], [456, 232]], side ? "#2ec4b6" : "#e34f4f");
  poly(c, [[463, 128], [493, 128], [495, 156], [461, 156]], "#e34f4f");
  rect(c, 458, 88, 40, 20, "#26304d");
  circ(c, 478, 98, 8, "#ffe9a8");
  poly(c, [[452, 88], [478, 64], [504, 88]], "#26304d");
  line(c, 478, 64, 478, 44, "#26304d", 3);
  poly(c, side ? [[478, 44], [452, 52], [478, 60]] : [[478, 44], [506, 52], [478, 60]], "#ffd166");
  // harbor houses + window difference
  house(c, 352, 252, 64, 52, "#f2d5a0", "#b5533c");
  house(c, 420, 262, 56, 44, "#d9e6f2", "#5b7fa6");
  windowLit(c, 390, 280, 24, 24, side === 0);
  windowLit(c, 362, 282, 18, 18, true);
  // big boat + sail difference
  line(c, 238, 118, 238, 292, "#5a3a28", 5);
  poly(c, [[246, 128], [246, 262], [326, 262]], side ? "#ff8fab" : "#fff6e3");
  poly(c, [[230, 140], [230, 262], [168, 262]], "#ffe3b3");
  poly(c, [[150, 292], [340, 292], [312, 330], [182, 330]], "#8a4b32");
  rect(c, 150, 284, 190, 12, "#6b3a24");
  for (let i = 0; i < 4; i++) circ(c, 200 + i * 34, 310, 8, "#ffd98a");
  // small boat
  poly(c, [[36, 322], [128, 322], [110, 348], [54, 348]], "#2a9d8f");
  line(c, 82, 322, 82, 262, "#5a3a28", 4);
  poly(c, [[88, 268], [88, 316], [122, 316]], "#ffffff");
  // buoy difference
  ell(c, 104, 372, 26, 15, "#e34f4f");
  if (side === 0) rect(c, 82, 366, 44, 9, "#ffffff");
  circ(c, 104, 352, 7, "#ffd166");
  // crates difference
  const crate = (x, y) => {
    rect(c, x, y, 42, 38, "#b07a45");
    c.strokeStyle = "#7a4a2f"; c.lineWidth = 3; c.strokeRect(x, y, 42, 38);
    line(c, x, y, x + 42, y + 38, "#7a4a2f", 2.4);
    line(c, x + 42, y, x, y + 38, "#7a4a2f", 2.4);
  };
  crate(300, 362); crate(344, 362);
  if (side === 0) crate(322, 326);
  rect(c, 0, 400, 560, 30, "#7a5a3b");
}

function paintGarden(c, side) {
  sky(c, "#bfe8d8", "#eaf7df");
  circ(c, 492, 58, 28, "#fff3b0");
  // bamboo grove + leaf difference
  for (let i = 0; i < 7; i++) {
    const x = 26 + i * 24;
    rect(c, x, 40 + (i % 3) * 18, 9, 270, i % 2 ? "#3d9970" : "#2f7d5c");
    for (let j = 0; j < 4; j++) line(c, x, 110 + j * 52, x + 9, 110 + j * 52, "#256b4d", 3);
    for (let j = 0; j < 5; j++) {
      if (side === 1 && i === 2 && j === 2) continue;
      ell(c, x + (j % 2 ? 22 : -14), 72 + j * 44 + (i % 3) * 8, 20, 6, "#57b47e", j % 2 ? 0.6 : -0.6);
    }
  }
  // pavilion
  rect(c, 356, 168, 150, 96, "#f7ead2");
  poly(c, [[338, 172], [431, 104], [524, 172]], "#b5533c");
  poly(c, [[368, 140], [431, 96], [494, 140]], "#8f3f2e");
  windowLit(c, 382, 196, 34, 42, true);
  windowLit(c, 446, 196, 34, 42, true);
  // stone lantern difference
  rect(c, 442, 238, 20, 58, "#8d99ae");
  rect(c, 428, 202, 48, 36, "#aab6c6");
  rect(c, 438, 210, 28, 20, side ? "#5b6b80" : "#ffd98a");
  poly(c, [[420, 204], [452, 178], [484, 204]], "#6b7a90");
  // butterfly difference
  ell(c, 114, 86, 17, 11, side ? "#8ecae6" : "#ff8fab", -0.6);
  ell(c, 144, 86, 17, 11, side ? "#8ecae6" : "#ff8fab", 0.6);
  ell(c, 128, 94, 5, 14, "#3a2e4d");
  // ground + pond
  rect(c, 0, 292, 560, 138, "#7fbf7a");
  ell(c, 280, 366, 258, 58, "#7fd1d8");
  ell(c, 280, 362, 238, 50, "#9fe0e2");
  const rnd = seeded(37);
  for (let i = 0; i < 26; i++) ell(c, 60 + rnd() * 440, 330 + rnd() * 66, 16 + rnd() * 22, 4, "rgba(255,255,255,0.35)");
  // bridge + knob difference
  c.strokeStyle = "#b5533c"; c.lineWidth = 13;
  c.beginPath(); c.arc(356, 330, 92, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
  for (let i = 0; i < 6; i++) {
    const x = 282 + i * 30, y = 292 - Math.sin(i / 5 * Math.PI) * 24;
    line(c, x, y, x, y + 30, "#8f3f2e", 6);
    if (!(side === 1 && i === 3)) circ(c, x, y - 4, 7, "#ffd166");
  }
  // lotus difference
  ell(c, 306, 252, 34, 11, "#3d9970");
  if (side === 0) {
    for (const dx of [-16, 0, 16]) ell(c, 306 + dx, 238, 11, 17, "#ff8fab", dx * 0.02);
    circ(c, 306, 240, 7, "#ffd166");
  } else ell(c, 306, 242, 13, 18, "#e56b9a");
  for (const [x, y] of [[168, 322], [398, 392], [486, 348]]) {
    ell(c, x, y, 30, 10, "#3d9970");
    ell(c, x, y - 12, 10, 14, "#ffb3c7");
  }
  // koi difference
  const koi = (x, y, col, flip = 1) => {
    ell(c, x, y, 34, 13, col, 0.25 * flip);
    poly(c, [[x - 32 * flip, y], [x - 52 * flip, y - 14], [x - 52 * flip, y + 14]], col);
    circ(c, x + 22 * flip, y - 3, 3.4, "#26304d");
    ell(c, x + 2, y - 2, 12, 7, "rgba(255,255,255,0.55)", 0.3);
  };
  koi(214, 344, side ? "#ffffff" : "#ff8c42");
  koi(356, 386, "#ffffff", -1);
  koi(112, 392, "#ffd166");
  // frog difference
  ell(c, 430, 362, 26, 18, "#57b47e");
  circ(c, 418, 344, 9, "#57b47e"); circ(c, 442, 344, 9, "#57b47e");
  circ(c, 418, 344, 3.6, "#26304d"); circ(c, 442, 344, 3.6, "#26304d");
  if (side === 0) { circ(c, 422, 360, 5, "#2f7d5c"); circ(c, 440, 366, 4, "#2f7d5c"); circ(c, 432, 354, 3.4, "#2f7d5c"); }
  // stepping stone difference
  ell(c, 108, 378, 42, 17, "#aab6c6");
  ell(c, 108, 372, 38, 14, "#c3cedd");
  if (side === 1) {
    c.strokeStyle = "#5b6b80"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(84, 366); c.lineTo(104, 376); c.lineTo(96, 384); c.lineTo(126, 380); c.stroke();
  }
  // flowers foreground
  for (let i = 0; i < 16; i++) {
    const x = 22 + i * 34, y = 414 + (i % 3) * 5;
    circ(c, x, y, 5, ["#ff8fab", "#ffd166", "#ffffff"][i % 3]);
    circ(c, x, y, 2, "#e56b9a");
  }
}

function paintTrain(c, side) {
  sky(c, "#a8d8f0", "#e8f4fb");
  circ(c, 500, 56, 27, "#fff3b0");
  // mountains + snowcap difference
  poly(c, [[-20, 270], [128, 70], [286, 270]], "#6b8cae");
  poly(c, [[190, 270], [340, 96], [500, 270]], "#7fa3c4");
  const snowH = side ? 34 : 58;
  poly(c, [[128, 70], [128 - snowH * 0.72, 70 + snowH], [104, 70 + snowH - 12], [128, 70 + snowH + 4], [154, 70 + snowH - 12], [128 + snowH * 0.72, 70 + snowH]], "#ffffff");
  poly(c, [[340, 96], [306, 140], [326, 132], [344, 146], [362, 132], [378, 140]], "#ffffff");
  // pine difference: the twin pine is shorter, its top missing
  pine(c, 66, 330, side ? 0.82 : 1.05);
  pine(c, 516, 322, 0.9);
  pine(c, 462, 330, 0.65);
  // station building + clock difference
  house(c, 404, 196, 132, 104, "#f2d5a0", "#8f3f2e");
  circ(c, 470, 118, 27, "#ffffff");
  c.strokeStyle = "#26304d"; c.lineWidth = 4;
  c.beginPath(); c.arc(470, 118, 27, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, 470 + Math.cos(a) * 21, 118 + Math.sin(a) * 21, 470 + Math.cos(a) * 25, 118 + Math.sin(a) * 25, "#26304d", 2);
  }
  line(c, 470, 118, 470, 100, "#26304d", 4);
  if (side === 0) line(c, 470, 118, 486, 126, "#26304d", 4);
  else line(c, 470, 118, 454, 130, "#e34f4f", 4);
  rect(c, 462, 145, 16, 52, "#8f3f2e");
  windowLit(c, 424, 232, 30, 34, true);
  windowLit(c, 492, 232, 30, 34, true);
  // smoke difference
  ell(c, 150, 150, 24, 17, "rgba(255,255,255,0.95)");
  ell(c, 176, 136, 30, 20, "rgba(255,255,255,0.95)");
  if (side === 0) ell(c, 210, 122, 36, 23, "rgba(255,255,255,0.92)");
  ell(c, 128, 168, 18, 13, "rgba(255,255,255,0.95)");
  // locomotive
  rect(c, 92, 238, 150, 58, "#2f6f6a");
  rect(c, 92, 228, 108, 18, "#24544f");
  rect(c, 112, 196, 26, 42, "#26304d");
  rect(c, 202, 202, 52, 94, "#35837c");
  windowLit(c, 212, 214, 32, 32, true);
  poly(c, [[78, 296], [104, 262], [104, 296]], "#e34f4f");
  circ(c, 130, 306, 24, "#26304d"); circ(c, 130, 306, 10, "#e34f4f");
  circ(c, 196, 306, 24, "#26304d"); circ(c, 196, 306, 10, "#e34f4f");
  circ(c, 238, 312, 17, "#26304d");
  // carriage + window passenger difference
  rect(c, 262, 220, 168, 76, "#b5533c");
  rect(c, 262, 210, 168, 16, "#8f3f2e");
  for (let i = 0; i < 4; i++) {
    const x = 278 + i * 40;
    windowLit(c, x, 238, 30, 36, true);
    if (!(side === 1 && i === 1)) {
      circ(c, x + 15, 254, 8, "#f2c49b");
      ell(c, x + 15, 270, 10, 8, ["#ffd166", "#7fe7dc", "#ff8fab", "#8ecae6"][i]);
    }
  }
  circ(c, 300, 310, 18, "#26304d"); circ(c, 392, 310, 18, "#26304d");
  // signal difference
  rect(c, 448, 214, 8, 92, "#26304d");
  roundRect(c, 436, 202, 32, 58, 9); c.fillStyle = "#26304d"; c.fill();
  circ(c, 452, 218, 9, side ? "#57e389" : "#ff5252");
  circ(c, 452, 242, 9, side ? "#33513d" : "#5b2a2a");
  // platform, lamp, suitcase differences
  rect(c, 0, 330, 560, 100, "#8d99ae");
  rect(c, 0, 330, 560, 14, "#aab6c6");
  for (let i = 0; i < 12; i++) rect(c, 12 + i * 47, 352, 30, 7, "#5b4632");
  line(c, 0, 348, 560, 348, "#26304d", 4);
  line(c, 150, 392, 150, 330, "#26304d", 6);
  circ(c, 150, 322, 15, side ? "#5b6b80" : "#ffd98a");
  if (side === 0) circ(c, 150, 322, 28, "rgba(255,217,138,0.28)");
  roundRect(c, 362, 340, 60, 44, 8); c.fillStyle = side ? "#2ec4b6" : "#e9b44c"; c.fill();
  rect(c, 386, 330, 14, 14, "#5a3a28");
  line(c, 362, 362, 422, 362, "rgba(0,0,0,0.25)", 4);
  roundRect(c, 430, 352, 44, 34, 7); c.fillStyle = "#7f5539"; c.fill();
}

function paintBakery(c, side) {
  sky(c, "#ffe8d6", "#fff6e9");
  // building
  rect(c, 36, 70, 488, 330, "#f7d9b8");
  rect(c, 36, 70, 488, 26, "#b5533c");
  for (let i = 0; i < 9; i++) circ(c, 70 + i * 54, 83, 7, "#ffd166");
  // awning difference
  for (let i = 0; i < 8; i++) {
    const changed = side === 1 && i === 4;
    poly(c, [[52 + i * 58, 150], [66 + i * 58, 104], [116 + i * 58, 104], [110 + i * 58, 150]],
      changed ? "#2ec4b6" : (i % 2 ? "#fff6e3" : "#e56b9a"));
    ell(c, 81 + i * 58, 150, 29, 10, changed ? "#2ec4b6" : (i % 2 ? "#fff6e3" : "#e56b9a"));
  }
  // left window + curtain difference
  rect(c, 62, 176, 150, 112, "#bfe3ea");
  c.strokeStyle = "#8f5a3b"; c.lineWidth = 7; c.strokeRect(62, 176, 150, 112);
  const curtainH = side ? 52 : 92;
  poly(c, [[62, 176], [104, 176], [92, 176 + curtainH], [62, 176 + curtainH]], "#ff8fab");
  poly(c, [[212, 176], [170, 176], [182, 176 + curtainH], [212, 176 + curtainH]], "#ff8fab");
  // bread in left window
  for (let i = 0; i < 3; i++) {
    ell(c, 96 + i * 42, 262, 20, 13, "#d99a4e");
    line(c, 86 + i * 42, 256, 96 + i * 42, 262, "#a86f32", 3);
    line(c, 98 + i * 42, 254, 108 + i * 42, 260, "#a86f32", 3);
  }
  // right window + cat eyes difference
  rect(c, 348, 176, 150, 112, "#bfe3ea");
  c.strokeStyle = "#8f5a3b"; c.lineWidth = 7; c.strokeRect(348, 176, 150, 112);
  rect(c, 348, 258, 150, 30, "#f7ead2");
  cat(c, 452, 224, true, side === 1, "#6b4a5e");
  // door centre
  roundRect(c, 240, 182, 80, 168, 34); c.fillStyle = "#7f5539"; c.fill();
  circ(c, 280, 226, 24, "#bfe3ea");
  c.strokeStyle = "#5a3a28"; c.lineWidth = 5;
  c.beginPath(); c.arc(280, 226, 24, 0, Math.PI * 2); c.stroke();
  circ(c, 306, 276, 6, "#ffd166");
  starShape(c, 280, 226, 13, "#ffd166");
  // display counter
  rect(c, 52, 330, 456, 18, "#8f5a3b");
  rect(c, 52, 348, 456, 52, "#a86f32");
  for (let i = 0; i < 6; i++) rect(c, 76 + i * 74, 360, 48, 28, "rgba(255,255,255,0.16)");
  // cupcakes + cherry difference
  for (let i = 0; i < 3; i++) {
    const x = 150 + i * 48;
    poly(c, [[x - 18, 306], [x + 18, 306], [x + 12, 332], [x - 12, 332]], "#e56b9a");
    ell(c, x, 300, 21, 14, ["#fff6e3", "#ffb3c7", "#bfe3ea"][i]);
    if (!(side === 1 && i === 1)) { circ(c, x, 286, 8, "#d90429"); line(c, x, 280, x + 7, 270, "#2f7d5c", 2.5); }
  }
  // loaves difference
  const loafCount = side ? 2 : 3;
  for (let i = 0; i < loafCount; i++) {
    ell(c, 306 + i * 42, 312, 24, 16, "#d99a4e");
    line(c, 292 + i * 42, 304, 304 + i * 42, 312, "#a86f32", 3);
    line(c, 306 + i * 42, 302, 318 + i * 42, 310, "#a86f32", 3);
  }
  // jam jar difference
  roundRect(c, 420, 292, 36, 44, 8); c.fillStyle = side ? "#7b2cbf" : "#d90429"; c.fill();
  rect(c, 424, 282, 28, 12, "#ffd166");
  ell(c, 438, 314, 10, 14, "rgba(255,255,255,0.4)");
  // rolling pin difference
  c.save();
  c.translate(128, 366);
  c.rotate(side ? -0.42 : 0.12);
  roundRect(c, -42, -10, 84, 20, 10); c.fillStyle = "#e8c39a"; c.fill();
  rect(c, -58, -5, 18, 10, "#a86f32"); rect(c, 40, -5, 18, 10, "#a86f32");
  c.restore();
  // price tag difference (shape only, no readable text)
  c.save();
  c.translate(262, 366);
  c.rotate(side ? 0.5 : -0.18);
  roundRect(c, -26, -17, 52, 34, 6); c.fillStyle = "#fff6e3"; c.fill();
  c.strokeStyle = "#b5533c"; c.lineWidth = 3; c.stroke();
  circ(c, -16, 0, 5, "#b5533c");
  line(c, -4, -6, 16, -6, "#8d99ae", 4);
  line(c, -4, 5, 10, 5, "#8d99ae", 4);
  c.restore();
  // plant pots
  for (const x of [70, 490]) {
    poly(c, [[x - 20, 384], [x + 20, 384], [x + 14, 416], [x - 14, 416]], "#b5533c");
    for (let i = -2; i <= 2; i++) ell(c, x + i * 10, 372 - Math.abs(i) * -4, 8, 18, "#57b47e", i * 0.35);
  }
}

function paintObservatory(c, side) {
  sky(c, "#141a3d", "#3d3a6e");
  stars(c, 53, 110);
  // bright star difference
  if (side === 0) starShape(c, 92, 74, 17, "#fff3b0");
  starShape(c, 210, 58, 10, "#ffffff");
  starShape(c, 356, 86, 9, "#ffffff");
  // moon crater difference
  circ(c, 474, 70, 30, "#f7ead2");
  circ(c, 462, 60, 6, "#e2d2b2"); circ(c, 486, 82, 5, "#e2d2b2");
  if (side === 1) circ(c, 478, 56, 9, "#cbb98f");
  // snowy hills
  ell(c, 90, 430, 300, 130, "#e8f1fb");
  ell(c, 500, 440, 320, 140, "#dbe9f7");
  rect(c, 0, 372, 560, 58, "#eef5fd");
  // pines + owl + ornament differences
  pine(c, 150, 300, 1.25, "#1d4a3e");
  pine(c, 66, 356, 0.8, "#256b4d");
  // owl on branch
  line(c, 112, 196, 188, 186, "#5a3a28", 7);
  ell(c, 150, 172, 22, 28, "#8a5a3b");
  circ(c, 150, 150, 19, "#a87448");
  circ(c, 142, 150, 8, "#fff6e3"); circ(c, 158, 150, 8, "#fff6e3");
  if (side === 0) { circ(c, 142, 150, 3.6, "#26304d"); circ(c, 158, 150, 3.6, "#26304d"); }
  else { line(c, 137, 150, 147, 150, "#26304d", 3); line(c, 153, 150, 163, 150, "#26304d", 3); }
  poly(c, [[146, 158], [154, 158], [150, 166]], "#ffb84d");
  ell(c, 150, 180, 12, 16, "#e8c39a");
  // observatory dome + telescope difference
  rect(c, 196, 238, 168, 128, "#5b6b8c");
  c.fillStyle = "#8fa3c4";
  c.beginPath(); c.arc(280, 240, 92, Math.PI, 0); c.fill();
  rect(c, 262, 142, 36, 104, "#33415e");
  c.save();
  c.translate(330, 168);
  c.rotate(side ? -0.18 : -0.62);
  roundRect(c, -14, -17, 118, 34, 15); c.fillStyle = "#e9b44c"; c.fill();
  rect(c, 88, -21, 24, 42, "#26304d");
  circ(c, 112, 0, 15, "#bfe3ea");
  rect(c, -30, -8, 20, 16, "#26304d");
  c.restore();
  line(c, 318, 196, 292, 246, "#26304d", 7);
  line(c, 318, 196, 348, 246, "#26304d", 7);
  // windows difference
  windowLit(c, 238, 268, 30, 36, side === 0);
  windowLit(c, 292, 268, 30, 36, true);
  roundRect(c, 262, 316, 38, 50, 16); c.fillStyle = "#33415e"; c.fill();
  circ(c, 292, 342, 4, "#ffd166");
  // cottage + chimney smoke difference
  house(c, 392, 262, 104, 82, "#7a4a5e", "#4a2f47");
  rect(c, 452, 214, 22, 42, "#5b3a4a");
  if (side === 0) {
    ell(c, 462, 196, 17, 12, "rgba(255,255,255,0.9)");
    ell(c, 482, 178, 22, 15, "rgba(255,255,255,0.85)");
    ell(c, 508, 158, 27, 18, "rgba(255,255,255,0.8)");
  } else {
    ell(c, 462, 196, 17, 12, "rgba(255,255,255,0.9)");
    ell(c, 444, 176, 20, 14, "rgba(255,255,255,0.85)");
    ell(c, 420, 154, 25, 17, "rgba(255,255,255,0.8)");
  }
  windowLit(c, 414, 288, 28, 32, true);
  // foreground pine in front of the cottage, carrying the ornaments
  pine(c, 470, 388, 0.98, "#1d4a3e");
  // snowman + scarf difference
  circ(c, 104, 362, 34, "#ffffff");
  circ(c, 104, 312, 24, "#ffffff");
  circ(c, 96, 306, 3.4, "#26304d"); circ(c, 112, 306, 3.4, "#26304d");
  poly(c, [[104, 312], [132, 318], [104, 320]], "#ff8c42");
  rect(c, 78, 326, 52, 13, side ? "#2ec4b6" : "#e34f4f");
  rect(c, 116, 336, 13, 34, side ? "#2ec4b6" : "#e34f4f");
  circ(c, 104, 354, 4, "#26304d"); circ(c, 104, 372, 4, "#26304d");
  line(c, 76, 350, 44, 330, "#5a3a28", 5);
  line(c, 132, 350, 162, 334, "#5a3a28", 5);
  // ornaments on right pine
  const orns = [[470, 314, "#ff6b6b"], [446, 344, "#ffd166"], [494, 350, "#7fe7dc"], [470, 370, "#ff8fab"]];
  orns.forEach(([x, y, col], i) => {
    if (side === 1 && i === 2) return;
    circ(c, x, y, 8, col);
  });
  starShape(c, 470, 276, 13, "#ffd166");
  // sled difference
  c.save();
  c.translate(300, 384);
  roundRect(c, -52, -14, 104, 15, 7); c.fillStyle = "#b5533c"; c.fill();
  for (let i = 0; i < 4; i++) rect(c, -44 + i * 26, -26, 18, 14, "#8f3f2e");
  c.strokeStyle = "#5a3a28"; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-58, 12); c.lineTo(48, 12); c.quadraticCurveTo(66, 12, 64, -4); c.stroke();
  if (side === 0) line(c, -44, 4, 44, 4, "#ffd166", 5);
  c.restore();
  // footprints
  for (let i = 0; i < 6; i++) ell(c, 176 + i * 24, 404 + (i % 2) * 9, 8, 4, "rgba(120,150,190,0.4)", 0.4);
}

const PAINTERS = {
  market: paintMarket,
  harbor: paintHarbor,
  garden: paintGarden,
  train: paintTrain,
  bakery: paintBakery,
  observatory: paintObservatory,
};

export function paintScene(c, sceneId, side) {
  const painter = PAINTERS[sceneId];
  if (painter) painter(c, side);
}
