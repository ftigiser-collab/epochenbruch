'use strict';
/* =========================================================
   EPOCHENBRUCH – Kampfsystem
   ========================================================= */

const SPECIAL_PER_CARD = 14;
const FIN_PER_DMG = 1;
const FIN_PER_HPLOSS = 0.7;

/* ---------- Aufbau ---------- */
async function startBattle(kind) {
  const r = G.run;
  const E = ENCOUNTERS[r.ep] || ENCOUNTERS.fantasy;
  const pool = kind === 'boss' ? (r.bossId && ENEMIES[r.bossId] ? [[r.bossId]] : E.boss) : kind === 'mini' ? (E.mini || E.elite) : kind === 'elite' ? E.elite : (r.floor <= 2 ? E.easy : E.normal);
  const enc = pick(pool);
  const ep = curForm();
  clearScreen();
  FX.clear();
  FX.hooks.beforeEntities = null;
  FX.setScene(kind === 'boss' ? ep.bossScene : ep.scene);

  const pEnt = { fig: ep.fig, ep: r.ep, gearMechW: gearMech('weapon'), gearMechA: gearMech('armor'), x: 0, y: 0, s: 1, face: 1, z: 2, ox: -220, oy: 0, sword: 0.35, swordGlow: 0, shieldGlow: 0, lean: 0, shadowW: 22, gearW: gearVis('weapon'), gearA: gearVis('armor') };
  B = {
    kind, turn: 0, energy: 3, maxEnergy: 3, special: 0, fin: 0, finUsed: false, cardsThisTurn: 0, turnFirst: true, ep,
    draw: [], hand: [], disc: [], exhaust: [], busy: true, over: false, firstAtk: true,
    selected: null, targeting: null, hover: null,
    player: { hp: r.hp, maxHp: r.maxHp, block: 0, st: {}, ent: pEnt, ghost: r.hp, isPlayer: true },
    enemies: enc.map((id, i) => {
      const def = ENEMIES[id];
      const hp = randInt(def.hp[0], def.hp[1]);
      return {
        id, def, hp, maxHp: hp, block: 0, st: {}, n: 0, intent: null, dead: false, ghost: hp,
        ent: { fig: def.fig, x: 0, y: 0, s: 1, face: -1, z: 1, ox: 240, oy: 0, seed: i * 1.7, shadowW: def.w, alpha: 1 },
      };
    }),
  };
  FX.S.entities = [pEnt, ...B.enemies.map(e => e.ent)];
  layoutBattle();

  B.draw = shuffle(r.deck.map(c => ({ id: c.id, up: c.up, upv: c.upv, uid: uid() })));
  if (hasRelic('ankerkette')) B.player.block = 10;
  if (hasRelic('kriegsbanner')) B.player.st.str = 1;
  if (hasRelic('funkenrune')) B.fin = 30;
  if (hasGear('a_thorns')) B.player.st.thorns = 3;
  if (hasGear('a_block')) B.player.block += 10;
  $('#btn-special .lbl').textContent = ep.special.name;
  $('#btn-finisher .lbl').textContent = ep.finisher.name;

  UI.hand.innerHTML = '';
  UI.battle.classList.remove('hidden', 'cine');
  renderTop();
  updateBattleUI();

  // Einmarsch
  FX.tween(pEnt, { ox: 0 }, 650, 'out');
  B.enemies.forEach((e, i) => setTimeout(() => FX.tween(e.ent, { ox: 0 }, 600, 'out'), 120 + i * 120));
  const names = [...new Set(B.enemies.map(e => e.def.name))].join(' · ');
  const title = kind === 'boss' ? 'BOSS' : kind === 'elite' ? 'ELITE' : `Etage ${r.floor}`;
  battleSetup(kind);
  if (kind === 'boss' || kind === 'mini') await bossIntro(kind);
  else await banner(title, names, 1000, kind);
  if (kind === 'boss') { FX.shake(0.4); FX.light(B.enemies[0].ent.x, B.enemies[0].ent.y - 80 * FX.S.u, { r: 260, color: B.enemies[0].def.color, life: 1.2 }); }
  planIntents();
  await startTurn();
}

function layoutBattle() {
  if (!B) return;
  const S = FX.S;
  B.player.ent.x = S.W * 0.2;
  B.player.ent.y = S.groundY;
  const n = B.enemies.length;
  const xs = n === 1 ? [0.7] : n === 2 ? [0.58, 0.83] : [0.5, 0.69, 0.88];
  B.enemies.forEach((e, i) => {
    e.ent.x = S.W * xs[i];
    e.ent.y = S.groundY + (n === 3 && i === 1 ? 6 * S.u : 0);
    const sc = n === 3 ? 0.86 : 1;
    e.ent.s = sc;
  });
  layoutHand();
}
FX.hooks.resize = () => { layoutBattle(); };

const alive = () => (B ? B.enemies.filter(e => !e.dead) : []);

function planIntents() {
  for (const e of alive()) e.intent = e.def.ai(e, e.n++, B);
}

/* ---------- Zugablauf ---------- */
async function startTurn() {
  if (!B || B.over) return;
  B.turn++;
  const p = B.player;
  if (p.st.retain > 0) p.st.retain--;
  else if (!p.st.barricade && B.turn > 1) p.block = anom('stillstand') ? Math.floor(p.block / 2) : 0;
  B.energy = B.maxEnergy;
  if (p.st.energized) { B.energy += p.st.energized; p.st.energized = 0; }
  B.cardsThisTurn = 0;
  B.turnFirst = true;
  B.freeTurn = false;
  if (p.st.eagle) p.st.focus = (p.st.focus || 0) + p.st.eagle;
  if (p.st.pyre && B.turn > 0) api.statusAll('burn', p.st.pyre);
  if (p.st.plague && B.turn > 0) api.statusAll('poison', p.st.plague);
  if (p.st.plated) { p.block += p.st.plated; blockFx(p.st.plated, true); }
  updateBattleUI();
  bannerTurn('Dein Zug');
  if (anom('zerfall') && B.turn > 1) { if (await zerfallTick()) return; }
  let n = 5 + (anom('hast') ? 1 : 0);
  if (B.turn === 1 && hasRelic('sanduhr')) n += 2;
  await drawCards(n);
  B.busy = false;
  updateBattleUI();
}

function bannerTurn(t) {
  const el = $('#turnflag');
  el.textContent = t;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
}

async function endTurn() {
  if (!B || B.busy || B.over) return;
  B.busy = true;
  deselect();
  updateBattleUI();
  const vir = B.hand.filter(c => c.id === 'virus').length;
  if (vir) { await api.loseHp(2 * vir); FX.text(pe().x, pe().y - 140 * FX.S.u, `Virus −${2 * vir}`, { color: '#4ff0ff', size: 15 }); }
  if (B.player.st.chrono && B.cardsThisTurn > 0) {
    const n = Math.round(3 * B.player.st.chrono * B.cardsThisTurn * EP_SCALE[actIdx()]);
    B.player.block += n;
    await blockFx(n);
  }
  // Hand ablegen
  const S = FX.S;
  const hand = B.hand.slice();
  B.hand = [];
  hand.forEach((ci, i) => {
    B.disc.push(ci);
    const el = ci.el;
    if (!el) return;
    el.style.transition = 'transform .32s ease-in, opacity .32s';
    el.style.transitionDelay = (i * 0.03) + 's';
    el.style.transform = `translate(${S.W - 40}px, 120px) scale(.25) rotate(25deg)`;
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 450 + i * 30);
  });
  tick(B.player.st, 'weak'); tick(B.player.st, 'vuln');
  updateBattleUI();
  await wait(400);
  bannerTurn('Gegnerzug');
  await wait(450);
  await enemyTurn();
  if (!B || B.over) return;
  if (!alive().length) { await checkVictory(); return; }
  planIntents();
  await startTurn();
}

function tick(st, k) { if (st[k] > 0) st[k]--; }

async function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (B.over) return;
    if (B.hand.length >= 10) { toast('Hand voll'); break; }
    if (!B.draw.length) {
      if (!B.disc.length) break;
      B.draw = shuffle(B.disc);
      B.disc = [];
      toast('Ablagestapel neu gemischt', 1000);
    }
    const ci = B.draw.pop();
    B.hand.push(ci);
    makeHandCard(ci);
    layoutHand();
    updateBattleUI();
    await wait(85);
  }
}

/* ---------- Hand-UI ---------- */
function cardSize() {
  const W = window.innerWidth;
  const cw = Math.round(Math.min(112, W / 3.8));
  return { cw, ch: Math.round(cw * 1.4) };
}

function makeHandCard(ci) {
  const el = cardEl(ci, { battle: true });
  ci.el = el;
  el.style.transition = 'none';
  el.style.transform = `translate(-40px, 160px) scale(.3) rotate(-30deg)`;
  el.style.opacity = '0';
  UI.hand.appendChild(el);
  void el.offsetWidth;
  el.style.transition = '';
  el.style.opacity = '1';
  bindCardInput(el, ci);
}

function layoutHand() {
  if (!B) return;
  const { cw, ch } = cardSize();
  document.documentElement.style.setProperty('--cw', cw + 'px');
  document.documentElement.style.setProperty('--ch', ch + 'px');
  const W = window.innerWidth;
  const n = B.hand.length;
  const spacing = n > 1 ? Math.min(cw * 0.8, (W - cw - 20) / (n - 1)) : 0;
  const total = spacing * (n - 1);
  const x0 = W / 2 - total / 2 - cw / 2;
  B.hand.forEach((ci, i) => {
    if (!ci.el || ci.dragging) return;
    const off = i - (n - 1) / 2;
    const sel = B.selected === ci;
    const x = x0 + i * spacing;
    const y = (sel ? -46 : Math.abs(off) * Math.abs(off) * 2.6);
    const rot = sel ? 0 : off * 4;
    ci.el.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${sel ? 1.12 : 1})`;
    ci.el.style.zIndex = sel ? 50 : i + 1;
    ci.el.classList.toggle('sel', sel);
  });
}

function deselect() {
  if (!B) return;
  B.selected = null;
  B.targeting = null;
  B.hover = null;
  $('#btn-special').classList.remove('arming');
  layoutHand();
}

function handTop() { return UI.hand.getBoundingClientRect().top; }

function enemyAt(x, y) {
  const u = FX.S.u;
  let best = null, bd = 1e9;
  for (const e of alive()) {
    const s = e.ent.s;
    const w = Math.max(e.def.w, 28) * u * s + 14 * u;
    const top = e.ent.y - e.def.h * u * s - 40 * u;
    const bot = e.ent.y + 34 * u;
    if (x > e.ent.x - w && x < e.ent.x + w && y > top && y < bot) {
      const d = Math.abs(x - e.ent.x);
      if (d < bd) { bd = d; best = e; }
    }
  }
  return best;
}

function bindCardInput(el, ci) {
  let sx = 0, sy = 0, dragging = false, pid = null, grabX = 0, grabY = 0;
  el.addEventListener('pointerdown', ev => {
    if (!B || B.busy || B.over) return;
    pid = ev.pointerId;
    el.setPointerCapture(pid);
    sx = ev.clientX; sy = ev.clientY;
    dragging = false;
    const r = el.getBoundingClientRect();
    grabX = ev.clientX - r.left; grabY = ev.clientY - r.top;
  });
  el.addEventListener('pointermove', ev => {
    if (pid !== ev.pointerId || !B || B.busy) return;
    const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (!dragging && Math.hypot(dx, dy) > 12) {
      dragging = true;
      ci.dragging = true;
      B.selected = ci;
      layoutHand();
      el.style.transition = 'none';
      el.style.zIndex = 99;
      el.classList.add('drag');
    }
    if (dragging) {
      const hr = UI.hand.getBoundingClientRect();
      const { cw, ch } = cardSize();
      const x = ev.clientX - hr.left - cw / 2;
      const y = ev.clientY - hr.top - ch * 0.6;
      el.style.transform = `translate(${x}px, ${y}px) scale(1.05)`;
      const d = CARDS[ci.id];
      B.hover = d.tgt ? enemyAt(ev.clientX, ev.clientY) : null;
      el.classList.toggle('armed', ev.clientY < handTop() - 30);
    }
  });
  const up = async ev => {
    if (pid !== ev.pointerId) return;
    pid = null;
    if (!B) return;
    if (dragging) {
      dragging = false;
      ci.dragging = false;
      el.classList.remove('drag', 'armed');
      el.style.transition = '';
      const d = CARDS[ci.id];
      const above = ev.clientY < handTop() - 30;
      let target = null;
      if (above) {
        if (d.tgt) {
          target = enemyAt(ev.clientX, ev.clientY);
          if (!target && alive().length === 1) target = alive()[0];
        }
        if (!d.tgt || target) { B.hover = null; const ok = await playCard(ci, target); if (!ok && B) { B.selected = null; layoutHand(); } return; }
      }
      B.hover = null;
      B.selected = null;
      layoutHand();
      return;
    }
    // Tippen
    onCardTap(ci);
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', ev => {
    if (pid !== ev.pointerId) return;
    pid = null; dragging = false; ci.dragging = false;
    el.classList.remove('drag', 'armed'); el.style.transition = '';
    if (B) { B.hover = null; layoutHand(); }
  });
}

function onCardTap(ci) {
  if (!B || B.busy || B.over) return;
  const d = CARDS[ci.id];
  if (d.unplayable) { toast(`${d.name}: unspielbar`); nudge(ci.el); return; }
  if (B.selected === ci) {
    if (!d.tgt || alive().length === 1) { playCard(ci, d.tgt ? alive()[0] : null); return; }
    deselect();
    return;
  }
  if (cardCost(ci) > B.energy) { toast('Nicht genug Energie'); nudge(ci.el); return; }
  B.selected = ci;
  B.targeting = d.tgt ? 'card' : null;
  $('#btn-special').classList.remove('arming');
  layoutHand();
  if (d.tgt && alive().length > 1) toast('Ziel antippen', 1000);
}

function nudge(el) {
  if (!el) return;
  el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge');
}

/* Tippen aufs Schlachtfeld */
document.getElementById('stage').addEventListener('pointerdown', ev => {
  if (!B || B.over) return;
  const e = enemyAt(ev.clientX, ev.clientY);
  if (B.busy) return;
  if (B.targeting === 'special') {
    if (e) { doSpecial(e); } else { deselect(); }
    return;
  }
  if (B.selected) {
    const d = CARDS[B.selected.id];
    if (d.tgt) { if (e) playCard(B.selected, e); else deselect(); }
    else if (ev.clientY < handTop() - 20) playCard(B.selected, null);
    return;
  }
  if (e) showEnemyTip(e);
  else if (Math.abs(ev.clientX - B.player.ent.x) < 40 * FX.S.u && ev.clientY < FX.S.groundY + 30 && ev.clientY > FX.S.groundY - 110 * FX.S.u) showPlayerTip();
});

function statusList(st) {
  return Object.keys(st).filter(k => st[k] > 0 && STATUS[k]).map(k => `<span class="st" style="--c:${STATUS[k].color}">${STATUS[k].name} ${k === 'barricade' ? '' : st[k]}</span> <small>${STATUS[k].desc}</small>`).join('<br>');
}
function intentText(e) {
  const m = e.intent;
  if (!m) return '';
  const parts = [];
  if (m.dmg) parts.push(`greift an: ${calcDmg(m.dmg, e, B.player)}${m.hits > 1 ? ' × ' + m.hits : ''} Schaden`);
  if (m.blk) parts.push(`+${m.blk} Block`);
  if (m.str) parts.push(`+${m.str} Stärke`);
  if (m.weak) parts.push(`${m.weak} Schwäche auf dich`);
  if (m.vuln) parts.push(`${m.vuln} Verwundbar auf dich`);
  if (m.heal) parts.push(`heilt ${m.heal}`);
  return `<b>${m.name}</b>: ${parts.join(', ')}`;
}
let tipTimer = null;
function showTip(html) {
  UI.tip.innerHTML = html;
  UI.tip.classList.add('show');
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => UI.tip.classList.remove('show'), 3800);
}
function showEnemyTip(e) {
  showTip(`<div class="tip-h">${e.def.name} <small>${e.hp}/${e.maxHp} LP${e.block ? ' · ' + e.block + ' Block' : ''}</small></div><div>${intentText(e)}</div>${statusList(e.st) ? '<div class="tip-st">' + statusList(e.st) + '</div>' : ''}`);
}
function showPlayerTip() {
  const p = B.player;
  showTip(`<div class="tip-h">${CLASSES[G.run.cls].name} · ${B.ep.form} <small>${p.hp}/${p.maxHp} LP${p.block ? ' · ' + p.block + ' Block' : ''}</small></div>${statusList(p.st) || '<small>Keine Effekte</small>'}`);
}

/* ---------- Kampf-UI ---------- */
function updateBattleUI() {
  if (!B) return;
  $('#en-val').textContent = B.energy;
  $('#en-max').textContent = '/' + B.maxEnergy;
  $('#energy').classList.toggle('empty', B.energy === 0);
  $('#pile-draw').textContent = B.draw.length;
  $('#pile-disc').textContent = B.disc.length;
  const sp = Math.min(100, B.special), fin = Math.min(100, B.fin);
  const bs = $('#btn-special'), bf = $('#btn-finisher');
  bs.style.setProperty('--p', sp + '%');
  bf.style.setProperty('--p', fin + '%');
  bs.classList.toggle('ready', sp >= 100 && !B.busy);
  bf.classList.toggle('ready', fin >= 100 && !B.finUsed && !B.busy);
  bf.classList.toggle('used', B.finUsed);
  bf.querySelector('.pct').textContent = B.finUsed ? 'verbraucht' : Math.floor(fin) + '%';
  bs.querySelector('.pct').textContent = Math.floor(sp) + '%';
  $('#btn-end').disabled = B.busy;
  for (const ci of B.hand) {
    if (!ci.el) continue;
    ci.el.classList.toggle('dim', cardCost(ci) > B.energy || !!CARDS[ci.id].unplayable);
    refreshCardEl(ci.el, ci);
  }
  if (G.run) {
    const hpEl = UI.top.querySelector('.hp b');
    if (hpEl) hpEl.textContent = B.player.hp;
  }
}

/* Lebensbalken, Absichten, Status – auf dem Canvas */
FX.hooks.overlay = (c, S) => {
  if (!B) return;
  const a = 1 - Math.min(1, S.dim * 1.6);
  if (a <= 0.02) return;
  c.save();
  c.globalAlpha = a;
  const u = S.u;
  // Zielmarkierung
  const tgtMode = (B.selected && CARDS[B.selected.id].tgt) || B.targeting === 'special';
  for (const e of alive()) {
    const x = e.ent.x + e.ent.ox, y = e.ent.y;
    if (tgtMode) {
      const hot = B.hover === e;
      const pulse = 0.5 + Math.sin(S.t * 6) * 0.25;
      c.strokeStyle = hot ? '#ff5a4a' : `rgba(255,120,90,${pulse * 0.6})`;
      c.lineWidth = hot ? 3 : 1.6;
      c.beginPath(); c.ellipse(x, y + 2 * u, (e.def.w + 12) * u * e.ent.s, 9 * u, 0, 0, Math.PI * 2); c.stroke();
      if (hot) {
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = a * 0.5;
        const r = 70 * u;
        c.drawImage(FX.glow('#ff4a3a'), x - r, y - r * 0.4, r * 2, r * 0.8);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = a;
      }
    }
    drawBar(c, x, y + 14 * u, (alive().length >= 3 ? 52 : 64) * u, e, '#d83a3a');
    drawStatuses(c, x, y + 47 * u, e.st, u);
    drawIntent(c, e, x, y - e.def.h * u * e.ent.s - 26 * u, u, S.t);
  }
  const p = B.player;
  drawBar(c, p.ent.x + p.ent.ox, p.ent.y + 14 * u, 70 * u, p, '#3ac46a');
  drawStatuses(c, p.ent.x + p.ent.ox, p.ent.y + 32 * u, p.st, u);
  c.restore();
};

function drawBar(c, x, y, w, o, color) {
  const u = FX.S.u;
  const h = 9 * u;
  o.ghost = o.ghost === undefined ? o.hp : FX.lerp(o.ghost, o.hp, 0.06);
  if (o.ghost < o.hp) o.ghost = o.hp;
  const k = Math.max(0, o.hp / o.maxHp), kg = Math.max(0, o.ghost / o.maxHp);
  c.fillStyle = 'rgba(0,0,0,0.7)';
  rr(c, x - w / 2 - 2, y - 2, w + 4, h + 4, 4); c.fill();
  c.fillStyle = '#ffffff';
  c.globalAlpha *= 0.65;
  rr(c, x - w / 2, y, w * kg, h, 3); c.fill();
  c.globalAlpha /= 0.65;
  const gr = c.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, o.block > 0 ? '#7fc8ff' : lighten(color));
  gr.addColorStop(1, o.block > 0 ? '#2f6aa8' : color);
  c.fillStyle = gr;
  rr(c, x - w / 2, y, w * k, h, 3); c.fill();
  c.font = `800 ${8.5 * u}px "Trebuchet MS", system-ui`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#fff';
  c.fillText(`${o.hp}/${o.maxHp}`, x, y + h / 2 + 0.5);
  if (o.block > 0) {
    const bx = x - w / 2 - 6 * u, by = y + h / 2;
    shieldIcon(c, bx, by, 9 * u, '#5fb0ff', '#dff0ff');
    c.font = `900 ${9 * u}px "Trebuchet MS", system-ui`;
    c.fillStyle = '#fff';
    c.fillText(o.block, bx, by + 0.5);
  }
}
function lighten(hex) {
  const [r, g, b] = FX.hexToRgb(hex);
  return `rgb(${Math.min(255, r + 70)},${Math.min(255, g + 70)},${Math.min(255, b + 70)})`;
}
function rr(c, x, y, w, h, r) {
  w = Math.max(0, w);
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}
function shieldIcon(c, x, y, s, fill, stroke) {
  c.beginPath();
  c.moveTo(x, y - s); c.lineTo(x + s * 0.9, y - s * 0.65); c.lineTo(x + s * 0.8, y + s * 0.2);
  c.quadraticCurveTo(x + s * 0.5, y + s * 0.8, x, y + s); c.quadraticCurveTo(x - s * 0.5, y + s * 0.8, x - s * 0.8, y + s * 0.2);
  c.lineTo(x - s * 0.9, y - s * 0.65); c.closePath();
  c.fillStyle = fill; c.fill();
  c.strokeStyle = stroke; c.lineWidth = 1.2; c.stroke();
}
function drawStatuses(c, x, y, st, u) {
  const keys = Object.keys(st).filter(k => st[k] > 0 && STATUS[k]);
  if (!keys.length) return;
  const w = 30 * u, gap = 3 * u;
  let sx = x - (keys.length * w + (keys.length - 1) * gap) / 2;
  c.font = `800 ${7.5 * u}px "Trebuchet MS", system-ui`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const k of keys) {
    const S = STATUS[k];
    c.fillStyle = 'rgba(0,0,0,0.75)';
    rr(c, sx, y, w, 12 * u, 6 * u); c.fill();
    c.strokeStyle = S.color; c.lineWidth = 1.2;
    rr(c, sx, y, w, 12 * u, 6 * u); c.stroke();
    c.fillStyle = S.color;
    c.fillText(k === 'barricade' ? S.short : `${S.short} ${st[k]}`, sx + w / 2, y + 6.5 * u);
    sx += w + gap;
  }
}
function drawIntent(c, e, x, y, u, t) {
  const m = e.intent;
  if (!m) return;
  y += Math.sin(t * 3 + e.ent.seed) * 2.5 * u;
  const icons = [];
  if (m.dmg) icons.push('atk');
  if (m.blk) icons.push('def');
  if (m.str || m.heal) icons.push('buff');
  if (m.weak || m.vuln || m.addCard) icons.push('debuff');
  if (m.blkAll && !m.blk) icons.push('def');
  if ((m.healAll || m.summon || m.steal || m.flee) && !m.str && !m.heal) icons.push('buff');
  const gap = 22 * u;
  let ix = x - (icons.length - 1) * gap / 2 - (m.dmg ? 8 * u : 0);
  for (const ic of icons) {
    c.save();
    c.translate(ix, y);
    c.globalCompositeOperation = 'lighter';
    const col = { atk: '#ff4a3a', def: '#4aa8ff', buff: '#ffb03a', debuff: '#b36bff' }[ic];
    const r = 22 * u;
    c.globalAlpha *= 0.55;
    c.drawImage(FX.glow(col), -r, -r, r * 2, r * 2);
    c.globalAlpha /= 0.55;
    c.globalCompositeOperation = 'source-over';
    const s = 8 * u;
    c.lineWidth = 1.6; c.lineJoin = 'round';
    if (ic === 'atk') {
      c.fillStyle = '#ffe0d8'; c.strokeStyle = '#ff6a50';
      c.beginPath(); c.moveTo(-s, s); c.lineTo(s * 0.7, -s * 0.7); c.lineTo(s, -s); c.lineTo(s * 0.8, -s * 0.5); c.lineTo(-s * 0.7, s * 1.1); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-s * 0.9, s * 0.3); c.lineTo(-s * 0.3, s * 0.9); c.stroke();
    } else if (ic === 'def') {
      shieldIcon(c, 0, 0, s, '#2f6aa8', '#bfe0ff');
    } else if (ic === 'buff') {
      c.fillStyle = '#ffd27a'; c.strokeStyle = '#fff2c0';
      c.beginPath(); c.moveTo(0, -s); c.lineTo(s, 0); c.lineTo(s * 0.35, 0); c.lineTo(s * 0.35, s); c.lineTo(-s * 0.35, s); c.lineTo(-s * 0.35, 0); c.lineTo(-s, 0); c.closePath(); c.fill(); c.stroke();
    } else {
      c.strokeStyle = '#e0c0ff'; c.lineWidth = 2;
      c.beginPath();
      for (let a = 0; a < Math.PI * 3.2; a += 0.2) { const rr2 = a / (Math.PI * 3.2) * s; c.lineTo(Math.cos(a + t * 3) * rr2, Math.sin(a + t * 3) * rr2); }
      c.stroke();
    }
    if (ic === 'atk') {
      const dmg = calcDmg(m.dmg, e, B.player);
      const txt = m.hits > 1 ? `${dmg}×${m.hits}` : `${dmg}`;
      c.font = `900 ${12 * u}px "Trebuchet MS", system-ui`;
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.lineWidth = 3; c.strokeStyle = '#000';
      c.strokeText(txt, s + 3 * u, 1);
      c.fillStyle = '#fff';
      c.fillText(txt, s + 3 * u, 1);
      ix += c.measureText(txt).width;
    }
    c.restore();
    ix += gap;
  }
}

/* ---------- Animationen: Spieler ---------- */
const pe = () => B.player.ent;
function hitPoint(e) {
  const u = FX.S.u;
  if (e.isPlayer) return { x: e.ent.x + e.ent.ox + 8 * u, y: e.ent.y + e.ent.oy - 50 * u };
  return { x: e.ent.x + e.ent.ox - 6 * u, y: e.ent.y + e.ent.oy - e.def.h * u * e.ent.s * (e.def.hy || 0.55) };
}

function weaponTip(len = 50) {
  const p = pe(), u = FX.S.u, a = p.sword;
  return { x: p.x + p.ox + (-6 + Math.sin(a) * len) * u, y: p.y + p.oy + (-58 - Math.cos(a) * len) * u };
}
async function gunShot(t, opts, k, pellets = 4) {
  const p = pe(), u = FX.S.u;
  if (k === 0) await FX.tween(p, { sword: 1.5, lean: -0.05 }, 110, 'out');
  const m = weaponTip(48), h = hitPoint(t);
  const col = opts.holy ? B.ep.fx : gearVis('weapon') === 'incendiary' ? '#ff8a3a' : (B.ep.proj || '#ffd27a');
  FX.light(m.x, m.y, { r: 90, color: '#ffcf6a', life: 0.15 });
  FX.burst(m.x, m.y, { n: 10, speed: 260, color: '#ffe0a0', angle: 0, spread: 0.5, grav: 0, life: 0.4 });
  FX.spawn({ x: m.x, y: m.y, life: 0.08, size: 14 * u, color: '#fff2c0', type: 'glow' });
  if (B.ep.form !== 'Waldläufer') FX.smoke(m.x, m.y, { n: 2, color: '#6a6060', alpha: 0.35 });
  FX.tween(p, { ox: p.ox - 6 * u }, 40).then(() => FX.tween(p, { ox: 0 }, 160));
  FX.shake(0.08);
  const shots = [];
  const spread = pellets > 1 ? 1 : 0.3;
  for (let i = 0; i < pellets; i++) shots.push(projectile(m.x, m.y, h.x + (Math.random() - 0.5) * 16 * u * spread, h.y + (Math.random() - 0.5) * 22 * u * spread, col, 80 + i * 15, pellets > 1 ? 2.2 : 3));
  await Promise.all(shots);
}
async function animStrike(t, opts, k) {
  const p = pe(), u = FX.S.u;
  const st = playerStyle();
  if (st === 'gun') { await gunShot(t, opts, k); return; }
  if (st === 'ranged') { await gunShot(t, opts, k, 1); return; }
  if (st === 'cast') { await castBolt(t, opts, k); return; }
  const dx = (t.ent.x - p.x) - (t.def.w * t.ent.s + 30) * u;
  if (k === 0) {
    FX.tween(p, { sword: -1.6, lean: -0.08 }, 120, 'out');
    await FX.tween(p, { ox: dx * 0.95 }, 190, 'in');
  } else {
    await FX.tween(p, { sword: -1.4 }, 90, 'out');
  }
  FX.tween(p, { sword: 2.3, lean: 0.14 }, 90, 'out');
  const h = hitPoint(t);
  const color = opts.holy ? B.ep.fx : opts.fx === 'bash' ? '#bfe0ff' : B.curUp ? '#b8ffcf' : '#ffffff';
  if (B.curUp) FX.burst(hitPoint(t).x, hitPoint(t).y, { n: 14, speed: 220, color: '#9cffb8', type: 'glow', grav: 0, size: 1.2 });
  if (opts.fx === 'bash') {
    FX.tween(p, { shieldGlow: 1 }, 60);
    FX.ring(h.x, h.y, { color: '#bfe0ff', grow: 380, life: 0.3, lw: 5 });
    setTimeout(() => FX.tween(p, { shieldGlow: 0 }, 300), 120);
  } else {
    FX.slash(h.x - 6 * u, h.y, { r: opts.heavy ? 58 : 44, color, w: opts.heavy ? 20 : 12, a0: -2.4 + (k % 2) * 0.4, a1: 1.0 });
  }
  await wait(60);
}
async function animReturn() {
  const p = pe();
  FX.tween(p, { sword: 0.35, lean: 0 }, 300, 'out');
  await FX.tween(p, { ox: 0 }, 280, 'out');
}

function impact(t, dmg, res, opts = {}) {
  const u = FX.S.u;
  const h = hitPoint(t);
  t.ent.flash = 1;
  const kb = Math.min(26, 8 + dmg * 0.6) * u * (t.isPlayer ? -1 : 1);
  FX.tween(t.ent, { ox: (t.ent.ox || 0) + kb }, 70, 'out').then(() => FX.tween(t.ent, { ox: 0 }, 260, 'out'));
  const heavy = opts.heavy || dmg >= 14;
  const col = t.isPlayer ? '#ff6a4a' : (opts.holy ? B.ep.fx : (B.curUp ? '#9cffb8' : '#ffd27a'));
  if (res.hpLoss > 0) {
    FX.burst(h.x, h.y, { n: heavy ? 34 : 18, speed: heavy ? 420 : 280, color: col, angle: t.isPlayer ? Math.PI : 0, spread: 1.1, grav: 500 * u });
    FX.burst(h.x, h.y, { n: 8, speed: 120, color: '#ffffff', type: 'glow', grav: 0, size: 1.4, life: 0.6 });
    FX.light(h.x, h.y, { r: heavy ? 150 : 90, color: col, life: 0.3 });
    FX.text(h.x, h.y - 18 * u, String(res.hpLoss), { color: t.isPlayer ? '#ff6a5a' : '#ffffff', size: heavy ? 34 : 26, big: heavy });
  }
  if (res.blocked > 0) {
    FX.burst(h.x, h.y, { n: 10, speed: 200, color: '#7fc8ff', angle: t.isPlayer ? Math.PI : 0, spread: 1 });
    FX.text(h.x + (t.isPlayer ? -30 : 30) * u, h.y - 4 * u, res.hpLoss ? `−${res.blocked}` : 'Geblockt', { color: '#8fd0ff', size: 16 });
    if (t.isPlayer) { const p = pe(); p.shieldGlow = 1; FX.tween(p, { shieldGlow: 0 }, 400); }
  }
  if (heavy) { FX.shake(0.38); FX.hitstop(70); FX.ring(h.x, h.y, { color: col, grow: 520, life: 0.35, lw: 6 }); }
  else FX.shake(0.14);
}

function damage(t, amount) {
  const a = Math.max(0, Math.floor(amount));
  const blocked = Math.min(t.block, a);
  t.block -= blocked;
  const hpLoss = a - blocked;
  t.hp = Math.max(0, t.hp - hpLoss);
  return { blocked, hpLoss };
}

function hitEnemy(t, dmg, opts = {}) {
  if (!B || !t || t.dead) return;
  const res = opts.pierce ? (() => { const a = Math.max(0, Math.floor(dmg)); t.hp = Math.max(0, t.hp - a); return { blocked: 0, hpLoss: a }; })() : damage(t, dmg);
  impact(t, dmg, res, opts);
  B.fin = Math.min(100, B.fin + dmg * FIN_PER_DMG);
  if (t.hp <= 0) killEnemy(t);
  updateBattleUI();
}

function killEnemy(e) {
  if (e.dead) return;
  e.dead = true;
  e.intent = null;
  const u = FX.S.u;
  const col = e.def.color;
  const ent = e.ent;
  setTimeout(() => {
    const h = e.def.h * u * ent.s;
    for (let i = 0; i < 70; i++) {
      FX.spawn({
        x: ent.x + ent.ox + FX.rnd(-e.def.w, e.def.w) * u * ent.s, y: ent.y - FX.rnd(0, h),
        vx: FX.rnd(-40, 80) * u, vy: FX.rnd(-160, -30) * u, life: FX.rnd(0.6, 1.4), size: FX.rnd(1.5, 3.5) * u,
        color: i % 3 ? col : '#ffffff', type: 'glow', drag: 1.2, grav: -40 * u,
      });
    }
    FX.smoke(ent.x, ent.y - h * 0.4, { n: 6, color: '#2a2030' });
    FX.light(ent.x, ent.y - h * 0.5, { r: 160, color: col, life: 0.6 });
    FX.tween(ent, { alpha: 0, sy: 0.6, sx: 1.25 }, 520, 'in').then(() => { ent.hidden = true; });
  }, 180);
}

async function blockFx(n, quiet) {
  const p = pe(), u = FX.S.u;
  const sx = p.x + p.ox + 17 * u, sy = p.y - 45 * u;
  p.shieldGlow = 1;
  FX.tween(p, { shieldGlow: 0 }, 650, 'in');
  FX.converge(sx, sy, { n: quiet ? 10 : 22, color: '#8fd0ff', radius: 0.7, home: 9, life: 0.45, stagger: 0.15 });
  FX.ring(sx, sy, { color: '#8fd0ff', grow: 160, life: 0.45, lw: 4, r0: 20 });
  FX.light(sx, sy, { r: 110, color: '#5fb0ff', life: 0.45 });
  FX.text(sx, sy - 34 * u, `+${n}`, { color: '#8fd0ff', size: 20 });
  await wait(quiet ? 0 : 260);
}

/* ---------- Karten-API (für CARDS[x].play) ---------- */
const api = {
  get player() { return B.player; },
  async hit(t, base, opts = {}) {
    if (!t || t.dead) return;
    const times = opts.times || 1;
    for (let k = 0; k < times; k++) {
      if (t.dead || B.over) break;
      let b = base + atkBonus();
      if (B.firstAtk && hasRelic('wetzstein')) { b += 8; B.firstAtk = false; FX.text(pe().x, pe().y - 110 * FX.S.u, `${relicInfo('wetzstein').name} +8`, { color: '#ffd27a', size: 14 }); }
      if (B.turnFirst && hasGear('w_open')) { b += 6; FX.text(pe().x, pe().y - 124 * FX.S.u, `${gearItem('weapon').name} +6`, { color: '#ffcf6a', size: 13 }); }
      B.turnFirst = false;
      let dmg = calcDmg(b, B.player, t);
      if (B.player.st.focus > 0) { dmg *= 2; B.player.st.focus--; FX.text(pe().x, pe().y - 112 * FX.S.u, 'Fokus ×2', { color: '#ffe7a0', size: 15 }); }
      await animStrike(t, opts, k);
      hitEnemy(t, dmg, opts);
      if (B.player.st.envenom && !t.dead) api.status(t, 'poison', B.player.st.envenom);
      await wait(times > 1 ? 70 : 90);
    }
    B.firstAtk = false;
    await animReturn();
  },
  async hitAll(base, opts = {}) {
    const p = pe(), u = FX.S.u, S = FX.S;
    const times = opts.times || 1;
    base += atkBonus();
    if (B.turnFirst && hasGear('w_open')) base += 6;
    B.turnFirst = false;
    if (B.player.st.focus > 0) { base *= 2; B.player.st.focus--; FX.text(pe().x, pe().y - 112 * FX.S.u, 'Fokus ×2', { color: '#ffe7a0', size: 15 }); }
    if (playerStyle() !== 'melee') {
      const stl = playerStyle();
      for (let k = 0; k < times; k++) {
        if (B.over || !alive().length) break;
        await Promise.all(alive().map((e, i) => stl === 'cast' ? castBolt(e, opts, k + i) : gunShot(e, opts, k + i, stl === 'gun' ? 3 : 1)));
        let b = base;
        if (B.firstAtk && hasRelic('wetzstein')) { b += 8; B.firstAtk = false; }
        for (const e of alive()) hitEnemy(e, calcDmg(b, B.player, e), opts);
        await wait(140);
      }
      B.firstAtk = false;
      await animReturn();
      return;
    }
    FX.tween(p, { sword: -1.8, lean: -0.1 }, 140, 'out');
    await FX.tween(p, { ox: S.W * 0.12 }, 200, 'in');
    for (let k = 0; k < times; k++) {
      if (B.over || !alive().length) break;
      await FX.tween(p, { sword: k % 2 ? -1.6 : 2.4 }, 110, 'out');
      const cx = (alive().reduce((s, e) => s + e.ent.x, 0) / alive().length);
      const col = opts.holy ? '#ffe7a0' : '#ffffff';
      FX.slash(cx, S.groundY - 40 * u, { r: S.W * 0.22 / u, color: col, w: 22, a0: k % 2 ? -0.3 : -2.9, a1: k % 2 ? -2.9 : -0.3, life: 0.32 });
      const ring = FX.spawn({ x: p.x + p.ox, y: S.groundY - 10 * u, type: 'ring', size: 20 * u, grow: 900 * u, life: 0.45, color: col, lw: 6 * u });
      ring.flat = 0.25;
      if (opts.holy) alive().forEach(e => FX.beam(e.ent.x, { y1: S.groundY, w: 22, life: 0.35 }));
      await wait(80);
      let b = base;
      if (B.firstAtk && hasRelic('wetzstein')) { b += 8; B.firstAtk = false; }
      for (const e of alive()) hitEnemy(e, calcDmg(b, B.player, e), opts);
      await wait(times > 1 ? 160 : 120);
    }
    B.firstAtk = false;
    await animReturn();
  },
  async block(n, quick) {
    B.player.block += n;
    await blockFx(n, quick);
    updateBattleUI();
  },
  status(t, k, n) {
    if (!t || t.dead) return;
    t.st[k] = (t.st[k] || 0) + n;
    const h = hitPoint(t), u = FX.S.u;
    const col = STATUS[k].color;
    FX.burst(h.x, h.y - 20 * u, { n: 14, speed: 90, color: col, type: 'glow', grav: 140 * u, size: 1.2 });
    FX.text(h.x, h.y - 50 * u, `${STATUS[k].name} ${n}`, { color: col, size: 15, vy: -40 });
    updateBattleUI();
  },
  statusAll(k, n) { for (const e of alive()) api.status(e, k, n); },
  async buff(k, n) {
    const p = pe(), u = FX.S.u;
    B.player.st[k] = (B.player.st[k] || 0) + n;
    const col = STATUS[k].color;
    for (let i = 0; i < 26; i++) {
      FX.spawn({ x: p.x + FX.rnd(-26, 26) * u, y: p.y - FX.rnd(0, 20) * u, vx: 0, vy: FX.rnd(-180, -80) * u, life: FX.rnd(0.6, 1.1), size: FX.rnd(2, 4) * u, color: col, type: 'glow', drag: 1, delay: FX.rnd(0, 0.25) });
    }
    FX.ring(p.x, p.y - 40 * u, { color: col, grow: 200, life: 0.5, lw: 4, r0: 10 });
    FX.light(p.x, p.y - 50 * u, { r: 140, color: col, life: 0.6 });
    FX.text(p.x, p.y - 112 * u, k === 'barricade' ? STATUS[k].name : `${STATUS[k].name} +${n}`, { color: col, size: 17 });
    p.swordGlow = 0.7; FX.tween(p, { swordGlow: 0 }, 700, 'in');
    updateBattleUI();
    await wait(420);
  },
  async shout(col = '#ffb060') {
    const p = pe(), u = FX.S.u;
    FX.ring(p.x + 10 * u, p.y - 76 * u, { color: col, grow: 260, life: 0.4, lw: 3 });
    setTimeout(() => FX.ring(p.x + 10 * u, p.y - 76 * u, { color: col, grow: 260, life: 0.4, lw: 3 }), 120);
    FX.tween(p, { lean: -0.1 }, 100).then(() => FX.tween(p, { lean: 0 }, 250));
    await wait(200);
  },
  async sigil() {
    const S = FX.S, u = S.u;
    for (const e of alive()) {
      const h = hitPoint(e);
      FX.halo({ x: h.x, y: h.y, r: 70, n: 10, color: '#c8b0ff', life: 0.7, spin: 1.5 });
      FX.ring(h.x, h.y, { color: '#c8b0ff', grow: 120, life: 0.5, r0: 30, lw: 3 });
    }
    await wait(250);
  },
  async draw(n) { await drawCards(n); },
  get cardsThisTurn() { return B.cardsThisTurn; },
  async hitRandom(base, times) {
    const p = pe(), u = FX.S.u;
    await FX.tween(p, { sword: 1.4 }, 120, 'out');
    for (let i = 0; i < times; i++) {
      const al = alive();
      if (!al.length || B.over) break;
      const t = pick(al);
      const m = weaponTip(46), h = hitPoint(t);
      FX.burst(m.x, m.y, { n: 6, speed: 200, color: '#ffcf6a', angle: 0, spread: 0.5, grav: 0, life: 0.3 });
      await projectile(m.x, m.y, h.x, h.y, '#ffcf6a', 110, 3);
      hitEnemy(t, calcDmg(base + atkBonus(), B.player, t), {});
      await wait(60);
    }
    B.turnFirst = false;
    await animReturn();
  },
  async grenade(base) {
    const p = pe(), u = FX.S.u, S = FX.S;
    const al = alive();
    if (!al.length) return;
    const cx = al.reduce((s2, e) => s2 + e.ent.x, 0) / al.length;
    FX.tween(p, { sword: -0.6 }, 140, 'out');
    await wait(140);
    // Bogenwurf
    const o = { k: 0 };
    const x0 = p.x + 10 * u, y0 = p.y - 80 * u, x1 = cx, y1 = S.groundY - 10 * u;
    const g = FX.spawn({ x: x0, y: y0, life: 1, size: 5 * u, color: '#c8d090', type: 'glow' });
    FX.tween(p, { sword: 0.35 }, 300);
    await new Promise(res => {
      const iv = setInterval(() => {
        const k = o.k;
        g.x = x0 + (x1 - x0) * k; g.y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 120 * u;
        FX.spawn({ x: g.x, y: g.y, life: 0.25, size: 2 * u, color: '#a0a080', type: 'glow' });
      }, 16);
      FX.tween(o, { k: 1 }, 420, 'lin').then(() => { clearInterval(iv); g.life = 0.01; res(); });
    });
    explosion(x1, y1, 1);
    for (const e of alive()) hitEnemy(e, calcDmg(base + atkBonus(), B.player, e), { heavy: true });
    B.turnFirst = false;
    await wait(250);
  },
  charge(n) {
    const mul = hasRelic('glutkern') ? 1.5 : 1;
    const before = B.special;
    B.special = Math.min(100, B.special + n * mul);
    if (before < 100 && B.special >= 100) specialReadyFx();
    updateBattleUI();
  },
  finCharge(n) { B.fin = Math.min(100, B.fin + n); updateBattleUI(); },
  gainEnergy(n) {
    B.energy += n;
    const r = $('#energy').getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 16, speed: 160, color: '#ffd27a', type: 'glow', grav: 0 });
    updateBattleUI();
  },
  async loseHp(n) {
    const p = B.player;
    p.hp = Math.max(1, p.hp - n);
    pe().flash = 1;
    FX.text(pe().x, pe().y - 60 * FX.S.u, `−${n}`, { color: '#ff6a5a', size: 22 });
    FX.burst(pe().x, pe().y - 50 * FX.S.u, { n: 14, speed: 160, color: '#ff4a4a' });
    updateBattleUI();
    await wait(200);
  },
};

function specialReadyFx() {
  const r = $('#btn-special').getBoundingClientRect();
  FX.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 24, speed: 200, color: '#7fc8ff', type: 'glow', grav: 0 });
}

/* ---------- Karte spielen ---------- */
async function playCard(ci, target) {
  if (!B || B.busy || B.over) return false;
  const d = CARDS[ci.id];
  if (d.unplayable) { toast(`${d.name}: unspielbar`); nudge(ci.el); return false; }
  const cost = cardCost(ci);
  if (cost > B.energy) { toast('Nicht genug Energie'); nudge(ci.el); deselect(); return false; }
  if (d.tgt && (!target || target.dead)) {
    target = alive().length === 1 ? alive()[0] : null;
    if (!target) return false;
  }
  B.busy = true;
  B.selected = null; B.targeting = null; B.hover = null;
  B.energy -= cost;
  const idx = B.hand.indexOf(ci);
  if (idx >= 0) B.hand.splice(idx, 1);
  // Karte fliegt ab
  const el = ci.el;
  ci.el = null;
  if (el) {
    const hr = UI.hand.getBoundingClientRect();
    const { cw, ch } = cardSize();
    const tx = (target ? target.ent.x : FX.S.W / 2) - hr.left - cw / 2;
    const ty = (target ? target.ent.y - 120 * FX.S.u : FX.S.groundY - 150 * FX.S.u) - hr.top - ch / 2;
    el.classList.add('played');
    el.style.transition = 'transform .28s cubic-bezier(.2,.7,.3,1), opacity .35s ease .12s';
    el.style.transform = `translate(${tx}px, ${ty}px) scale(.55) rotate(0deg)`;
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 420);
    const r = el.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 10, speed: 120, color: d.type === 'atk' ? '#ff8a6a' : d.type === 'power' ? '#ffd27a' : '#7fc8ff', type: 'glow', grav: 0 });
  }
  layoutHand();
  updateBattleUI();
  B.curUp = !!ci.up;
  if (ci.up) upgradePlayFx();
  if (d.rar === 'legend') legendPlayFx();
  B.playingPower = d.type === 'power';
  try {
    await d.play(api, target, cardVals(ci), ci);
  } catch (err) { console.error(err); }
  B.playingPower = false;
  if (!B) return true;
  if (d.type === 'power') { /* bleibt aktiv, Karte verschwindet */ }
  else if (d.ex) B.exhaust.push(ci);
  else if (d.echo && !B.over && B.hand.length < 10) {
    ci.bonus = (ci.bonus || 0) + 3;
    B.hand.push(ci);
    makeHandCard(ci);
    FX.text(pe().x, pe().y - 130 * FX.S.u, `${cardName(ci)} kehrt zurück (+3)`, { color: '#e0d0ff', size: 13 });
  } else B.disc.push(ci);
  if (d.type !== 'power' && !d.ex && ci.id !== 'zeitschleife') B.lastPlayed = ci;
  api.charge(SPECIAL_PER_CARD + (hasGear('w_charge') ? 6 : 0));
  B.cardsThisTurn++;
  B.curUp = false;
  B.busy = false;
  updateBattleUI();
  layoutHand();
  await checkVictory();
  return true;
}

/* ---------- Spezial: Schildbrecher ---------- */
async function onSpecialBtn() {
  if (!B || B.busy || B.over) return;
  if (B.special < 100) { toast(`Spezial lädt: ${Math.floor(B.special)} % · jede Karte +${SPECIAL_PER_CARD}`); return; }
  if (B.ep.special.aoe) { doSpecial(alive()[0]); return; }
  if (alive().length === 1) { doSpecial(alive()[0]); return; }
  if (B.targeting === 'special') { deselect(); return; }
  B.selected = null;
  B.targeting = 'special';
  layoutHand();
  $('#btn-special').classList.add('arming');
  toast(`Ziel für ${B.ep.special.name} antippen`, 1200);
}

async function doSpecial(t) {
  if (!B || B.busy || B.special < 100 || !t || t.dead) return;
  if (G.run.cls !== 'vorhut' && SPECIALS[G.run.cls]) {
    B.busy = true; B.special = 0; deselect(); updateBattleUI();
    showCine(B.ep.special.name.toUpperCase()); UI.cine.classList.add('small');
    try { await SPECIALS[G.run.cls](t); } catch (err) { console.error(err); }
    hideCine(); FX.S.dimTarget = 0; FX.slowmo(1);
    await animReturn();
    B.busy = false; updateBattleUI(); await checkVictory();
    return;
  }
  B.busy = true;
  B.special = 0;
  deselect();
  updateBattleUI();
  const p = pe(), u = FX.S.u, S = FX.S;
  const SC = B.ep.special.color;
  showCine(B.ep.special.name.toUpperCase());
  UI.cine.classList.add('small');
  FX.S.dimTarget = 0.35;
  // Aufladen
  FX.tween(p, { shieldGlow: 1, lean: -0.15 }, 240);
  FX.converge(p.x + 17 * u, p.y - 45 * u, { n: 26, color: SC, radius: 1, home: 7, life: 0.5, stagger: 0.2 });
  await FX.tween(p, { ox: -22 * u }, 260, 'out');
  // Ansturm mit Spur
  const dx = (t.ent.x - p.x) - (t.def.w * t.ent.s + 26) * u;
  const iv = setInterval(() => {
    FX.spawn({ x: p.x + p.ox + 10 * u, y: p.y - FX.rnd(10, 80) * u, vx: FX.rnd(-200, -80) * u, vy: 0, life: 0.35, size: FX.rnd(2, 4) * u, color: SC, type: B.ep.id === 'cyberpunk' ? 'square' : 'spark', drag: 3, rot: Math.random() * 3 });
  }, 16);
  await FX.tween(p, { ox: dx, lean: 0.12 }, 150, 'in');
  clearInterval(iv);
  // Einschlag
  const h = hitPoint(t);
  FX.hitstop(110);
  FX.flash(0.4, '200,230,255');
  FX.shake(0.65);
  FX.ring(h.x, h.y, { color: '#ffffff', grow: 700, life: 0.4, lw: 8 });
  FX.ring(h.x, h.y, { color: SC, grow: 420, life: 0.55, lw: 5 });
  FX.shards(h.x, S.groundY - 5 * u, { n: 12, color: '#6a6070' });
  FX.burst(h.x, h.y, { n: 40, speed: 520, color: SC, angle: 0, spread: 1.3 });
  FX.light(h.x, h.y, { r: 220, color: SC, life: 0.5 });
  if (B.ep.id === 'steampunk') FX.smoke(h.x, h.y, { n: 8, color: '#c8d0d0', alpha: 0.4 });
  hitEnemy(t, calcDmg(Math.round(10 * EP_SCALE[actIdx()]), B.player, t), { heavy: true });
  if (!t.dead) api.status(t, 'vuln', 2);
  await wait(200);
  hideCine();
  FX.S.dimTarget = 0;
  await animReturn();
  FX.tween(p, { shieldGlow: 0 }, 300);
  const sb = Math.round(8 * EP_SCALE[actIdx()]);
  B.player.block += sb;
  await blockFx(sb);
  B.busy = false;
  updateBattleUI();
  await checkVictory();
}

/* ---------- Finisher: Urteil des Lichts ---------- */
async function doFinisher() {
  if (!B || B.busy || B.over) return;
  if (B.ep.finisher.fn !== 'light' && !B.finUsed && B.fin >= 100) { await runFinisher(B.ep.finisher.fn); return; }
  if (B.finUsed) { toast('Finisher in diesem Kampf schon eingesetzt'); return; }
  if (B.fin < 100) { toast(`Finisher lädt: ${Math.floor(B.fin)} % · durch verursachten Schaden`); return; }
  B.busy = true;
  B.finUsed = true;
  B.fin = 0;
  deselect();
  updateBattleUI();
  UI.battle.classList.add('cine');
  const S = FX.S, u = S.u, p = pe();
  p.spot = true;
  S.dimTarget = 0.86;
  S.barsTarget = 1;
  FX.slowmo(0.6);
  showCine(B.ep.finisher.name.toUpperCase(), 'Finisher');

  const tip = () => {
    const a = p.sword;
    const lx = -6 + Math.sin(a) * 57, ly = -57 - Math.cos(a) * 57;
    return { x: p.x + p.ox + lx * u, y: p.y + p.oy + ly * u };
  };
  // 1) Licht sammeln
  await FX.tween(p, { oy: -16 * u, sword: -0.1, swordGlow: 0.3, lean: -0.05 }, 520, 'inOut');
  for (let i = 0; i < 7; i++) {
    const t = tip();
    FX.converge(t.x, t.y, { n: 16, color: i % 2 ? '#fff2c0' : '#ffc860', radius: 1.6, home: 6, life: 0.75, stagger: 0.2 });
    FX.light(t.x, t.y, { r: 70 + i * 22, color: '#ffd27a', life: 0.45 });
    p.swordGlow = 0.3 + i * 0.13;
    if (i === 3) FX.shake(0.12);
    await wait(120);
  }
  // 2) Himmelsstrahl auf die Klinge
  let t = tip();
  FX.beam(t.x, { y0: -30, y1: t.y, w: 30, life: 1.0, color: '#fff2c0' });
  FX.flash(0.4, '255,240,205');
  FX.shake(0.3);
  FX.halo({ follow: p, dy: -64 * u, r: 240, n: 18, color: '#ffe9a8', life: 2.6, spin: 0.5 });
  FX.ring(t.x, t.y, { color: '#fff2c0', grow: 500, life: 0.6, lw: 5 });
  p.swordGlow = 1.4;
  for (let i = 0; i < 40; i++) FX.spawn({ x: t.x + FX.rnd(-8, 8) * u, y: FX.rnd(0, t.y), vx: FX.rnd(-30, 30) * u, vy: FX.rnd(60, 200) * u, life: FX.rnd(0.4, 0.9), size: FX.rnd(1.5, 3) * u, color: '#fff6d0', type: 'glow' });
  await wait(620);
  // 3) Sprung
  const al = alive();
  const cx = al.reduce((s, e) => s + e.ent.x, 0) / al.length;
  FX.slowmo(0.35);
  await FX.tween(p, { ox: cx - p.x - 46 * u, oy: -130 * u, sword: -1.3, lean: -0.2 }, 420, 'out');
  FX.slowmo(1);
  const trail = setInterval(() => { const tt = tip(); FX.spawn({ x: tt.x, y: tt.y, life: 0.35, size: 5 * u, color: '#fff2c0', type: 'glow' }); }, 16);
  await FX.tween(p, { oy: 0, sword: 2.5, lean: 0.25 }, 130, 'in');
  clearInterval(trail);
  // 4) EINSCHLAG
  al.forEach(e => { e.ent.spot = true; });
  const gy = S.groundY;
  FX.hitstop(150);
  FX.flash(1, '255,250,230');
  FX.shake(1.15);
  for (let k = 0; k < 3; k++) {
    setTimeout(() => {
      const r = FX.spawn({ x: cx - 30 * u, y: gy, type: 'ring', size: 20 * u, grow: (1100 - k * 250) * u, life: 0.7, color: k === 1 ? '#ffd27a' : '#ffffff', lw: (14 - k * 3) * u });
      r.flat = 0.26;
    }, k * 90);
  }
  FX.light(cx, gy - 40 * u, { r: 520, color: '#fff2c0', life: 1.1, i: 1.2 });
  FX.shards(cx - 30 * u, gy, { n: 26, color: '#5a5060' });
  FX.smoke(cx - 30 * u, gy - 10 * u, { n: 12, color: '#4a4050', alpha: 0.55 });
  for (let i = 0; i < 120; i++) {
    const a = FX.rnd(-Math.PI, 0), v = FX.rnd(200, 900) * u;
    FX.spawn({ x: cx - 30 * u, y: gy - 6 * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: FX.rnd(0.5, 1.4), size: FX.rnd(2, 5) * u, color: i % 4 ? '#ffd27a' : '#ffffff', type: 'spark', grav: 700 * u, drag: 1.4 });
  }
  al.forEach((e, i) => {
    setTimeout(() => {
      FX.beam(e.ent.x, { y0: -30, y1: gy + 4 * u, w: 46, life: 1.25, grow: 0.8, color: '#fff2c0' });
      for (let j = 0; j < 40; j++) FX.spawn({ x: e.ent.x + FX.rnd(-30, 30) * u, y: gy - FX.rnd(0, 20) * u, vx: FX.rnd(-40, 40) * u, vy: FX.rnd(-500, -150) * u, life: FX.rnd(0.6, 1.5), size: FX.rnd(1.5, 4) * u, color: '#fff2c0', type: 'glow', drag: 1 });
    }, 60 + i * 70);
  });
  await wait(160);
  for (const e of al) {
    hitEnemy(e, calcDmg(finisherDmg(), B.player, e), { heavy: true, holy: true });
    await wait(70);
  }
  // Glutregen
  for (let i = 0; i < 60; i++) FX.spawn({ x: FX.rnd(0, S.W), y: FX.rnd(-40, S.groundY * 0.5), vx: FX.rnd(-20, 20) * u, vy: FX.rnd(30, 90) * u, life: FX.rnd(1.2, 2.4), size: FX.rnd(1.5, 3) * u, color: '#ffd27a', type: 'glow', drag: 0.3, delay: FX.rnd(0, 0.6) });
  await wait(750);
  hideCine();
  S.dimTarget = 0;
  S.barsTarget = 0;
  FX.tween(p, { sword: 0.35, swordGlow: 0, lean: 0 }, 600, 'out');
  await FX.tween(p, { ox: 0, oy: 0 }, 480, 'inOut');
  p.spot = false;
  B.enemies.forEach(e => { e.ent.spot = false; });
  UI.battle.classList.remove('cine');
  B.busy = false;
  updateBattleUI();
  await checkVictory();
}

/* ---------- Gegnerzug ---------- */
async function enemyTurn() {
  for (const e of B.enemies) {
    if (e.dead || B.over) continue;
    e.block = 0;
    await dotTick(e);
    if (e.dead || B.over) continue;
    await enemyAct(e);
    await wait(260);
  }
  for (const e of B.enemies) { tick(e.st, 'weak'); tick(e.st, 'vuln'); }
  updateBattleUI();
}

function projectile(x0, y0, x1, y1, color, ms = 300, size = 6) {
  return new Promise(res => {
    const u = FX.S.u;
    const o = { x: x0, y: y0 };
    const head = FX.spawn({ x: x0, y: y0, life: ms / 1000 + 0.1, size: size * u, color, type: 'glow' });
    const iv = setInterval(() => {
      head.x = o.x; head.y = o.y;
      FX.spawn({ x: o.x, y: o.y, life: 0.3, size: size * u * 0.55, color, type: 'glow', vx: FX.rnd(-25, 25) * u, vy: FX.rnd(-25, 25) * u });
    }, 16);
    FX.tween(o, { x: x1, y: y1 }, ms, 'in').then(() => { clearInterval(iv); head.life = 0.01; res(); });
  });
}

async function enemyAct(e) {
  const m = e.intent;
  if (!m) return;
  const u = FX.S.u, ent = e.ent, p = pe();
  const top = ent.y - e.def.h * u * ent.s;
  FX.text(ent.x, top - 34 * u, m.name, { color: '#ffffff', size: 14, vy: -26, life: 1.3 });
  await wait(260);

  if (m.flee) { await enemyFlee(e); return; }
  if (m.dmg) {
    const res = await enemyAttack(e, m);
    if (res === 'dead') return;
  }
  if (B.over) return;
  if (m.blk) {
    e.block += m.blk;
    const h = hitPoint(e);
    FX.ring(h.x, h.y, { color: '#5fb0ff', grow: 200, life: 0.5, lw: 4, r0: 20 });
    FX.converge(h.x, h.y, { n: 14, color: '#8fd0ff', radius: 0.8, home: 8, life: 0.4 });
    FX.text(h.x, h.y - 40 * u, `+${m.blk} Block`, { color: '#8fd0ff', size: 15 });
    await wait(300);
  }
  if (m.str) {
    e.st.str = (e.st.str || 0) + m.str;
    if (e.def.fig === 'orc') ent.rage = Math.min(1, (ent.rage || 0) + 0.5);
    for (let i = 0; i < 20; i++) FX.spawn({ x: ent.x + FX.rnd(-24, 24) * u, y: ent.y - FX.rnd(0, 10) * u, vy: FX.rnd(-180, -70) * u, life: FX.rnd(0.6, 1), size: FX.rnd(2, 4) * u, color: '#ff7a4a', type: 'glow', drag: 1, delay: FX.rnd(0, 0.2) });
    FX.light(ent.x, top + 30 * u, { r: 140, color: '#ff6a3a', life: 0.5 });
    FX.text(ent.x, top - 10 * u, `Stärke +${m.str}`, { color: '#ff9a6a', size: 15 });
    if (e.def.boss) FX.shake(0.25);
    await wait(320);
  }
  if (m.weak || m.vuln) {
    const col = m.weak ? '#9a8aff' : '#ff4a8a';
    const sx = ent.x - 10 * u, sy = top + 30 * u;
    await projectile(sx, sy, p.x + p.ox, p.y - 60 * u, '#b36bff', 320, 7);
    for (let i = 0; i < 22; i++) FX.spawn({ x: p.x + FX.rnd(-26, 26) * u, y: p.y - FX.rnd(70, 110) * u, vy: FX.rnd(40, 120) * u, life: FX.rnd(0.6, 1), size: FX.rnd(2, 3.5) * u, color: col, type: 'glow', drag: 0.8 });
    if (m.weak) { B.player.st.weak = (B.player.st.weak || 0) + m.weak; FX.text(p.x, p.y - 112 * u, `Schwäche ${m.weak}`, { color: '#b0a0ff', size: 15 }); }
    if (m.vuln) { B.player.st.vuln = (B.player.st.vuln || 0) + m.vuln; FX.text(p.x, p.y - 94 * u, `Verwundbar ${m.vuln}`, { color: '#ff7aaa', size: 15 }); }
    await wait(300);
  }
  if (m.heal) {
    e.hp = Math.min(e.maxHp, e.hp + m.heal);
    FX.converge(ent.x, top + 40 * u, { n: 26, color: '#46ff9e', radius: 1.2, home: 6, life: 0.6 });
    FX.text(ent.x, top - 6 * u, `+${m.heal}`, { color: '#6affb0', size: 18 });
    await wait(300);
  }
  if (!B.over && !e.dead) await enemySpecials(e, m);
  updateBattleUI();
}

function hitPlayer(dmg, src, heavy) {
  const p = B.player;
  if (p.st.evade > 0) {
    p.st.evade--;
    const e = pe(), u = FX.S.u;
    FX.tween(e, { ox: -26 * u, alpha: 0.4 }, 90, 'out').then(() => FX.tween(e, { ox: 0, alpha: 1 }, 260, 'out'));
    for (let i = 0; i < 12; i++) FX.spawn({ x: e.x + FX.rnd(-14, 14) * u, y: e.y - FX.rnd(0, 90) * u, vx: -80 * u, life: 0.4, size: FX.rnd(3, 6) * u, color: '#c8b0ff', type: 'square', rot: Math.random() * 3, alpha: 0.6 });
    FX.text(e.x, e.y - 100 * u, 'Ausgewichen', { color: '#d0c0ff', size: 16 });
    updateBattleUI();
    return;
  }
  if (p.st.reflect > 0 && src && !src.dead) {
    p.st.reflect--;
    const e2 = pe(), u2 = FX.S.u;
    FX.ring(e2.x + 20 * u2, e2.y - 50 * u2, { color: '#e0d0ff', grow: 260, life: 0.4, lw: 5 });
    const hs = hitPoint(src);
    projectile(e2.x + 20 * u2, e2.y - 50 * u2, hs.x, hs.y, '#e0d0ff', 160, 6);
    FX.text(e2.x, e2.y - 110 * u2, 'Zurückgeworfen', { color: '#e0d0ff', size: 15 });
    setTimeout(() => { if (B && !src.dead) hitEnemy(src, dmg, { holy: true }); }, 170);
    updateBattleUI();
    return;
  }
  const res = damage(p, dmg);
  impact(p, dmg, res, { heavy });
  if (res.hpLoss > 0) B.fin = Math.min(100, B.fin + res.hpLoss * FIN_PER_HPLOSS);
  if (p.st.thorns && src && !src.dead) {
    const r2 = damage(src, p.st.thorns);
    const h = hitPoint(src);
    FX.burst(h.x, h.y, { n: 12, speed: 200, color: '#ffd04a', angle: 0, spread: 1 });
    if (r2.hpLoss) FX.text(h.x + 10 * FX.S.u, h.y - 30 * FX.S.u, String(r2.hpLoss), { color: '#ffd04a', size: 18 });
    src.ent.flash = 1;
    if (src.hp <= 0) killEnemy(src);
  }
  updateBattleUI();
  if (p.hp <= 0 && !B.over) {
    B.over = true;
    defeat();
  }
}

/* ---------- Kampfende ---------- */
async function checkVictory() {
  if (!B || B.over) return;
  if (alive().length) return;
  B.over = true;
  B.busy = true;
  deselect();
  updateBattleUI();
  await wait(900);
  const r = G.run;
  r.hp = B.player.hp;
  if (hasRelic('morgentau')) r.hp = Math.min(r.maxHp, r.hp + 6);
  const kind = B.kind;
  // Restliche Handkarten wegräumen
  UI.hand.querySelectorAll('.card').forEach(c => c.remove());
  UI.battle.classList.add('hidden');
  FX.S.entities = [pe()];
  B = null;
  r.pending = kind === 'boss' ? { type: 'eb' } : { type: 'reward', kind };
  save();
  renderTop();
  if (kind === 'boss') { showEpochenbruch(); return; }
  showReward(kind);
}

async function defeat() {
  B.busy = true;
  deselect();
  const p = pe(), u = FX.S.u;
  FX.slowmo(0.3);
  FX.flash(0.5, '255,40,40');
  FX.shake(0.6);
  await wait(300);
  FX.tween(p, { rot: -1.4, oy: 4 * u, alpha: 0.6 }, 900, 'out');
  FX.smoke(p.x, p.y - 30 * u, { n: 10 });
  FX.S.dimTarget = 0.6;
  await wait(1400);
  FX.slowmo(1);
  FX.S.dimTarget = 0;
  UI.hand.innerHTML = '';
  UI.battle.classList.add('hidden');
  const floor = G.run.floor, ep = G.run.ep;
  B = null;
  clearSave();
  showDefeat(floor, ep);
}

/* ---------- Buttons ---------- */
$('#btn-end').addEventListener('click', () => endTurn());
$('#btn-special').addEventListener('click', () => onSpecialBtn());
$('#btn-finisher').addEventListener('click', () => doFinisher());

/* ---------- Helfer für neue Effekte ---------- */
function finisherDmg() { return Math.round(40 * EP_SCALE[actIdx()]); }
function upgradePlayFx() {
  const p = pe(), u = FX.S.u;
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2;
    FX.spawn({ x: p.x + Math.cos(a) * 34 * u, y: p.y - 50 * u + Math.sin(a) * 44 * u, tx: p.x, ty: p.y - 50 * u, home: 6, life: 0.4, size: 2.4 * u, color: i % 2 ? '#9cffb8' : '#ffe7a0', type: 'glow' });
  }
  FX.ring(p.x, p.y - 50 * u, { color: '#9cffb8', grow: 180, life: 0.35, lw: 2, r0: 50 });
}
function explosion(x, y, scale = 1) {
  const u = FX.S.u;
  FX.flash(0.35 * scale, '255,170,80');
  FX.shake(0.5 * scale);
  FX.light(x, y, { r: 260 * scale, color: '#ff8a3a', life: 0.6 });
  FX.ring(x, y, { color: '#ffd27a', grow: 600 * scale, life: 0.45, lw: 8 });
  for (let i = 0; i < 40 * scale; i++) {
    const a = Math.random() * Math.PI * 2, v = FX.rnd(60, 300) * u * scale;
    FX.spawn({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * u, life: FX.rnd(0.3, 0.8), size: FX.rnd(6, 14) * u * scale, grow: -8 * u, color: i % 3 ? '#ff7a2a' : '#ffd27a', type: 'glow', drag: 3 });
  }
  FX.smoke(x, y, { n: 10 * scale, color: '#2a2224', alpha: 0.6 });
  FX.shards(x, FX.S.groundY, { n: 10 * scale, color: '#4a4040' });
  FX.burst(x, y, { n: 24 * scale, speed: 520, color: '#ffd27a', grav: 600 * u });
}

/* ---------- Zauber-Animation (Arkanist) ---------- */
async function castBolt(t, opts, k) {
  const p = pe(), u = FX.S.u;
  if (k === 0) await FX.tween(p, { sword: 1.3, lean: -0.06 }, 120, 'out');
  const m = weaponTip(30), h = hitPoint(t);
  const col = opts.holy ? B.ep.fx : B.ep.proj || '#c890ff';
  FX.converge(m.x, m.y, { n: 8, color: col, radius: 0.4, home: 10, life: 0.2, stagger: 0.05 });
  FX.light(m.x, m.y, { r: 80, color: col, life: 0.25 });
  await wait(70);
  await projectile(m.x, m.y, h.x, h.y, col, 170, opts.heavy ? 9 : 6);
  FX.ring(h.x, h.y, { color: col, grow: 260, life: 0.3, lw: 4 });
  FX.burst(h.x, h.y, { n: 12, speed: 220, color: col, type: 'glow', grav: 0 });
}

/* ---------- Brand und Gift am Zugbeginn des Gegners ---------- */
async function dotTick(e) {
  const u = FX.S.u, h = hitPoint(e);
  if (e.st.poison > 0) {
    const d = e.st.poison;
    e.hp = Math.max(0, e.hp - d);
    e.st.poison--;
    e.ent.flash = 0.6;
    for (let i = 0; i < 14; i++) FX.spawn({ x: h.x + FX.rnd(-16, 16) * u, y: h.y + FX.rnd(-20, 20) * u, vy: FX.rnd(-60, -20) * u, life: 0.8, size: FX.rnd(2, 4) * u, color: '#7aff5a', type: i % 2 ? 'bubble' : 'glow', alpha: 0.8 });
    FX.text(h.x, h.y - 20 * u, String(d), { color: '#7aff5a', size: 22 });
    if (e.hp <= 0) { killEnemy(e); updateBattleUI(); await wait(300); return; }
    await wait(280);
  }
  if (e.st.burn > 0) {
    const d = e.st.burn;
    const res = damage(e, d);
    if (!B.player.st.eternal) e.st.burn = Math.floor(e.st.burn / 2);
    e.ent.flash = 0.6;
    for (let i = 0; i < 18; i++) FX.spawn({ x: h.x + FX.rnd(-16, 16) * u, y: h.y + FX.rnd(-10, 30) * u, vy: FX.rnd(-120, -60) * u, life: 0.6, size: FX.rnd(3, 6) * u, grow: -5 * u, color: i % 2 ? '#ff7a2a' : '#ffd27a', type: 'glow', drag: 1 });
    FX.light(h.x, h.y, { r: 100, color: '#ff7a2a', life: 0.3 });
    if (res.hpLoss) FX.text(h.x + 10 * u, h.y - 10 * u, String(res.hpLoss), { color: '#ff9a4a', size: 22 });
    if (e.hp <= 0) { killEnemy(e); updateBattleUI(); await wait(300); return; }
    await wait(280);
  }
  updateBattleUI();
}

/* ---------- Karten-API: Erweiterungen der neuen Klassen ---------- */
Object.assign(api, {
  async bolt(t) {
    if (!t) return;
    await castBolt(t, { holy: true }, 0);
    await animReturn();
  },
  async ignite(t, mult) {
    if (!t || t.dead) return;
    const b = (t.st.burn || 0) * mult;
    t.st.burn = 0;
    await castBolt(t, { holy: true, heavy: true }, 0);
    const h = hitPoint(t);
    explosion(h.x, h.y, 0.8);
    if (b > 0) hitEnemy(t, b, { heavy: true, holy: true });
    else FX.text(h.x, h.y - 30 * FX.S.u, 'kein Brand', { color: '#ffb080', size: 14 });
    await animReturn();
  },
  multiplyStatus(key, f) {
    for (const e of alive()) if (e.st[key]) { e.st[key] *= f; const h = hitPoint(e); FX.text(h.x, h.y - 40 * FX.S.u, `${STATUS[key].name} ×${f}`, { color: STATUS[key].color, size: 15 }); }
    updateBattleUI();
  },
  refresh() { updateBattleUI(); },
  async smokeBomb() {
    const S = FX.S, u = S.u;
    const cx = alive().reduce((s2, e) => s2 + e.ent.x, 0) / Math.max(1, alive().length);
    FX.smoke(cx, S.groundY - 40 * u, { n: 26, color: '#4a4458', alpha: 0.6 });
    FX.smoke(pe().x, pe().y - 40 * u, { n: 12, color: '#4a4458', alpha: 0.5 });
    await wait(300);
  },
});
const _sigil = api.sigil;
api.sigil = async function (t) {
  if (!t) return _sigil();
  const h = hitPoint(t);
  FX.halo({ x: h.x, y: h.y, r: 70, n: 10, color: '#ff8a7a', life: 0.7, spin: 1.5 });
  FX.ring(h.x, h.y, { color: '#ff8a7a', grow: 120, life: 0.5, r0: 30, lw: 3 });
  await wait(220);
};

function legendPlayFx() {
  const p = pe(), u = FX.S.u;
  const cols = ['#ff6a6a', '#ffd27a', '#9cffb8', '#8fd8ff', '#c890ff'];
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * Math.PI * 2;
    FX.spawn({ x: p.x + Math.cos(a) * 50 * u, y: p.y - 50 * u + Math.sin(a) * 60 * u, tx: p.x, ty: p.y - 50 * u, home: 5, life: 0.5, size: 3 * u, color: cols[i % 5], type: 'glow' });
  }
  FX.ring(p.x, p.y - 50 * u, { color: '#ffffff', grow: 260, life: 0.4, lw: 3, r0: 60 });
}
