'use strict';
/* =========================================================
   EPOCHENBRUCH – Figuren der Spezialgegner
   ========================================================= */
(() => {
  const { fc, poly, circ, ell, rrect, line, glowDot, emit } = FIG._h;
  const R = Math.random;
  const sd = e => e.seed || 0;

  FIG.troll = (c, e, t) => {
    const br = Math.sin(t * 1.6 + sd(e)) * 1.6;
    rrect(c, -18, -34, 14, 30, 6, '#4a5a3a', '#9ab07a', 1.3);
    rrect(c, 4, -34, 14, 30, 6, '#4a5a3a', '#9ab07a', 1.3);
    c.save(); c.translate(0, br);
    ell(c, -2, -60, 26, 30, 0.1, '#5a6a44', '#b0c890', 1.7);
    ell(c, 2, -52, 16, 14, 0, '#7a7a5a', null);
    ell(c, 14, -86, 13, 11, -0.2, '#5a6a44', '#b0c890', 1.5);
    poly(c, [[18, -80], [26, -78], [22, -74]], '#f0ead0', null);
    circ(c, 18, -89, 2, '#ffcf4a'); glowDot(c, 18, -89, 7, '#ffcf4a', 0.9);
    // Keule
    c.save(); c.translate(-20, -64); c.rotate(-0.5 + (e.atk || 0) * 2.2);
    line(c, 0, 0, 0, -40, '#5a3a20', 5);
    ell(c, 0, -46, 9, 12, 0, '#6a4a2a', '#a07a50', 1.3);
    c.restore();
    // Regeneration sichtbar
    if (R() < 0.08) emit(c, (R() - 0.5) * 30, -40 - R() * 40, { vy: -30, life: 0.9, size: 2 * FX.S.u, color: '#6aff9a', type: 'glow' });
    c.restore();
  };

  FIG.shieldsmith = (c, e, t) => {
    const br = Math.sin(t * 2.4 + sd(e)) * 1;
    poly(c, [[-9, -32], [-2, -32], [-3, -4], [-10, -4]], '#3a2a1e', '#a07a50');
    poly(c, [[2, -32], [9, -32], [10, -4], [3, -4]], '#3a2a1e', '#a07a50');
    c.save(); c.translate(0, br);
    poly(c, [[-11, -64], [11, -64], [9, -30], [-9, -30]], '#5a4a30', '#d0a868', 1.3);
    rrect(c, -9, -50, 18, 12, 2, '#3a2a1a', '#a07a50', 1);
    for (let i = 0; i < 3; i++) line(c, -6 + i * 6, -48, -6 + i * 6, -40, '#c0c0c8', 1.2);
    circ(c, 2, -74, 8, '#d0a888', null);
    rrect(c, -7, -86, 18, 8, 3, '#4a3a20', '#d0a868', 1.1);
    circ(c, 4, -78, 3.2, '#2a2010', '#ffcf6a', 1); circ(c, -2, -78, 3.2, '#2a2010', '#ffcf6a', 1);
    glowDot(c, 4, -78, 6, '#ffcf6a', 0.7);
    // Schraubenschlüssel
    c.save(); c.translate(10, -60); c.rotate(0.4 + (e.atk || 0) * 1.2);
    line(c, 0, 0, 0, -26, '#9a9aa8', 3);
    c.beginPath(); c.arc(0, -29, 5, 0.6, Math.PI * 2 - 0.6); c.strokeStyle = fc('#c0c0d0'); c.lineWidth = 3; c.stroke();
    c.restore();
    // schwebende Schildplatte
    const fy = -98 + Math.sin(t * 2) * 3;
    rrect(c, -10, fy, 20, 10, 2, '#6a5030', '#ffcf6a', 1.2);
    glowDot(c, 0, fy + 5, 14, '#ffcf6a', 0.4);
    c.restore();
  };

  FIG.medic = (c, e, t) => {
    const br = Math.sin(t * 2.4 + sd(e)) * 1;
    poly(c, [[-9, -32], [-2, -32], [-3, -4], [-10, -4]], '#3a3e30', '#8a9070');
    poly(c, [[2, -32], [9, -32], [10, -4], [3, -4]], '#3a3e30', '#8a9070');
    c.save(); c.translate(0, br);
    poly(c, [[-11, -66], [11, -66], [10, -32], [-10, -32]], '#3a4030', '#a0a880', 1.3);
    rrect(c, -7, -56, 14, 14, 2, '#e8e8e8', null);
    rrect(c, -1.8, -54, 3.6, 10, 0.5, '#d02020', null);
    rrect(c, -5, -50.8, 10, 3.6, 0.5, '#d02020', null);
    circ(c, 2, -74, 8, '#c8a080', null);
    rrect(c, -8, -86, 19, 10, 5, '#3a4030', '#a0a880', 1.2);
    rrect(c, 0, -88, 6, 6, 1, '#e8e8e8', null);
    // Medikit und Pistole
    rrect(c, -22, -48, 12, 10, 2, '#e8e8e8', '#ffffff', 1);
    rrect(c, -18, -46, 4, 6, 0.5, '#d02020', null);
    line(c, 8, -60, 20, -56, '#3a4030', 3.5);
    rrect(c, 18, -59, 10, 5, 1, '#1a1a16', '#8a8a7a', 0.8);
    glowDot(c, -16, -43, 10, '#ff6a6a', 0.3 + Math.sin(t * 4) * 0.15);
    c.restore();
  };

  FIG.hologram = (c, e, t) => {
    const phased = e.phased;
    const fl = phased ? 0.35 + R() * 0.25 : 0.85 + Math.sin(t * 20) * 0.05;
    const jx = phased ? (R() - 0.5) * 4 : 0;
    c.save();
    c.globalAlpha *= fl;
    c.translate(jx, 0);
    const col = '#8ff0ff';
    poly(c, [[-9, -32], [-2, -32], [-3, -4], [-10, -4]], '#103040', col, 1);
    poly(c, [[2, -32], [9, -32], [10, -4], [3, -4]], '#103040', col, 1);
    poly(c, [[-12, -66], [12, -66], [10, -32], [-10, -32]], '#103848', col, 1.3);
    rrect(c, -7, -88, 17, 20, 6, '#104050', col, 1.3);
    line(c, -2, -79, 10, -79, '#ffffff', 2);
    glowDot(c, 4, -79, 9, col, 1);
    // Klinge
    const a = e.atk || 0;
    poly(c, [[10, -58], [34 + a * 8, -70 + a * 8], [12, -52]], '#dffcff', null);
    // Scanlinien
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = 'rgba(140,240,255,0.35)'; c.lineWidth = 1;
    for (let y = -88; y < 0; y += 5) { const yy = y + ((t * 30) % 5); c.beginPath(); c.moveTo(-12, yy); c.lineTo(12, yy); c.stroke(); }
    c.restore();
    glowDot(c, 0, -46, 40, col, phased ? 0.15 : 0.3);
  };

  FIG.nanoswarm = (c, e, t) => {
    const hov = Math.sin(t * 1.4 + sd(e)) * 5 - 20;
    c.save(); c.translate(0, hov);
    const n = 46;
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const k = i / n;
      const a = t * (0.8 + k) + i * 2.4;
      const r = 8 + (i % 7) * 4 + Math.sin(t * 2 + i) * 3;
      const x = Math.cos(a) * r * 1.1, y = -46 + Math.sin(a * 1.3) * r * 1.2;
      c.fillStyle = i % 5 ? 'rgba(140,216,255,0.85)' : 'rgba(255,255,255,0.9)';
      const s = 2 + (i % 3);
      c.fillRect(x - s / 2, y - s / 2, s, s);
    }
    c.restore();
    glowDot(c, 0, -46 + hov, 28, '#46b8ff', 0.45);
    // Kernauge
    const a2 = e.atk || 0;
    glowDot(c, 4, -50 + hov, 10 + a2 * 8, '#ffffff', 0.9);
  };
  FIG.brain = (c, e, t) => {
    const hov = Math.sin(t * 1.3) * 6 - 22;
    c.save(); c.translate(0, hov);
    // Tentakel/Kabel
    for (let i = 0; i < 5; i++) {
      c.beginPath(); c.moveTo(-14 + i * 7, -50);
      c.quadraticCurveTo(-18 + i * 9 + Math.sin(t * 2 + i) * 6, -24, -16 + i * 8 + Math.sin(t * 3 + i) * 8, -6);
      c.strokeStyle = fc('#6a4a9a'); c.lineWidth = 2.2; c.stroke();
    }
    // Glaskuppel
    c.save(); c.globalAlpha *= 0.35; circ(c, 0, -80, 36, '#1a1030', '#c8b0ff', 1.5); c.restore();
    // Hirn
    ell(c, 0, -80, 28, 22, 0, '#c87aa8', '#ffc0e0', 1.6);
    for (let i = 0; i < 6; i++) {
      c.beginPath(); c.arc(-14 + i * 6, -82 + (i % 2) * 6, 6, Math.PI * 0.9, Math.PI * 2.1);
      c.strokeStyle = fc('#8a3a6a'); c.lineWidth = 1.4; c.stroke();
    }
    line(c, 0, -102, 0, -60, '#8a3a6a', 1.2);
    const p = 0.6 + Math.sin(t * 4) * 0.3 + (e.atk || 0);
    glowDot(c, 0, -80, 40 * p, '#b48aff', 0.5);
    rrect(c, -16, -56, 32, 8, 3, '#3a3448', '#c8b0ff', 1.2);
    glowDot(c, 10, -52, 6, '#ff4fd0', 0.9);
    c.restore();
  };
})();
