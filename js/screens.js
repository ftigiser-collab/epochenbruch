'use strict';
/* =========================================================
   EPOCHENBRUCH – Screens: Titel, Klassenwahl, Wegkarte,
   Belohnung, Rast, Händler, Ereignis, Niederlage, Epochenbruch
   ========================================================= */

/* ---------- Titel ---------- */
function showTitle() {
  B = null;
  G.run = null;
  renderTop();
  UI.battle.classList.add('hidden');
  FX.clear();
  FX.S.entities = [];
  FX.S.dimTarget = 0; FX.S.barsTarget = 0;
  FX.setScene('title');
  const saveData = loadSave();
  setScreen(`
    <div class="title-wrap">
      <div class="logo" data-t="EPOCHENBRUCH">EPOCHENBRUCH</div>
      <div class="tagline">Ein Deck. Fünf Zeitalter. Kein Zurück.</div>
      <div class="epoch-strip">${EPOCHS.map(e => `<span style="--c:${e.color}">${e.name}</span>`).join('')}</div>
      <div class="title-btns">
        ${saveData ? `<button class="btn big" id="t-cont">Fortsetzen <small>Akt ${saveData.act || 1} · ${EP(saveData.ep || 'fantasy').name} · Etage ${saveData.floor}</small></button>` : ''}
        <button class="btn big ${saveData ? 'ghost' : ''}" id="t-new">Neuer Run</button>
      </div>
      <div class="ver">Stufe 5 · ◆ ${META.total} Splitter-Bilanz</div>
    </div>`, 'title');
  $('#t-new').onclick = () => {
    if (saveData) {
      modal('<h2>Neuer Run?</h2><p>Der gespeicherte Run geht verloren.</p>', [{ label: 'Abbrechen', value: false, cls: 'ghost' }, { label: 'Neu starten', value: true }]).then(ok => { if (ok) { clearSave(); showClassSelect(); } });
    } else showClassSelect();
  };
  if (saveData) $('#t-cont').onclick = () => { G.run = migrate(saveData); resumeRun(); };
}

/* ---------- Klassenwahl ---------- */
function showClassSelect() {
  B = null;
  G.run = null;
  renderTop();
  UI.battle.classList.add('hidden');
  UI.hand.innerHTML = '';
  FX.hooks.beforeEntities = null;
  FX.S.entities = [];
  FX.S.dimTarget = 0; FX.S.barsTarget = 0;
  FX.setScene('title');
  const html = Object.entries(CLASSES).map(([id, c]) => `
    <div class="cls ${c.playable ? '' : 'locked'}" data-id="${id}" style="--c:${c.color}">
      <div class="cls-sigil">${clsGlyph(id)}</div>
      <div class="cls-name">${c.name}</div>
      <div class="cls-role">${c.role}</div>
      <div class="cls-forms">${c.forms.map((f, i) => `<span style="--e:${EPOCHS[i].color}">${f}</span>`).join('<i>›</i>')}</div>
      ${c.playable ? '' : '<div class="cls-lock">kommt in Stufe 2</div>'}
    </div>`).join('');
  setScreen(`<h1 class="scr-h">Wähle deine Klasse</h1><p class="muted center">Die Klasse begleitet dich durch alle Epochen – in jeder mit eigenem Deck.</p><div class="cls-grid">${html}</div>`, 'classes');
  UI.screen.querySelectorAll('.cls').forEach(el => {
    el.onclick = () => {
      const c = CLASSES[el.dataset.id];
      if (!c.playable) { toast(`${c.name}: ${c.blurb} (Stufe 2)`, 2200); return; }
      modal(`<div class="cls-detail" style="--c:${c.color}"><div class="cls-sigil big">${clsGlyph(el.dataset.id)}</div><h2>${c.name} · ${c.forms[0]}</h2><p>${c.blurb}</p>
        <div class="kv"><span>Leben</span><b>${c.hp}</b></div>
        <div class="kv"><span>Spezial</span><b>${EPOCHS.map(e => formOf(el.dataset.id, e.id).special.name).join(' › ')}</b><small>${c.special.desc}</small></div>
        <div class="kv"><span>Finisher</span><b>${EPOCHS.map(e => formOf(el.dataset.id, e.id).finisher.name).join(' › ')}</b><small>${c.finisher.desc} – in jeder Epoche anders inszeniert</small></div></div>`,
        [{ label: 'Zurück', value: false, cls: 'ghost' }, { label: 'Aufbrechen', value: true }]).then(ok => { if (ok) newRun(el.dataset.id); });
    };
  });
}
function clsGlyph(id) {
  const g = {
    vorhut: '<path d="M24 4l16 6v12c0 11-7 18-16 22C15 40 8 33 8 22V10z"/><path d="M24 12v22M16 21h16"/>',
    schuetze: '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="6"/><path d="M24 2v10M24 36v10M2 24h10M36 24h10"/>',
    arkanist: '<path d="M24 4l6 14 14 6-14 6-6 14-6-14-14-6 14-6z"/>',
    schatten: '<path d="M10 40L38 8M30 8h8v8"/><path d="M14 30l4 4M10 26l12 12"/>',
  }[id];
  return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${g}</svg>`;
}

/* ---------- Run ---------- */
function newRun(cls) {
  const c = CLASSES[cls];
  G.run = {
    cls, hp: c.hp, maxHp: c.hp, gold: 99, act: 1, ep: 'fantasy', floor: 0,
    deck: STARTERS[cls].map(id => ({ id, up: false, uid: uid() })),
    relics: [], gear: { weapon: null, armor: null }, splinters: 0, totalSplinters: 0,
    map: genMap(), pos: null, path: [],
  };
  save();
  showMap(true);
}

/* Fortsetzen genau dort, wo die App geschlossen wurde */
function resumeRun() {
  const r = G.run, p = r.pending;
  if (!p) { showMap(); return; }
  if (p.type === 'eb') { showEpochenbruch(); return; }
  if (p.type === 'trade') { showTauschhaus(0, true); return; }
  if (p.type === 'reward') { showReward(p.kind); return; }
  if (p.type === 'fight') startBattle('normal');
  else if (p.type === 'elite' || p.type === 'boss' || p.type === 'mini') startBattle(p.type);
  else if (p.type === 'rest') showRest();
  else if (p.type === 'shop') showShop();
  else if (p.type === 'event') showEvent();
  else showMap();
}

function migrate(r) {
  r.ep = r.ep || 'fantasy';
  r.act = r.act || 1;
  r.gear = r.gear || { weapon: null, armor: null };
  r.splinters = r.splinters || 0;
  r.totalSplinters = r.totalSplinters || 0;
  return r;
}

/* Spielfigur als Vorschau (Ausrüstung sichtbar) */
function showHero(x, y, s = 1.2) {
  const f = curForm();
  const ent = { fig: f.fig, ep: curEp(), gearMechW: gearMech('weapon'), gearMechA: gearMech('armor'), x, y, s, face: 1, z: 3, sword: 0.35, ox: 0, oy: 0, gearW: gearVis('weapon'), gearA: gearVis('armor'), spot: true };
  FX.S.entities = [ent];
  return ent;
}
function heroFx(ent, col = '#ffd27a') {
  if (!ent) return;
  const u = FX.S.u;
  ent.gearW = gearVis('weapon'); ent.gearA = gearVis('armor'); ent.gearMechW = gearMech('weapon'); ent.gearMechA = gearMech('armor');
  ent.flash = 1;
  FX.ring(ent.x, ent.y - 50 * u * ent.s, { color: col, grow: 300, life: 0.5, lw: 4, r0: 20 });
  FX.converge(ent.x, ent.y - 50 * u * ent.s, { n: 30, color: col, radius: 1.2, home: 6 });
  FX.light(ent.x, ent.y - 50 * u * ent.s, { r: 180, color: col, life: 0.6 });
}

/* Gegenstand anbieten: Ausrüsten oder liegen lassen */
async function offerItem(id, opts = {}) {
  const r = G.run, it = ITEMS[id], I = itemInfo(id);
  const prev = FX.S.entities, prevScene = FX.S.scene;
  const hero = showHero(FX.S.W / 2, FX.S.H * 0.36, 1.35);
  const cur = r.gear[it.slot];
  UI.modal.classList.add('low');
  UI.screen.classList.add('veiled');
  const ok = await modal(`
    <div class="item-offer">
      <div class="io-icon">${I.icon}</div>
      <div class="io-slot">${I.slot}</div>
      <h2>${I.name}</h2>
      <p>${I.desc}</p>
      ${cur ? `<div class="io-cur">Ersetzt: ${itemInfo(cur).icon} ${itemInfo(cur).name} – ${GEAR_MECH[ITEMS[cur].mech]}</div>` : ''}
    </div>`, [{ label: opts.cancel || 'Liegen lassen', value: false, cls: 'ghost' }, { label: opts.ok || 'Ausrüsten', value: true }]);
  if (ok) {
    equip(id);
    heroFx(hero, '#ffd27a');
    FX.flash(0.25, '255,220,150');
    renderTop();
    save();
    await wait(1100);
  }
  UI.modal.classList.remove('low');
  UI.screen.classList.remove('veiled');
  FX.S.entities = prev;
  return ok;
}
function rollItem(slot) {
  const pool = Object.keys(ITEMS).filter(k => ITEMS[k].ep === curEp() && (!slot || ITEMS[k].slot === slot) && !Object.values(G.run.gear).includes(k));
  return pool.length ? pick(pool) : null;
}

/* ---------- Wegkarte ---------- */
const NODE = {
  fight: { icon: '⚔️', name: 'Kampf' },
  elite: { icon: '💀', name: 'Elite' },
  rest: { icon: '🔥', name: 'Rast' },
  shop: { icon: '🛒', name: 'Händler' },
  event: { icon: '❓', name: 'Ereignis' },
  mini: { icon: '⭐', name: 'Mini-Boss' },
  boss: { icon: '👑', name: 'Boss' },
};

function genMap() {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    const n = r === 0 ? 3 : randInt(2, 4);
    const row = [];
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n + (Math.random() - 0.5) * (0.5 / n);
      row.push({ r, i, x: Math.min(0.92, Math.max(0.08, x)), type: 'fight', next: [] });
    }
    rows.push(row);
  }
  rows.push([{ r: 8, i: 0, x: 0.5, type: 'boss', next: [] }]);
  // Verbindungen
  for (let r = 0; r < 8; r++) {
    const cur = rows[r], nxt = rows[r + 1];
    cur.forEach(nd => {
      const sorted = nxt.map((m, j) => ({ j, d: Math.abs(m.x - nd.x) })).sort((a, b) => a.d - b.d);
      nd.next.push(sorted[0].j);
      if (sorted[1] && Math.random() < 0.45 && sorted[1].d < 0.45) nd.next.push(sorted[1].j);
    });
    nxt.forEach((m, j) => {
      if (!cur.some(nd => nd.next.includes(j))) {
        const near = cur.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        near.next.push(j);
      }
    });
    cur.forEach(nd => { nd.next = [...new Set(nd.next)].sort((a, b) => a - b); });
  }
  // Typen
  for (let r = 1; r < 8; r++) {
    rows[r].forEach(nd => {
      if (r === 7) { nd.type = 'rest'; return; }
      const roll = Math.random();
      if (r >= 3 && roll < (anom('blutmond') ? 0.3 : 0.16)) nd.type = 'elite';
      else if (r >= 2 && roll < 0.3) nd.type = 'rest';
      else if (r >= 1 && roll < 0.48) nd.type = 'event';
      else if (r >= 2 && roll < 0.58) nd.type = 'shop';
      else nd.type = 'fight';
    });
  }
  // Garantien: ein Händler in Reihe 4, mind. eine Elite in Reihe 5/6
  pick(rows[4]).type = 'shop';
  if (![...rows[5], ...rows[6]].some(n => n.type === 'elite')) pick(rows[5]).type = 'elite';
  // Keine Rast direkt vor der Rast-Reihe 7 nötig: Reihe 6 Rast → Kampf
  rows[6].forEach(n => { if (n.type === 'rest') n.type = 'fight'; });
  // Mini-Boss: genau einer in den Reihen 4–6, nie auf dem garantierten Händler
  const band = [...rows[4], ...rows[5], ...rows[6]];
  const fights = band.filter(n => n.type === 'fight');
  const miniCand = fights.length ? fights : band.filter(n => n.type === 'event' || (n.type === 'elite' && band.filter(m => m.type === 'elite').length > 1));
  if (miniCand.length) pick(miniCand).type = 'mini';
  return rows;
}

function availableNodes() {
  const r = G.run;
  if (!r.pos) return r.map[0].map(n => n.i).map(i => [0, i]);
  const cur = r.map[r.pos.r][r.pos.i];
  return cur.next.map(i => [r.pos.r + 1, i]);
}

function showMap(fresh) {
  const r = G.run;
  B = null;
  UI.battle.classList.add('hidden');
  FX.hooks.beforeEntities = null;
  FX.S.entities = [];
  FX.S.dimTarget = 0; FX.S.barsTarget = 0;
  FX.setScene('map', EP(r.ep).scene);
  r.pending = null;
  save();
  renderTop();
  const avail = availableNodes();
  const isAvail = (rr, i) => avail.some(([a, b]) => a === rr && b === i);
  const visited = (rr, i) => r.path.some(([a, b]) => a === rr && b === i);
  const rows = r.map.length;
  const yOf = rr => 100 - ((rr + 0.5) / rows) * 100;
  let lines = '';
  r.map.forEach(row => row.forEach(nd => {
    nd.next.forEach(j => {
      const m = r.map[nd.r + 1][j];
      const on = visited(nd.r, nd.i) && (visited(m.r, m.i) || isAvail(m.r, m.i));
      lines += `<line x1="${nd.x * 100}" y1="${yOf(nd.r)}" x2="${m.x * 100}" y2="${yOf(m.r)}" class="${on ? 'on' : ''}"/>`;
    });
  }));
  let nodes = '';
  r.map.forEach(row => row.forEach(nd => {
    const cls = [nd.type, isAvail(nd.r, nd.i) ? 'avail' : '', visited(nd.r, nd.i) ? 'done' : '', (r.pos && r.pos.r === nd.r && r.pos.i === nd.i) ? 'here' : ''].join(' ');
    nodes += `<button class="node ${cls}" data-r="${nd.r}" data-i="${nd.i}" style="left:${nd.x * 100}%;top:${yOf(nd.r)}%"><span>${NODE[nd.type].icon}</span></button>`;
  }));
  setScreen(`
    <div class="map-head"><div class="map-act">Akt ${r.act} · <b style="color:${EP(r.ep).color}">${EP(r.ep).name}</b></div><div class="map-sub">${EP(r.ep).region}</div>${r.anomaly ? `<button class="map-anom" id="map-anom">${ANOMALIES[r.anomaly].icon} Anomalie: <b>${ANOMALIES[r.anomaly].name}</b></button>` : ''}</div>
    <div class="map-box"><svg class="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}</div>
    <div class="map-legend">${Object.values(NODE).map(n => `<span>${n.icon} ${n.name}</span>`).join('')}</div>`, 'map');
  UI.screen.querySelectorAll('.node.avail').forEach(el => {
    el.onclick = () => enterNode(+el.dataset.r, +el.dataset.i, el);
  });
  UI.screen.querySelectorAll('.node:not(.avail)').forEach(el => {
    el.onclick = () => { const nd = r.map[+el.dataset.r][+el.dataset.i]; toast(`${NODE[nd.type].icon} ${NODE[nd.type].name}${el.classList.contains('done') ? ' (besucht)' : ''}`); };
  });
  const an = $('#map-anom');
  if (an) an.onclick = () => toast(`${ANOMALIES[r.anomaly].icon} ${ANOMALIES[r.anomaly].name}: ${ANOMALIES[r.anomaly].desc}`, 3200);
  if (fresh) toast(r.anomaly && r.anomaly !== 'windstille' ? `${ANOMALIES[r.anomaly].icon} ${ANOMALIES[r.anomaly].name}: ${ANOMALIES[r.anomaly].desc}` : 'Wähle deinen Weg – unten beginnt der Akt', 3200);
}

async function enterNode(rr, i, el) {
  const r = G.run;
  const nd = r.map[rr][i];
  r.pos = { r: rr, i };
  r.path.push([rr, i]);
  r.floor = rr + 1;
  r.pending = { type: nd.type };
  save();
  if (el) {
    el.classList.add('pick');
    const b = el.getBoundingClientRect();
    FX.burst(b.left + b.width / 2, b.top + b.height / 2, { n: 24, speed: 200, color: '#ffd27a', type: 'glow', grav: 0 });
    await wait(380);
  }
  if (nd.type === 'fight') startBattle('normal');
  else if (nd.type === 'elite') startBattle('elite');
  else if (nd.type === 'boss') startBattle('boss');
  else if (nd.type === 'mini') startBattle('mini');
  else if (nd.type === 'rest') showRest();
  else if (nd.type === 'shop') showShop();
  else showEvent();
}

/* ---------- Belohnung ---------- */
function rollCards(n, eliteBonus = false) {
  const pool = r => Object.keys(CARDS).filter(id => CARDS[id].rar === r && (r === 'legend' || (CARDS[id].cls === curCls() && (!CARDS[id].eps || CARDS[id].eps.includes(curEp())))));
  const out = [];
  let guard = 0;
  let legendDone = false;
  while (out.length < n && guard++ < 50) {
    const x = Math.random();
    let rar = x < (eliteBonus ? 0.18 : 0.07) ? 'rare' : x < (eliteBonus ? 0.55 : 0.4) ? 'uncommon' : 'common';
    if (!legendDone && Math.random() < (eliteBonus ? 0.1 : 0.03) * (unlocked('legendplus') ? 2 : 1) * (anom('riss') ? 3 : 1)) { rar = 'legend'; legendDone = true; }
    const id = pick(pool(rar));
    if (!out.includes(id)) out.push(id);
  }
  return out;
}
function rollRelic() {
  const owned = G.run.relics;
  const free = Object.keys(RELICS).filter(id => !owned.includes(id));
  return free.length ? pick(free) : null;
}
function gainRelic(id) {
  if (!id) return;
  G.run.relics.push(id);
  const R = RELICS[id];
  if (R.onGain) R.onGain(G.run);
  renderTop();
}

function showReward(kind) {
  const r = G.run;
  FX.S.entities = [];
  FX.setScene('map', EP(r.ep).scene);
  const big = kind === 'elite' || kind === 'mini';
  let gold = kind === 'mini' ? randInt(40, 52) : big ? randInt(28, 38) : randInt(12, 20);
  if (hasRelic('goldzahn')) gold = Math.round(gold * 1.5);
  if (anom('goldrausch')) gold *= 2;
  if (asc(6)) gold = Math.round(gold * 0.75);
  const first = !(r.pending && r.pending.type === 'reward' && r.pending.done);
  let relic = null;
  if (first) {
    r.gold += gold;
    relic = big ? rollRelic() : null;
    if (relic) gainRelic(relic);
  } else gold = 0;
  r.pending = { type: 'reward', kind, done: true };
  const choices = rollCards(anom('blutmond') ? 4 : 3, big);
  const sureItem = kind === 'mini' || r.duel;
  r.duel = false;
  const dropItem = sureItem || (kind === 'elite' && Math.random() < 0.75) || (!big && Math.random() < 0.15) ? rollItem() : null;
  save();
  renderTop();
  setScreen(`
    <div class="reward">
      <h1 class="scr-h glow">Sieg!</h1>
      <div class="loot">
        <div class="loot-row">🪙 <b>+${gold}</b> ${EP(r.ep).currency}</div>
        ${hasRelic('morgentau') ? `<div class="loot-row">${relicInfo('morgentau').icon} ${relicInfo('morgentau').name}: <b>+6 LP</b></div>` : ''}
        ${relic ? `<div class="loot-row relic-get">${relicInfo(relic).icon} <b>${relicInfo(relic).name}</b><small>${RELICS[relic].desc}</small></div>` : ''}
        ${dropItem ? `<button class="loot-row item-get" id="loot-item">${itemInfo(dropItem).icon} <b>${itemInfo(dropItem).name}</b><small>${GEAR_MECH[ITEMS[dropItem].mech]} · antippen zum Ansehen</small></button>` : ''}
      </div>
      <h3>Wähle eine Karte</h3>
      <div class="choice-row" id="choices"></div>
      <button class="btn ghost" id="skip">Überspringen</button>
    </div>`, 'reward-scr');
  const row = $('#choices');
  choices.forEach((id, k) => {
    const ci = { id, up: false };
    const el = cardEl(ci);
    el.classList.add('reward-card');
    el.style.animationDelay = (k * 0.1) + 's';
    el.onclick = () => {
      r.deck.push({ id, up: false, uid: uid() });
      const b = el.getBoundingClientRect();
      FX.burst(b.left + b.width / 2, b.top + b.height / 2, { n: 30, speed: 260, color: '#ffd27a', type: 'glow', grav: 0 });
      el.classList.add('taken');
      save();
      setTimeout(showMap, 450);
    };
    row.appendChild(el);
  });
  $('#skip').onclick = () => showMap();
  if (dropItem) $('#loot-item').onclick = async () => {
    const ok = await offerItem(dropItem);
    if (ok) { const b = $('#loot-item'); if (b) { b.classList.add('taken-item'); b.disabled = true; b.querySelector('small').textContent = 'ausgerüstet'; } }
  };
}

/* ---------- Rast ---------- */
function showRest() {
  const r = G.run;
  FX.setScene(EP(r.ep).scene);
  showHero(FX.S.W * 0.5, FX.S.groundY, 1.1).spot = false;
  const heal = Math.round(r.maxHp * (asc(3) ? 0.2 : 0.3)) + (hasRelic('pilgerstab') ? 10 : 0);
  // Lagerfeuer
  FX.hooks.beforeEntities = (c, S) => {
    const x = S.W * 0.5 + 60 * S.u, y = S.groundY;
    if (Math.random() < 0.9) FX.spawn({ x: x + FX.rnd(-8, 8) * S.u, y: y - 4 * S.u, vx: FX.rnd(-14, 14) * S.u, vy: FX.rnd(-120, -60) * S.u, life: FX.rnd(0.4, 0.8), size: FX.rnd(3, 7) * S.u, color: Math.random() < 0.5 ? '#ff9a3c' : '#ffd27a', type: 'glow', drag: 1, grow: -6 * S.u });
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.35 + Math.sin(S.t * 11) * 0.05;
    const R = 160 * S.u;
    c.drawImage(FX.glow('#ff8a30'), x - R, y - R, R * 2, R * 2);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = '#3a2618'; c.lineWidth = 4 * S.u;
    c.beginPath(); c.moveTo(x - 14 * S.u, y); c.lineTo(x + 12 * S.u, y - 6 * S.u); c.moveTo(x + 14 * S.u, y); c.lineTo(x - 12 * S.u, y - 6 * S.u); c.stroke();
  };
  setScreen(`
    <div class="panel bottom">
      <h1 class="scr-h">${{ fantasy: 'Rast am Feuer', steampunk: 'Druckausgleichskammer', modern: 'Feldlager', cyberpunk: 'Ripperdoc-Hinterzimmer', scifi: 'Med-Bucht', wasteland: 'Lagerfeuer im Wrack' }[r.ep]}</h1>
      <p class="muted center">${{ fantasy: 'Die Glut knistert. Wofür nutzt du die Nacht?', steampunk: 'Ventile zischen, das Bullauge beschlägt.', modern: 'Funkstille. Zeit zum Durchatmen oder zum Schrauben.', cyberpunk: 'Neonlicht flackert über den OP-Stuhl.', scifi: 'Die Nanobots warten auf Befehle.', wasteland: 'Der Geigerzähler tickt leise. Eine Dose Bohnen köchelt über dem Feuer.' }[r.ep]}</p>
      <div class="opt-row">
        <button class="opt" id="rest-heal"><span class="o-ic">❤</span><b>Rasten</b><small>Heile ${heal} LP</small></button>
        <button class="opt" id="rest-smith"><span class="o-ic">⚒</span><b>${{ fantasy: 'Schmieden', steampunk: 'Nachrüsten', modern: 'Modifizieren', cyberpunk: 'Upgraden', scifi: 'Rekalibrieren', wasteland: 'Zusammenschweißen' }[r.ep]}</b><small>Verbessere eine Karte</small></button>
      </div>
    </div>`, 'rest');
  const leave = () => { FX.hooks.beforeEntities = null; showMap(); };
  $('#rest-heal').onclick = () => {
    r.hp = Math.min(r.maxHp, r.hp + heal);
    const k = FX.S.entities[0];
    FX.converge(k.x, k.y - 50 * FX.S.u, { n: 40, color: '#6aff9a', radius: 1.2, home: 5 });
    FX.text(k.x, k.y - 120 * FX.S.u, `+${heal}`, { color: '#6aff9a', size: 30 });
    save(); renderTop();
    setTimeout(leave, 900);
  };
  $('#rest-smith').onclick = async () => {
    const list = r.deck.filter(c => !c.up);
    const ci = await pickCardModal('Karte verbessern', list, { preview: true, sub: 'Danach wählst du die Art der Verbesserung.' });
    if (!ci) return;
    if (!(await chooseUpgrade(ci))) return;
    save();
    toast(`${cardName(ci)}+ verbessert`);
    FX.flash(0.25, '255,210,140');
    FX.burst(FX.S.W / 2, FX.S.H * 0.4, { n: 50, speed: 340, color: '#ffb060' });
    setTimeout(leave, 700);
  };
}

/* ---------- Händler ---------- */
function showShop() {
  const r = G.run;
  FX.setScene('map', EP(r.ep).scene);
  const price = rar => ({ common: randInt(45, 55), uncommon: randInt(70, 85), rare: randInt(130, 150) }[rar]);
  const gearStock = [rollItem('weapon'), rollItem('armor')].filter(Boolean).map(id => ({ id, price: randInt(110, 135), sold: false }));
  const stock = [...rollCards(3), ...rollCards(1, true)];
  if (Math.random() < 0.35) stock.push(pick(Object.keys(CARDS).filter(k => CARDS[k].rar === 'legend')));
  const items = [...new Set(stock)].map(id => ({ id, price: CARDS[id].rar === 'legend' ? randInt(170, 200) : price(CARDS[id].rar), sold: false }));
  const relicIds = [rollRelic(), rollRelic()].filter((v, i, a) => v && a.indexOf(v) === i);
  const relics = relicIds.map(id => ({ id, price: randInt(140, 165), sold: false }));
  let removeUsed = false;
  const removePrice = 75;
  const render = () => {
    setScreen(`
      <h1 class="scr-h">${{ fantasy: 'Wandernder Händler', steampunk: 'Automatenladen', modern: 'Schwarzmarkt', cyberpunk: 'Hehler im Hinterhof', scifi: 'Quartiermeister', wasteland: 'Karawane' }[r.ep]}</h1>
      <p class="muted center">„Alles hat seinen Preis – auch die Zeit.“</p>
      <div class="shop-gear">${gearStock.map((x, k) => `<button class="shop-relic gearbuy ${x.sold ? 'sold' : ''}" data-gk="${k}"><span class="ri">${itemInfo(x.id).icon}</span><b>${itemInfo(x.id).name}</b><small>${ITEMS[x.id].slot === 'weapon' ? 'Waffe' : 'Rüstung'} · ${GEAR_MECH[ITEMS[x.id].mech]}</small><i class="price ${r.gold < x.price ? 'no' : ''}">🪙 ${x.price}</i></button>`).join('')}</div>
      <div class="shop-cards" id="shop-cards"></div>
      <div class="shop-relics">${relics.map((x, k) => `<button class="shop-relic ${x.sold ? 'sold' : ''}" data-k="${k}"><span class="ri">${relicInfo(x.id).icon}</span><b>${relicInfo(x.id).name}</b><small>${RELICS[x.id].desc}</small><i class="price ${r.gold < x.price ? 'no' : ''}">🪙 ${x.price}</i></button>`).join('')}
        <button class="shop-relic remove ${removeUsed ? 'sold' : ''}" id="shop-rm"><span class="ri">✂️</span><b>Karte entfernen</b><small>Entferne eine Karte aus deinem Deck.</small><i class="price ${r.gold < removePrice ? 'no' : ''}">🪙 ${removePrice}</i></button>
      </div>
      <button class="btn" id="shop-leave">Weiterziehen</button>`, 'shop');
    const wrap = $('#shop-cards');
    items.forEach(it => {
      const box = document.createElement('div');
      box.className = 'shop-item' + (it.sold ? ' sold' : '');
      const el = cardEl({ id: it.id, up: false });
      el.classList.add('mini');
      box.appendChild(el);
      const pr = document.createElement('div');
      pr.className = 'price' + (r.gold < it.price ? ' no' : '');
      pr.textContent = '🪙 ' + it.price;
      box.appendChild(pr);
      box.onclick = () => {
        if (it.sold) return;
        if (r.gold < it.price) { toast('Zu wenig Gold'); return; }
        r.gold -= it.price; it.sold = true;
        r.deck.push({ id: it.id, up: false, uid: uid() });
        save(); renderTop(); render();
        toast(`${cardName(it)} gekauft`);
      };
      wrap.appendChild(box);
    });
    UI.screen.querySelectorAll('.shop-relic[data-k]').forEach(b => {
      b.onclick = () => {
        const x = relics[+b.dataset.k];
        if (x.sold) return;
        if (r.gold < x.price) { toast('Zu wenig Gold'); return; }
        r.gold -= x.price; x.sold = true;
        gainRelic(x.id);
        save(); render();
        toast(`${relicInfo(x.id).name} erworben`);
      };
    });
    UI.screen.querySelectorAll('.gearbuy').forEach(b => {
      b.onclick = async () => {
        const x = gearStock[+b.dataset.gk];
        if (x.sold) return;
        if (r.gold < x.price) { toast('Zu wenig ' + EP(r.ep).currency); return; }
        const ok = await offerItem(x.id, { ok: `Kaufen (${x.price})`, cancel: 'Zurück' });
        if (ok) { r.gold -= x.price; x.sold = true; save(); renderTop(); render(); }
      };
    });
    $('#shop-rm').onclick = async () => {
      if (removeUsed) return;
      if (r.gold < removePrice) { toast('Zu wenig Gold'); return; }
      const ci = await pickCardModal('Karte entfernen', r.deck, { sub: 'Diese Karte verschwindet dauerhaft.' });
      if (!ci) return;
      r.deck = r.deck.filter(c => c !== ci);
      r.gold -= removePrice; removeUsed = true;
      save(); renderTop(); render();
      toast(`${cardName(ci)} entfernt`);
    };
    $('#shop-leave').onclick = () => showMap();
  };
  render();
}

/* ---------- Ereignisse ---------- */
/* Ereignisse: gleiche Mechanik, Text je Epoche */
const EVENT_TEXT = {
  shrine: {
    fantasy: ['Schrein des Morgens', '⛩', 'Zwischen moosigen Steinen glimmt ein uralter Schrein. Eine Stimme verlangt ein Opfer.'],
    steampunk: ['Die Tiefseekapelle', '⛪', 'Hinter beschlagenem Glas flackert eine Votivkerze. Auf dem Altar ein Opferstock mit Spritzenablage.'],
    modern: ['Verlassenes Lazarett', '⛺', 'Ein Zelt mit rotem Kreuz. Medikamente, Blutkonserven – und ein Feldkoffer mit Schloss.'],
    cyberpunk: ['Schwarzklinik', '🏥', 'Ein Chipdoc bietet ein Implantat an. Bezahlt wird in Blut, nicht in Eddies.'],
    scifi: ['Xeno-Artefakt', '🗿', 'Ein schwebender Monolith summt. Er scheint Lebensenergie gegen Technologie zu tauschen.'],
  },
  smith: {
    fantasy: ['Wandernder Schmied', '⚒', 'Ein Zwerg mit rußigem Bart bietet seine Dienste an. „Zwei Klingen schärfe ich dir – für ehrliches Gold.“'],
    steampunk: ['Mechaniker im Schott', '🔧', 'Ein Mann mit Lupenbrille und Ölkanne grinst. „Zwei Teile tune ich dir. Gegen Bares.“'],
    modern: ['Waffenmeister', '🔫', '„Gib mir zwei deiner Spielzeuge und eine Stunde. Kostet natürlich.“'],
    cyberpunk: ['Techie-Werkstatt', '💻', 'Eine Techie mit Neuroport lädt gegen Gebühr Firmware-Upgrades auf zwei deiner Module.'],
    scifi: ['Fabrikator-Einheit', '🏭', 'Ein Fabrikator bietet Rekalibrierung an. Energiekosten: erheblich.'],
  },
  well: {
    fantasy: ['Verfluchter Brunnen', '🕳', 'Aus einem schwarzen Brunnen steigt ein Flüstern. Das Wasser schimmert silbern.'],
    steampunk: ['Leckende Leitung', '💧', 'Aus einer geborstenen Leitung sprudelt leuchtende Flüssigkeit. Man sagt, sie stärkt den Körper.'],
    modern: ['Verdächtiger Container', '📦', 'Ein Frachtcontainer mit Gefahrenhinweis. Drinnen: Stimulanzien und ein Münzautomat.'],
    cyberpunk: ['Datenbrunnen', '📡', 'Ein offener Datenknoten. Wer sich einklinkt, wird stärker – oder verliert ein paar Neuronen.'],
    scifi: ['Bio-Tank', '🧪', 'Ein Regenerationstank mit fremdartiger Nährlösung. Das Display zeigt nur Warnsymbole.'],
  },
  armory: {
    fantasy: ['Gefallener Ritter', '🗡', 'Am Wegrand liegt ein Ritter in zerbrochener Rüstung. Seine Ausrüstung liegt noch neben ihm.'],
    steampunk: ['Versunkenes Depot', '⚓', 'Ein geflutetes Lager. Zwischen Tang und Rost glänzt brauchbare Ausrüstung.'],
    modern: ['Abgeschossener Konvoi', '🚚', 'Ein ausgebrannter Truppentransporter. Die Waffenkiste hinten ist noch verschlossen.'],
    cyberpunk: ['Gecrashter Lieferdrohnenkorb', '🛸', 'Eine Konzern-Lieferung liegt auf dem Asphalt. Gehört jetzt dem, der sie findet.'],
    scifi: ['Notfallspind', '🚨', 'Ein Spind mit Notentriegelung. Das Schloss blinkt rot.'],
  },
};
const EVENTS = [
  { key: 'shrine', opts: r => [
    { label: 'Opfer bringen', sub: '−8 LP · zufälliges Relikt', ok: r.hp > 8, run() { r.hp -= 8; const id = rollRelic(); gainRelic(id); return id ? `Du erhältst ${relicInfo(id).icon} ${relicInfo(id).name}.` : 'Nichts geschieht.'; } },
    { label: 'Erholen', sub: 'Heile 14 LP', run() { r.hp = Math.min(r.maxHp, r.hp + 14); return 'Du kommst wieder zu Kräften.'; } },
    { label: 'Weitergehen', sub: '', run() { return 'Du lässt es hinter dir.'; } },
  ] },
  { key: 'smith', opts: r => [
    { label: 'Bezahlen', sub: '−35 · verbessere 2 zufällige Karten', ok: r.gold >= 35, run() {
      r.gold -= 35;
      const list = shuffle(r.deck.filter(c => !c.up)).slice(0, 2);
      list.forEach(c => { c.up = true; });
      return list.length ? `Verbessert: ${list.map(c => cardName(c) + '+').join(', ')}.` : 'Es gab nichts mehr zu verbessern.';
    } },
    { label: 'Ablehnen', sub: '', run() { return 'Kein Geschäft heute.'; } },
  ] },
  { key: 'well', opts: r => [
    { label: 'Riskieren', sub: '+6 Max-LP · −10 LP', ok: r.hp > 10, run() { r.maxHp += 6; r.hp = Math.max(1, r.hp - 10); return 'Es brennt, dann wirst du zäher.'; } },
    { label: 'Münze einwerfen', sub: '−15 · zufällige ungewöhnliche Karte', ok: r.gold >= 15, run() {
      r.gold -= 15;
      const id = pick(Object.keys(CARDS).filter(k => CARDS[k].rar === 'uncommon' && CARDS[k].cls === curCls() && (!CARDS[k].eps || CARDS[k].eps.includes(curEp()))));
      r.deck.push({ id, up: false, uid: uid() });
      return `Du erhältst: ${cardName({ id })}.`;
    } },
    { label: 'Weitergehen', sub: '', run() { return 'Besser nicht.'; } },
  ] },
  { key: 'armory', opts: r => [
    { label: 'Durchsuchen', sub: '−5 LP · zufälliger Gegenstand', ok: r.hp > 5, item: true, run() { r.hp -= 5; return null; } },
    { label: 'Heilmittel nehmen', sub: 'Heile 8 LP · +20', run() { r.hp = Math.min(r.maxHp, r.hp + 8); r.gold += 20; return 'Du nimmst, was du brauchst.'; } },
  ] },
];

function showEvent() {
  const r = G.run;
  FX.setScene('map', EP(r.ep).scene);
  const evd = pickEvent();
  const [title, icon, text] = EVENT_TEXT[evd.key][r.ep];
  const ev = { title, icon, text };
  const opts = evd.opts(r);
  setScreen(`
    <div class="panel ev-panel">
      <div class="ev-icon">${ev.icon}</div>
      <h1 class="scr-h">${ev.title}</h1>
      <p class="ev-text">${ev.text}</p>
      <div class="ev-opts">${opts.map((o, k) => `<button class="opt wide ${o.ok === false ? 'off' : ''}" data-k="${k}"><b>${o.label}</b>${o.sub ? `<small>${o.sub}</small>` : ''}</button>`).join('')}</div>
    </div>`, 'event-scr');
  UI.screen.querySelectorAll('.ev-opts .opt').forEach(b => {
    b.onclick = async () => {
      const o = opts[+b.dataset.k];
      if (o.ok === false) { toast('Nicht möglich'); return; }
      let res = await o.run();
      if (res && res.battle) return;
      if (o.item) {
        const id = rollItem();
        if (id) { const ok = await offerItem(id); res = ok ? `Du rüstest ${itemInfo(id).icon} ${itemInfo(id).name} aus.` : `Du lässt ${itemInfo(id).name} liegen.`; }
        else res = 'Nichts Brauchbares mehr da.';
      }
      save(); renderTop();
      FX.burst(FX.S.W / 2, FX.S.H * 0.45, { n: 30, speed: 220, color: '#ffd27a', type: 'glow', grav: 0 });
      setScreen(`<div class="panel ev-panel"><div class="ev-icon">${ev.icon}</div><h1 class="scr-h">${ev.title}</h1><p class="ev-text">${res}</p><button class="btn" id="ev-go">Weiter</button></div>`, 'event-scr');
      $('#ev-go').onclick = () => showMap();
    };
  });
}

/* ---------- Niederlage ---------- */
function showDefeat(floor, ep = 'fantasy') {
  FX.S.entities = [];
  FX.setScene('title');
  G.run = null;
  renderTop();
  setScreen(`
    <div class="panel center-panel">
      <h1 class="scr-h red">Gefallen</h1>
      <p class="muted center">Akt ${EP_INDEX(ep) + 1} · ${EP(ep).name} · Etage ${floor}<br>Die Epoche hat dich verschlungen – diesmal.</p>
      <button class="btn big" id="d-new">Neuer Run</button>
      <button class="btn ghost" id="d-title">Zum Titel</button>
    </div>`, 'defeat');
  $('#d-new').onclick = () => showClassSelect();
  $('#d-title').onclick = () => showTitle();
}

/* ---------- Epochenbruch ---------- */
function splinterValue(ci) {
  const rar = CARDS[ci.id].rar;
  return SPLINTER[rar] + (ci.up ? SPLINTER.upgraded : 0);
}

async function showEpochenbruch() {
  const r = G.run;
  FX.S.entities = [];
  FX.setScene('rift');
  FX.flash(1, '255,255,255');
  FX.shake(0.8);
  // Riss-Effekt
  const S = FX.S, u = S.u;
  FX.beam(S.W / 2, { y0: 0, y1: S.H, w: 60, life: 2.2, grow: 1.4, color: '#ffffff' });
  for (let i = 0; i < 160; i++) {
    const cols = ['#d9a441', '#ff7a3c', '#a6c46a', '#ff3fb4', '#46b8ff'];
    FX.spawn({ x: S.W / 2, y: FX.rnd(0, S.H), vx: FX.rnd(-600, 600) * u, vy: FX.rnd(-80, 80) * u, life: FX.rnd(0.8, 2), size: FX.rnd(2, 4) * u, color: cols[i % 5], type: i % 2 ? 'spark' : 'glow', drag: 1.5 });
  }
  setScreen(`<div class="rift-intro"><div class="ri-small">Akt ${r.act} · ${EP(r.ep).name} abgeschlossen</div><div class="logo small" data-t="EPOCHENBRUCH">EPOCHENBRUCH</div><div class="ri-small">Die Zeit zerreißt. Karten, Ausrüstung und Gold zerfallen zu Splittern – deine Dauerboni bleiben.</div></div>`, 'rift');
  await wait(2600);

  // Phase 1: Erbstück wählen
  const deck = r.deck.slice();
  let chosen = null;
  setScreen(`
    <div class="eb">
      <h1 class="scr-h glow">Wähle dein Erbstück</h1>
      <p class="muted center">Eine Karte überdauert den Bruch und passt sich der neuen Epoche an. Alles andere wird eingeschmolzen.</p>
      <div class="card-grid eb-grid" id="eb-grid"></div>
      <button class="btn big" id="eb-ok" disabled>Erbstück bewahren</button>
    </div>`, 'eb-scr');
  const grid = $('#eb-grid');
  deck.forEach(ci => {
    const el = cardEl(ci);
    el.classList.add('mini');
    el.dataset.uid = ci.uid;
    el.onclick = () => {
      grid.querySelectorAll('.card').forEach(c => c.classList.remove('chosen'));
      el.classList.add('chosen');
      chosen = ci;
      $('#eb-ok').disabled = false;
    };
    grid.appendChild(el);
  });
  await new Promise(res => { $('#eb-ok').onclick = res; });

  // Phase 2: Einschmelzen
  $('#eb-ok').remove();
  UI.screen.querySelector('.eb h1').textContent = 'Einschmelzen';
  UI.screen.querySelector('.eb p').innerHTML = `Erbstück: <b>${cardName(chosen)}${chosen.up ? '+' : ''}</b>`;
  const counter = document.createElement('div');
  counter.className = 'splinter-counter';
  counter.innerHTML = '<span class="sc-ic">◆</span> <b id="sc-val">0</b> <small>Zeitsplitter</small>';
  UI.screen.querySelector('.eb').insertBefore(counter, grid);
  let total = 0;
  const target = () => { const b = counter.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };
  const bump = v => {
    total += v;
    $('#sc-val').textContent = total;
    counter.classList.remove('bump'); void counter.offsetWidth; counter.classList.add('bump');
  };
  const melt = (el, value, color) => new Promise(res => {
    const b = el.getBoundingClientRect();
    const t = target();
    el.classList.add('melting');
    const n = 18;
    let arrived = 0;
    for (let i = 0; i < n; i++) {
      FX.spawn({
        x: b.left + Math.random() * b.width, y: b.top + Math.random() * b.height,
        tx: t.x, ty: t.y, home: FX.rnd(3, 5), life: 2.2, size: FX.rnd(2, 3.5) * u, color, type: 'glow', delay: FX.rnd(0, 0.25),
        onArrive: () => { arrived++; if (arrived === n) res(); },
      });
    }
    setTimeout(res, 1400);
  });
  const cards = [...grid.querySelectorAll('.card')];
  for (const el of cards) {
    const ci = deck.find(c => c.uid === el.dataset.uid);
    if (ci === chosen) continue;
    const val = splinterValue(ci);
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const col = { start: '#c8c0b0', common: '#9fd0ff', uncommon: '#7aff9a', rare: '#ffd27a', legend: '#ff9af0' }[CARDS[ci.id].rar] || '#ffffff';
    melt(el, val, col).then(() => bump(val));
    await wait(160);
  }
  await wait(1200);
  // Dauerboni bleiben erhalten – sie leuchten kurz auf und reisen mit
  if (r.relics.length) {
    const box = document.createElement('div');
    box.className = 'relic-keep';
    box.innerHTML = `<div>${r.relics.map(id => `<span>${relicInfo(id).icon}</span>`).join('')}</div><small>Dauerboni bleiben erhalten</small>`;
    UI.screen.querySelector('.eb').appendChild(box);
    const b = box.getBoundingClientRect();
    FX.burst(b.left + b.width / 2, b.top + b.height / 2, { n: 40, speed: 220, color: '#ff9af0', type: 'glow', grav: 0 });
    await wait(1500);
    box.remove();
  }
  for (const sl of ['weapon', 'armor']) {
    const id = r.gear[sl];
    if (!id) continue;
    const fake = document.createElement('div');
    fake.className = 'relic-melt';
    fake.textContent = itemInfo(id).icon;
    UI.screen.querySelector('.eb').appendChild(fake);
    await melt(fake, SPLINTER.item, '#ffcf6a');
    bump(SPLINTER.item);
    fake.remove();
  }
  const goldVal = Math.floor(r.gold / SPLINTER.goldPer);
  if (goldVal > 0) { toast(`${r.gold} ${EP(r.ep).currency} → ${goldVal} Zeitsplitter`); bump(goldVal); }
  await wait(900);
  r.splinters += total;
  r.totalSplinters += total;
  r.heirloom = { id: chosen.id, up: chosen.up, upv: chosen.upv };
  if (r.act < 5) { await showTauschhaus(total); return; }
  showFinale();
  return;

}

/* ---------- Tauschhaus: Splitter gegen die neue Epoche ---------- */
async function showTauschhaus(gained, resume) {
  const r = G.run;
  if (resume) { await tradeShop(0); return; }
  const oldEp = r.ep;
  const next = EPOCHS[EP_INDEX(r.ep) + 1];
  const c = CLASSES[r.cls];
  // Verwandlung
  r.pending = { type: 'trade' };
  r.act += 1;
  r.ep = next.id;
  r.floor = 0; r.pos = null; r.path = [];
  r.anomaly = rollAnomaly();
  r.map = genMap();
  r.gear = { weapon: null, armor: null };
  r.gold = unlocked('startgold') ? 150 : 99;
  r.maxHp = c.hp + 10 * (r.act - 1);
  for (const id of r.relics) if (id === 'eisenring') r.maxHp += 8; // Dauerboni wirken weiter
  r.hp = r.maxHp;
  r.deck = STARTERS[r.cls].map(id => ({ id, up: false, uid: uid() }));
  if (r.heirloom) {
    if (unlocked('heirplus') && !r.heirloom.up) r.heirloom.up = true;
    r.deck.push({ id: r.heirloom.id, up: r.heirloom.up, upv: r.heirloom.upv, uid: uid(), heir: true });
  }
  if (asc(7)) r.deck.push({ id: 'zeitnarbe', up: false, uid: uid() });
  save();
  FX.setScene(next.scene);
  const S = FX.S, u = S.u;
  const oldF = formOf(r.cls, oldEp), newF = formOf(r.cls, next.id);
  const hero = { fig: oldF.fig, ep: oldEp, x: S.W / 2, y: S.groundY - 10 * u, s: 1.3, face: 1, z: 3, sword: 0.35, ox: 0, oy: 0, spot: true };
  FX.S.entities = [hero];
  setScreen(`<div class="rift-intro"><div class="ri-small">Akt ${r.act}</div><div class="logo small" data-t="${next.name.toUpperCase()}" style="color:${next.color}">${next.name.toUpperCase()}</div><div class="ri-small">${next.region}</div></div>`, 'rift');
  await wait(900);
  // Verwandlungs-Effekt
  FX.S.dimTarget = 0.5;
  FX.converge(hero.x, hero.y - 60 * u, { n: 60, color: next.color, radius: 2, home: 4, life: 1 });
  FX.halo({ x: hero.x, y: hero.y - 60 * u, r: 200, n: 16, color: next.color, life: 1.8, spin: 1.2 });
  await wait(900);
  FX.flash(1, '255,255,255');
  FX.shake(0.6);
  hero.fig = newF.fig; hero.ep = next.id;
  FX.ring(hero.x, hero.y - 60 * u, { color: next.color, grow: 800, life: 0.7, lw: 8 });
  FX.burst(hero.x, hero.y - 60 * u, { n: 60, speed: 400, color: next.color, type: 'glow', grav: 0 });
  FX.S.dimTarget = 0;
  toast(`${oldF.form} → ${newF.form}`, 2000);
  await wait(1400);
  renderTop();
  await tradeShop(gained);
}

async function tradeShop(gained) {
  const r = G.run;
  const next = EP(r.ep);
  const newF = formOf(r.cls, r.ep);
  FX.setScene(next.scene);
  renderTop();
  // Angebot
  const pool = (rar) => Object.keys(CARDS).filter(id => CARDS[id].rar === rar && CARDS[id].cls === r.cls && (!CARDS[id].eps || CARDS[id].eps.includes(next.id)));
  const uniq = Object.keys(CARDS).filter(id => CARDS[id].eps && CARDS[id].eps.includes(next.id) && CARDS[id].cls === r.cls);
  const pickN = (arr, n) => shuffle(arr).slice(0, n);
  const offers = [
    ...pickN(pool('common'), 3).map(id => ({ id, up: false })),
    ...pickN(pool('uncommon'), 2).map(id => ({ id, up: Math.random() < 0.3 })),
    ...pickN(pool('rare'), 1).map(id => ({ id, up: false })),
    ...pickN(uniq.filter(id => CARDS[id].rar !== 'rare'), 1).map(id => ({ id, up: true })),
    ...pickN(Object.keys(CARDS).filter(id => CARDS[id].rar === 'legend'), 1).map(id => ({ id, up: false })),
  ].filter((o, i, a) => a.findIndex(x => x.id === o.id) === i).map(o => ({ ...o, price: ascP(TRADE[CARDS[o.id].rar] + (o.up ? TRADE.upgraded : 0)), sold: false }));
  const relicOffers = shuffle(Object.keys(RELICS).filter(id => !r.relics.includes(id))).slice(0, 3).map(id => ({ id, price: ascP(TRADE.relic), sold: false }));
  const gearOffers = [rollItem('weapon'), rollItem('armor')].filter(Boolean).map(id => ({ id, price: ascP(TRADE.item), sold: false }));
  const render = () => {
    setScreen(`
      <div class="trade">
        <h1 class="scr-h glow">Tauschhaus</h1>
        <p class="muted center">Akt ${r.act} · ${next.name} – du bist jetzt <b style="color:${next.color}">${newF.form}</b>. Tausche Zeitsplitter gegen Karten, Dauerboni und Ausrüstung.</p>
        <div class="splinter-counter big">◆ <b>${r.splinters}</b> <small>Zeitsplitter${gained ? ` (+${gained})` : ''}</small></div>
        <div class="trade-deck"><span>Startdeck ${next.name}</span> ${r.deck.length} Karten${r.heirloom ? ` · Erbstück: <b>${cardName(r.heirloom)}${r.heirloom.up ? '+' : ''}</b>` : ''} <button class="mini-btn" id="tr-deck">ansehen</button></div>
        <h3>Karten</h3>
        <div class="shop-cards" id="tr-cards"></div>
        <h3>Ausrüstung</h3>
        <div class="shop-relics">${gearOffers.map((x, k) => `<button class="shop-relic ${x.sold ? 'sold' : ''}" data-g="${k}"><span class="ri">${itemInfo(x.id).icon}</span><b>${itemInfo(x.id).name}</b><small>${ITEMS[x.id].slot === 'weapon' ? 'Waffe' : 'Rüstung'} · ${GEAR_MECH[ITEMS[x.id].mech]}</small><i class="price ${r.splinters < x.price ? 'no' : ''}">◆ ${x.price}</i></button>`).join('')}</div>
        <h3>Dauerboni</h3>
        <div class="shop-relics">${relicOffers.map((x, k) => `<button class="shop-relic ${x.sold ? 'sold' : ''}" data-r="${k}"><span class="ri">${relicInfo(x.id).icon}</span><b>${relicInfo(x.id).name}</b><small>${RELICS[x.id].desc}</small><i class="price ${r.splinters < x.price ? 'no' : ''}">◆ ${x.price}</i></button>`).join('')}</div>
        <button class="btn big" id="tr-go">Aufbruch in Akt ${r.act}</button>
        <p class="muted center small">Nicht ausgegebene Splitter bleiben für das nächste Tauschhaus erhalten.</p>
      </div>`, 'trade-scr');
    const wrap = $('#tr-cards');
    offers.forEach(o => {
      const box = document.createElement('div');
      box.className = 'shop-item' + (o.sold ? ' sold' : '');
      const el = cardEl({ id: o.id, up: o.up });
      el.classList.add('mini');
      box.appendChild(el);
      const pr = document.createElement('div');
      pr.className = 'price' + (r.splinters < o.price ? ' no' : '');
      pr.textContent = '◆ ' + o.price;
      box.appendChild(pr);
      box.onclick = () => {
        if (o.sold) return;
        if (r.splinters < o.price) { toast('Zu wenig Zeitsplitter'); return; }
        r.splinters -= o.price; o.sold = true;
        r.deck.push({ id: o.id, up: o.up, uid: uid() });
        const b = box.getBoundingClientRect();
        FX.burst(b.left + b.width / 2, b.top + b.height / 2, { n: 30, speed: 240, color: next.color, type: 'glow', grav: 0 });
        save(); render();
      };
      wrap.appendChild(box);
    });
    UI.screen.querySelectorAll('[data-g]').forEach(b => {
      b.onclick = async () => {
        const x = gearOffers[+b.dataset.g];
        if (x.sold) return;
        if (r.splinters < x.price) { toast('Zu wenig Zeitsplitter'); return; }
        const ok = await offerItem(x.id, { ok: `Tauschen (◆ ${x.price})`, cancel: 'Zurück' });
        if (ok) { r.splinters -= x.price; x.sold = true; save(); render(); }
      };
    });
    UI.screen.querySelectorAll('[data-r]').forEach(b => {
      b.onclick = () => {
        const x = relicOffers[+b.dataset.r];
        if (x.sold) return;
        if (r.splinters < x.price) { toast('Zu wenig Zeitsplitter'); return; }
        r.splinters -= x.price; x.sold = true;
        gainRelic(x.id);
        save(); render();
        toast(`${relicInfo(x.id).name} erworben`);
      };
    });
    $('#tr-deck').onclick = () => pickCardModal(`Dein Deck (${r.deck.length})`, r.deck, { pickable: false, cancel: 'Schließen' });
    $('#tr-go').onclick = () => { FX.S.entities = []; r.pending = null; showMap(true); };
  };
  render();
}

/* ---------- Finale nach Akt 5 ---------- */
function showFinale() {
  const r = G.run;
  const c = CLASSES[r.cls];
  const best = JSON.parse(localStorage.getItem('epochenbruch.best') || '0');
  const score = r.totalSplinters;
  if (score > best) localStorage.setItem('epochenbruch.best', JSON.stringify(score));
  clearSave();
  const S = FX.S;
  FX.setScene('title');
  for (let i = 0; i < 5; i++) setTimeout(() => {
    FX.burst(S.W * (0.2 + Math.random() * 0.6), S.H * (0.2 + Math.random() * 0.3), { n: 50, speed: 340, color: EPOCHS[i].color, type: 'glow', grav: 120 });
    FX.flash(0.2, '255,255,255');
  }, i * 400);
  setScreen(`
    <div class="panel center-panel eb-sum">
      <div class="ri-small">Alle Epochen überstanden</div>
      <h1 class="scr-h glow">Der Bruch ist geheilt</h1>
      <div class="finale-forms">${EPOCHS.map((e, i) => `<span style="--c:${e.color}">${formOf(r.cls, e.id).form}</span>`).join('<i>›</i>')}</div>
      <div class="splinter-counter big">◆ <b>${score}</b> <small>Zeitsplitter gesamt</small></div>
      ${score > best ? '<div class="newbest">Neuer Bestwert!</div>' : `<div class="muted center">Bestwert: ${best}</div>`}
      <button class="btn big" id="f-new">Neuer Run</button>
      <button class="btn ghost" id="f-title">Zum Titel</button>
    </div>`, 'eb-done');
  G.run = null;
  renderTop();
  $('#f-new').onclick = () => showClassSelect();
  $('#f-title').onclick = () => showTitle();
}

/* Start: siehe audio.js (lädt zuletzt) */
