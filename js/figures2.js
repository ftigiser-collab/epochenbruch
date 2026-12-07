'use strict';
/* =========================================================
   EPOCHENBRUCH – Vorhut in fünf Gestalten, mit sichtbarer Ausrüstung
   e.gearW / e.gearA: vis-Schlüssel aus ITEMS
   Gemeinsame Ankerpunkte: Schulter (-6,-57) für die Waffe,
   Schild/Abwehr um (17,-45)
   ========================================================= */
(() => {
  const { fc, poly, circ, ell, rrect, line, glowDot, emit } = FIG._h;
  const R = Math.random;

  function spikes(c, pts, col = '#d8d8e0', len = 6) {
    for (const [x, y, a] of pts) {
      poly(c, [[x - Math.cos(a + 1.57) * 2, y - Math.sin(a + 1.57) * 2], [x + Math.cos(a) * len, y + Math.sin(a) * len], [x + Math.cos(a + 1.57) * 2, y + Math.sin(a + 1.57) * 2]], col, null);
    }
  }
  function arc(c, x1, y1, x2, y2, col, seg = 5, amp = 4) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = col; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(x1, y1);
    for (let i = 1; i < seg; i++) {
      const k = i / seg;
      c.lineTo(x1 + (x2 - x1) * k + (R() - 0.5) * amp * 2, y1 + (y2 - y1) * k + (R() - 0.5) * amp * 2);
    }
    c.lineTo(x2, y2); c.stroke();
    c.restore();
  }


  /* Waffenhand vorne: Arm von der vorderen Schulter, Waffe, Handschuh – als oberste Ebene */
  const VP = [16, -50];
  FIG.pivot = Object.assign(FIG.pivot || {}, { knight: VP, diver: VP, breacher: VP, exo: VP, chrome: [13, -60], wl_vorhut: VP });
  function weaponArm(c, e, t, wfn, col, colS, glove, sh = [-12, -60]) {
    const a = e.sword === undefined ? 0.35 : e.sword;
    const hx = VP[0] - Math.sin(a) * 1.5, hy = VP[1] + Math.cos(a) * 1.5;
    // Ellbogen vor dem Bauch, folgt leicht der Waffenhaltung
    const ex = 3 + Math.sin(a) * 2, ey = -46 + Math.cos(a) * 1.5;
    c.lineCap = 'round';
    circ(c, sh[0], sh[1], 5.4, col, colS, 1.1);
    line(c, sh[0], sh[1], ex, ey, colS, 8.6); line(c, ex, ey, hx, hy, colS, 7.6);
    line(c, sh[0], sh[1], ex, ey, col, 6.6); line(c, ex, ey, hx, hy, col, 5.6);
    circ(c, ex, ey, 3.4, col, colS, 0.9);
    wfn(c, e, t);
    rrect(c, hx - 4, hy - 4, 8, 8, 2.6, glove || col, colS, 1);
  }
  FIG._weaponArm = weaponArm;

  /* ================= RITTER (Fantasy) ================= */
  function knightWeapon(c, e, t) {
    c.save();
    c.translate(VP[0], VP[1]);
    c.rotate(e.sword === undefined ? 0.35 : e.sword);
    const g = e.swordGlow || 0;
    if (e.gearW === 'hammer') {
      rrect(c, -1.8, -40, 3.6, 50, 1, '#4a3020', '#8a6a4a', 1);
      rrect(c, -13, -54, 26, 16, 3, '#6a7080', '#d8e0f0', 1.5);
      rrect(c, -13, -49, 26, 4, 1, '#c8a24a', null);
      glowDot(c, 0, -46, 16 + g * 20, '#ffe7a0', 0.25 + g * 0.6);
    } else {
      const blade = e.gearW === 'flame' ? '#ffb070' : e.gearW === 'rune' ? '#bfe8ff' : '#cfd8e8';
      const glowC = e.gearW === 'flame' ? '#ff7a2a' : e.gearW === 'rune' ? '#4ab8ff' : '#ffe7a0';
      rrect(c, -1.6, -1, 3.2, 9, 1, '#5a3a22', '#8a6a4a', 1);
      rrect(c, -8, -3, 16, 3, 1, e.gearW === 'rune' ? '#4a8aff' : '#c8a24a', '#ffe09a', 1);
      poly(c, [[-2.6, -3], [2.6, -3], [2.1, -50], [0, -57], [-2.1, -50]], blade, '#ffffff', 1.1);
      if (e.gearW === 'flame') {
        for (let i = 0; i < 6; i++) glowDot(c, Math.sin(t * 9 + i) * 1.5, -8 - i * 8, 9, '#ff6a20', 0.75);
        if (R() < 0.45) emit(c, (R() - 0.5) * 4, -10 - R() * 44, { vx: (R() - 0.5) * 20, vy: -40 - R() * 50, life: 0.5, size: 2.2 * FX.S.u, color: R() < 0.5 ? '#ff8a3a' : '#ffd27a', type: 'glow', drag: 1 });
      } else if (e.gearW === 'rune') {
        for (let i = 0; i < 4; i++) {
          const p = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.3);
          line(c, -1.2, -12 - i * 10, 1.2, -16 - i * 10, '#9fe0ff', 1);
          glowDot(c, 0, -14 - i * 10, 8, '#4ab8ff', 0.3 + p * 0.6);
        }
      } else line(c, 0, -5, 0, -50, '#8a98b4', 0.8);
      if (g > 0.01) {
        for (let i = 0; i <= 6; i++) glowDot(c, 0, -6 - i * 8.5, 9 + g * 6, glowC, g * 0.8);
        glowDot(c, 0, -57, 18 + g * 22, '#fff4c8', g);
      }
    }
    c.restore();
  }
  FIG.knight = (c, e, t) => {
    const br = Math.sin(t * 2.2) * 1.1;
    const cw = Math.sin(t * 3.1) * 3;
    const A = e.gearA;
    const gold = A === 'gold';
    const plate = gold ? '#a8842a' : '#3a4560', plateS = gold ? '#ffe28a' : '#aec2e4';
    const helm = gold ? '#c09a3a' : '#4c5878', helmS = gold ? '#fff0b0' : '#c9d8f2';
    const cape = A === 'blessed' ? '#cfe0ff' : '#4a0f1e', capeS = A === 'blessed' ? '#ffffff' : '#9a2f42';
    if (A === 'blessed') glowDot(c, -14, -34, 34, '#bfe0ff', 0.35);
    poly(c, [[-10, -62 + br], [-3, -62 + br], [-6, -5], [-27 + cw, -1], [-23 + cw * 0.5, -32]], cape, capeS);
    poly(c, [[-10, -31], [-2, -31], [-3, -4], [-11, -4]], gold ? '#8a6a20' : '#283044', plateS);
    poly(c, [[2, -31], [10, -31], [11, -4], [3, -4]], gold ? '#9a7a28' : '#323a52', plateS);
    rrect(c, -13, -5, 11, 5, 2, '#1b2030', plateS, 1);
    rrect(c, 2, -5, 12, 5, 2, '#1b2030', plateS, 1);
    c.save();
    c.translate(0, br);
    c.rotate(e.lean || 0);
    poly(c, [[-12, -65], [12, -65], [10, -30], [-10, -30]], plate, plateS);
    const pw = gold ? 9 : 7;
    ell(c, -11, -62, pw, 5.5, -0.3, helm, helmS);
    ell(c, 11, -62, pw, 5.5, 0.3, helm, helmS);
    if (A === 'spikes') spikes(c, [[-16, -65, -2.3], [-11, -67, -1.8], [11, -67, -1.3], [16, -65, -0.8]], '#d8d0c0', 7);
    poly(c, [[-8, -53], [8, -53], [7, -24], [0, -19], [-7, -24]], A === 'blessed' ? '#e8f0ff' : '#7a1c2c', A === 'blessed' ? '#8fc0ff' : '#cc4a5e', 1.1);
    circ(c, 0, -41, 4, '#e2b44a', '#ffe7a0', 0.8);
    glowDot(c, 0, -41, 10, '#ffcf6a', 0.4 + (e.swordGlow || 0) * 0.6);
    rrect(c, -10, -33, 20, 4, 1, '#2a1a12', '#8a6a4a', 0.8);
    rrect(c, -9, -87, 19, 23, 6, helm, helmS, 1.5);
    poly(c, [[-9, -78], [10, -78], [10, -74], [-9, -72]], plate, null);
    line(c, 2, -76, 10, -76, '#ffd27a', 1.6);
    glowDot(c, 7, -76, 7, '#ffcf6a', 0.9);
    c.beginPath();
    c.moveTo(-1, -87);
    c.quadraticCurveTo(-10, -100 + Math.sin(t * 3) * 1.5, -24 + cw * 0.6, -86);
    c.quadraticCurveTo(-12, -90, -3, -84);
    c.closePath();
    c.fillStyle = fc(A === 'blessed' ? '#ffffff' : '#a8203a'); c.fill();
    if (A === 'blessed') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = 'rgba(255,240,190,0.8)'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(1, -95, 10, 3, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
      glowDot(c, 1, -95, 16, '#fff2c0', 0.5);
      if (R() < 0.15) emit(c, -20 + R() * 30, -20 - R() * 60, { vy: -30, life: 1, size: 1.6 * FX.S.u, color: '#dff0ff', type: 'glow' });
    }
    // Schild
    const g = e.shieldGlow || 0;
    if (g > 0.01) glowDot(c, 17, -45, 40 + g * 20, '#7fc8ff', g * 0.9);
    poly(c, [[7, -67], [27, -67], [28, -48], [17, -20], [6, -48]], gold ? '#5a4210' : '#24304f', '#e2c47c', 1.8);
    line(c, 17, -62, 17, -30, '#e2c47c', 2.2);
    line(c, 10, -52, 24, -52, '#e2c47c', 2.2);
    if (A === 'spikes') spikes(c, [[7, -66, -2.4], [27, -66, -0.7], [28, -50, 0], [6, -50, 3.14], [17, -21, 1.57]], '#d8d0c0', 6);
    if (g > 0.01) poly(c, [[7, -67], [27, -67], [28, -48], [17, -20], [6, -48]], null, '#bfe6ff', 1.2 + g * 2);
    weaponArm(c, e, t, knightWeapon, plate, plateS, gold ? '#c09a3a' : '#2a3248', [-12, -59]);
    c.restore();
  };

  /* ================= TAUCHERANZUG-KOLOSS (Steampunk) ================= */
  function diverWeapon(c, e, t) {
    c.save();
    c.translate(VP[0], VP[1]);
    c.rotate(e.sword === undefined ? 0.35 : e.sword);
    const g = e.swordGlow || 0;
    rrect(c, -5, -14, 10, 18, 3, '#6a4a28', '#d0a060', 1.2);
    if (e.gearW === 'anchor') {
      rrect(c, -2, -56, 4, 44, 1, '#4a4a52', '#a0a0b0', 1);
      c.beginPath(); c.arc(0, -16, 14, 0.2, Math.PI - 0.2);
      c.strokeStyle = fc('#6a6a76'); c.lineWidth = 5; c.stroke();
      c.strokeStyle = fc('#c0c0d0'); c.lineWidth = 1; c.stroke();
      rrect(c, -9, -58, 18, 4, 1, '#6a6a76', '#c0c0d0', 1);
      circ(c, 0, -62, 4, null, '#c0c0d0', 2);
      glowDot(c, 0, -30, 14 + g * 20, '#ffcf6a', 0.2 + g * 0.6);
    } else {
      // Bohrer
      const hot = e.gearW === 'hot', tesla = e.gearW === 'tesla';
      const col = hot ? '#c04a20' : '#8a8a96', edge = hot ? '#ffb070' : '#e0e0ec';
      rrect(c, -7, -20, 14, 8, 2, '#5a4a3a', '#c0a070', 1);
      poly(c, [[-7, -20], [7, -20], [0, -56]], col, edge, 1.2);
      const sp = t * 18;
      for (let i = 0; i < 5; i++) {
        const k = ((i / 5 + sp * 0.05) % 1);
        const y = -20 - k * 34, w = 7 * (1 - k);
        line(c, -w, y, w, y - 5, edge, 1);
      }
      if (hot) {
        glowDot(c, 0, -40, 22, '#ff6a20', 0.7);
        if (R() < 0.5) emit(c, 0, -54, { vx: (R() - 0.5) * 120, vy: -R() * 120, life: 0.4, size: 2 * FX.S.u, color: '#ffb060', type: 'spark', grav: 300 });
      }
      if (tesla) {
        glowDot(c, 0, -40, 18, '#6ad0ff', 0.6);
        if (R() < 0.6) arc(c, (R() - 0.5) * 10, -22, (R() - 0.5) * 18, -56, '#bfeaff', 4, 4);
      }
      if (g > 0.01) glowDot(c, 0, -50, 20 + g * 26, hot ? '#ff8a3a' : '#ffcf6a', g);
    }
    c.restore();
  }
  FIG.diver = (c, e, t) => {
    const br = Math.sin(t * 1.8) * 1.2;
    const A = e.gearA;
    const brass = A === 'brass';
    const body = brass ? '#b8862a' : '#7a5a30', bodyS = brass ? '#ffe08a' : '#d8a868';
    // Beine
    rrect(c, -15, -32, 12, 28, 4, '#4a3a2a', bodyS, 1.2);
    rrect(c, 3, -32, 12, 28, 4, '#54422e', bodyS, 1.2);
    rrect(c, -19, -7, 18, 7, 2, '#2a2420', '#8a7a6a', 1);
    rrect(c, 1, -7, 18, 7, 2, '#2a2420', '#8a7a6a', 1);
    c.save(); c.translate(0, br); c.rotate(e.lean || 0);
    // Tanks
    const tk = A === 'tanks';
    rrect(c, -31, -76, 10, tk ? 40 : 32, 5, tk ? '#3a6a8a' : '#5a5a62', tk ? '#9fe8ff' : '#b0b0c0', 1.2);
    rrect(c, -25, -80, 10, tk ? 40 : 32, 5, tk ? '#3a7a9a' : '#66666e', tk ? '#bff0ff' : '#c0c0d0', 1.2);
    if (tk) {
      glowDot(c, -24, -60, 18, '#6ad8ff', 0.6);
      if (R() < 0.12) emit(c, -24, -82, { vy: -40, vx: (R() - 0.5) * 20, life: 1.2, size: 2.4 * FX.S.u, color: '#bff0ff', type: 'bubble' });
    }
    // Rumpf
    ell(c, 0, -50, 21, 24, 0, body, bodyS, 1.6);
    for (let i = 0; i < 6; i++) circ(c, -16 + i * 6.4, -38 + Math.abs(i - 2.5) * 1.5, 1.2, '#f0d090', null);
    rrect(c, -14, -32, 28, 5, 2, '#4a3220', '#c09060', 1);
    if (brass) { ell(c, -17, -66, 9, 6, -0.4, '#d0a040', '#fff0b0'); ell(c, 17, -66, 9, 6, 0.4, '#d0a040', '#fff0b0'); }
    if (A === 'spikes') spikes(c, [[-20, -62, -2.4], [-14, -70, -2], [14, -70, -1.1], [20, -62, -0.7]], '#c8c8d0', 7);
    // Helm
    circ(c, 3, -82, 15, brass ? '#c8962e' : '#8a6a38', bodyS, 1.6);
    circ(c, 12, -82, 6.5, '#2a2010', '#f0d090', 1.4);
    const eye = e.eye || '#ffd24a';
    glowDot(c, 12, -82, 14, eye, 0.95);
    circ(c, 12, -82, 3.5, eye, null);
    circ(c, 0, -93, 3.6, '#2a2010', '#f0d090', 1);
    glowDot(c, 0, -93, 7, eye, 0.6);
    circ(c, -7, -79, 3.6, '#2a2010', '#f0d090', 1);
    glowDot(c, -7, -79, 7, eye, 0.6);
    if (A === 'spikes') spikes(c, [[3, -97, -1.57], [-8, -93, -2.3], [14, -94, -0.8]], '#c8c8d0', 6);
    // Armplatte (Schild)
    const g = e.shieldGlow || 0;
    if (g > 0.01) glowDot(c, 18, -46, 40 + g * 20, '#ffcf6a', g * 0.8);
    rrect(c, 9, -62, 18, 32, 4, brass ? '#c8962e' : '#6a5030', '#f0c070', 1.6);
    for (let i = 0; i < 3; i++) circ(c, 18, -56 + i * 10, 1.4, '#ffe0a0', null);
    if (g > 0.01) rrect(c, 9, -62, 18, 32, 4, null, '#fff0c0', 1.2 + g * 2);
    weaponArm(c, e, t, diverWeapon, body, bodyS, '#4a3420', [-8, -60]);
    c.restore();
  };

  /* ================= BREACHER (Modern Warfare) ================= */
  function breacherWeapon(c, e, t) {
    c.save();
    c.translate(VP[0], VP[1]);
    c.rotate(e.sword === undefined ? 0.35 : e.sword);
    const g = e.swordGlow || 0;
    if (e.gearW === 'sledge') {
      rrect(c, -1.8, -46, 3.6, 54, 1, '#3a2a1a', '#8a6a4a', 1);
      rrect(c, -10, -58, 20, 13, 2, '#3a3a40', '#b0b0c0', 1.4);
      glowDot(c, 0, -52, 12 + g * 20, '#ffcc66', 0.2 + g * 0.6);
    } else {
      const laser = e.gearW === 'laser';
      rrect(c, -3, -8, 6, 14, 2, '#2a2a22', '#7a7a6a', 1);
      rrect(c, -2.5, -38 - (laser ? 8 : 0), 5, 32 + (laser ? 8 : 0), 1, '#1e1e1a', '#8a8a7a', 1);
      rrect(c, -1.4, -44 - (laser ? 10 : 0), 2.8, 10, 0.5, '#3a3a34', '#a0a090', 0.8);
      rrect(c, 2.5, -24, 4, 8, 1, '#2a2a22', '#7a7a6a', 0.8);
      if (laser) {
        rrect(c, -6, -34, 4, 12, 1, '#20201c', '#9a9a8a', 0.8);
        glowDot(c, -4, -34, 4, '#ff3030', 0.8);
      }
      if (laser && (e.sword || 0) > 1) {
        c.save(); c.globalCompositeOperation = 'lighter';
        c.strokeStyle = 'rgba(255,40,40,0.45)'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(0, -54); c.lineTo(0, -380); c.stroke(); c.restore();
      }
      if (e.gearW === 'incendiary') {
        for (let i = 0; i < 4; i++) rrect(c, 3, -20 + i * 4, 3, 3, 0.5, '#ff8a2a', '#ffd27a', 0.6);
        glowDot(c, 0, -46, 10, '#ff6a20', 0.55);
      }
      if (g > 0.01) glowDot(c, 0, -46, 16 + g * 22, '#ffcc66', g);
    }
    c.restore();
  }
  FIG.breacher = (c, e, t) => {
    const br = Math.sin(t * 2.3) * 1;
    const A = e.gearA;
    const heavy = A === 'heavy';
    poly(c, [[-10, -32], [-2, -32], [-3, -5], [-11, -5]], '#3a3e2c', '#8a9070');
    poly(c, [[2, -32], [10, -32], [11, -5], [3, -5]], '#424632', '#8a9070');
    rrect(c, -13, -6, 11, 6, 2, '#1a1a16', '#6a6a5a', 1);
    rrect(c, 2, -6, 12, 6, 2, '#1a1a16', '#6a6a5a', 1);
    rrect(c, -9, -30, 8, 4, 1, '#2a2a22', null);
    c.save(); c.translate(0, br); c.rotate(e.lean || 0);
    // Weste
    poly(c, [[-12 - (heavy ? 3 : 0), -66], [12 + (heavy ? 3 : 0), -66], [11, -30], [-11, -30]], heavy ? '#2a2e22' : '#3a4030', '#a0a880', 1.5);
    for (let i = 0; i < 3; i++) rrect(c, -9 + i * 6.4, -46, 5, 8, 1, '#4a5038', '#8a9070', 0.8);
    if (heavy) { rrect(c, -18, -68, 9, 10, 3, '#2a2e22', '#a0a880', 1.2); rrect(c, 9, -68, 9, 10, 3, '#2a2e22', '#a0a880', 1.2); rrect(c, -10, -60, 20, 10, 2, '#22261c', '#8a9070', 1); }
    if (A === 'era') for (let i = 0; i < 4; i++) rrect(c, -10 + (i % 2) * 11, -64 + Math.floor(i / 2) * 9, 9, 7, 1, '#5a5e48', '#d0d4b0', 0.9);
    // Kopf
    circ(c, 2, -74, 9, '#c8a080', null);
    rrect(c, -8, -86, 20, 11, 6, '#3a4030', '#a0a880', 1.4);
    rrect(c, -2, -79, 13, 5, 2, '#1a2a30', '#6ad0ff', 1);
    glowDot(c, 6, -77, 7, '#6ad0ff', 0.6);
    rrect(c, -6, -73, 16, 7, 3, '#20221a', null);
    // Ballistisches Schild
    const g = e.shieldGlow || 0;
    if (g > 0.01) glowDot(c, 19, -46, 44 + g * 20, '#d8e0a0', g * 0.8);
    rrect(c, 9, -80, 20, 68, 3, '#1e2228', '#a8b0b8', 1.8);
    rrect(c, 13, -74, 12, 6, 1, '#1a3040', '#6ad0ff', 1);
    glowDot(c, 19, -71, 8, '#6ad0ff', 0.5);
    rrect(c, 12, -56, 14, 3, 1, '#d8d8d0', null);
    if (A === 'wire') {
      c.strokeStyle = fc('#c0b8a0'); c.lineWidth = 1;
      c.beginPath();
      for (let y = -78; y < -14; y += 4) c.lineTo(9 + ((y / 4) % 2 ? 0 : 20), y);
      c.stroke();
      spikes(c, [[9, -66, 3.14], [29, -50, 0], [9, -34, 3.14], [29, -22, 0]], '#e0d8c0', 4);
    }
    if (A === 'era') for (let i = 0; i < 6; i++) rrect(c, 11 + (i % 2) * 8, -64 + Math.floor(i / 2) * 14, 7, 10, 1, '#4a4e3a', '#d0d4b0', 0.8);
    if (g > 0.01) rrect(c, 9, -80, 20, 68, 3, null, '#f0ffd0', 1.2 + g * 2);
    weaponArm(c, e, t, breacherWeapon, '#3a4030', '#a0a880', '#1e2018', [-13, -63]);
    c.restore();
  };

  /* ================= CHROM-BRECHER (Cyberpunk) ================= */
  function chromeWeapon(c, e, t) {
    c.save();
    c.translate(13, -60);
    c.rotate((e.sword === undefined ? 0.35 : e.sword) * 0.85);
    const g = e.swordGlow || 0;
    const ram = e.gearW === 'ram';
    rrect(c, -4, -24, 8, 26, 3, '#7a8498', '#e0f0ff', 1.2);
    rrect(c, -2, -30 - (ram ? 10 : 0), 4, 10 + (ram ? 10 : 0), 1, '#c0c8d8', '#ffffff', 0.8);
    const fist = e.gearW === 'thermo' ? '#c0502a' : '#8a94a8';
    rrect(c, -9, -50 - (ram ? 10 : 0), 18, 22, 5, fist, e.gearW === 'thermo' ? '#ffc080' : '#f0f8ff', 1.5);
    for (let i = 0; i < 3; i++) line(c, -6 + i * 6, -50 - (ram ? 10 : 0), -6 + i * 6, -44 - (ram ? 10 : 0), '#2a2a3a', 1.4);
    const fy = -40 - (ram ? 10 : 0);
    if (e.gearW === 'thermo') {
      glowDot(c, 0, fy, 24, '#ff6a20', 0.7);
      if (R() < 0.35) emit(c, (R() - 0.5) * 14, fy - 8, { vy: -60, vx: (R() - 0.5) * 30, life: 0.5, size: 2 * FX.S.u, color: '#ffa040', type: 'glow' });
    }
    if (e.gearW === 'shock') {
      glowDot(c, 0, fy, 20, '#4ff0ff', 0.6);
      if (R() < 0.7) arc(c, (R() - 0.5) * 16, fy - 10, (R() - 0.5) * 30, fy + 8, '#bffcff', 4, 5);
    }
    glowDot(c, 0, -12, 6, '#ff4fd0', 0.8);
    if (g > 0.01) glowDot(c, 0, fy, 22 + g * 26, '#ff9af0', g);
    c.restore();
  }
  FIG.chrome = (c, e, t) => {
    const br = Math.sin(t * 2.6) * 1;
    const A = e.gearA;
    const chrome = A === 'chrome';
    const m = chrome ? '#b8c4d8' : '#7a8498', ms = '#eaf4ff';
    if (A === 'hex') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = 'rgba(255,170,60,0.28)'; c.lineWidth = 1;
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2, x = Math.cos(a) * 34, y = -48 + Math.sin(a) * 50;
        c.beginPath();
        for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos(k * 1.047) * 5, y + Math.sin(k * 1.047) * 5);
        c.closePath(); c.stroke();
      }
      c.restore();
      glowDot(c, 0, -48, 60, '#ffa040', 0.12 + Math.sin(t * 3) * 0.04);
    }
    poly(c, [[-11, -34], [-3, -34], [-4, -5], [-12, -5]], m, ms, 1.2);
    poly(c, [[3, -34], [11, -34], [12, -5], [4, -5]], m, ms, 1.2);
    glowDot(c, -7, -20, 6, '#ff4fd0', 0.8); glowDot(c, 7, -20, 6, '#ff4fd0', 0.8);
    rrect(c, -14, -6, 12, 6, 2, '#2a2a3a', '#ff4fd0', 1);
    rrect(c, 2, -6, 13, 6, 2, '#2a2a3a', '#ff4fd0', 1);
    c.save(); c.translate(0, br); c.rotate(e.lean || 0);
    poly(c, [[-17, -70], [17, -70], [10, -34], [-10, -34]], m, ms, 1.6);
    if (chrome) {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = 'rgba(255,255,255,0.18)';
      c.beginPath(); c.moveTo(-12, -68); c.lineTo(-4, -68); c.lineTo(-10, -40); c.lineTo(-14, -48); c.fill();
      c.restore();
      rrect(c, -20, -72, 10, 9, 3, '#d0dcf0', ms, 1); rrect(c, 10, -72, 10, 9, 3, '#d0dcf0', ms, 1);
    }
    line(c, -8, -62, 0, -42, '#ff4fd0', 1.4); line(c, 8, -62, 0, -42, '#ff4fd0', 1.4);
    glowDot(c, 0, -42, 10, '#ff4fd0', 0.7);
    if (A === 'spikes') {
      spikes(c, [[-17, -70, -2.4], [-10, -72, -1.9], [10, -72, -1.2], [17, -70, -0.7]], '#e0f0ff', 7);
      if (R() < 0.3) arc(c, -17, -74, 17, -74, '#9ff8ff', 6, 3);
    }
    // Kopf
    rrect(c, -8, -90, 18, 20, 6, m, ms, 1.4);
    poly(c, [[-2, -90], [4, -90], [2, -100], [-4, -97]], '#ff4fd0', null);
    glowDot(c, 0, -96, 8, '#ff4fd0', 0.6);
    line(c, -2, -81, 10, -81, '#4ff0ff', 2.2);
    glowDot(c, 6, -81, 10, '#4ff0ff', 0.9);
    // Unterarm-Emitter
    const g = e.shieldGlow || 0;
    rrect(c, 10, -56, 10, 20, 3, m, ms, 1.2);
    circ(c, 17, -46, 4, '#1a2a3a', '#4ff0ff', 1.2);
    glowDot(c, 17, -46, 9, '#4ff0ff', 0.7);
    if (g > 0.01) {
      glowDot(c, 22, -46, 46 + g * 20, '#4ff0ff', g * 0.7);
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = `rgba(120,255,255,${0.7 * g})`; c.lineWidth = 2;
      c.beginPath(); c.ellipse(26, -46, 8, 30, 0, -1.4, 1.4); c.stroke(); c.restore();
    }
    c.lineCap = 'round'; circ(c, -6, -61, 5.4, m, ms, 1.2);
    line(c, -6, -61, 13, -60, ms, 8.6); line(c, -6, -61, 13, -60, m, 6.6);
    circ(c, 13, -60, 4, m, ms, 1);
    chromeWeapon(c, e, t);
    c.restore();
  };

  /* ================= EXO-MARINE (Sci-Fi) ================= */
  function exoWeapon(c, e, t) {
    c.save();
    c.translate(VP[0], VP[1]);
    c.rotate(e.sword === undefined ? 0.35 : e.sword);
    const g = e.swordGlow || 0;
    rrect(c, -2.4, -2, 4.8, 12, 1.5, '#d8e0ec', '#ffffff', 1);
    rrect(c, -6, -4, 12, 3, 1, '#4a5a70', '#8fd8ff', 1);
    if (e.gearW === 'grav') {
      rrect(c, -1.6, -40, 3.2, 38, 1, '#5a6070', '#c0c8d8', 1);
      circ(c, 0, -46, 10, '#3a1a6a', '#d0a0ff', 1.6);
      glowDot(c, 0, -46, 26 + g * 20, '#a060ff', 0.8);
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(200,150,255,0.6)'; c.lineWidth = 1;
      c.beginPath(); c.ellipse(0, -46, 15, 5, t * 2, 0, Math.PI * 2); c.stroke(); c.restore();
    } else {
      const fusion = e.gearW === 'fusion', reso = e.gearW === 'reso';
      const L = fusion ? 62 : 52;
      const col = fusion ? '#ffd8a0' : '#8fd8ff';
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i <= 8; i++) glowDot(c, 0, -6 - i * (L / 8), 9 + (fusion ? 3 : 0), fusion ? '#ff9a40' : '#46b8ff', 0.6);
      c.restore();
      rrect(c, -1.6, -4 - L, 3.2, L, 1.5, '#ffffff', null);
      if (reso) for (let i = 0; i < 3; i++) {
        const k = ((t * 1.2 + i / 3) % 1);
        c.save(); c.globalCompositeOperation = 'lighter';
        c.strokeStyle = `rgba(140,230,255,${1 - k})`; c.lineWidth = 1.2;
        c.beginPath(); c.ellipse(0, -8 - k * L, 5 + k * 3, 2, 0, 0, Math.PI * 2); c.stroke(); c.restore();
      }
      if (fusion && R() < 0.3) emit(c, 0, -10 - R() * L, { vx: (R() - 0.5) * 40, vy: -20, life: 0.4, size: 1.8 * FX.S.u, color: '#ffc080', type: 'glow' });
      if (g > 0.01) glowDot(c, 0, -4 - L, 20 + g * 26, col, g);
    }
    c.restore();
  }
  FIG.exo = (c, e, t) => {
    const br = Math.sin(t * 2) * 1;
    const A = e.gearA;
    const titan = A === 'titan';
    const m = titan ? '#e8dcb8' : '#c8d4e4', ms = titan ? '#fff4c8' : '#ffffff';
    const glowC = titan ? '#ffd27a' : '#46b8ff';
    // Jetpack
    rrect(c, -27, -78, 12, 30, 4, '#5a6478', '#c0ccdc', 1.2);
    const fl = 0.7 + Math.sin(t * 20) * 0.2;
    glowDot(c, -21, -44, 12 * fl, '#46b8ff', 0.8);
    if (A === 'gen') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = 'rgba(80,180,255,0.7)'; c.lineWidth = 2.2;
      c.beginPath(); c.arc(-14, -72, 16, 0, Math.PI * 2); c.stroke(); c.restore();
      glowDot(c, -14, -72, 34, '#46b8ff', 0.35 + Math.sin(t * 4) * 0.1);
    }
    rrect(c, -15, -36, 13, 32, 4, m, ms, 1.3);
    rrect(c, 2, -36, 13, 32, 4, m, ms, 1.3);
    rrect(c, -17, -7, 16, 7, 2, '#3a4458', glowC, 1);
    rrect(c, 1, -7, 16, 7, 2, '#3a4458', glowC, 1);
    glowDot(c, -8, -22, 5, glowC, 0.7); glowDot(c, 8, -22, 5, glowC, 0.7);
    c.save(); c.translate(0, br); c.rotate(e.lean || 0);
    rrect(c, -18, -74, 36, 40, 8, m, ms, 1.6);
    rrect(c, -10, -66, 20, 14, 3, '#3a4458', glowC, 1);
    glowDot(c, 0, -59, 14, glowC, 0.7);
    const pw = titan ? 13 : 10;
    ell(c, -18, -70, pw, 8, -0.3, m, ms, 1.4);
    ell(c, 18, -70, pw, 8, 0.3, m, ms, 1.4);
    if (A === 'ion') {
      spikes(c, [[-26, -72, -2.5], [-18, -78, -1.9], [18, -78, -1.2], [26, -72, -0.6]], '#bfe8ff', 7);
      if (R() < 0.35) arc(c, -26, -78, 26, -78, '#bff0ff', 6, 4);
      glowDot(c, 0, -76, 30, '#46b8ff', 0.25);
    }
    // Helm
    rrect(c, -9, -96, 21, 22, 8, m, ms, 1.5);
    poly(c, [[-2, -88], [12, -88], [12, -84], [5, -84], [5, -78], [3, -78], [3, -84], [-2, -84]], '#0a1a2a', null);
    glowDot(c, 7, -86, 10, glowC, 0.9);
    line(c, 0, -86, 12, -86, '#bff0ff', 1.6);
    // Schildemitter + Energieschild
    const g = e.shieldGlow || 0;
    rrect(c, 12, -58, 11, 22, 4, m, ms, 1.2);
    c.save(); c.globalCompositeOperation = 'lighter';
    const a = 0.18 + g * 0.6;
    c.fillStyle = `rgba(70,184,255,${a * 0.4})`;
    c.strokeStyle = `rgba(160,220,255,${a + 0.2})`; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(28, -46, 7 + g * 3, 30 + g * 4, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.restore();
    if (g > 0.01) glowDot(c, 28, -46, 46 + g * 20, '#46b8ff', g * 0.8);
    weaponArm(c, e, t, exoWeapon, m, ms, '#3a4458', [-14, -70]);
    c.restore();
  };
})();
