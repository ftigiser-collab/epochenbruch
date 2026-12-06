'use strict';
/* =========================================================
   EPOCHENBRUCH – Kern: Zustand, Helfer, UI-Bausteine
   ========================================================= */
const $ = s => document.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
const pick = a => a[(Math.random() * a.length) | 0];
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
let _uid = 1;
const uid = () => 'c' + (Date.now() % 100000) + '_' + (_uid++);

const G = { run: null };
let B = null; // aktiver Kampf

const UI = {
  screen: $('#screen'), battle: $('#battle'), hand: $('#hand'), top: $('#topbar'),
  modal: $('#modal'), banner: $('#banner'), cine: $('#cine'), toast: $('#toast'), tip: $('#tip'),
};

/* ---------- Speichern ---------- */
const SAVE_KEY = 'epochenbruch.run.v1';
function save() {
  if (!G.run) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.run)); } catch (e) { /* egal */ }
}
function loadSave() {
  try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; }
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* egal */ } }

const hasRelic = id => !!(G.run && G.run.relics.includes(id));
const curEp = () => (G.run && G.run.ep) || 'fantasy';
const actIdx = () => EP_INDEX(curEp());

/* Ausrüstung */
function gearItem(slot) { const id = G.run && G.run.gear && G.run.gear[slot]; return id ? ITEMS[id] : null; }
function gearMech(slot) { const it = gearItem(slot); return it ? it.mech : null; }
function gearVis(slot) { const it = gearItem(slot); return it ? it.vis : null; }
const hasGear = mech => gearMech('weapon') === mech || gearMech('armor') === mech;
const curCls = () => (G.run && G.run.cls) || 'vorhut';
/* Gestalt der aktuellen Klasse in der aktuellen Epoche */
function curForm() {
  const ep = EP(curEp());
  const c = curCls();
  if (c === 'vorhut' || !CLASS_FORMS[c]) return Object.assign({ cls: 'vorhut' }, ep);
  return Object.assign({}, ep, CLASS_FORMS[c][actIdx()], { fig: c, cls: c });
}
function formOf(c, epId) {
  const ep = EP(epId);
  if (c === 'vorhut' || !CLASS_FORMS[c]) return Object.assign({ cls: 'vorhut' }, ep);
  return Object.assign({}, ep, CLASS_FORMS[c][EP_INDEX(epId)], { fig: c, cls: c });
}
function playerStyle() {
  if (curCls() === 'vorhut' && gearVis('weapon') === 'sledge') return 'melee';
  return curForm().style;
}
function equip(id) {
  const r = G.run, it = ITEMS[id];
  const old = r.gear[it.slot];
  if (old && ITEMS[old].mech === 'a_hp') { r.maxHp -= 15; r.hp = Math.min(r.hp, r.maxHp); }
  r.gear[it.slot] = id;
  if (it.mech === 'a_hp') { r.maxHp += 15; r.hp += 15; }
  return old;
}
const MECH_ICON = { w_dmg: '🔥', w_charge: '⚡', w_open: '💥', a_hp: '🛡️', a_thorns: '🌵', a_block: '🔰' };
function itemInfo(id) {
  const it = ITEMS[id], c = curCls();
  let name = it.name, icon = it.icon;
  if (c !== 'vorhut' && GEAR_NOUN[c]) {
    name = GEAR_PREFIX[it.mech] + GEAR_NOUN[c][it.slot][EP_INDEX(it.ep)];
    icon = MECH_ICON[it.mech];
  }
  return { name, icon, desc: GEAR_MECH[it.mech], slot: it.slot === 'weapon' ? 'Waffe' : 'Rüstung' };
}

/* Relikte in der Gestalt der aktuellen Epoche */
function relicInfo(id, ep = curEp()) {
  const base = RELICS[id];
  const f = RELIC_FLAVOR[ep] && RELIC_FLAVOR[ep][id];
  return { name: f ? f[0] : base.name, icon: f ? f[1] : base.icon, desc: base.desc };
}

/* ---------- Karten-Helfer ---------- */
const SCALED = ['dmg', 'blk', 'thorns', 'plated', 'per', 'burn', 'poison', 'mark'];
function cardVals(ci) {
  const d = CARDS[ci.id];
  const v = Object.assign({}, d.v, ci.up ? d.up : {});
  const k = EP_SCALE[actIdx()];
  if (k !== 1) for (const key of SCALED) if (typeof v[key] === 'number') v[key] = Math.round(v[key] * k);
  if (ci.bonus && typeof v.dmg === 'number') v.dmg += ci.bonus;
  return v;
}
function cardName(ci) {
  const f = CARD_FLAVOR[curEp()] && CARD_FLAVOR[curEp()][ci.id];
  return f ? f[0] : CARDS[ci.id].name;
}
function cardArt(ci) {
  const f = CARD_FLAVOR[curEp()] && CARD_FLAVOR[curEp()][ci.id];
  return ART[(f && f[1]) || CARDS[ci.id].art] || '';
}
function atkBonus() { return hasGear('w_dmg') ? 3 : 0; }
function cardCost(ci) {
  if (CARDS[ci.id].unplayable) return 0;
  if (B && B.freeTurn && !CARDS[ci.id].echo) return 0;
  const v = cardVals(ci);
  return v.cost !== undefined ? v.cost : CARDS[ci.id].cost;
}
function calcDmg(base, src, tgt) {
  let d = base + ((src && src.st.str) || 0) + ((tgt && !tgt.isPlayer && tgt.st.mark) || 0);
  if (src && src.st.weak > 0) d *= 0.75;
  if (tgt && tgt.st.vuln > 0) d *= 1.5;
  return Math.max(0, Math.floor(d));
}
function cardText(ci, battle) {
  const d = CARDS[ci.id];
  const v = cardVals(ci);
  return d.text.replace(/\{(\w+)\}/g, (m, k) => {
    if (k === 'dmg') {
      if (battle && B) {
        const val = calcDmg(v.dmg + atkBonus(), B.player, null);
        const cls = val > v.dmg ? 'buffed' : val < v.dmg ? 'nerfed' : '';
        return `<b class="${cls}">${val}</b>`;
      }
      return `<b class="${atkBonus() ? 'buffed' : ''}">${v.dmg + atkBonus()}</b>`;
    }
    if (k === 'block') return battle && B ? `<b>${B.player.block}</b>` : 'X';
    return `<b>${v[k]}</b>`;
  });
}
function cardEl(ci, opts = {}) {
  const d = CARDS[ci.id];
  const div = document.createElement('div');
  div.className = `card t-${d.type} r-${d.rar} ep-${curEp()}${ci.up ? ' up' : ''}`;
  div.innerHTML = `
    ${d.rar === 'legend' ? '<div class="c-legglow"></div>' : ci.up ? '<div class="c-upglow"></div>' : ''}
    <div class="c-frame"></div>
    <div class="c-cost">${d.unplayable ? '–' : cardCost(ci)}</div>
    <div class="c-name">${cardName(ci)}${ci.up ? '+' : ''}</div>
    <div class="c-art">${ci.up ? '<div class="c-rays"></div>' : ''}<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${cardArt(ci)}</svg></div>
    ${ci.up ? '<div class="c-upbadge">▲</div><i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i>' : ''}
    <div class="c-type">${TYPE_LABEL[d.type]}${d.ex ? ' · Verbr.' : ''}</div>
    <div class="c-text"><span>${cardText(ci, opts.battle)}</span></div>`;
  return div;
}
function refreshCardEl(div, ci) {
  const t = div.querySelector('.c-text');
  if (t) t.innerHTML = `<span>${cardText(ci, true)}</span>`;
  const c = div.querySelector('.c-cost');
  if (c) c.textContent = CARDS[ci.id].unplayable ? '–' : cardCost(ci);
}

/* ---------- Overlays ---------- */
let toastTimer = null;
function toast(msg, ms = 1600) {
  UI.toast.textContent = msg;
  UI.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => UI.toast.classList.remove('show'), ms);
}
async function banner(text, sub = '', ms = 1100, cls = '') {
  UI.banner.className = 'banner ' + cls;
  UI.banner.innerHTML = `<div class="b-main">${text}</div>${sub ? `<div class="b-sub">${sub}</div>` : ''}`;
  void UI.banner.offsetWidth;
  UI.banner.classList.add('show');
  await wait(ms);
  UI.banner.classList.remove('show');
  await wait(250);
}
function showCine(text, sub = '') {
  UI.cine.innerHTML = `<div class="ci-main${text.length > 12 ? ' long' : ''}" data-t="${text}">${text}</div>${sub ? `<div class="ci-sub">${sub}</div>` : ''}`;
  UI.cine.className = 'cine';
  void UI.cine.offsetWidth;
  UI.cine.classList.add('show');
}
function hideCine() { UI.cine.classList.remove('show'); UI.cine.classList.add('out'); }

function modal(html, buttons = [], opts = {}) {
  return new Promise(res => {
    UI.modal.innerHTML = `<div class="m-box ${opts.wide ? 'wide' : ''}"><div class="m-body">${html}</div><div class="m-btns"></div></div>`;
    const bw = UI.modal.querySelector('.m-btns');
    buttons.forEach(b => {
      const el = document.createElement('button');
      el.className = 'btn ' + (b.cls || '');
      el.textContent = b.label;
      el.onclick = () => { closeModal(); res(b.value); };
      bw.appendChild(el);
    });
    UI.modal.classList.add('show');
    if (opts.onMount) opts.onMount(UI.modal.querySelector('.m-body'), v => { closeModal(); res(v); });
  });
}
function closeModal() { UI.modal.classList.remove('show'); UI.modal.innerHTML = ''; }

/* Kartenauswahl im Modal (Schmieden, Entfernen, Deck ansehen) */
function pickCardModal(title, cards, opts = {}) {
  return new Promise(res => {
    const html = `<h2>${title}</h2>${opts.sub ? `<p class="muted">${opts.sub}</p>` : ''}<div class="card-grid"></div>`;
    modal(html, [{ label: opts.cancel || 'Zurück', value: null, cls: 'ghost' }], {
      wide: true,
      onMount(body, done) {
        const grid = body.querySelector('.card-grid');
        if (!cards.length) grid.innerHTML = '<p class="muted">Keine passenden Karten.</p>';
        cards.forEach(ci => {
          const showCi = opts.preview ? Object.assign({}, ci, { up: true }) : ci;
          const el = cardEl(showCi);
          el.classList.add('mini');
          if (opts.pickable !== false) el.onclick = () => done(ci);
          grid.appendChild(el);
        });
      },
    }).then(res);
  });
}

/* ---------- Topbar ---------- */
function renderTop() {
  const r = G.run;
  if (!r) { UI.top.classList.add('hidden'); return; }
  UI.top.classList.remove('hidden');
  UI.top.innerHTML = `
    <div class="tb-stat hp">❤ <b>${r.hp}</b><small>/${r.maxHp}</small></div>
    <div class="tb-stat gold">🪙 <b>${r.gold}</b></div>
    <div class="tb-stat floor"><span style="color:${EP(r.ep).color}">${EP(r.ep).name}</span> · <b>${r.floor}</b>/9</div>
    <div class="tb-relics">${['weapon', 'armor'].filter(sl => r.gear[sl]).map(sl => `<span class="gear" data-g="${r.gear[sl]}">${itemInfo(r.gear[sl]).icon}</span>`).join('')}${r.relics.map(id => `<span class="relic" data-r="${id}">${relicInfo(id).icon}</span>`).join('')}</div>
    <button class="tb-deck" id="tb-deck">🂠 ${r.deck.length}</button>`;
  UI.top.querySelectorAll('.relic').forEach(el => {
    el.onclick = () => { const R = relicInfo(el.dataset.r); toast(`${R.icon} ${R.name}: ${R.desc}`, 2600); };
  });
  UI.top.querySelectorAll('.gear').forEach(el => {
    el.onclick = () => { const I = itemInfo(el.dataset.g); toast(`${I.icon} ${I.name} (${I.slot}): ${I.desc}`, 2800); };
  });
  $('#tb-deck').onclick = () => {
    const sorted = r.deck.slice().sort((a, b) => a.id.localeCompare(b.id));
    pickCardModal(`Dein Deck (${r.deck.length})`, sorted, { pickable: false, cancel: 'Schließen' });
  };
}

function setScreen(html, cls = '') {
  UI.screen.className = 'screen ' + cls;
  UI.screen.innerHTML = html;
  UI.screen.scrollTop = 0;
}
function clearScreen() { UI.screen.className = 'screen hidden'; UI.screen.innerHTML = ''; }
