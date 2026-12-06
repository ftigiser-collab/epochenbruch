'use strict';
/* =========================================================
   EPOCHENBRUCH – Stufe 6: neue Gegner und zweite Bosse
   Lokales System: Füße bei y=0, Blick nach +x
   ========================================================= */
(() => {
  const { fc, poly, circ, ell, rrect, line, glowDot, emit } = FIG._h;
  const R = Math.random;
  const sd = e => e.seed || 0;
  const U = () => FX.S.u;

  /* ================= FANTASY ================= */
  FIG.harpy = (c, e, t) => {
    const hov = -58 + Math.sin(t * 3 + sd(e)) * 5;
    const fl = Math.sin(t * 9 + sd(e));
    c.save(); c.translate(0, hov);
    // hinterer Flügel
    poly(c, [[-4, -18], [-30, -40 - fl * 14], [-44, -22 - fl * 10], [-34, -12], [-40, -2 - fl * 4], [-10, -6]], '#5a3a2a', '#c08a5a', 1.1);
    // Krallenbeine
    line(c, -3, 6, -6, 22, '#c8a060', 2.2); line(c, 4, 6, 6, 22, '#c8a060', 2.2);
    for (const x of [-6, 6]) { line(c, x, 22, x + 4, 26, '#e8d8b0', 1.4); line(c, x, 22, x - 3, 26, '#e8d8b0', 1.4); }
    // Federleib
    ell(c, 0, -6, 11, 15, 0.15, '#6a4632', '#d8a070');
    for (let i = 0; i < 3; i++) poly(c, [[-8 + i * 5, 2 + i * 2], [-4 + i * 5, 12], [0 + i * 5, 3 + i * 2]], '#4a2e22', null);
    // Kopf und Haar
    poly(c, [[-6, -22], [-22, -18 + fl * 2], [-14, -10], [-4, -14]], '#2a1a24', '#7a4a6a', 1);
    circ(c, 3, -26, 8, '#d8b090', '#ffe0c0', 1);
    poly(c, [[8, -27], [15, -24], [8, -22]], '#e8b040', null);
    circ(c, 6, -28, 1.6, '#ffef6a');
    glowDot(c, 6, -28, 6, '#ffe04a', 0.9);
    // vorderer Flügel
    poly(c, [[2, -16], [24, -44 - fl * 16], [42, -30 - fl * 12], [32, -18], [40, -6 - fl * 5], [8, -4]], '#7a4e34', '#ffc080', 1.3);
    for (let i = 0; i < 3; i++) line(c, 8 + i * 3, -10, 24 + i * 6, -36 - fl * (14 - i * 3), '#a87050', 0.8);
    c.restore();
  };

  FIG.mimic = (c, e, t) => {
    const awake = e.atk ? 1 : 0.35 + Math.max(0, Math.sin(t * 1.3 + sd(e))) * 0.45;
    const lid = -0.12 - awake * 0.55;
    // Kiste
    rrect(c, -24, -30, 48, 30, 3, '#6a4220', '#c8904a', 1.6);
    for (const x of [-22, 18]) rrect(c, x, -30, 4, 30, 1, '#4a4a52', '#a8a8b8', 1);
    rrect(c, -24, -18, 48, 3, 1, '#4a4a52', null);
    // Inneres
    poly(c, [[-22, -30], [22, -30], [20, -27], [-20, -27]], '#1a0408', null);
    // Zunge
    const tg = Math.sin(t * 4 + sd(e)) * 4;
    c.beginPath(); c.moveTo(-4, -30); c.quadraticCurveTo(12, -48 - awake * 10, 26 + tg, -34 + awake * 4);
    c.strokeStyle = fc('#c83a5a'); c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
    // Deckel (scharniert hinten)
    c.save(); c.translate(-24, -30); c.rotate(lid);
    rrect(c, 0, -14, 48, 14, 6, '#7a4c26', '#d8a050', 1.6);
    for (const x of [2, 42]) rrect(c, x, -14, 4, 14, 1, '#4a4a52', '#a8a8b8', 1);
    for (let i = 0; i < 7; i++) poly(c, [[5 + i * 6, 0], [8 + i * 6, 6], [11 + i * 6, 0]], '#f0e8d0', null);
    rrect(c, 21, -9, 7, 8, 2, '#d8b040', '#ffe080', 1);
    c.restore();
    for (let i = 0; i < 7; i++) poly(c, [[-19 + i * 6, -30], [-16 + i * 6, -36], [-13 + i * 6, -30]], '#f0e8d0', null);
    // Augen im Dunkel
    glowDot(c, 2, -33 - awake * 6, 7, '#ffcf4a', awake);
    glowDot(c, 12, -34 - awake * 6, 7, '#ffcf4a', awake);
  };

  FIG.dragon = (c, e, t) => {
    const br = Math.sin(t * 1.4) * 2;
    const fl = Math.sin(t * 2.2);
    const fire = e.atk || 0;
    // hinterer Flügel
    poly(c, [[-14, -110 + br], [-46, -186 - fl * 14], [-100, -150 - fl * 10], [-84, -126], [-104, -100 - fl * 6], [-34, -86]], '#3a1410', '#a8402a', 1.4);
    // Schwanz
    c.beginPath(); c.moveTo(-26, -40);
    c.quadraticCurveTo(-70, -30 + Math.sin(t * 2) * 6, -96, -8 + Math.sin(t * 2.4) * 8);
    c.strokeStyle = fc('#5a1e14'); c.lineWidth = 12; c.lineCap = 'round'; c.stroke();
    poly(c, [[-96, -8], [-112, -20], [-104, 4]], '#7a2a1a', '#ff7a3c', 1);
    // Beine
    rrect(c, -30, -52, 16, 50, 6, '#5a1e14', '#c85a30', 1.4);
    rrect(c, 10, -52, 16, 50, 6, '#6a2418', '#d86a3a', 1.4);
    for (const x of [-30, 10]) for (let i = 0; i < 3; i++) poly(c, [[x + i * 6, -2], [x + 3 + i * 6, 4], [x + 6 + i * 6, -2]], '#f0e0c0', null);
    c.save(); c.translate(0, br);
    // Rumpf mit Glutbauch
    ell(c, -4, -82, 42, 36, -0.15, '#6a2418', '#e0683a');
    ell(c, 6, -74, 22, 24, -0.2, '#c8602a', null);
    for (let i = 0; i < 5; i++) line(c, -6 + i * 5, -94 + i * 2, 18 + i * 3, -58 + i * 2, '#ffb060', 1);
    glowDot(c, 8, -74, 40, '#ff7a2a', 0.35 + fire * 0.5 + Math.sin(t * 3) * 0.1);
    // Rückenstacheln
    for (let i = 0; i < 6; i++) poly(c, [[-40 + i * 9, -110 + i * 2], [-34 + i * 9, -126 + i * 1], [-30 + i * 9, -108 + i * 2]], '#2a0c08', '#ff7a3c', 1);
    // vorderer Flügel (nach oben und hinten geschwungen)
    poly(c, [[-4, -110], [-2, -200 - fl * 12], [-52, -184 - fl * 10], [-44, -158], [-72, -146 - fl * 6], [-24, -96]], '#5a1e14', '#ff7a3c', 1.6);
    for (let i = 0; i < 3; i++) line(c, -8 - i * 4, -106, -4 - i * 22, -194 - fl * (12 - i * 3) + i * 14, '#c85a30', 1.2);
    // Hals + Kopf
    c.beginPath(); c.moveTo(14, -104); c.quadraticCurveTo(30, -150, 48, -150);
    c.strokeStyle = fc('#6a2418'); c.lineWidth = 18; c.lineCap = 'round'; c.stroke();
    c.save(); c.translate(52, -152); c.rotate(-0.1 + fire * 0.25);
    poly(c, [[-12, -12], [20, -10], [36, -2], [30, 6], [4, 10], [-14, 8]], '#7a2a1a', '#ff8a4a', 1.4);
    poly(c, [[-6, -12], [-20, -32], [-2, -14]], '#2a0c08', '#ffb080', 1.1);
    poly(c, [[4, -12], [-2, -30], [10, -12]], '#2a0c08', '#ffb080', 1.1);
    // Kiefer
    c.save(); c.translate(0, 6); c.rotate(fire * 0.35);
    poly(c, [[-10, 0], [30, 0], [24, 8], [-8, 8]], '#5a1e14', '#e0683a', 1.2);
    c.restore();
    circ(c, 12, -4, 2.6, '#ffef8a');
    glowDot(c, 12, -4, 10, '#ffcf4a', 1);
    if (fire > 0.05) { glowDot(c, 36, 4, 30 + fire * 30, '#ff8a2a', fire); if (R() < 0.5) emit(c, 36, 4, { vx: 280 * U(), vy: (R() - 0.5) * 60 * U(), life: 0.5, size: (5 + R() * 5) * U(), grow: 18 * U(), color: R() < 0.5 ? '#ffb040' : '#ff5a20', type: 'glow' }); }
    else if (R() < 0.08) emit(c, 34, 0, { vx: 30 * U(), vy: -40 * U(), life: 1.2, size: 4 * U(), grow: 10 * U(), color: '#4a4040', type: 'smoke', alpha: 0.4 });
    c.restore();
    c.restore();
  };

  /* ================= STEAMPUNK ================= */
  FIG.clockspider = (c, e, t) => {
    const br = Math.sin(t * 5 + sd(e)) * 1.2;
    // Beine
    for (let i = 0; i < 3; i++) {
      const ph = Math.sin(t * 8 + i * 2 + sd(e)) * 3;
      for (const s of [-1, 1]) {
        const kx = s * (14 + i * 6), ky = -30 - ph * s;
        line(c, s * (4 + i * 3), -20 + br, kx, ky, '#8a6a2a', 3);
        line(c, kx, ky, s * (20 + i * 9), 0, '#c8a050', 2);
      }
    }
    c.save(); c.translate(0, br);
    ell(c, -6, -22, 16, 12, 0, '#7a5a24', '#ffd27a');
    circ(c, -6, -22, 8, null, '#c8a050', 1.2);
    c.save(); c.translate(-6, -22); c.rotate(t * 2);
    for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); rrect(c, -1.5, -10, 3, 3, 0.5, '#c8a050', null); }
    c.restore();
    // Kopf mit Linse
    circ(c, 12, -20, 8, '#5a4018', '#e0b060', 1.4);
    circ(c, 15, -20, 3.6, '#2a0808', '#ff8a6a', 1);
    glowDot(c, 15, -20, 10, '#ff4a2a', 0.9 + Math.sin(t * 6) * 0.1);
    line(c, 18, -16, 24, -10, '#e0e0e0', 1.4); line(c, 18, -24, 24, -28, '#e0e0e0', 1.4);
    if (R() < 0.04) emit(c, -10, -34, { vy: -40 * U(), life: 0.9, size: 3 * U(), grow: 6 * U(), color: '#d8d0c0', type: 'smoke', alpha: 0.3 });
    c.restore();
  };

  FIG.rivetgunner = (c, e, t) => {
    const br = Math.sin(t * 2.3 + sd(e)) * 1;
    poly(c, [[-11, -32], [-3, -32], [-4, -4], [-12, -4]], '#3a3428', '#8a7a5a');
    poly(c, [[3, -32], [11, -32], [12, -4], [4, -4]], '#433c2e', '#9a8a6a');
    rrect(c, -14, -6, 12, 6, 2, '#2a2016', null); rrect(c, 3, -6, 13, 6, 2, '#2a2016', null);
    c.save(); c.translate(0, br);
    // Drucktank auf dem Rücken
    rrect(c, -24, -74, 12, 34, 5, '#8a5a2a', '#ffb060', 1.2);
    line(c, -18, -74, -8, -86, '#6a6a6a', 2);
    // Arbeitsoverall
    poly(c, [[-13, -68], [12, -68], [11, -30], [-11, -30]], '#5a4a30', '#b8a070', 1.3);
    line(c, -8, -68, -4, -30, '#3a2e1c', 2); line(c, 8, -68, 4, -30, '#3a2e1c', 2);
    rrect(c, -11, -36, 22, 5, 1, '#2a2016', '#8a6a3a', 0.8);
    // Gasmaske
    circ(c, 2, -78, 10, '#4a4030', '#a89070', 1.3);
    circ(c, 5, -81, 3.2, '#1a2a2a', '#9fe8ff', 1); circ(c, -2, -81, 3.2, '#1a2a2a', '#9fe8ff', 1);
    glowDot(c, 5, -81, 6, '#9fe8ff', 0.6);
    rrect(c, 6, -76, 7, 6, 2, '#2a2420', '#8a7a5a', 1);
    // Nietkanone
    rrect(c, 0, -60, 30, 9, 3, '#6a4a1a', '#ffd27a', 1.2);
    rrect(c, 28, -58, 8, 5, 1, '#3a3a3a', '#a0a0a0', 0.8);
    for (let i = 0; i < 4; i++) circ(c, 6 + i * 6, -55.5, 1.3, '#ffe0a0', null);
    if (e.atk) glowDot(c, 38, -55, 14, '#ffd27a', e.atk);
    c.restore();
  };

  FIG.matriarch = (c, e, t) => {
    const br = Math.sin(t * 1.3) * 2;
    const sw = Math.sin(t * 1.8) * 0.35;
    // Spinnenunterbau
    for (let i = 0; i < 4; i++) {
      const s = i < 2 ? -1 : 1, k = i % 2;
      const ph = Math.sin(t * 2 + i) * 3;
      line(c, s * 10, -50, s * (34 + k * 16), -70 + ph, '#7a5a24', 5);
      line(c, s * (34 + k * 16), -70 + ph, s * (40 + k * 22), 0, '#c8a050', 3);
    }
    c.save(); c.translate(0, br);
    ell(c, 0, -52, 30, 16, 0, '#6a4a1c', '#ffd27a');
    // Rumpf: Uhrgehäuse
    rrect(c, -26, -150, 52, 96, 14, '#7a5420', '#ffd27a', 2);
    circ(c, 0, -118, 22, '#f0e4c4', '#c8a050', 2);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, Math.cos(a) * 17, -118 + Math.sin(a) * 17, Math.cos(a) * 20, -118 + Math.sin(a) * 20, '#5a4020', 1.6); }
    line(c, 0, -118, Math.cos(t * 0.5) * 14, -118 + Math.sin(t * 0.5) * 14, '#2a1a0a', 2.4);
    line(c, 0, -118, Math.cos(t * 3) * 18, -118 + Math.sin(t * 3) * 18, '#a02a1a', 1.4);
    // Pendel
    c.save(); c.translate(0, -92); c.rotate(sw);
    line(c, 0, 0, 0, 30, '#c8a050', 2);
    circ(c, 0, 32, 7, '#d8b040', '#fff0a0', 1.2);
    glowDot(c, 0, 32, 14, '#ffcf6a', 0.4);
    c.restore();
    // Zahnräder an der Seite
    for (const [x, y, r, sp] of [[-30, -136, 12, 1.5], [30, -100, 10, -2]]) {
      c.save(); c.translate(x, y); c.rotate(t * sp);
      circ(c, 0, 0, r, '#a07a30', '#ffd27a', 1.4);
      for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); rrect(c, -2, -r - 3, 4, 4, 1, '#a07a30', null); }
      circ(c, 0, 0, r * 0.35, '#5a4018', null);
      c.restore();
    }
    // Vier Arme
    for (const [y, s] of [[-140, -1], [-140, 1], [-104, -1], [-104, 1]]) {
      const a = Math.sin(t * 2 + y) * 0.3 + (e.atk && s > 0 ? -0.6 : 0);
      c.save(); c.translate(s * 26, y); c.rotate(s * (0.5 + a));
      rrect(c, -3, 0, 6, 30, 3, '#6a4a1c', '#e0b060', 1);
      poly(c, [[-5, 30], [5, 30], [0, 44]], '#c8c8d0', '#ffffff', 1);
      c.restore();
    }
    // Kopf: Porzellanmaske mit Krone
    circ(c, 0, -166, 14, '#f4eee4', '#ffffff', 1.2);
    poly(c, [[-12, -176], [-9, -192], [-3, -180], [0, -196], [3, -180], [9, -192], [12, -176]], '#c8a03a', '#ffe28a', 1.2);
    ell(c, -5, -167, 3, 2, 0, '#1a1a22'); ell(c, 6, -167, 3, 2, 0, '#1a1a22');
    glowDot(c, -5, -167, 8, '#ff8a3a', 0.9); glowDot(c, 6, -167, 8, '#ff8a3a', 0.9);
    line(c, -4, -158, 5, -158, '#a02a3a', 1.4);
    if (R() < 0.06) emit(c, -20, -150, { vy: -60 * U(), life: 1.4, size: 5 * U(), grow: 12 * U(), color: '#d8d0c0', type: 'smoke', alpha: 0.3 });
    c.restore();
  };

  /* ================= MODERN WARFARE ================= */
  FIG.sniper = (c, e, t) => {
    const br = Math.sin(t * 1.8 + sd(e)) * 0.6;
    // kniend
    poly(c, [[-12, -26], [-2, -26], [6, -6], [-4, -2]], '#3a4228', '#7a8a5a');
    rrect(c, -16, -6, 22, 6, 2, '#2a2e1c', null);
    poly(c, [[2, -26], [12, -24], [16, -2], [8, -2]], '#465030', '#8a9a6a');
    c.save(); c.translate(0, br);
    // Tarnnetz-Umhang
    poly(c, [[-18, -60], [12, -62], [16, -30], [-22, -22], [-26, -40]], '#3a4a24', '#6a8040', 1.2);
    for (let i = 0; i < 9; i++) poly(c, [[-22 + i * 4, -30 - (i % 3) * 8], [-19 + i * 4, -22 - (i % 3) * 8], [-16 + i * 4, -31 - (i % 3) * 8]], i % 2 ? '#4a6030' : '#5a4a2a', null);
    // Kopf
    circ(c, 4, -66, 7, '#8a7058', null);
    poly(c, [[-6, -70], [12, -74], [13, -68], [-4, -64]], '#3a4a24', '#6a8040', 1);
    rrect(c, 6, -68, 8, 3, 1, '#101418', null);
    // Gewehr
    rrect(c, -6, -54, 52, 3.4, 1, '#1a1c14', '#5a5a4a', 1);
    rrect(c, 4, -60, 14, 4, 2, '#2a2c24', '#7a7a6a', 0.8);
    circ(c, 18, -58, 2, '#101418', '#9fe8ff', 0.8);
    line(c, 30, -52, 26, -44, '#3a3a2a', 1.4); line(c, 30, -52, 34, -44, '#3a3a2a', 1.4);
    const aim = e.aim || (0.5 + Math.sin(t * 2 + sd(e)) * 0.5) * 0.4;
    c.save(); c.globalAlpha *= aim;
    line(c, 46, -52.5, 220, -40, '#ff2a2a', 0.8);
    c.restore();
    glowDot(c, 18, -58, 6, '#ff3a2a', 0.6);
    if (e.atk) glowDot(c, 48, -52, 18, '#ffe0a0', e.atk);
    c.restore();
  };

  FIG.flamer = (c, e, t) => {
    const br = Math.sin(t * 2 + sd(e)) * 1.1;
    poly(c, [[-13, -34], [-2, -34], [-3, -4], [-14, -4]], '#3a3026', '#9a7a5a');
    poly(c, [[3, -34], [14, -34], [15, -4], [4, -4]], '#433628', '#aa8a6a');
    rrect(c, -16, -7, 14, 7, 2, '#1a1610', null); rrect(c, 3, -7, 15, 7, 2, '#1a1610', null);
    c.save(); c.translate(0, br);
    // Tanks
    rrect(c, -28, -82, 9, 40, 4, '#8a2a1a', '#ff8a5a', 1.2);
    rrect(c, -19, -84, 9, 42, 4, '#9a3a1a', '#ff9a6a', 1.2);
    // schwerer Schutzanzug
    rrect(c, -16, -76, 32, 44, 9, '#6a5a40', '#c8b080', 1.6);
    for (let i = 0; i < 3; i++) line(c, -12, -66 + i * 9, 12, -66 + i * 9, '#4a3e2a', 1.4);
    // Helm mit Visier
    rrect(c, -10, -100, 22, 24, 9, '#7a6a4a', '#d8c090', 1.5);
    rrect(c, 0, -94, 12, 8, 3, '#2a1006', '#ff9a4a', 1);
    glowDot(c, 6, -90, 12, '#ff7a2a', 0.6);
    // Schlauch + Rohr
    c.beginPath(); c.moveTo(-18, -50); c.quadraticCurveTo(-4, -30, 6, -54);
    c.strokeStyle = fc('#2a2a2a'); c.lineWidth = 3; c.stroke();
    rrect(c, 4, -60, 30, 7, 2, '#4a4a4a', '#b0b0b0', 1);
    rrect(c, 32, -61, 6, 9, 1, '#2a2a2a', '#808080', 1);
    const f = e.atk || 0;
    glowDot(c, 40, -57, 8 + f * 30, '#4ab8ff', 0.6 + Math.sin(t * 20) * 0.2);
    if (f > 0.05 && R() < 0.8) emit(c, 40, -57, { vx: (240 + R() * 120) * U(), vy: (R() - 0.5) * 70 * U(), life: 0.45, size: (5 + R() * 6) * U(), grow: 20 * U(), color: R() < 0.5 ? '#ffb040' : '#ff5a1a', type: 'glow' });
    c.restore();
  };

  FIG.general = (c, e, t) => {
    const br = Math.sin(t * 1.5) * 1.5;
    const cw = Math.sin(t * 2.4) * 4;
    // Mantel
    poly(c, [[-22, -112 + br], [-6, -112 + br], [-12, -4], [-46 + cw, 0], [-40 + cw * 0.5, -60]], '#2a2e22', '#6a7050', 1.4);
    // Exo-Beine
    rrect(c, -22, -60, 16, 58, 6, '#3a3e32', '#8a9070', 1.5);
    rrect(c, 6, -60, 16, 58, 6, '#42463a', '#9aa080', 1.5);
    rrect(c, -26, -8, 22, 8, 3, '#1a1c16', '#5a5e4a', 1);
    rrect(c, 4, -8, 22, 8, 3, '#1a1c16', '#5a5e4a', 1);
    for (const x of [-14, 14]) { circ(c, x, -34, 4, '#ffb040', null); glowDot(c, x, -34, 8, '#ffb040', 0.5); }
    c.save(); c.translate(0, br);
    // Panzerrumpf
    rrect(c, -26, -120, 52, 64, 12, '#4a4e3e', '#b0b890', 2);
    rrect(c, -16, -108, 32, 26, 6, '#3a3e30', '#8a9070', 1.2);
    for (let i = 0; i < 4; i++) rrect(c, -14 + i * 7.5, -78, 5, 10, 1, '#2a2e22', null);
    // Orden
    for (let i = 0; i < 3; i++) { rrect(c, -14 + i * 6, -104, 4, 6, 1, ['#c83a3a', '#e0c040', '#3a7ac8'][i], null); }
    // Schulterplatten
    ell(c, -28, -114, 14, 9, -0.3, '#5a5e4a', '#c0c8a0');
    ell(c, 28, -114, 14, 9, 0.3, '#5a5e4a', '#c0c8a0');
    // Minigun-Arm
    c.save(); c.translate(30, -98); c.rotate(-0.15 + (e.atk || 0) * -0.1);
    rrect(c, -6, -6, 20, 26, 6, '#3a3e32', '#9aa080', 1.2);
    rrect(c, 8, 8, 44, 14, 5, '#2a2a26', '#8a8a7a', 1.4);
    for (let i = 0; i < 3; i++) line(c, 50, 11 + i * 4, 64, 11 + i * 4, '#6a6a5a', 2.2);
    if (e.atk) glowDot(c, 66, 15, 22, '#ffd27a', e.atk);
    c.restore();
    // Kopf mit Schirmmütze
    circ(c, 2, -134, 12, '#b89070', null);
    rrect(c, -12, -150, 28, 10, 4, '#3a3e30', '#c0c8a0', 1.3);
    rrect(c, 2, -142, 18, 4, 2, '#1a1c16', null);
    circ(c, 2, -146, 3, '#e0c040', null);
    line(c, 4, -128, 12, -128, '#5a3020', 1.6);
    rrect(c, 2, -138, 12, 3, 1, '#101418', null);
    glowDot(c, 10, -137, 6, '#ff4030', 0.8);
    // Zigarre
    line(c, 12, -127, 20, -126, '#6a4a2a', 2);
    glowDot(c, 21, -126, 4, '#ff6a2a', 0.8);
    if (R() < 0.05) emit(c, 21, -127, { vy: -30 * U(), vx: 8 * U(), life: 1.4, size: 3 * U(), grow: 6 * U(), color: '#c8c0b0', type: 'smoke', alpha: 0.35 });
    c.restore();
  };

  /* ================= CYBERPUNK ================= */
  FIG.samurai = (c, e, t) => {
    const br = Math.sin(t * 2 + sd(e)) * 1;
    const cw = Math.sin(t * 2.8 + sd(e)) * 3;
    poly(c, [[-11, -34], [-2, -34], [-4, -4], [-13, -4]], '#1a1426', '#6a4aa0');
    poly(c, [[3, -34], [12, -34], [13, -4], [4, -4]], '#201a30', '#7a5ab0');
    rrect(c, -15, -6, 13, 6, 2, '#0a0812', null); rrect(c, 3, -6, 13, 6, 2, '#0a0812', null);
    c.save(); c.translate(0, br);
    // Mantel
    poly(c, [[-12, -72], [12, -72], [16, -24], [-22 + cw, -14], [-16, -40]], '#14101e', '#ff3fb4', 1.2);
    // Rüstungsplatten
    poly(c, [[-12, -72], [12, -72], [10, -40], [-10, -40]], '#2a2240', '#c890ff', 1.3);
    for (let i = 0; i < 3; i++) line(c, -9, -64 + i * 8, 9, -64 + i * 8, '#ff3fb4', 1);
    ell(c, -12, -70, 7, 5, -0.3, '#3a2e58', '#e0b0ff');
    ell(c, 12, -70, 7, 5, 0.3, '#3a2e58', '#e0b0ff');
    // Kopf: Kabuto-Helm mit Visier
    circ(c, 2, -82, 9, '#2a2240', '#c890ff', 1.3);
    poly(c, [[-10, -86], [-18, -98], [-4, -90]], '#c8a03a', '#ffe28a', 1);
    poly(c, [[12, -86], [20, -98], [6, -90]], '#c8a03a', '#ffe28a', 1);
    rrect(c, -2, -85, 14, 4, 2, '#ff3fb4', null);
    glowDot(c, 6, -83, 12, '#ff3fb4', 0.9);
    // Katana
    const draw = e.atk ? 1 : 0;
    c.save(); c.translate(8, -54); c.rotate(-0.9 + draw * 1.6 + Math.sin(t * 1.5) * 0.05);
    rrect(c, -1.6, 0, 3.2, 10, 1, '#1a1a1a', '#ff3fb4', 0.8);
    rrect(c, -5, -1.5, 10, 3, 1, '#c8a03a', null);
    poly(c, [[-1.4, -2], [1.6, -2], [2, -44], [-1, -48]], '#e8f4ff', '#ffffff', 0.8);
    glowDot(c, 0, -24, 20, '#4ff0ff', 0.25 + draw * 0.5);
    c.restore();
    c.restore();
  };

  FIG.glitchling = (c, e, t) => {
    const br = Math.sin(t * 6 + sd(e)) * 2;
    const g = Math.sin(t * 17 + sd(e) * 3) > 0.85 ? (R() - 0.5) * 8 : 0;
    line(c, -6, -12, -9, 0, '#4ff0ff', 2.4); line(c, 6, -12, 9, 0, '#ff3fb4', 2.4);
    c.save(); c.translate(g, br);
    const cols = ['#4ff0ff', '#ff3fb4', '#c890ff', '#f0f060'];
    for (let i = 0; i < 12; i++) {
      const a = i * 0.52 + t * 0.6, r = 9 + (i % 3) * 4;
      const x = Math.cos(a) * r * 0.9, y = -30 + Math.sin(a) * r * 0.8;
      rrect(c, x - 3.5, y - 3.5, 7, 7, 1, '#140a20', cols[i % 4], 1);
    }
    rrect(c, -10, -40, 20, 20, 3, '#1a0e2a', '#4ff0ff', 1.6);
    rrect(c, 0, -36, 6, 6, 1, '#ff3fb4', null);
    glowDot(c, 3, -33, 12, '#ff3fb4', 0.9);
    if (R() < 0.08) emit(c, (R() - 0.5) * 30, -30 + (R() - 0.5) * 20, { vx: (R() - 0.5) * 60 * U(), life: 0.4, size: 3 * U(), color: cols[(R() * 4) | 0], type: 'square', rot: 0 });
    c.restore();
  };

  FIG.oracle = (c, e, t) => {
    const hov = -90 + Math.sin(t * 1.2) * 6;
    // Datenstrom zum Boden
    c.save(); c.globalAlpha *= 0.35;
    for (let i = 0; i < 5; i++) line(c, -20 + i * 10, hov + 40, -30 + i * 15, 0, '#4ff0ff', 1);
    c.restore();
    c.save(); c.translate(0, hov);
    // Ringe (hinten)
    for (let k = 0; k < 3; k++) {
      c.beginPath(); c.ellipse(0, 0, 70 - k * 12, 18 - k * 3, t * (0.4 + k * 0.3) * (k % 2 ? -1 : 1), Math.PI, Math.PI * 2);
      c.strokeStyle = fc(['#4ff0ff', '#ff3fb4', '#c890ff'][k]); c.lineWidth = 2; c.stroke();
    }
    // Kopf aus Drahtgitter
    ell(c, 0, -10, 34, 42, 0, '#0a1424', '#4ff0ff');
    c.save(); c.globalAlpha *= 0.5;
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(0, -10, Math.abs(34 * Math.cos(i * 0.45 + t * 0.6)), 42, 0, 0, Math.PI * 2); c.strokeStyle = fc('#2a8aa0'); c.lineWidth = 0.8; c.stroke(); }
    for (let i = -3; i <= 3; i++) line(c, -Math.sqrt(1 - (i / 4) ** 2) * 34, -10 + i * 10, Math.sqrt(1 - (i / 4) ** 2) * 34, -10 + i * 10, '#2a8aa0', 0.8);
    c.restore();
    // Gesicht
    poly(c, [[-18, -22], [-6, -26], [-6, -18], [-18, -16]], '#ff3fb4', null);
    poly(c, [[6, -26], [18, -22], [18, -16], [6, -18]], '#ff3fb4', null);
    glowDot(c, -12, -21, 16, '#ff3fb4', 0.9); glowDot(c, 12, -21, 16, '#ff3fb4', 0.9);
    const talk = Math.abs(Math.sin(t * 6)) * 5 * (e.atk ? 1.6 : 0.6);
    rrect(c, -10, 8, 20, 3 + talk, 1.5, '#4ff0ff', null);
    glowDot(c, 0, 10, 26, '#4ff0ff', 0.4);
    // Ringe (vorne)
    for (let k = 0; k < 3; k++) {
      c.beginPath(); c.ellipse(0, 0, 70 - k * 12, 18 - k * 3, t * (0.4 + k * 0.3) * (k % 2 ? -1 : 1), 0, Math.PI);
      c.strokeStyle = fc(['#4ff0ff', '#ff3fb4', '#c890ff'][k]); c.lineWidth = 2.4; c.stroke();
    }
    if (R() < 0.2) emit(c, (R() - 0.5) * 70, -10 + (R() - 0.5) * 80, { vy: -40 * U(), life: 0.6, size: 2.4 * U(), color: R() < 0.5 ? '#4ff0ff' : '#ff3fb4', type: 'square', rot: 0 });
    c.restore();
  };

  /* ================= SCI-FI ================= */
  FIG.parasite = (c, e, t) => {
    const cr = Math.sin(t * 5 + sd(e));
    // Tentakel-Beine
    for (let i = 0; i < 4; i++) {
      const x = -14 + i * 9, ph = Math.sin(t * 7 + i + sd(e)) * 4;
      c.beginPath(); c.moveTo(x, -10); c.quadraticCurveTo(x + 6, -4 + ph, x + 8 + ph, 0);
      c.strokeStyle = fc('#6a8a3a'); c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
    }
    // segmentierter Leib
    for (let i = 0; i < 4; i++) ell(c, -16 + i * 8, -14 - Math.sin(t * 5 + i) * 1.5, 8 - i * 0.5, 7 + i * 0.6, 0, '#4a5e2a', '#b0e060');
    // Kopf mit Rüssel
    ell(c, 18, -18 + cr, 9, 8, 0.2, '#5a722e', '#c8ff6a');
    poly(c, [[24, -20 + cr], [36 + (e.atk || 0) * 8, -16 + cr], [24, -13 + cr]], '#c8607a', '#ff9ab0', 1);
    for (let i = 0; i < 3; i++) { circ(c, 16 + i * 3, -23 + cr, 1.4, '#ff4a4a'); glowDot(c, 16 + i * 3, -23 + cr, 4, '#ff4a4a', 0.7); }
    glowDot(c, -4, -16, 18, '#9aff4a', 0.25 + Math.sin(t * 4) * 0.1);
  };

  FIG.voidpriest = (c, e, t) => {
    const hov = Math.sin(t * 1.6 + sd(e)) * 3 - 6;
    c.save(); c.translate(0, hov);
    // Robe
    poly(c, [[-18, 0], [18, 0], [10, -70], [-10, -70]], '#140c24', '#8a5aff', 1.4);
    poly(c, [[-4, -70], [4, -70], [6, 0], [-6, 0]], '#2a1a48', null);
    for (let i = 0; i < 4; i++) glowDot(c, 0, -60 + i * 14, 8, '#b48aff', 0.3 + Math.sin(t * 3 + i) * 0.2);
    // lange Arme und Stab
    line(c, 8, -62, 20, -40, '#140c24', 5);
    line(c, 22, -8, 24, -104, '#3a2a5a', 2.4);
    c.save(); c.translate(24, -110); c.rotate(t);
    poly(c, [[0, -8], [6, 0], [0, 8], [-6, 0]], '#c8b0ff', '#ffffff', 1);
    c.restore();
    glowDot(c, 24, -110, 22, '#8a5aff', 0.8);
    // langgezogener Kopf
    ell(c, 2, -84, 8, 13, 0.15, '#9a90b0', '#e0d8ff', 1.2);
    for (const [x, y] of [[0, -86], [7, -88], [4, -80]]) { circ(c, x, y, 1.6, '#0a0012'); glowDot(c, x, y, 5, '#c8a8ff', 0.9); }
    // Heiligenschein der Leere
    c.beginPath(); c.arc(-2, -88, 16, 0, Math.PI * 2);
    c.strokeStyle = fc('#2a1048'); c.lineWidth = 3.4; c.stroke();
    c.beginPath(); c.arc(-2, -88, 16, t, t + 4.2);
    c.strokeStyle = fc('#b48aff'); c.lineWidth = 1.4; c.stroke();
    c.restore();
  };

  FIG.devourer = (c, e, t) => {
    const sway = Math.sin(t * 1.1) * 0.12;
    const open = e.atk ? 1 : 0.25 + Math.max(0, Math.sin(t * 0.9)) * 0.3;
    // Erdspalte
    ell(c, 0, -2, 62, 10, 0, '#0a0a06', '#6a8a2a');
    for (let i = 0; i < 8; i++) poly(c, [[-56 + i * 15, -2], [-50 + i * 15, -10 - (i % 3) * 5], [-44 + i * 15, -2]], '#2a2a1a', '#5a6a2a', 1);
    c.save(); c.rotate(sway);
    // Leib-Segmente
    for (let i = 0; i < 7; i++) {
      const y = -10 - i * 22, w = 34 - i * 1.5;
      ell(c, Math.sin(t * 1.5 + i * 0.6) * 4, y, w, 14, 0, i % 2 ? '#3a4a1e' : '#44562a', '#a8d060');
      for (const s of [-1, 1]) poly(c, [[s * w * 0.8, y - 2], [s * (w + 12), y - 6 + Math.sin(t * 3 + i) * 2], [s * w * 0.8, y + 4]], '#2a3414', '#c8ff6a', 1);
      glowDot(c, 0, y, 14, '#9aff4a', 0.15);
    }
    // Maul mit Mandibeln
    const hy = -170;
    ell(c, 0, hy, 36, 26, 0, '#4a5e26', '#c8ff6a', 1.8);
    ell(c, 0, hy, 22 * (0.4 + open), 16 * (0.4 + open), 0, '#1a0008', '#ff4a6a', 1.2);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; poly(c, [[Math.cos(a) * 20 * (0.4 + open), hy + Math.sin(a) * 14 * (0.4 + open)], [Math.cos(a + 0.15) * 12 * (0.4 + open), hy + Math.sin(a + 0.15) * 8 * (0.4 + open)], [Math.cos(a - 0.15) * 12 * (0.4 + open), hy + Math.sin(a - 0.15) * 8 * (0.4 + open)]], '#f0f0d0', null); }
    glowDot(c, 0, hy, 30, '#ff3a5a', 0.3 + open * 0.4);
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * 30, hy + 10); c.rotate(s * (0.6 - open * 0.6));
      poly(c, [[0, 0], [s * 10, 20], [s * 2, 40], [s * -2, 22]], '#2a3414', '#e0ff8a', 1.4);
      c.restore();
    }
    // Augen-Kranz
    for (let i = 0; i < 6; i++) { const a = -Math.PI * 0.9 + i * 0.36; const x = Math.cos(a) * 30, y = hy + Math.sin(a) * 22 - 4; circ(c, x, y, 3, '#ffef6a'); glowDot(c, x, y, 9, '#ffcf4a', 0.9); }
    if (R() < 0.1) emit(c, (R() - 0.5) * 40, hy + 10, { vy: 90 * U(), life: 0.9, size: 3 * U(), color: '#c8ff4a', type: 'bubble', grav: 300 * U(), alpha: 0.8 });
    c.restore();
  };
})();
