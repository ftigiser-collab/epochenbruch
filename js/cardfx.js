'use strict';
/* =========================================================
   EPOCHENBRUCH – Karten-Inszenierung
   Jede passende Karte bekommt je Epoche eine eigene Darstellung:
   Mörser feuern, Sandsäcke stapeln sich, Kraftfelder spannen sich auf …
   Schlüssel: Karten-ID → [Fantasy, Steampunk, Modern, Cyberpunk, Sci-Fi]
   Präfixe: (ohne) = Einzeltreffer, a: = Flächenangriff, p: = Vorspiel,
            w: = Deckungs-Requisit (bleibt, solange Block da ist), d: = Dauer-Deko
   ========================================================= */
const CARD_FX = {
  // ---------- Vorhut ----------
  hieb: [null, 'drill', 'shotgun', 'punch', null],
  abwehr: [null, 'w:bulkhead', 'w:riot', 'w:dome:#4ff0ff', 'w:dome:#8fd8ff'],
  schildstoss: [null, 'steamring', null, 'punch', null],
  kampfschrei: [null, 'p:steam', 'p:radio', 'p:syringe', 'p:scan'],
  schwerer_hieb: [null, 'drill', 'charge', 'punch', null],
  gegenwehr: [null, null, 'shotgun', 'punch', null],
  wirbelklinge: [null, 'a:shock:#e8e0d0', 'a:hail:#ffd27a', 'a:shock:#4ff0ff', 'a:shock:#8fd8ff'],
  bollwerk: ['w:stonewall', 'w:bulkhead', 'w:sandbags', 'w:dome:#4ff0ff', 'w:dome:#8fd8ff'],
  doppelschlag: [null, 'rivet', 'shotgun', 'punch', null],
  wachsam: [null, 'p:sonar', 'p:scan', 'p:scan', 'p:scan'],
  geweihter_stoss: ['holy', 'steamring', 'tracer', 'zap', 'beam:#8fd8ff'],
  heiliger_zorn: [null, 'p:steam', 'p:syringe', 'p:steam', null],
  bastion: ['w:stonewall', 'w:bell', 'w:crates', 'w:dome:#4ff0ff', 'w:dome:#b48aff'],
  vergeltung: ['d:thorns', 'd:thorns', 'd:barbed', 'd:electro', 'd:electro'],
  erbarmungslos: [null, 'a:shock:#ffb060', 'a:artillery', 'a:emp', 'a:nova'],
  lichtsiegel: [null, 'p:ink', 'p:flashbang', 'p:glitch', 'p:neural'],
  ansturm: [null, 'drill', null, 'punch', null],
  richtspruch: ['holy', 'anchor', 'mortar', 'gigafist', 'gravhammer'],
  maertyrer: [null, 'p:steam', 'p:syringe', 'p:syringe', null],
  morgenroete: [null, 'p:steam', 'p:airsupport', 'p:syringe', null],
  lichtgewitter: ['a:bolts:#ffe7a0', 'a:hail:#ffd27a', 'a:artillery', 'a:bolts:#ff3fb4', 'a:bolts:#8fd8ff'],
  tauchgang: [null, 'w:bell', null, null, null],
  stellung: [null, null, 'w:sandbags', null, null],
  ueberladung: [null, null, null, 'zap', null],
  stimpak: [null, null, null, 'p:syringe', null],
  singularitaet: [null, null, null, null, 'a:blackhole'],
  phasenwechsel: [null, null, null, null, 'w:dome:#b48aff'],
  v_bastion: ['w:stonewall', 'w:bulkhead', 'w:sandbags', 'w:dome:#4ff0ff', 'w:dome:#8fd8ff'],
  v_gegenwehr: ['w:stonewall', 'w:bulkhead', 'w:crates', 'w:dome:#ff3fb4', 'w:dome:#8fd8ff'],
  v_rammbock: [null, 'drill', 'charge', 'punch', null],
  // ---------- Schütze ----------
  s_schuss: [null, null, null, null, 'beam:#8fd8ff'],
  s_rolle: [null, null, 'w:crates', null, null],
  s_zielen: [null, null, null, 'p:scan', 'p:scan'],
  s_markieren: [null, null, 'p:laserdot', 'p:laserdot', 'p:laserdot'],
  s_salve: ['a:arrows', 'a:hail:#ffd27a', 'a:hail:#ffd27a', 'a:missiles', 'a:hail:#8fd8ff'],
  s_falle: ['p:trap:bear', 'p:trap:wire', 'p:trap:claymore', 'p:trap:mine', 'p:trap:grav'],
  s_adlerauge: ['d:eagle', null, 'd:drone', 'p:scan', 'd:drone'],
  s_hagel: ['a:arrows', 'a:hail:#ffd27a', 'a:hail:#ffd27a', 'a:hail:#ff3fb4', 'a:missiles'],
  s_durchschlag: [null, 'tracer', 'tracer', 'tracer', 'beam:#8fd8ff'],
  s_kopfgeld: [null, null, 'p:laserdots', 'p:laserdots', 'p:laserdots'],
  s_nachladen: [null, 'p:reload', 'p:reload', 'p:reload', 'p:reload'],
  s_todesschuss: [null, 'tracer', 'tracer', 'tracer', 'beam:#bfe8ff'],
  s_scharfschuetze: [null, null, null, 'p:sandevistan', null],
  s_sperrfeuer: ['a:arrows', 'a:hail:#ffd27a', 'a:hail:#ffd27a', 'a:hail:#ff3fb4', 'a:hail:#8fd8ff'],
  // ---------- Arkanist ----------
  a_barriere: ['w:runes', 'w:icewall', 'w:dome:#d8e0a0', 'w:firewall', 'w:dome:#b48aff'],
  a_feuerball: ['fireball:#ff7a2a', 'fireball:#ff7a2a', 'molotov', 'hack', 'fireball:#8fd8ff'],
  a_frostnova: ['p:frost', 'p:frost', 'p:glitch', 'p:glitch', 'p:frost'],
  a_kettenblitz: ['a:chain:#c890ff', 'a:chain:#ffcf6a', 'a:emp', 'a:chain:#4ff0ff', 'a:chain:#b48aff'],
  a_spiegel: ['w:mirror', 'w:mirror', null, 'w:firewall', 'w:mirror'],
  a_feuerwand: ['p:flames:#ff7a2a', 'p:flames:#ff9a3a', 'p:flames:#ff6a1a', 'p:glitch', 'p:flames:#8fd8ff'],
  a_glutherz: [null, null, 'd:drone', null, null],
  a_eislanze: ['icelance', 'icelance', 'icelance', 'icelance', 'icelance'],
  a_inferno: ['a:inferno:#ff7a2a', 'a:inferno:#ff9a3a', 'a:napalm', 'a:inferno:#ff3fb4', 'a:inferno:#8fd8ff'],
  a_runenwall: ['w:runes', 'w:icewall', 'w:turret', 'w:firewall', 'w:dome:#9fe8ff'],
  a_meteor: ['a:meteor', 'a:inferno:#ff9a3a', 'a:missiles', 'a:glitch', 'a:meteor'],
  a_glutschild: ['w:firering', 'w:firering', 'w:firering', 'w:firering', 'w:firering'],
  // ---------- Schatten ----------
  z_wurfmesser: ['knife', 'shuriken', null, 'monowire', 'knife:#46b8ff'],
  z_giftnebel: ['p:poison', 'p:poison', 'p:poison', 'p:glitch', 'p:poison'],
  z_mantel: ['p:puff', 'p:puff', 'p:puff', 'p:decoy', 'p:afterimage'],
  z_hinterhalt: ['ambush', 'ambush', 'ambush', 'ambush', 'ambush'],
  z_phantom: ['p:afterimage', 'p:afterimage', 'p:afterimage', 'p:afterimage', 'p:afterimage'],
  z_giftpfeile: ['a:darts', 'a:darts', 'a:darts', 'a:darts', 'a:darts'],
  z_meuchel: ['ambush', 'ambush', 'ambush', 'ambush', 'ambush'],
  z_seuche: ['p:poison', 'p:poison', 'p:poison', 'p:glitch', 'p:poison'],
  z_schattenschritt: ['p:afterimage', 'p:afterimage', 'p:afterimage', 'p:afterimage', 'p:afterimage'],
  z_todeskuss: ['ambush', 'ambush', 'ambush', 'ambush', 'ambush'],
};

if (typeof CARD_FX_WL !== 'undefined') for (const id in CARD_FX_WL) { (CARD_FX[id] = CARD_FX[id] || [null, null, null, null, null])[5] = CARD_FX_WL[id]; }

(() => {
  const S = FX.S;
  const U = () => S.u;
  const ws = () => (B && B.ws) || 1;
  const P = () => pe();
  const sfx = (n, ...a) => { try { SND.sfx[n](...a); } catch (e) { /* stumm */ } };
  const rnd = FX.rnd;

  /* ---------- Hilfsmittel ---------- */
  function tempEnt(o) {
    const e = Object.assign({ fig: 'fxo', x: 0, y: 0, s: ws(), face: 1, z: 4, alpha: 1, noShadow: true }, o);
    S.entities.push(e);
    return e;
  }
  function killEnt(e) { const i = S.entities.indexOf(e); if (i >= 0) S.entities.splice(i, 1); }
  // Flugbahn als Parabel, Objekt dreht sich in Flugrichtung
  function arc(e, x1, y1, h, ms, spin = 0) {
    const x0 = e.x, y0 = e.y, o = { k: 0 };
    return new Promise(res => {
      let px = x0, py = y0;
      const iv = setInterval(() => {
        const k = o.k;
        e.x = x0 + (x1 - x0) * k;
        e.y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * h;
        e.rot = spin ? (e.rot || 0) + spin : Math.atan2(e.y - py, e.x - px);
        px = e.x; py = e.y;
        if (e.trail) e.trail(e);
      }, 16);
      FX.tween(o, { k: 1 }, ms, 'lin').then(() => { clearInterval(iv); res(); });
    });
  }
  function line2(e, x1, y1, ms) {
    const o = { k: 0 }, x0 = e.x, y0 = e.y;
    e.rot = Math.atan2(y1 - y0, x1 - x0);
    return new Promise(res => {
      const iv = setInterval(() => { e.x = x0 + (x1 - x0) * o.k; e.y = y0 + (y1 - y0) * o.k; if (e.trail) e.trail(e); }, 16);
      FX.tween(o, { k: 1 }, ms, 'in').then(() => { clearInterval(iv); res(); });
    });
  }
  /* Linien-Effekte (Laser, Blitze, Scanlinien) im Overlay */
  const LINES = [];
  function laser(x0, y0, x1, y1, col, w = 6, life = 0.35) { LINES.push({ t: 'laser', x0, y0, x1, y1, col, w, life, max: life }); }
  function bolt(x0, y0, x1, y1, col, life = 0.3) {
    const pts = [[x0, y0]];
    const n = 9;
    for (let i = 1; i < n; i++) pts.push([x0 + (x1 - x0) * i / n + rnd(-14, 14) * U(), y0 + (y1 - y0) * i / n + rnd(-8, 8) * U()]);
    pts.push([x1, y1]);
    LINES.push({ t: 'bolt', pts, col, life, max: life });
  }
  function scanline(x, y0, y1, col, life = 0.6) { LINES.push({ t: 'scan', x, y0, y1, col, life, max: life }); }
  function bracket(e, col, life = 0.9) { LINES.push({ t: 'bracket', e, col, life, max: life }); }
  function drawLines(c, dt) {
    if (!LINES.length) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = LINES.length - 1; i >= 0; i--) {
      const L = LINES[i];
      L.life -= dt;
      if (L.life <= 0) { LINES.splice(i, 1); continue; }
      const a = L.life / L.max;
      c.strokeStyle = L.col; c.lineCap = 'round';
      if (L.t === 'laser') {
        c.globalAlpha = a * 0.5; c.lineWidth = L.w * U() * 2.2;
        c.beginPath(); c.moveTo(L.x0, L.y0); c.lineTo(L.x1, L.y1); c.stroke();
        c.globalAlpha = a; c.lineWidth = L.w * U() * 0.6; c.strokeStyle = '#ffffff';
        c.beginPath(); c.moveTo(L.x0, L.y0); c.lineTo(L.x1, L.y1); c.stroke();
      } else if (L.t === 'bolt') {
        for (const [lw, al, col] of [[7, 0.35, L.col], [2.2, 1, '#ffffff']]) {
          c.globalAlpha = a * al; c.lineWidth = lw * U(); c.strokeStyle = col;
          c.beginPath(); c.moveTo(L.pts[0][0], L.pts[0][1]);
          for (const p of L.pts) c.lineTo(p[0], p[1]);
          c.stroke();
        }
      } else if (L.t === 'scan') {
        c.globalAlpha = a * 0.8; c.lineWidth = 2 * U();
        c.beginPath(); c.moveTo(L.x, L.y0); c.lineTo(L.x, L.y1); c.stroke();
        c.globalAlpha = a * 0.15; c.lineWidth = 26 * U();
        c.beginPath(); c.moveTo(L.x, L.y0); c.lineTo(L.x, L.y1); c.stroke();
      } else if (L.t === 'bracket' && L.e && !L.e.dead) {
        const e = L.e, w = (e.def.w + 8) * U() * e.ent.s, h = e.def.h * U() * e.ent.s;
        const x = e.ent.x + e.ent.ox, y = e.ent.y, k = 8 * U();
        c.globalAlpha = a; c.lineWidth = 2 * U();
        c.beginPath();
        c.moveTo(x - w, y - h + k); c.lineTo(x - w, y - h); c.lineTo(x - w + k, y - h);
        c.moveTo(x + w - k, y - h); c.lineTo(x + w, y - h); c.lineTo(x + w, y - h + k);
        c.moveTo(x - w, y - k); c.lineTo(x - w, y); c.lineTo(x - w + k, y);
        c.moveTo(x + w - k, y); c.lineTo(x + w, y); c.lineTo(x + w, y - k);
        c.stroke();
      }
    }
    c.restore();
  }
  let lastT = performance.now();
  const baseOverlay = FX.hooks.overlay;
  FX.hooks.overlay = (c, S2, dt) => {
    if (baseOverlay) baseOverlay(c, S2, dt);
    const now = performance.now();
    const d = dt || Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    try { drawLines(c, d); propTick(); } catch (e) { /* Effekte dürfen nie stören */ }
  };
  const tip = (len = 48) => weaponTip(len);
  const head = () => { const p = P(); return { x: p.x + p.ox + 4 * U() * p.s, y: p.y + p.oy - 82 * U() * p.s }; };
  const chest = () => hitPoint(B.player);

  /* ---------- Figuren für fliegende Objekte und Requisiten ---------- */
  FIG.fxo = (c, e, t) => {
    const { poly, circ, ell, rrect, line, glowDot } = FIG._h;
    const k = e.kind;
    if (k === 'shell') { ell(c, 0, 0, 9, 4, 0, '#4a4a3a', '#a0a080', 1); poly(c, [[-9, -3], [-14, -5], [-14, 5], [-9, 3]], '#3a3a2a', null); glowDot(c, -14, 0, 8, '#ffb060', 0.6); }
    else if (k === 'rocket') { rrect(c, -12, -3, 22, 6, 3, '#d8d8d0', '#ffffff', 0.8); poly(c, [[10, -3], [16, 0], [10, 3]], '#c83a3a', null); poly(c, [[-12, -3], [-16, -7], [-16, 7], [-12, 3]], '#5a5a5a', null); glowDot(c, -17, 0, 12, '#ffb040', 0.9); }
    else if (k === 'anchor') {
      line(c, 0, -60, 0, 18, '#5a5a62', 6); circ(c, 0, -64, 7, null, '#7a7a82', 3);
      c.beginPath(); c.arc(0, 4, 22, 0.15, Math.PI - 0.15); c.strokeStyle = FIG._h.fc('#6a6a72'); c.lineWidth = 6; c.stroke();
      poly(c, [[20, 6], [30, -4], [26, 14]], '#6a6a72', null); poly(c, [[-20, 6], [-30, -4], [-26, 14]], '#6a6a72', null);
      line(c, -12, -38, 12, -38, '#5a5a62', 5);
    } else if (k === 'fist') { rrect(c, -18, -16, 36, 30, 9, '#8a8a92', '#e0e0f0', 1.6); for (let i = 0; i < 4; i++) rrect(c, -16 + i * 8, -22, 7, 9, 3, '#7a7a82', '#d0d0e0', 1); rrect(c, -10, 12, 20, 30, 4, '#5a5a62', '#a0a0b0', 1.2); glowDot(c, 0, 0, 30, e.col || '#4ff0ff', 0.4); }
    else if (k === 'hammer') { rrect(c, -4, -10, 8, 50, 2, '#3a3a5a', '#8fd8ff', 1); rrect(c, -26, -30, 52, 24, 6, '#2a3454', '#8fd8ff', 2); glowDot(c, 0, -18, 40, '#8fd8ff', 0.6); }
    else if (k === 'rock') { poly(c, [[-14, -10], [-4, -16], [12, -12], [16, 2], [6, 14], [-10, 12], [-16, 2]], '#5a3a2a', '#ff9a4a', 1.4); glowDot(c, 0, 0, 34, '#ff7a2a', 0.8); }
    else if (k === 'knife') { poly(c, [[-8, -1.6], [10, -1.2], [16, 0], [10, 1.2], [-8, 1.6]], '#e0e4f0', '#ffffff', 0.6); rrect(c, -14, -2, 7, 4, 1, '#3a2a1a', null); if (e.col) glowDot(c, 4, 0, 12, e.col, 0.8); }
    else if (k === 'shuriken') { for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); poly(c, [[0, -2], [10, 0], [0, 2]], '#c8c8d0', '#ffffff', 0.6); } circ(c, 0, 0, 2, '#2a2a2a'); }
    else if (k === 'icicle') { poly(c, [[-14, -4], [14, 0], [-14, 4], [-10, 0]], '#bfeaff', '#ffffff', 1); glowDot(c, 0, 0, 16, '#8fd8ff', 0.8); }
    else if (k === 'molotov') { rrect(c, -4, -9, 8, 14, 3, '#3a6a3a', '#9ae070', 1); rrect(c, -2, -14, 4, 6, 1, '#8a6a4a', null); glowDot(c, 0, -15, 10, '#ff8a2a', 0.9); }
    else if (k === 'mortar') {
      rrect(c, -6, -26, 12, 28, 3, '#3a3e30', '#9aa080', 1.4); line(c, -2, 0, -12, 10, '#2a2e22', 2); line(c, 2, 0, 12, 10, '#2a2e22', 2);
      ell(c, 0, 10, 14, 3, 0, '#2a2a22', null); if (e.flashK) glowDot(c, 0, -28, 30 * e.flashK, '#ffd27a', e.flashK);
    } else if (k === 'syringe') { rrect(c, -14, -3, 24, 6, 2, 'rgba(220,240,255,0.7)', '#ffffff', 0.8); rrect(c, -12, -2, 14 * (e.fill === undefined ? 1 : e.fill), 4, 1, e.col || '#ff4fd0', null); line(c, 10, 0, 18, 0, '#d0d0d0', 1); line(c, -14, 0, -20, 0, '#a0a0a0', 2.4); glowDot(c, -4, 0, 10, e.col || '#ff4fd0', 0.5); }
    else if (k === 'radio') { rrect(c, -7, -10, 14, 20, 3, '#3a3e30', '#9aa080', 1.2); line(c, 4, -10, 6, -24, '#2a2a2a', 1.4); circ(c, 0, -2, 3, '#1a1a1a'); glowDot(c, 3, 5, 5, '#6aff6a', 0.9); }
    else if (k === 'mag') { rrect(c, -4, -8, 8, 16, 2, '#2a2a2a', '#8a8a8a', 1); rrect(c, -3, -9, 6, 3, 1, '#c8a24a', null); }
    else if (k === 'mine') {
      const blink = Math.sin(t * 10) > 0;
      if (e.style === 'bear') { c.beginPath(); c.arc(0, 0, 10, Math.PI, 0); c.strokeStyle = FIG._h.fc('#8a8a92'); c.lineWidth = 2; c.stroke(); for (let i = 0; i < 6; i++) poly(c, [[-9 + i * 3.6, -2], [-7.5 + i * 3.6, -7], [-6 + i * 3.6, -2]], '#c8c8d0', null); }
      else if (e.style === 'claymore') { poly(c, [[-9, -12], [9, -10], [9, 0], [-9, 0]], '#4a5a3a', '#9aa080', 1); line(c, -6, 0, -9, 6, '#2a2a2a', 1.2); line(c, 6, 0, 9, 6, '#2a2a2a', 1.2); }
      else if (e.style === 'wire') { line(c, -40, -4, 40, -4, '#c8c8c8', 0.8); rrect(c, -44, -10, 6, 10, 1, '#6a4a2a', null); rrect(c, 38, -10, 6, 10, 1, '#6a4a2a', null); }
      else { ell(c, 0, -3, 10, 4, 0, e.style === 'grav' ? '#2a3454' : '#2a2a32', e.style === 'grav' ? '#8fd8ff' : '#ff3fb4', 1.2); }
      glowDot(c, 0, -5, 7, e.style === 'grav' ? '#8fd8ff' : '#ff3a3a', blink ? 1 : 0.2);
    } else if (k === 'eagle') {
      const f = Math.sin(t * 8);
      poly(c, [[-4, 0], [-26, -10 - f * 10], [-14, 2]], '#5a3a20', '#c8905a', 1); poly(c, [[4, 0], [26, -10 - f * 10], [14, 2]], '#6a4428', '#d8a06a', 1);
      ell(c, 0, 0, 7, 4, 0, '#5a3a20', '#c8905a'); circ(c, 7, -2, 3, '#f0f0e8'); poly(c, [[9, -2], [13, -1], [9, 0]], '#e8b040', null);
    } else if (k === 'drone') {
      ell(c, 0, 0, 9, 4, 0, '#3a3e44', '#a0a8b0', 1); for (const x of [-12, 12]) { line(c, x - 6, -4, x + 6, -4, '#c0c0c0', 0.8 + Math.abs(Math.sin(t * 40))); line(c, x * 0.6, -1, x, -4, '#5a5e64', 1.4); }
      glowDot(c, 3, 2, 5, e.col || '#ff3a2a', 0.9);
    } else if (k === 'decoy') {
      if (FIG[e.src]) { c.save(); c.globalAlpha *= 0.5; FIG._tint = FIG.parseTint({ h: 180, s: 0.4, b: 1.4 }); FIG[e.src](c, e, t); FIG._tint = null; c.restore(); }
    }
  };
  // Requisiten, die vor dem Helden stehen bleiben
  FIG.prop = (c, e, t) => {
    const { poly, circ, ell, rrect, line, glowDot, emit } = FIG._h;
    const r = e.rise === undefined ? 1 : e.rise;
    c.save();
    c.scale(1, Math.max(0.01, r));
    const k = e.kind, col = e.col;
    if (k === 'sandbags') {
      const rows = [[-20, -6], [-7, -6], [6, -6], [-14, -16], [0, -16], [-7, -26]];
      for (const [x, y] of rows) { ell(c, x + 7, y, 8.5, 5.5, 0, '#a89060', '#d8c48c', 1.1); line(c, x + 2, y, x + 12, y, '#8a7448', 0.6); }
    } else if (k === 'crates') {
      rrect(c, -18, -18, 18, 18, 1.5, '#7a5430', '#c8945a', 1.2); line(c, -18, -18, 0, 0, '#5a3a20', 1.4); line(c, 0, -18, -18, 0, '#5a3a20', 1.4);
      rrect(c, 0, -14, 14, 14, 1.5, '#6a4828', '#b8844a', 1.2); line(c, 0, -7, 14, -7, '#4a3018', 1.2);
      rrect(c, -12, -32, 14, 14, 1.5, '#86603a', '#d8a466', 1.2);
      poly(c, [[-22, -10], [20, -36], [22, -32], [-20, -6]], '#5a3e22', '#a07a4a', 1);
    } else if (k === 'riot') {
      rrect(c, -4, -62, 14, 60, 4, 'rgba(40,50,60,0.92)', '#a0b0c0', 1.6);
      rrect(c, -1, -56, 8, 18, 2, 'rgba(120,200,255,0.35)', '#cfe8ff', 1);
      rrect(c, -1, -30, 8, 4, 1, '#e8e8e8', null);
      line(c, -4, -2, -10, 4, '#2a2a2a', 2); line(c, 10, -2, 16, 4, '#2a2a2a', 2);
    } else if (k === 'stonewall') {
      for (let row = 0; row < 4; row++) for (let i = 0; i < 2 + (row % 2); i++) {
        const w = 13, x = -16 + i * 14 - (row % 2) * 7;
        rrect(c, x, -12 - row * 11, w, 10, 2, row % 2 ? '#6a6670' : '#7a7680', '#b0aab8', 1);
      }
      for (let i = 0; i < 4; i++) circ(c, -12 + i * 8, -44 + (i % 2) * 3, 2, '#5a8a4a', null);
    } else if (k === 'bulkhead') {
      rrect(c, -6, -64, 18, 62, 4, '#7a5a24', '#ffd27a', 1.8);
      circ(c, 3, -46, 6, '#1a3a3a', '#ffd27a', 1.6); glowDot(c, 3, -46, 8, '#9fe8ff', 0.4);
      for (let i = 0; i < 6; i++) { circ(c, -3, -58 + i * 10, 1.2, '#ffe0a0', null); circ(c, 9, -58 + i * 10, 1.2, '#ffe0a0', null); }
      rrect(c, -10, -6, 26, 6, 2, '#4a3418', '#a07a3a', 1);
    } else if (k === 'icewall') {
      const sh = [[-14, 0, -30], [-6, 0, -44], [2, 0, -36], [10, 0, -50], [16, 0, -28]];
      for (const [x, y, h] of sh) poly(c, [[x - 6, y], [x, h], [x + 6, y]], 'rgba(180,230,255,0.75)', '#ffffff', 1);
      glowDot(c, 2, -24, 30, '#8fd8ff', 0.4);
    } else if (k === 'mirror') {
      poly(c, [[-2, -64], [10, -60], [10, -2], [-2, -6]], 'rgba(200,220,255,0.55)', '#ffffff', 1.4);
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 0.6;
      const sx = ((t * 0.6) % 1) * 60 - 64;
      line(c, -2, sx, 10, sx + 8, '#ffffff', 2); c.restore();
      glowDot(c, 4, -34, 26, '#c8b0ff', 0.35);
    } else if (k === 'turret') {
      line(c, 0, -14, -10, 0, '#3a3e34', 2); line(c, 0, -14, 10, 0, '#3a3e34', 2); line(c, 0, -14, 0, 0, '#3a3e34', 2);
      rrect(c, -8, -24, 16, 10, 3, '#4a5040', '#a0a888', 1.2);
      rrect(c, 6, -22, 16, 4, 1, '#2a2e24', '#8a8a7a', 0.8);
      glowDot(c, -2, -19, 5, '#ff3a2a', 0.6 + Math.sin(t * 6) * 0.3);
    } else if (k === 'runes') {
      for (let i = 0; i < 3; i++) {
        const y = -18 - i * 20 + Math.sin(t * 2 + i) * 3;
        poly(c, [[-5, y - 8], [5, y - 8], [7, y + 6], [-7, y + 6]], '#4a4458', '#c890ff', 1.2);
        line(c, -2, y - 4, 2, y + 2, '#e0c0ff', 1.2); line(c, 2, y - 4, -2, y + 2, '#e0c0ff', 1.2);
        glowDot(c, 0, y, 16, col || '#c890ff', 0.5 + Math.sin(t * 3 + i) * 0.2);
      }
    }
    c.restore();
    // Kuppeln und Ringe um den Helden (nicht gestaucht)
    if (k === 'dome' || k === 'firewall' || k === 'bell') {
      const R = 48 * r, cy = -44;
      c.save();
      if (k === 'bell') {
        c.globalAlpha *= 0.7;
        c.beginPath(); c.ellipse(0, cy, R * 0.85, R * 1.05, 0, Math.PI, 0); c.lineTo(R * 0.85, 2); c.lineTo(-R * 0.85, 2); c.closePath();
        c.fillStyle = 'rgba(160,110,40,0.35)'; c.fill(); c.strokeStyle = FIG._h.fc('#ffd27a'); c.lineWidth = 2.4; c.stroke();
        for (let i = 0; i < 3; i++) circ(c, -18 + i * 18, cy - 10 + Math.abs(i - 1) * 6, 5, 'rgba(160,230,255,0.4)', '#ffd27a', 1.2);
      } else {
        const cc = k === 'firewall' ? '#ff8a2a' : (col || '#4ff0ff');
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha *= 0.22 + Math.sin(t * 3) * 0.05;
        c.drawImage(FX.glow(cc), -R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
        c.globalAlpha = (e.alpha === undefined ? 1 : e.alpha) * (0.55 + (e.flash || 0) * 0.4);
        c.strokeStyle = cc; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(0, cy, R * 0.8, R, 0, 0, Math.PI * 2); c.stroke();
        c.globalAlpha *= 0.4; c.lineWidth = 0.8;
        for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(0, cy, Math.abs(R * 0.8 * Math.cos(i * 0.5 + t * 0.8)), R, 0, 0, Math.PI * 2); c.stroke(); }
        if (k === 'firewall') for (let i = 0; i < 4; i++) { const y = cy - R + ((t * 40 + i * 25) % (R * 2)); line(c, -R * 0.5, y, R * 0.5, y, '#ffcf6a', 0.8); }
      }
      c.restore();
    }
    if (k === 'firering') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.globalAlpha *= 0.4;
      c.drawImage(FX.glow('#ff7a2a'), -40, -30, 80, 40);
      c.restore();
      if (Math.random() < 0.6) { const a = Math.random() * Math.PI * 2; emit(c, Math.cos(a) * 30, Math.sin(a) * 6, { vy: -rnd(60, 120) * U(), life: rnd(0.3, 0.6), size: rnd(3, 6) * U(), color: Math.random() < 0.5 ? '#ff8a2a' : '#ffd27a', type: 'glow', drag: 1 }); }
    }
  };

  /* ---------- Requisiten-Verwaltung ---------- */
  const DOME_KINDS = ['dome', 'firewall', 'bell', 'firering'];
  function placeProp(kind, col) {
    if (!B) return;
    const p = P(), u = U();
    if (B.prop && !B.prop.dying && B.prop.kind === kind) {
      B.prop.flash = 1;
      FX.tween(B.prop, { sy: 1.12 }, 120, 'out').then(() => B.prop && FX.tween(B.prop, { sy: 1 }, 200, 'in'));
      return;
    }
    if (B.prop) crumble(B.prop);
    const around = DOME_KINDS.includes(kind);
    const e = tempEnt({ fig: 'prop', kind, col, x: p.x + (around ? 0 : 34 * u * p.s), y: S.groundY + 1, s: p.s, z: around ? 2.6 : 2.5, rise: 0, noShadow: around });
    e.shadowW = 18;
    B.prop = e;
    FX.tween(e, { rise: 1 }, kind === 'sandbags' || kind === 'crates' || kind === 'stonewall' ? 380 : 260, 'back');
    const cx = e.x, cy = S.groundY - 20 * u * p.s;
    if (kind === 'sandbags' || kind === 'crates' || kind === 'stonewall') {
      FX.smoke(cx, S.groundY - 4 * u, { n: 5, color: '#8a7a5a', alpha: 0.35 });
      FX.shake(0.12);
    } else if (around) FX.ring(cx, S.groundY - 44 * u * p.s, { color: kind === 'firewall' ? '#ff8a2a' : kind === 'bell' ? '#ffd27a' : (col || '#4ff0ff'), grow: 260, life: 0.5, lw: 3, r0: 20 });
    else FX.burst(cx, cy, { n: 16, speed: 160, color: kind === 'icewall' ? '#bfeaff' : '#ffd27a', type: kind === 'icewall' ? 'shard' : 'spark', grav: 200 * u });
  }
  function crumble(e) {
    if (!e || e.dying) return;
    e.dying = true;
    const u = U();
    if (!DOME_KINDS.includes(e.kind)) {
      const col = { sandbags: '#a89060', crates: '#7a5430', stonewall: '#7a7680', bulkhead: '#c8a050', icewall: '#bfeaff', mirror: '#d8e0ff', riot: '#8090a0', runes: '#c890ff', turret: '#6a7060' }[e.kind] || '#a0a0a0';
      for (let i = 0; i < 14; i++) FX.spawn({ x: e.x + rnd(-14, 14) * u, y: S.groundY - rnd(4, 40) * u * e.s, vx: rnd(-90, 120) * u, vy: rnd(-200, -60) * u, life: rnd(0.5, 0.9), size: rnd(2, 4) * u, color: col, type: e.kind === 'icewall' || e.kind === 'mirror' ? 'shard' : 'square', grav: 700 * u, rot: Math.random() * 3, vr: rnd(-8, 8) });
    }
    FX.tween(e, { alpha: 0, rise: 0.2 }, 380, 'in').then(() => killEnt(e));
    if (B && B.prop === e) B.prop = null;
  }
  function propTick() {
    if (!B) return;
    if (B.prop && !B.prop.dying && B.player.block <= 0) crumble(B.prop);
    if (B.prop && B.prop.flash > 0) B.prop.flash = Math.max(0, B.prop.flash - 0.05);
    if (B.decoy && !B.decoy.dying && !(B.player.st.evade > 0)) {
      B.decoy.dying = true;
      const d = B.decoy;
      FX.burst(d.x, d.y - 50 * U() * d.s, { n: 20, speed: 160, color: '#4ff0ff', type: 'square', grav: 0 });
      FX.tween(d, { alpha: 0 }, 300).then(() => killEnt(d));
      B.decoy = null;
    }
  }
  // Treffer auf Block: Requisit erzittert
  const _impactC = impact;
  impact = function (t, dmg, res, opts = {}) {
    try {
      if (B && t && t.isPlayer && res && res.blocked > 0 && B.prop && !B.prop.dying) {
        const e = B.prop, u = U();
        e.flash = 1;
        FX.tween(e, { ox: 3 * u }, 50, 'out').then(() => FX.tween(e, { ox: 0 }, 140, 'out'));
        FX.burst(e.x + 8 * u, S.groundY - 30 * u * e.s, { n: 8, speed: 140, color: '#ffffff', type: 'spark', grav: 300 * u });
      }
    } catch (e) { /* egal */ }
    return _impactC(t, dmg, res, opts);
  };
  // Dauer-Deko für Kräfte (Stacheldraht, Drohne, Adler …)
  function addDeco(kind, col) {
    if (!B) return;
    B.deco = B.deco || {};
    if (B.deco[kind]) { B.deco[kind].flash = 1; return; }
    const p = P(), u = U();
    let e;
    if (kind === 'barbed') e = tempEnt({ fig: 'deco', kind, x: p.x + 46 * u * p.s, y: S.groundY, z: 2.4, rise: 0 });
    else if (kind === 'drone') e = tempEnt({ fig: 'fxo', kind: 'drone', col: col || '#ff3a2a', x: p.x - 20 * u, y: p.y - 110 * u * p.s, z: 4, follow: 'drone' });
    else if (kind === 'eagle') e = tempEnt({ fig: 'fxo', kind: 'eagle', x: p.x, y: p.y - 150 * u, z: 4, follow: 'eagle' });
    else e = tempEnt({ fig: 'deco', kind, x: p.x, y: S.groundY, z: 2.7, follow: 'player' });
    B.deco[kind] = e;
    if (e.rise !== undefined) FX.tween(e, { rise: 1 }, 400, 'back');
  }
  FIG.deco = (c, e, t) => {
    const { poly, line, glowDot, emit } = FIG._h;
    const p = B && B.player && B.player.ent;
    if (e.follow === 'player' && p) { e.x = p.x + p.ox; e.s = p.s; }
    if (e.kind === 'barbed') {
      const r = e.rise === undefined ? 1 : e.rise;
      c.save(); c.scale(1, Math.max(0.01, r));
      line(c, -16, 0, -16, -26, '#5a4a3a', 2.2); line(c, 16, 0, 16, -26, '#5a4a3a', 2.2);
      c.strokeStyle = FIG._h.fc('#9a9a9a'); c.lineWidth = 1;
      for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-14 + i * 5.6, -14, 4, 10, 0.2, 0, Math.PI * 2); c.stroke(); }
      for (let i = 0; i < 8; i++) line(c, -16 + i * 4.5, -20, -14 + i * 4.5, -23, '#d0d0d0', 0.8);
      c.restore();
    } else if (e.kind === 'thorns') {
      for (let i = 0; i < 6; i++) {
        const a = t * 1.6 + i * Math.PI / 3, x = Math.cos(a) * 26, y = -44 + Math.sin(a) * 8;
        if (Math.sin(a) < 0) continue;
        poly(c, [[x - 2, y], [x, y - 6], [x + 2, y]], '#ffd04a', null);
        glowDot(c, x, y - 3, 6, '#ffd04a', 0.6);
      }
    } else if (e.kind === 'electro') {
      if (Math.random() < 0.25) {
        const a = Math.random() * Math.PI * 2;
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#8fe8ff'; c.lineWidth = 1.2;
        c.beginPath(); let x = Math.cos(a) * 14, y = -44 + Math.sin(a) * 30; c.moveTo(x, y);
        for (let i = 0; i < 4; i++) { x += rnd(-8, 8); y += rnd(-8, 8); c.lineTo(x, y); }
        c.stroke(); c.restore();
      }
      glowDot(c, 0, -44, 40, '#4ff0ff', 0.1);
    }
  };
  // Drohne und Adler folgen dem Helden
  const _tickDeco = () => {
    if (!B || !B.deco) return;
    const p = P(), u = U(), t = S.t;
    const d = B.deco.drone; if (d) { d.x = p.x + p.ox - 22 * u + Math.sin(t * 1.3) * 6 * u; d.y = p.y - 112 * u * p.s + Math.sin(t * 2.6) * 4 * u; }
    const a = B.deco.eagle; if (a) { a.x = p.x + 60 * u + Math.cos(t * 0.8) * 70 * u; a.y = S.groundY - 210 * u + Math.sin(t * 1.6) * 16 * u; a.face = Math.sin(t * 0.8) > 0 ? -1 : 1; }
  };
  setInterval(() => { try { _tickDeco(); } catch (e) { /* egal */ } }, 16);

  /* ---------- Einzeltreffer ---------- */
  const _strike = animStrike;
  const STRIKE = {
    async drill(t, k, o) {
      await _strike(t, Object.assign({}, o, { anim: 'thrust' }), k);
      const h = hitPoint(t), u = U();
      for (let i = 0; i < 26; i++) FX.spawn({ x: h.x, y: h.y, vx: rnd(-260, 80) * u, vy: rnd(-260, 120) * u, life: rnd(0.2, 0.5), size: 2.4 * u, color: i % 2 ? '#ffd27a' : '#ffffff', type: 'spark', grav: 600 * u, drag: 1 });
      FX.ring(h.x, h.y, { color: '#ffcf6a', grow: 160, life: 0.3, lw: 3, r0: 6 });
      sfx('slash');
    },
    async shotgun(t, k, o) {
      await gunShot(t, o, k, 8);
      const m = tip(48);
      FX.smoke(m.x, m.y, { n: 4, color: '#c8c0b0', alpha: 0.35 });
      FX.light(m.x, m.y, { r: 120, color: '#ffd27a', life: 0.2 });
    },
    async punch(t, k, o) {
      await _strike(t, Object.assign({}, o, { anim: 'bash' }), k);
      const h = hitPoint(t), u = U();
      const ring = FX.spawn({ x: h.x, y: h.y, type: 'ring', size: 4 * u, grow: 360 * u, life: 0.3, color: curEp() === 'cyberpunk' ? '#4ff0ff' : '#ffd27a', lw: 5 * u });
      ring.flat = 1.8;
      FX.smoke(h.x - 30 * u, h.y, { n: 3, color: '#d8d0c0', alpha: 0.3 });
      FX.hitstop && FX.hitstop(0.05);
    },
    async steamring(t, k, o) {
      await _strike(t, Object.assign({}, o, { anim: 'bash' }), k);
      const h = hitPoint(t), u = U();
      for (let i = 0; i < 10; i++) FX.spawn({ x: h.x - 20 * u, y: h.y + rnd(-10, 10) * u, vx: rnd(60, 260) * u, vy: rnd(-40, 40) * u, life: rnd(0.6, 1), size: rnd(8, 14) * u, grow: 30 * u, color: '#e8e0d0', type: 'smoke', alpha: 0.35, drag: 1.5 });
      sfx('whiz');
    },
    async charge(t, k, o) {
      const p = P(), u = U(), h = hitPoint(t);
      const dx = (t.ent.x - p.x) - (t.def.w * t.ent.s + 30) * u;
      await FX.tween(p, { ox: dx * 0.9, sword: -1.2 }, 180, 'in');
      const c = tempEnt({ fig: 'fxo', kind: 'mine', style: 'claymore', x: h.x - 4 * u, y: h.y + 6 * u, s: 0.6 * p.s });
      await wait(120);
      await FX.tween(p, { ox: 0, sword: 0.35 }, 220, 'out');
      FX.text(h.x, h.y - 30 * u, 'BREACH!', { color: '#ffcf6a', size: 13 });
      await wait(180);
      killEnt(c);
      explosion(h.x, h.y, 0.9);
    },
    async rivet(t, k, o) {
      const m = chest(), h = hitPoint(t);
      const e = tempEnt({ kind: 'shell', x: m.x + 10 * U(), y: m.y, s: 0.5 * ws() });
      sfx('shot', 'bang');
      await line2(e, h.x, h.y, 150);
      killEnt(e);
      FX.burst(h.x, h.y, { n: 10, speed: 160, color: '#ffd27a', type: 'spark' });
    },
    async holy(t, k, o) {
      const h = hitPoint(t), u = U();
      FX.beam(t.ent.x, { y1: S.groundY, w: 34, life: 0.5, color: '#fff2c0', grow: 0.6 });
      FX.light(h.x, h.y, { r: 200, color: '#ffe7a0', life: 0.6 });
      for (let i = 0; i < 20; i++) FX.spawn({ x: t.ent.x + rnd(-20, 20) * u, y: rnd(0, S.groundY), vy: rnd(200, 500) * u, life: 0.4, size: 2.4 * u, color: '#fff2c0', type: 'glow' });
      sfx('cast');
      await _strike(t, Object.assign({}, o, { holy: true }), k);
    },
    async tracer(t, k, o) {
      const m = tip(50), h = hitPoint(t);
      laser(m.x, m.y, h.x, h.y, '#ffcf6a', 3, 0.25);
      FX.light(m.x, m.y, { r: 100, color: '#ffd27a', life: 0.18 });
      sfx('shot', 'bang');
      await wait(70);
      for (let i = 0; i < 3; i++) FX.spawn({ x: m.x - 20 * U(), y: m.y, vx: rnd(-80, -30) * U(), vy: rnd(-160, -90) * U(), life: 0.7, size: 2 * U(), color: '#e0b040', type: 'square', grav: 600 * U(), rot: 0, vr: 10 });
    },
    async beam(t, k, o, col = '#8fd8ff') {
      const m = tip(52), h = hitPoint(t);
      FX.light(m.x, m.y, { r: 90, color: col, life: 0.3 });
      FX.converge(m.x, m.y, { n: 14, color: col, radius: 0.4, home: 9, life: 0.3 });
      await wait(160);
      laser(m.x, m.y, h.x + 40 * U(), h.y, col, 7, 0.4);
      sfx('shot', 'laser');
      FX.burst(h.x, h.y, { n: 18, speed: 240, color: col, type: 'glow', grav: 0 });
    },
    async zap(t, k, o) {
      const m = chest(), h = hitPoint(t);
      for (let i = 0; i < 3; i++) setTimeout(() => bolt(m.x + 14 * U(), m.y, h.x, h.y, '#4ff0ff', 0.25), i * 60);
      sfx('shot', 'zap');
      await wait(160);
    },
    async mortar(t, k, o) {
      const p = P(), u = U();
      const tube = tempEnt({ kind: 'mortar', x: p.x + 26 * u * p.s, y: S.groundY - 10 * u * p.s, s: p.s, rot: -0.35, z: 3, flashK: 0 });
      tube.alpha = 0; await FX.tween(tube, { alpha: 1 }, 140);
      tube.flashK = 1; FX.tween(tube, { flashK: 0 }, 300);
      sfx('shot', 'bang'); FX.shake(0.15);
      FX.smoke(tube.x, tube.y - 30 * u * p.s, { n: 5, color: '#c8c0b0', alpha: 0.4 });
      const sh = tempEnt({ kind: 'shell', x: tube.x + 6 * u, y: tube.y - 28 * u * p.s, s: 0.8 * ws(), trail: e => { if (Math.random() < 0.6) FX.spawn({ x: e.x, y: e.y, life: 0.4, size: 3 * u, grow: 6 * u, color: '#a0a090', type: 'smoke', alpha: 0.3 }); } });
      const h = hitPoint(t);
      await arc(sh, t.ent.x, S.groundY - 10 * u, 260 * u, 700);
      killEnt(sh);
      explosion(t.ent.x, S.groundY - 20 * u, 1.3);
      FX.shake(0.4);
      FX.tween(tube, { alpha: 0 }, 300).then(() => killEnt(tube));
    },
    async anchor(t, k, o) { await skyDrop(t, 'anchor', '#ffd27a'); },
    async gigafist(t, k, o) { await skyDrop(t, 'fist', '#4ff0ff'); },
    async gravhammer(t, k, o) { await skyDrop(t, 'hammer', '#8fd8ff'); },
    async fireball(t, k, o, col = '#ff7a2a') {
      const m = tip(30), h = hitPoint(t), u = U();
      FX.converge(m.x, m.y, { n: 16, color: col, radius: 0.5, home: 8, life: 0.3 });
      await wait(140);
      const e = tempEnt({ fig: 'fxo', kind: 'none', x: m.x, y: m.y, trail: f => { FX.spawn({ x: f.x, y: f.y, vx: rnd(-40, 40) * u, vy: rnd(-40, 40) * u, life: rnd(0.25, 0.45), size: rnd(8, 14) * u, grow: -10 * u, color: Math.random() < 0.5 ? col : '#ffe7a0', type: 'glow' }); } });
      sfx('cast');
      await arc(e, h.x, h.y, 40 * u, 380);
      killEnt(e);
      explosion(h.x, h.y, 0.8);
    },
    async molotov(t, k, o) {
      const m = chest(), h = hitPoint(t), u = U();
      const e = tempEnt({ kind: 'molotov', x: m.x, y: m.y - 20 * u, s: ws() });
      await arc(e, t.ent.x, S.groundY - 8 * u, 120 * u, 460, 0.35);
      killEnt(e);
      FX.shards(t.ent.x, S.groundY - 10 * u, { n: 8, color: '#9ae070' });
      for (let i = 0; i < 30; i++) FX.spawn({ x: t.ent.x + rnd(-40, 40) * u, y: S.groundY - rnd(0, 10) * u, vy: rnd(-200, -60) * u, life: rnd(0.4, 0.9), size: rnd(5, 10) * u, color: Math.random() < 0.5 ? '#ff6a1a' : '#ffcf6a', type: 'glow', drag: 1 });
      sfx('explosion', 0.6);
    },
    async hack(t, k, o) {
      const m = head(), h = hitPoint(t), u = U();
      for (let i = 0; i < 24; i++) setTimeout(() => FX.spawn({ x: m.x, y: m.y, tx: h.x + rnd(-14, 14) * u, ty: h.y + rnd(-20, 20) * u, home: rnd(4, 7), life: 0.6, size: 3 * u, color: i % 2 ? '#4ff0ff' : '#ff3fb4', type: 'square', rot: 0 }), i * 12);
      bracket(t, '#4ff0ff', 0.8);
      sfx('shot', 'zap');
      await wait(380);
      for (let i = 0; i < 18; i++) FX.spawn({ x: h.x + rnd(-20, 20) * u, y: h.y + rnd(-30, 30) * u, vx: rnd(-100, 100) * u, life: 0.35, size: rnd(3, 7) * u, color: i % 2 ? '#4ff0ff' : '#ff3fb4', type: 'square', rot: 0 });
      t.ent.flash = 1;
    },
    async icelance(t, k, o) {
      const m = tip(30), h = hitPoint(t), u = U();
      const e = tempEnt({ kind: 'icicle', x: m.x, y: m.y, s: 1.2 * ws(), trail: f => FX.spawn({ x: f.x, y: f.y, life: 0.3, size: 2.4 * u, color: '#bfeaff', type: 'glow' }) });
      sfx('cast');
      await line2(e, h.x, h.y, 220);
      killEnt(e);
      FX.burst(h.x, h.y, { n: 18, speed: 220, color: '#bfeaff', type: 'shard', grav: 400 * u });
      FX.ring(h.x, h.y, { color: '#8fd8ff', grow: 220, life: 0.35, lw: 3 });
    },
    async knife(t, k, o, col) {
      const m = chest(), h = hitPoint(t);
      const e = tempEnt({ kind: 'knife', col, x: m.x + 10 * U(), y: m.y - 10 * U(), s: 1.1 * ws() });
      FX.tween(P(), { sword: 2.2 }, 90, 'out');
      sfx('whiz');
      await arc(e, h.x, h.y, 16 * U(), 200, 0.5);
      killEnt(e);
      FX.burst(h.x, h.y, { n: 8, speed: 140, color: col || '#ffffff', type: 'spark' });
    },
    async shuriken(t, k, o) {
      const m = chest(), h = hitPoint(t);
      for (let i = 0; i < 3; i++) {
        const e = tempEnt({ kind: 'shuriken', x: m.x + 10 * U(), y: m.y - 6 * U() + i * 6 * U(), s: ws() });
        setTimeout(() => arc(e, h.x, h.y + (i - 1) * 8 * U(), 10 * U(), 220, 0.7).then(() => { killEnt(e); FX.burst(h.x, h.y, { n: 5, speed: 120, color: '#ffffff', type: 'spark' }); }), i * 50);
      }
      sfx('whiz');
      await wait(300);
    },
    async monowire(t, k, o) {
      const m = chest(), h = hitPoint(t);
      laser(m.x, m.y, h.x + 30 * U(), h.y - 20 * U(), '#ff3fb4', 1.6, 0.3);
      await wait(90);
      FX.slash(h.x, h.y, { r: 50, color: '#ff8ad8', w: 4, a0: -2.6, a1: 0.8 });
      sfx('slash');
    },
    async ambush(t, k, o) {
      const p = P(), u = U();
      FX.smoke(p.x + p.ox, p.y - 40 * u * p.s, { n: 6, color: '#2a2030', alpha: 0.5 });
      await FX.tween(p, { alpha: 0 }, 140);
      const behind = t.ent.x + (t.def.w * t.ent.s + 22) * u - p.x;
      p.ox = behind; p.face = -1;
      FX.smoke(p.x + p.ox, p.y - 40 * u * p.s, { n: 5, color: '#2a2030', alpha: 0.5 });
      await FX.tween(p, { alpha: 1 }, 110);
      FX.tween(p, { sword: -1.8 }, 80, 'out');
      await wait(80);
      FX.tween(p, { sword: 2.4 }, 90, 'out');
      const h = hitPoint(t);
      FX.slash(h.x + 6 * u, h.y, { r: 50, color: '#d0b8ff', w: 14, a0: 0.8, a1: -2.4, flip: -1 });
      sfx('slash');
      await wait(110);
      // zurück aus dem Schatten
      setTimeout(async () => {
        if (!B) return;
        await FX.tween(p, { alpha: 0 }, 100);
        p.ox = 0; p.face = 1;
        await FX.tween(p, { alpha: 1 }, 140);
      }, 160);
    },
  };
  async function skyDrop(t, kind, col) {
    const u = U(), x = t.ent.x, gy = S.groundY;
    const sc = (kind === 'fist' ? 1.4 : 1.2) * ws();
    const e = tempEnt({ kind, col, x, y: -60 * u, s: sc, z: 5 });
    FX.light(x, gy - 100 * u, { r: 180, color: col, life: 0.5 });
    sfx('whiz');
    await FX.tween(e, { y: gy - (kind === 'anchor' ? 20 : 30) * u * sc }, 330, 'in');
    FX.shake(0.5);
    FX.hitstop && FX.hitstop(0.08);
    const ring = FX.spawn({ x, y: gy, type: 'ring', size: 10 * u, grow: 520 * u, life: 0.5, color: col, lw: 6 * u }); ring.flat = 0.25;
    FX.shards(x, gy, { n: 16, color: '#6a6070' });
    FX.smoke(x, gy - 10 * u, { n: 8, color: '#8a7a6a', alpha: 0.45 });
    sfx('boom');
    setTimeout(() => FX.tween(e, { alpha: 0, y: e.y - 20 * u }, 400).then(() => killEnt(e)), 260);
  }
  animStrike = async function (t, opts = {}, k = 0) {
    const fx = B && B.cfx;
    if (fx && fx.strike && STRIKE[fx.strike] && t && !t.dead) {
      try { await STRIKE[fx.strike](t, k, opts, fx.col); return; } catch (e) { console.warn(e); }
    }
    return _strike(t, opts, k);
  };

  /* ---------- Flächenangriffe ---------- */
  const AOE = {
    async shock(k, o, col = '#ffffff') {
      const p = P(), u = U();
      FX.tween(p, { sword: -1.8, lean: -0.1 }, 120, 'out');
      await wait(120);
      FX.tween(p, { sword: 2.4, lean: 0.12 }, 90, 'out');
      for (let i = 0; i < 2; i++) setTimeout(() => { const r = FX.spawn({ x: p.x + 30 * u, y: S.groundY - 6 * u, type: 'ring', size: 20 * u, grow: 900 * u, life: 0.5, color: col, lw: 7 * u }); r.flat = 0.22; }, i * 90);
      for (let i = 0; i < 20; i++) FX.spawn({ x: p.x + rnd(20, 300) * u, y: S.groundY - rnd(0, 8) * u, vx: rnd(60, 200) * u, vy: rnd(-120, -30) * u, life: rnd(0.4, 0.8), size: rnd(8, 14) * u, grow: 20 * u, color: '#c8c0b0', type: 'smoke', alpha: 0.25, drag: 1.4 });
      FX.shake(0.25);
      await wait(200);
    },
    async hail(k, o, col = '#ffd27a') {
      const m = tip(48), u = U();
      for (const e of alive()) for (let i = 0; i < 4; i++) setTimeout(() => { const h = hitPoint(e); laser(m.x, m.y, h.x + rnd(-12, 12) * u, h.y + rnd(-20, 20) * u, col, 2, 0.16); }, i * 40 + rnd(0, 40));
      sfx('shot', 'bang'); setTimeout(() => sfx('shot', 'bang'), 90);
      FX.light(m.x, m.y, { r: 120, color: col, life: 0.3 });
      await wait(240);
    },
    async artillery(k, o) {
      const u = U();
      const al = alive();
      sfx('whiz');
      for (const [i, e] of al.entries()) setTimeout(() => {
        const sh = tempEnt({ kind: 'shell', x: e.ent.x - 120 * u, y: -40 * u, s: 0.9 * ws(), trail: f => { if (Math.random() < 0.5) FX.spawn({ x: f.x, y: f.y, life: 0.3, size: 3 * u, color: '#a0a090', type: 'smoke', alpha: 0.3 }); } });
        line2(sh, e.ent.x, S.groundY - 10 * u, 340).then(() => { killEnt(sh); explosion(e.ent.x, S.groundY - 20 * u, 1); });
      }, i * 140);
      await wait(380 + al.length * 140);
      FX.shake(0.4);
    },
    async missiles(k, o) {
      const m = tip(40), u = U();
      const al = alive();
      let n = 0;
      for (const e of al) for (let i = 0; i < 2; i++) {
        const r = tempEnt({ kind: 'rocket', x: m.x, y: m.y, s: 0.6 * ws(), trail: f => FX.spawn({ x: f.x, y: f.y, life: 0.4, size: 3 * u, grow: 5 * u, color: '#d8d0c0', type: 'smoke', alpha: 0.4 }) });
        const h = hitPoint(e);
        setTimeout(() => arc(r, h.x + rnd(-10, 10) * u, h.y + rnd(-10, 10) * u, rnd(60, 140) * u, 460).then(() => { killEnt(r); explosion(h.x, h.y, 0.55); }), (n++) * 70);
      }
      sfx('shot', 'laser');
      await wait(560 + n * 70);
    },
    async bolts(k, o, col = '#ffe7a0') {
      const u = U();
      for (const [i, e] of alive().entries()) setTimeout(() => {
        const h = hitPoint(e);
        bolt(h.x + rnd(-30, 30) * u, -10, h.x, h.y, col, 0.3);
        FX.light(h.x, h.y, { r: 160, color: col, life: 0.3 });
        FX.burst(h.x, S.groundY, { n: 10, speed: 160, color: col, type: 'spark', grav: 300 * u });
      }, i * 70);
      FX.flash(0.15, '255,255,255');
      sfx('shot', 'zap');
      await wait(240);
    },
    async chain(k, o, col = '#c890ff') {
      const m = tip(30);
      let prev = { x: m.x, y: m.y };
      for (const e of alive()) { const h = hitPoint(e); bolt(prev.x, prev.y, h.x, h.y, col, 0.35); prev = h; }
      sfx('shot', 'zap');
      await wait(220);
    },
    async emp(k, o) {
      const p = P(), u = U();
      const c = chest();
      for (let i = 0; i < 3; i++) setTimeout(() => FX.ring(c.x, c.y, { color: '#4ab8ff', grow: 900, life: 0.6, lw: 4, r0: 10 }), i * 110);
      for (const e of alive()) { const h = hitPoint(e); for (let i = 0; i < 3; i++) setTimeout(() => bolt(h.x + rnd(-20, 20) * u, h.y - 30 * u, h.x + rnd(-20, 20) * u, h.y + 20 * u, '#8fd8ff', 0.2), 200 + i * 60); }
      sfx('shot', 'zap');
      await wait(380);
    },
    async nova(k, o) {
      const c = chest();
      FX.flash(0.35, '200,230,255');
      FX.ring(c.x, c.y, { color: '#ffffff', grow: 1200, life: 0.6, lw: 10, r0: 20 });
      FX.light(c.x, c.y, { r: 400, color: '#8fd8ff', life: 0.6 });
      sfx('boom');
      await wait(260);
    },
    async arrows(k, o) {
      const u = U();
      const m = tip(40);
      for (let i = 0; i < 6; i++) setTimeout(() => FX.spawn({ x: m.x, y: m.y, vx: 260 * u, vy: -560 * u, life: 0.35, size: 2.5 * u, color: '#e0d0b0', type: 'spark' }), i * 30);
      sfx('shot', 'arrow');
      await wait(260);
      for (const e of alive()) for (let i = 0; i < 6; i++) setTimeout(() => {
        const x = e.ent.x + rnd(-30, 30) * u;
        const a = tempEnt({ kind: 'knife', x: x - 60 * u, y: -20, s: 0.8 * ws() });
        line2(a, x, S.groundY - rnd(10, e.def.h * e.ent.s * 0.8) * u, 220).then(() => { killEnt(a); FX.burst(x, S.groundY - 10 * u, { n: 3, speed: 80, color: '#c8b090', type: 'spark' }); });
      }, i * 45);
      await wait(380);
    },
    async inferno(k, o, col = '#ff7a2a') {
      const u = U();
      for (const e of alive()) {
        for (let i = 0; i < 26; i++) setTimeout(() => FX.spawn({ x: e.ent.x + rnd(-36, 36) * u, y: S.groundY - rnd(0, 10) * u, vy: rnd(-320, -120) * u, life: rnd(0.4, 0.9), size: rnd(6, 13) * u, grow: -6 * u, color: Math.random() < 0.6 ? col : '#ffe7a0', type: 'glow', drag: 0.8 }), i * 12);
        FX.light(e.ent.x, S.groundY - 40 * u, { r: 200, color: col, life: 0.7 });
      }
      sfx('explosion', 0.7);
      await wait(320);
    },
    async napalm(k, o) {
      const u = U(), al = alive();
      const xs = al.map(e => e.ent.x);
      const x0 = Math.min(...xs) - 60 * u, x1 = Math.max(...xs) + 60 * u;
      const jet = tempEnt({ fig: 'jet', x: -80 * u, y: S.groundY - 260 * u, s: 1.2 * ws(), z: 5 });
      sfx('whiz');
      FX.tween(jet, { x: S.W + 120 * u }, 900, 'lin').then(() => killEnt(jet));
      await wait(380);
      for (let i = 0; i <= 10; i++) setTimeout(() => {
        const x = x0 + (x1 - x0) * i / 10;
        for (let j = 0; j < 8; j++) FX.spawn({ x: x + rnd(-10, 10) * u, y: S.groundY - rnd(0, 6) * u, vy: rnd(-300, -100) * u, life: rnd(0.5, 1), size: rnd(8, 14) * u, color: Math.random() < 0.5 ? '#ff6a1a' : '#ffcf6a', type: 'glow', drag: 0.8 });
        FX.smoke(x, S.groundY - 30 * u, { n: 1, color: '#2a2020', alpha: 0.4 });
      }, i * 30);
      sfx('explosion', 1.2);
      await wait(400);
    },
    async meteor(k, o) {
      const u = U(), al = alive();
      const cx = al.reduce((a, e) => a + e.ent.x, 0) / al.length;
      const r = tempEnt({ kind: 'rock', x: cx - 260 * u, y: -80 * u, s: 2.2 * ws(), z: 5, trail: f => { for (let i = 0; i < 2; i++) FX.spawn({ x: f.x + rnd(-8, 8) * u, y: f.y + rnd(-8, 8) * u, vx: rnd(-60, 0) * u, vy: rnd(-60, 0) * u, life: 0.5, size: rnd(8, 16) * u, grow: -8 * u, color: Math.random() < 0.5 ? '#ff7a2a' : '#ffd27a', type: 'glow' }); } });
      sfx('riser', 0.6);
      await line2(r, cx, S.groundY - 20 * u, 520);
      killEnt(r);
      explosion(cx, S.groundY - 20 * u, 2);
      FX.flash(0.5, '255,180,120');
      FX.shake(0.7);
      await wait(120);
    },
    async glitch(k, o) {
      const u = U();
      for (const e of alive()) {
        bracket(e, '#ff3fb4', 0.9);
        const h = hitPoint(e);
        for (let i = 0; i < 30; i++) setTimeout(() => FX.spawn({ x: h.x + rnd(-40, 40) * u, y: h.y + rnd(-60, 40) * u, vx: rnd(-200, 200) * u, life: 0.3, size: rnd(4, 12) * u, color: i % 3 ? '#4ff0ff' : '#ff3fb4', type: 'square', rot: 0 }), i * 10);
      }
      FX.flash(0.2, '255,80,200');
      sfx('shot', 'zap');
      await wait(340);
    },
    async darts(k, o) {
      const m = chest(), u = U();
      for (const e of alive()) for (let i = 0; i < 3; i++) {
        const d = tempEnt({ kind: 'knife', col: '#9aff6a', x: m.x, y: m.y, s: 0.6 * ws() });
        const h = hitPoint(e);
        setTimeout(() => arc(d, h.x + rnd(-10, 10) * u, h.y + rnd(-14, 14) * u, 10 * u, 200).then(() => killEnt(d)), i * 40);
      }
      sfx('whiz');
      await wait(300);
    },
    async blackhole(k, o) {
      const u = U(), al = alive();
      const cx = al.reduce((a, e) => a + e.ent.x, 0) / al.length, cy = S.groundY - 70 * u;
      const bh = tempEnt({ fig: 'blackhole', x: cx, y: cy, r: 0, s: 1, z: 5 });
      await FX.tween(bh, { r: 34 }, 300, 'out');
      for (let i = 0; i < 40; i++) FX.spawn({ x: cx + rnd(-160, 160) * u, y: cy + rnd(-120, 120) * u, tx: cx, ty: cy, home: rnd(3, 6), life: 0.6, size: 2.4 * u, color: '#b48aff', type: 'glow' });
      al.forEach(e => FX.tween(e.ent, { ox: (cx - e.ent.x) * 0.15 }, 300, 'in'));
      await wait(380);
      FX.tween(bh, { r: 0 }, 160, 'in').then(() => killEnt(bh));
      FX.flash(0.4, '200,180,255');
      FX.ring(cx, cy, { color: '#b48aff', grow: 700, life: 0.5, lw: 8 });
      al.forEach(e => FX.tween(e.ent, { ox: 0 }, 300, 'out'));
      sfx('boom');
    },
  };
  const _hitAll = api.hitAll;
  api.hitAll = async function (base, opts = {}) {
    const fx = B && B.cfx;
    if (!fx || !fx.aoe || !AOE[fx.aoe]) return _hitAll.call(api, base, opts);
    const times = opts.times || 1;
    base += atkBonus();
    if (B.turnFirst && hasGear('w_open')) base += 6;
    B.turnFirst = false;
    if (B.player.st.focus > 0) { base *= 2; B.player.st.focus--; FX.text(pe().x, pe().y - 112 * U(), 'Fokus ×2', { color: '#ffe7a0', size: 15 }); }
    for (let k = 0; k < times; k++) {
      if (B.over || !alive().length) break;
      try { await AOE[fx.aoe](k, opts, fx.col); } catch (e) { console.warn(e); }
      let b = base;
      if (B.firstAtk && hasRelic('wetzstein')) { b += 8; B.firstAtk = false; }
      for (const e of alive()) hitEnemy(e, calcDmg(b, B.player, e), opts);
      await wait(times > 1 ? 140 : 100);
    }
    B.firstAtk = false;
    await animReturn();
  };

  /* ---------- Vorspiele für Fertigkeiten ---------- */
  const PRE = {
    async steam() {
      const p = P(), u = U(), c = chest();
      for (let i = 0; i < 18; i++) FX.spawn({ x: c.x + rnd(-14, 14) * u, y: c.y - rnd(0, 30) * u, vx: rnd(-120, 120) * u, vy: rnd(-200, -60) * u, life: rnd(0.6, 1.2), size: rnd(8, 16) * u, grow: 30 * u, color: '#ece4d4', type: 'smoke', alpha: 0.4, drag: 1.2 });
      FX.text(c.x, c.y - 70 * u, 'Zischhh!', { color: '#ece4d4', size: 13 });
      sfx('whiz');
      await wait(260);
    },
    async radio() {
      const h = head(), u = U();
      const r = tempEnt({ kind: 'radio', x: h.x + 16 * u, y: h.y + 8 * u, s: ws() });
      for (let i = 0; i < 3; i++) setTimeout(() => FX.ring(h.x + 16 * u, h.y - 4 * u, { color: '#6aff6a', grow: 160, life: 0.5, lw: 2, r0: 4 }), i * 120);
      FX.text(h.x, h.y - 30 * u, '„Verstanden!"', { color: '#b0ffb0', size: 12 });
      await wait(420);
      FX.tween(r, { alpha: 0 }, 200).then(() => killEnt(r));
    },
    async syringe(col = '#ff4fd0') {
      const c = chest(), u = U();
      const s = tempEnt({ kind: 'syringe', col, x: c.x + 24 * u, y: c.y - 6 * u, s: ws(), rot: Math.PI * 0.85, fill: 1 });
      await FX.tween(s, { x: c.x + 6 * u }, 160, 'in');
      await FX.tween(s, { fill: 0 }, 260, 'lin');
      for (let i = 0; i < 16; i++) FX.spawn({ x: c.x + rnd(-10, 10) * u, y: c.y + rnd(-20, 20) * u, vx: rnd(-90, 90) * u, vy: rnd(-140, -20) * u, life: 0.6, size: 2.6 * u, color: col, type: 'glow' });
      pe().flash = 0.6;
      FX.tween(s, { alpha: 0 }, 200).then(() => killEnt(s));
    },
    async scan() {
      const u = U(), al = alive();
      if (!al.length) return;
      const x0 = Math.min(...al.map(e => e.ent.x)) - 60 * u, x1 = Math.max(...al.map(e => e.ent.x)) + 60 * u;
      const o = { x: x0 };
      const iv = setInterval(() => scanline(o.x, S.groundY - 220 * u, S.groundY, '#4ff0ff', 0.12), 16);
      al.forEach(e => bracket(e, '#4ff0ff', 1.1));
      sfx('shimmer');
      await FX.tween(o, { x: x1 }, 420, 'inOut');
      clearInterval(iv);
    },
    async sonar() {
      const c = chest();
      for (let i = 0; i < 4; i++) setTimeout(() => FX.ring(c.x, c.y, { color: '#9fe8ff', grow: 700, life: 0.8, lw: 2, r0: 10 }), i * 140);
      alive().forEach(e => setTimeout(() => bracket(e, '#9fe8ff', 0.8), 300));
      sfx('turn');
      await wait(360);
    },
    async ink() {
      const u = U();
      for (const e of alive()) FX.smoke(e.ent.x, S.groundY - 40 * u, { n: 8, color: '#0a0812', alpha: 0.6 });
      await wait(260);
    },
    async flashbang() {
      const c = chest(), u = U(), al = alive();
      const cx = al.reduce((a, e) => a + e.ent.x, 0) / al.length;
      const g = tempEnt({ kind: 'mag', x: c.x, y: c.y - 10 * u, s: ws() });
      await arc(g, cx, S.groundY - 8 * u, 100 * u, 380, 0.4);
      killEnt(g);
      FX.flash(0.75, '255,255,255');
      FX.ring(cx, S.groundY - 20 * u, { color: '#ffffff', grow: 800, life: 0.4, lw: 6 });
      await wait(200);
    },
    async glitch() { await AOE.glitch(0, {}); },
    async neural() {
      const c = chest();
      for (const e of alive()) { const h = hitPoint(e); for (let i = 0; i < 3; i++) setTimeout(() => FX.ring(h.x, h.y - 20 * U(), { color: '#b48aff', grow: 200, life: 0.5, lw: 2, r0: 4 }), i * 90); }
      FX.ring(c.x, c.y, { color: '#b48aff', grow: 600, life: 0.6, lw: 3 });
      await wait(300);
    },
    async airsupport() {
      const u = U();
      for (let i = 0; i < 2; i++) {
        const jet = tempEnt({ fig: 'jet', x: -100 * u - i * 70 * u, y: S.groundY - 280 * u - i * 26 * u, s: 1.1 * ws(), z: 5 });
        FX.tween(jet, { x: S.W + 160 * u }, 1000, 'lin').then(() => killEnt(jet));
      }
      sfx('riser', 0.8);
      FX.text(S.W / 2, S.groundY - 230 * u, 'Luftunterstützung!', { color: '#ffd27a', size: 14 });
      await wait(500);
    },
    async trap(style) {
      const u = U();
      const al = alive();
      const xs = al.map(e => e.ent.x);
      const x = Math.min(...xs) - 50 * u;
      const m = tempEnt({ kind: 'mine', style, x, y: S.groundY, s: ws(), alpha: 0, z: 2 });
      await FX.tween(m, { alpha: 1 }, 200);
      await wait(260);
      if (style === 'claymore' || style === 'mine' || style === 'grav') {
        if (style === 'grav') { FX.ring(x, S.groundY - 20 * u, { color: '#8fd8ff', grow: 500, life: 0.5, lw: 4 }); al.forEach(e => FX.tween(e.ent, { oy: -18 * u }, 160, 'out').then(() => FX.tween(e.ent, { oy: 0 }, 260, 'in'))); }
        else { FX.burst(x, S.groundY - 10 * u, { n: 30, speed: 420, color: '#ffd27a', type: 'spark', angle: 0, spread: 0.6 }); sfx('explosion', 0.6); }
        killEnt(m);
      } else {
        al.forEach(e => { e.ent.flash = 1; });
        setTimeout(() => FX.tween(m, { alpha: 0 }, 400).then(() => killEnt(m)), 900);
      }
    },
    async laserdot(t) {
      const tg = t || alive()[0];
      if (!tg) return;
      const m = tip(48), h = hitPoint(tg);
      laser(m.x, m.y, h.x, h.y, '#ff2a2a', 1, 0.7);
      bracket(tg, '#ff4a3a', 1);
      FX.spawn({ x: h.x, y: h.y, life: 0.8, size: 6 * U(), color: '#ff2a2a', type: 'glow' });
      await wait(320);
    },
    async laserdots() {
      const m = tip(48);
      for (const e of alive()) { const h = hitPoint(e); laser(m.x, m.y, h.x, h.y, '#ff2a2a', 1, 0.7); bracket(e, '#ff4a3a', 1); }
      await wait(320);
    },
    async reload() {
      const m = chest(), u = U();
      const mag = tempEnt({ kind: 'mag', x: m.x + 10 * u, y: m.y + 6 * u, s: ws() });
      FX.tween(mag, { y: S.groundY - 4 * u, rot: 1.4 }, 300, 'in').then(() => setTimeout(() => FX.tween(mag, { alpha: 0 }, 300).then(() => killEnt(mag)), 400));
      FX.text(m.x, m.y - 60 * u, '*klick*', { color: '#e0e0e0', size: 12 });
      sfx('click');
      await wait(260);
    },
    async sandevistan() {
      const p = P(), u = U();
      FX.slowmo && FX.slowmo(0.4);
      for (let i = 0; i < 5; i++) setTimeout(() => { const g = tempEnt({ fig: 'fxo', kind: 'decoy', src: p.fig, ep: p.ep, x: p.x + p.ox - i * 8 * u, y: p.y, s: p.s, face: 1, sword: p.sword, alpha: 0.5 - i * 0.08, z: 1.5 }); FX.tween(g, { alpha: 0 }, 500).then(() => killEnt(g)); }, i * 50);
      FX.text(p.x, p.y - 130 * u * p.s, 'SANDEVISTAN', { color: '#9aff4a', size: 14 });
      await wait(450);
      FX.slowmo && FX.slowmo(1);
    },
    async frost() {
      const c = chest(), u = U();
      FX.ring(c.x, c.y, { color: '#bfeaff', grow: 900, life: 0.6, lw: 5 });
      for (const e of alive()) { const h = hitPoint(e); FX.burst(h.x, h.y, { n: 14, speed: 160, color: '#bfeaff', type: 'shard', grav: 200 * u }); e.ent.flash = 0.6; }
      sfx('shimmer');
      await wait(260);
    },
    async flames(col = '#ff7a2a') {
      const u = U(), al = alive();
      const x0 = Math.min(...al.map(e => e.ent.x)) - 70 * u;
      for (let i = 0; i < 5; i++) setTimeout(() => {
        for (let j = 0; j < 10; j++) FX.spawn({ x: x0 + rnd(-8, 8) * u, y: S.groundY - (i * 22 + rnd(0, 20)) * u, vy: rnd(-260, -80) * u, life: rnd(0.4, 0.8), size: rnd(6, 12) * u, color: Math.random() < 0.5 ? col : '#ffe7a0', type: 'glow', drag: 0.8 });
      }, i * 40);
      FX.light(x0, S.groundY - 50 * u, { r: 200, color: col, life: 0.6 });
      sfx('explosion', 0.4);
      await wait(260);
    },
    async poison() {
      const u = U();
      for (const e of alive()) for (let i = 0; i < 8; i++) FX.spawn({ x: e.ent.x + rnd(-30, 30) * u, y: S.groundY - rnd(10, 60) * u, vx: rnd(-20, 20) * u, vy: rnd(-30, -5) * u, life: rnd(1, 1.6), size: rnd(14, 24) * u, grow: 20 * u, color: '#7aff4a', type: 'smoke', alpha: 0.35, drag: 1 });
      await wait(260);
    },
    async puff() {
      const p = P(), u = U();
      FX.smoke(p.x + p.ox, p.y - 40 * u * p.s, { n: 8, color: '#2a2438', alpha: 0.55 });
      FX.tween(p, { alpha: 0.3 }, 120).then(() => FX.tween(p, { alpha: 1 }, 300));
      await wait(180);
    },
    async decoy() {
      const p = P(), u = U();
      if (B.decoy) return;
      const d = tempEnt({ fig: 'fxo', kind: 'decoy', src: p.fig, ep: p.ep, x: p.x + 40 * u * p.s, y: p.y, s: p.s, face: 1, sword: 0.35, z: 2.8, alpha: 0 });
      B.decoy = d;
      FX.tween(d, { alpha: 1 }, 250);
      FX.burst(d.x, d.y - 50 * u * p.s, { n: 20, speed: 160, color: '#4ff0ff', type: 'square', grav: 0 });
      await wait(200);
    },
    async afterimage() {
      const p = P(), u = U();
      for (let i = 0; i < 4; i++) setTimeout(() => { const g = tempEnt({ fig: 'fxo', kind: 'decoy', src: p.fig, ep: p.ep, x: p.x + p.ox + (i - 1.5) * 14 * u, y: p.y, s: p.s, face: 1, sword: p.sword, alpha: 0.45, z: 1.5 }); FX.tween(g, { alpha: 0 }, 420).then(() => killEnt(g)); }, i * 45);
      await wait(220);
    },
  };

  /* ---------- Karten verdrahten ---------- */
  function parse(s) {
    if (!s) return null;
    const [pre, a, b] = s.split(':');
    if (pre === 'a') return { aoe: a, col: b };
    if (pre === 'p') return { pre: a, arg: b };
    if (pre === 'w') return { wall: a, col: b };
    if (pre === 'd') return { deco: a, col: b };
    return { strike: pre, col: a };
  }
  function specFor(id) {
    const row = CARD_FX[id];
    if (!row) return null;
    return parse(row[EP_INDEX(curEp())]);
  }
  for (const id of Object.keys(CARDS)) {
    const d = CARDS[id];
    if (!CARD_FX[id] || typeof d.play !== 'function') continue;
    const orig = d.play;
    d.play = async function (g, t, v, ci) {
      const fx = B ? specFor(id) : null;
      if (!fx) return orig.call(this, g, t, v, ci);
      const prev = B.cfx;
      B.cfx = fx;
      try {
        if (fx.pre && PRE[fx.pre]) { try { await PRE[fx.pre](fx.pre === 'laserdot' ? t : fx.arg); } catch (e) { console.warn(e); } }
        return await orig.call(this, g, t, v, ci);
      } finally {
        if (B) {
          B.cfx = prev;
          if (fx.deco) { try { addDeco(fx.deco, fx.col); } catch (e) { /* egal */ } }
        }
      }
    };
  }
  // Deckung: Requisit aufbauen
  const _block = api.block;
  api.block = async function (n, quick) {
    const fx = B && B.cfx;
    if (fx && fx.wall) {
      B.player.block += n;
      try { placeProp(fx.wall, fx.col); } catch (e) { console.warn(e); }
      try { SND.sfx.block(); } catch (e) { /* egal */ }
      FX.text(pe().x, pe().y - 112 * U() * pe().s, `+${n} Block`, { color: '#8fd0ff', size: 16 });
      updateBattleUI();
      await wait(quick ? 160 : 320);
      return;
    }
    return _block.call(api, n, quick);
  };
  FIG.none = () => {};
  FIG.fxo.none = true;
})();
