'use strict';
/* =========================================================
   EPOCHENBRUCH – Stufe 5: Run-Vielfalt und Meta-Anbindung
   Anomalien, Aufstiegsstufen, Mini-Bosse, Boss-Intro,
   neue Ereignisse, Upgrade-Wahl, Kodex-Erfassung
   ========================================================= */

/* ---------- Anomalie je Akt ---------- */
function rollAnomaly() {
  const r = G.run;
  const ids = Object.keys(ANOMALIES);
  // Akt 1 etwas sanfter: kein Zeitzerfall
  const pool = r && r.act === 1 ? ids.filter(id => id !== 'zerfall') : ids;
  const last = r && r.anomaly;
  return pick(pool.filter(id => id !== last));
}
const ascP = n => (asc(9) ? Math.round(n * 1.25) : n);

/* ---------- Neuer Run: Aufstieg, Startgold, Startrelikt ---------- */
newRun = async function (cls, ascN = 0) {
  const c = CLASSES[cls];
  META.runs++;
  saveMeta();
  const r = {
    cls, hp: c.hp, maxHp: c.hp, gold: unlocked('startgold') ? 150 : 99, act: 1, ep: 'fantasy', floor: 0,
    deck: STARTERS[cls].map(id => ({ id, up: false, uid: uid() })),
    relics: [], gear: { weapon: null, armor: null }, splinters: 0, totalSplinters: 0,
    pos: null, path: [], asc: Math.min(ascN, ascMax(cls)),
  };
  G.run = r;
  r.anomaly = rollAnomaly();
  r.map = genMap();
  if (asc(7)) r.deck.push({ id: 'zeitnarbe', up: false, uid: uid() });
  save();
  if (unlocked('startrelic')) {
    const ids = shuffle(Object.keys(RELICS).filter(k => !RELICS[k].boss)).slice(0, 3);
    renderTop();
    FX.setScene('map', EP(r.ep).scene);
    setScreen(`<div class="panel center-panel"><div class="ri-small">${UNLOCKS[0].name}</div><h1 class="scr-h glow">Wähle ein Startrelikt</h1>
      <div class="ev-opts">${ids.map(id => `<button class="opt wide" data-id="${id}"><b>${relicInfo(id).icon} ${relicInfo(id).name}</b><small>${RELICS[id].desc}</small></button>`).join('')}</div></div>`, 'event-scr');
    const id = await new Promise(res => UI.screen.querySelectorAll('.opt').forEach(b => { b.onclick = () => res(b.dataset.id); }));
    gainRelic(id);
    FX.burst(FX.S.W / 2, FX.S.H * 0.45, { n: 40, speed: 260, color: '#ffd27a', type: 'glow', grav: 0 });
    save();
  }
  showMap(true);
};

/* ---------- Kampfaufbau: Aufstieg, Anomalien, Aura, Kodex ---------- */
function battleSetup(kind) {
  if (!B) return;
  for (const e of B.enemies) {
    if (e.def.tint) e.ent.tint = e.def.tint;
    let m = 1;
    if (asc(1) && (kind === 'elite' || kind === 'mini')) m *= 1.15;
    if (asc(2) && kind === 'normal') m *= 1.1;
    if (asc(5) && kind === 'boss') m *= 1.2;
    if (anom('goldrausch')) m *= 1.2;
    if (m !== 1) { e.hp = e.maxHp = e.ghost = Math.round(e.hp * m); }
    if (asc(4)) e.block += pScale(5);
    if (anom('stillstand')) e.block += pScale(6);
    let str = 0;
    if (asc(8)) str++;
    if (anom('hast')) str++;
    if (str) e.st.str = (e.st.str || 0) + str;
    seen('enemies', e.id);
  }
  // Funkensturm: Finisher lädt nur halb so schnell
  let fin = B.fin || 0;
  Object.defineProperty(B, 'fin', {
    get() { return fin; },
    set(v) { if (anom('funkensturm') && v > fin && !B.finUsed) v = fin + (v - fin) / 2; fin = v; },
    configurable: true,
  });
  B.player.ent.aura = META.aura;
  updateBattleUI();
}
const _charge5 = api.charge;
api.charge = function (n) { return _charge5.call(api, anom('funkensturm') ? n * 2 : n); };

/* Gegner verursachen auf Aufstieg 10 mehr Schaden (auch in der Absichtsanzeige) */
const _calcDmg5 = calcDmg;
calcDmg = function (base, src, tgt) {
  const d = _calcDmg5(base, src, tgt);
  return src && !src.isPlayer && asc(10) ? Math.floor(d * 1.1) : d;
};

/* Aura auch in Vorschauen */
const _showHero5 = showHero;
showHero = function (x, y, s) { const e = _showHero5(x, y, s); e.aura = META.aura; return e; };

/* ---------- Zeitzerfall ---------- */
async function zerfallTick() {
  const S = FX.S;
  FX.text(S.W / 2, S.H * 0.28, '⌛ Zeitzerfall −2', { color: '#d9c38a', size: 16 });
  for (const e of alive()) hitEnemy(e, 2, { pierce: true, quiet: true });
  await api.loseHp(2);
  await wait(320);
  if (!B) return true;
  if (!alive().length) { await checkVictory(); return true; }
  return false;
}

/* ---------- Boss- und Mini-Boss-Intro mit Kamerafahrt ---------- */
async function bossIntro(kind) {
  const S = FX.S, u = S.u;
  const es = B.enemies;
  const main = es[0];
  UI.battle.classList.add('cine');
  await wait(720);
  if (!B) return;
  const cx = es.reduce((a, e) => a + e.ent.x, 0) / es.length;
  const bh = main.def.h * u * main.ent.s;
  const cy = main.ent.y - bh * 0.55;
  const zoom = Math.max(1.15, Math.min(kind === 'boss' ? 1.8 : 1.5, (S.H * 0.55) / bh));
  es.forEach(e => { e.ent.spot = true; });
  S.dimTarget = 0.55; S.barsTarget = 1;
  S.cam.x = S.W / 2; S.cam.y = S.H * 0.45; S.cam.z = 1.0001;
  await FX.tween(S.cam, { z: zoom, x: cx, y: cy }, 850, 'inOut');
  // Brüllen – je Epoche eigener Partikelstil
  const col = main.def.color || '#ff6a5a';
  try { SND.sfx.roar(); } catch (e) { /* egal */ }
  vibe([60, 40, 140]);
  FX.shake(kind === 'boss' ? 0.55 : 0.35);
  FX.ring(cx, cy, { color: col, grow: 520, life: 0.8, lw: 6, r0: 30 });
  FX.ring(cx, cy, { color: '#ffffff', grow: 360, life: 0.5, lw: 3, r0: 10 });
  FX.light(cx, cy, { r: 320, color: col, life: 1.4 });
  const ep = curEp();
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2, sp = FX.rnd(120, 420) * u;
    const base = { x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: FX.rnd(0.7, 1.4), size: FX.rnd(2, 5) * u, drag: 1.4 };
    if (ep === 'fantasy') FX.spawn({ ...base, color: i % 2 ? '#ff9a3c' : col, type: 'glow', grav: -60 * u });
    else if (ep === 'steampunk') FX.spawn({ ...base, color: i % 3 ? '#ffcf6a' : '#e8e0d0', type: i % 3 ? 'gear' : 'bubble', rot: Math.random() * 3, vr: FX.rnd(-6, 6) });
    else if (ep === 'modern') FX.spawn({ ...base, color: i % 2 ? '#ffb060' : '#ffffff', type: 'spark', grav: 500 * u });
    else if (ep === 'cyberpunk') FX.spawn({ ...base, color: i % 2 ? '#ff3fb4' : '#4ff0ff', type: 'square', rot: Math.random() * 3 });
    else FX.spawn({ ...base, color: i % 2 ? '#9cffb8' : col, type: 'hex', rot: Math.random() * 3 });
  }
  if (ep === 'steampunk') FX.smoke(cx, cy + 30 * u, { n: 10, color: '#d8d0c0', alpha: 0.35 });
  main.ent.flash = 1;
  const name = main.def.introName || main.def.name;
  showCine(name, main.def.epithet || (kind === 'boss' ? 'Boss' : 'Mini-Boss'));
  await wait(1750);
  hideCine();
  await FX.tween(S.cam, { z: 1, x: S.W / 2, y: S.H * 0.45 }, 600, 'inOut');
  S.cam.z = 1;
  S.dimTarget = 0; S.barsTarget = 0;
  es.forEach(e => { e.ent.spot = false; });
  UI.battle.classList.remove('cine');
  await wait(250);
}
ENEMIES.twinA.introName = 'Zwillinge Neon & Chrom';

/* Finisher: Kamera-Punch und Kodex */
const _runFin5 = runFinisher;
runFinisher = async function (fn) {
  const S = FX.S;
  try { seen('fin', `${curCls()}:${curEp()}`); } catch (e) { /* egal */ }
  S.cam.x = S.W / 2; S.cam.y = S.H * 0.45; S.cam.z = 1.0001;
  FX.tween(S.cam, { z: 1.12 }, 500, 'out');
  try { return await _runFin5(fn); } finally {
    await FX.tween(S.cam, { z: 1 }, 380, 'out');
    S.cam.z = 1;
  }
};

/* ---------- Mini-Boss-Mechaniken ---------- */
const _enemyTurn5 = enemyTurn;
enemyTurn = async function () {
  if (B) B._ePhase = true;
  try { await _enemyTurn5(); } finally { if (B) B._ePhase = false; }
};
const _enemyAct5 = enemyAct;
enemyAct = async function (e) {
  if (!B || !e || e.dead) return _enemyAct5(e);
  const u = FX.S.u;
  if (e.st.parry) e.st.parry = 0;
  if (e._mindPhase) { e.st.phase = 0; e._mindPhase = false; }
  if (hasPassive(e, 'overheat')) {
    const h = hitPoint(e);
    e.st.str = (e.st.str || 0) + 2;
    const n = pScale(4);
    e.hp = Math.max(0, e.hp - n);
    e.ent.flash = 1;
    for (let i = 0; i < 18; i++) FX.spawn({ x: h.x + FX.rnd(-20, 20) * u, y: h.y - FX.rnd(0, 30) * u, vy: FX.rnd(-160, -60) * u, life: FX.rnd(0.6, 1.1), size: FX.rnd(4, 8) * u, color: '#e8e0d0', type: 'smoke', alpha: 0.4, grow: 10 * u });
    FX.text(h.x, h.y - 50 * u, `Überdruck: Stärke +2, −${n}`, { color: '#ffb060', size: 13 });
    updateBattleUI();
    await wait(380);
    if (e.hp <= 0) { killEnemy(e); return; }
  }
  const m = e.intent;
  await _enemyAct5(e);
  if (!B || B.over || e.dead || !m) return;
  const h = hitPoint(e);
  if (m.parry) {
    e.st.parry = 1;
    FX.ring(h.x, h.y, { color: '#ff8a8a', grow: 220, life: 0.5, lw: 4, r0: 16 });
    FX.text(h.x, h.y - 56 * u, 'Parade-Haltung', { color: '#ff8a8a', size: 14 });
    await wait(260);
  }
  if (m.phase) {
    e.st.phase = 1; e._mindPhase = true;
    FX.ring(h.x, h.y, { color: '#8ff0ff', grow: 260, life: 0.6, lw: 3, r0: 20 });
    await wait(200);
  }
  updateBattleUI();
};
const _hitEnemy5 = hitEnemy;
hitEnemy = function (t, dmg, opts = {}) {
  const res = _hitEnemy5(t, dmg, opts);
  if (B && !B.over && !B._ePhase && t && !t.dead && t.st && t.st.parry > 0 && !opts.quiet && (res.hpLoss > 0 || res.blocked > 0)) {
    const n = pScale(4);
    setTimeout(() => {
      if (!B || B.over || t.dead) return;
      const p = pe(), u = FX.S.u;
      const h = hitPoint(t);
      FX.slash(p.x + 10 * u, p.y - 60 * u, { color: '#ff8a8a', r: 70, flip: -1 });
      FX.text(h.x, h.y - 60 * u, 'Konter!', { color: '#ff8a8a', size: 15 });
      hitPlayer(n, null, false);
    }, 140);
  }
  return res;
};
const _kill5 = killEnemy;
killEnemy = function (e) {
  const was = e.dead;
  _kill5(e);
  if (was || !B || B.over) return;
  if (hasPassive(e, 'twins')) {
    const o = alive().find(x => x !== e && hasPassive(x, 'twins'));
    if (o) {
      o.hp = o.maxHp;
      o.st.str = (o.st.str || 0) + 3;
      o.ent.flash = 1;
      const h = hitPoint(o), u = FX.S.u;
      FX.converge(h.x, h.y, { n: 30, color: o.def.color, radius: 1.2, home: 6, life: 0.7 });
      FX.light(h.x, h.y, { r: 200, color: o.def.color, life: 0.8 });
      FX.text(h.x, h.y - 60 * u, 'RASEND! Voll geheilt, Stärke +3', { color: o.def.color, size: 14 });
      FX.shake(0.3);
      updateBattleUI();
    }
  }
};
const _spawn5 = spawnEnemy;
spawnEnemy = async function (id, f) { seen('enemies', id); const e = await _spawn5(id, f); if (e && e.def && e.def.tint) e.ent.tint = e.def.tint; return e; };

/* ---------- Upgrade-Wahl: verstärkt oder leicht ---------- */
function canLight(id) {
  const d = CARDS[id];
  return !d.unplayable && d.rar !== 'status' && baseCost(id) > 0;
}
function baseCost(id) { const d = CARDS[id]; return d.v && d.v.cost !== undefined ? d.v.cost : d.cost; }
function chooseUpgrade(ci) {
  if (!canLight(ci.id)) { ci.up = true; ci.upv = undefined; upgradeFx(); return Promise.resolve(true); }
  return new Promise(res => {
    const a = { id: ci.id, up: true }, b = { id: ci.id, up: true, upv: 'light' };
    modal(`<h2>Wie verbessern?</h2><div class="upg-row"><div class="upg" data-v="a"><div class="upg-l">▲ Verstärkt</div></div><div class="upg" data-v="b"><div class="upg-l">⚡ Leicht</div></div></div>
      <p class="muted center small">Verstärkt: bessere Werte · Leicht: kostet 1 Energie weniger</p>`, [{ label: 'Abbrechen', value: null, cls: 'ghost' }]).then(v => res(v === null ? false : v));
    const box = UI.modal;
    box.querySelector('.upg[data-v="a"]').prepend(cardEl(a));
    box.querySelector('.upg[data-v="b"]').prepend(cardEl(b));
    box.querySelectorAll('.upg').forEach(el => {
      el.onclick = () => {
        ci.up = true;
        ci.upv = el.dataset.v === 'b' ? 'light' : undefined;
        closeModal();
        upgradeFx();
        res(true);
      };
    });
  });
}
function upgradeFx() { try { SND.sfx.upgrade(); } catch (e) { /* egal */ } }

const _cardVals5 = cardVals;
cardVals = function (ci) {
  if (ci && ci.up && ci.upv === 'light') {
    const v = _cardVals5({ ...ci, up: false });
    v.cost = Math.max(0, baseCost(ci.id) - 1);
    return v;
  }
  return _cardVals5(ci);
};
const _cardEl5 = cardEl;
cardEl = function (ci, opts = {}) {
  const el = _cardEl5(ci, opts);
  el._ci = ci;
  if (ci.up && ci.upv === 'light') {
    el.classList.add('up-light');
    const b = el.querySelector('.c-upbadge');
    if (b) b.textContent = '⚡';
  }
  return el;
};

/* ---------- Neue Ereignisse ---------- */
EVENTS.push(
  { key: 'gamble', opts: r => [
    { label: 'Kleiner Einsatz', sub: '−30 · 50 %: +80', ok: r.gold >= 30, run() {
      r.gold -= 30;
      if (Math.random() < 0.5) { r.gold += 80; try { SND.sfx.coin(); } catch (e) { /* egal */ } return 'Gewonnen! +80 – das Glück ist mit dir.'; }
      return 'Verloren. Die 30 sind weg.';
    } },
    { label: 'Alles auf eine Karte', sub: '−60 · 40 %: +170', ok: r.gold >= 60, run() {
      r.gold -= 60;
      if (Math.random() < 0.4) { r.gold += 170; try { SND.sfx.coin(); } catch (e) { /* egal */ } return 'Jackpot! +170.'; }
      return 'Verloren. Das tut weh.';
    } },
    { label: 'Weitergehen', sub: '', run() { return 'Du behältst dein Geld.'; } },
  ] },
  { key: 'mentor', opts: r => [
    { label: 'Ballast abwerfen', sub: 'Entferne eine Karte (kostenlos)', async run() {
      const ci = await pickCardModal('Karte entfernen', r.deck, { sub: 'Diese Karte verschwindet dauerhaft.' });
      if (!ci) return 'Du behältst alles.';
      r.deck = r.deck.filter(c => c !== ci);
      return `${cardName(ci)} ist Geschichte.`;
    } },
    { label: 'Hartes Training', sub: '−8 LP · verbessere eine Karte deiner Wahl', ok: r.hp > 8 && r.deck.some(c => !c.up), async run() {
      const ci = await pickCardModal('Karte verbessern', r.deck.filter(c => !c.up), { preview: true });
      if (!ci || !(await chooseUpgrade(ci))) return 'Du lehnst dankend ab.';
      r.hp -= 8;
      return `${cardName(ci)}+ – das Training hat sich gelohnt.`;
    } },
    { label: 'Weitergehen', sub: '', run() { return 'Vielleicht ein andermal.'; } },
  ] },
  { key: 'curse', opts: r => [
    { label: 'Annehmen', sub: 'Zufälliges Relikt · Zeitnarbe ins Deck', run() {
      const id = rollRelic();
      gainRelic(id);
      r.deck.push({ id: 'zeitnarbe', up: false, uid: uid() });
      return id ? `Du erhältst ${relicInfo(id).icon} ${relicInfo(id).name} – und eine Zeitnarbe brennt sich in dein Deck.` : 'Es zerfällt – nur die Narbe bleibt.';
    } },
    { label: 'Liegen lassen', sub: '', run() { return 'Manche Dinge sollte man nicht anfassen.'; } },
  ] },
  { key: 'duel', opts: r => [
    { label: 'Herausforderung annehmen', sub: 'Elitekampf · garantierter Gegenstand', run() {
      r.duel = true;
      r.pending = { type: 'elite' };
      save();
      startBattle('elite');
      return { battle: true };
    } },
    { label: 'Ausweichen', sub: '−6 LP', ok: r.hp > 6, run() { r.hp -= 6; return 'Du schlägst dich verletzt durchs Unterholz.'; } },
  ] },
);
/* Ereignisse kommen nicht direkt doppelt */
let lastEvent = null;
function pickEvent() {
  let e; let g = 0;
  do { e = pick(EVENTS); } while (e.key === lastEvent && g++ < 10);
  lastEvent = e.key;
  return e;
}

/* ---------- Kodex: Karten im Deck erfassen ---------- */
const _save5 = save;
save = function () {
  const r = G.run;
  if (r && r.deck) for (const c of r.deck) if (!META.seen.cards[c.id]) seen('cards', c.id);
  return _save5();
};

/* ---------- Run-Ende in die Bilanz ---------- */
function unlocksBetween(a, b) { return UNLOCKS.filter(x => x.at > a && x.at <= b); }
function metaSummary(before, gain) {
  const nu = unlocksBetween(before, META.total);
  return `<div class="meta-sum"><div class="ms-gain">◆ +${gain} <small>in die Splitter-Bilanz (gesamt ${META.total})</small></div>
    ${nu.map(x => `<div class="ms-unlock">🔓 <b>${x.name}</b><small>${x.desc}</small></div>`).join('')}</div>`;
}
const _defeat5 = showDefeat;
showDefeat = function (floor, ep) {
  const before = META.total;
  const gain = G.run ? metaRunEnd(false) : 0;
  _defeat5(floor, ep);
  const p = UI.screen.querySelector('.center-panel p');
  if (p) p.insertAdjacentHTML('afterend', metaSummary(before, gain));
};
const _finale5 = showFinale;
showFinale = function () {
  const before = META.total;
  const r = G.run;
  const gain = metaRunEnd(true);
  const ascTxt = r && ascMax(r.cls) > (r.asc || 0) ? `<div class="ms-unlock">⬆ <b>Aufstieg ${r.asc + 1}</b> für ${CLASSES[r.cls].name} freigeschaltet</div>` : '';
  _finale5();
  const c = UI.screen.querySelector('.splinter-counter');
  if (c) c.insertAdjacentHTML('afterend', metaSummary(before, gain) + ascTxt);
};

/* Absichtstext: Parade und Phasenfeld erklären */
const _intentText5 = intentText;
intentText = function (e) {
  let t = _intentText5(e);
  const m = e && e.intent;
  if (m && m.parry) t += (t ? ', ' : '') + 'Parade-Haltung: kontert jeden Treffer';
  if (m && m.phase) t += (t ? ', ' : '') + 'Phasenfeld: höchstens 1 Schaden je Treffer';
  return t;
};
