'use strict';
/* =========================================================
   EPOCHENBRUCH – Ödland: Kulisse, Helden, Gegner, Finisher
   ========================================================= */
(() => {
  const { fc, poly, circ, ell, rrect, line, glowDot, emit } = FIG._h;
  const R = Math.random;
  const sd = e => e.seed || 0;
  const U = () => FX.S.u;
  const PIV = [16, -50];

  /* ---------------- Kulisse ---------------- */
  FX.SCENES.wasteland = (g, W, H, gy, u) => {
    const rand = FX.seeded(77);
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#20160e'); sky.addColorStop(0.45, '#6a4a24'); sky.addColorStop(1, '#c89a52');
    g.fillStyle = sky; g.fillRect(0, 0, W, gy);
    const sun = g.createRadialGradient(W * 0.72, gy * 0.42, 0, W * 0.72, gy * 0.42, W * 0.45);
    sun.addColorStop(0, 'rgba(255,230,160,0.55)'); sun.addColorStop(0.15, 'rgba(255,200,120,0.25)'); sun.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = sun; g.fillRect(0, 0, W, gy);
    // ferner Atompilz-Rest
    for (let k = 0; k < 18; k++) {
      g.fillStyle = `rgba(120,90,60,${0.1 + rand() * 0.06})`;
      g.beginPath(); g.arc(W * 0.2 + (rand() - 0.5) * 18 * u, gy * 0.9 - k * gy * 0.035, (10 + k * 1.2) * u, 0, 7); g.fill();
    }
    for (let k = 0; k < 12; k++) { g.fillStyle = `rgba(130,100,70,${0.12})`; g.beginPath(); g.arc(W * 0.2 + (k - 6) * 9 * u, gy * 0.3 + Math.sin(k) * 6 * u, 22 * u, 0, 7); g.fill(); }
    // Ruinen-Skyline
    g.fillStyle = '#3a2a1c';
    for (let i = 0; i < 9; i++) {
      const x = (i / 8) * W + (rand() - 0.5) * 30, w = (24 + rand() * 30) * u, h = gy * (0.18 + rand() * 0.3);
      g.beginPath(); g.moveTo(x - w / 2, gy); g.lineTo(x - w / 2, gy - h); g.lineTo(x, gy - h - rand() * 16 * u); g.lineTo(x + w / 3, gy - h * (0.7 + rand() * 0.2)); g.lineTo(x + w / 2, gy - h * 0.8); g.lineTo(x + w / 2, gy); g.fill();
    }
    // Wasserturm
    g.fillStyle = '#2a1e14';
    const tx = W * 0.86;
    g.fillRect(tx - 2 * u, gy - 120 * u, 3 * u, 120 * u); g.fillRect(tx + 18 * u, gy - 120 * u, 3 * u, 120 * u);
    g.beginPath(); g.ellipse(tx + 10 * u, gy - 130 * u, 22 * u, 16 * u, 0, 0, 7); g.fill();
    // zerbrochene Hochstraße
    g.fillStyle = '#2a2018';
    g.fillRect(0, gy - 90 * u, W * 0.58, 10 * u);
    g.beginPath(); g.moveTo(W * 0.58, gy - 90 * u); g.lineTo(W * 0.64, gy - 84 * u); g.lineTo(W * 0.6, gy - 80 * u); g.lineTo(W * 0.56, gy - 80 * u); g.fill();
    for (let i = 0; i < 4; i++) g.fillRect(W * (0.08 + i * 0.15), gy - 80 * u, 8 * u, 80 * u);
    // Autowracks
    for (let i = 0; i < 3; i++) {
      const x = W * (0.12 + i * 0.36) + rand() * 20, y = gy - 4 * u;
      g.fillStyle = i % 2 ? '#3a2416' : '#4a2e1a';
      g.beginPath(); g.moveTo(x - 26 * u, y); g.lineTo(x - 24 * u, y - 10 * u); g.lineTo(x - 12 * u, y - 12 * u); g.lineTo(x - 6 * u, y - 20 * u); g.lineTo(x + 12 * u, y - 20 * u); g.lineTo(x + 18 * u, y - 12 * u); g.lineTo(x + 26 * u, y - 10 * u); g.lineTo(x + 27 * u, y); g.fill();
      g.fillStyle = '#120c08'; g.beginPath(); g.arc(x - 14 * u, y, 5 * u, 0, 7); g.arc(x + 14 * u, y, 5 * u, 0, 7); g.fill();
    }
    FX.floorPlane(g, W, H, gy, '#4a3a24', '#140e08', 'rgba(220,190,140,0.14)');
    // Risse im Asphalt
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.2;
    for (let i = 0; i < 8; i++) { let x = rand() * W, y = gy + rand() * (H - gy) * 0.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rand() - 0.5) * 30 * u; y += rand() * 10 * u; g.lineTo(x, y); } g.stroke(); }
    FX.sceneState.torches = [
      { x: W * 0.06, y: gy - 30 * u, color: '#ff8a3a', r: 130 },
      { x: W * 0.94, y: gy - 30 * u, color: '#ff8a3a', r: 130 },
    ];
    FX.sceneState.ember = '#c8ff6a'; FX.sceneState.amb = 'ash';
    FX.sceneState.fog = 'rgba(140,110,60,0.1)';
  };

  /* ---------------- Helden im Ödland ---------------- */
  function legsBoots(c, legC, legS, bootC = '#2a1e14') {
    poly(c, [[-9, -32], [-2, -32], [-3, -6], [-10, -6]], legC, legS);
    poly(c, [[2, -32], [9, -32], [10, -6], [3, -6]], legC, legS);
    rrect(c, -13, -8, 12, 8, 2, bootC, legS, 0.8); rrect(c, 2, -8, 13, 8, 2, bootC, legS, 0.8);
  }
  function backArm(c, col, colS) {
    c.lineCap = 'round';
    line(c, -8, -60, -14, -46, colS, 6.4); line(c, -14, -46, -11, -34, colS, 5.6);
    line(c, -8, -60, -14, -46, col, 4.6); line(c, -14, -46, -11, -34, col, 3.8);
    circ(c, -11, -33, 2.6, '#3a2a1e', null);
  }
  function frontArm(c, e, col, colS, glove = '#3a2a1e') {
    const a = e.sword === undefined ? 0.35 : e.sword;
    const hx = PIV[0] - Math.sin(a) * 1.5, hy = PIV[1] + Math.cos(a) * 1.5;
    c.lineCap = 'round';
    line(c, 8, -61, 12, -47, colS, 6.6); line(c, 12, -47, hx, hy, colS, 5.8);
    line(c, 8, -61, 12, -47, col, 4.8); line(c, 12, -47, hx, hy, col, 4);
    circ(c, hx, hy, 3.2, glove, colS, 0.8);
  }
  const atPivot = (c, e, fn) => { c.save(); c.translate(PIV[0], PIV[1]); c.rotate(e.sword === undefined ? 0.35 : e.sword); fn(); c.restore(); };

  FIG.wl_schuetze = (c, e, t) => {
    const br = Math.sin(t * 2.1) * 1, cw = Math.sin(t * 2.6) * 3;
    // Staubmantel hinten
    poly(c, [[-11, -62], [-3, -62], [-6, -6], [-20 + cw, -4], [-16, -34]], '#5a4a32', '#a08a5a');
    legsBoots(c, '#3a3226', '#7a6a4a');
    c.save(); c.translate(0, br); c.rotate(e.lean || 0);
    backArm(c, '#5a4a32', '#a08a5a');
    poly(c, [[-11, -64], [11, -64], [10, -30], [-10, -30]], '#6a5638', '#b89a62', 1.4);
    line(c, -10, -62, 9, -36, '#3a2a18', 2.4);
    for (let i = 0; i < 5; i++) rrect(c, -8 + i * 3.6, -56 + i * 4.6, 2.4, 4, 0.6, '#c8a24a', null);
    rrect(c, -10, -36, 20, 4, 1, '#2a1e12', '#8a6a3a', 0.6);
    atPivot(c, e, () => {
      rrect(c, -3, -6, 6, 14, 2, '#5a3a20', '#a07a4a', 1);
      rrect(c, -2, -52, 4, 48, 1, '#3a3a36', '#9a9a8a', 0.9);
      rrect(c, -6, -30, 5, 16, 2, '#2a2a26', '#a0a090', 0.8);
      for (let k = 0; k < 3; k++) circ(c, 0, -44 + k * 6, 1.2, '#c8ff6a', null);
      glowDot(c, 0, -40, 8, '#c8ff6a', 0.5 + (e.swordGlow || 0) * 0.5);
    });
    frontArm(c, e, '#6a5638', '#b89a62');
    // Gasmaske + Hut
    circ(c, 2, -74, 8, '#4a4236', null);
    circ(c, 6, -76, 2.8, '#1a2a1a', '#c8ff6a', 0.8); circ(c, 0, -76, 2.8, '#1a2a1a', '#c8ff6a', 0.8);
    glowDot(c, 6, -76, 5, '#c8ff6a', 0.6);
    rrect(c, 3, -71, 7, 6, 2, '#2a2620', '#7a7060', 1);
    ell(c, 2, -82, 16, 3, -0.05, '#4a3420', '#a07a4a', 1.1);
    rrect(c, -6, -92, 15, 10, 4, '#4a3420', '#a07a4a', 1.1);
    c.restore();
  };
  FIG.wl_arkanist = (c, e, t) => {
    const br = Math.sin(t * 2) * 1.2;
    c.save(); c.translate(0, br * 0.5);
    // Bleiplanen-Robe
    poly(c, [[-16, 0], [16, 0], [10, -64], [-10, -64]], '#3a3a30', '#8a9a60', 1.4);
    for (let k = 0; k < 4; k++) line(c, -10 + k * 6, -60, -13 + k * 8, -2, '#9aff4a', 0.6);
    for (let k = 0; k < 3; k++) glowDot(c, 0, -48 + k * 14, 9, '#9aff4a', 0.2 + Math.sin(t * 3 + k) * 0.15);
    rrect(c, -10, -40, 9, 7, 2, '#c8a020', '#2a2010', 0.8); // Geigerzähler
    glowDot(c, -6, -37, 4, '#ff3a2a', Math.sin(t * 12) > 0.5 ? 1 : 0.2);
    backArm(c, '#3a3a30', '#8a9a60');
    atPivot(c, e, () => {
      line(c, 0, 10, 0, -40, '#5a5a52', 2.6);
      rrect(c, -4, -46, 8, 8, 2, '#2a3a20', '#c8ff6a', 1);
      glowDot(c, 0, -42, 18 + (e.swordGlow || 0) * 18 + Math.sin(t * 5) * 3, '#9aff4a', 0.9);
      if (R() < 0.3) emit(c, (R() - 0.5) * 8, -44, { vy: -40, vx: (R() - 0.5) * 20, life: 0.6, size: 2 * U(), color: '#c8ff6a', type: 'glow' });
    });
    frontArm(c, e, '#3a3a30', '#8a9a60', '#9aff4a');
    // Kapuze mit leuchtendem Gesicht
    poly(c, [[-11, -64], [12, -64], [10, -86], [0, -92], [-10, -84]], '#2e2e26', '#8a9a60', 1.3);
    ell(c, 3, -76, 6, 7, 0, '#0a1408', null);
    glowDot(c, 5, -77, 9, '#9aff4a', 0.9);
    c.restore();
  };
  FIG.wl_schatten = (c, e, t) => {
    const br = Math.sin(t * 2.6) * 1;
    legsBoots(c, '#3a2a22', '#8a6a52');
    c.save(); c.translate(0, br); c.rotate((e.lean || 0) + 0.04);
    backArm(c, '#4a3428', '#9a7a5a');
    poly(c, [[-11, -64], [11, -64], [9, -30], [-9, -30]], '#4a3428', '#9a7a5a', 1.4);
    // Reifen-Schulterpanzer mit Stacheln
    ell(c, -10, -62, 9, 6, -0.3, '#1e1e1e', '#5a5a5a');
    for (let k = 0; k < 3; k++) poly(c, [[-16 + k * 5, -66], [-14 + k * 5, -76], [-12 + k * 5, -66]], '#c8c8c8', null);
    line(c, -9, -60, 8, -36, '#2a1a12', 2);
    rrect(c, -10, -36, 20, 4, 1, '#1e1610', '#7a5a3a', 0.6);
    // zweite Klinge am Rücken
    c.save(); c.translate(-12, -33); c.rotate(2.75);
    poly(c, [[-1.5, 0], [1.5, 0], [2.5, -18], [0, -21], [-1.2, -18]], '#b0a090', '#e0d0c0', 0.7);
    c.restore();
    atPivot(c, e, () => {
      rrect(c, -1.6, -2, 3.2, 9, 1, '#3a2a1a', '#7a5a3a', 0.8);
      poly(c, [[-2.4, -2], [3.6, -2], [4.5, -30], [1, -36], [-2, -30]], '#a89a88', '#e8dcc8', 0.9);
      line(c, 0, -6, 2, -28, '#7a3020', 0.8);
      if (e.swordGlow > 0.01) glowDot(c, 1, -24, 14 + e.swordGlow * 16, '#e0b060', e.swordGlow);
    });
    frontArm(c, e, '#4a3428', '#9a7a5a');
    // Kopf: Irokese, Halstuch
    circ(c, 2, -74, 8, '#b08868', null);
    poly(c, [[-4, -71], [10, -71], [9, -66], [-3, -66]], '#7a2a1a', null);
    rrect(c, 2, -78, 8, 3, 1, '#101010', null);
    glowDot(c, 7, -77, 4, '#e0b060', 0.6);
    for (let k = 0; k < 5; k++) poly(c, [[-5 + k * 3, -81], [-4 + k * 3, -90 - Math.sin(t * 3 + k) * 1], [-2 + k * 3, -81]], '#c83a2a', null);
    c.restore();
  };
  function wlWeapon(c, e, t) {
    const W = e.gearW;
    c.save(); c.translate(PIV[0], PIV[1]); c.rotate(e.sword === undefined ? 0.35 : e.sword);
    rrect(c, -1.8, -40, 3.6, 50, 1, '#5a5a52', '#a0a090', 1);
    if (W === 'saw') { rrect(c, -6, -56, 12, 26, 3, '#c83a2a', '#ff9a6a', 1.2); for (let k = 0; k < 6; k++) poly(c, [[6, -54 + k * 4], [9, -52 + k * 4], [6, -50 + k * 4]], '#d0d0d0', null); }
    else if (W === 'tesla') { poly(c, [[-2.5, -40], [2.5, -40], [2, -78], [0, -84], [-2, -78]], '#bfe8ff', '#ffffff', 1); glowDot(c, 0, -62, 20, '#4ab8ff', 0.7); }
    else { rrect(c, -12, -56, 24, 16, 3, W === 'atom' ? '#3a5a2a' : '#6a6a62', W === 'atom' ? '#c8ff6a' : '#c0c0b0', 1.4); if (W === 'atom') glowDot(c, 0, -48, 22, '#9aff4a', 0.8); }
    const g = e.swordGlow || 0;
    if (g > 0.01) glowDot(c, 0, -50, 20 + g * 20, '#c8ff6a', g);
    c.restore();
  }
  FIG.wl_vorhut = (c, e, t) => {
    const br = Math.sin(t * 1.8) * 1.2;
    const W = e.gearW, A = e.gearA;
    // klobige Beine
    rrect(c, -15, -34, 12, 30, 4, '#4a4436', '#9a9070', 1.2);
    rrect(c, 3, -34, 12, 30, 4, '#544c3c', '#a89a78', 1.2);
    rrect(c, -18, -8, 17, 8, 2, '#2a2620', '#7a7060', 1); rrect(c, 1, -8, 17, 8, 2, '#2a2620', '#7a7060', 1);
    c.save(); c.translate(0, br); c.rotate(e.lean || 0);
    // Reaktor-Rucksack
    rrect(c, -26, -80, 12, 36, 4, '#5a5446', '#a8a080', 1.2);
    glowDot(c, -20, -62, 12, A === 'reactor' ? '#4ab8ff' : '#c8ff6a', 0.6 + Math.sin(t * 4) * 0.2);
    // Rumpf aus Schrottplatten
    rrect(c, -16, -72, 32, 42, 8, A === 'lead' ? '#5a5e66' : '#6a604a', A === 'lead' ? '#c0c8d8' : '#c8b88a', 1.8);
    rrect(c, -12, -66, 12, 14, 2, '#7a6a4a', '#d8c898', 1); rrect(c, 2, -64, 12, 12, 2, '#5a5040', '#a89a78', 1);
    for (let k = 0; k < 6; k++) circ(c, -12 + k * 5, -40, 1.2, '#e0d0a0', null);
    if (A === 'spikes') for (let k = 0; k < 4; k++) poly(c, [[-14 + k * 9, -72], [-12 + k * 9, -82], [-10 + k * 9, -72]], '#d0d0d0', null);
    ell(c, -16, -70, 9, 7, -0.3, '#6a604a', '#c8b88a'); ell(c, 16, -70, 9, 7, 0.3, '#6a604a', '#c8b88a');
    // Helm mit Sehschlitz
    rrect(c, -10, -96, 22, 24, 10, '#7a7056', '#d8c898', 1.6);
    rrect(c, -2, -88, 14, 4, 2, '#0a1408', '#c8ff6a', 0.8);
    glowDot(c, 6, -86, 10, '#c8ff6a', 0.9);
    line(c, -6, -96, -8, -104, '#5a5a52', 1.4); circ(c, -8, -105, 1.6, '#ff3a2a', null);
    // Autotür als Schild
    const sg = e.shieldGlow || 0;
    if (sg > 0.01) glowDot(c, 18, -46, 40 + sg * 20, '#c8ff6a', sg * 0.8);
    poly(c, [[6, -70], [28, -68], [30, -26], [8, -22]], '#8a3a24', '#e0a070', 1.8);
    rrect(c, 10, -64, 16, 14, 2, 'rgba(160,200,200,0.35)', '#e0a070', 1);
    line(c, 12, -40, 24, -40, '#c8c8c8', 2);
    FIG._weaponArm(c, e, t, wlWeapon, '#6a604a', '#c8b88a', '#3a3428', [-15, -69]);
    c.restore();
  };
  for (const cls of ['schuetze', 'arkanist', 'schatten']) {
    const base = FIG[cls];
    FIG[cls] = (c, e, t) => (e.ep === 'wasteland' ? FIG['wl_' + cls](c, e, t) : base(c, e, t));
  }

  /* ---------------- Gegner ---------------- */
  FIG.raider = (c, e, t) => {
    const br = Math.sin(t * 2.4 + sd(e)) * 1;
    legsBoots(c, '#3a2a22', '#8a6a52');
    c.save(); c.translate(0, br);
    poly(c, [[-11, -64], [11, -64], [10, -32], [-10, -32]], '#5a3a28', '#a07a5a', 1.3);
    ell(c, -10, -62, 8, 5, -0.3, '#1e1e1e', '#5a5a5a');
    for (let k = 0; k < 3; k++) poly(c, [[-15 + k * 4, -65], [-13 + k * 4, -73], [-11 + k * 4, -65]], '#c8c8c8', null);
    line(c, -9, -62, 8, -36, '#2a1a12', 2);
    circ(c, 2, -74, 8, '#a87e5e', null);
    rrect(c, 0, -78, 10, 4, 1, '#101010', null);
    for (let k = 0; k < 4; k++) poly(c, [[-4 + k * 3, -81], [-3 + k * 3, -89], [-1 + k * 3, -81]], '#3a8a3a', null);
    rrect(c, 0, -60, 30, 4, 1, '#3a3a36', '#8a8a7a', 1); rrect(c, -4, -60, 8, 6, 1, '#5a3a20', null);
    if (e.atk) glowDot(c, 32, -58, 14, '#ffd27a', e.atk);
    c.restore();
  };
  FIG.ghoul = (c, e, t) => {
    const br = Math.sin(t * 3 + sd(e)) * 1.4;
    line(c, -5, -30, -9, 0, '#8a7a5a', 3.4); line(c, 5, -30, 8, 0, '#8a7a5a', 3.4);
    c.save(); c.translate(0, br); c.rotate(0.18);
    poly(c, [[-9, -62], [9, -62], [8, -30], [-8, -30]], '#7a6a4a', '#c8b48a', 1.2);
    for (let k = 0; k < 4; k++) line(c, -7, -56 + k * 6, 7, -56 + k * 6, '#5a4a32', 0.8);
    circ(c, -4, -46, 3, '#9a5a3a', null); circ(c, 5, -52, 2.4, '#9a5a3a', null);
    line(c, 6, -58, 22, -44 + Math.sin(t * 5) * 3, '#8a7a5a', 3);
    for (let k = 0; k < 3; k++) line(c, 22, -44, 28, -46 + k * 3, '#e0d8c0', 1);
    circ(c, 4, -72, 8, '#8a7a5a', '#c8b48a', 1);
    circ(c, 7, -73, 1.8, '#c8ff6a'); glowDot(c, 7, -73, 7, '#c8ff6a', 0.9);
    poly(c, [[5, -67], [11, -67], [9, -64]], '#2a1a12', null);
    c.restore();
  };
  FIG.radroach = (c, e, t) => {
    const w = Math.sin(t * 14 + sd(e));
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) line(c, -6 + i * 7, -8, -10 + i * 9 + w * s * 2, 0, '#5a3a20', 1.6);
    ell(c, 0, -12, 18, 8, 0, '#6a3e1c', '#c08a50');
    line(c, 0, -20, 0, -5, '#4a2a12', 1);
    ell(c, 18, -12, 6, 5, 0, '#5a3418', '#c08a50');
    line(c, 22, -15, 36, -26 + w * 3, '#8a6a40', 1); line(c, 22, -14, 38, -18 - w * 3, '#8a6a40', 1);
    glowDot(c, 20, -14, 4, '#c8ff6a', 0.7);
  };
  FIG.musclemutant = (c, e, t) => {
    const br = Math.sin(t * 1.8 + sd(e)) * 1.4;
    rrect(c, -16, -40, 13, 38, 5, '#5a6a3a', '#a8c070', 1.2); rrect(c, 3, -40, 13, 38, 5, '#62743e', '#b0c878', 1.2);
    poly(c, [[-18, -44], [18, -44], [16, -30], [-16, -30]], '#4a3a2a', '#8a6a4a', 1);
    c.save(); c.translate(0, br);
    ell(c, 0, -66, 24, 22, 0, '#6a7e44', '#b8d080');
    ell(c, -22, -76, 10, 9, 0, '#6a7e44', '#b8d080'); ell(c, 22, -76, 10, 9, 0, '#6a7e44', '#b8d080');
    rrect(c, 18, -76, 12, 32, 5, '#62743e', '#b0c878', 1.2);
    c.save(); c.translate(26, -46); c.rotate(-0.4 + (e.atk || 0) * 1.4);
    rrect(c, -3, -40, 6, 46, 2, '#6a4a2a', '#a07a4a', 1); for (let k = 0; k < 3; k++) circ(c, 0, -36 + k * 7, 2, '#9a9a9a', null);
    c.restore();
    circ(c, 4, -92, 11, '#728a48', '#c0d888', 1.2);
    rrect(c, 2, -95, 12, 3, 1, '#2a1a12', null);
    glowDot(c, 10, -94, 5, '#ffcf4a', 0.8);
    poly(c, [[2, -86], [14, -86], [12, -82]], '#e8e0c8', null);
    c.restore();
  };
  FIG.scrapbot = (c, e, t) => {
    const br = Math.sin(t * 3 + sd(e)) * 2;
    circ(c, 0, -8, 8, '#2a2a2a', '#7a7a7a', 1.6);
    line(c, 0, -8, 0, -26, '#5a5a5a', 3);
    c.save(); c.translate(0, br);
    circ(c, 0, -48, 20, '#7a5a3a', '#d0a070', 1.8);
    for (let k = 0; k < 8; k++) circ(c, Math.cos(k * 0.785) * 16, -48 + Math.sin(k * 0.785) * 16, 1.2, '#e0c090', null);
    circ(c, 8, -50, 7, '#1a0a0a', '#ff6a3a', 1.2);
    glowDot(c, 8, -50, 14, '#ff6a3a', 0.9 + Math.sin(t * 7) * 0.1);
    line(c, 16, -42, 30, -34, '#6a6a6a', 3); line(c, 30, -34, 36, -40, '#6a6a6a', 2);
    glowDot(c, 37, -41, 6 + (e.atk || 0) * 16, '#ffffff', 0.6 + (e.atk || 0) * 0.4);
    line(c, -14, -64, -18, -76, '#5a5a5a', 1.4); glowDot(c, -18, -77, 4, '#ff3a2a', Math.sin(t * 8) > 0 ? 1 : 0.2);
    if (R() < 0.05) emit(c, -10, -60, { vy: -40 * U(), life: 1, size: 4 * U(), grow: 8 * U(), color: '#4a4040', type: 'smoke', alpha: 0.4 });
    c.restore();
  };
  FIG.radscorpion = (c, e, t) => {
    const w = Math.sin(t * 8 + sd(e));
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) line(c, -10 + i * 7, -10, -16 + i * 10 + w * s * 3, 0, '#5a6a2a', 2);
    for (let i = 0; i < 4; i++) ell(c, -14 + i * 9, -14, 7, 7 - i * 0.4, 0, '#5a6a2a', '#c8ff6a');
    ell(c, 22, -14, 8, 6, 0, '#4a5a22', '#c8ff6a');
    for (const s of [-1, 1]) { line(c, 26, -12 + s * 2, 36, -18 + s * 6, '#5a6a2a', 3); poly(c, [[36, -18 + s * 6], [44, -22 + s * 6], [42, -14 + s * 6]], '#6a7a32', '#c8ff6a', 1); }
    // Schwanz
    const k = (e.atk || 0);
    c.beginPath(); c.moveTo(-18, -16); c.quadraticCurveTo(-34, -40, -20 + k * 30, -54 - k * 4);
    c.strokeStyle = fc('#5a6a2a'); c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
    poly(c, [[-22 + k * 30, -56 - k * 4], [-12 + k * 30, -50 - k * 4], [-18 + k * 30, -46 - k * 4]], '#c8ff6a', '#ffffff', 1);
    glowDot(c, -16 + k * 30, -51 - k * 4, 14, '#9aff4a', 0.8);
  };
  FIG.clawbeast = (c, e, t) => {
    const br = Math.sin(t * 2 + sd(e)) * 1.6;
    rrect(c, -18, -46, 13, 42, 5, '#5a4a32', '#a89068', 1.2); rrect(c, 4, -46, 13, 42, 5, '#62523a', '#b09a70', 1.2);
    for (const x of [-18, 4]) for (let k = 0; k < 3; k++) poly(c, [[x + k * 4, -4], [x + 2 + k * 4, 4], [x + 4 + k * 4, -4]], '#e8e0c8', null);
    c.save(); c.translate(0, br); c.rotate(0.2);
    ell(c, -2, -78, 22, 30, 0.1, '#5a4a32', '#c0a878');
    for (let k = 0; k < 5; k++) line(c, -14, -98 + k * 9, 8, -96 + k * 9, '#4a3a24', 1);
    // Arme mit langen Klauen
    for (const [y, a] of [[-90, -0.2 + (e.atk || 0) * 1.4], [-80, 0.4]]) {
      c.save(); c.translate(14, y); c.rotate(a);
      rrect(c, -4, 0, 8, 34, 4, '#62523a', '#b09a70', 1);
      for (let k = 0; k < 3; k++) poly(c, [[-4 + k * 4, 34], [-2 + k * 4, 50], [k * 4, 34]], '#f0e8d0', null);
      c.restore();
    }
    // Kopf mit Hörnern
    ell(c, 10, -112, 14, 10, 0.2, '#5a4a32', '#c0a878');
    poly(c, [[2, -118], [-10, -138], [6, -120]], '#e8dcc0', null); poly(c, [[12, -120], [6, -142], [16, -122]], '#e8dcc0', null);
    circ(c, 16, -113, 2, '#ffcf4a'); glowDot(c, 16, -113, 8, '#ffcf4a', 0.9);
    for (let k = 0; k < 4; k++) poly(c, [[14 + k * 3, -106], [15 + k * 3, -102], [16 + k * 3, -106]], '#f0e8d0', null);
    c.restore();
  };
  FIG.warlord = (c, e, t) => {
    const br = Math.sin(t * 2 + sd(e)) * 1, cw = Math.sin(t * 2.4) * 3;
    poly(c, [[-14, -70], [-4, -70], [-8, -6], [-26 + cw, -4], [-22, -40]], '#4a3a2a', '#9a7a5a', 1.2);
    legsBoots(c, '#3a2a22', '#8a6a52');
    c.save(); c.translate(0, br);
    rrect(c, -14, -72, 28, 42, 6, '#5a3a28', '#b0805a', 1.5);
    ell(c, -14, -70, 10, 8, -0.3, '#7a6a5a', '#c8b8a0'); ell(c, 14, -70, 10, 8, 0.3, '#7a6a5a', '#c8b8a0');
    for (let k = 0; k < 4; k++) poly(c, [[-20 + k * 4, -74], [-18 + k * 4, -84], [-16 + k * 4, -74]], '#d8d0c0', null);
    // Flammenwerfer
    rrect(c, 2, -58, 34, 7, 2, '#4a4a4a', '#a0a0a0', 1);
    glowDot(c, 38, -55, 6 + (e.atk || 0) * 26, '#4ab8ff', 0.7);
    if (e.atk && R() < 0.8) emit(c, 38, -55, { vx: (240 + R() * 100) * U(), vy: (R() - 0.5) * 60 * U(), life: 0.4, size: (5 + R() * 5) * U(), grow: 18 * U(), color: R() < 0.5 ? '#ffb040' : '#ff5a1a', type: 'glow' });
    // Schädelhelm
    circ(c, 2, -86, 11, '#e8e0c8', '#ffffff', 1.2);
    circ(c, -1, -87, 2.6, '#1a0a0a'); circ(c, 6, -87, 2.6, '#1a0a0a');
    glowDot(c, 6, -87, 7, '#ff6a2a', 0.9);
    poly(c, [[-8, -94], [-16, -108], [-4, -97]], '#e8e0c8', null); poly(c, [[10, -94], [18, -108], [6, -97]], '#e8e0c8', null);
    c.restore();
  };
  FIG.sentinel = (c, e, t) => {
    const br = Math.sin(t * 1.6) * 1.2;
    rrect(c, -30, -16, 60, 16, 6, '#3a3a36', '#8a8a7a', 1.4);
    for (let k = 0; k < 6; k++) circ(c, -24 + k * 9.6, -8, 4, '#2a2a26', '#6a6a5a', 1);
    c.save(); c.translate(0, br);
    rrect(c, -20, -78, 40, 60, 10, '#a08a3a', '#ffe08a', 1.8);
    rrect(c, -8, -70, 16, 10, 3, '#1a1a1a', '#ff3a2a', 1); glowDot(c, 0, -65, 12, '#ff3a2a', 0.8);
    for (let k = 0; k < 3; k++) line(c, -16, -50 + k * 8, 16, -50 + k * 8, '#6a5a20', 1.4);
    // Raketenkapsel
    rrect(c, -28, -98, 22, 18, 3, '#6a6a5a', '#c0c0a0', 1.2);
    for (let k = 0; k < 4; k++) circ(c, -23 + (k % 2) * 10, -93 + Math.floor(k / 2) * 8, 3, '#2a1a1a', '#ff6a3a', 0.8);
    // Minigun
    c.save(); c.translate(22, -60); c.rotate(-0.1);
    rrect(c, 0, -6, 34, 12, 4, '#3a3a36', '#9a9a8a', 1.2);
    for (let k = 0; k < 3; k++) line(c, 34, -4 + k * 4, 44, -4 + k * 4, '#7a7a6a', 2);
    if (e.atk) glowDot(c, 46, 0, 18, '#ffd27a', e.atk);
    c.restore();
    c.restore();
  };
  FIG.overseer = (c, e, t) => {
    const hov = -36 + Math.sin(t * 1.3) * 5;
    // Bunkertor-Ring hinten
    c.save(); c.translate(0, hov - 70);
    c.rotate(t * 0.15);
    circ(c, 0, 0, 52, '#3a4a5a', '#8fb8d8', 2.4);
    for (let k = 0; k < 10; k++) { c.rotate(Math.PI / 5); rrect(c, -4, -56, 8, 10, 2, '#5a6a7a', '#c0d8ec', 1); }
    circ(c, 0, 0, 36, '#2a3440', null);
    c.restore();
    // Schwebethron
    c.save(); c.translate(0, hov);
    glowDot(c, 0, 20, 40, '#4ab8ff', 0.5);
    rrect(c, -30, -20, 60, 30, 10, '#4a5a6a', '#a0c8e8', 2);
    for (let k = 0; k < 3; k++) glowDot(c, -18 + k * 18, 10, 8, '#4ab8ff', 0.8);
    // Aufseher im Druckanzug
    rrect(c, -14, -70, 28, 52, 8, '#2a4a8a', '#8fd8ff', 1.6);
    rrect(c, -12, -46, 24, 6, 2, '#e0c040', null);
    rrect(c, 12, -64, 12, 30, 4, '#2a4a8a', '#8fd8ff', 1.2);
    rrect(c, 16, -38, 16, 8, 3, '#3a3a3a', '#a0a0a0', 1);
    glowDot(c, 33, -34, 6 + (e.atk || 0) * 20, '#4ab8ff', 0.8);
    circ(c, 0, -84, 13, '#d0b090', null);
    c.save(); c.globalAlpha *= 0.6; circ(c, 0, -84, 17, 'rgba(160,220,255,0.3)', '#bfe8ff', 1.4); c.restore();
    rrect(c, -2, -88, 12, 3, 1, '#2a2a2a', null);
    glowDot(c, 6, -86, 5, '#4ab8ff', 0.8);
    c.restore();
    // Begleitdrohnen
    for (let k = 0; k < 2; k++) {
      const a = t * 1.2 + k * Math.PI;
      const x = Math.cos(a) * 60, y = hov - 60 + Math.sin(a * 2) * 10;
      ell(c, x, y, 8, 4, 0, '#3a3e44', '#a0c8e8', 1);
      glowDot(c, x + 2, y + 2, 5, '#4ab8ff', 0.9);
    }
  };
  FIG.behemoth = (c, e, t) => {
    const br = Math.sin(t * 1.2) * 2;
    rrect(c, -30, -64, 24, 60, 8, '#5a6a34', '#a8c070', 1.6); rrect(c, 6, -64, 24, 60, 8, '#62743a', '#b0c878', 1.6);
    poly(c, [[-34, -70], [34, -70], [30, -50], [-30, -50]], '#3a2a1a', '#7a5a3a', 1.2);
    c.save(); c.translate(0, br);
    ell(c, 0, -110, 46, 48, 0, '#6a7e40', '#b8d080');
    // leuchtende Tumore
    for (const [x, y, r] of [[-20, -126, 8], [14, -96, 6], [24, -130, 5], [-8, -88, 5]]) { circ(c, x, y, r, '#8aff4a', '#d8ffa0', 1); glowDot(c, x, y, r * 3, '#9aff4a', 0.5 + Math.sin(t * 3 + x) * 0.2); }
    ell(c, -44, -136, 16, 14, 0, '#6a7e40', '#b8d080'); ell(c, 44, -136, 16, 14, 0, '#6a7e40', '#b8d080');
    rrect(c, -64, -134, 20, 64, 8, '#62743a', '#b0c878', 1.4);
    // Arm mit Autowrack
    c.save(); c.translate(48, -128); c.rotate(-0.6 + (e.atk || 0) * 1.6);
    rrect(c, -10, 0, 20, 54, 8, '#62743a', '#b0c878', 1.4);
    c.translate(0, 64);
    poly(c, [[-34, 0], [-30, -12], [-14, -14], [-8, -24], [14, -24], [20, -14], [34, -12], [36, 0]], '#8a3a24', '#e0a070', 1.6);
    circ(c, -18, 0, 7, '#1a1410', null); circ(c, 20, 0, 7, '#1a1410', null);
    c.restore();
    // Kopf
    circ(c, 4, -166, 18, '#728a48', '#c0d888', 1.4);
    rrect(c, -4, -170, 20, 5, 2, '#2a1a12', null);
    glowDot(c, 10, -168, 8, '#ffcf4a', 0.9);
    poly(c, [[-2, -156], [18, -156], [14, -150], [2, -150]], '#e8e0c8', null);
    c.restore();
  };

  /* ---------------- Finisher: Atomschlag ---------------- */
  FINISHERS.nuke = async function () {
    const S = FX.S, u = S.u, p = pe();
    const al = alive();
    if (!al.length) return;
    al.forEach(e => { e.ent.spot = true; });
    const cx = centerX(al), gy = S.groundY;
    await FX.tween(p, { sword: 1.4, swordGlow: 1, lean: -0.1 }, 300, 'out');
    // Abschuss einer Mini-Atombombe
    const m = weaponTip(40);
    const nuke = { fig: 'fxo', kind: 'shell', x: m.x, y: m.y, s: 1.6 * (B.ws || 1), z: 5, noShadow: true, face: 1 };
    S.entities.push(nuke);
    try { SND.sfx.riser(1.2); } catch (e) { /* egal */ }
    const o = { k: 0 }, x0 = m.x, y0 = m.y;
    await new Promise(res => {
      const iv = setInterval(() => {
        const k = o.k, px = nuke.x, py = nuke.y;
        nuke.x = x0 + (cx - x0) * k; nuke.y = y0 + (gy - 20 * u - y0) * k - Math.sin(k * Math.PI) * 220 * u;
        nuke.rot = Math.atan2(nuke.y - py, nuke.x - px);
        FX.spawn({ x: nuke.x, y: nuke.y, life: 0.5, size: 5 * u, grow: 8 * u, color: '#c8c0b0', type: 'smoke', alpha: 0.4 });
        FX.spawn({ x: nuke.x, y: nuke.y, life: 0.2, size: 6 * u, color: '#c8ff6a', type: 'glow' });
      }, 16);
      FX.tween(o, { k: 1 }, 1000, 'inOut').then(() => { clearInterval(iv); res(); });
    });
    const i = S.entities.indexOf(nuke); if (i >= 0) S.entities.splice(i, 1);
    // Detonation
    FX.flash(1, '255,255,230');
    FX.hitstop(160);
    FX.shake(1);
    try { SND.sfx.boom(); SND.sfx.explosion(2); } catch (e) { /* egal */ }
    vibe([80, 40, 200]);
    for (let r = 0; r < 4; r++) setTimeout(() => { const ring = FX.spawn({ x: cx, y: gy - 6 * u, type: 'ring', size: 20 * u, grow: (900 + r * 300) * u, life: 0.9, color: r % 2 ? '#c8ff6a' : '#ffe0a0', lw: 9 * u }); ring.flat = 0.22; }, r * 120);
    FX.light(cx, gy - 120 * u, { r: 600, color: '#ffe0a0', life: 1.6 });
    // Pilzwolke
    for (let k = 0; k < 60; k++) setTimeout(() => {
      const h = Math.min(1, k / 40);
      FX.spawn({ x: cx + FX.rnd(-14, 14) * u, y: gy - h * 200 * u, vx: FX.rnd(-20, 20) * u, vy: -FX.rnd(20, 60) * u, life: FX.rnd(1.6, 2.6), size: FX.rnd(18, 30) * u, grow: 30 * u, color: k % 3 ? '#8a6a4a' : '#d8a060', type: 'smoke', alpha: 0.55 });
      if (k > 30) for (let j = 0; j < 3; j++) { const a = FX.rnd(0, Math.PI * 2); FX.spawn({ x: cx + Math.cos(a) * FX.rnd(30, 90) * u, y: gy - 210 * u + Math.sin(a) * 20 * u, vx: Math.cos(a) * 40 * u, vy: -10 * u, life: FX.rnd(1.6, 2.4), size: FX.rnd(22, 34) * u, grow: 20 * u, color: '#a07a50', type: 'smoke', alpha: 0.5 }); }
      FX.spawn({ x: cx + FX.rnd(-30, 30) * u, y: gy - h * 200 * u, vy: -FX.rnd(40, 120) * u, life: 0.6, size: FX.rnd(8, 16) * u, color: k % 2 ? '#ffcf6a' : '#c8ff6a', type: 'glow' });
    }, k * 18);
    for (let k = 0; k < 40; k++) FX.spawn({ x: cx, y: gy - 20 * u, vx: FX.rnd(-700, 700) * u, vy: FX.rnd(-500, -50) * u, life: FX.rnd(0.6, 1.4), size: FX.rnd(2, 5) * u, color: '#ffe0a0', type: 'spark', grav: 600 * u });
    await wait(260);
    await finishHits(al, { heavy: true }, 90);
    for (const e of alive()) e.st.rad = Math.min(15, (e.st.rad || 0) + 5);
    await wait(900);
  };

  /* ---------------- Karten-Inszenierung im Ödland ---------------- */
  window.CARD_FX_WL = {
    hieb: 'punch', abwehr: 'w:crates', bollwerk: 'w:crates', bastion: 'w:bulkhead', schwerer_hieb: 'charge', richtspruch: 'mortar',
    lichtgewitter: 'a:artillery', erbarmungslos: 'a:shock:#c8ff6a', wirbelklinge: 'a:shock:#e0d0a0', kampfschrei: 'p:radio', wachsam: 'p:scan',
    maertyrer: 'p:syringe', heiliger_zorn: 'p:syringe', vergeltung: 'd:barbed', s_salve: 'a:hail:#e0d080', s_hagel: 'a:hail:#e0d080', s_falle: 'p:trap:mine',
    s_durchschlag: 'tracer', s_todesschuss: 'tracer', s_nachladen: 'p:reload', s_adlerauge: 'd:drone', a_barriere: 'w:dome:#9aff4a', a_runenwall: 'w:crates',
    a_feuerball: 'fireball:#9aff4a', a_kettenblitz: 'a:chain:#9aff4a', a_inferno: 'a:inferno:#9aff4a', a_meteor: 'a:missiles', a_frostnova: 'p:frost',
    z_wurfmesser: 'knife', z_giftnebel: 'p:poison', z_hinterhalt: 'ambush', z_meuchel: 'ambush', z_mantel: 'p:puff', z_phantom: 'p:afterimage',
    wl_atomfaust: 'gigafist', wl_strahlungswelle: 'a:inferno:#9aff4a', wl_gauss: 'beam:#c8ff6a', wl_rostmesser: 'knife',
  };
})();
