'use strict';
/* =========================================================
   EPOCHENBRUCH – Stufe 6: Logik für Vielfalt
   Gegnervarianten, Champions, zweite Bosse, neue Passive,
   neue Status, Relikte
   ========================================================= */

/* ---------- Boss des Akts steht fest (auf der Karte sichtbar) ---------- */
const _genMap6 = genMap;
genMap = function () {
  const m = _genMap6();
  const r = G.run;
  if (r) { const E = ENCOUNTERS[r.ep] || ENCOUNTERS.fantasy; r.bossId = pick(E.boss)[0]; }
  return m;
};
const _showMap6 = showMap;
showMap = function (fresh) {
  _showMap6(fresh);
  const r = G.run;
  const el = UI.screen.querySelector('.node.boss');
  if (!r || !el) return;
  const def = ENEMIES[r.bossId];
  if (!def) return;
  el.title = def.name;
  if (!el.classList.contains('avail')) el.onclick = () => toast(`👑 ${def.name}${def.epithet ? ' – ' + def.epithet : ''}`, 2400);
  const head = UI.screen.querySelector('.map-head');
  if (head) head.insertAdjacentHTML('beforeend', `<div class="map-boss">👑 Boss: <b style="color:${def.color}">${def.name}</b></div>`);
};

/* ---------- Varianten: jeder Gegner sieht etwas anders aus ---------- */
function decorateEnemy(e) {
  const def = e.def, ent = e.ent;
  ent.backH = def.h;
  ent.back = def.color;
  ent.vs = def.vs || 1;
  if (!def.boss && !def.mini && !def.elite && !def.tint) {
    if (FIG.parseTint) ent.tint = FIG.parseTint({ h: FX.rnd(-14, 14), s: FX.rnd(0.85, 1.15), b: FX.rnd(0.9, 1.07) });
    ent.vs *= FX.rnd(0.94, 1.06);
  }
}
function makeChampion(e, id) {
  e.affix = id || pick(Object.keys(AFFIXES));
  e.ent.vs = (e.ent.vs || 1) * 1.08;
  if (e.affix === 'robust') { e.hp = e.maxHp = e.ghost = Math.round(e.hp * 1.3); }
  if (e.affix === 'gepanzert') e.block += pScale(6);
}
const _setup6 = battleSetup;
battleSetup = function (kind) {
  _setup6(kind);
  if (!B) return;
  const a = actIdx() + 1;
  let champs = 0;
  for (const e of B.enemies) {
    decorateEnemy(e);
    if (e.def.boss || e.def.mini) continue;
    const p = kind === 'elite' ? (a >= 2 ? 0.6 : 0.35) : (a >= 2 ? 0.05 + 0.04 * (a - 2) + (asc(6) ? 0.05 : 0) : 0);
    if ((kind === 'elite' || champs === 0) && Math.random() < p) { makeChampion(e); champs++; }
  }
  if (G.run) G.run._champ = champs;
  const p = B.player;
  if (hasRelic('uhrwerkherz')) p.st.energized = (p.st.energized || 0) + 1;
  if (hasRelic('dornenreif')) p.st.thorns = (p.st.thorns || 0) + 3;
  if (hasRelic('spiegel')) p.st.evade = (p.st.evade || 0) + 1;
  updateBattleUI();
};
const _spawn6 = spawnEnemy;
spawnEnemy = function (id, f) {
  const n0 = B ? B.enemies.length : 0;
  const pr = _spawn6(id, f);
  if (B && B.enemies.length > n0) decorateEnemy(B.enemies[B.enemies.length - 1]);
  return pr;
};

/* ---------- Gegnerzug: Betäubung und Affixe ---------- */
const _act6 = enemyAct;
enemyAct = async function (e) {
  if (!B || !e || e.dead) return _act6(e);
  const u = FX.S.u, h = hitPoint(e);
  if (e.st.stun > 0) {
    e.st.stun--;
    for (let i = 0; i < 5; i++) FX.spawn({ x: h.x, y: h.y - 50 * u, vx: Math.cos(i * 1.26) * 60 * u, vy: Math.sin(i * 1.26) * 20 * u - 30 * u, life: 0.9, size: 4 * u, color: '#f0f070', type: 'glow', drag: 1.5 });
    FX.text(h.x, h.y - 60 * u, 'Betäubt!', { color: '#f0f070', size: 16 });
    updateBattleUI();
    await wait(520);
    return;
  }
  if (e.affix === 'gepanzert') {
    const n = pScale(6);
    e.block += n;
    FX.ring(h.x, h.y, { color: '#8fd0ff', grow: 180, life: 0.45, lw: 3, r0: 14 });
    FX.text(h.x, h.y - 46 * u, `+${n} Block`, { color: '#8fd0ff', size: 13 });
  }
  if (e.affix === 'rasend') {
    e.st.str = (e.st.str || 0) + 1;
    FX.text(h.x, h.y - 60 * u, 'Rasend: Stärke +1', { color: '#ff7a4a', size: 13 });
  }
  await _act6(e);
  if (!B || B.over || e.dead) return;
  if (e.affix === 'fluch') {
    e._fl = (e._fl || 0) + 1;
    if (e._fl % 2 === 1) {
      B.disc.push({ id: 'wunde', up: false, uid: uid(), temp: true });
      const pile = $('#pile-disc').getBoundingClientRect();
      projectile(h.x, h.y, pile.left + pile.width / 2, pile.top + pile.height / 2, '#b36bff', 380, 6);
      FX.text(h.x, h.y - 60 * u, '+1 Wunde', { color: '#c890ff', size: 13 });
      await wait(300);
      updateBattleUI();
    }
  }
};

/* ---------- Treffer auf den Spieler: Blutsauger, Konter, Glutschild ---------- */
const _hitPlayer6 = hitPlayer;
hitPlayer = function (dmg, src, heavy) {
  if (!B) return _hitPlayer6(dmg, src, heavy);
  const before = B.player.hp;
  const r = _hitPlayer6(dmg, src, heavy);
  if (!B || !src || src.isPlayer || src.dead) return r;
  const p = B.player, u = FX.S.u;
  const loss = before - p.hp;
  if (loss > 0 && (hasPassive(src, 'vampir') || src.affix === 'vampir') && src.hp < src.maxHp) {
    src.hp = Math.min(src.maxHp, src.hp + loss);
    const h = hitPoint(src);
    for (let i = 0; i < 12; i++) FX.spawn({ x: pe().x + FX.rnd(-10, 10) * u, y: pe().y - 60 * u, tx: h.x, ty: h.y, home: FX.rnd(3, 5), life: 0.7, size: 3 * u, color: '#ff4a6a', type: 'glow', delay: i * 0.02 });
    FX.text(h.x, h.y - 40 * u, `+${loss}`, { color: '#ff6a8a', size: 15 });
  }
  if (B.over) return r;
  if (p.st.riposte > 0 && !src.dead) {
    const h = hitPoint(src);
    FX.slash(h.x, h.y, { color: '#ffb46a', r: 40, flip: -1 });
    hitEnemy(src, p.st.riposte, { quiet: true });
  }
  if (p.st.ember > 0 && !src.dead) api.status(src, 'burn', p.st.ember);
  updateBattleUI();
  return r;
};

/* ---------- Dornig: eigene Treffer kosten LP ---------- */
const _hitEnemy6 = hitEnemy;
hitEnemy = function (t, dmg, opts = {}) {
  const res = _hitEnemy6(t, dmg, opts);
  if (B && !B.over && !B._ePhase && t && t.affix === 'dornig' && !opts.quiet && (res.hpLoss > 0 || res.blocked > 0)) {
    setTimeout(() => {
      if (!B || B.over) return;
      const p = pe(), u = FX.S.u;
      for (let i = 0; i < 8; i++) FX.spawn({ x: p.x + 14 * u, y: p.y - FX.rnd(30, 80) * u, vx: FX.rnd(-80, 40) * u, vy: FX.rnd(-60, 60) * u, life: 0.4, size: 2.5 * u, color: '#9aff6a', type: 'spark' });
      hitPlayer(2, null, false);
    }, 160);
  }
  return res;
};

/* ---------- Flink: weicht dem ersten Treffer pro Runde aus ---------- */
const _modIn6 = modIncoming;
modIncoming = function (t, a) {
  a = _modIn6(t, a);
  if (t && !t.isPlayer && B && t.affix === 'flink' && a > 0 && !B._ePhase && !B._preview && !t._dodged) {
    t._dodged = true;
    const h = hitPoint(t), u = FX.S.u;
    FX.tween(t.ent, { ox: 18 * u }, 90, 'out').then(() => FX.tween(t.ent, { ox: 0 }, 260, 'out'));
    FX.text(h.x, h.y - 50 * u, 'Ausgewichen', { color: '#9fe8ff', size: 15 });
    return 0;
  }
  return a;
};
const _preview6 = drawDmgPreview;
drawDmgPreview = function (c, S) {
  if (!B) return;
  B._preview = true;
  try { _preview6(c, S); } finally { if (B) B._preview = false; }
};

/* ---------- Tod: Zerfall, Schatzkiste, Explosiv, Blutstein ---------- */
const _kill6 = killEnemy;
killEnemy = function (e) {
  const was = e.dead;
  _kill6(e);
  if (was || !B) return;
  const u = FX.S.u, ent = e.ent;
  if (hasRelic('blutstein') && !B.over) {
    const p = B.player;
    p.hp = Math.min(p.maxHp, p.hp + 2);
    FX.text(pe().x, pe().y - 120 * u, '+2', { color: '#ff6a8a', size: 14 });
  }
  if (hasPassive(e, 'mimic') && G.run) {
    const n = pScale(passiveOf(e).n || 30);
    G.run.gold += n;
    for (let i = 0; i < 18; i++) FX.spawn({ x: ent.x, y: ent.y - 20 * u, vx: FX.rnd(-160, 160) * u, vy: FX.rnd(-320, -140) * u, life: 1, size: 3.5 * u, color: '#ffd27a', type: 'glow', grav: 700 * u });
    FX.text(ent.x, ent.y - 70 * u, `+${n} Gold`, { color: '#ffd27a', size: 17 });
    try { SND.sfx.coin(); } catch (x) { /* egal */ }
    renderTop();
  }
  if (B.over) return;
  if (hasPassive(e, 'split')) {
    const into = passiveOf(e).into;
    spawnEnemy(into, ent);
    spawnEnemy(into, ent);
  }
  if (e.affix === 'explosiv') {
    setTimeout(() => {
      if (!B || B.over) return;
      explosion(ent.x, ent.y - e.def.h * u * 0.5, 0.9);
      hitPlayer(pScale(7), null, true);
    }, 320);
  }
};

/* ---------- Zugbeginn: kurzlebige Status, Chronometer ---------- */
const _startTurn6 = startTurn;
startTurn = async function () {
  if (B && !B.over) {
    const p = B.player;
    p.st.riposte = 0; p.st.ember = 0;
    for (const e of B.enemies) e._dodged = false;
    if (hasRelic('chronometer') && (B.turn + 1) % 3 === 0) {
      p.st.energized = (p.st.energized || 0) + 1;
      setTimeout(() => { if (B) FX.text(pe().x, pe().y - 130 * FX.S.u, `${relicInfo('chronometer').name}: +1 Energie`, { color: '#ffd27a', size: 13 }); }, 300);
    }
  }
  return _startTurn6();
};

/* ---------- Feuerzirkel ---------- */
const _playCard6 = playCard;
playCard = async function (ci, target) {
  const ok = await _playCard6(ci, target);
  if (ok && B && !B.over && B.player.st.pyro > 0 && ci.id !== 'a_feuerzirkel') {
    const al = alive();
    if (al.length) {
      const e = pick(al);
      const h = hitPoint(e), p = pe(), u = FX.S.u;
      projectile(p.x + 10 * u, p.y - 70 * u, h.x, h.y, '#ff6a2a', 260, 5);
      setTimeout(() => { if (B && !e.dead) api.status(e, 'burn', B.player.st.pyro); }, 260);
    }
  }
  return ok;
};

/* ---------- Absichtstext: Champion, Betäubung ---------- */
const _intent6 = intentText;
intentText = function (e) {
  let t = _intent6(e);
  if (e && e.st && e.st.stun > 0) t = '<b>Betäubt</b> – setzt die nächste Aktion aus<br>' + t;
  if (e && e.affix) t += `<br><span class="st" style="--c:${AFFIXES[e.affix].color}">◆ Champion: ${AFFIXES[e.affix].name}</span> <small>${AFFIXES[e.affix].desc}</small>`;
  return t;
};

/* ---------- Champions sichtbar machen ---------- */
(() => {
  const base = FX.hooks.overlay;
  FX.hooks.overlay = (c, S) => {
    if (base) base(c, S);
    if (!B || S.dim > 0.4) return;
    const u = S.u;
    for (const e of alive()) {
      if (!e.affix) continue;
      const A = AFFIXES[e.affix];
      const x = e.ent.x + e.ent.ox, y = e.ent.y;
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.5 + Math.sin(S.t * 4 + x) * 0.2;
      c.strokeStyle = A.color;
      c.lineWidth = 2;
      c.beginPath(); c.ellipse(x, y + 1 * u, (e.def.w + 10) * u, 7 * u, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
      if (Math.random() < 0.18) FX.spawn({ x: x + FX.rnd(-e.def.w, e.def.w) * u, y: y - FX.rnd(0, e.def.h * 0.8) * u, vy: FX.rnd(-50, -20) * u, life: FX.rnd(0.6, 1.1), size: FX.rnd(1.5, 3) * u, color: A.color, type: 'glow', alpha: 0.8 });
    }
  };
})();

/* ---------- Belohnung: Champion-Gold, Beutesack ---------- */
let inReward6 = false;
const _rollCards6 = rollCards;
rollCards = function (n, elite) { return _rollCards6(n + (inReward6 && hasRelic('beutesack') ? 1 : 0), elite); };
const _reward6 = showReward;
showReward = function (kind) {
  const r = G.run;
  const first = r && !(r.pending && r.pending.type === 'reward' && r.pending.done);
  const bonus = first && r._champ ? r._champ * 15 : 0;
  if (r) r._champ = 0;
  if (bonus) r.gold += bonus;
  inReward6 = true;
  try { _reward6(kind); } finally { inReward6 = false; }
  if (bonus) {
    const loot = UI.screen.querySelector('.loot');
    if (loot) loot.insertAdjacentHTML('beforeend', `<div class="loot-row">◆ Champion-Beute: <b>+${bonus}</b></div>`);
    renderTop();
  }
};

/* =========================================================
   Größenverhältnisse: große, riesige und gigantische Gegner
   Die Kampfwelt wird verkleinert (Held wird kleiner), damit
   Riesen wirklich riesig wirken und trotzdem ins Bild passen.
   ========================================================= */
const SIZE = {
  // kleine Biester etwas kleiner, große Brocken deutlich größer
  dog: 0.85, wolf: 0.9, spore: 0.85, kamikaze: 0.85, parasite: 0.9, goblin: 0.95,
  troll: 1.35, rustgiant: 1.6, golem: 1.65, orc: 1.45, automaton: 1.5, juggernaut: 1.55, gunship: 1.45, psycho: 1.3, mech: 1.65, brute: 1.7, warden: 1.5,
  blackknight: 1.55, captain: 1.5, commander: 1.55, twinA: 1.15, twinB: 1.15, brain: 1.6,
  lich: 1.9, chancellor: 2.0, tank: 2.3, exec: 1.8, queen: 2.3,
  dragon: 2.8, matriarch: 2.1, general: 1.9, oracle: 2.1, devourer: 2.6,
};
const SPAN = { dragon: 105, matriarch: 58, devourer: 62, oracle: 72, queen: 70, tank: 70, chancellor: 60, gunship: 60, general: 70, lich: 45, mech: 50 };
const sizeOf = e => (SIZE[e.id] || (e.def.boss ? 1.9 : e.def.mini ? 1.5 : e.def.elite ? 1.45 : 1)) * (e.def.vs || 1);
const spanOf = e => SPAN[e.id] || Math.max(24, e.def.w * 1.5);
function computeWorldScale() {
  const S = FX.S, u = S.u;
  const al = B.enemies.filter(e => !e.dead);
  if (!al.length) return 1;
  const hav = (S.groundY - 60 - 40 * u) / u;
  const wav = S.W * 0.66 / u;
  let ws = 1;
  // Nur große Gegner verkleinern die Welt – normale Gruppen bleiben in Originalgröße
  for (const e of al) {
    if (sizeOf(e) <= 1.1) continue;
    ws = Math.min(ws, hav / (e.def.h * sizeOf(e)), wav / (2 * spanOf(e) * sizeOf(e) + (al.length - 1) * 40));
  }
  return Math.max(0.36, Math.min(1, ws));
}
layoutBattle = function () {
  if (!B) return;
  const S = FX.S;
  const ws = B.ws || 1;
  B.player.ent.x = S.W * 0.2;
  B.player.ent.y = S.groundY;
  B.player.ent.s = ws;
  const al = B.enemies.filter(e => !e.dead);
  const n = Math.min(3, Math.max(1, al.length));
  al.forEach((e, i) => {
    e.ent.x = S.W * SLOT_X[n][Math.min(i, n - 1)];
    e.ent.y = S.groundY + (n === 3 && i === 1 ? 6 * S.u : 0);
    e.ent.s = (n === 3 ? 0.86 : 1) * sizeOf(e) * ws;
  });
  layoutHand();
};
relayoutEnemies = function (ms = 450) {
  const S = FX.S;
  const ws = B.ws || 1;
  const al = B.enemies.filter(e => !e.dead).sort((a, b) => a.ent.x - b.ent.x);
  const n = Math.min(3, Math.max(1, al.length));
  al.forEach((e, i) => {
    FX.tween(e.ent, { x: S.W * SLOT_X[n][Math.min(i, n - 1)], s: (n === 3 ? 0.86 : 1) * sizeOf(e) * ws }, ms, 'inOut');
    e.ent.y = S.groundY + (n === 3 && i === 1 ? 6 * S.u : 0);
  });
};
const _setupSize = battleSetup;
battleSetup = function (kind) {
  _setupSize(kind);
  if (!B) return;
  for (const e of B.enemies) e.ent.vs = e.ent.vs / (e.def.vs || 1); // Grundgröße steckt jetzt in ent.s
  B.ws = computeWorldScale();
  layoutBattle();
  updateBattleUI();
};
const _spawnSize = spawnEnemy;
spawnEnemy = function (id, f) {
  const n0 = B ? B.enemies.length : 0;
  const pr = _spawnSize(id, f);
  if (B && B.enemies.length > n0) {
    const e = B.enemies[B.enemies.length - 1];
    e.ent.vs = e.ent.vs / (e.def.vs || 1);
    e.ent.s = 0.86 * sizeOf(e) * (B.ws || 1);
  }
  return pr;
};
/* Trefferpunkt und Waffenspitze des Helden folgen seiner Größe */
hitPoint = function (e) {
  const u = FX.S.u, s = e.ent.s || 1;
  if (e.isPlayer) return { x: e.ent.x + e.ent.ox + 8 * u * s, y: e.ent.y + e.ent.oy - 50 * u * s };
  return { x: e.ent.x + e.ent.ox - 6 * u * s, y: e.ent.y + e.ent.oy - e.def.h * u * s * (e.def.hy || 0.55) };
};
weaponTip = function (len = 50) {
  const p = pe(), u = FX.S.u, a = p.sword, s = p.s || 1;
  const piv = (FIG.pivot && FIG.pivot[p.fig]) || [-6, -58];
  return { x: p.x + p.ox + (piv[0] + Math.sin(a) * len) * u * s, y: p.y + p.oy + (piv[1] - Math.cos(a) * len) * u * s };
};

/* Status der Gegner über dem Lebensbalken (sonst unter den Knöpfen verdeckt) */
const _drawStatuses6 = drawStatuses;
drawStatuses = function (c, x, y, st, u) {
  if (!B || Math.abs(y - (B.player.ent.y + 32 * u)) < 1) return _drawStatuses6(c, x, y, st, u);
  const keys = Object.keys(st).filter(k => st[k] > 0 && STATUS[k]);
  if (!keys.length) return;
  const w = 23 * u, gap = 2 * u, hh = 11 * u;
  const n = alive().length;
  const per = n >= 3 ? 2 : n === 2 ? 3 : 4;
  const base = y - 47 * u - 3 * u - hh; // direkt über dem Lebensbalken, Reihen wachsen nach oben
  c.font = `800 ${6.6 * u}px "Trebuchet MS", system-ui`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  keys.forEach((k, i) => {
    const row = Math.floor(i / per), col = i % per;
    const cnt = Math.min(per, keys.length - row * per);
    const sx = x - (cnt * w + (cnt - 1) * gap) / 2 + col * (w + gap);
    const yy = base - row * (hh + 2 * u);
    const S2 = STATUS[k];
    c.fillStyle = 'rgba(0,0,0,0.78)';
    rr(c, sx, yy, w, hh, 5 * u); c.fill();
    c.strokeStyle = S2.color; c.lineWidth = 1.2;
    rr(c, sx, yy, w, hh, 5 * u); c.stroke();
    c.fillStyle = S2.color;
    c.fillText(k === 'barricade' ? S2.short : `${S2.short} ${st[k]}`, sx + w / 2, yy + 6 * u);
  });
};
