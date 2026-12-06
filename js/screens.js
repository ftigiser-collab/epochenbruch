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
        ${saveData ? `<button class="btn big" id="t-cont">Fortsetzen <small>Etage ${saveData.floor}</small></button>` : ''}
        <button class="btn big ${saveData ? 'ghost' : ''}" id="t-new">Neuer Run</button>
      </div>
      <div class="ver">Stufe 1 · Akt 1 Fantasy · Klasse Vorhut</div>
    </div>`, 'title');
  $('#t-new').onclick = () => {
    if (saveData) {
      modal('<h2>Neuer Run?</h2><p>Der gespeicherte Run geht verloren.</p>', [{ label: 'Abbrechen', value: false, cls: 'ghost' }, { label: 'Neu starten', value: true }]).then(ok => { if (ok) { clearSave(); showClassSelect(); } });
    } else showClassSelect();
  };
  if (saveData) $('#t-cont').onclick = () => { G.run = saveData; showMap(); };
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
        <div class="kv"><span>Spezial</span><b>${c.special.name}</b><small>${c.special.desc}</small></div>
        <div class="kv"><span>Finisher</span><b>${c.finisher.name}</b><small>${c.finisher.desc}</small></div></div>`,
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
    cls, hp: c.hp, maxHp: c.hp, gold: 99, act: 1, floor: 0,
    deck: STARTER_DECK.map(id => ({ id, up: false, uid: uid() })),
    relics: [], map: genMap(), pos: null, path: [],
  };
  save();
  showMap(true);
}

/* ---------- Wegkarte ---------- */
const NODE = {
  fight: { icon: '⚔️', name: 'Kampf' },
  elite: { icon: '💀', name: 'Elite' },
  rest: { icon: '🔥', name: 'Rast' },
  shop: { icon: '🛒', name: 'Händler' },
  event: { icon: '❓', name: 'Ereignis' },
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
      if (r >= 3 && roll < 0.16) nd.type = 'elite';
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
  FX.setScene('map');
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
    <div class="map-head"><div class="map-act">Akt 1 · <b>Fantasy</b></div><div class="map-sub">Das Reich der verlöschenden Krone</div></div>
    <div class="map-box"><svg class="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}</div>
    <div class="map-legend">${Object.values(NODE).map(n => `<span>${n.icon} ${n.name}</span>`).join('')}</div>`, 'map');
  UI.screen.querySelectorAll('.node.avail').forEach(el => {
    el.onclick = () => enterNode(+el.dataset.r, +el.dataset.i, el);
  });
  UI.screen.querySelectorAll('.node:not(.avail)').forEach(el => {
    el.onclick = () => { const nd = r.map[+el.dataset.r][+el.dataset.i]; toast(`${NODE[nd.type].icon} ${NODE[nd.type].name}${el.classList.contains('done') ? ' (besucht)' : ''}`); };
  });
  if (fresh) toast('Wähle deinen Weg – unten beginnt der Akt', 2200);
}

async function enterNode(rr, i, el) {
  const r = G.run;
  const nd = r.map[rr][i];
  r.pos = { r: rr, i };
  r.path.push([rr, i]);
  r.floor = rr + 1;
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
  else if (nd.type === 'rest') showRest();
  else if (nd.type === 'shop') showShop();
  else showEvent();
}

/* ---------- Belohnung ---------- */
function rollCards(n, eliteBonus = false) {
  const pool = r => Object.keys(CARDS).filter(id => CARDS[id].rar === r);
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 50) {
    const x = Math.random();
    const rar = x < (eliteBonus ? 0.18 : 0.07) ? 'rare' : x < (eliteBonus ? 0.55 : 0.4) ? 'uncommon' : 'common';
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
  FX.setScene('map');
  let gold = kind === 'elite' ? randInt(28, 38) : randInt(12, 20);
  if (hasRelic('goldzahn')) gold = Math.round(gold * 1.5);
  r.gold += gold;
  const relic = kind === 'elite' ? rollRelic() : null;
  if (relic) gainRelic(relic);
  const choices = rollCards(3, kind === 'elite');
  save();
  renderTop();
  setScreen(`
    <div class="reward">
      <h1 class="scr-h glow">Sieg!</h1>
      <div class="loot">
        <div class="loot-row">🪙 <b>+${gold}</b> Gold</div>
        ${hasRelic('morgentau') ? '<div class="loot-row">🧪 Phiole des Morgens: <b>+6 LP</b></div>' : ''}
        ${relic ? `<div class="loot-row relic-get">${RELICS[relic].icon} <b>${RELICS[relic].name}</b><small>${RELICS[relic].desc}</small></div>` : ''}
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
}

/* ---------- Rast ---------- */
function showRest() {
  const r = G.run;
  FX.setScene('fantasy');
  FX.S.entities = [{ fig: 'knight', x: FX.S.W * 0.5, y: FX.S.groundY, s: 1.1, face: 1, z: 1, sword: 0.35 }];
  const heal = Math.round(r.maxHp * 0.3) + (hasRelic('pilgerstab') ? 10 : 0);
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
      <h1 class="scr-h">Rast am Feuer</h1>
      <p class="muted center">Die Glut knistert. Wofür nutzt du die Nacht?</p>
      <div class="opt-row">
        <button class="opt" id="rest-heal"><span class="o-ic">❤</span><b>Rasten</b><small>Heile ${heal} LP</small></button>
        <button class="opt" id="rest-smith"><span class="o-ic">⚒</span><b>Schmieden</b><small>Verbessere eine Karte</small></button>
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
    const ci = await pickCardModal('Karte verbessern', list, { preview: true, sub: 'Vorschau zeigt die verbesserte Version.' });
    if (!ci) return;
    ci.up = true;
    save();
    toast(`${CARDS[ci.id].name}+ geschmiedet`);
    FX.flash(0.25, '255,210,140');
    FX.burst(FX.S.W / 2, FX.S.H * 0.4, { n: 50, speed: 340, color: '#ffb060' });
    setTimeout(leave, 700);
  };
}

/* ---------- Händler ---------- */
function showShop() {
  const r = G.run;
  FX.setScene('map');
  const price = rar => ({ common: randInt(45, 55), uncommon: randInt(70, 85), rare: randInt(130, 150) }[rar]);
  const stock = [...rollCards(3), ...rollCards(1, true)];
  const items = stock.map(id => ({ id, price: price(CARDS[id].rar), sold: false }));
  const relicIds = [rollRelic(), rollRelic()].filter((v, i, a) => v && a.indexOf(v) === i);
  const relics = relicIds.map(id => ({ id, price: randInt(140, 165), sold: false }));
  let removeUsed = false;
  const removePrice = 75;
  const render = () => {
    setScreen(`
      <h1 class="scr-h">Wandernder Händler</h1>
      <p class="muted center">„Alles hat seinen Preis – auch die Zeit.“</p>
      <div class="shop-cards" id="shop-cards"></div>
      <div class="shop-relics">${relics.map((x, k) => `<button class="shop-relic ${x.sold ? 'sold' : ''}" data-k="${k}"><span class="ri">${RELICS[x.id].icon}</span><b>${RELICS[x.id].name}</b><small>${RELICS[x.id].desc}</small><i class="price ${r.gold < x.price ? 'no' : ''}">🪙 ${x.price}</i></button>`).join('')}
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
        toast(`${CARDS[it.id].name} gekauft`);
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
        toast(`${RELICS[x.id].name} erworben`);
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
      toast(`${CARDS[ci.id].name} entfernt`);
    };
    $('#shop-leave').onclick = () => showMap();
  };
  render();
}

/* ---------- Ereignisse ---------- */
const EVENTS = [
  {
    title: 'Schrein des Morgens', icon: '⛩',
    text: 'Zwischen moosigen Steinen glimmt ein uralter Schrein. Eine Stimme verlangt ein Opfer.',
    opts: r => [
      { label: 'Blut opfern', sub: '−8 LP · zufälliges Relikt', ok: r.hp > 8, run() { r.hp -= 8; const id = rollRelic(); gainRelic(id); return id ? `Du erhältst ${RELICS[id].icon} ${RELICS[id].name}.` : 'Der Schrein schweigt.'; } },
      { label: 'Beten', sub: 'Heile 14 LP', run() { r.hp = Math.min(r.maxHp, r.hp + 14); return 'Wärme durchströmt dich.'; } },
      { label: 'Weitergehen', sub: '', run() { return 'Du lässt den Schrein hinter dir.'; } },
    ],
  },
  {
    title: 'Wandernder Schmied', icon: '⚒',
    text: 'Ein Zwerg mit rußigem Bart bietet seine Dienste an. „Zwei Klingen schärfe ich dir – für ehrliches Gold.“',
    opts: r => [
      { label: 'Bezahlen', sub: '−35 Gold · verbessere 2 zufällige Karten', ok: r.gold >= 35, run() {
        r.gold -= 35;
        const list = shuffle(r.deck.filter(c => !c.up)).slice(0, 2);
        list.forEach(c => { c.up = true; });
        return list.length ? `Verbessert: ${list.map(c => CARDS[c.id].name + '+').join(', ')}.` : 'Es gab nichts mehr zu verbessern.';
      } },
      { label: 'Ablehnen', sub: '', run() { return '„Dann eben nicht“, brummt er.'; } },
    ],
  },
  {
    title: 'Verfluchter Brunnen', icon: '🕳',
    text: 'Aus einem schwarzen Brunnen steigt ein Flüstern. Das Wasser schimmert silbern.',
    opts: r => [
      { label: 'Trinken', sub: '+6 Max-LP · −10 LP', ok: r.hp > 10, run() { r.maxHp += 6; r.hp = Math.max(1, r.hp - 10); return 'Es brennt, dann wirst du zäher.'; } },
      { label: 'Münze werfen', sub: '−15 Gold · zufällige ungewöhnliche Karte', ok: r.gold >= 15, run() {
        r.gold -= 15;
        const id = pick(Object.keys(CARDS).filter(k => CARDS[k].rar === 'uncommon'));
        r.deck.push({ id, up: false, uid: uid() });
        return `Eine Karte steigt aus dem Wasser: ${CARDS[id].name}.`;
      } },
      { label: 'Weitergehen', sub: '', run() { return 'Das Flüstern verstummt.'; } },
    ],
  },
  {
    title: 'Gefallener Ritter', icon: '🗡',
    text: 'Am Wegrand liegt ein Ritter in zerbrochener Rüstung. Seine Hand umklammert noch das Schwert.',
    opts: r => [
      { label: 'Schwert nehmen', sub: '−6 LP · Karte „Richtspruch“', ok: r.hp > 6, run() { r.hp -= 6; r.deck.push({ id: 'richtspruch', up: false, uid: uid() }); return 'Das Schwert ist schwer – und gerecht.'; } },
      { label: 'Begraben', sub: 'Heile 8 LP · +20 Gold aus seinem Beutel', run() { r.hp = Math.min(r.maxHp, r.hp + 8); r.gold += 20; return 'Du gibst ihm seine Ruhe.'; } },
    ],
  },
];

function showEvent() {
  const r = G.run;
  FX.setScene('map');
  const ev = pick(EVENTS);
  const opts = ev.opts(r);
  setScreen(`
    <div class="panel ev-panel">
      <div class="ev-icon">${ev.icon}</div>
      <h1 class="scr-h">${ev.title}</h1>
      <p class="ev-text">${ev.text}</p>
      <div class="ev-opts">${opts.map((o, k) => `<button class="opt wide ${o.ok === false ? 'off' : ''}" data-k="${k}"><b>${o.label}</b>${o.sub ? `<small>${o.sub}</small>` : ''}</button>`).join('')}</div>
    </div>`, 'event-scr');
  UI.screen.querySelectorAll('.ev-opts .opt').forEach(b => {
    b.onclick = () => {
      const o = opts[+b.dataset.k];
      if (o.ok === false) { toast('Nicht möglich'); return; }
      const res = o.run();
      save(); renderTop();
      FX.burst(FX.S.W / 2, FX.S.H * 0.45, { n: 30, speed: 220, color: '#ffd27a', type: 'glow', grav: 0 });
      setScreen(`<div class="panel ev-panel"><div class="ev-icon">${ev.icon}</div><h1 class="scr-h">${ev.title}</h1><p class="ev-text">${res}</p><button class="btn" id="ev-go">Weiter</button></div>`, 'event-scr');
      $('#ev-go').onclick = () => showMap();
    };
  });
}

/* ---------- Niederlage ---------- */
function showDefeat(floor) {
  FX.S.entities = [];
  FX.setScene('title');
  G.run = null;
  renderTop();
  setScreen(`
    <div class="panel center-panel">
      <h1 class="scr-h red">Gefallen</h1>
      <p class="muted center">Akt 1 · Etage ${floor}<br>Die Krone verlischt – diesmal.</p>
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
  setScreen(`<div class="rift-intro"><div class="ri-small">Akt 1 abgeschlossen</div><div class="logo small" data-t="EPOCHENBRUCH">EPOCHENBRUCH</div><div class="ri-small">Die Zeit zerreißt. Was du trägst, zerfällt zu Splittern.</div></div>`, 'rift');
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
  UI.screen.querySelector('.eb p').innerHTML = `Erbstück: <b>${CARDS[chosen.id].name}${chosen.up ? '+' : ''}</b>`;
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
    const col = { start: '#c8c0b0', common: '#9fd0ff', uncommon: '#7aff9a', rare: '#ffd27a' }[CARDS[ci.id].rar];
    melt(el, val, col).then(() => bump(val));
    await wait(160);
  }
  await wait(1200);
  // Relikte und Gold
  for (const id of r.relics) {
    const fake = document.createElement('div');
    fake.className = 'relic-melt';
    fake.textContent = RELICS[id].icon;
    UI.screen.querySelector('.eb').appendChild(fake);
    await melt(fake, SPLINTER.relic, '#ff9af0');
    bump(SPLINTER.relic);
    fake.remove();
  }
  const goldVal = Math.floor(r.gold / SPLINTER.goldPer);
  if (goldVal > 0) { toast(`${r.gold} Gold → ${goldVal} Zeitsplitter`); bump(goldVal); }
  await wait(900);

  // Phase 3: Zusammenfassung
  const c = CLASSES[r.cls];
  const best = JSON.parse(localStorage.getItem('epochenbruch.best') || '0');
  if (total > best) localStorage.setItem('epochenbruch.best', JSON.stringify(total));
  clearSave();
  FX.burst(S.W / 2, S.H * 0.3, { n: 60, speed: 300, color: '#ffffff', type: 'glow', grav: 0 });
  setScreen(`
    <div class="panel center-panel eb-sum">
      <div class="ri-small">Epoche überstanden</div>
      <h1 class="scr-h glow">◆ ${total} Zeitsplitter</h1>
      ${total > best ? '<div class="newbest">Neuer Bestwert!</div>' : `<div class="muted center">Bestwert: ${best}</div>`}
      <div class="transform">
        <div class="tf-from"><span>Fantasy</span><b>${c.forms[0]}</b></div>
        <div class="tf-arrow">⟶</div>
        <div class="tf-to"><span>Steampunk</span><b>${c.forms[1]}</b></div>
      </div>
      <div class="heirloom">Erbstück: <b>${CARDS[chosen.id].name}${chosen.up ? '+' : ''}</b> wird zur Steampunk-Variante</div>
      <p class="muted center">Akt 2 – das Tauschhaus unter dem Meer, in dem du Splitter gegen neue Karten und Dauerboni tauschst – öffnet in Stufe 2.</p>
      <button class="btn big" id="eb-new">Neuer Run</button>
      <button class="btn ghost" id="eb-title">Zum Titel</button>
    </div>`, 'eb-done');
  G.run = null;
  renderTop();
  $('#eb-new').onclick = () => showClassSelect();
  $('#eb-title').onclick = () => showTitle();
}

/* ---------- Start ---------- */
showTitle();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* egal */ });
}
