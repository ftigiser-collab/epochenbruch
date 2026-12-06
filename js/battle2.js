'use strict';
/* =========================================================
   EPOCHENBRUCH – Kampf-Erweiterungen
   Gegner-Passive, Beschwörung, Angriffsstile, Namen,
   Schlagvarianten, Todesarten, Legendär-Mechaniken
   ========================================================= */

const passiveOf = e => (e && e.def && e.def.passive) || null;
const hasPassive = (e, id) => { const p = passiveOf(e); return !!(p && p.id === id); };
const pScale = n => Math.round(n * EP_SCALE[actIdx()]);

/* ---------- Positionen (nur lebende Gegner) ---------- */
const SLOT_X = { 1: [0.7], 2: [0.58, 0.83], 3: [0.5, 0.69, 0.88] };
function layoutBattle() {
  if (!B) return;
  const S = FX.S;
  B.player.ent.x = S.W * 0.2;
  B.player.ent.y = S.groundY;
  const al = B.enemies.filter(e => !e.dead);
  const n = Math.min(3, Math.max(1, al.length));
  al.forEach((e, i) => {
    e.ent.x = S.W * SLOT_X[n][Math.min(i, n - 1)];
    e.ent.y = S.groundY + (n === 3 && i === 1 ? 6 * S.u : 0);
    e.ent.s = n === 3 ? 0.86 : 1;
  });
  layoutHand();
}
function relayoutEnemies(ms = 450) {
  const S = FX.S;
  const al = B.enemies.filter(e => !e.dead).sort((a, b) => a.ent.x - b.ent.x);
  const n = Math.min(3, Math.max(1, al.length));
  al.forEach((e, i) => {
    FX.tween(e.ent, { x: S.W * SLOT_X[n][Math.min(i, n - 1)], s: n === 3 ? 0.86 : 1 }, ms, 'inOut');
    e.ent.y = S.groundY + (n === 3 && i === 1 ? 6 * S.u : 0);
  });
}

/* ---------- Beschwörung ---------- */
async function spawnEnemy(id, fromEnt) {
  if (!B || alive().length >= 3) return null;
  const def = ENEMIES[id];
  const hp = Math.round(randInt(def.hp[0], def.hp[1]) * 0.8);
  const S = FX.S, u = S.u;
  const e = {
    id, def, hp, maxHp: hp, block: 0, st: {}, n: 0, intent: null, dead: false, ghost: hp, summoned: true,
    ent: { fig: def.fig, x: fromEnt ? fromEnt.x : S.W * 0.8, y: S.groundY, s: 0.86, face: -1, z: 1, ox: 0, oy: 40 * u, seed: Math.random() * 6, shadowW: def.w, alpha: 0 },
  };
  B.enemies.push(e);
  S.entities.push(e.ent);
  relayoutEnemies(500);
  await wait(250);
  const x = e.ent.x;
  const col = def.kind === 'undead' ? '#46ff9e' : def.kind === 'xeno' ? '#9aff4a' : '#ffcf6a';
  const r = FX.spawn({ x, y: S.groundY, type: 'ring', size: 10 * u, grow: 260 * u, life: 0.6, color: col, lw: 4 * u });
  r.flat = 0.3;
  FX.beam(x, { y0: S.groundY - 160 * u, y1: S.groundY, w: 30, life: 0.6, color: col });
  if (def.kind === 'undead') FX.shards(x, S.groundY, { n: 10, color: '#d8d4c4' });
  else FX.smoke(x, S.groundY - 10 * u, { n: 8, color: '#3a3448', alpha: 0.5 });
  FX.tween(e.ent, { oy: 0, alpha: 1 }, 420, 'out');
  FX.text(x, S.groundY - 120 * u, def.name, { color: col, size: 14 });
  e.intent = def.ai(e, e.n++, B);
  await wait(420);
  return e;
}

/* ---------- Schaden: Passive der Gegner ---------- */
function modIncoming(t, a) {
  if (!t || t.isPlayer || !B) return a;
  if (t.st.phase > 0) a = Math.min(a, 1);
  if (!hasPassive(t, 'shieldgen') && alive().some(x => x !== t && hasPassive(x, 'shieldgen'))) a = Math.ceil(a * 0.5);
  return a;
}
function damage(t, amount) {
  let a = Math.max(0, Math.floor(amount));
  a = modIncoming(t, a);
  const blocked = Math.min(t.block, a);
  t.block -= blocked;
  const hpLoss = a - blocked;
  t.hp = Math.max(0, t.hp - hpLoss);
  return { blocked, hpLoss };
}
function hitEnemy(t, dmg, opts = {}) {
  if (!B || !t || t.dead) return { blocked: 0, hpLoss: 0 };
  let res;
  if (opts.pierce) { const a = modIncoming(t, Math.max(0, Math.floor(dmg))); t.hp = Math.max(0, t.hp - a); res = { blocked: 0, hpLoss: a }; }
  else res = damage(t, dmg);
  impact(t, res.hpLoss + res.blocked, res, opts);
  B.fin = Math.min(100, B.fin + dmg * FIN_PER_DMG);
  B.dealt = (B.dealt || 0) + res.hpLoss;
  if (res.hpLoss > 0 && hasPassive(t, 'enrage') && t.hp > 0) {
    const n = passiveOf(t).n || 1;
    t.st.str = (t.st.str || 0) + n;
    const h = hitPoint(t);
    FX.text(h.x + 14 * FX.S.u, h.y - 46 * FX.S.u, `Wut +${n}`, { color: '#ff6a5a', size: 13, vy: -30 });
  }
  if (t.hp <= 0) killEnemy(t);
  updateBattleUI();
  return res;
}

/* ---------- Tod: je nach Gegnertyp ---------- */
function killEnemy(e) {
  if (e.dead) return;
  e.dead = true;
  e.intent = null;
  const u = FX.S.u, S = FX.S;
  const col = e.def.color, ent = e.ent, kind = e.def.kind || 'organic';
  if (e.stolen > 0 && G.run) {
    G.run.gold += e.stolen;
    FX.text(ent.x, ent.y - 120 * u, `+${e.stolen} zurückerobert`, { color: '#ffd27a', size: 15 });
    renderTop();
    e.stolen = 0;
  }
  if (hasPassive(e, 'burst') && B && !B.over) {
    const n = pScale(passiveOf(e).n || 8);
    setTimeout(() => {
      if (!B || B.over) return;
      explosion(ent.x + ent.ox, ent.y - e.def.h * u * 0.5, 0.8);
      for (let i = 0; i < 30; i++) FX.spawn({ x: ent.x, y: ent.y - 50 * u, vx: FX.rnd(-260, 60) * u, vy: FX.rnd(-200, 60) * u, life: 1, size: FX.rnd(2, 4) * u, color: '#d0ff6a', type: 'bubble', alpha: 0.9 });
      hitPlayer(n, null, true);
    }, 260);
  }
  setTimeout(() => {
    const h = e.def.h * u * ent.s;
    const cx = ent.x + ent.ox, cy = ent.y - h * 0.5;
    if (kind === 'mech') {
      explosion(cx, cy, 0.7 + (e.def.elite || e.def.boss ? 0.5 : 0));
      FX.shards(cx, cy, { n: 16, color: '#7a7a84' });
      for (let i = 0; i < 20; i++) FX.spawn({ x: cx, y: cy, vx: FX.rnd(-200, 200) * u, vy: FX.rnd(-300, -40) * u, life: FX.rnd(0.4, 0.9), size: 2.5 * u, color: '#ffb060', type: 'spark', grav: 700 * u });
      FX.tween(ent, { alpha: 0, rot: (Math.random() - 0.5) * 0.8, oy: 10 * u }, 420, 'in').then(() => { ent.hidden = true; });
      return;
    }
    if (kind === 'undead') {
      for (let i = 0; i < 26; i++) FX.spawn({ x: cx + FX.rnd(-14, 14) * u, y: cy + FX.rnd(-h / 2, h / 2), vx: FX.rnd(-120, 120) * u, vy: FX.rnd(-220, -40) * u, life: FX.rnd(0.8, 1.4), size: FX.rnd(3, 6) * u, color: '#e0dccc', type: 'shard', grav: 900 * u, rot: Math.random() * 3, vr: FX.rnd(-10, 10) });
      FX.smoke(cx, S.groundY - 20 * u, { n: 10, color: '#1a3a2a', alpha: 0.5 });
      FX.light(cx, cy, { r: 160, color: '#46ff9e', life: 0.6 });
      FX.tween(ent, { alpha: 0, sy: 0.2, oy: 0 }, 380, 'in').then(() => { ent.hidden = true; });
      return;
    }
    if (kind === 'xeno') {
      for (let i = 0; i < 40; i++) FX.spawn({ x: cx + FX.rnd(-20, 20) * u, y: cy + FX.rnd(-10, 20) * u, vx: FX.rnd(-200, 200) * u, vy: FX.rnd(-260, -20) * u, life: FX.rnd(0.6, 1.4), size: FX.rnd(2, 6) * u, color: i % 3 ? '#9aff4a' : '#e0ff8a', type: i % 2 ? 'bubble' : 'glow', grav: 500 * u, alpha: 0.9 });
      const pool = FX.spawn({ x: cx, y: S.groundY, type: 'ring', size: 10 * u, grow: 90 * u, life: 1.2, color: '#9aff4a', lw: 6 * u });
      pool.flat = 0.25;
      FX.tween(ent, { alpha: 0, sy: 0.3, sx: 1.4 }, 480, 'in').then(() => { ent.hidden = true; });
      return;
    }
    for (let i = 0; i < 70; i++) {
      FX.spawn({
        x: cx + FX.rnd(-e.def.w, e.def.w) * u * ent.s, y: ent.y - FX.rnd(0, h),
        vx: FX.rnd(-40, 80) * u, vy: FX.rnd(-160, -30) * u, life: FX.rnd(0.6, 1.4), size: FX.rnd(1.5, 3.5) * u,
        color: i % 3 ? col : '#ffffff', type: 'glow', drag: 1.2, grav: -40 * u,
      });
    }
    FX.smoke(ent.x, ent.y - h * 0.4, { n: 6, color: '#2a2030' });
    FX.light(ent.x, ent.y - h * 0.5, { r: 160, color: col, life: 0.6 });
    FX.tween(ent, { alpha: 0, sy: 0.6, sx: 1.25 }, 520, 'in').then(() => { ent.hidden = true; });
  }, 180);
}

/* ---------- Treffer-Reaktion ---------- */
function impact(t, dmg, res, opts = {}) {
  const u = FX.S.u;
  const h = hitPoint(t);
  t.ent.flash = 1;
  const kb = Math.min(26, 8 + dmg * 0.6) * u * (t.isPlayer ? -1 : 1);
  FX.tween(t.ent, { ox: (t.ent.ox || 0) + kb }, 70, 'out').then(() => FX.tween(t.ent, { ox: 0 }, 260, 'out'));
  const heavy = opts.heavy || dmg >= 14;
  if (heavy && !t.isPlayer && !t.dead) {
    FX.tween(t.ent, { oy: -14 * u, rot: 0.08 }, 90, 'out').then(() => FX.tween(t.ent, { oy: 0, rot: 0 }, 260, 'in'));
  }
  if (opts.pop && !t.isPlayer) FX.tween(t.ent, { oy: -30 * u }, 120, 'out').then(() => FX.tween(t.ent, { oy: 0 }, 300, 'in'));
  const kind = t.isPlayer ? 'player' : (t.def.kind || 'organic');
  const col = t.isPlayer ? '#ff6a4a' : (opts.holy ? B.ep.fx : (B.curUp ? '#9cffb8' : kind === 'mech' ? '#ffb060' : kind === 'xeno' ? '#b0ff6a' : '#ffd27a'));
  if (res.hpLoss > 0) {
    FX.burst(h.x, h.y, { n: heavy ? 34 : 18, speed: heavy ? 420 : 280, color: col, angle: t.isPlayer ? Math.PI : 0, spread: 1.1, grav: 500 * u });
    FX.burst(h.x, h.y, { n: 8, speed: 120, color: '#ffffff', type: 'glow', grav: 0, size: 1.4, life: 0.6 });
    if (kind === 'mech') FX.shards(h.x, h.y, { n: heavy ? 6 : 3, color: '#8a8a94' });
    if (kind === 'xeno') for (let i = 0; i < 8; i++) FX.spawn({ x: h.x, y: h.y, vx: FX.rnd(0, 200) * u, vy: FX.rnd(-160, 40) * u, life: 0.7, size: FX.rnd(2, 4) * u, color: '#9aff4a', type: 'bubble', grav: 400 * u, alpha: 0.9 });
    if (kind === 'undead') FX.shards(h.x, h.y, { n: 3, color: '#e0dccc' });
    FX.light(h.x, h.y, { r: heavy ? 150 : 90, color: col, life: 0.3 });
    FX.text(h.x, h.y - 18 * u, String(res.hpLoss), { color: t.isPlayer ? '#ff6a5a' : '#ffffff', size: heavy ? 34 : 26, big: heavy });
  }
  if (res.blocked > 0) {
    FX.burst(h.x, h.y, { n: 10, speed: 200, color: '#7fc8ff', angle: t.isPlayer ? Math.PI : 0, spread: 1 });
    FX.text(h.x + (t.isPlayer ? -30 : 30) * u, h.y - 4 * u, res.hpLoss ? `−${res.blocked}` : 'Geblockt', { color: '#8fd0ff', size: 16 });
    if (t.isPlayer) { const p = pe(); p.shieldGlow = 1; FX.tween(p, { shieldGlow: 0 }, 400); }
  }
  if (!t.isPlayer && t.st.phase > 0 && dmg > 0) FX.text(h.x - 20 * u, h.y - 40 * u, 'Phase', { color: '#8ff0ff', size: 13 });
  if (heavy) { FX.shake(0.38); FX.hitstop(70); FX.ring(h.x, h.y, { color: col, grow: 520, life: 0.35, lw: 6 }); }
  else FX.shake(0.14);
}

/* ---------- Schlagvarianten (Nahkampf) ---------- */
async function animStrike(t, opts, k) {
  const p = pe(), u = FX.S.u;
  const st = playerStyle();
  if (st === 'gun') { await gunShot(t, opts, k); return; }
  if (st === 'ranged') { await gunShot(t, opts, k, 1); return; }
  if (st === 'cast') { await castBolt(t, opts, k); return; }
  B.strikeN = (B.strikeN || 0) + 1;
  const v = opts.anim || (opts.fx === 'bash' ? 'bash' : opts.heavy ? 'overhead' : ['slash', 'thrust', 'backhand', 'uppercut'][B.strikeN % 4]);
  const dx = (t.ent.x - p.x) - (t.def.w * t.ent.s + 30) * u;
  const h = () => hitPoint(t);
  const color = opts.holy ? B.ep.fx : opts.fx === 'bash' ? '#bfe0ff' : B.curUp ? '#b8ffcf' : (B.ep.cls === 'schatten' ? '#d0b8ff' : '#ffffff');
  if (B.curUp) FX.burst(h().x, h().y, { n: 14, speed: 220, color: '#9cffb8', type: 'glow', grav: 0, size: 1.2 });
  const approach = async (mul = 0.95, sw = -1.6, ms = 190) => {
    if (k === 0) { FX.tween(p, { sword: sw, lean: -0.08 }, 120, 'out'); await FX.tween(p, { ox: dx * mul }, ms, 'in'); }
    else await FX.tween(p, { sword: sw }, 90, 'out');
  };
  if (v === 'bash') {
    await approach();
    FX.tween(p, { sword: 2.3, lean: 0.14, shieldGlow: 1 }, 80, 'out');
    FX.ring(h().x, h().y, { color: '#bfe0ff', grow: 380, life: 0.3, lw: 5 });
    setTimeout(() => FX.tween(p, { shieldGlow: 0 }, 300), 120);
  } else if (v === 'thrust') {
    await approach(1.02, 0.9, 170);
    FX.tween(p, { sword: 1.6, lean: 0.2 }, 70, 'out');
    const hp = h();
    for (let i = 0; i < 12; i++) FX.spawn({ x: hp.x - 40 * u, y: hp.y + FX.rnd(-3, 3) * u, vx: FX.rnd(500, 900) * u, vy: FX.rnd(-30, 30) * u, life: 0.25, size: 3 * u, color, type: 'spark', drag: 3 });
    const r = FX.spawn({ x: hp.x, y: hp.y, type: 'ring', size: 4 * u, grow: 260 * u, life: 0.25, color, lw: 3 * u });
    r.flat = 2.5;
  } else if (v === 'backhand') {
    await approach(0.95, 2.4);
    FX.tween(p, { sword: -1.3, lean: -0.1 }, 90, 'out');
    FX.slash(h().x - 4 * u, h().y, { r: 44, color, w: 12, a0: 1.0, a1: -2.3 });
  } else if (v === 'uppercut') {
    await approach(0.95, 2.5);
    FX.tween(p, { sword: -1.9, lean: -0.15, oy: -8 * u }, 90, 'out');
    FX.slash(h().x - 4 * u, h().y + 6 * u, { r: 46, color, w: 13, a0: 1.3, a1: -1.6 });
    opts = Object.assign({}, opts, { pop: true });
    setTimeout(() => FX.tween(p, { oy: 0 }, 200, 'in'), 120);
    FX.tween(t.ent, { oy: -26 * u }, 120, 'out').then(() => FX.tween(t.ent, { oy: 0 }, 320, 'in'));
  } else if (v === 'overhead') {
    if (k === 0) {
      FX.tween(p, { sword: -2.7, lean: -0.15 }, 140, 'out');
      FX.tween(p, { ox: dx * 0.6, oy: -38 * u }, 180, 'out');
      await wait(180);
      await FX.tween(p, { ox: dx * 0.95, oy: 0 }, 110, 'in');
    } else await FX.tween(p, { sword: -2.5 }, 100, 'out');
    FX.tween(p, { sword: 2.7, lean: 0.22 }, 80, 'out');
    const hp = h();
    FX.slash(hp.x - 2 * u, hp.y, { r: 62, color, w: 22, a0: -2.0, a1: 1.4 });
    const gy = FX.S.groundY;
    const ring = FX.spawn({ x: t.ent.x, y: gy, type: 'ring', size: 10 * u, grow: 420 * u, life: 0.4, color, lw: 5 * u });
    ring.flat = 0.25;
    FX.shards(t.ent.x, gy, { n: 10, color: '#6a6070' });
  } else {
    await approach();
    FX.tween(p, { sword: 2.3, lean: 0.14 }, 90, 'out');
    FX.slash(h().x - 6 * u, h().y, { r: 44, color, w: 12, a0: -2.4 + (k % 2) * 0.4, a1: 1.0 });
  }
  await wait(60);
}
async function animReturn() {
  const p = pe();
  FX.tween(p, { sword: 0.35, lean: 0, oy: 0 }, 300, 'out');
  await FX.tween(p, { ox: 0 }, 280, 'out');
}

/* ---------- Block- und Buff-Effekte je Epoche ---------- */
const EP_SHAPE = { fantasy: 'glow', steampunk: 'gear', modern: 'square', cyberpunk: 'hex', scifi: 'hex' };
async function blockFx(n, quiet) {
  const p = pe(), u = FX.S.u;
  const sx = p.x + p.ox + 17 * u, sy = p.y - 45 * u;
  const ep = curEp(), shape = EP_SHAPE[ep];
  const col = { fantasy: '#8fd0ff', steampunk: '#ffcf6a', modern: '#d8e0a0', cyberpunk: '#4ff0ff', scifi: '#8fd8ff' }[ep];
  p.shieldGlow = 1;
  FX.tween(p, { shieldGlow: 0 }, 650, 'in');
  if (shape === 'glow') {
    FX.converge(sx, sy, { n: quiet ? 10 : 22, color: col, radius: 0.7, home: 9, life: 0.45, stagger: 0.15 });
    if (!quiet) FX.halo({ x: sx, y: sy, r: 50, n: 8, color: col, life: 0.6, spin: 2 });
  } else {
    const k = quiet ? 5 : 9;
    for (let i = 0; i < k; i++) {
      const a = i / k * Math.PI * 2;
      FX.spawn({ x: sx + Math.cos(a) * 40 * u, y: sy + Math.sin(a) * 46 * u, tx: sx + Math.cos(a) * 14 * u, ty: sy + Math.sin(a) * 20 * u, home: 8, life: 0.55, size: (shape === 'gear' ? 8 : 6) * u, color: col, type: shape, rot: a, vr: shape === 'gear' ? 4 : 0, alpha: 0.9 });
    }
    if (ep === 'scifi' && !quiet) {
      const b = FX.spawn({ x: sx + 6 * u, y: sy, type: 'ring', size: 30 * u, grow: 20 * u, life: 0.6, color: col, lw: 3 * u });
      b.flat = 1.6;
    }
  }
  FX.ring(sx, sy, { color: col, grow: 160, life: 0.45, lw: 4, r0: 20 });
  FX.light(sx, sy, { r: 110, color: col, life: 0.45 });
  FX.text(sx, sy - 34 * u, `+${n}`, { color: col, size: 20 });
  await wait(quiet ? 0 : 260);
}

/* Macht-Karten: Emblem zu Füßen, Buff-Partikel in Epochenform */
api.buff = async function (k, n) {
  const p = pe(), u = FX.S.u;
  B.player.st[k] = (B.player.st[k] || 0) + n;
  const col = STATUS[k].color;
  const shape = EP_SHAPE[curEp()];
  for (let i = 0; i < 26; i++) {
    FX.spawn({ x: p.x + FX.rnd(-26, 26) * u, y: p.y - FX.rnd(0, 20) * u, vx: 0, vy: FX.rnd(-180, -80) * u, life: FX.rnd(0.6, 1.1), size: FX.rnd(2, 4) * u * (shape === 'glow' ? 1 : 1.4), color: col, type: i % 2 ? shape : 'glow', drag: 1, delay: FX.rnd(0, 0.25), rot: Math.random() * 3, vr: 3 });
  }
  if (B.playingPower) {
    for (let j = 0; j < 3; j++) setTimeout(() => {
      const r = FX.spawn({ x: p.x, y: p.y, type: 'ring', size: (30 + j * 14) * u, grow: 10 * u, life: 1.1, color: col, lw: 2.5 * u });
      r.flat = 0.28;
    }, j * 90);
    FX.halo({ x: p.x, y: p.y - 2 * u, r: 70, n: 12, color: col, life: 1.1, spin: 1.5 });
    FX.beam(p.x, { y0: p.y - 140 * u, y1: p.y, w: 26, life: 0.7, color: col });
  } else FX.ring(p.x, p.y - 40 * u, { color: col, grow: 200, life: 0.5, lw: 4, r0: 10 });
  FX.light(p.x, p.y - 50 * u, { r: 140, color: col, life: 0.6 });
  FX.text(p.x, p.y - 112 * u, k === 'barricade' ? STATUS[k].name : `${STATUS[k].name} +${n}`, { color: col, size: 17 });
  p.swordGlow = 0.7; FX.tween(p, { swordGlow: 0 }, 700, 'in');
  updateBattleUI();
  await wait(420);
};

/* ---------- Legendär-Mechaniken ---------- */
Object.defineProperty(api, 'discardCount', { get() { return B ? B.disc.length : 0; } });
Object.assign(api, {
  async timeRift() {
    const S = FX.S, u = S.u, p = pe();
    B.freeTurn = true;
    S.glitch = 0.6;
    FX.flash(0.4, '200,180,255');
    FX.halo({ x: p.x, y: p.y - 50 * u, r: 160, n: 20, color: '#c8b0ff', life: 1.2, spin: -2 });
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2;
      FX.spawn({ x: p.x + Math.cos(a) * 120 * u, y: p.y - 50 * u + Math.sin(a) * 120 * u, tx: p.x, ty: p.y - 50 * u, home: 4, life: 0.8, size: 3 * u, color: i % 2 ? '#c8b0ff' : '#8fd8ff', type: 'square', rot: a });
    }
    FX.text(p.x, p.y - 130 * u, 'Alles kostet 0', { color: '#e0d0ff', size: 16 });
    updateBattleUI();
    await wait(400);
  },
  async quake() {
    const S = FX.S, u = S.u;
    S.glitch = 0.5;
    FX.shake(0.9);
    FX.flash(0.3, '255,220,180');
    for (const e of alive()) {
      if (e.block > 0) FX.text(e.ent.x, e.ent.y - e.def.h * u - 10 * u, 'Block zerbrochen', { color: '#8fd0ff', size: 13 });
      e.block = 0;
      FX.shards(e.ent.x, S.groundY, { n: 12, color: '#7a7080' });
    }
    for (let k = 0; k < 3; k++) setTimeout(() => { const r = FX.spawn({ x: pe().x, y: S.groundY, type: 'ring', size: 10 * u, grow: 1000 * u, life: 0.6, color: '#ffd27a', lw: 6 * u }); r.flat = 0.22; }, k * 110);
    updateBattleUI();
    await wait(350);
  },
  async lifesteal(t, dmg) {
    const before = B.dealt || 0;
    await api.hit(t, dmg, { heavy: true, holy: true });
    const healed = Math.floor(((B.dealt || 0) - before) / 2);
    if (healed > 0) {
      const p = pe(), u = FX.S.u;
      B.player.hp = Math.min(B.player.maxHp, B.player.hp + healed);
      const h = t ? hitPoint(t) : { x: p.x + 100 * u, y: p.y - 50 * u };
      for (let i = 0; i < 24; i++) FX.spawn({ x: h.x + FX.rnd(-20, 20) * u, y: h.y + FX.rnd(-20, 20) * u, tx: p.x, ty: p.y - 50 * u, home: FX.rnd(3, 5), life: 0.9, size: 3 * u, color: '#ff4a6a', type: 'glow', delay: FX.rnd(0, 0.2) });
      FX.text(p.x, p.y - 120 * u, `+${healed}`, { color: '#6aff9a', size: 22 });
      updateBattleUI();
      await wait(350);
    }
  },
  async chain(t, dmg) {
    await api.hit(t, dmg, { holy: true });
    if (!t || !t.dead) return;
    const u = FX.S.u, h0 = hitPoint(t);
    const others = alive();
    if (!others.length) return;
    FX.text(h0.x, h0.y - 50 * u, 'Kettenreaktion!', { color: '#ffd27a', size: 16 });
    for (const e of others) {
      const h = hitPoint(e);
      for (let k = 0; k <= 12; k++) {
        const q = k / 12;
        FX.spawn({ x: h0.x + (h.x - h0.x) * q + FX.rnd(-6, 6) * u, y: h0.y + (h.y - h0.y) * q + FX.rnd(-10, 10) * u, life: 0.25, size: 4 * u, color: '#bfeaff', type: 'glow' });
      }
      await wait(90);
      hitEnemy(e, calcDmg(dmg + atkBonus(), B.player, e), { holy: true });
    }
  },
  async rewind() {
    const ci = B.lastPlayed;
    const p = pe(), u = FX.S.u;
    if (!ci || !B.disc.includes(ci)) { toast('Keine Karte zum Zurückholen'); return; }
    B.disc.splice(B.disc.indexOf(ci), 1);
    for (let i = 0; i < 30; i++) {
      const a = i * 0.5;
      FX.spawn({ x: p.x + Math.cos(a) * (10 + i * 3) * u, y: p.y - 50 * u + Math.sin(a) * (10 + i * 3) * u, life: 0.6, size: 3 * u, color: '#c8b0ff', type: 'glow', delay: i * 0.01 });
    }
    B.hand.push(ci);
    makeHandCard(ci);
    layoutHand();
    toast(`${cardName(ci)} zurückgeholt`);
    updateBattleUI();
    await wait(300);
  },
});

/* ---------- Gegner: Angriffsstile ---------- */
async function enemyAttack(e, m) {
  const u = FX.S.u, ent = e.ent, p = pe(), S = FX.S;
  const hits = m.hits || 1;
  const top = ent.y - e.def.h * u * ent.s;
  const tx = p.x + p.ox + 10 * u, ty = p.y - 50 * u;
  const style = e.def.atkStyle || (e.def.ranged ? 'shot' : 'lunge');
  FX.tween(ent, { atk: 1 }, 160, 'out');
  const dx = (p.x - ent.x) + (e.def.w * ent.s + 34) * u;
  const strike = () => hitPlayer(calcDmg(m.dmg, e, B.player), e, m.dmg >= 15);
  if (style === 'leap') {
    for (let h = 0; h < hits; h++) {
      if (B.over || e.dead) break;
      FX.tween(ent, { ox: dx * 0.5, oy: -70 * u, rot: -0.3 }, 200, 'out');
      await wait(200);
      await FX.tween(ent, { ox: dx * 0.95, oy: 0, rot: 0.15 }, 150, 'in');
      FX.slash(tx, ty, { r: 30, color: '#ff8a6a', w: 9, a0: -2.0, a1: 0.6, flip: -1 });
      FX.slash(tx, ty + 8 * u, { r: 26, color: '#ffb08a', w: 7, a0: -1.6, a1: 0.9, flip: -1 });
      strike();
      if (h < hits - 1) { await FX.tween(ent, { ox: dx * 0.6, rot: 0 }, 160, 'out'); }
    }
    FX.tween(ent, { rot: 0 }, 200);
    await FX.tween(ent, { ox: 0, oy: 0 }, 340, 'out');
  } else if (style === 'slam') {
    for (let h = 0; h < hits; h++) {
      if (B.over || e.dead) break;
      FX.tween(ent, { slam: -1, oy: -16 * u, atk: 0 }, 220, 'out');
      await wait(230);
      FX.tween(ent, { slam: 1.2, oy: 0, atk: 1 }, 90, 'in');
      await wait(90);
      FX.shake(0.45);
      FX.shards(ent.x - 20 * u, S.groundY, { n: 8, color: '#6a6070' });
      const steps = 6;
      for (let i = 0; i <= steps; i++) {
        const x = ent.x + (tx - ent.x) * (i / steps);
        setTimeout(() => {
          const r = FX.spawn({ x, y: S.groundY, type: 'ring', size: 6 * u, grow: 140 * u, life: 0.35, color: e.def.color, lw: 4 * u });
          r.flat = 0.3;
          FX.shards(x, S.groundY, { n: 2, color: '#5a5060' });
        }, i * 35);
      }
      await wait(steps * 35 + 20);
      FX.tween(p, { oy: -12 * u }, 80, 'out').then(() => FX.tween(p, { oy: 0 }, 200, 'in'));
      strike();
      await wait(160);
    }
    FX.tween(ent, { slam: 0, oy: 0 }, 300, 'out');
  } else if (style === 'charge') {
    for (let h = 0; h < hits; h++) {
      if (B.over || e.dead) break;
      if (e.def.fig === 'orc') FX.tween(ent, { weapon: -2.3 }, 160, 'out');
      await FX.tween(ent, { ox: 18 * u }, 120, 'out');
      const iv = setInterval(() => FX.spawn({ x: ent.x + ent.ox + 10 * u, y: ent.y - FX.rnd(10, e.def.h * 0.8) * u, vx: FX.rnd(80, 200) * u, life: 0.3, size: FX.rnd(3, 5) * u, color: e.def.color, type: 'spark', drag: 3, alpha: 0.7 }), 16);
      await FX.tween(ent, { ox: dx * 1.0 }, 140, 'in');
      clearInterval(iv);
      if (e.def.fig === 'orc') FX.tween(ent, { weapon: 1.3 }, 80, 'in');
      FX.slash(tx, ty, { r: 38, color: '#ff8a6a', w: 12, flip: -1 });
      strike();
      await wait(hits > 1 ? 100 : 140);
      if (h < hits - 1) await FX.tween(ent, { ox: dx * 0.6 }, 120, 'out');
    }
    if (e.def.fig === 'orc') FX.tween(ent, { weapon: -0.5 }, 300, 'out');
    await FX.tween(ent, { ox: 0 }, 320, 'out');
  } else if (style === 'beam') {
    const sx = ent.x - 14 * u * ent.s, sy = top + e.def.h * u * ent.s * 0.35;
    const col = e.def.color;
    for (let i = 0; i < 6; i++) { FX.converge(sx, sy, { n: 5, color: col, radius: 0.5, home: 10, life: 0.2 }); await wait(40); }
    for (let h = 0; h < hits; h++) {
      if (B.over || e.dead) break;
      for (let k = 0; k <= 24; k++) {
        const q = k / 24;
        FX.spawn({ x: sx + (tx - sx) * q, y: sy + (ty - sy) * q + FX.rnd(-1.5, 1.5) * u, life: 0.22, size: 5 * u, color: col, type: 'glow' });
        FX.spawn({ x: sx + (tx - sx) * q, y: sy + (ty - sy) * q, life: 0.16, size: 2 * u, color: '#ffffff', type: 'glow' });
      }
      FX.light(tx, ty, { r: 90, color: col, life: 0.2 });
      strike();
      await wait(hits > 1 ? 130 : 180);
    }
  } else if (style === 'lob') {
    for (let h = 0; h < hits; h++) {
      if (B.over || e.dead) break;
      const sx = ent.x - 16 * u * ent.s, sy = top + e.def.h * u * ent.s * 0.3;
      if (e.def.fig === 'tank') { ent.atk = 1; FX.light(sx - 60 * u, sy + 20 * u, { r: 120, color: '#ffb040', life: 0.2 }); FX.smoke(sx - 60 * u, sy + 20 * u, { n: 4, color: '#4a4440' }); }
      const o = { k: 0 };
      const g = FX.spawn({ x: sx, y: sy, life: 1, size: 5 * u, color: '#ffcf6a', type: 'glow' });
      await new Promise(res => {
        const iv = setInterval(() => {
          const k2 = o.k;
          g.x = sx + (tx - sx) * k2; g.y = sy + (ty - sy) * k2 - Math.sin(k2 * Math.PI) * 120 * u;
          FX.spawn({ x: g.x, y: g.y, life: 0.5, size: 4 * u, grow: 8 * u, color: '#8a8070', type: 'smoke', alpha: 0.35 });
        }, 16);
        FX.tween(o, { k: 1 }, hits > 1 ? 300 : 420, 'lin').then(() => { clearInterval(iv); g.life = 0.01; res(); });
      });
      explosion(tx, ty, 0.6);
      strike();
      await wait(140);
    }
  } else if (style === 'shot') {
    for (let h = 0; h < hits; h++) {
      if (B.over || e.dead) break;
      const col = e.def.fig === 'lich' ? '#46ff9e' : e.def.fig === 'cultist' ? '#b066ff' : e.def.color || '#cfe8ff';
      if (e.def.fig === 'skeleton') { ent.draw = 1; setTimeout(() => { ent.draw = 0; }, 120); }
      const sx = ent.x - 18 * u * ent.s, sy = top + e.def.h * u * ent.s * 0.35;
      await projectile(sx, sy, tx, ty, col, hits > 1 ? 160 : 280, e.def.boss ? 9 : 5);
      strike();
      await wait(hits > 1 ? 120 : 160);
    }
  } else {
    if (e.def.fig === 'golem') FX.tween(ent, { slam: -1 }, 200, 'out');
    await FX.tween(ent, { ox: dx * 0.9 }, 200, 'in');
    for (let h = 0; h < hits; h++) {
      if (B.over || e.dead) break;
      await FX.tween(ent, { ox: ent.ox - 10 * u }, 70, 'in');
      FX.slash(tx, ty, { r: 34, color: '#ff8a6a', w: 10, flip: -1 });
      strike();
      if (h < hits - 1) await FX.tween(ent, { ox: ent.ox + 14 * u }, 120, 'out');
      await wait(hits > 1 ? 120 : 160);
    }
    await FX.tween(ent, { ox: 0 }, 300, 'out');
  }
  FX.tween(ent, { atk: 0 }, 300, 'out');
  if (m.suicide && !e.dead) {
    explosion(ent.x + ent.ox, ent.y - 50 * u, 0.7);
    e.hp = 0;
    killEnemy(e);
    updateBattleUI();
    return 'dead';
  }
  return null;
}

/* ---------- Gegner: Sonderaktionen ---------- */
async function enemyFlee(e) {
  const u = FX.S.u, ent = e.ent;
  e.dead = true; e.fled = true; e.intent = null;
  FX.text(ent.x, ent.y - e.def.h * u - 20 * u, e.stolen ? `flieht mit ${e.stolen} Gold!` : 'flieht!', { color: '#ffd27a', size: 15 });
  FX.smoke(ent.x, ent.y - 30 * u, { n: 10, color: '#3a3440', alpha: 0.6 });
  await FX.tween(ent, { ox: FX.S.W * 0.4, alpha: 0 }, 500, 'in');
  ent.hidden = true;
  e.stolen = 0;
  updateBattleUI();
}
async function enemySpecials(e, m) {
  const u = FX.S.u, ent = e.ent, p = pe(), S = FX.S;
  const top = ent.y - e.def.h * u * ent.s;
  if (m.steal && G.run) {
    const n = Math.min(G.run.gold, m.steal);
    if (n > 0) {
      G.run.gold -= n;
      e.stolen = (e.stolen || 0) + n;
      for (let i = 0; i < 14; i++) FX.spawn({ x: p.x + FX.rnd(-10, 10) * u, y: p.y - 60 * u, tx: ent.x, ty: top + 30 * u, home: FX.rnd(3, 5), life: 0.8, size: 3 * u, color: '#ffd27a', type: 'glow', delay: i * 0.02 });
      FX.text(p.x, p.y - 120 * u, `−${n} Gold`, { color: '#ffd27a', size: 17 });
      renderTop();
      await wait(320);
    }
  }
  if (m.addCard) {
    const n = m.count || 1;
    const pile = $('#pile-disc').getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      B.disc.push({ id: m.addCard, up: false, uid: uid(), temp: true });
      setTimeout(() => projectile(ent.x - 10 * u, top + 30 * u, pile.left + pile.width / 2, pile.top + pile.height / 2, m.addCard === 'virus' ? '#4ff0ff' : '#ff4a6a', 380, 6), i * 120);
    }
    FX.text(ent.x, top - 8 * u, `+${n} ${CARDS[m.addCard].name}`, { color: m.addCard === 'virus' ? '#4ff0ff' : '#ff7a8a', size: 14 });
    await wait(500);
    updateBattleUI();
  }
  if (m.blkAll) {
    const n = m.blkAll;
    for (const a of alive()) {
      a.block += n;
      const h = hitPoint(a);
      FX.ring(h.x, h.y, { color: '#ffcf6a', grow: 180, life: 0.5, lw: 3, r0: 16 });
      for (let k = 0; k <= 10; k++) FX.spawn({ x: ent.x + (a.ent.x - ent.x) * k / 10, y: top + 30 * u + (h.y - top - 30 * u) * k / 10, life: 0.3, size: 3 * u, color: '#ffcf6a', type: 'gear', rot: k });
      FX.text(h.x, h.y - 40 * u, `+${n}`, { color: '#8fd0ff', size: 14 });
    }
    await wait(350);
  }
  if (m.healAll) {
    const n = m.healAll;
    for (const a of alive()) {
      if (a.hp >= a.maxHp) continue;
      a.hp = Math.min(a.maxHp, a.hp + n);
      const h = hitPoint(a);
      FX.converge(h.x, h.y, { n: 14, color: '#6aff9a', radius: 0.8, home: 7, life: 0.5 });
      FX.text(h.x, h.y - 40 * u, `+${n}`, { color: '#6aff9a', size: 15 });
    }
    await wait(350);
  }
  if (m.summon) await spawnEnemy(m.summon, ent);
}

/* ---------- Gegnerzug mit Passiven ---------- */
async function enemyTurn() {
  for (const e of B.enemies.slice()) {
    if (e.dead || B.over) continue;
    if (!hasPassive(e, 'armor')) e.block = 0;
    await dotTick(e);
    if (e.dead || B.over) continue;
    if (hasPassive(e, 'regen') && e.hp < e.maxHp) {
      const n = pScale(passiveOf(e).n || 4);
      e.hp = Math.min(e.maxHp, e.hp + n);
      const h = hitPoint(e);
      FX.converge(h.x, h.y, { n: 16, color: '#6aff9a', radius: 0.9, home: 7, life: 0.5 });
      FX.text(h.x, h.y - 30 * FX.S.u, `+${n}`, { color: '#6aff9a', size: 18 });
      await wait(260);
    }
    await enemyAct(e);
    if (hasPassive(e, 'phase') && !e.dead) e.st.phase = e.st.phase > 0 ? 0 : 1;
    await wait(240);
  }
  for (const e of B.enemies) { tick(e.st, 'weak'); tick(e.st, 'vuln'); }
  updateBattleUI();
}

/* ---------- Namen, Passive, Verbindungen auf dem Canvas ---------- */
const _overlayBase = FX.hooks.overlay;
FX.hooks.overlay = (c, S) => {
  if (!B) return;
  _overlayBase(c, S);
  const a = 1 - Math.min(1, S.dim * 1.6);
  if (a <= 0.02) return;
  const u = S.u;
  c.save();
  c.globalAlpha = a;
  const al = alive();
  // Schildgenerator-Verbindungen
  for (const g of al.filter(x => hasPassive(x, 'shieldgen'))) {
    const hg = hitPoint(g);
    for (const o of al) {
      if (o === g) continue;
      const ho = hitPoint(o);
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = `rgba(70,184,255,${0.35 + Math.sin(S.t * 5) * 0.15})`;
      c.lineWidth = 2;
      c.setLineDash([5 * u, 4 * u]);
      c.lineDashOffset = -S.t * 30;
      c.beginPath(); c.moveTo(hg.x, hg.y); c.lineTo(ho.x, ho.y); c.stroke();
      c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * 0.5;
      const r = 26 * u;
      c.drawImage(FX.glow('#46b8ff'), ho.x - r, ho.y - r, r * 2, r * 2);
      c.restore();
    }
  }
  const n = al.length;
  const slotW = S.W * (n >= 3 ? 0.18 : n === 2 ? 0.24 : 0.4);
  for (const e of al) {
    const x = e.ent.x + e.ent.ox, y = e.ent.y;
    // Phasen-Optik
    e.ent.phased = e.st.phase > 0;
    if (e.ent.alpha === undefined || e.ent.alpha > 0.3) e.ent.alpha = e.st.phase > 0 ? 0.45 + Math.sin(S.t * 12) * 0.1 : (e.ent.alpha < 1 && !e.dead ? Math.min(1, e.ent.alpha + 0.05) : e.ent.alpha);
    const col = e.def.boss ? '#ffd27a' : e.def.elite ? '#ff9a8a' : '#efe6d4';
    let fs = (n >= 3 ? 8 : 9) * u;
    c.font = `800 ${fs}px "Trebuchet MS", system-ui`;
    const label = e.def.name;
    const wdt = c.measureText(label).width;
    if (wdt > slotW) { fs *= slotW / wdt; c.font = `800 ${fs}px "Trebuchet MS", system-ui`; }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.85)';
    c.strokeText(label, x, y + 30 * u);
    c.fillStyle = col;
    c.fillText(label, x, y + 30 * u);
    const segs = [];
    const pv = passiveOf(e);
    if (pv && PASSIVES[pv.id]) {
      const P = PASSIVES[pv.id];
      segs.push([`✦ ${P.name}${pv.n && pv.id !== 'enrage' ? ` ${pScale(pv.n)}` : ''}`, P.color]);
    }
    if (e.affix && typeof AFFIXES !== 'undefined' && AFFIXES[e.affix]) segs.push([`◆ ${AFFIXES[e.affix].name}`, AFFIXES[e.affix].color]);
    if (segs.length) {
      let ps = 7 * u;
      c.font = `700 ${ps}px "Trebuchet MS", system-ui`;
      const gap = 5 * u;
      let tw = segs.reduce((a, sg) => a + c.measureText(sg[0]).width, 0) + gap * (segs.length - 1);
      if (tw > slotW) { const k = slotW / tw; ps *= k; tw *= k; c.font = `700 ${ps}px "Trebuchet MS", system-ui`; }
      c.textAlign = 'left';
      let cx = x - tw / 2;
      for (const [txt, col] of segs) {
        c.strokeText(txt, cx, y + 39 * u);
        c.fillStyle = col;
        c.fillText(txt, cx, y + 39 * u);
        cx += c.measureText(txt).width + gap;
      }
      c.textAlign = 'center';
    }
    if (e.stolen) {
      c.font = `800 ${7.5 * u}px "Trebuchet MS", system-ui`;
      c.fillStyle = '#ffd27a';
      c.fillText(`🪙 ${e.stolen}`, x + 30 * u, y - e.def.h * u * e.ent.s + 4 * u);
    }
  }
  c.restore();
};
/* Statuszeile unter Name/Passiv rücken */
function drawStatuses(c, x, y, st, u) {
  const keys = Object.keys(st).filter(k => st[k] > 0 && STATUS[k]);
  if (!keys.length) return;
  if (B && Math.abs(y - (B.player.ent.y + 32 * u)) > 1) y += 15 * u;
  const w = 30 * u, gap = 3 * u;
  const per = Math.max(1, Math.floor((FX.S.W * 0.3) / (w + gap)));
  c.font = `800 ${7.5 * u}px "Trebuchet MS", system-ui`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  keys.forEach((k, i) => {
    const row = Math.floor(i / per), col = i % per;
    const cnt = Math.min(per, keys.length - row * per);
    const sx = x - (cnt * w + (cnt - 1) * gap) / 2 + col * (w + gap);
    const yy = y + row * 14 * u;
    const S2 = STATUS[k];
    c.fillStyle = 'rgba(0,0,0,0.75)';
    rr(c, sx, yy, w, 12 * u, 6 * u); c.fill();
    c.strokeStyle = S2.color; c.lineWidth = 1.2;
    rr(c, sx, yy, w, 12 * u, 6 * u); c.stroke();
    c.fillStyle = S2.color;
    c.fillText(k === 'barricade' ? S2.short : `${S2.short} ${st[k]}`, sx + w / 2, yy + 6.5 * u);
  });
}

/* Absichtstexte erweitert */
const _intentTextBase = intentText;
intentText = function (e) {
  const m = e.intent;
  if (!m) return '';
  let s = _intentTextBase(e);
  const extra = [];
  if (m.steal) extra.push(`stiehlt bis zu ${m.steal} Gold`);
  if (m.flee) extra.push('versucht zu fliehen');
  if (m.addCard) extra.push(`mischt ${m.count || 1}× ${CARDS[m.addCard].name} in deinen Ablagestapel`);
  if (m.summon) extra.push(`ruft ${ENEMIES[m.summon].name}`);
  if (m.blkAll) extra.push(`alle Verbündeten +${m.blkAll} Block`);
  if (m.healAll) extra.push(`heilt alle Verbündeten um ${m.healAll}`);
  if (extra.length) s += (s.includes(':') && !s.endsWith(': ') ? ', ' : '') + extra.join(', ');
  const pv = passiveOf(e);
  if (pv && PASSIVES[pv.id]) s += `<br><span class="st" style="--c:${PASSIVES[pv.id].color}">✦ ${PASSIVES[pv.id].name}</span> <small>${PASSIVES[pv.id].desc(pScale(pv.n || 0))}</small>`;
  return s;
};
