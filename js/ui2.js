'use strict';
/* =========================================================
   EPOCHENBRUCH – Stufe 5: Bedienung
   Kartendetail per Langdruck, Schadensvorschau, Archiv
   (Kodex, Statistik, Freischaltungen, Einstellungen),
   Klassenwahl mit Aufstieg und Aura
   ========================================================= */

/* ---------- Kartendetail (Langdruck) ---------- */
RAR_LABEL.legend = 'Legendär · Zeitkarte';
function plain(html) { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; }
function glossaryFor(ci) {
  const d = CARDS[ci.id];
  const txt = plain(cardText(ci, !!B)) + (d.ex ? ' Verbrauchen' : '') + (d.unplayable ? ' Unspielbar' : '');
  const out = [];
  for (const [k, desc] of KEYWORDS) if (txt.toLowerCase().includes(k.toLowerCase())) out.push([k, desc]);
  for (const k of Object.keys(STATUS)) {
    const S = STATUS[k];
    if (S && S.name && txt.includes(S.name) && !out.some(o => o[0] === S.name)) out.push([S.name, S.desc]);
  }
  return out;
}
function openDetail(ci) {
  closeDetail();
  const d = CARDS[ci.id];
  const ov = document.createElement('div');
  ov.id = 'detail';
  ov.className = 'detail';
  const playable = !d.unplayable && d.rar !== 'status';
  let prev = '';
  if (playable && !ci.up) prev = '<div class="dt-arrow">›</div><div class="dt-slot" data-s="a"><small>▲ Verstärkt</small></div>' + (canLight(ci.id) ? '<div class="dt-slot" data-s="b"><small>⚡ Leicht</small></div>' : '');
  const gl = glossaryFor(ci);
  ov.innerHTML = `<div class="dt-box">
    <div class="dt-cards"><div class="dt-slot" data-s="cur"><small>${ci.up ? (ci.upv === 'light' ? '⚡ Leicht verbessert' : '▲ Verbessert') : 'Aktuell'}</small></div>${prev}</div>
    <div class="dt-meta"><b>${cardName(ci)}${ci.up ? '+' : ''}</b> · ${TYPE_LABEL[d.type] || 'Status'} · ${RAR_LABEL[d.rar] || ''}${d.cls === 'all' ? ' · alle Klassen' : ''}</div>
    ${gl.length ? `<dl class="dt-gloss">${gl.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : ''}
    <button class="btn ghost" id="dt-close">Schließen</button></div>`;
  document.body.appendChild(ov);
  const put = (s, c) => { const slot = ov.querySelector(`.dt-slot[data-s="${s}"]`); if (slot) { const el = cardEl(c, { battle: !!B }); el.classList.add('dt-card'); slot.prepend(el); } };
  put('cur', ci);
  put('a', { id: ci.id, up: true });
  put('b', { id: ci.id, up: true, upv: 'light' });
  requestAnimationFrame(() => ov.classList.add('show'));
  ov.addEventListener('click', ev => { if (ev.target === ov || ev.target.id === 'dt-close') closeDetail(); });
  vibe(12);
}
function closeDetail() { const o = $('#detail'); if (o) o.remove(); }

(() => {
  let timer = null, sx = 0, sy = 0, fired = false;
  document.addEventListener('pointerdown', ev => {
    fired = false;
    const el = ev.target.closest && ev.target.closest('.card');
    if (!el || !el._ci || el.closest('#detail')) return;
    sx = ev.clientX; sy = ev.clientY;
    clearTimeout(timer);
    timer = setTimeout(() => { timer = null; fired = true; if (B && B.selected === el._ci && !el._ci.dragging) deselect(); openDetail(el._ci); }, 450);
  }, true);
  document.addEventListener('pointermove', ev => {
    if (timer && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) { clearTimeout(timer); timer = null; }
  }, true);
  const end = ev => {
    clearTimeout(timer); timer = null;
    if (fired) { ev.stopPropagation(); ev.preventDefault(); }
  };
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
  document.addEventListener('click', ev => { if (fired) { ev.stopPropagation(); ev.preventDefault(); fired = false; } }, true);
  document.addEventListener('contextmenu', ev => { if (ev.target.closest && ev.target.closest('.card')) ev.preventDefault(); });
})();

/* ---------- Schadensvorschau beim Zielen ---------- */
function previewHits(ci, e) {
  const d = CARDS[ci.id], v = cardVals(ci), p = B.player;
  let base;
  switch (ci.id) {
    case 'schildstoss': base = p.block; break;
    case 'ueberladung': base = v.dmg + v.per * B.cardsThisTurn; break;
    case 's_todesschuss': base = e.st.mark > 0 ? v.dmg * 2 : v.dmg; break;
    case 'z_meuchel': base = v.dmg + 2 * (e.st.poison || 0); break;
    case 'paradoxon': base = v.mult * B.disc.length; break;
    case 'a_detonation': return { hits: [modIncoming(e, (e.st.burn || 0) * v.mult)], pierce: false };
    default:
      if (typeof v.dmg !== 'number') return null;
      base = v.dmg;
  }
  const m = d.text.match(/(\d+)× \{dmg\}/);
  const n = m ? +m[1] : 1;
  const aoe = /ALLEN/.test(d.text);
  let focus = p.st.focus || 0;
  const hits = [];
  for (let k = 0; k < n; k++) {
    let b = base + atkBonus();
    if (k === 0 && B.turnFirst && hasGear('w_open')) b += 6;
    if (k === 0 && B.firstAtk && hasRelic('wetzstein')) b += 8;
    if (aoe && p.st.focus > 0) b *= 2;
    let dmg = calcDmg(b, p, e);
    if (!aoe && focus > 0) { dmg *= 2; focus--; }
    hits.push(modIncoming(e, dmg));
  }
  return { hits, pierce: /Ignoriert Block|verlieren ihren Block/.test(d.text) };
}
function drawDmgPreview(c, S) {
  if (!B || B.busy || B.over || !B.selected) return;
  const ci = B.selected, d = CARDS[ci.id];
  if (!d || d.type !== 'atk' || /zufällig/.test(d.text)) return;
  const aoe = /ALLEN/.test(d.text);
  if (!aoe && !d.tgt) return;
  const al = alive();
  const list = aoe ? al : (B.hover && !B.hover.dead ? [B.hover] : al);
  const u = S.u;
  for (const e of list) {
    const pr = previewHits(ci, e);
    if (!pr) continue;
    const total = pr.hits.reduce((a, b) => a + b, 0);
    const absorbed = pr.pierce ? 0 : Math.min(e.block, total);
    const loss = total - absorbed;
    const lethal = loss >= e.hp;
    const h = hitPoint(e);
    const x = h.x, y = h.y - 4 * u;
    const label = (lethal ? '☠ ' : '−') + loss + (pr.hits.length > 1 ? `  (${pr.hits.length}×${pr.hits[0]})` : '');
    c.save();
    c.font = `900 ${11 * u}px "Trebuchet MS", system-ui`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(label).width + 14 * u, hh = 18 * u;
    const pulse = 0.85 + Math.sin(S.t * 8) * 0.15;
    if (lethal) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.5 * pulse;
      const R = 46 * u;
      c.drawImage(FX.glow('#ff3a3a'), x - R, y - R, R * 2, R * 2);
      c.globalCompositeOperation = 'source-over';
    }
    c.globalAlpha = 0.92;
    c.fillStyle = lethal ? '#5a0a10' : 'rgba(20,10,14,0.85)';
    c.strokeStyle = lethal ? '#ff5a5a' : '#ff9a7a';
    c.lineWidth = 1.5;
    rr(c, x - w / 2, y - hh / 2, w, hh, 6 * u);
    c.fill(); c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = lethal ? '#ffdede' : '#ffc0a8';
    c.fillText(label, x, y + 0.5);
    if (absorbed > 0) {
      c.font = `800 ${7.5 * u}px "Trebuchet MS", system-ui`;
      c.fillStyle = '#8fd0ff';
      c.fillText(`🛡 ${absorbed} abgefangen`, x, y + hh * 0.9);
    }
    c.restore();
  }
}
(() => {
  const base = FX.hooks.overlay;
  FX.hooks.overlay = (c, S) => {
    if (base) base(c, S);
    try { drawDmgPreview(c, S); } catch (e) { /* Vorschau darf nie stören */ }
  };
})();

/* ---------- Klassenwahl: Aufstieg und Aura ---------- */
const AURAS = [
  { id: 'none', name: 'Keine' },
  { id: 'gold', name: 'Gold', unlock: 'aura_gold' },
  { id: 'shadow', name: 'Schatten', unlock: 'aura_shadow' },
  { id: 'prism', name: 'Prisma', unlock: 'aura_prism' },
];
const _classSelect5 = showClassSelect;
showClassSelect = function () {
  _classSelect5();
  UI.screen.querySelectorAll('.cls').forEach(el => {
    const id = el.dataset.id, c = CLASSES[id];
    if (!c.playable) return;
    const w = META.wins[id] || 0, am = ascMax(id);
    el.insertAdjacentHTML('beforeend', `<div class="cls-meta">${w ? `🏆 ${w}` : ''}${am ? ` · ⬆ ${am}` : ''}${!w && META.highest[id] ? `Bis Akt ${META.highest[id]}` : ''}</div>`);
    el.onclick = () => classModal(id);
  });
};
function classModal(id) {
  const c = CLASSES[id];
  let lvl = ascMax(id);
  const auras = AURAS.filter(a => !a.unlock || unlocked(a.unlock));
  if (!auras.some(a => a.id === META.aura)) META.aura = 'none';
  const ascHtml = () => lvl === 0 ? '<b>Aufstieg 0</b><small>Normale Schwierigkeit</small>'
    : `<b>Aufstieg ${lvl}</b><small>${ASCENSION.slice(1, lvl + 1).map((a, i) => `${i + 1}. ${a.name}`).join(' · ')}</small><small class="asc-new">Neu: ${ASCENSION[lvl].desc}</small>`;
  modal(`<div class="cls-detail" style="--c:${c.color}"><div class="cls-sigil big">${clsGlyph(id)}</div><h2>${c.name} · ${c.forms[0]}</h2><p>${c.blurb}</p>
    <div class="kv"><span>Leben</span><b>${c.hp}</b></div>
    <div class="kv"><span>Spezial</span><b>${EPOCHS.map(e => formOf(id, e.id).special.name).join(' › ')}</b><small>${c.special.desc}</small></div>
    <div class="kv"><span>Finisher</span><b>${EPOCHS.map(e => formOf(id, e.id).finisher.name).join(' › ')}</b><small>${c.finisher.desc}</small></div>
    ${ascMax(id) > 0 ? `<div class="asc-pick"><button class="mini-btn" id="asc-m">−</button><div class="asc-info" id="asc-info">${ascHtml()}</div><button class="mini-btn" id="asc-p">+</button></div>` : '<div class="kv muted"><small>Gewinne einen Run, um Aufstiegsstufen freizuschalten.</small></div>'}
    ${auras.length > 1 ? `<div class="aura-pick">${auras.map(a => `<button class="mini-btn aura ${a.id === META.aura ? 'on' : ''}" data-a="${a.id}">${a.name}</button>`).join('')}</div>` : ''}
    </div>`,
  [{ label: 'Zurück', value: false, cls: 'ghost' }, { label: 'Aufbrechen', value: true }]).then(ok => { if (ok) newRun(id, lvl); });
  const upd = () => { const i = $('#asc-info'); if (i) i.innerHTML = ascHtml(); };
  const m = $('#asc-m'), p = $('#asc-p');
  if (m) m.onclick = () => { lvl = Math.max(0, lvl - 1); upd(); };
  if (p) p.onclick = () => { lvl = Math.min(ascMax(id), lvl + 1); upd(); };
  UI.modal.querySelectorAll('.aura').forEach(b => {
    b.onclick = () => { META.aura = b.dataset.a; saveMeta(); UI.modal.querySelectorAll('.aura').forEach(x => x.classList.toggle('on', x === b)); };
  });
}

/* ---------- Titel: Archiv und Ton ---------- */
const _title5 = showTitle;
showTitle = function () {
  _title5();
  const box = UI.screen.querySelector('.title-btns');
  if (box) {
    box.insertAdjacentHTML('beforeend', `<div class="title-row"><button class="btn ghost" id="t-arch">📜 Archiv</button><button class="btn ghost snd" id="t-snd">${audioOn() ? '🔊' : '🔇'}</button></div>`);
    $('#t-arch').onclick = () => showArchive('enemies');
    $('#t-snd').onclick = () => { toggleAudio(); $('#t-snd').textContent = audioOn() ? '🔊' : '🔇'; };
  }
};
function audioOn() { return META.settings.sound || META.settings.music; }
function toggleAudio() { const on = !audioOn(); SND.init(); SND.setSound(on); SND.setMusic(on); }
const _top5 = renderTop;
renderTop = function () {
  _top5();
  if (!G.run) return;
  UI.top.insertAdjacentHTML('beforeend', `<button class="tb-sound" id="tb-snd">${audioOn() ? '🔊' : '🔇'}</button>`);
  $('#tb-snd').onclick = () => { toggleAudio(); $('#tb-snd').textContent = audioOn() ? '🔊' : '🔇'; };
};

/* ---------- Archiv ---------- */
const ARCH_TABS = [['enemies', 'Gegner'], ['cards', 'Karten'], ['fin', 'Finisher'], ['stats', 'Statistik'], ['unlocks', 'Freischaltungen'], ['settings', 'Optionen']];
function enemyGroups() {
  const out = [], used = new Set();
  for (const ep of EPOCHS) {
    const E = ENCOUNTERS[ep.id] || {};
    const ids = [];
    for (const k of ['easy', 'normal', 'elite', 'mini', 'boss']) for (const enc of (E[k] || [])) for (const id of enc) if (!ids.includes(id) && ENEMIES[id]) ids.push(id);
    ids.forEach(id => used.add(id));
    out.push({ name: ep.name, color: ep.color, ids });
  }
  const rest = Object.keys(ENEMIES).filter(id => !used.has(id));
  if (rest.length) out.push({ name: 'Verstärkung & Beschwörungen', color: '#cfc6b4', ids: rest });
  return out;
}
function enemyThumb(id, known, w = 84, h = 96) {
  const def = ENEMIES[id];
  const cv = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = w * dpr; cv.height = h * dpr;
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const c = cv.getContext('2d');
  c.scale(dpr, dpr);
  const k = Math.min(0.9, (h - 14) / ((def.h || 90) + (def.fly ? 30 : 8)));
  c.save();
  c.translate(w / 2, h - 6 - (def.fly ? 12 : 0));
  c.scale(-k, k);
  FIG._tint = known ? (def.tint ? FIG.parseTint(def.tint) : null) : FIG.parseTint({ sil: true });
  FIG._noEmit = true;
  try { FIG[def.fig](c, { fig: def.fig, x: 0, y: 0, s: 1, face: -1, seed: 1, ox: 0, oy: 0, alpha: 1, sword: 0.35, ep: 'fantasy' }, 1.2); } catch (e) { /* manche Figuren brauchen Kampfzustand */ }
  FIG._noEmit = false;
  FIG._tint = null;
  c.restore();
  return cv;
}
function showArchive(tab = 'enemies') {
  B = null; G.run = null;
  renderTop();
  UI.battle.classList.add('hidden');
  FX.S.entities = [];
  FX.setScene('title');
  setScreen(`<div class="arch">
    <div class="arch-head"><button class="mini-btn" id="ar-back">‹ Titel</button><h1 class="scr-h">Archiv</h1></div>
    <div class="arch-tabs">${ARCH_TABS.map(([k, n]) => `<button class="arch-tab ${k === tab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
    <div class="arch-body" id="ar-body"></div></div>`, 'archive');
  $('#ar-back').onclick = () => showTitle();
  UI.screen.querySelectorAll('.arch-tab').forEach(b => { b.onclick = () => showArchive(b.dataset.t); });
  const body = $('#ar-body');
  ({ enemies: archEnemies, cards: archCards, fin: archFin, stats: archStats, unlocks: archUnlocks, settings: archSettings })[tab](body);
}
function archEnemies(body) {
  const all = Object.keys(ENEMIES), known = all.filter(id => META.seen.enemies[id]).length;
  body.innerHTML = `<div class="arch-count">${known} / ${all.length} Gegner entdeckt</div>`;
  for (const g of enemyGroups()) {
    const sec = document.createElement('div');
    sec.className = 'arch-sec';
    sec.innerHTML = `<h3 style="color:${g.color}">${g.name}</h3><div class="ar-grid"></div>`;
    const grid = sec.querySelector('.ar-grid');
    for (const id of g.ids) {
      const def = ENEMIES[id], k = !!META.seen.enemies[id];
      const cell = document.createElement('button');
      cell.className = 'ar-enemy' + (def.boss ? ' boss' : def.mini ? ' mini' : def.elite ? ' elite' : '') + (k ? '' : ' unk');
      cell.appendChild(enemyThumb(id, k));
      cell.insertAdjacentHTML('beforeend', `<span>${k ? def.name : '???'}</span>`);
      cell.onclick = () => {
        if (!k) { toast('Noch nicht begegnet'); return; }
        const pv = def.passive && PASSIVES[def.passive.id];
        modal(`<div class="ar-detail"><div class="ar-big"></div><h2>${def.name}</h2>${def.epithet ? `<div class="muted center"><i>${def.epithet}</i></div>` : ''}
          <div class="kv"><span>Rang</span><b>${def.boss ? 'Boss' : def.mini ? 'Mini-Boss' : def.elite ? 'Elite' : 'Gegner'}</b></div>
          <div class="kv"><span>Leben</span><b>${def.hp[0]}–${def.hp[1]}</b><small>wächst mit der Epoche</small></div>
          <div class="kv"><span>Art</span><b>${{ mech: 'Maschine', undead: 'Untot', xeno: 'Fremdwesen' }[def.kind] || 'Lebewesen'}${def.ranged ? ' · Fernkampf' : ''}${def.fly ? ' · fliegt' : ''}</b></div>
          ${pv ? `<div class="kv"><span>Passiv</span><b style="color:${pv.color}">${pv.name}</b><small>${typeof pv.desc === 'function' ? pv.desc(def.passive.n) : pv.desc}</small></div>` : ''}</div>`,
        [{ label: 'Schließen', value: true }]);
        const big = UI.modal.querySelector('.ar-big');
        if (big) big.appendChild(enemyThumb(id, true, 150, 170));
      };
      grid.appendChild(cell);
    }
    body.appendChild(sec);
  }
}
let archCls = 'vorhut';
function archCards(body) {
  const tabs = [...Object.keys(CLASSES).map(id => [id, CLASSES[id].name]), ['all', 'Zeitkarten']];
  body.innerHTML = `<div class="arch-sub">${tabs.map(([k, n]) => `<button class="mini-btn ${k === archCls ? 'on' : ''}" data-c="${k}">${n}</button>`).join('')}</div><div class="arch-count" id="ac-count"></div><div class="ar-cards" id="ac-grid"></div>`;
  body.querySelectorAll('.arch-sub .mini-btn').forEach(b => { b.onclick = () => { archCls = b.dataset.c; archCards(body); }; });
  const ids = Object.keys(CARDS).filter(id => {
    const d = CARDS[id];
    if (archCls === 'all') return d.rar === 'legend';
    const cls = d.cls || 'vorhut';
    return cls === archCls && d.rar !== 'status' && d.rar !== 'legend';
  });
  const order = { start: 0, common: 1, uncommon: 2, rare: 3, legend: 4 };
  ids.sort((a, b) => (order[CARDS[a].rar] - order[CARDS[b].rar]) || CARDS[a].name.localeCompare(CARDS[b].name));
  const known = ids.filter(id => META.seen.cards[id]).length;
  $('#ac-count').textContent = `${known} / ${ids.length} Karten entdeckt · lange drücken für Details`;
  const grid = $('#ac-grid');
  for (const id of ids) {
    if (META.seen.cards[id]) { const el = cardEl({ id, up: false }); el.classList.add('mini'); grid.appendChild(el); }
    else { const el = document.createElement('div'); el.className = 'card mini unk-card'; el.innerHTML = '<span>?</span>'; grid.appendChild(el); }
  }
}
function archFin(body) {
  let html = '<div class="arch-count">Spezialangriffe und Finisher je Epoche · ✦ = selbst ausgelöst</div>';
  for (const id of Object.keys(CLASSES)) {
    const c = CLASSES[id];
    html += `<div class="arch-sec"><h3 style="color:${c.color}">${c.name}</h3><table class="fin-tab">`;
    for (const ep of EPOCHS) {
      const f = formOf(id, ep.id);
      const s = META.seen.fin[`${id}:${ep.id}`];
      html += `<tr><td style="color:${ep.color}">${ep.name}</td><td>${f.form}</td><td>${f.special.name}</td><td class="${s ? 'on' : 'off'}">${s ? '✦ ' : ''}${f.finisher.name}</td></tr>`;
    }
    html += '</table></div>';
  }
  body.innerHTML = html;
}
function archStats(body) {
  const wins = Object.values(META.wins).reduce((a, b) => a + b, 0);
  const rows = [['Runs gestartet', META.runs], ['Siege', wins], ['Niederlagen', META.deaths], ['Besiegte Gegner', META.kills], ['Splitter-Bilanz', '◆ ' + META.total], ['Bester Run', '◆ ' + META.best]];
  body.innerHTML = `<div class="stat-grid">${rows.map(([k, v]) => `<div class="stat"><b>${v}</b><small>${k}</small></div>`).join('')}</div>
    <h3>Klassen</h3><table class="fin-tab">${Object.keys(CLASSES).map(id => `<tr><td style="color:${CLASSES[id].color}">${CLASSES[id].name}</td><td>🏆 ${META.wins[id] || 0}</td><td>weitester Akt ${META.highest[id] || '–'}</td><td>⬆ ${ascMax(id)}</td></tr>`).join('')}</table>
    <h3>Letzte Runs</h3>${META.history.length ? `<table class="fin-tab hist">${META.history.map(h => `<tr><td>${h.date}</td><td style="color:${CLASSES[h.cls].color}">${CLASSES[h.cls].name}${h.asc ? ` ⬆${h.asc}` : ''}</td><td>${h.won ? '🏆 Sieg' : `Akt ${h.act} · Etage ${h.floor}`}</td><td>◆ ${h.splinters}</td></tr>`).join('')}</table>` : '<p class="muted center">Noch keine Runs beendet.</p>'}`;
}
function archUnlocks(body) {
  const next = UNLOCKS.find(u => META.total < u.at);
  body.innerHTML = `<div class="arch-count">Splitter-Bilanz: ◆ ${META.total}${next ? ` · nächste Freischaltung bei ${next.at}` : ' · alles freigeschaltet'}</div>
    ${next ? `<div class="ul-bar"><i style="width:${Math.min(100, META.total / next.at * 100)}%"></i></div>` : ''}
    <div class="ul-list">${UNLOCKS.map(u => `<div class="ul ${META.total >= u.at ? 'on' : ''}"><span>${META.total >= u.at ? '🔓' : '🔒'}</span><div><b>${u.name}</b><small>${u.desc}</small></div><i>◆ ${u.at}</i></div>`).join('')}</div>
    <h3>Aufstiegsstufen</h3><p class="muted center small">Nach einem Sieg wird für diese Klasse die nächste Stufe frei. Stufen gelten kumulativ.</p>
    <div class="ul-list">${ASCENSION.slice(1).map((a, i) => `<div class="ul on"><span>⬆${i + 1}</span><div><b>${a.name}</b><small>${a.desc}</small></div></div>`).join('')}</div>`;
}
function archSettings(body) {
  const rows = [['sound', 'Soundeffekte'], ['music', 'Musik'], ['vibe', 'Vibration']];
  body.innerHTML = `<div class="set-list">${rows.map(([k, n]) => `<button class="set ${META.settings[k] ? 'on' : ''}" data-k="${k}"><span>${n}</span><i>${META.settings[k] ? 'an' : 'aus'}</i></button>`).join('')}</div>
    <p class="muted center small">Musik und Klänge werden live erzeugt – keine Downloads nötig.</p>`;
  body.querySelectorAll('.set').forEach(b => {
    b.onclick = () => {
      const k = b.dataset.k, on = !META.settings[k];
      SND.init();
      if (k === 'sound') SND.setSound(on); else if (k === 'music') SND.setMusic(on); else { META.settings.vibe = on; saveMeta(); if (on) vibe(30); }
      archSettings(body);
    };
  });
}

/* ---------- Kartentexte passen sich dem Platz an ---------- */
function fitCard(el) {
  const box = el.querySelector('.c-text'), span = box && box.querySelector('span');
  if (span && box.clientHeight > 0) {
    let k = 1;
    span.style.fontSize = '';
    const max = box.clientHeight + 1, maxW = box.clientWidth + 1;
    while ((span.offsetHeight > max || span.scrollWidth > maxW) && k > 0.56) {
      k -= 0.06;
      span.style.fontSize = k.toFixed(2) + 'em';
    }
    span.style.lineHeight = k < 0.85 ? '1.12' : '';
  }
  for (const sel of ['.c-type']) {
    const ty = el.querySelector(sel);
    if (!ty || ty.clientWidth === 0) continue;
    let k = 1;
    ty.style.fontSize = '';
    const base = parseFloat(getComputedStyle(ty).fontSize);
    while (ty.scrollWidth > ty.clientWidth + 1 && k > 0.6) { k -= 0.08; ty.style.fontSize = (base * k).toFixed(1) + 'px'; }
  }
  const nm = el.querySelector('.c-name');
  if (nm && nm.clientWidth > 0) {
    let k = 1;
    nm.style.fontSize = '';
    const base = parseFloat(getComputedStyle(nm).fontSize);
    while (nm.scrollWidth > nm.clientWidth + 1 && k > 0.66) {
      k -= 0.06;
      nm.style.fontSize = (base * k).toFixed(1) + 'px';
    }
  }
}
const fitQueue = new Set();
let fitRaf = 0;
function queueFit(el) {
  fitQueue.add(el);
  if (!fitRaf) fitRaf = requestAnimationFrame(() => {
    fitRaf = 0;
    const list = [...fitQueue];
    fitQueue.clear();
    for (const c of list) if (c.isConnected) fitCard(c);
  });
}
new MutationObserver(muts => {
  for (const m of muts) {
    const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
    const own = t && t.closest && t.closest('.card');
    if (own) { queueFit(own); continue; }
    for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.classList.contains('card')) queueFit(n);
      else n.querySelectorAll && n.querySelectorAll('.card').forEach(queueFit);
    }
  }
}).observe(document.body, { childList: true, subtree: true, characterData: true });
window.addEventListener('resize', () => setTimeout(() => document.querySelectorAll('.card').forEach(queueFit), 120));
