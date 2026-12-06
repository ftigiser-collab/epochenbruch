'use strict';
/* =========================================================
   EPOCHENBRUCH – Spezials und Finisher für Schütze, Arkanist, Schatten
   Jeder Finisher hat fünf Epochen-Varianten.
   ========================================================= */
const epi = () => EP_INDEX(G.run.ep);
const sc = n => Math.round(n * EP_SCALE[epi()]);

const SPECIALS = {
  /* Präzisionsschuss: Zielen, Zeitlupe, durchschlagender Strahl */
  async schuetze(t) {
    const p = pe(), u = FX.S.u, col = B.ep.special.color;
    FX.S.dimTarget = 0.35;
    await FX.tween(p, { sword: 1.55, lean: -0.08, swordGlow: 1 }, 220, 'out');
    const h = hitPoint(t);
    for (let i = 0; i < 6; i++) {
      FX.spawn({ x: h.x, y: h.y, type: 'ring', size: (40 - i * 6) * u, grow: 0, life: 0.1, color: '#ff4a3a', lw: 1.5 * u });
      await wait(55);
    }
    FX.slowmo(0.3);
    const m = weaponTip(48);
    FX.flash(0.3, '255,240,200');
    await projectile(m.x, m.y, h.x, h.y, col, 120, 6);
    FX.slowmo(1);
    FX.hitstop(110);
    FX.shake(0.6);
    FX.ring(h.x, h.y, { color: '#ffffff', grow: 600, life: 0.4, lw: 7 });
    FX.burst(h.x, h.y, { n: 40, speed: 520, color: col, angle: 0, spread: 0.5 });
    hitEnemy(t, calcDmg(sc(14), B.player, t), { heavy: true, pierce: true });
    if (!t.dead) api.status(t, 'mark', sc(3));
    p.swordGlow = 0;
    await wait(200);
  },
  /* Elementarstoß: Welle vom Zaubernden über alle Gegner */
  async arkanist() {
    const p = pe(), u = FX.S.u, S = FX.S, col = B.ep.special.color;
    FX.S.dimTarget = 0.35;
    await FX.tween(p, { sword: -0.3, swordGlow: 1, oy: -8 * u }, 260, 'out');
    FX.converge(p.x, p.y - 60 * u, { n: 40, color: col, radius: 1.4, home: 6, life: 0.5 });
    await wait(400);
    const r = FX.spawn({ x: p.x, y: S.groundY - 10 * u, type: 'ring', size: 20 * u, grow: 900 * u, life: 0.6, color: col, lw: 10 * u });
    r.flat = 0.3;
    FX.flash(0.3, '255,200,150');
    FX.shake(0.4);
    for (const e of alive()) {
      const h = hitPoint(e);
      await wait(70);
      FX.burst(h.x, h.y, { n: 24, speed: 300, color: col, type: 'glow', grav: -100 * u });
      hitEnemy(e, calcDmg(sc(6), B.player, e), { holy: true });
      if (!e.dead) api.status(e, 'burn', sc(3));
    }
    FX.tween(p, { oy: 0, swordGlow: 0 }, 300);
    await wait(250);
  },
  /* Schattenschritt: verschwinden, hinter dem Ziel auftauchen, drei Schnitte */
  async schatten(t) {
    const p = pe(), u = FX.S.u, col = B.ep.special.color;
    FX.S.dimTarget = 0.4;
    FX.smoke(p.x, p.y - 40 * u, { n: 10, color: '#2a2438', alpha: 0.6 });
    await FX.tween(p, { alpha: 0 }, 120);
    p.ox = (t.ent.x - p.x) + (t.def.w * t.ent.s + 20) * u;
    p.face = -1;
    await FX.tween(p, { alpha: 1 }, 100);
    const h = hitPoint(t);
    for (let k = 0; k < 3; k++) {
      FX.tween(p, { sword: k % 2 ? -1.4 : 2.2 }, 70, 'out');
      FX.slash(h.x, h.y, { r: 38, color: col, w: 12, a0: -2.6 + k * 0.7, a1: 0.6 + k * 0.5, life: 0.22 });
      await wait(80);
      hitEnemy(t, calcDmg(sc(4), B.player, t), { holy: true });
      if (t.dead) break;
    }
    if (!t.dead) api.status(t, 'poison', sc(4));
    B.player.st.evade = (B.player.st.evade || 0) + 1;
    await FX.tween(p, { alpha: 0 }, 100);
    p.face = 1; p.ox = 0; p.sword = 0.35;
    await FX.tween(p, { alpha: 1 }, 140);
  },
};

Object.assign(FINISHERS, {
  /* ================= Schütze: Salve (5 Varianten) ================= */
  async volley() {
    const S = FX.S, u = S.u, p = pe(), v = epi(), col = B.ep.finisher.color;
    const al = alive();
    al.forEach(e => { e.ent.spot = true; });
    FX.slowmo(0.5);
    await FX.tween(p, { sword: v === 0 ? -0.2 : 1.5, lean: -0.08, swordGlow: 1 }, 380, 'out');
    // Fadenkreuze
    for (let i = 0; i < 10; i++) {
      al.forEach(e => {
        const h = hitPoint(e);
        FX.spawn({ x: h.x, y: h.y, type: 'ring', size: (46 - i * 3.5) * u, grow: 0, life: 0.09, color: '#ff4a3a', lw: 1.5 * u });
        FX.spawn({ x: h.x, y: h.y, life: 0.09, size: 4 * u, color: '#ff4a3a', type: 'glow' });
      });
      await wait(55);
    }
    const dmgEach = e => calcDmg(finisherDmg(), B.player, e);
    if (v === 0) {
      // Pfeilsturm: ein Pfeil in den Himmel, dann Regen
      const m = weaponTip(30);
      await projectile(m.x, m.y, m.x + 30 * u, -40, '#fff2c0', 260, 5);
      FX.flash(0.3, '255,240,200');
      FX.slowmo(1);
      for (let i = 0; i < 60; i++) {
        const e = al[i % al.length];
        const tx = e.ent.x + FX.rnd(-30, 30) * u, ty = S.groundY - FX.rnd(0, 60) * u;
        setTimeout(() => projectile(tx - 80 * u, -30, tx, ty, i % 3 ? '#ffe7a0' : '#ffffff', 220, 3).then(() => FX.burst(tx, ty, { n: 4, speed: 120, color: '#ffd27a' })), i * 22);
      }
      await wait(700);
      FX.shake(0.9);
      for (const e of al) { if (!e.dead) hitEnemy(e, dmgEach(e), { heavy: true, holy: true }); await wait(60); }
    } else if (v === 1) {
      // Revolverballade: Fächerfeuer, sechs Schüsse je Ziel
      FX.slowmo(0.7);
      for (let i = 0; i < 6 * al.length; i++) {
        const e = al[i % al.length];
        const m = weaponTip(30), h = hitPoint(e);
        FX.light(m.x, m.y, { r: 70, color: '#ffcf6a', life: 0.1 });
        FX.spawn({ x: m.x, y: m.y, life: 0.06, size: 12 * u, color: '#fff2c0', type: 'glow' });
        FX.smoke(m.x, m.y, { n: 1, color: '#8a8070', alpha: 0.35 });
        p.sword = 1.4 + Math.sin(i) * 0.2;
        projectile(m.x, m.y, h.x + FX.rnd(-10, 10) * u, h.y + FX.rnd(-14, 14) * u, '#ffcf6a', 70, 2.5).then(() => FX.burst(h.x, h.y, { n: 5, speed: 180, color: '#ffcf6a' }));
        FX.shake(0.1);
        await wait(70);
      }
      FX.slowmo(1);
      FX.hitstop(120);
      for (const e of al) { if (!e.dead) hitEnemy(e, dmgEach(e), { heavy: true }); await wait(60); }
    } else if (v === 2) {
      // Präzisionsschlag: je Ziel ein Schuss in Bullet-Time
      for (const e of al) {
        FX.slowmo(0.12);
        const m = weaponTip(50), h = hitPoint(e);
        FX.light(m.x, m.y, { r: 140, color: '#fff0c0', life: 0.3 });
        const ring = FX.spawn({ x: m.x, y: m.y, type: 'ring', size: 6 * u, grow: 200 * u, life: 0.5, color: '#ffffff', lw: 3 * u });
        ring.flat = 0.5;
        await projectile(m.x, m.y, h.x, h.y, '#fff0c0', 380, 4);
        FX.slowmo(1);
        FX.hitstop(120);
        FX.flash(0.4, '255,240,210');
        FX.shake(0.6);
        FX.ring(h.x, h.y, { color: '#ffffff', grow: 700, life: 0.4, lw: 6 });
        FX.burst(h.x, h.y, { n: 30, speed: 600, color: '#fff0c0', angle: 0, spread: 0.4 });
        if (!e.dead) hitEnemy(e, dmgEach(e), { heavy: true, pierce: true });
        await wait(220);
      }
    } else if (v === 3) {
      // Smartlink-Salve: zielsuchende Projektile auf Bögen
      FX.slowmo(0.8);
      const m = weaponTip(32);
      const flights = [];
      for (let i = 0; i < 24; i++) {
        const e = al[i % al.length];
        flights.push(new Promise(res => setTimeout(() => {
          const h = hitPoint(e);
          const o = { k: 0 };
          const cx = m.x + FX.rnd(40, 160) * u, cy = m.y - FX.rnd(80, 220) * u;
          const head = FX.spawn({ x: m.x, y: m.y, life: 1, size: 4 * u, color: '#ff4fd0', type: 'glow' });
          const iv = setInterval(() => {
            const k = o.k, a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c2 = k * k;
            head.x = a * m.x + b * cx + c2 * h.x; head.y = a * m.y + b * cy + c2 * h.y;
            FX.spawn({ x: head.x, y: head.y, life: 0.3, size: 2 * u, color: i % 2 ? '#ff4fd0' : '#4ff0ff', type: 'glow' });
          }, 16);
          FX.tween(o, { k: 1 }, 420, 'inOut').then(() => { clearInterval(iv); head.life = 0.01; FX.burst(h.x, h.y, { n: 6, speed: 200, color: '#ff4fd0', type: 'square', grav: 0 }); res(); });
        }, i * 40)));
      }
      await Promise.all(flights);
      FX.slowmo(1);
      FX.S.glitch = 0.5;
      FX.hitstop(120);
      FX.shake(0.8);
      for (const e of al) { if (!e.dead) hitEnemy(e, dmgEach(e), { heavy: true }); await wait(50); }
    } else {
      // Railgun-Überladung: Aufladen, durchgehender Strahl durch alle
      for (let i = 0; i < 10; i++) {
        const m = weaponTip(50);
        FX.converge(m.x, m.y, { n: 10, color: '#8fd8ff', radius: 1, home: 8, life: 0.4 });
        p.swordGlow = 0.5 + i * 0.12;
        FX.shake(0.04 + i * 0.02);
        await wait(90);
      }
      const m = weaponTip(56);
      FX.slowmo(1);
      FX.flash(0.8, '200,230,255');
      FX.hitstop(140);
      FX.shake(1.1);
      const y = m.y;
      for (let i = 0; i < 5; i++) {
        const r = FX.spawn({ x: m.x + i * 60 * u, y, type: 'ring', size: 10 * u, grow: 200 * u, life: 0.5, color: '#bfeaff', lw: 3 * u });
        r.flat = 2.2;
      }
      // horizontaler Strahl als Kette von Lichtpunkten
      for (let x = m.x; x < S.W + 40; x += 6 * u) {
        FX.spawn({ x, y: y + FX.rnd(-2, 2) * u, life: 0.5, size: 9 * u, color: '#8fd8ff', type: 'glow' });
        FX.spawn({ x, y, life: 0.35, size: 4 * u, color: '#ffffff', type: 'glow' });
      }
      FX.light((m.x + S.W) / 2, y, { r: 400, color: '#46b8ff', life: 0.8 });
      for (const e of al) { if (!e.dead) hitEnemy(e, dmgEach(e), { heavy: true, pierce: true }); await wait(40); }
    }
    await wait(800);
  },

  /* ================= Arkanist: Elementarsturm (5 Varianten) ================= */
  async storm() {
    const S = FX.S, u = S.u, p = pe(), v = epi();
    const al = alive();
    al.forEach(e => { e.ent.spot = true; });
    FX.slowmo(0.7);
    await FX.tween(p, { sword: -0.2, swordGlow: 1, oy: -14 * u }, 420, 'inOut');
    const tip = () => weaponTip(30);
    for (let i = 0; i < 6; i++) {
      const t = tip();
      FX.converge(t.x, t.y, { n: 12, color: B.ep.finisher.color, radius: 1.6, home: 6, life: 0.6 });
      FX.light(t.x, t.y, { r: 80 + i * 20, color: B.ep.finisher.color, life: 0.3 });
      await wait(110);
    }
    FX.slowmo(1);
    const dmgAll = async (opts = {}) => { for (const e of al) { if (!e.dead) hitEnemy(e, calcDmg(finisherDmg(), B.player, e), Object.assign({ heavy: true, holy: true }, opts)); await wait(60); } };
    if (v === 0) {
      // Meteorregen
      for (let i = 0; i < 9; i++) {
        const e = al[i % al.length];
        const tx = e.ent.x + FX.rnd(-40, 40) * u, ty = S.groundY - 10 * u;
        setTimeout(async () => {
          const o = { x: tx - 200 * u, y: -60 };
          const iv = setInterval(() => { FX.spawn({ x: o.x, y: o.y, life: 0.5, size: 10 * u, grow: -10 * u, color: '#ff7a2a', type: 'glow' }); FX.spawn({ x: o.x, y: o.y, life: 0.9, size: 8 * u, grow: 14 * u, color: '#3a2a2a', type: 'smoke', alpha: 0.4 }); }, 16);
          await FX.tween(o, { x: tx, y: ty }, 380, 'in');
          clearInterval(iv);
          explosion(tx, ty - 10 * u, 0.9);
        }, i * 140);
      }
      await wait(1400);
      await dmgAll();
    } else if (v === 1) {
      // Plasmidsturm: Feuer und Eis im Wechsel, dann Dampf
      for (let i = 0; i < 12; i++) {
        const e = al[i % al.length], h = hitPoint(e), t = tip();
        const fire = i % 2 === 0;
        projectile(t.x, t.y, h.x, h.y, fire ? '#ff7a2a' : '#9fe8ff', 180, 7).then(() => {
          FX.burst(h.x, h.y, { n: 14, speed: 260, color: fire ? '#ffb060' : '#dff8ff', type: fire ? 'glow' : 'spark', grav: fire ? -80 * u : 400 * u });
          if (!fire) FX.shards(h.x, h.y, { n: 4, color: '#bfeaff' });
        });
        await wait(90);
      }
      await wait(250);
      for (const e of al) FX.smoke(e.ent.x, S.groundY - 40 * u, { n: 14, color: '#e8f0f0', alpha: 0.5 });
      FX.flash(0.6, '220,240,255');
      FX.hitstop(120);
      FX.shake(0.8);
      await dmgAll();
    } else if (v === 2) {
      // Drohnenschwarm
      const drones = [];
      for (let i = 0; i < 14; i++) {
        const e = al[i % al.length];
        drones.push(new Promise(res => setTimeout(async () => {
          const o = { x: p.x, y: p.y - 80 * u };
          const up = { x: p.x + FX.rnd(-40, 160) * u, y: FX.rnd(S.H * 0.1, S.H * 0.25) };
          const iv = setInterval(() => { FX.spawn({ x: o.x, y: o.y, life: 0.25, size: 3 * u, color: '#ff3020', type: 'glow' }); FX.spawn({ x: o.x, y: o.y, life: 0.12, size: 2 * u, color: '#ffffff', type: 'glow' }); }, 16);
          await FX.tween(o, up, 380, 'out');
          await FX.tween(o, { x: e.ent.x + FX.rnd(-20, 20) * u, y: S.groundY - FX.rnd(10, 60) * u }, 260, 'in');
          clearInterval(iv);
          explosion(o.x, o.y, 0.5);
          res();
        }, i * 70)));
      }
      await Promise.all(drones);
      FX.hitstop(100);
      await dmgAll();
    } else if (v === 3) {
      // Neuro-Kaskade: Datenleitungen, Kurzschluss
      FX.S.glitch = 0.6;
      for (let i = 0; i < 10; i++) {
        const t = tip();
        for (const e of al) {
          const h = hitPoint(e);
          for (let k = 0; k < 10; k++) {
            const q = k / 10;
            FX.spawn({ x: t.x + (h.x - t.x) * q + FX.rnd(-8, 8) * u, y: t.y + (h.y - t.y) * q + FX.rnd(-8, 8) * u, life: 0.12, size: 3 * u, color: i % 2 ? '#4ff0ff' : '#ff4fd0', type: 'square', rot: 0 });
          }
          if (i % 3 === 0) FX.burst(h.x, h.y, { n: 6, speed: 200, color: '#4ff0ff', type: 'square', grav: 0 });
          e.ent.flash = 0.5;
        }
        FX.shake(0.08);
        await wait(80);
      }
      FX.S.glitch = 1;
      FX.flash(0.6, '80,240,255');
      FX.hitstop(140);
      for (const e of al) { const h = hitPoint(e); for (let k = 0; k < 40; k++) FX.spawn({ x: h.x, y: h.y, vx: FX.rnd(-300, 300) * u, vy: FX.rnd(-300, 100) * u, life: 0.8, size: FX.rnd(2, 6) * u, color: k % 2 ? '#4ff0ff' : '#ffffff', type: 'square', grav: 400 * u, rot: Math.random() * 3, vr: 6 }); }
      await dmgAll();
    } else {
      // Psi-Nova: Gegner schweben, dann Aufprall
      const lifts = al.map(e => FX.tween(e.ent, { oy: -90 * u, rot: FX.rnd(-0.3, 0.3) }, 700, 'out'));
      for (const e of al) FX.halo({ follow: e.ent, dy: -40 * u, r: 90, n: 10, color: '#b48aff', life: 1.2, spin: 2 });
      await Promise.all(lifts);
      await wait(200);
      await Promise.all(al.map(e => FX.tween(e.ent, { oy: 0, rot: 0 }, 140, 'in')));
      FX.flash(0.9, '220,200,255');
      FX.hitstop(150);
      FX.shake(1.2);
      for (let k = 0; k < 3; k++) setTimeout(() => { const r = FX.spawn({ x: p.x + 100 * u, y: S.groundY, type: 'ring', size: 20 * u, grow: (1100 - k * 200) * u, life: 0.7, color: k % 2 ? '#ffffff' : '#b48aff', lw: 12 * u }); r.flat = 0.25; }, k * 80);
      for (const e of al) FX.shards(e.ent.x, S.groundY, { n: 12, color: '#5a5070' });
      await dmgAll();
    }
    FX.tween(p, { oy: 0 }, 300);
    await wait(800);
  },

  /* ================= Schatten: Klingenwirbel (5 Varianten) ================= */
  async cuts() {
    const S = FX.S, u = S.u, p = pe(), v = epi(), col = B.ep.finisher.color;
    const al = alive();
    al.forEach(e => { e.ent.spot = true; });
    FX.slowmo(0.6);
    const vanish = ['#2a2438', '#5a4a3a', '#1a2a1a', '#1a3a1a', '#1a2a4a'][v];
    FX.smoke(p.x, p.y - 40 * u, { n: 14, color: vanish, alpha: 0.7 });
    await FX.tween(p, { alpha: 0 }, 180);
    // Schnittgewitter
    const total = 26;
    for (let i = 0; i < total; i++) {
      const e = al[i % al.length], h = hitPoint(e);
      const a0 = FX.rnd(-Math.PI, Math.PI);
      FX.slash(h.x + FX.rnd(-14, 14) * u, h.y + FX.rnd(-24, 24) * u, { r: FX.rnd(26, 46), color: i % 4 ? col : '#ffffff', w: 9, a0, a1: a0 + FX.rnd(1.6, 2.6), life: 0.2 });
      // Nachbild
      FX.spawn({ x: h.x + FX.rnd(-40, 40) * u, y: h.y + FX.rnd(-30, 30) * u, life: 0.25, size: 10 * u, color: col, type: v === 3 || v === 4 ? 'square' : 'glow', rot: Math.random() * 3, alpha: 0.5 });
      if (v === 1 && i % 3 === 0) FX.shards(h.x, h.y, { n: 2, color: '#c8a24a' });
      if (v === 2 && i % 4 === 0) { FX.spawn({ x: h.x, y: h.y, life: 0.06, size: 10 * u, color: '#fff2c0', type: 'glow' }); }
      e.ent.flash = 0.5;
      if (i % 5 === 0) FX.shake(0.12);
      await wait(38);
    }
    // Auftauchen mit Schlussstrich
    FX.slowmo(0.15);
    const cx = al.reduce((s, e) => s + e.ent.x, 0) / al.length;
    p.ox = cx - p.x + 70 * u;
    p.face = -1;
    p.sword = 2.4;
    await FX.tween(p, { alpha: 1 }, 120);
    FX.text(p.x + p.ox, p.y - 120 * u, '…', { color: col, size: 26, life: 0.8, vy: 0 });
    await wait(500);
    FX.slowmo(1);
    FX.flash(0.7, '230,220,255');
    FX.hitstop(150);
    FX.shake(1);
    const line = FX.spawn({ x: cx, y: S.groundY - 60 * u, type: 'ring', size: 10 * u, grow: 1400 * u, life: 0.4, color: '#ffffff', lw: 3 * u });
    line.flat = 0.03;
    for (const e of al) {
      const h = hitPoint(e);
      FX.burst(h.x, h.y, { n: 30, speed: 420, color: col, type: v >= 3 ? 'square' : 'spark' });
      if (!e.dead) hitEnemy(e, calcDmg(finisherDmg(), B.player, e), { heavy: true, holy: true });
      if (!e.dead) api.status(e, 'poison', sc(5));
      await wait(60);
    }
    await wait(700);
    await FX.tween(p, { alpha: 0 }, 120);
    p.face = 1; p.ox = 0; p.sword = 0.35;
    await FX.tween(p, { alpha: 1 }, 160);
  },
});
