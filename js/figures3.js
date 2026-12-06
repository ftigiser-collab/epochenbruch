'use strict';
/* =========================================================
   EPOCHENBRUCH – Gegnerfiguren Akt 2–5
   ========================================================= */
(() => {
  const { fc, poly, circ, ell, rrect, line, glowDot, emit } = FIG._h;
  const R = Math.random;
  const sd = e => e.seed || 0;
  function prop(c, x, y, w, t, col) {
    const k = Math.abs(Math.sin(t * 40));
    line(c, x - w * k, y, x + w * k, y, col, 1.6);
  }
  function legs(c, col, s, spread = 6, h = 30) {
    poly(c, [[-spread - 4, -h], [-spread + 4, -h], [-spread + 3, -4], [-spread - 5, -4]], col, s);
    poly(c, [[spread - 4, -h], [spread + 4, -h], [spread + 5, -4], [spread - 3, -4]], col, s);
  }

  /* ---------------- STEAMPUNK ---------------- */
  FIG.splicer = (c, e, t) => {
    const br = Math.sin(t * 3 + sd(e)) * 1.4;
    legs(c, '#3a2a2a', '#8a6a5a', 6, 34);
    c.save(); c.translate(0, br); c.rotate(Math.sin(t * 1.7 + sd(e)) * 0.04);
    poly(c, [[-11, -66], [11, -66], [10, -32], [-10, -32]], '#4a3a4a', '#a08aa0', 1.3);
    poly(c, [[-8, -66], [8, -66], [6, -40], [-6, -40]], '#d8d0c0', null);
    line(c, -4, -60, 4, -48, '#8a1a1a', 2);
    // Haken-Arm
    line(c, 8, -62, 20 + (e.atk || 0) * 8, -50, '#4a3a4a', 4);
    c.beginPath(); c.arc(24 + (e.atk || 0) * 8, -50, 6, -1.2, 2.4);
    c.strokeStyle = fc('#c0c0c8'); c.lineWidth = 2.4; c.stroke();
    // Maske
    ell(c, 2, -76, 9, 11, 0, '#e8e0cc', '#ffffff', 1.2);
    poly(c, [[-2, -78], [3, -79], [2, -76]], '#1a1010', null);
    poly(c, [[5, -79], [10, -78], [7, -75]], '#1a1010', null);
    glowDot(c, 7, -77, 7, '#ff6a40', 0.8);
    line(c, -1, -70, 8, -71, '#8a1a1a', 1.2);
    poly(c, [[-8, -86], [12, -86], [14, -82], [-10, -82]], '#2a1a1a', null);
    c.restore();
  };
  FIG.firesplicer = (c, e, t) => {
    const br = Math.sin(t * 2.5 + sd(e)) * 1.2;
    legs(c, '#2a2020', '#7a5a4a', 6, 34);
    c.save(); c.translate(0, br);
    poly(c, [[-12, -68], [12, -68], [14, -30], [-14, -30]], '#3a2018', '#ff8a4a', 1.4);
    ell(c, 2, -78, 9, 11, 0, '#d8c8a8', '#ffe0b0', 1.2);
    poly(c, [[-4, -82], [10, -82], [8, -78], [-2, -78]], '#1a0a0a', null);
    glowDot(c, 4, -80, 9, '#ff6a20', 0.9);
    // Feuerhand
    line(c, 8, -60, 20, -54, '#3a2018', 4);
    glowDot(c, 22, -54, 18 + Math.sin(t * 8) * 3, '#ff6a20', 0.9);
    if (R() < 0.5) emit(c, 22, -56, { vy: -70, vx: (R() - 0.5) * 30, life: 0.5, size: 2.4 * FX.S.u, color: R() < 0.5 ? '#ff8a3a' : '#ffd27a', type: 'glow', drag: 1 });
    c.restore();
  };
  FIG.secdrone = (c, e, t) => {
    const hov = Math.sin(t * 3 + sd(e)) * 4 - 26;
    c.save(); c.translate(0, hov);
    line(c, 0, -60, 0, -66, '#8a6a3a', 2);
    prop(c, 0, -67, 18, t, '#e0c090');
    ell(c, 0, -44, 15, 13, 0, '#8a6a3a', '#e0b070', 1.5);
    rrect(c, -18, -46, 36, 5, 2, '#5a4220', '#d0a060', 1);
    circ(c, 8, -42, 5, '#1a1008', '#ffd27a', 1.2);
    glowDot(c, 8, -42, 12, '#ffd24a', 0.9);
    rrect(c, 2, -32, 16, 4, 1, '#4a4a52', '#a0a0b0', 1);
    c.restore();
  };
  FIG.turret = (c, e, t) => {
    line(c, -14, 0, -2, -24, '#4a3a2a', 3); line(c, 14, 0, 2, -24, '#4a3a2a', 3); line(c, 0, 0, 0, -24, '#4a3a2a', 3);
    c.save(); c.translate(0, -34); c.rotate(Math.sin(t * 0.8 + sd(e)) * 0.08);
    ell(c, 0, 0, 16, 13, 0, '#7a5a30', '#e0b070', 1.6);
    rrect(c, 6, -6, 26, 5, 1, '#4a4a52', '#c0c0d0', 1);
    rrect(c, 6, 1, 26, 5, 1, '#4a4a52', '#c0c0d0', 1);
    circ(c, 0, -2, 5, '#1a1008', '#ffb060', 1.2);
    glowDot(c, 0, -2, 12, '#ff6a20', 0.85);
    c.restore();
  };
  FIG.rustgiant = (c, e, t) => {
    const br = Math.sin(t * 1.6 + sd(e)) * 1.4;
    rrect(c, -20, -38, 15, 34, 5, '#4a3020', '#a06040', 1.3);
    rrect(c, 5, -38, 15, 34, 5, '#54362a', '#a06040', 1.3);
    rrect(c, -24, -8, 21, 8, 2, '#2a2018', '#7a5a4a', 1);
    rrect(c, 3, -8, 21, 8, 2, '#2a2018', '#7a5a4a', 1);
    c.save(); c.translate(0, br);
    rrect(c, -36, -96, 12, 40, 5, '#5a4a40', '#a08070', 1.2);
    ell(c, 0, -66, 27, 30, 0, '#6a4428', '#c0784a', 1.8);
    for (let i = 0; i < 7; i++) circ(c, -20 + i * 6.6, -50 + Math.abs(i - 3) * 2, 1.4, '#d09060', null);
    // Bohrer-Arm
    c.save(); c.translate(20, -70); c.rotate(1.3 + (e.atk || 0) * 0.4);
    rrect(c, -6, -16, 12, 20, 3, '#5a3a20', '#c0784a', 1.2);
    poly(c, [[-8, -16], [8, -16], [0, -50]], '#7a6a5a', '#e0d0c0', 1.3);
    for (let i = 0; i < 4; i++) { const k = (i / 4 + t * 0.9) % 1; line(c, -8 * (1 - k), -16 - k * 30, 8 * (1 - k), -20 - k * 30, '#e0d0c0', 1); }
    c.restore();
    circ(c, 4, -104, 17, '#6a4428', '#c0784a', 1.6);
    circ(c, 14, -104, 7, '#200a08', '#e0a070', 1.4);
    glowDot(c, 14, -104, 16, '#ff3020', 0.95);
    c.restore();
  };
  FIG.automaton = (c, e, t) => {
    const br = Math.sin(t * 1.4 + sd(e)) * 1.2;
    rrect(c, -18, -40, 12, 36, 3, '#3a4a50', '#9fd8e8', 1.2);
    rrect(c, 6, -40, 12, 36, 3, '#3a4a50', '#9fd8e8', 1.2);
    c.save(); c.translate(0, br);
    rrect(c, -26, -104, 52, 64, 8, '#4a5a60', '#bfe8f0', 1.8);
    rrect(c, -14, -92, 28, 28, 4, '#1a2a30', '#9fe8ff', 1.2);
    const p = 0.6 + Math.sin(t * 4) * 0.3;
    glowDot(c, 0, -78, 26 * p, '#6ad8ff', 0.8);
    for (let i = 0; i < 3; i++) rrect(c, -30 + i * 0, -100 + i * 18, 6, 12, 2, '#6a6a72', '#c0c0d0', 1);
    rrect(c, -8, -126, 16, 6, 2, '#6a6a72', '#c0c0d0', 1);
    rrect(c, -4, -132, 8, 6, 1, '#4a4a52', null);
    if (R() < 0.3) emit(c, 0, -134, { vy: -50, vx: (R() - 0.5) * 20, life: 1.2, size: 6 * FX.S.u, grow: 10 * FX.S.u, color: '#c8d8e0', type: 'smoke', alpha: 0.35 });
    // Kolbenarme
    const pa = e.atk || 0;
    rrect(c, 24, -98, 12, 30, 3, '#4a5a60', '#bfe8f0', 1.2);
    rrect(c, 26, -68 + pa * 10, 8, 24, 2, '#c0c8d0', '#ffffff', 1);
    rrect(c, 22, -46 + pa * 10, 16, 14, 4, '#4a5a60', '#bfe8f0', 1.2);
    c.restore();
  };
  FIG.chancellor = (c, e, t) => {
    const br = Math.sin(t * 1.2) * 1.5;
    // Mech-Beine
    rrect(c, -30, -48, 18, 44, 5, '#6a4a20', '#e0b060', 1.4);
    rrect(c, 12, -48, 18, 44, 5, '#6a4a20', '#e0b060', 1.4);
    rrect(c, -36, -8, 30, 8, 3, '#3a2a14', '#a08040', 1);
    rrect(c, 6, -8, 30, 8, 3, '#3a2a14', '#a08040', 1);
    c.save(); c.translate(0, br);
    // Orgelpfeifen
    for (let i = 0; i < 5; i++) {
      rrect(c, -40 + i * 7, -150 + i * 4, 6, 60 - i * 4, 2, '#8a6a2a', '#ffd27a', 1);
      if (R() < 0.06) emit(c, -37 + i * 7, -150 + i * 4, { vy: -60, life: 1.4, size: 6 * FX.S.u, grow: 12 * FX.S.u, color: '#d0d0c8', type: 'smoke', alpha: 0.3 });
    }
    rrect(c, -40, -110, 80, 66, 12, '#7a5a24', '#ffd27a', 2);
    for (let i = 0; i < 9; i++) circ(c, -34 + i * 8.5, -50, 1.6, '#ffe0a0', null);
    // Glaskuppel mit Kanzler
    c.save(); c.globalAlpha *= 0.85;
    circ(c, 0, -128, 24, '#0a2a2a', '#9fe8ff', 2);
    c.restore();
    circ(c, 0, -126, 7, '#d8b898', null);
    poly(c, [[-9, -118], [9, -118], [8, -104], [-8, -104]], '#1a1a22', null);
    line(c, -3, -125, 3, -125, '#1a1a22', 1.2);
    glowDot(c, -6, -138, 12, '#bff0ff', 0.4);
    // Arme
    rrect(c, -58, -104, 18, 46, 5, '#6a4a20', '#e0b060', 1.4);
    rrect(c, 40, -104, 18, 46, 5, '#6a4a20', '#e0b060', 1.4);
    rrect(c, 40 + (e.atk || 0) * 10, -62, 22, 20, 5, '#5a3a14', '#ffd27a', 1.4);
    glowDot(c, 0, -76, 24, '#ffcf6a', 0.5 + Math.sin(t * 3) * 0.2);
    c.restore();
  };

  /* ---------------- MODERN WARFARE ---------------- */
  function soldier(c, e, t, col, colS, gun) {
    const br = Math.sin(t * 2.4 + sd(e)) * 1;
    legs(c, col, colS, 6, 32);
    // Knieschoner und Stiefel
    rrect(c, -13, -20, 9, 6, 2, '#2a2e22', null); rrect(c, 3, -20, 9, 6, 2, '#2a2e22', null);
    rrect(c, -14, -7, 12, 7, 2, '#1a1a16', '#4a4a3a', 0.8); rrect(c, 2, -7, 13, 7, 2, '#1a1a16', '#4a4a3a', 0.8);
    c.save(); c.translate(0, br);
    // Rucksack
    rrect(c, -19, -66, 10, 26, 3, '#3a3a2a', '#6a6a50', 1);
    line(c, -14, -64, -16, -72, '#6a6a50', 1.2);
    poly(c, [[-11, -66], [11, -66], [10, -32], [-10, -32]], col, colS, 1.3);
    // Weste mit Taschen und Gurt
    poly(c, [[-9, -64], [9, -64], [8, -40], [-8, -40]], '#2e3226', null);
    for (let i = 0; i < 3; i++) rrect(c, -8 + i * 6, -48, 4.5, 7, 1, '#2a2e22', '#4a5040', 0.6);
    line(c, -9, -64, 8, -42, '#1e2018', 2);
    rrect(c, -10, -36, 20, 4, 1, '#1e2018', '#5a5a40', 0.6);
    circ(c, 2, -74, 8, '#a88a70', null);
    line(c, 6, -70, 10, -70, '#6a4a3a', 1);
    // Helm mit Nachtsichtbrille
    rrect(c, -8, -86, 19, 10, 5, col, colS, 1.3);
    rrect(c, -9, -79, 21, 2.5, 1, '#2a2e22', null);
    rrect(c, 0, -78, 10, 4, 1.5, '#101418', null);
    rrect(c, 2, -89, 7, 4, 1.5, '#1a1c16', '#5a5a40', 0.6);
    glowDot(c, 6, -76, 5, '#ff4030', 0.7);
    gun(c);
    c.restore();
  }
  FIG.rifleman = (c, e, t) => soldier(c, e, t, '#3a3e30', '#8a9070', g => {
    rrect(g, 0, -60, 34, 4, 1, '#1a1a16', '#6a6a5a', 1);
    rrect(g, 8, -57, 6, 8, 1, '#1a1a16', null);
    rrect(g, -4, -60, 8, 6, 1, '#2a2a22', null);
    if (e.atk) glowDot(g, 36, -58, 14, '#ffd27a', e.atk);
  });
  FIG.grenadier = (c, e, t) => soldier(c, e, t, '#4a4030', '#b09070', g => {
    rrect(g, 0, -60, 24, 7, 2, '#2a2a22', '#7a7a6a', 1);
    circ(g, 24, -57, 5, '#3a3a2a', '#a0a080', 1);
    for (let i = 0; i < 3; i++) circ(g, -6 + i * 6, -38, 2.4, '#5a6040', '#a0a080', 0.8);
  });
  FIG.dog = (c, e, t) => {
    const br = Math.sin(t * 6 + sd(e)) * 1;
    const legA = Math.sin(t * 7 + sd(e)) * 2;
    line(c, -16, -18, -18 + legA, 0, '#3a2a1a', 3.5); line(c, -8, -18, -7 - legA, 0, '#3a2a1a', 3.5);
    line(c, 12, -18, 13 + legA, 0, '#3a2a1a', 3.5); line(c, 20, -18, 21 - legA, 0, '#3a2a1a', 3.5);
    c.save(); c.translate(0, br);
    ell(c, 0, -24, 25, 10, 0, '#5a4028', '#c8a070', 1.4);
    rrect(c, -10, -32, 22, 14, 3, '#2a3020', '#7a8a60', 1);
    poly(c, [[16, -34], [38, -28], [40, -22], [20, -16]], '#5a4028', '#c8a070', 1.4);
    poly(c, [[18, -34], [21, -44], [25, -33]], '#5a4028', '#c8a070', 1);
    circ(c, 30, -29, 1.5, '#ff6a4a'); glowDot(c, 30, -29, 6, '#ff4a2a', 0.8);
    c.restore();
  };
  FIG.kamikaze = (c, e, t) => {
    const hov = Math.sin(t * 5 + sd(e)) * 3 - 28;
    c.save(); c.translate(0, hov);
    line(c, -16, -46, 16, -46, '#3a3a3a', 2);
    prop(c, -16, -50, 9, t, '#c0c0c0'); prop(c, 16, -50, 9, t + 1, '#c0c0c0');
    rrect(c, -8, -48, 16, 12, 3, '#3a3e34', '#a0a890', 1.3);
    rrect(c, -5, -36, 10, 8, 2, '#8a3a1a', '#ff8a4a', 1);
    const bl = Math.sin(t * 10) > 0;
    glowDot(c, 0, -32, 10, '#ff3020', bl ? 1 : 0.3);
    c.restore();
  };
  FIG.juggernaut = (c, e, t) => {
    const br = Math.sin(t * 1.6 + sd(e)) * 1.2;
    rrect(c, -18, -40, 14, 36, 4, '#2a2e2a', '#80887a', 1.3);
    rrect(c, 4, -40, 14, 36, 4, '#2a2e2a', '#80887a', 1.3);
    c.save(); c.translate(0, br);
    rrect(c, -24, -100, 48, 62, 10, '#3a3e36', '#a0a890', 1.8);
    for (let i = 0; i < 4; i++) rrect(c, -20 + i * 10, -84, 8, 20, 2, '#2a2e26', '#80887a', 1);
    rrect(c, -14, -122, 28, 24, 8, '#3a3e36', '#a0a890', 1.6);
    rrect(c, -4, -114, 16, 6, 2, '#100c08', null);
    glowDot(c, 4, -111, 10, '#ff3020', 0.9);
    // Minigun
    rrect(c, 12, -76, 38, 12, 3, '#1a1a1a', '#808080', 1.3);
    const sp = t * (e.atk ? 40 : 4);
    for (let i = 0; i < 3; i++) line(c, 30, -73 + ((i * 3 + sp) % 9), 52, -73 + ((i * 3 + sp) % 9), '#a0a0a0', 1);
    if (e.atk) glowDot(c, 54, -70, 18, '#ffd27a', e.atk);
    c.restore();
  };
  FIG.gunship = (c, e, t) => {
    const hov = Math.sin(t * 1.8) * 5 - 34;
    c.save(); c.translate(0, hov); c.rotate(-0.06);
    // Rotor
    const k = Math.abs(Math.sin(t * 30));
    line(c, -60 * k, -98, 60 * k, -98, '#c0c0c0', 2);
    c.save(); c.globalAlpha *= 0.25; ell(c, 0, -98, 60, 4, 0, '#c0c0c0', null); c.restore();
    line(c, 0, -98, 0, -88, '#3a3a3a', 3);
    // Rumpf
    ell(c, 0, -70, 34, 18, 0, '#3a3e34', '#a0a890', 1.8);
    poly(c, [[-30, -72], [-72, -78], [-74, -68], [-30, -64]], '#3a3e34', '#a0a890', 1.4);
    rrect(c, -78, -90, 8, 22, 2, '#3a3e34', '#a0a890', 1);
    ell(c, 20, -74, 12, 9, 0, '#1a3040', '#8fd8ff', 1.3);
    glowDot(c, 22, -76, 10, '#8fd8ff', 0.5);
    rrect(c, -14, -56, 30, 6, 2, '#2a2e26', '#80887a', 1);
    for (let i = 0; i < 3; i++) circ(c, -10 + i * 10, -48, 3, '#5a3a1a', '#ff8a4a', 1);
    // Suchscheinwerfer
    glowDot(c, 32, -62, 12, '#ffffe0', 0.9);
    c.restore();
  };
  FIG.tank = (c, e, t) => {
    const rec = e.atk || 0;
    // Ketten
    rrect(c, -62, -26, 124, 26, 13, '#1e201a', '#80887a', 1.8);
    for (let i = 0; i < 7; i++) circ(c, -48 + i * 16, -13, 7, '#2a2e26', '#a0a890', 1.2);
    // Wanne
    poly(c, [[-58, -26], [58, -26], [50, -50], [-54, -50]], '#3e4434', '#b0b898', 1.8);
    // Turm
    c.save(); c.translate(-4, -50);
    poly(c, [[-34, 0], [30, 0], [24, -26], [-28, -26]], '#4a5040', '#c0c8a8', 1.8);
    rrect(c, 22 - rec * 8, -18, 64, 8, 2, '#3a3e34', '#b0b898', 1.4);
    rrect(c, 80 - rec * 8, -20, 10, 12, 2, '#2a2e26', '#a0a890', 1);
    rrect(c, -14, -36, 18, 10, 3, '#3a3e34', '#b0b898', 1.2);
    glowDot(c, 10, -14, 8, '#ff4020', 0.6);
    if (rec > 0.2) glowDot(c, 94, -14, 40 * rec, '#ffb040', rec);
    c.restore();
    if (R() < 0.08) emit(c, -50, -50, { vy: -40, vx: -20, life: 1.6, size: 8 * FX.S.u, grow: 14 * FX.S.u, color: '#3a3a36', type: 'smoke', alpha: 0.35 });
  };

  /* ---------------- CYBERPUNK ---------------- */
  FIG.ganger = (c, e, t) => {
    const br = Math.sin(t * 2.8 + sd(e)) * 1.2;
    legs(c, '#1a1a2a', '#6a6aa0', 6, 32);
    c.save(); c.translate(0, br);
    poly(c, [[-12, -66], [12, -66], [11, -32], [-11, -32]], '#2a1a3a', '#ff4fd0', 1.4);
    line(c, -12, -62, -12, -40, '#ffcf4a', 1.4);
    circ(c, 2, -74, 8, '#c8987a', null);
    poly(c, [[-2, -82], [2, -96], [6, -82]], '#ff4fd0', null);
    glowDot(c, 2, -90, 8, '#ff4fd0', 0.6);
    rrect(c, 0, -77, 10, 3, 1, '#4ff0ff', null);
    glowDot(c, 5, -76, 8, '#4ff0ff', 0.8);
    line(c, 8, -60, 20, -56, '#2a1a3a', 3.5);
    rrect(c, 18, -60, 14, 6, 1, '#1a1a1a', '#a0a0b0', 1);
    if (e.atk) glowDot(c, 34, -57, 12, '#ffd27a', e.atk);
    c.restore();
  };
  FIG.netrunner = (c, e, t) => {
    const br = Math.sin(t * 2 + sd(e)) * 1.4;
    c.save(); c.translate(0, br * 0.5);
    poly(c, [[-15, 0], [15, 0], [9, -62], [-9, -62]], '#141428', '#4ff0ff', 1.3);
    for (let i = 0; i < 3; i++) line(c, -6, -50 + i * 12, 6, -50 + i * 12, '#4ff0ff', 0.8);
    poly(c, [[-10, -60], [10, -60], [8, -80], [0, -86], [-8, -80]], '#1a1a34', '#6af0ff', 1.3);
    rrect(c, -3, -76, 12, 4, 1, '#ff4fd0', null);
    glowDot(c, 3, -74, 10, '#ff4fd0', 0.9);
    // Holo-Interface
    c.save(); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = `rgba(80,240,255,${0.5 + Math.sin(t * 6) * 0.2})`; c.lineWidth = 1;
    c.strokeRect(14, -66, 16, 12);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(16, -63 + i * 3); c.lineTo(16 + R() * 12, -63 + i * 3); c.stroke(); }
    c.restore();
    glowDot(c, 22, -60, 16, '#4ff0ff', 0.4);
    c.restore();
  };
  FIG.cyberdrone = (c, e, t) => {
    const hov = Math.sin(t * 2.6 + sd(e)) * 5 - 30;
    c.save(); c.translate(0, hov);
    poly(c, [[-18, -46], [18, -46], [10, -34], [-10, -34]], '#2a2a3a', '#ff3fb4', 1.5);
    poly(c, [[-22, -50], [-12, -46], [-14, -42]], '#2a2a3a', '#ff3fb4', 1);
    poly(c, [[22, -50], [12, -46], [14, -42]], '#2a2a3a', '#ff3fb4', 1);
    circ(c, 6, -40, 4, '#1a0a14', '#ff3fb4', 1.2);
    glowDot(c, 6, -40, 12, '#ff3fb4', 0.9);
    glowDot(c, 0, -30, 14, '#4ff0ff', 0.5 + Math.sin(t * 15) * 0.2);
    c.restore();
  };
  FIG.bladerunner = (c, e, t) => {
    const br = Math.sin(t * 3 + sd(e)) * 1.2;
    legs(c, '#1a2a1a', '#6aa06a', 6, 34);
    c.save(); c.translate(0, br); c.rotate(0.06);
    poly(c, [[-10, -68], [10, -68], [9, -32], [-9, -32]], '#1a2a1a', '#a0ff6a', 1.3);
    rrect(c, -7, -88, 16, 18, 6, '#2a3a2a', '#c0ffa0', 1.3);
    line(c, -2, -80, 9, -80, '#a0ff6a', 2);
    glowDot(c, 4, -80, 9, '#a0ff6a', 0.9);
    // Mantis-Klingen
    const a = e.atk || 0;
    poly(c, [[8, -62], [32 + a * 6, -76 + a * 10], [10, -56]], '#c0ffd0', '#ffffff', 1);
    poly(c, [[6, -52], [30 + a * 6, -40 + a * 10], [8, -48]], '#c0ffd0', '#ffffff', 1);
    glowDot(c, 24, -66, 14, '#a0ff6a', 0.5);
    c.restore();
  };
  FIG.psycho = (c, e, t) => {
    const j = (R() - 0.5) * 1.6;
    const br = Math.sin(t * 4 + sd(e)) * 1.6;
    legs(c, '#2a1a1a', '#a06060', 8, 38);
    c.save(); c.translate(j, br);
    poly(c, [[-18, -90], [18, -90], [14, -38], [-14, -38]], '#3a1a1e', '#ff4050', 1.6);
    for (let i = 0; i < 4; i++) line(c, -12 + i * 7, -84, -10 + i * 7, -44, '#8a8a9a', 1.4);
    glowDot(c, 0, -64, 18, '#ff2030', 0.5 + R() * 0.3);
    rrect(c, -10, -112, 22, 22, 6, '#4a2a2e', '#ff6070', 1.4);
    circ(c, 6, -102, 2.4, '#ff2030'); glowDot(c, 6, -102, 10, '#ff2030', 1);
    circ(c, -2, -102, 2.4, '#ff2030'); glowDot(c, -2, -102, 10, '#ff2030', 1);
    // Klingenarme
    const a = e.atk || 0;
    line(c, 14, -84, 26, -66, '#4a2a2e', 6);
    poly(c, [[24, -70], [48 + a * 8, -86], [28, -62]], '#e0e0f0', '#ffffff', 1);
    line(c, -14, -84, -22, -62, '#4a2a2e', 6);
    poly(c, [[-22, -66], [-12, -40], [-18, -64]], '#e0e0f0', '#ffffff', 1);
    if (R() < 0.15) emit(c, 0, -64, { vx: (R() - 0.5) * 80, vy: (R() - 0.5) * 80, life: 0.3, size: 2 * FX.S.u, color: '#ff4050', type: 'spark' });
    c.restore();
  };
  FIG.mech = (c, e, t) => {
    const br = Math.sin(t * 1.4 + sd(e)) * 1.4;
    poly(c, [[-30, -50], [-16, -50], [-12, -4], [-34, -4]], '#3a3a2a', '#ffcf4a', 1.5);
    poly(c, [[16, -50], [30, -50], [34, -4], [12, -4]], '#3a3a2a', '#ffcf4a', 1.5);
    c.save(); c.translate(0, br);
    rrect(c, -34, -108, 68, 60, 10, '#4a4a36', '#ffe08a', 2);
    for (let i = 0; i < 5; i++) line(c, -26 + i * 13, -60, -20 + i * 13, -52, '#1a1a10', 3);
    rrect(c, -10, -104, 30, 14, 4, '#101008', '#ffcf4a', 1.2);
    glowDot(c, 6, -97, 16, '#ff3020', 0.9);
    // Raketenkapsel
    rrect(c, -50, -116, 20, 26, 3, '#3a3a2a', '#ffcf4a', 1.3);
    for (let i = 0; i < 4; i++) circ(c, -44 + (i % 2) * 8, -108 + Math.floor(i / 2) * 9, 2.6, '#8a2a1a', '#ff8a4a', 0.8);
    // Arm
    rrect(c, 34, -100, 16, 40, 5, '#4a4a36', '#ffe08a', 1.4);
    rrect(c, 34 + (e.atk || 0) * 8, -60, 22, 24, 6, '#3a3a2a', '#ffcf4a', 1.4);
    c.restore();
  };
  FIG.exec = (c, e, t) => {
    const hov = Math.sin(t * 1.5) * 3;
    legs(c, '#1a1a24', '#8a8aa8', 7, 44);
    c.save(); c.translate(0, hov * 0.3);
    // Mantel
    poly(c, [[-20, -110], [20, -110], [26, -24], [-26, -24]], '#141420', '#ff3fb4', 1.6);
    poly(c, [[-8, -110], [8, -110], [4, -60], [-4, -60]], '#e0e0e8', null);
    line(c, 0, -106, 0, -66, '#ff3fb4', 2);
    // Schultern
    rrect(c, -30, -116, 20, 12, 4, '#2a2a3a', '#ff6fd0', 1.3);
    rrect(c, 10, -116, 20, 12, 4, '#2a2a3a', '#ff6fd0', 1.3);
    // Kopf
    rrect(c, -9, -138, 20, 24, 7, '#d8c0b0', null);
    rrect(c, -9, -142, 20, 8, 3, '#101018', null);
    rrect(c, -4, -130, 16, 5, 2, '#101018', '#4ff0ff', 1);
    glowDot(c, 4, -128, 10, '#4ff0ff', 0.9);
    // Monodraht
    const a = e.atk || 0;
    c.save(); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = `rgba(255,80,200,${0.6 + a * 0.4})`; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(20, -76);
    for (let i = 1; i <= 10; i++) c.lineTo(20 + i * (5 + a * 4), -76 + Math.sin(t * 6 + i) * (4 + a * 8));
    c.stroke(); c.restore();
    // Drohnen
    for (let i = 0; i < 2; i++) {
      const ang = t * 1.4 + i * Math.PI;
      const x = Math.cos(ang) * 40, y = -126 + Math.sin(ang * 2) * 6;
      ell(c, x, y, 7, 3, 0, '#2a2a3a', '#ff3fb4', 1);
      glowDot(c, x, y, 10, '#ff3fb4', 0.7);
    }
    c.restore();
  };

  /* ---------------- SCI-FI ---------------- */
  FIG.xdrone = (c, e, t) => {
    const br = Math.sin(t * 5 + sd(e)) * 1.2;
    for (let i = 0; i < 3; i++) {
      const a = Math.sin(t * 7 + i + sd(e)) * 2;
      line(c, -14 + i * 9, -20, -20 + i * 10 + a, 0, '#2a3a1a', 2.4);
    }
    c.save(); c.translate(0, br);
    ell(c, -4, -28, 20, 11, -0.1, '#2a3a1a', '#9aff4a', 1.5);
    for (let i = 0; i < 3; i++) line(c, -18 + i * 9, -34, -16 + i * 9, -22, '#5a8a2a', 1.2);
    ell(c, 18, -36, 10, 8, -0.4, '#3a4a2a', '#b0ff6a', 1.4);
    glowDot(c, 23, -38, 8, '#d0ff4a', 0.9);
    const a = e.atk || 0;
    poly(c, [[22, -30], [38 + a * 6, -24], [24, -26]], '#d0ffb0', null);
    poly(c, [[-22, -32], [-34, -48], [-20, -36]], '#3a4a2a', '#9aff4a', 1);
    c.restore();
  };
  FIG.synth = (c, e, t) => {
    const br = Math.sin(t * 2.2 + sd(e)) * 1;
    legs(c, '#c8d0dc', '#ffffff', 6, 34);
    c.save(); c.translate(0, br);
    poly(c, [[-11, -70], [11, -70], [9, -34], [-9, -34]], '#d8e0ec', '#ffffff', 1.4);
    line(c, 0, -66, 0, -40, '#46b8ff', 1.6);
    glowDot(c, 0, -56, 10, '#46b8ff', 0.6);
    ell(c, 2, -80, 8, 10, 0, '#e8eef6', '#ffffff', 1.3);
    line(c, -2, -81, 8, -81, '#46b8ff', 2);
    glowDot(c, 4, -81, 10, '#46b8ff', 0.9);
    rrect(c, 4, -62, 28, 5, 2, '#5a6478', '#bfe8ff', 1);
    glowDot(c, 30, -60, 6, '#46b8ff', 0.8);
    if (e.atk) glowDot(c, 34, -60, 16, '#8fd8ff', e.atk);
    c.restore();
  };
  FIG.spore = (c, e, t) => {
    const hov = Math.sin(t * 1.6 + sd(e)) * 6 - 26;
    c.save(); c.translate(0, hov);
    const p = 1 + Math.sin(t * 3 + sd(e)) * 0.06;
    ell(c, 0, -46, 18 * p, 20 * p, 0, '#4a5a1a', '#d0ff6a', 1.5);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + t * 0.5;
      circ(c, Math.cos(a) * 11, -46 + Math.sin(a) * 12, 3, '#8aaa2a', null);
      glowDot(c, Math.cos(a) * 11, -46 + Math.sin(a) * 12, 7, '#d0ff6a', 0.5);
    }
    for (let i = 0; i < 4; i++) line(c, -9 + i * 6, -28, -10 + i * 6 + Math.sin(t * 3 + i) * 3, -14, '#6a8a2a', 1.4);
    if (R() < 0.12) emit(c, (R() - 0.5) * 20, -30, { vy: 20, vx: (R() - 0.5) * 20, life: 1.4, size: 1.8 * FX.S.u, color: '#d0ff6a', type: 'glow' });
    c.restore();
  };
  FIG.hound = (c, e, t) => {
    const br = Math.sin(t * 4 + sd(e)) * 1.2;
    const legA = Math.sin(t * 6 + sd(e)) * 2.5;
    line(c, -20, -22, -24 + legA, 0, '#2a3a1a', 3.5); line(c, -10, -22, -8 - legA, 0, '#2a3a1a', 3.5);
    line(c, 14, -22, 16 + legA, 0, '#2a3a1a', 3.5); line(c, 24, -22, 26 - legA, 0, '#2a3a1a', 3.5);
    c.save(); c.translate(0, br);
    ell(c, 0, -30, 28, 11, 0.05, '#2a3a1a', '#b0ff6a', 1.5);
    for (let i = 0; i < 4; i++) poly(c, [[-18 + i * 9, -38], [-14 + i * 9, -50], [-11 + i * 9, -38]], '#3a4a2a', '#b0ff6a', 0.8);
    poly(c, [[20, -38], [46, -34], [44, -26], [22, -22]], '#2a3a1a', '#b0ff6a', 1.4);
    poly(c, [[30, -30], [46, -28], [34, -26]], '#d0ffb0', null);
    glowDot(c, 36, -35, 8, '#d0ff4a', 0.9);
    poly(c, [[-26, -32], [-44, -46], [-28, -28]], '#2a3a1a', '#b0ff6a', 1);
    c.restore();
  };
  FIG.brute = (c, e, t) => {
    const br = Math.sin(t * 1.5 + sd(e)) * 1.4;
    rrect(c, -26, -44, 18, 40, 6, '#2a3a1a', '#8acc4a', 1.4);
    rrect(c, 8, -44, 18, 40, 6, '#2a3a1a', '#8acc4a', 1.4);
    c.save(); c.translate(0, br);
    ell(c, 0, -80, 34, 38, 0, '#2e4220', '#9aff4a', 1.8);
    for (let i = 0; i < 5; i++) poly(c, [[-26 + i * 12, -108], [-20 + i * 12, -128], [-14 + i * 12, -108]], '#3a5a2a', '#c0ff8a', 1);
    for (let i = 0; i < 3; i++) glowDot(c, -12 + i * 12, -78, 10, '#9aff4a', 0.4 + Math.sin(t * 3 + i) * 0.2);
    // Riesenarm
    const a = e.atk || 0;
    c.save(); c.translate(24, -92); c.rotate(0.9 + a * 0.6);
    ell(c, 0, 18, 12, 22, 0, '#2e4220', '#9aff4a', 1.5);
    poly(c, [[-10, 36], [10, 36], [4, 56], [-4, 56]], '#c8ffb0', '#ffffff', 1);
    c.restore();
    ell(c, 22, -110, 12, 9, -0.3, '#3a5a2a', '#c0ff8a', 1.3);
    glowDot(c, 28, -112, 10, '#d0ff4a', 1);
    c.restore();
  };
  FIG.warden = (c, e, t) => {
    const hov = Math.sin(t * 1.3 + sd(e)) * 5 - 18;
    c.save(); c.translate(0, hov);
    poly(c, [[-14, -40], [14, -40], [6, -6], [-6, -6]], '#c8d4e4', '#ffffff', 1.4);
    glowDot(c, 0, -4, 18, '#46b8ff', 0.6 + Math.sin(t * 12) * 0.15);
    rrect(c, -22, -100, 44, 60, 12, '#d8e0ec', '#ffffff', 1.8);
    circ(c, 0, -70, 12, '#0a1a2a', '#8fd8ff', 1.5);
    glowDot(c, 0, -70, 26, '#46b8ff', 0.9);
    for (let i = 0; i < 4; i++) {
      const a = t * 1.6 + i * Math.PI / 2;
      const x = Math.cos(a) * 34, y = -70 + Math.sin(a) * 34;
      rrect(c, x - 5, y - 5, 10, 10, 2, '#c8d4e4', '#8fd8ff', 1);
      glowDot(c, x, y, 8, '#46b8ff', 0.6);
    }
    rrect(c, -10, -120, 20, 20, 6, '#e8eef6', '#ffffff', 1.4);
    line(c, -6, -110, 8, -110, '#46b8ff', 2.2);
    glowDot(c, 1, -110, 12, '#46b8ff', 0.9);
    c.restore();
  };
  FIG.queen = (c, e, t) => {
    const br = Math.sin(t * 1.2) * 2;
    // Hinterleib
    ell(c, -30, -40, 40, 26, -0.15, '#2a3a14', '#c8ff4a', 1.8);
    for (let i = 0; i < 5; i++) line(c, -60 + i * 14, -60, -56 + i * 14, -20, '#4a6a1a', 2);
    glowDot(c, -40, -40, 30, '#c8ff4a', 0.25 + Math.sin(t * 2) * 0.1);
    for (let i = 0; i < 4; i++) { const a = Math.sin(t * 3 + i) * 3; line(c, -10 + i * 10, -24, -16 + i * 12 + a, 0, '#2a3a14', 3); }
    c.save(); c.translate(0, br);
    // Oberkörper
    ell(c, 14, -96, 20, 34, 0.1, '#2e4218', '#d0ff6a', 1.8);
    // Kronenkamm
    for (let i = 0; i < 5; i++) poly(c, [[2 + i * 6, -146], [6 + i * 6, -176 + Math.abs(i - 2) * 6], [10 + i * 6, -146]], '#3a5a1a', '#e0ff8a', 1.2);
    ell(c, 22, -142, 14, 12, -0.3, '#3a5a1a', '#e0ff8a', 1.5);
    glowDot(c, 30, -144, 10, '#ffff6a', 1); glowDot(c, 22, -146, 8, '#ffff6a', 0.8);
    // Sensenarme
    const a = e.atk || 0;
    line(c, 26, -116, 46 + a * 10, -96 - a * 10, '#2e4218', 5);
    poly(c, [[46 + a * 10, -96 - a * 10], [64 + a * 14, -60], [50 + a * 10, -94 - a * 10]], '#e0ffc0', '#ffffff', 1.2);
    line(c, 4, -116, -10, -90, '#2e4218', 5);
    poly(c, [[-10, -90], [-4, -56], [-12, -88]], '#e0ffc0', '#ffffff', 1.2);
    c.restore();
  };
})();
