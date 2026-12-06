'use strict';
/* =========================================================
   EPOCHENBRUCH – Finisher Akt 2–5
   steam: Druckkammer-Kollaps · airstrike: Luftschlag
   glitch: Systemabsturz · singularity: Singularität
   ========================================================= */

/* Hilfsfiguren */
FIG.jet = (c, e, t) => {
  const { poly, glowDot } = FIG._h;
  poly(c, [[30, 0], [-26, -6], [-34, -18], [-20, -6], [-30, 0], [-20, 6], [-34, 18], [-26, 6]], '#2a2e34', '#a0a8b0', 1.4);
  poly(c, [[6, -2], [-14, -30], [-20, -30], [-8, -2]], '#3a3e44', '#a0a8b0', 1);
  poly(c, [[6, 2], [-14, 30], [-20, 30], [-8, 2]], '#3a3e44', '#a0a8b0', 1);
  glowDot(c, -36, 0, 18, '#ff9a3a', 1);
  glowDot(c, -48, 0, 12, '#ffd27a', 0.8);
};
FIG.blackhole = (c, e, t) => {
  const r = e.r || 0;
  if (r < 0.5) return;
  const prev = c.globalCompositeOperation;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = i === 1 ? 'rgba(180,140,255,0.8)' : 'rgba(90,170,255,0.6)';
    c.lineWidth = 3 + i * 2;
    c.beginPath(); c.ellipse(0, 0, r * (1.7 + i * 0.35), r * (0.45 + i * 0.1), t * (1.5 + i), 0, Math.PI * 2); c.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const a = t * 3 + i * 0.45, rr = r * (1.2 + (i % 3) * 0.3);
    c.strokeStyle = `rgba(200,170,255,${0.5})`; c.lineWidth = 1.4;
    c.beginPath(); c.arc(0, 0, rr, a, a + 0.6); c.stroke();
  }
  c.drawImage(FX.glow('#8a5aff'), -r * 3, -r * 3, r * 6, r * 6);
  c.globalCompositeOperation = prev;
  c.fillStyle = '#000';
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(255,240,255,0.9)'; c.lineWidth = 1.5;
  c.beginPath(); c.arc(0, 0, r * 1.03, 0, Math.PI * 2); c.stroke();
};

async function runFinisher(fn) {
  B.busy = true;
  B.finUsed = true;
  B.fin = 0;
  deselect();
  updateBattleUI();
  UI.battle.classList.add('cine');
  const S = FX.S, p = pe();
  p.spot = true;
  S.dimTarget = 0.82;
  S.barsTarget = 1;
  showCine(B.ep.finisher.name.toUpperCase(), 'Finisher');
  try {
    await FINISHERS[fn]();
  } catch (err) { console.error(err); }
  hideCine();
  S.dimTarget = 0;
  S.barsTarget = 0;
  FX.slowmo(1);
  FX.tween(p, { sword: 0.35, swordGlow: 0, lean: 0, rot: 0 }, 600, 'out');
  await FX.tween(p, { ox: 0, oy: 0 }, 480, 'inOut');
  p.spot = false;
  p.eye = null;
  if (B) {
    B.enemies.forEach(e => { e.ent.spot = false; });
    UI.battle.classList.remove('cine');
    B.busy = false;
    updateBattleUI();
    await checkVictory();
  }
}

function centerX(al) { return al.reduce((s, e) => s + e.ent.x, 0) / al.length; }
async function finishHits(al, opts = {}, gap = 70) {
  for (const e of al) {
    if (e.dead) continue;
    hitEnemy(e, calcDmg(finisherDmg(), B.player, e), Object.assign({ heavy: true, holy: true }, opts));
    await wait(gap);
  }
}

const FINISHERS = {
  /* ---------- Steampunk: Druckkammer-Kollaps ---------- */
  async steam() {
    const S = FX.S, u = S.u, p = pe();
    const al = alive();
    FX.slowmo(0.6);
    p.eye = '#ff3020';
    // Druck aufbauen
    await FX.tween(p, { oy: -6 * u, lean: -0.12, sword: -0.6 }, 400, 'inOut');
    for (let i = 0; i < 9; i++) {
      FX.spawn({ x: p.x - 26 * u, y: p.y - 84 * u, vx: FX.rnd(-60, -20) * u, vy: FX.rnd(-120, -60) * u, life: 1.2, size: 10 * u, grow: 30 * u, color: '#d8e0e0', type: 'smoke', alpha: 0.5 });
      FX.converge(p.x + 4 * u, p.y - 60 * u, { n: 10, color: i % 2 ? '#9fe8ff' : '#ffcf6a', radius: 1.4, home: 6, life: 0.6, stagger: 0.15 });
      for (let k = 0; k < 3; k++) FX.spawn({ x: p.x + FX.rnd(-30, 30) * u, y: p.y - FX.rnd(0, 90) * u, vy: FX.rnd(-80, -40) * u, life: 1.4, size: FX.rnd(2, 4) * u, color: '#bff0ff', type: 'bubble', alpha: 0.8 });
      p.swordGlow = i / 8;
      FX.shake(0.05 + i * 0.02);
      FX.light(p.x + 12 * u, p.y - 82 * u, { r: 60 + i * 12, color: '#ff3020', life: 0.3 });
      await wait(110);
    }
    // Ansturm
    const cx = centerX(al);
    FX.slowmo(0.4);
    await FX.tween(p, { ox: cx - p.x - 60 * u, oy: -90 * u, sword: -1.4, lean: -0.2 }, 380, 'out');
    FX.slowmo(1);
    await FX.tween(p, { oy: 0, sword: 2.6, lean: 0.25 }, 130, 'in');
    // Einschlag
    al.forEach(e => { e.ent.spot = true; });
    const gy = S.groundY, ix = cx - 30 * u;
    FX.hitstop(150);
    FX.flash(1, '210,250,255');
    FX.shake(1.15);
    for (let k = 0; k < 4; k++) setTimeout(() => {
      const r = FX.spawn({ x: ix, y: gy, type: 'ring', size: 20 * u, grow: (1100 - k * 200) * u, life: 0.8, color: k % 2 ? '#9fe8ff' : '#ffffff', lw: (14 - k * 2) * u });
      r.flat = 0.25;
    }, k * 80);
    for (let i = 0; i < 40; i++) {
      const a = FX.rnd(-Math.PI, 0), v = FX.rnd(100, 500) * u;
      FX.spawn({ x: ix, y: gy - 10 * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: FX.rnd(1, 2.2), size: FX.rnd(14, 30) * u, grow: 40 * u, color: '#e8f4f4', type: 'smoke', alpha: 0.55, drag: 2 });
    }
    for (let i = 0; i < 90; i++) {
      const a = FX.rnd(-Math.PI, 0), v = FX.rnd(200, 800) * u;
      FX.spawn({ x: ix, y: gy - 6 * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: FX.rnd(0.6, 1.6), size: FX.rnd(2, 6) * u, color: '#bff0ff', type: i % 2 ? 'bubble' : 'spark', grav: 600 * u, drag: 1.5, alpha: 0.9 });
    }
    FX.shards(ix, gy, { n: 24, color: '#c09050' });
    FX.light(ix, gy - 40 * u, { r: 520, color: '#9fe8ff', life: 1.1, i: 1.2 });
    // Geysire unter jedem Gegner
    al.forEach((e, i) => setTimeout(() => {
      FX.beam(e.ent.x, { y0: -30, y1: gy + 4 * u, w: 50, life: 1.2, grow: 0.6, color: '#9fe8ff' });
      for (let j = 0; j < 40; j++) FX.spawn({ x: e.ent.x + FX.rnd(-24, 24) * u, y: gy, vx: FX.rnd(-40, 40) * u, vy: FX.rnd(-700, -250) * u, life: FX.rnd(0.6, 1.4), size: FX.rnd(2, 5) * u, color: '#dff8ff', type: j % 3 ? 'bubble' : 'glow', grav: 500 * u, alpha: 0.9 });
    }, 80 + i * 90));
    await wait(160);
    await finishHits(al, { holy: true });
    await wait(900);
  },

  /* ---------- Modern Warfare: Luftschlag ---------- */
  async airstrike() {
    const S = FX.S, u = S.u, p = pe();
    const al = alive();
    FX.slowmo(0.8);
    await FX.tween(p, { sword: -0.2, lean: -0.05 }, 300, 'out');
    FX.text(S.W / 2, S.groundY - 190 * u, '„Ziel markiert – Feuer frei!“', { color: '#d8e0a0', size: 15, life: 1.6, vy: -20 });
    // Laser-Markierung
    al.forEach(e => { e.ent.spot = true; });
    for (let i = 0; i < 14; i++) {
      al.forEach(e => {
        const h = hitPoint(e);
        FX.spawn({ x: h.x + FX.rnd(-3, 3) * u, y: h.y + FX.rnd(-3, 3) * u, life: 0.16, size: 6 * u, color: '#ff2020', type: 'glow' });
        FX.spawn({ x: h.x, y: h.y, type: 'ring', size: (30 - i * 2) * u, grow: 0, life: 0.12, color: '#ff4040', lw: 1.5 * u });
      });
      await wait(60);
    }
    // Überflug
    const jet = { fig: 'jet', x: -120, y: S.H * 0.13, s: 1.6, face: 1, z: 5, spot: true, noShadow: true, ox: 0, oy: 0 };
    S.entities.push(jet);
    FX.tween(jet, { x: S.W + 160 }, 750, 'lin').then(() => { S.entities = S.entities.filter(x => x !== jet); });
    for (let i = 0; i < 20; i++) setTimeout(() => FX.spawn({ x: jet.x - 40 * u, y: jet.y, vx: -40 * u, life: 0.8, size: 8 * u, grow: 16 * u, color: '#8a8890', type: 'smoke', alpha: 0.35 }), i * 35);
    FX.shake(0.35);
    await wait(380);
    // Raketen
    const shots = al.map((e, i) => new Promise(res => setTimeout(async () => {
      const h = hitPoint(e);
      const sx = h.x - 160 * u, sy = -20;
      const o = { x: sx, y: sy };
      const iv = setInterval(() => {
        FX.spawn({ x: o.x, y: o.y, life: 0.9, size: 5 * u, grow: 14 * u, color: '#bab4b0', type: 'smoke', alpha: 0.45 });
        FX.spawn({ x: o.x, y: o.y, life: 0.12, size: 8 * u, color: '#ffcf6a', type: 'glow' });
      }, 16);
      await FX.tween(o, { x: e.ent.x, y: S.groundY - 20 * u }, 260, 'in');
      clearInterval(iv);
      explosion(e.ent.x, S.groundY - 30 * u, 1.4);
      FX.beam(e.ent.x, { y0: S.groundY - 260 * u, y1: S.groundY, w: 40, life: 0.5, color: '#ffb060' });
      res();
    }, i * 170)));
    await wait(280);
    al.forEach((e, i) => setTimeout(() => { if (!e.dead) hitEnemy(e, calcDmg(finisherDmg(), B.player, e), { heavy: true }); }, i * 170 + 40));
    await Promise.all(shots);
    FX.hitstop(120);
    FX.flash(0.8, '255,190,120');
    FX.shake(1);
    for (let i = 0; i < 50; i++) FX.spawn({ x: FX.rnd(0, S.W), y: FX.rnd(-40, S.groundY * 0.5), vx: FX.rnd(-20, 20) * u, vy: FX.rnd(30, 90) * u, life: FX.rnd(1.2, 2.4), size: FX.rnd(1.5, 3) * u, color: '#ff9a4a', type: 'glow', delay: FX.rnd(0, 0.6) });
    await wait(1100);
  },

  /* ---------- Cyberpunk: Systemabsturz ---------- */
  async glitch() {
    const S = FX.S, u = S.u, p = pe();
    const al = alive();
    S.glitch = 1;
    FX.flash(0.4, '255,60,200');
    FX.slowmo(0.15);
    await wait(350);
    S.glitch = 0.5;
    const cols = ['#ff3fb4', '#4ff0ff', '#ffffff'];
    // Blitzsprünge zu jedem Gegner
    for (const e of al) {
      const fromX = p.x + p.ox, fromY = p.y - 50 * u;
      const tx = e.ent.x - (e.def.w * e.ent.s + 24) * u;
      for (let i = 0; i < 16; i++) {
        const k = i / 16;
        FX.spawn({ x: fromX + (tx - fromX) * k, y: fromY + FX.rnd(-40, 40) * u, life: 0.6, size: FX.rnd(3, 7) * u, color: cols[i % 3], type: 'square', rot: Math.random() * 3, alpha: 0.9 });
      }
      p.ox = tx - p.x;
      p.sword = 2.2;
      p.alpha = 1;
      const h = hitPoint(e);
      FX.ring(h.x, h.y, { color: '#ff3fb4', grow: 300, life: 0.3, lw: 4 });
      FX.burst(h.x, h.y, { n: 18, speed: 300, color: '#4ff0ff', type: 'square', grav: 0 });
      e.ent.flash = 1;
      e.ent.spot = true;
      S.glitch = 0.7;
      FX.shake(0.25);
      await wait(260);
      p.sword = -1.2;
    }
    // Zurück, eingefroren
    p.ox = 0; p.sword = 0.35;
    FX.slowmo(0.05);
    S.glitch = 0.3;
    FX.text(S.W / 2, S.groundY - 190 * u, 'SYSTEM_HALT', { color: '#4ff0ff', size: 16, life: 1.2, vy: -10 });
    await wait(700);
    // Absturz
    FX.slowmo(1);
    S.glitch = 0.9;
    FX.flash(0.75, '255,80,210');
    FX.hitstop(140);
    FX.shake(1.1);
    for (const e of al) {
      const ent = e.ent, h = e.def.h * u * ent.s;
      for (let i = 0; i < 80; i++) {
        const sx = ent.x + FX.rnd(-e.def.w, e.def.w) * u * ent.s, sy = ent.y - FX.rnd(0, h);
        FX.spawn({ x: sx, y: sy, vx: FX.rnd(-300, 300) * u, vy: FX.rnd(-400, 100) * u, life: FX.rnd(0.6, 1.6), size: FX.rnd(3, 8) * u, color: i % 3 ? cols[i % 2] : e.def.color, type: 'square', grav: 500 * u, drag: 1, rot: Math.random() * 3, vr: FX.rnd(-8, 8) });
      }
      FX.light(ent.x, ent.y - h / 2, { r: 260, color: '#ff3fb4', life: 0.8 });
    }
    await finishHits(al, {}, 40);
    await wait(900);
  },

  /* ---------- Sci-Fi: Singularität ---------- */
  async singularity() {
    const S = FX.S, u = S.u, p = pe();
    const al = alive();
    FX.slowmo(0.7);
    await FX.tween(p, { sword: -0.1, swordGlow: 0.8, oy: -10 * u }, 400, 'inOut');
    const cx = centerX(al), cy = S.groundY - 110 * u;
    const hole = { fig: 'blackhole', x: cx, y: cy, s: 1, face: 1, z: 6, spot: true, noShadow: true, r: 0, ox: 0, oy: 0 };
    S.entities.push(hole);
    al.forEach(e => { e.ent.spot = true; });
    FX.flash(0.3, '180,140,255');
    await FX.tween(hole, { r: 10 * u }, 300, 'out');
    // Sog
    const pulls = al.map(e => FX.tween(e.ent, { ox: (cx - e.ent.x) * 0.35, rot: (cx > e.ent.x ? 0.25 : -0.25) }, 1500, 'in'));
    for (let i = 0; i < 14; i++) {
      hole.r = (10 + i * 2.2) * u;
      for (let k = 0; k < 12; k++) {
        const a = Math.random() * Math.PI * 2, d = FX.rnd(120, 340) * u;
        FX.spawn({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.7, tx: cx, ty: cy, home: FX.rnd(2, 4), life: 1.1, size: FX.rnd(1.5, 3.5) * u, color: k % 2 ? '#b48aff' : '#8fd8ff', type: 'glow' });
      }
      if (i % 3 === 0) FX.ring(cx, cy, { color: '#b48aff', r0: 160, grow: -300, life: 0.5, lw: 2 });
      FX.shake(0.06 + i * 0.015);
      await wait(100);
    }
    await Promise.all(pulls);
    // Kollaps
    await FX.tween(hole, { r: 2 * u }, 180, 'in');
    S.entities = S.entities.filter(x => x !== hole);
    FX.hitstop(160);
    FX.flash(1, '230,230,255');
    FX.shake(1.2);
    for (let k = 0; k < 4; k++) setTimeout(() => FX.ring(cx, cy, { color: k % 2 ? '#b48aff' : '#ffffff', grow: 1300 - k * 200, life: 0.8, lw: 14 - k * 3 }), k * 70);
    FX.light(cx, cy, { r: 600, color: '#b48aff', life: 1.2, i: 1.3 });
    for (let i = 0; i < 140; i++) {
      const a = Math.random() * Math.PI * 2, v = FX.rnd(200, 1000) * u;
      FX.spawn({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: FX.rnd(0.5, 1.4), size: FX.rnd(2, 5) * u, color: i % 3 ? '#b48aff' : '#ffffff', type: i % 2 ? 'spark' : 'glow', drag: 1.6 });
    }
    al.forEach(e => FX.tween(e.ent, { ox: 0, rot: 0 }, 500, 'out'));
    await finishHits(al, {}, 50);
    await wait(900);
  },
};
