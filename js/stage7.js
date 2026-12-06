'use strict';
/* =========================================================
   EPOCHENBRUCH – Stufe 7
   Schwierigkeit, Finisher-Ladung, Boss-Trophäen,
   Kartentausch beim Epochenwechsel, Epochenregeln,
   neue Gegner-Eigenheiten
   ========================================================= */

/* ---------- Schwierigkeit: Gegner zäher und härter ---------- */
const DIFF = { hp: 1.25, dmg: 1.2, boss: 1.12 };
const _calcDmg7 = calcDmg;
calcDmg = function (base, src, tgt) {
  const d = _calcDmg7(base, src, tgt);
  return src && !src.isPlayer && src.def ? Math.floor(d * DIFF.dmg) : d;
};

/* ---------- Boss-Trophäen ---------- */
const BOSS_TROPHY = {
  lich: 'phylakterion', dragon: 'drachenherz', chancellor: 'kanzlerventil', matriarch: 'uhrwerkkern',
  tank: 'panzerplatte', general: 'feldherrnstab', exec: 'konzernchip', oracle: 'orakelkern',
  queen: 'gelee', devourer: 'schlund', overseer: 'reaktorkern', behemoth: 'oedlandkrone',
};
Object.assign(RELICS, {
  phylakterion: { boss: true, name: 'Phylakterion des Lichs', icon: '💀', desc: 'Einmal pro Kampf: Fällst du, kehrst du mit 30 % LP zurück.' },
  drachenherz: { boss: true, name: 'Drachenherz', icon: '❤️‍🔥', desc: 'Jeder deiner Angriffstreffer setzt 1 Brand.' },
  kanzlerventil: { boss: true, name: 'Ventil des Kanzlers', icon: '🎛️', desc: '+1 Energie in jeder Runde.' },
  uhrwerkkern: { boss: true, name: 'Herz der Matriarchin', icon: '🕰️', desc: 'Ziehe jede Runde 1 Karte mehr.' },
  panzerplatte: { boss: true, name: 'Mammut-Panzerplatte', icon: '🛡️', desc: 'Beginne jeden Kampf mit viel Block.' },
  feldherrnstab: { boss: true, name: 'Vargas Befehl', icon: '🎖️', desc: 'Zu Kampfbeginn: Alle Gegner 2 Verwundbar.' },
  konzernchip: { boss: true, name: 'Exekutor-Chip', icon: '💳', desc: 'Dein Spezial lädt doppelt so schnell.' },
  orakelkern: { boss: true, name: 'ORAKELs Kern', icon: '🔮', desc: 'Der Finisher startet jeden Kampf mit 50 %.' },
  gelee: { boss: true, name: 'Gelée der Königin', icon: '🍯', desc: 'Heile 2 LP zu Beginn jedes deiner Züge.' },
  schlund: { boss: true, name: 'Schlund des Sternenfressers', icon: '🕳️', desc: 'Jeder besiegte Gegner heilt dich um 4 LP.' },
  reaktorkern: { boss: true, name: 'Reaktorkern', icon: '☢️', desc: '+1 Energie in jeder Runde. Strahlung kann dir nichts mehr anhaben.' },
  oedlandkrone: { boss: true, name: 'Krone des Ödlands', icon: '👑', desc: 'Deine Angriffe verursachen +3 Schaden.' },
});
rollRelic = function () {
  const owned = G.run.relics;
  const free = Object.keys(RELICS).filter(id => !owned.includes(id) && !RELICS[id].boss);
  return free.length ? pick(free) : null;
};
const _atkBonus7 = atkBonus;
atkBonus = function () { return _atkBonus7() + (hasRelic('oedlandkrone') ? 3 : 0); };

/* ---------- Kampfaufbau: Schwierigkeit, Finisher, Trophäen, Epochenregel ---------- */
const _setup7 = battleSetup;
battleSetup = function (kind) {
  _setup7(kind);
  if (!B) return;
  for (const e of B.enemies) {
    const m = DIFF.hp * (e.def.boss ? DIFF.boss : 1);
    e.hp = e.maxHp = e.ghost = Math.round(e.hp * m);
  }
  // Finisher braucht Schaden im Verhältnis zur Begegnung – nie unerreichbar, nie geschenkt
  const total = B.enemies.reduce((a, e) => a + e.maxHp, 0);
  B.finNeed = Math.max(55, Math.min(260, total * 0.5));
  let raw = B.fin || 0;
  Object.defineProperty(B, 'fin', {
    get() { return raw; },
    set(v) {
      if (v > raw && !B.finUsed && !B._finRaw) {
        let d = (v - raw) * (100 / B.finNeed);
        if (anom('funkensturm')) d /= 2;
        v = Math.min(100, raw + d);
      }
      raw = v;
    },
    configurable: true,
  });
  const p = B.player;
  if (hasRelic('panzerplatte')) p.block += pScale(20);
  if (hasRelic('feldherrnstab')) for (const e of B.enemies) e.st.vuln = (e.st.vuln || 0) + 2;
  if (hasRelic('orakelkern')) { B._finRaw = true; B.fin = Math.max(B.fin, 50); B._finRaw = false; }
  epochRuleSetup(kind);
  updateBattleUI();
};
const _finCharge7 = api.finCharge;
api.finCharge = function (n) { B._finRaw = true; try { return _finCharge7.call(api, n); } finally { B._finRaw = false; } };
const _charge7 = api.charge;
api.charge = function (n) { return _charge7.call(api, hasRelic('konzernchip') ? n * 2 : n); };

/* Phylakterion: einmal pro Kampf zurückkehren */
const _defeat7 = defeat;
defeat = async function () {
  if (B && hasRelic('phylakterion') && !B._phyl) {
    B._phyl = true;
    B.over = false;
    const p = B.player, u = FX.S.u;
    p.hp = Math.round(p.maxHp * 0.3);
    FX.flash(0.6, '120,255,180');
    FX.converge(pe().x, pe().y - 50 * u, { n: 50, color: '#46ff9e', radius: 1.5, home: 5 });
    FX.text(pe().x, pe().y - 140 * u, 'Das Phylakterion bricht – du kehrst zurück!', { color: '#46ff9e', size: 15 });
    updateBattleUI();
    return;
  }
  return _defeat7();
};
/* Trophäen mit Zug-Effekten */
const _startTurn7 = startTurn;
startTurn = async function () {
  if (B && !B.over) {
    const p = B.player;
    if (hasRelic('kanzlerventil') || hasRelic('reaktorkern')) p.st.energized = (p.st.energized || 0) + 1;
    if (hasRelic('gelee') && B.turn >= 1 && p.hp < p.maxHp) { p.hp = Math.min(p.maxHp, p.hp + 2); FX.text(pe().x, pe().y - 120 * FX.S.u, '+2', { color: '#ffd27a', size: 14 }); }
    try { await epochRuleTurn(); } catch (e) { console.warn(e); }
    if (!B || B.over) return;
  }
  return _startTurn7();
};
const _drawCards7 = drawCards;
drawCards = async function (n) {
  if (B && B.turn >= 1 && !B._drewBonus && hasRelic('uhrwerkkern') && B.hand.length === 0) { B._drewBonus = true; n += 1; }
  return _drawCards7(n);
};
const _endTurn7 = endTurn;
endTurn = async function () {
  if (B) B._drewBonus = false;
  if (B && !B.busy && !B.over && curEp() === 'scifi' && B.energy > 0) {
    // Schildbatterie: übrige Energie wird zu Block
    const n = B.energy * pScale(3);
    B.player.block += n;
    FX.text(pe().x, pe().y - 112 * FX.S.u, `Schildbatterie +${n}`, { color: '#8fd8ff', size: 14 });
    blockFx(n, true);
  }
  return _endTurn7();
};
const _hitEnemy7 = hitEnemy;
hitEnemy = function (t, dmg, opts = {}) {
  const res = _hitEnemy7(t, dmg, opts);
  if (B && !B.over && !B._ePhase && t && !t.dead && !opts.quiet) {
    if (hasRelic('drachenherz')) t.st.burn = (t.st.burn || 0) + 1;
    if (curEp() === 'wasteland' && (res.hpLoss > 0 || res.blocked > 0)) t.st.rad = Math.min(15, (t.st.rad || 0) + 1);
  }
  return res;
};
const _kill7 = killEnemy;
killEnemy = function (e) {
  const was = e.dead;
  if (!was && B && hasPassive(e, 'reassemble') && !e._re) {
    // Skelett zerfällt zu Knochen und setzt sich im nächsten Zug wieder zusammen
    e._re = true; e.hp = 1; e.collapsed = true;
    const u = FX.S.u;
    FX.shards(e.ent.x, FX.S.groundY - 20 * u, { n: 14, color: '#e0dccc' });
    FX.tween(e.ent, { sy: 0.25 }, 260, 'in');
    FX.text(e.ent.x, e.ent.y - 60 * u, 'zerfällt …', { color: '#e0dccc', size: 14 });
    e.intent = { name: 'Knochen sammeln' };
    updateBattleUI();
    return;
  }
  _kill7(e);
  if (!was && B && !B.over && hasRelic('schlund')) { const p = B.player; p.hp = Math.min(p.maxHp, p.hp + 4); FX.text(pe().x, pe().y - 120 * FX.S.u, '+4', { color: '#9aff4a', size: 14 }); }
};
const _act7 = enemyAct;
enemyAct = async function (e) {
  if (!B || !e || e.dead) return _act7(e);
  const u = FX.S.u;
  if (e.collapsed) {
    e.collapsed = false;
    e.hp = Math.round(e.maxHp * 0.5);
    FX.tween(e.ent, { sy: 1 }, 380, 'back');
    FX.converge(e.ent.x, e.ent.y - 40 * u, { n: 20, color: '#e0dccc', radius: 0.8, home: 6 });
    FX.text(e.ent.x, e.ent.y - 80 * u, 'setzt sich wieder zusammen!', { color: '#46ff9e', size: 14 });
    updateBattleUI();
    await wait(450);
    return;
  }
  if (hasPassive(e, 'pack')) {
    const n = alive().filter(x => x !== e && hasPassive(x, 'pack')).length * pScale(2);
    e.st.str = (e.st.str || 0) - (e._pack || 0) + n;
    e._pack = n;
  }
  return _act7(e);
};
Object.assign(PASSIVES, {
  pack: { name: 'Rudel', color: '#ffb46a', desc: () => 'Stärker für jedes weitere Rudeltier.' },
  reassemble: { name: 'Untot', color: '#e0dccc', desc: () => 'Zerfällt beim ersten Tod und setzt sich wieder zusammen.' },
});
for (const id of ['wolf', 'dog', 'hound']) if (ENEMIES[id] && !ENEMIES[id].passive) ENEMIES[id].passive = { id: 'pack' };
if (ENEMIES.skeleton && !ENEMIES.skeleton.passive) ENEMIES.skeleton.passive = { id: 'reassemble' };
const _intent7 = intentText;
intentText = function (e) {
  if (e && e.collapsed) return '<b>Knochen sammeln</b>: setzt sich im nächsten Zug mit halben LP wieder zusammen';
  return _intent7(e);
};

/* =========================================================
   Epochenregeln – jede Epoche spielt sich anders
   ========================================================= */
const EPOCH_RULES = {
  fantasy: { name: 'Glaube', icon: '✨', desc: 'Jede Fertigkeit gibt 1 Glaube. Bei 4 Glaube: heile LP und Spezial +25.' },
  steampunk: { name: 'Druck', icon: '♨️', desc: 'Jeder Angriff baut Druck auf. Bei 5 Druck: Dampfstoß auf alle Gegner und dein nächster Angriff zählt doppelt.' },
  modern: { name: 'Deckung', icon: '🧱', desc: 'Block gibt Deckung (max. 2). Jede Deckung senkt Fernkampfschaden um 25 % – Fernkampftreffer reißen sie ein.' },
  cyberpunk: { name: 'Quickhack', icon: '💾', desc: 'Jede dritte Karte im Zug hackt einen Gegner: Block weg, Schwäche – Maschinen zusätzlich Verwundbar.' },
  scifi: { name: 'Energieschilde', icon: '🔷', desc: 'Gegner tragen sich aufladende Energieschilde. Übrige Energie wird am Zugende zu Block.' },
  wasteland: { name: 'Strahlung', icon: '☢️', desc: 'Strahlung steigt jede Runde, deine Treffer verstrahlen Gegner. Je 3 Strahlung: 1 Schaden pro Runde.' },
};
Object.assign(STATUS, {
  faith: { name: 'Glaube', short: 'GLB', color: '#ffe7a0', desc: 'Bei 4: Heilung und Spezial-Ladung.' },
  pressure: { name: 'Druck', short: 'DRK', color: '#ffb060', desc: 'Bei 5: Dampfstoß und doppelter nächster Angriff.' },
  cover: { name: 'Deckung', short: 'DCK', color: '#c8b48a', desc: 'Je Stufe 25 % weniger Fernkampfschaden.' },
  eshield: { name: 'Energieschild', short: 'SLD', color: '#8fd8ff', desc: 'Fängt Schaden ab und lädt sich wieder auf.' },
  rad: { name: 'Strahlung', short: 'RAD', color: '#9aff4a', desc: 'Je 3 Strahlung: 1 Schaden zu Beginn jedes Zuges.' },
});
function epochRuleSetup(kind) {
  const ep = curEp();
  if (ep === 'scifi') for (const e of B.enemies) { e.shieldMax = Math.round(e.maxHp * (e.def.boss ? 0.12 : 0.22)); e.st.eshield = e.shieldMax; }
  if (!G.run._ruleShown || G.run._ruleShown !== G.run.act) {
    G.run._ruleShown = G.run.act;
    const R = EPOCH_RULES[ep];
    if (R) setTimeout(() => toast(`${R.icon} Epochenregel ${R.name}: ${R.desc}`, 4200), 900);
  }
}
async function epochRuleTurn() {
  const ep = curEp(), p = B.player, u = FX.S.u;
  if (ep === 'wasteland' && B.turn >= 1) {
    if (!hasRelic('reaktorkern')) p.st.rad = Math.min(15, (p.st.rad || 0) + 1);
    const dmg = Math.floor((p.st.rad || 0) / 3);
    if (dmg > 0 && !hasRelic('reaktorkern')) { await api.loseHp(dmg); FX.text(pe().x, pe().y - 130 * u, `☢ −${dmg}`, { color: '#9aff4a', size: 14 }); }
  }
}
/* Gegnerzug: Schilde laden, Strahlung */
const _enemyTurn7 = enemyTurn;
enemyTurn = async function () {
  const ep = curEp(), u = FX.S.u;
  if (B && ep === 'scifi') for (const e of alive()) if (e.shieldMax && e.st.eshield < e.shieldMax) {
    e.st.eshield = Math.min(e.shieldMax, (e.st.eshield || 0) + Math.ceil(e.shieldMax * 0.34));
    const h = hitPoint(e); FX.ring(h.x, h.y, { color: '#8fd8ff', grow: 160, life: 0.4, lw: 2, r0: 20 });
  }
  if (B && ep === 'wasteland') for (const e of alive()) {
    if (hasPassive(e, 'radeater')) { e.st.rad = (e.st.rad || 0) + 1; const n = pScale(2); if (e.hp < e.maxHp) { e.hp = Math.min(e.maxHp, e.hp + n); FX.text(e.ent.x, e.ent.y - 60 * u, `☢ +${n}`, { color: '#9aff4a', size: 13 }); } continue; }
    const d = Math.floor((e.st.rad || 0) / 3);
    if (d > 0) hitEnemy(e, d, { pierce: true, quiet: true });
  }
  if (!B || B.over) return;
  if (!alive().length) return;
  return _enemyTurn7();
};
/* Schilde fangen Schaden vor dem Block ab */
const _modIn7 = modIncoming;
modIncoming = function (t, a) {
  a = _modIn7(t, a);
  if (t && !t.isPlayer && t.st && t.st.eshield > 0 && a > 0) {
    const ab = Math.min(t.st.eshield, a);
    if (!(B && B._preview)) {
      t.st.eshield -= ab;
      const h = hitPoint(t), u = FX.S.u;
      FX.ring(h.x, h.y, { color: '#8fd8ff', grow: 120, life: 0.25, lw: 3, r0: 26 });
      if (t.st.eshield <= 0) { FX.text(h.x, h.y - 50 * u, 'Schild zerbrochen!', { color: '#8fd8ff', size: 14 }); FX.burst(h.x, h.y, { n: 20, speed: 220, color: '#8fd8ff', type: 'hex', grav: 0 }); }
    }
    a -= ab;
  }
  return a;
};
/* Kartenspiel: Glaube, Druck, Quickhack */
const _playCard7 = playCard;
playCard = async function (ci, target) {
  const d = CARDS[ci.id];
  const ok = await _playCard7(ci, target);
  if (!ok || !B || B.over) return ok;
  const ep = curEp(), p = B.player, u = FX.S.u;
  if (ep === 'fantasy' && d.type === 'skill') {
    p.st.faith = (p.st.faith || 0) + 1;
    if (p.st.faith >= 4) {
      p.st.faith = 0;
      const n = pScale(4);
      p.hp = Math.min(p.maxHp, p.hp + n);
      FX.beam(pe().x, { y1: FX.S.groundY, w: 40, life: 0.6, color: '#fff2c0' });
      FX.text(pe().x, pe().y - 130 * u, `Segen! +${n} LP`, { color: '#ffe7a0', size: 15 });
      api.charge(25);
    }
  }
  if (ep === 'steampunk' && d.type === 'atk') {
    p.st.pressure = (p.st.pressure || 0) + 1;
    if (p.st.pressure >= 5) {
      p.st.pressure = 0;
      p.st.focus = (p.st.focus || 0) + 1;
      const c = hitPoint(B.player);
      for (let i = 0; i < 24; i++) FX.spawn({ x: c.x, y: c.y, vx: FX.rnd(60, 420) * u, vy: FX.rnd(-120, 60) * u, life: FX.rnd(0.6, 1.1), size: FX.rnd(10, 18) * u, grow: 30 * u, color: '#ece4d4', type: 'smoke', alpha: 0.4, drag: 1.4 });
      FX.text(c.x, c.y - 90 * u, 'Überdruck! Dampfstoß', { color: '#ffb060', size: 15 });
      try { SND.sfx.whiz(); } catch (e) { /* egal */ }
      for (const e of alive()) hitEnemy(e, pScale(3), { quiet: true });
      await checkVictory();
    }
  }
  if (ep === 'cyberpunk' && B && B.cardsThisTurn > 0 && B.cardsThisTurn % 3 === 0 && alive().length) {
    const e = pick(alive());
    const h = hitPoint(e);
    e.block = 0;
    e.st.weak = (e.st.weak || 0) + 1;
    if (e.def.kind === 'mech') e.st.vuln = (e.st.vuln || 0) + 1;
    for (let i = 0; i < 16; i++) FX.spawn({ x: h.x + FX.rnd(-24, 24) * u, y: h.y + FX.rnd(-30, 30) * u, vx: FX.rnd(-120, 120) * u, life: 0.35, size: FX.rnd(3, 8) * u, color: i % 2 ? '#4ff0ff' : '#ff3fb4', type: 'square', rot: 0 });
    FX.text(h.x, h.y - 60 * u, 'QUICKHACK', { color: '#4ff0ff', size: 14 });
    updateBattleUI();
  }
  if (B) updateBattleUI();
  return ok;
};
/* Deckung aus Block */
const _block7 = api.block;
api.block = async function (n, quick) {
  const r = await _block7.call(api, n, quick);
  if (B && curEp() === 'modern') B.player.st.cover = Math.min(2, (B.player.st.cover || 0) + 1);
  return r;
};
const _hitPlayer7 = hitPlayer;
hitPlayer = function (dmg, src, heavy) {
  if (B && src && !src.isPlayer && src.def && src.def.ranged && curEp() === 'modern' && B.player.st.cover > 0) {
    dmg = Math.round(dmg * (1 - 0.25 * B.player.st.cover));
    B.player.st.cover--;
    FX.text(pe().x + 20 * FX.S.u, pe().y - 90 * FX.S.u, 'Deckung!', { color: '#c8b48a', size: 13 });
  }
  return _hitPlayer7(dmg, src, heavy);
};
/* Epochenregel auf der Karte anzeigen */
const _showMap7 = showMap;
showMap = function (fresh) {
  _showMap7(fresh);
  const r = G.run, R = r && EPOCH_RULES[r.ep];
  const head = UI.screen.querySelector('.map-head');
  if (R && head) {
    head.insertAdjacentHTML('beforeend', `<button class="map-rule" id="map-rule">${R.icon} Epochenregel: <b>${R.name}</b></button>`);
    $('#map-rule').onclick = () => toast(`${R.icon} ${R.name}: ${R.desc}`, 4200);
  }
};

/* =========================================================
   Boss-Beute und Epochenwechsel mit Kartentausch
   ========================================================= */
async function bossLoot() {
  const r = G.run;
  const bossId = r.bossId || (ENCOUNTERS[r.ep].boss[0] || [])[0];
  const trophy = BOSS_TROPHY[bossId];
  const fresh = trophy && !r.relics.includes(trophy);
  if (fresh) gainRelic(trophy);
  const gold = 60 + 15 * r.act;
  if (!(r.pending && r.pending.goldTaken)) { r.gold += gold; r.pending = Object.assign(r.pending || { type: 'eb' }, { goldTaken: true }); save(); }
  const legends = shuffle(Object.keys(CARDS).filter(id => CARDS[id].rar === 'legend')).slice(0, 3);
  FX.setScene('map', EP(r.ep).scene);
  FX.S.entities = [];
  const S = FX.S;
  for (let i = 0; i < 4; i++) setTimeout(() => FX.burst(S.W * (0.25 + Math.random() * 0.5), S.H * 0.3, { n: 40, speed: 300, color: EP(r.ep).color, type: 'glow', grav: 120 }), i * 260);
  const def = ENEMIES[bossId];
  setScreen(`<div class="reward boss-loot">
    <div class="ri-small">${def ? def.name : 'Boss'} besiegt</div>
    <h1 class="scr-h glow">Boss-Beute</h1>
    ${trophy ? `<div class="trophy"><span class="t-ic">${RELICS[trophy].icon}</span><div><b>${RELICS[trophy].name}</b><small>${RELICS[trophy].desc}</small><i>Trophäe · bleibt für den ganzen Run</i></div></div>` : ''}
    <div class="loot-row">🪙 <b>+${gold}</b> ${EP(r.ep).currency}</div>
    <h3>Wähle eine legendäre Zeitkarte</h3>
    <div class="choice-row" id="boss-cards"></div>
    <button class="btn ghost" id="boss-skip">Keine nehmen</button>
  </div>`, 'reward-scr');
  renderTop();
  await new Promise(res => {
    const row = $('#boss-cards');
    legends.forEach(id => {
      const el = cardEl({ id, up: false });
      el.classList.add('reward-card');
      el.onclick = () => { r.deck.push({ id, up: false, uid: uid() }); el.classList.add('taken'); save(); setTimeout(res, 450); };
      row.appendChild(el);
    });
    $('#boss-skip').onclick = res;
  });
}
/* Rolle einer Karte: Gegenstücke erfüllen denselben Zweck */
function roleOf(id) {
  const d = CARDS[id];
  if (d.type === 'power') return 'power';
  if (d.type === 'atk') return /ALLEN|zufällig/.test(d.text) ? 'aoe' : 'atk';
  if (/\{blk\}|Block/.test(d.text)) return 'def';
  if (/Ausweichen/.test(d.text)) return 'evade';
  return 'util';
}
function equivalentPool(ci, nextEp) {
  const d = CARDS[ci.id];
  if (!d || d.rar === 'legend' || d.rar === 'status' || d.cls === 'none' || d.cls === 'all') return [ci.id];
  const ok = c => c.cls === d.cls && c.type === d.type && (!c.eps || c.eps.includes(nextEp));
  const role = roleOf(ci.id);
  let pool = Object.keys(CARDS).filter(id => ok(CARDS[id]) && CARDS[id].rar === d.rar && roleOf(id) === role);
  if (pool.length < 2 && d.rar !== 'start') pool = Object.keys(CARDS).filter(id => ok(CARDS[id]) && roleOf(id) === role && CARDS[id].rar !== 'start' && CARDS[id].rar !== 'legend');
  if (!pool.length) pool = Object.keys(CARDS).filter(id => ok(CARDS[id]) && CARDS[id].rar === d.rar);
  return pool.length ? pool : [ci.id];
}
function convertCard(ci, nextEp, avoid) {
  const pool = equivalentPool(ci, nextEp);
  const valid = id => !CARDS[ci.id].eps || id !== ci.id || CARDS[id].eps.includes(nextEp);
  const others = pool.filter(id => id !== ci.id && id !== avoid);
  const excl = others.filter(id => CARDS[id].eps);
  let id;
  if (excl.length && Math.random() < 0.4) id = pick(excl);
  else if (pool.includes(ci.id) && valid(ci.id) && id !== avoid && Math.random() < 0.35) id = ci.id;
  else id = others.length ? pick(others) : ci.id;
  return { id, up: ci.up, upv: ci.upv, uid: uid(), from: ci.id };
}
function convertGear(slotId, nextEp) {
  if (!slotId) return null;
  const it = ITEMS[slotId];
  const pool = Object.keys(ITEMS).filter(k => ITEMS[k].ep === nextEp && ITEMS[k].slot === it.slot);
  const same = pool.filter(k => ITEMS[k].mech === it.mech);
  return (same.length ? pick(same) : pool.length ? pick(pool) : null);
}
showEpochenbruch = async function () {
  const r = G.run;
  if (!r.pending || r.pending.type !== 'eb') r.pending = { type: 'eb' };
  save();
  if (!r.pending.looted) { await bossLoot(); r.pending.looted = true; save(); }
  // Punkte für die Splitter-Bilanz (Meta-Fortschritt)
  if (!r.pending.scored) {
    const score = 80 + 25 * r.act + Math.floor(r.gold / 5) + r.relics.length * 10;
    r.totalSplinters = (r.totalSplinters || 0) + score;
    r.pending.scored = score;
    save();
  }
  if (r.act >= EPOCHS.length) { showFinale(); return; }
  // Riss
  const S = FX.S, u = S.u;
  FX.S.entities = [];
  FX.setScene('rift');
  FX.flash(1, '255,255,255');
  FX.shake(0.8);
  FX.beam(S.W / 2, { y0: 0, y1: S.H, w: 60, life: 2.2, grow: 1.4, color: '#ffffff' });
  for (let i = 0; i < 160; i++) {
    const cols = EPOCHS.map(e => e.color);
    FX.spawn({ x: S.W / 2, y: FX.rnd(0, S.H), vx: FX.rnd(-600, 600) * u, vy: FX.rnd(-80, 80) * u, life: FX.rnd(0.8, 2), size: FX.rnd(2, 4) * u, color: cols[i % cols.length], type: i % 2 ? 'spark' : 'glow', drag: 1.5 });
  }
  const next = EPOCHS[EP_INDEX(r.ep) + 1];
  setScreen(`<div class="rift-intro"><div class="ri-small">Akt ${r.act} · ${EP(r.ep).name} abgeschlossen</div><div class="logo small" data-t="EPOCHENBRUCH">EPOCHENBRUCH</div><div class="ri-small">Die Zeit zerreißt. Deine Karten verwandeln sich in ihre Gegenstücke aus ${next.name}.</div></div>`, 'rift');
  await wait(2400);
  await convertScreen(next);
};
async function convertScreen(next) {
  const r = G.run, oldEp = r.ep;
  // Gegenstücke bestimmen (bei Fortsetzen bereits festgelegt)
  if (!r.pending.conv) {
    r.pending.conv = r.deck.map(ci => convertCard(ci, next.id));
    r.pending.rerolls = 3;
    save();
  }
  const conv = r.pending.conv;
  const oldDeck = r.deck.slice();
  const render = () => {
    setScreen(`<div class="eb conv">
      <h1 class="scr-h glow">Kartentausch</h1>
      <p class="muted center">Jede Karte wird zu einem Gegenstück aus <b style="color:${next.color}">${next.name}</b> – gleiche Art und Seltenheit, Verbesserungen bleiben. Tippe eine neue Karte an, um sie umzutauschen (<b id="rr">${r.pending.rerolls}</b> übrig).</p>
      <div class="conv-gear" id="conv-gear"></div>
      <div class="conv-grid" id="conv-grid"></div>
      <button class="btn big" id="conv-go">Aufbruch in Akt ${r.act + 1}</button>
    </div>`, 'eb-scr');
    const grid = $('#conv-grid');
    conv.forEach((nc, i) => {
      const box = document.createElement('div');
      box.className = 'conv-pair';
      box.style.animationDelay = (i * 0.04) + 's';
      r.ep = oldEp;
      const a = cardEl(oldDeck[i] || { id: nc.from, up: nc.up });
      a.classList.add('mini', 'conv-old');
      r.ep = next.id;
      const b = cardEl(nc);
      b.classList.add('mini', 'conv-new');
      if (nc.id !== nc.from) b.classList.add('changed');
      r.ep = oldEp;
      box.appendChild(a);
      box.insertAdjacentHTML('beforeend', '<i>›</i>');
      box.appendChild(b);
      b.onclick = () => {
        if (r.pending.rerolls <= 0) { toast('Keine Umtausche mehr'); return; }
        const pool = equivalentPool({ id: nc.from }, next.id);
        if (pool.length <= 1) { toast('Kein anderes Gegenstück vorhanden'); return; }
        r.pending.rerolls--;
        conv[i] = convertCard(oldDeck[i] || { id: nc.from, up: nc.up, upv: nc.upv }, next.id, nc.id);
        save();
        render();
        const nb = $('#conv-grid').children[i];
        if (nb) { nb.classList.add('rerolled'); const bb = nb.getBoundingClientRect(); FX.burst(bb.left + bb.width * 0.75, bb.top + bb.height / 2, { n: 20, speed: 180, color: next.color, type: 'glow', grav: 0 }); }
      };
      grid.appendChild(box);
    });
    const gearTxt = ['weapon', 'armor'].filter(sl => r.gear[sl]).map(sl => {
      const nid = convertGear(r.gear[sl], next.id);
      r.pending['gear_' + sl] = r.pending['gear_' + sl] || nid;
      const ni = r.pending['gear_' + sl];
      r.ep = oldEp; const o = itemInfo(r.gear[sl]);
      r.ep = next.id; const n2 = ni ? itemInfo(ni) : null;
      r.ep = oldEp;
      return `<span>${o.icon} ${o.name} › ${n2 ? `${n2.icon} <b>${n2.name}</b>` : '–'}</span>`;
    }).join('');
    $('#conv-gear').innerHTML = gearTxt || '<span class="muted">Keine Ausrüstung</span>';
  };
  render();
  await new Promise(res => { $('#conv-go').onclick = res; });
  // Übergang anwenden
  const c = CLASSES[r.cls];
  r.act += 1;
  r.ep = next.id;
  r.floor = 0; r.pos = null; r.path = [];
  r.deck = conv.map(nc => ({ id: nc.id, up: nc.up, upv: nc.upv, uid: uid() }));
  if (unlocked('heirplus')) shuffle(r.deck.filter(x => !x.up && !CARDS[x.id].unplayable)).slice(0, 2).forEach(x => { x.up = true; });
  if (asc(7)) r.deck.push({ id: 'zeitnarbe', up: false, uid: uid() });
  r.gear = { weapon: r.pending.gear_weapon || null, armor: r.pending.gear_armor || null };
  if (unlocked('startgold')) r.gold = Math.max(r.gold, 150);
  r.maxHp = c.hp + 10 * (r.act - 1) + (r.relics.includes('eisenring') ? 8 : 0);
  r.hp = r.maxHp;
  r.anomaly = rollAnomaly();
  r.map = genMap();
  r.pending = null;
  save();
  // Verwandlung der Figur
  const S = FX.S, u = S.u;
  FX.setScene(next.scene);
  const oldF = formOf(r.cls, EPOCHS[EP_INDEX(next.id) - 1].id), newF = formOf(r.cls, next.id);
  const hero = { fig: oldF.fig, ep: EPOCHS[EP_INDEX(next.id) - 1].id, x: S.W / 2, y: S.groundY - 10 * u, s: 1.3, face: 1, z: 3, sword: 0.35, ox: 0, oy: 0, spot: true, aura: META.aura };
  FX.S.entities = [hero];
  setScreen(`<div class="rift-intro"><div class="ri-small">Akt ${r.act}</div><div class="logo small" data-t="${next.name.toUpperCase()}" style="color:${next.color}">${next.name.toUpperCase()}</div><div class="ri-small">${next.region}</div></div>`, 'rift');
  await wait(700);
  FX.S.dimTarget = 0.5;
  FX.converge(hero.x, hero.y - 60 * u, { n: 60, color: next.color, radius: 2, home: 4, life: 1 });
  await wait(700);
  FX.flash(0.8, '255,255,255');
  hero.fig = newF.fig; hero.ep = next.id;
  hero.gearW = gearVis('weapon'); hero.gearA = gearVis('armor'); hero.gearMechW = gearMech('weapon'); hero.gearMechA = gearMech('armor');
  FX.ring(hero.x, hero.y - 60 * u, { color: next.color, grow: 600, life: 0.7, lw: 6 });
  FX.burst(hero.x, hero.y - 60 * u, { n: 60, speed: 340, color: next.color, type: 'glow', grav: 0 });
  showCine(newF.form, `${CLASSES[r.cls].name} in ${next.name}`);
  await wait(1700);
  hideCine();
  FX.S.dimTarget = 0;
  FX.S.entities = [];
  showMap(true);
}
/* Fortsetzen: alte Zustände 'trade' leiten auf die Karte */
showTauschhaus = async function () { const r = G.run; if (r) { r.pending = null; save(); showMap(); } };
/* Startrelikt-Auswahl ohne Boss-Trophäen */
UNLOCKS.find(x => x.id === 'heirplus').name = 'Veredelter Übergang';
UNLOCKS.find(x => x.id === 'heirplus').desc = 'Beim Epochenwechsel werden 2 zufällige Karten verbessert.';

/* Finisher-Schaden passend zu den zäheren Gegnern */
finisherDmg = function () { return Math.round(55 * EP_SCALE[actIdx()]); };
