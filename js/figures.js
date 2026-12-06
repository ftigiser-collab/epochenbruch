'use strict';
/* =========================================================
   EPOCHENBRUCH – Figuren
   Schlichte Silhouetten mit Kantenlicht und Glühpunkten.
   Lokales Koordinatensystem: Füße bei y=0, oben negativ,
   Blickrichtung +x (Gegner werden per face=-1 gespiegelt).
   ========================================================= */
const FIG = { _flash: 0 };

(() => {
  function rgb(h) {
    h = h.replace('#', '');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const cache = {};
  function fc(hex) {
    const f = FIG._flash;
    if (!f) return hex;
    const key = hex + (f * 20 | 0);
    if (cache[key]) return cache[key];
    const [r, g, b] = rgb(hex);
    const k = Math.min(1, (f * 20 | 0) / 20);
    return (cache[key] = `rgb(${(r + (255 - r) * k) | 0},${(g + (255 - g) * k) | 0},${(b + (255 - b) * k) | 0})`);
  }
  function poly(c, pts, fill, stroke, lw = 1.4) {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    if (fill) { c.fillStyle = fc(fill); c.fill(); }
    if (stroke) { c.strokeStyle = fc(stroke); c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
  }
  function circ(c, x, y, r, fill, stroke, lw = 1.4) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fc(fill); c.fill(); }
    if (stroke) { c.strokeStyle = fc(stroke); c.lineWidth = lw; c.stroke(); }
  }
  function ell(c, x, y, rx, ry, rot, fill, stroke, lw = 1.4) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fc(fill); c.fill(); }
    if (stroke) { c.strokeStyle = fc(stroke); c.lineWidth = lw; c.stroke(); }
  }
  function rrect(c, x, y, w, h, r, fill, stroke, lw = 1.4) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
    if (fill) { c.fillStyle = fc(fill); c.fill(); }
    if (stroke) { c.strokeStyle = fc(stroke); c.lineWidth = lw; c.stroke(); }
  }
  function line(c, x1, y1, x2, y2, color, lw = 2) {
    c.strokeStyle = fc(color); c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function glowDot(c, x, y, r, color, a = 1) {
    const prev = c.globalCompositeOperation, pa = c.globalAlpha;
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = pa * a;
    c.drawImage(FX.glow(color), x - r, y - r, r * 2, r * 2);
    c.globalCompositeOperation = prev;
    c.globalAlpha = pa;
  }

  function emit(c, lx, ly, o) {
    if (FIG._noEmit) return;
    const m = c.getTransform(), d = FX.S.DPR;
    FX.spawn(Object.assign({ x: (m.a * lx + m.c * ly + m.e) / d, y: (m.b * lx + m.d * ly + m.f) / d }, o));
  }
  FIG._h = { fc, poly, circ, ell, rrect, line, glowDot, emit };

  /* ---------------- Ritter (Vorhut · Fantasy) ---------------- */
  function sword(c, e) {
    c.save();
    c.translate(-6, -57);
    c.rotate(e.sword === undefined ? 0.35 : e.sword);
    rrect(c, -1.6, -1, 3.2, 9, 1, '#5a3a22', '#8a6a4a', 1);
    rrect(c, -8, -3, 16, 3, 1, '#c8a24a', '#ffe09a', 1);
    poly(c, [[-2.6, -3], [2.6, -3], [2.1, -50], [0, -57], [-2.1, -50]], '#cfd8e8', '#ffffff', 1.1);
    line(c, 0, -5, 0, -50, '#8a98b4', 0.8);
    const g = e.swordGlow || 0;
    if (g > 0.01) {
      for (let i = 0; i <= 6; i++) glowDot(c, 0, -6 - i * 8.5, 9 + g * 6, '#ffe7a0', g * 0.8);
      glowDot(c, 0, -57, 18 + g * 22, '#fff4c8', g);
    }
    c.restore();
  }
  function shield(c, e) {
    const g = e.shieldGlow || 0;
    if (g > 0.01) glowDot(c, 17, -45, 40 + g * 20, '#7fc8ff', g * 0.9);
    poly(c, [[7, -67], [27, -67], [28, -48], [17, -20], [6, -48]], '#24304f', '#e2c47c', 1.8);
    poly(c, [[10, -64], [24, -64], [25, -49], [17, -27], [9, -49]], null, '#7a6a3a', 0.8);
    line(c, 17, -62, 17, -30, '#e2c47c', 2.2);
    line(c, 10, -52, 24, -52, '#e2c47c', 2.2);
    if (g > 0.01) poly(c, [[7, -67], [27, -67], [28, -48], [17, -20], [6, -48]], null, '#bfe6ff', 1.2 + g * 2);
  }
  FIG.knight = (c, e, t) => {
    const br = Math.sin(t * 2.2) * 1.1;
    const cw = Math.sin(t * 3.1) * 3;
    // Umhang
    poly(c, [[-10, -62 + br], [-3, -62 + br], [-6, -5], [-27 + cw, -1], [-23 + cw * 0.5, -32]], '#4a0f1e', '#9a2f42');
    // Beine
    poly(c, [[-10, -31], [-2, -31], [-3, -4], [-11, -4]], '#283044', '#7f93b8');
    poly(c, [[2, -31], [10, -31], [11, -4], [3, -4]], '#323a52', '#8fa3c8');
    rrect(c, -13, -5, 11, 5, 2, '#1b2030', '#7f93b8', 1);
    rrect(c, 2, -5, 12, 5, 2, '#1b2030', '#8fa3c8', 1);
    c.save();
    c.translate(0, br);
    c.rotate(e.lean || 0);
    sword(c, e);
    // Rumpf
    poly(c, [[-12, -65], [12, -65], [10, -30], [-10, -30]], '#3a4560', '#aec2e4');
    ell(c, -11, -62, 7, 5, -0.3, '#4c5878', '#c4d4f0');
    ell(c, 11, -62, 7, 5, 0.3, '#4c5878', '#c4d4f0');
    // Wappenrock
    poly(c, [[-8, -53], [8, -53], [7, -24], [0, -19], [-7, -24]], '#7a1c2c', '#cc4a5e', 1.1);
    circ(c, 0, -41, 4, '#e2b44a', '#ffe7a0', 0.8);
    glowDot(c, 0, -41, 10, '#ffcf6a', 0.4 + (e.swordGlow || 0) * 0.6);
    rrect(c, -10, -33, 20, 4, 1, '#2a1a12', '#8a6a4a', 0.8);
    // Helm
    rrect(c, -9, -87, 19, 23, 6, '#4c5878', '#c9d8f2', 1.5);
    poly(c, [[-9, -78], [10, -78], [10, -74], [-9, -72]], '#3a4560', null);
    line(c, 2, -76, 10, -76, '#ffd27a', 1.6);
    glowDot(c, 7, -76, 7, '#ffcf6a', 0.9);
    // Helmbusch
    c.beginPath();
    c.moveTo(-1, -87);
    c.quadraticCurveTo(-10, -100 + Math.sin(t * 3) * 1.5, -24 + cw * 0.6, -86);
    c.quadraticCurveTo(-12, -90, -3, -84);
    c.closePath();
    c.fillStyle = fc('#a8203a'); c.fill();
    shield(c, e);
    c.restore();
  };

  /* ---------------- Goblin ---------------- */
  FIG.goblin = (c, e, t) => {
    const br = Math.sin(t * 4 + (e.seed || 0)) * 1.2;
    line(c, -5, -14, -8, 0, '#2a3f1d', 4);
    line(c, 5, -14, 7, 0, '#2a3f1d', 4);
    c.save(); c.translate(0, br);
    ell(c, 0, -24, 14, 13, 0.25, '#2f4a22', '#86cc5e');
    poly(c, [[-12, -16], [12, -16], [9, -7], [-10, -7]], '#4a3420', '#8a6a3a', 1);
    // Dolch-Arm
    line(c, 6, -26, 18, -22 + Math.sin(t * 5) * 1.5, '#3a5a2a', 3.5);
    poly(c, [[18, -24], [32, -23], [18, -20]], '#c9cfd9', '#ffffff', 0.8);
    // Kopf
    circ(c, 9, -40, 10, '#3b5a2a', '#9ae070');
    poly(c, [[2, -44], [-12, -54], [1, -38]], '#3b5a2a', '#9ae070', 1.1);
    poly(c, [[15, -45], [26, -56], [16, -39]], '#3b5a2a', '#9ae070', 1.1);
    circ(c, 13, -42, 1.8, '#f6ff6a');
    glowDot(c, 13, -42, 6, '#d4ff4a', 0.9);
    poly(c, [[11, -35], [18, -35], [15, -32]], '#f0ead0', null);
    c.restore();
  };

  /* ---------------- Skelettbogner ---------------- */
  FIG.skeleton = (c, e, t) => {
    const br = Math.sin(t * 2.6 + (e.seed || 0)) * 1;
    const bone = '#ddd8c6';
    line(c, -4, -30, -7, 0, bone, 2.6);
    line(c, 4, -30, 6, 0, bone, 2.6);
    c.save(); c.translate(0, br);
    // Umhang-Fetzen
    poly(c, [[-6, -66], [4, -66], [-2, -30], [-16, -24], [-14, -40]], '#1c1a26', '#4a4660', 1);
    ell(c, 0, -32, 8, 4, 0, null, bone, 2.2);
    line(c, 0, -34, 0, -64, bone, 2.6);
    for (let i = 0; i < 4; i++) {
      const y = -58 + i * 6;
      c.beginPath(); c.ellipse(0, y, 9 - i, 2.4, 0, 0, Math.PI * 2);
      c.strokeStyle = fc(bone); c.lineWidth = 1.6; c.stroke();
    }
    // Arme + Bogen
    const draw = e.draw || 0;
    line(c, 0, -62, 14, -52, bone, 2.2);
    line(c, 0, -62, 6 - draw * 6, -54, bone, 2.2);
    c.beginPath();
    c.arc(8, -52, 20, -1.15, 1.15);
    c.strokeStyle = fc('#6a4a2a'); c.lineWidth = 3; c.stroke();
    c.strokeStyle = fc('#bba'); c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(8 + Math.cos(-1.15) * 20, -52 + Math.sin(-1.15) * 20);
    c.lineTo(6 - draw * 8, -52); c.lineTo(8 + Math.cos(1.15) * 20, -52 + Math.sin(1.15) * 20); c.stroke();
    // Schädel
    circ(c, 1, -73, 8.5, '#e8e2d0', '#ffffff', 1);
    rrect(c, -1, -68, 7, 5, 1.5, '#e8e2d0', null);
    circ(c, 4, -74, 2.2, '#0a0a10');
    glowDot(c, 4, -74, 7, '#5fe7ff', 0.95);
    c.restore();
  };

  /* ---------------- Kultist ---------------- */
  FIG.cultist = (c, e, t) => {
    const br = Math.sin(t * 2 + (e.seed || 0)) * 1.4;
    c.save(); c.translate(0, br * 0.5);
    poly(c, [[-17, 0], [17, 0], [9, -62], [-9, -62]], '#24133a', '#a35cff', 1.4);
    // Runen
    const p = 0.5 + Math.sin(t * 3 + (e.seed || 0)) * 0.5;
    for (let i = 0; i < 3; i++) {
      line(c, -3 + i * 3, -44 + i * 10, 3 + i * 2, -40 + i * 10, '#c890ff', 1.2);
      glowDot(c, i * 2, -42 + i * 10, 8, '#b066ff', 0.3 + p * 0.5);
    }
    // Kapuze
    poly(c, [[-11, -60], [11, -60], [8, -78], [0, -88], [-8, -78]], '#2e1848', '#b97cff', 1.4);
    ell(c, 2, -70, 6, 7, 0, '#05030a', null);
    circ(c, 1, -71, 1.3, '#ffccff'); circ(c, 5, -71, 1.3, '#ffccff');
    glowDot(c, 3, -71, 8, '#c45cff', 0.9);
    // Stab
    line(c, 16, -2, 18, -76, '#3a2a20', 2.6);
    circ(c, 18, -80, 5, '#7a2cff', '#e0b8ff', 1);
    glowDot(c, 18, -80, 18 + p * 8, '#a64dff', 0.8);
    line(c, 8, -50, 17, -48, '#2e1848', 4);
    c.restore();
  };

  /* ---------------- Ork-Kriegsherr (Elite) ---------------- */
  FIG.orc = (c, e, t) => {
    const br = Math.sin(t * 1.8 + (e.seed || 0)) * 1.4;
    poly(c, [[-16, -40], [-4, -40], [-6, -4], [-18, -4]], '#2c3a20', '#6f9a4a');
    poly(c, [[3, -40], [15, -40], [17, -4], [5, -4]], '#33442a', '#7aa852');
    rrect(c, -20, -6, 15, 6, 2, '#2a1e16', '#6a5a4a', 1);
    rrect(c, 4, -6, 15, 6, 2, '#2a1e16', '#6a5a4a', 1);
    c.save(); c.translate(0, br);
    // Axt (hinter dem Körper)
    c.save();
    c.translate(-10, -74);
    c.rotate(e.weapon === undefined ? -0.5 : e.weapon);
    line(c, 0, 10, 0, -50, '#4a3020', 4);
    poly(c, [[0, -50], [22, -60], [26, -38], [0, -36]], '#5a6070', '#c8d0e0', 1.4);
    poly(c, [[0, -48], [-12, -54], [-14, -40], [0, -38]], '#5a6070', '#c8d0e0', 1.2);
    if (e.rage) glowDot(c, 14, -48, 26, '#ff4030', e.rage);
    c.restore();
    // Rumpf
    poly(c, [[-22, -92], [22, -92], [18, -38], [-18, -38]], '#3d5a2c', '#8ac65e', 1.6);
    poly(c, [[-14, -80], [14, -80], [12, -40], [-12, -40]], '#4a3a30', '#9a7a5a', 1.2);
    line(c, -14, -70, 14, -55, '#2a1e16', 3);
    // Schulterpanzer
    poly(c, [[-30, -86], [-12, -96], [-8, -82], [-26, -76]], '#5a5a66', '#d0d0e0', 1.3);
    poly(c, [[-26, -90], [-34, -106], [-20, -94]], '#c8c8d8', null);
    poly(c, [[30, -86], [12, -96], [8, -82], [26, -76]], '#5a5a66', '#d0d0e0', 1.3);
    poly(c, [[26, -90], [34, -106], [20, -94]], '#c8c8d8', null);
    // Arm vorne
    line(c, 18, -80, 26, -52, '#3d5a2c', 9);
    circ(c, 26, -50, 5, '#3d5a2c', '#8ac65e', 1);
    // Kopf
    rrect(c, -10, -116, 22, 24, 7, '#3d5a2c', '#9ad66a', 1.5);
    line(c, -8, -106, 12, -108, '#1a2410', 2.5);
    poly(c, [[5, -96], [8, -102], [10, -96]], '#f4eed8', null);
    poly(c, [[-3, -96], [0, -102], [2, -96]], '#f4eed8', null);
    circ(c, 7, -107, 1.8, '#ff6a4a');
    glowDot(c, 7, -107, 8, '#ff3a20', 0.95);
    circ(c, -2, -107, 1.6, '#ff6a4a');
    glowDot(c, -2, -107, 7, '#ff3a20', 0.8);
    c.restore();
  };

  /* ---------------- Steingolem (Elite) ---------------- */
  FIG.golem = (c, e, t) => {
    const sp = Math.sin(t * 1.4 + (e.seed || 0));
    const gap = 2 + sp * 1.5;
    const core = 0.6 + Math.sin(t * 3) * 0.3 + (e.charge || 0);
    const stone = '#4a4642', edge = '#a39a8e';
    rrect(c, -22, -34, 16, 34, 3, stone, edge, 1.4);
    rrect(c, 6, -34, 16, 34, 3, stone, edge, 1.4);
    c.save(); c.translate(0, -gap);
    rrect(c, -28, -96, 56, 60, 6, '#55504a', '#b8ae9e', 1.6);
    // Risse
    c.strokeStyle = fc('#ff8a30'); c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-18, -88); c.lineTo(-8, -74); c.lineTo(-14, -60); c.moveTo(14, -90); c.lineTo(6, -76); c.lineTo(16, -54); c.stroke();
    glowDot(c, 0, -68, 22 + core * 14, '#ff7a20', Math.min(1, core));
    circ(c, 0, -68, 7, '#ffcf7a', '#fff2d0', 1);
    // Arme
    c.save(); c.translate(-gap, 0);
    rrect(c, -46, -92, 18, 30, 4, stone, edge, 1.4);
    rrect(c, -48, -60 + (e.slam || 0) * 8, 22, 26, 5, stone, edge, 1.4);
    c.restore();
    c.save(); c.translate(gap, 0);
    rrect(c, 28, -92, 18, 30, 4, stone, edge, 1.4);
    rrect(c, 26, -60 + (e.slam || 0) * 8, 22, 26, 5, stone, edge, 1.4);
    c.restore();
    // Kopf
    c.translate(0, -gap);
    rrect(c, -12, -124, 26, 24, 5, '#5c564f', '#c4baa8', 1.5);
    line(c, -6, -112, 12, -112, '#ff9a40', 2.4);
    glowDot(c, 4, -112, 14, '#ff8a30', 0.9);
    c.restore();
  };

  /* ---------------- Lichverweser (Boss) ---------------- */
  FIG.lich = (c, e, t) => {
    const hov = Math.sin(t * 1.6) * 5 - 14;
    // Seelenflammen im Orbit (hinten)
    const orb = (back) => {
      for (let i = 0; i < 3; i++) {
        const a = t * 1.3 + i * Math.PI * 2 / 3;
        const z = Math.sin(a);
        if ((z < 0) !== back) continue;
        const x = Math.cos(a) * 42, y = -90 + hov + z * 8;
        circ(c, x, y, 4 + z, '#c8ffe0', null);
        glowDot(c, x, y, 22 + z * 4, '#46ff9e', 0.9);
      }
    };
    orb(true);
    c.save(); c.translate(0, hov);
    // Robe mit Fetzen
    const sw = Math.sin(t * 2.4) * 3;
    poly(c, [[-26, -10 + sw], [-18, 4], [-10, -8], [-2, 8 - sw], [6, -6], [14, 6 + sw], [24, -8], [16, -100], [-16, -100]], '#111816', '#4dffa6', 1.5);
    poly(c, [[-10, -96], [10, -96], [6, -30], [-6, -30]], '#1a2622', '#2a7a5a', 1);
    // Runen
    const p = 0.5 + Math.sin(t * 2.5) * 0.5;
    for (let i = 0; i < 4; i++) glowDot(c, 0, -86 + i * 14, 10, '#46ff9e', 0.25 + p * 0.4);
    // Schultern
    poly(c, [[-30, -100], [-10, -108], [-6, -92], [-24, -86]], '#1d2a26', '#7affc0', 1.2);
    poly(c, [[30, -100], [10, -108], [6, -92], [24, -86]], '#1d2a26', '#7affc0', 1.2);
    // Stab
    line(c, 30, -10, 32, -150, '#2a2420', 3);
    circ(c, 32, -156, 8, '#d8f0e0', '#ffffff', 1);
    circ(c, 34, -157, 1.8, '#0a0a10');
    glowDot(c, 32, -160, 30 + p * 14, '#46ff9e', 0.9);
    line(c, 20, -96, 30, -80, '#1d2a26', 6);
    // Schädel + Krone
    circ(c, 2, -118, 12, '#e6e2d4', '#ffffff', 1.2);
    rrect(c, -4, -112, 12, 8, 2, '#e6e2d4', null);
    poly(c, [[-11, -126], [-8, -142], [-3, -129], [2, -146], [7, -129], [12, -142], [15, -126]], '#c8a03a', '#ffe28a', 1.2);
    glowDot(c, 2, -138, 10, '#46ff9e', 0.6);
    circ(c, 0, -119, 2.8, '#0a0a10'); circ(c, 8, -119, 2.8, '#0a0a10');
    glowDot(c, 0, -119, 10, '#46ff9e', 1);
    glowDot(c, 8, -119, 10, '#46ff9e', 1);
    c.restore();
    orb(false);
  };

  /* ---------------- Wolf ---------------- */
  FIG.wolf = (c, e, t) => {
    const br = Math.sin(t * 5 + (e.seed || 0)) * 1;
    const legA = Math.sin(t * 6 + (e.seed || 0)) * 2;
    line(c, -16, -18, -18 + legA, 0, '#1f2230', 3.5);
    line(c, -8, -18, -7 - legA, 0, '#1f2230', 3.5);
    line(c, 12, -18, 13 + legA, 0, '#1f2230', 3.5);
    line(c, 20, -18, 21 - legA, 0, '#1f2230', 3.5);
    c.save(); c.translate(0, br);
    poly(c, [[-26, -24], [-36, -34 + br * 2], [-24, -30]], '#363c58', '#a4aee0', 1);
    ell(c, 0, -24, 26, 10, 0, '#363c58', '#a4aee0', 1.4);
    poly(c, [[16, -34], [38, -28], [40, -22], [20, -16]], '#363c58', '#a4aee0', 1.4);
    poly(c, [[18, -34], [20, -44], [25, -33]], '#363c58', '#a4aee0', 1);
    circ(c, 29, -29, 1.5, '#ffe06a');
    glowDot(c, 29, -29, 6, '#ffd04a', 0.9);
    c.restore();
  };
})();
