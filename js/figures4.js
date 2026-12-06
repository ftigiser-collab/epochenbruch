'use strict';
/* =========================================================
   EPOCHENBRUCH – Schütze, Arkanist, Schatten in fünf Epochen
   e.ep: Epoche, e.sword: Waffenwinkel (Schulter -6,-58),
   e.gearMechW / e.gearMechA: Ausrüstung → sichtbare Effekte
   ========================================================= */
(() => {
  const { fc, poly, circ, ell, rrect, line, glowDot, emit } = FIG._h;
  const R = Math.random;
  /* Waffenhand vor dem Rumpf: Drehpunkt aller Waffen dieser Klassen */
  const PIV = [16, -50];
  FIG.pivot = Object.assign(FIG.pivot || {}, { schuetze: PIV, arkanist: PIV, schatten: PIV });
  const EPI = e => ({ fantasy: 0, steampunk: 1, modern: 2, cyberpunk: 3, scifi: 4 }[e.ep || 'fantasy'] || 0);

  function arcBolt(c, x1, y1, x2, y2, col) {
    c.save(); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = col; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x1, y1);
    for (let i = 1; i < 5; i++) c.lineTo(x1 + (x2 - x1) * i / 5 + (R() - 0.5) * 8, y1 + (y2 - y1) * i / 5 + (R() - 0.5) * 8);
    c.lineTo(x2, y2); c.stroke(); c.restore();
  }
  /* Ausrüstung sichtbar: Waffenaura an der Waffenspitze, Rüstung am Körper */
  function weaponPt(e, len) {
    const a = e.sword === undefined ? 0.35 : e.sword;
    return [PIV[0] + Math.sin(a) * len, PIV[1] - Math.cos(a) * len];
  }
  function gearBack(c, e, t) {
    if (e.gearMechA === 'a_block') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = `rgba(120,200,255,${0.35 + Math.sin(t * 3) * 0.1})`; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(0, -46, 30, 52, 0, 0, Math.PI * 2); c.stroke(); c.restore();
      glowDot(c, 0, -46, 56, '#5fb0ff', 0.14);
    }
  }
  function gearFront(c, e, t, len = 40) {
    const A = e.gearMechA, W = e.gearMechW;
    if (A === 'a_hp') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = 'rgba(255,214,120,0.85)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-12, -64); c.lineTo(12, -64); c.lineTo(10, -30); c.lineTo(-10, -30); c.closePath(); c.stroke();
      c.restore();
      ell(c, -12, -63, 7, 5, -0.3, '#b08a2a', '#ffe28a', 1.2); ell(c, 12, -63, 7, 5, 0.3, '#b08a2a', '#ffe28a', 1.2);
    }
    if (A === 'a_thorns') {
      for (const [x, y, a] of [[-14, -64, -2.3], [-9, -67, -1.9], [9, -67, -1.2], [14, -64, -0.8]]) {
        poly(c, [[x - Math.cos(a + 1.57) * 2, y - Math.sin(a + 1.57) * 2], [x + Math.cos(a) * 7, y + Math.sin(a) * 7], [x + Math.cos(a + 1.57) * 2, y + Math.sin(a + 1.57) * 2]], '#e0d8c8', null);
      }
    }
    const [wx, wy] = weaponPt(e, len);
    if (W === 'w_dmg') {
      glowDot(c, wx, wy, 18, '#ff6a20', 0.75);
      if (R() < 0.45) emit(c, wx + (R() - 0.5) * 6, wy, { vx: (R() - 0.5) * 20, vy: -50 - R() * 40, life: 0.5, size: 2 * FX.S.u, color: R() < 0.5 ? '#ff8a3a' : '#ffd27a', type: 'glow', drag: 1 });
    }
    if (W === 'w_charge') {
      glowDot(c, wx, wy, 16, '#4ab8ff', 0.6);
      if (R() < 0.6) arcBolt(c, wx, wy, wx + (R() - 0.5) * 26, wy + (R() - 0.5) * 26, '#bfeaff');
    }
    if (W === 'w_open') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = 'rgba(255,220,140,0.8)'; c.lineWidth = 1.4;
      c.beginPath(); c.arc(wx, wy, 7 + Math.sin(t * 5) * 1.5, 0, Math.PI * 2); c.stroke(); c.restore();
      glowDot(c, wx, wy, 20, '#ffcf6a', 0.55);
    }
  }
  function body(c, legC, legS, torso, torsoS, br) {
    poly(c, [[-9, -32], [-2, -32], [-3, -4], [-10, -4]], legC, legS);
    poly(c, [[2, -32], [9, -32], [10, -4], [3, -4]], legC, legS);
    // Knie und Stiefelschaft
    rrect(c, -10, -19, 7, 4, 1.5, torso, null); rrect(c, 2, -19, 8, 4, 1.5, torso, null);
    rrect(c, -12, -9, 10, 5, 1.5, '#1c1c22', null); rrect(c, 2, -9, 11, 5, 1.5, '#1c1c22', null);
    rrect(c, -12, -5, 10, 5, 2, '#141418', legS, 0.8);
    rrect(c, 2, -5, 11, 5, 2, '#141418', legS, 0.8);
    c.translate(0, br);
    // hinterer Arm (verschwindet halb hinter dem Rumpf)
    c.lineCap = 'round';
    line(c, -8, -60, -14, -46, torsoS, 6.4); line(c, -14, -46, -11, -34, torsoS, 5.6);
    line(c, -8, -60, -14, -46, torso, 4.6); line(c, -14, -46, -11, -34, torso, 3.8);
    circ(c, -11, -33, 2.6, '#2a2228', null);
    poly(c, [[-11, -64], [11, -64], [9, -30], [-9, -30]], torso, torsoS, 1.4);
    // Kragen, Gurt mit Schnalle
    poly(c, [[-6, -64], [6, -64], [3, -58], [-3, -58]], '#141418', null);
    rrect(c, -10, -36, 19, 4, 1, '#1c1a18', torsoS, 0.6);
    rrect(c, -1.5, -36.5, 4, 5, 1, '#c8a24a', null);
  }
  /* vorderer Arm: Schulter → Ellbogen → Hand am Waffengriff */
  function frontArm(c, e, col, colS, glove = '#2a2228') {
    // Schulter vorne → Ellbogen → Hand am Griff (liegt vor dem Rumpf)
    const a = e.sword === undefined ? 0.35 : e.sword;
    const hx = PIV[0] - Math.sin(a) * 1.5, hy = PIV[1] + Math.cos(a) * 1.5;
    const ex = 12 + Math.min(0, Math.sin(a)) * 3, ey = -47;
    c.lineCap = 'round';
    line(c, 8, -61, ex, ey, colS, 6.6); line(c, ex, ey, hx, hy, colS, 5.8);
    line(c, 8, -61, ex, ey, col, 4.8); line(c, ex, ey, hx, hy, col, 4);
    circ(c, hx, hy, 3.2, glove, colS, 0.8);
    ell(c, 8, -62, 6.5, 5, 0.3, col, colS, 1);
  }
  function shieldFx(c, e, col) {
    const g = e.shieldGlow || 0;
    if (g > 0.01) {
      glowDot(c, 18, -46, 40 + g * 20, col, g * 0.8);
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = `rgba(200,230,255,${0.8 * g})`; c.lineWidth = 2;
      c.beginPath(); c.ellipse(22, -46, 8, 28, 0, -1.3, 1.3); c.stroke(); c.restore();
    }
  }

  /* ================= SCHÜTZE ================= */
  function schuetzeWeapon(c, e, t, i) {
    c.save();
    c.translate(PIV[0], PIV[1]);
    c.rotate(e.sword === undefined ? 0.35 : e.sword);
    const g = e.swordGlow || 0;
    if (i === 0) { // Bogen (Wurfarme quer zur Schussachse)
      c.beginPath(); c.moveTo(-16, -6); c.quadraticCurveTo(0, -22, 16, -6);
      c.strokeStyle = fc('#6a4a2a'); c.lineWidth = 3; c.stroke();
      c.strokeStyle = fc('#e0d0b0'); c.lineWidth = 0.7;
      c.beginPath(); c.moveTo(-16, -6); c.lineTo(0, 2 - (e.drawB || 0) * 6); c.lineTo(16, -6); c.stroke();
      line(c, 0, 4, 0, -24, '#c8b090', 1);
      poly(c, [[-2, -24], [2, -24], [0, -29]], '#e0e0e8', null);
    } else if (i === 1) { // Revolver
      rrect(c, -2.5, -4, 5, 10, 2, '#4a3020', '#a07a50', 1);
      rrect(c, -4, -14, 8, 9, 3, '#5a5a62', '#d0d0e0', 1);
      rrect(c, -1.6, -30, 3.2, 17, 1, '#3a3a42', '#c0c0d0', 0.9);
    } else if (i === 2) { // Scharfschützengewehr
      rrect(c, -3, -8, 6, 14, 2, '#3a3e2c', '#8a9070', 1);
      rrect(c, -2, -50, 4, 44, 1, '#22241c', '#8a8a7a', 0.9);
      rrect(c, -6.5, -30, 4.5, 14, 2, '#1a1a16', '#a0a090', 0.9);
      glowDot(c, -4, -30, 3, '#6ad0ff', 0.7);
      line(c, 0, -14, 4, -2, '#3a3a34', 1.4); line(c, 0, -14, -4, -2, '#3a3a34', 1.4);
    } else if (i === 3) { // Smartgun
      rrect(c, -4, -10, 8, 16, 2, '#2a1a3a', '#ff4fd0', 1);
      rrect(c, -3, -32, 6, 22, 2, '#1a1a24', '#a0a0c0', 1);
      line(c, -3, -22, 3, -22, '#ff4fd0', 1.2);
      glowDot(c, 0, -32, 6, '#ff4fd0', 0.8);
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = 'rgba(255,80,208,0.6)'; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, 10, 6, 26); c.stroke(); c.restore();
    } else { // Railgun
      rrect(c, -4, -8, 8, 14, 2, '#c8d4e4', '#ffffff', 1);
      rrect(c, -2.6, -56, 2, 48, 0.6, '#5a6478', '#bfe8ff', 0.8);
      rrect(c, 0.6, -56, 2, 48, 0.6, '#5a6478', '#bfe8ff', 0.8);
      for (let k = 0; k < 4; k++) { rrect(c, -4, -46 + k * 9, 8, 3, 1, '#3a4458', '#46b8ff', 0.6); glowDot(c, 0, -45 + k * 9, 5, '#46b8ff', 0.4 + Math.sin(t * 6 + k) * 0.2 + g * 0.5); }
    }
    if (g > 0.01) glowDot(c, 0, -34, 16 + g * 20, '#fff2c0', g);
    c.restore();
  }
  FIG.schuetze = (c, e, t) => {
    const i = EPI(e);
    const br = Math.sin(t * 2.2) * 1;
    const pal = [
      ['#2a3a24', '#7aa060', '#3a4a2a', '#9ac070'],
      ['#3a2a1e', '#a07a50', '#5a3e28', '#c8a070'],
      ['#3a3e2c', '#8a9070', '#4a5038', '#a0a880'],
      ['#1a1a2a', '#6a6aa0', '#2a1a3a', '#ff4fd0'],
      ['#c8d0dc', '#ffffff', '#d8e0ec', '#ffffff'],
    ][i];
    gearBack(c, e, t);
    if (i === 1) poly(c, [[-11, -62], [-4, -62], [-8, -8], [-20 + Math.sin(t * 3) * 2, -10]], '#4a3020', '#a07a50');
    if (i === 0) poly(c, [[-11, -62], [-4, -62], [-7, -6], [-22 + Math.sin(t * 3) * 3, -4]], '#24361e', '#6a9050');
    c.save();
    body(c, pal[0], pal[1], pal[2], pal[3], br);
    c.rotate(e.lean || 0);
    if (i === 0) { line(c, -10, -60, 8, -34, '#5a3a20', 2); rrect(c, -13, -64, 6, 18, 2, '#4a3020', '#8a6a4a', 0.8); for (let k = 0; k < 3; k++) line(c, -11 + k * 2, -64, -12 + k * 2, -70, '#e0e0e0', 0.8); }
    if (i === 2) for (let k = 0; k < 3; k++) rrect(c, -8 + k * 6, -48, 4, 7, 1, '#2a2e22', null);
    if (i === 3) { line(c, -11, -60, -11, -38, '#ff4fd0', 1.2); glowDot(c, -11, -48, 8, '#ff4fd0', 0.6); }
    if (i === 4) { rrect(c, -9, -58, 18, 12, 3, '#3a4458', '#46b8ff', 1); glowDot(c, 0, -52, 10, '#46b8ff', 0.6); }
    schuetzeWeapon(c, e, t, i);
    frontArm(c, e, pal[2], pal[3]);
    // Kopf
    if (i === 0) {
      circ(c, 2, -74, 8, '#c8a080', null);
      poly(c, [[-9, -70], [-6, -86], [4, -88], [12, -78], [10, -70], [6, -76], [-3, -76]], '#2a3a24', '#9ac070', 1.2);
      glowDot(c, 7, -75, 5, '#ffe7a0', 0.5);
    } else if (i === 1) {
      circ(c, 2, -74, 8, '#c8a080', null);
      ell(c, 2, -82, 15, 3, 0, '#3a2414', '#a07a50', 1.1);
      rrect(c, -6, -92, 16, 10, 3, '#3a2414', '#a07a50', 1.1);
      rrect(c, 0, -77, 10, 4, 2, '#2a1a10', '#ffcf6a', 1);
      glowDot(c, 6, -75, 6, '#ffcf6a', 0.7);
      poly(c, [[-4, -70], [10, -70], [8, -64], [-2, -64]], '#8a2a1a', null);
    } else if (i === 2) {
      circ(c, 2, -74, 8, '#a88a70', null);
      rrect(c, -8, -84, 18, 8, 4, '#3a3e2c', '#a0a880', 1.2);
      rrect(c, 3, -78, 8, 4, 1.5, '#101418', null);
      line(c, -6, -80, -8, -70, '#1a1a1a', 1.4);
      circ(c, -8, -70, 1.6, '#1a1a1a');
    } else if (i === 3) {
      rrect(c, -7, -86, 17, 18, 6, '#c8987a', null);
      poly(c, [[-7, -86], [10, -86], [12, -92], [-4, -94]], '#ff4fd0', null);
      rrect(c, -1, -79, 12, 4, 1.5, '#1a0a14', '#4ff0ff', 1);
      glowDot(c, 6, -77, 9, '#4ff0ff', 0.9);
    } else {
      rrect(c, -8, -90, 19, 20, 8, '#e8eef6', '#ffffff', 1.4);
      poly(c, [[0, -84], [11, -84], [11, -78], [0, -78]], '#0a1a2a', null);
      glowDot(c, 6, -81, 9, '#46b8ff', 0.9);
    }
    gearFront(c, e, t, 36);
    shieldFx(c, e, '#ffe7a0');
    c.restore();
  };

  /* ================= ARKANIST ================= */
  function arkFocus(c, e, t, i) {
    c.save();
    c.translate(PIV[0], PIV[1]);
    c.rotate(e.sword === undefined ? 0.35 : e.sword);
    const g = e.swordGlow || 0;
    const col = ['#c890ff', '#ff7a2a', '#d8e0a0', '#4ff0ff', '#b48aff'][i];
    if (i === 0) {
      line(c, 0, 10, 0, -44, '#4a3020', 2.6);
      circ(c, 0, -48, 5, '#5a2a8a', '#e0c0ff', 1);
      glowDot(c, 0, -48, 18 + g * 18 + Math.sin(t * 4) * 3, col, 0.9);
    } else if (i === 1) {
      line(c, 0, 0, 0, -20, '#c8987a', 4);
      glowDot(c, 0, -24, 20 + g * 18 + Math.sin(t * 8) * 3, '#ff6a20', 0.9);
      glowDot(c, 0, -24, 8, '#ffd27a', 0.9);
      if (R() < 0.5) emit(c, (R() - 0.5) * 6, -26, { vy: -60, vx: (R() - 0.5) * 30, life: 0.4, size: 2.2 * FX.S.u, color: R() < 0.5 ? '#ff8a3a' : '#ffd27a', type: 'glow', drag: 1 });
    } else if (i === 2) {
      line(c, 0, 0, 0, -16, '#3a4030', 4);
      rrect(c, -7, -24, 14, 9, 2, '#20221a', '#a0a880', 1);
      rrect(c, -5, -22, 10, 5, 1, '#1a3020', '#a0ffa0', 0.6);
      glowDot(c, 0, -20, 8, '#a0ffa0', 0.5);
    } else if (i === 3) {
      line(c, 0, 0, 0, -18, '#2a2a3a', 4);
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = `rgba(80,240,255,${0.7})`; c.lineWidth = 1;
      for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(0, -24, 5 + k * 4 + Math.sin(t * 4 + k) * 1, 0, Math.PI * 2); c.stroke(); }
      c.restore();
      glowDot(c, 0, -24, 16 + g * 18, col, 0.8);
    } else {
      line(c, 0, 0, 0, -18, '#d8e0ec', 4);
      glowDot(c, 0, -26, 20 + g * 20 + Math.sin(t * 3) * 4, col, 0.9);
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = 'rgba(200,170,255,0.6)'; c.lineWidth = 1;
      c.beginPath(); c.ellipse(0, -26, 12, 4, t * 2, 0, Math.PI * 2); c.stroke(); c.restore();
    }
    c.restore();
  }
  FIG.arkanist = (c, e, t) => {
    const i = EPI(e);
    const lev = i === 4 ? -8 + Math.sin(t * 2) * 3 : 0;
    const br = Math.sin(t * 2) * 1.2;
    gearBack(c, e, t);
    c.save(); c.translate(0, lev);
    if (i === 0 || i === 4) {
      // Robe
      const rc = i === 0 ? ['#2a1a4a', '#b080ff'] : ['#1a2034', '#b48aff'];
      poly(c, [[-16, 0], [16, 0], [10, -64], [-10, -64]], rc[0], rc[1], 1.4);
      for (let k = 0; k < 3; k++) glowDot(c, 0, -50 + k * 14, 8, i === 0 ? '#c890ff' : '#b48aff', 0.25 + Math.sin(t * 3 + k) * 0.15);
      c.translate(0, br * 0.5);
    } else {
      const pal = [null, ['#3a2a20', '#c09060', '#6a3a2a', '#e0a070'], ['#3a3e2c', '#8a9070', '#3a4030', '#a0a880'], ['#141428', '#4ff0ff', '#1a1a34', '#6af0ff']][i];
      body(c, pal[0], pal[1], pal[2], pal[3], br);
    }
    c.rotate(e.lean || 0);
    if (i === 1) { for (let k = 0; k < 3; k++) rrect(c, -9 + k * 6, -38, 4, 9, 1, '#9fe8ff', '#ffffff', 0.6); }
    if (i === 3) { for (let k = 0; k < 4; k++) line(c, -8 + k * 5, -62, -10 + k * 6, -40, '#4ff0ff', 0.7); }
    arkFocus(c, e, t, i);
    { const ac = [['#2a1a4a', '#b080ff'], ['#6a3a2a', '#e0a070'], ['#3a4030', '#a0a880'], ['#1a1a34', '#6af0ff'], ['#1a2034', '#b48aff']][i]; frontArm(c, e, ac[0], ac[1], i === 1 ? '#c8987a' : '#2a2228'); }
    // Kopf
    if (i === 0) {
      circ(c, 2, -73, 8, '#d0b090', null);
      poly(c, [[-12, -78], [16, -78], [6, -84], [-4, -108], [-2, -84]], '#2a1a4a', '#b080ff', 1.3);
      glowDot(c, -4, -106, 8, '#ffe7a0', 0.7);
      poly(c, [[-2, -68], [8, -68], [4, -56]], '#e8e8f0', null);
      glowDot(c, 6, -74, 5, '#c890ff', 0.8);
    } else if (i === 1) {
      circ(c, 2, -74, 9, '#d0a888', null);
      poly(c, [[-7, -82], [11, -82], [9, -86], [-5, -86]], '#2a1a10', null);
      circ(c, 6, -75, 1.4, '#ff6a20'); glowDot(c, 6, -75, 6, '#ff6a20', 0.8);
      line(c, -2, -70, 6, -70, '#5a2a1a', 1);
    } else if (i === 2) {
      circ(c, 2, -74, 8, '#a88a70', null);
      rrect(c, -8, -86, 19, 10, 5, '#3a4030', '#a0a880', 1.2);
      rrect(c, -10, -80, 4, 8, 1, '#1a1a1a', null);
      rrect(c, 2, -79, 9, 4, 1.5, '#1a2a20', '#a0ffa0', 0.8);
      // Begleitdrohne
      const dx = -22 + Math.sin(t * 1.5) * 4, dy = -96 + Math.sin(t * 3) * 3;
      ell(c, dx, dy, 7, 3, 0, '#3a3e34', '#a0a890', 1);
      line(c, dx - 9, dy - 3, dx + 9, dy - 3, '#c0c0c0', 0.8 + Math.abs(Math.sin(t * 40)));
      glowDot(c, dx, dy + 1, 5, '#ff3020', 0.8);
    } else if (i === 3) {
      poly(c, [[-10, -64], [12, -64], [10, -86], [0, -92], [-9, -84]], '#1a1a34', '#6af0ff', 1.3);
      rrect(c, -2, -80, 12, 4, 1.5, '#ff4fd0', null);
      glowDot(c, 4, -78, 10, '#ff4fd0', 0.9);
      for (let k = 0; k < 3; k++) line(c, -8, -70 + k * 3, -16 - k * 3, -40 + k * 6, '#4ff0ff', 0.6);
    } else {
      rrect(c, -7, -88, 17, 20, 8, '#d8d0e8', null);
      circ(c, 4, -79, 1.8, '#b48aff'); glowDot(c, 4, -79, 9, '#b48aff', 1);
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = 'rgba(200,170,255,0.8)'; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(1, -94, 11, 3, 0, 0, Math.PI * 2); c.stroke(); c.restore();
      glowDot(c, 1, -94, 18, '#b48aff', 0.4);
    }
    gearFront(c, e, t, 30);
    shieldFx(c, e, ['#c890ff', '#9fe8ff', '#d8e0a0', '#4ff0ff', '#b48aff'][i]);
    c.restore();
  };

  /* ================= SCHATTEN ================= */
  function blade(c, e, t, i) {
    c.save();
    c.translate(PIV[0], PIV[1]);
    c.rotate(e.sword === undefined ? 0.35 : e.sword);
    const col = ['#d0c8e0', '#d8d8e0', '#c0c0c0', '#c8ffb0', '#bfeaff'][i];
    const g = e.swordGlow || 0;
    rrect(c, -1.5, -2, 3, 8, 1, '#2a2a30', '#6a6a7a', 0.8);
    if (i === 1) { rrect(c, -1, -44, 2, 42, 0.5, '#d8d8e0', '#ffffff', 0.6); circ(c, 0, 6, 3, '#c8a24a', null); }
    else if (i === 3) { poly(c, [[-2, -2], [2, -2], [8, -40], [0, -36]], col, '#ffffff', 0.8); glowDot(c, 4, -20, 12, '#a0ff6a', 0.5); }
    else if (i === 4) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) glowDot(c, 0, -6 - k * 6, 7, '#46b8ff', 0.6); c.restore(); rrect(c, -1, -32, 2, 30, 1, '#ffffff', null); }
    else poly(c, [[-2.4, -2], [2.4, -2], [1.6, -26], [0, -30], [-1.6, -26]], col, '#ffffff', 0.9);
    if (g > 0.01) glowDot(c, 0, -26, 14 + g * 18, '#c8b0ff', g);
    c.restore();
  }
  FIG.schatten = (c, e, t) => {
    const i = EPI(e);
    const br = Math.sin(t * 2.6) * 1;
    const pal = [
      ['#1a1424', '#7a60a0', '#221a30', '#b07aff'],
      ['#1e1a22', '#8a7a9a', '#2a2030', '#ffcf6a'],
      ['#1a1c18', '#5a6050', '#22261e', '#7a8a60'],
      ['#1a2a1a', '#6aa06a', '#1a2a1a', '#a0ff6a'],
      ['#141c2c', '#6a8ab0', '#1a2438', '#8fd8ff'],
    ][i];
    gearBack(c, e, t);
    if (i === 0) poly(c, [[-10, -62], [-3, -62], [-6, -10], [-24 + Math.sin(t * 3) * 3, -8]], '#140e1e', '#6a50a0');
    if (i === 4) { c.save(); c.globalAlpha *= 0.3; c.translate(-6 + Math.sin(t * 7) * 2, 0); }
    if (i === 4) { poly(c, [[-9, -64], [9, -64], [8, -4], [-8, -4]], '#46b8ff', null); c.restore(); }
    c.save();
    body(c, pal[0], pal[1], pal[2], pal[3], br);
    c.rotate((e.lean || 0) + 0.04);
    line(c, -10, -60, 8, -36, pal[3], 1.2);
    // zweite Klinge vorne
    if (i !== 3) {
      c.save(); c.translate(-12, -33); c.rotate(2.75 + Math.sin(t * 2) * 0.05);
      poly(c, [[-1.6, 0], [1.6, 0], [1, -16], [0, -19], [-1, -16]], '#d8d0e8', '#ffffff', 0.7);
      c.restore();
    } else {
      poly(c, [[10, -54], [32, -66], [12, -50]], '#c8ffb0', '#ffffff', 0.8);
      glowDot(c, 22, -60, 10, '#a0ff6a', 0.5);
    }
    blade(c, e, t, i);
    frontArm(c, e, pal[2], pal[3]);
    // Kopf
    if (i === 0) {
      poly(c, [[-9, -64], [11, -64], [9, -82], [0, -88], [-8, -80]], '#1a1424', '#b07aff', 1.3);
      rrect(c, -2, -76, 12, 6, 2, '#0a0610', null);
      glowDot(c, 6, -74, 6, '#d0b0ff', 0.9);
    } else if (i === 1) {
      rrect(c, -7, -86, 17, 18, 6, '#d0b090', null);
      rrect(c, -1, -80, 12, 5, 2, '#1a1010', '#ffcf6a', 0.8);
      glowDot(c, 6, -78, 5, '#ffcf6a', 0.7);
      rrect(c, -6, -100, 14, 14, 2, '#141018', '#8a7a9a', 1);
      ell(c, 1, -86, 12, 2.5, 0, '#141018', '#8a7a9a', 1);
    } else if (i === 2) {
      rrect(c, -7, -86, 17, 18, 7, '#1a1c18', '#5a6050', 1.2);
      rrect(c, 1, -82, 4, 6, 1.5, '#0a1a0a', '#7aff6a', 0.8);
      rrect(c, 6, -82, 4, 6, 1.5, '#0a1a0a', '#7aff6a', 0.8);
      glowDot(c, 3, -79, 6, '#7aff6a', 0.9); glowDot(c, 8, -79, 6, '#7aff6a', 0.9);
    } else if (i === 3) {
      rrect(c, -7, -86, 17, 18, 6, '#2a3a2a', '#c0ffa0', 1.2);
      line(c, -2, -78, 10, -78, '#a0ff6a', 2);
      glowDot(c, 4, -78, 9, '#a0ff6a', 0.9);
    } else {
      rrect(c, -7, -88, 17, 20, 8, '#1a2438', '#8fd8ff', 1.3);
      poly(c, [[0, -82], [10, -82], [10, -78], [0, -78]], '#bfeaff', null);
      glowDot(c, 5, -80, 10, '#46b8ff', 0.9);
    }
    gearFront(c, e, t, 26);
    shieldFx(c, e, ['#b07aff', '#ffcf6a', '#7aff6a', '#a0ff6a', '#8fd8ff'][i]);
    c.restore();
  };
})();
