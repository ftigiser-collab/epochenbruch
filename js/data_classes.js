'use strict';
/* =========================================================
   EPOCHENBRUCH – Klassen Schütze, Arkanist, Schatten
   Gleiche Struktur wie die Vorhut: eigene Karten (cls),
   Gestalt je Epoche, Spezial und Finisher je Epoche.
   ========================================================= */

/* ---------- Gestalten je Epoche (Index = Akt-1) ---------- */
const CLASS_FORMS = {
  schuetze: [
    { form: 'Waldläufer', style: 'ranged', proj: '#ffe7a0', fx: '#ffe7a0', special: { name: 'Präzisionsschuss', color: '#ffe7a0' }, finisher: { name: 'Pfeilsturm', fn: 'volley', color: '#ffd27a' } },
    { form: 'Revolverheld', style: 'ranged', proj: '#ffcf6a', fx: '#ffb060', special: { name: 'Kunstschuss', color: '#ffcf6a' }, finisher: { name: 'Revolverballade', fn: 'volley', color: '#ffb060' } },
    { form: 'Sniper', style: 'ranged', proj: '#fff0c0', fx: '#ffcc66', special: { name: 'Durchschuss', color: '#fff0c0' }, finisher: { name: 'Präzisionsschlag', fn: 'volley', color: '#ff6a2a' } },
    { form: 'Smartgun-Söldner', style: 'ranged', proj: '#ff4fd0', fx: '#ff4fd0', special: { name: 'Zielsuchender Schuss', color: '#ff4fd0' }, finisher: { name: 'Smartlink-Salve', fn: 'volley', color: '#ff3fb4' } },
    { form: 'Railgun-Schütze', style: 'ranged', proj: '#8fd8ff', fx: '#8fd8ff', special: { name: 'Railshot', color: '#8fd8ff' }, finisher: { name: 'Railgun-Überladung', fn: 'volley', color: '#46b8ff' } },
  ],
  arkanist: [
    { form: 'Magier', style: 'cast', proj: '#c890ff', fx: '#c890ff', special: { name: 'Elementarstoß', color: '#ff8a4a', aoe: true }, finisher: { name: 'Meteorregen', fn: 'storm', color: '#ff7a2a' } },
    { form: 'Plasmid-Junkie', style: 'cast', proj: '#ff7a2a', fx: '#ff9a4a', special: { name: 'Plasmidsalve', color: '#ff7a2a', aoe: true }, finisher: { name: 'Plasmidsturm', fn: 'storm', color: '#7fd8ff' } },
    { form: 'EloKa-Spezialist', style: 'cast', proj: '#d8e0a0', fx: '#ffcc66', special: { name: 'Drohnenstoß', color: '#d8e0a0', aoe: true }, finisher: { name: 'Drohnenschwarm', fn: 'storm', color: '#ff8a3a' } },
    { form: 'Netrunner', style: 'cast', proj: '#4ff0ff', fx: '#4ff0ff', special: { name: 'Kurzschluss-Welle', color: '#4ff0ff', aoe: true }, finisher: { name: 'Neuro-Kaskade', fn: 'storm', color: '#4ff0ff' } },
    { form: 'Psioniker', style: 'cast', proj: '#b48aff', fx: '#b48aff', special: { name: 'Psi-Welle', color: '#b48aff', aoe: true }, finisher: { name: 'Psi-Nova', fn: 'storm', color: '#b48aff' } },
  ],
  schatten: [
    { form: 'Assassine', style: 'melee', fx: '#b07aff', special: { name: 'Schattenschritt', color: '#b07aff' }, finisher: { name: 'Schattentanz', fn: 'cuts', color: '#b07aff' } },
    { form: 'Akrobat-Dieb', style: 'melee', fx: '#ffcf6a', special: { name: 'Saltohieb', color: '#ffcf6a' }, finisher: { name: 'Akrobaten-Coup', fn: 'cuts', color: '#ffcf6a' } },
    { form: 'Spec-Ops', style: 'melee', fx: '#a0e070', special: { name: 'Zugriff', color: '#a0e070' }, finisher: { name: 'Nachtschlag', fn: 'cuts', color: '#7aff6a' } },
    { form: 'Mantis-Klinge', style: 'melee', fx: '#a0ff6a', special: { name: 'Mantis-Sprung', color: '#a0ff6a' }, finisher: { name: 'Mantis-Wirbel', fn: 'cuts', color: '#a0ff6a' } },
    { form: 'Phasen-Agent', style: 'melee', fx: '#8fd8ff', special: { name: 'Phasensprung', color: '#8fd8ff' }, finisher: { name: 'Phasensplitter', fn: 'cuts', color: '#8fd8ff' } },
  ],
};

Object.assign(CLASSES.schuetze, {
  playable: true, special: { desc: '14 Schaden, ignoriert Block, 3 Markierung' }, finisher: { desc: 'Salve auf alle Gegner' },
  blurb: 'Zielen, markieren, aus der Distanz vernichten. Fokus verdoppelt den nächsten Angriff.',
});
Object.assign(CLASSES.arkanist, {
  playable: true, special: { desc: '6 Schaden und 3 Brand an allen Gegnern' }, finisher: { desc: 'Elementarsturm auf alle Gegner' },
  blurb: 'Brand legen, Elemente verketten, in Detonationen entladen.',
});
Object.assign(CLASSES.schatten, {
  playable: true, special: { desc: '3× 4 Schaden, 4 Gift, 1 Ausweichen' }, finisher: { desc: 'Klingenwirbel durch alle Gegner, dazu Gift' },
  blurb: 'Gift stapeln, Angriffen ausweichen, im richtigen Moment zünden.',
});

const STARTERS = {
  vorhut: STARTER_DECK,
  schuetze: ['s_schuss', 's_schuss', 's_schuss', 's_schuss', 's_rolle', 's_rolle', 's_rolle', 's_rolle', 's_zielen', 's_markieren'],
  arkanist: ['a_funke', 'a_funke', 'a_funke', 'a_funke', 'a_barriere', 'a_barriere', 'a_barriere', 'a_barriere', 'a_entzuenden', 'a_fokus'],
  schatten: ['z_stich', 'z_stich', 'z_stich', 'z_stich', 'z_ausweichen', 'z_ausweichen', 'z_ausweichen', 'z_ausweichen', 'z_giftklinge', 'z_wurfmesser'],
};

/* ---------- neue Statuseffekte ---------- */
Object.assign(STATUS, {
  focus: { name: 'Fokus', short: 'FOK', color: '#ffe7a0', desc: 'Der nächste Angriff verursacht doppelten Schaden (je Stufe ein Angriff).' },
  mark: { name: 'Markierung', short: 'MRK', color: '#ff5a4a', desc: 'Jeder Treffer verursacht so viel zusätzlichen Schaden.' },
  burn: { name: 'Brand', short: 'BRD', color: '#ff7a2a', desc: 'Erleidet zu Beginn seines Zuges Schaden in Höhe des Brands, danach halbiert er sich.' },
  poison: { name: 'Gift', short: 'GFT', color: '#7aff5a', desc: 'Erleidet zu Beginn seines Zuges Giftschaden (ignoriert Block), danach −1.' },
  evade: { name: 'Ausweichen', short: 'AUS', color: '#c8b0ff', desc: 'Weicht dem nächsten Angriff vollständig aus (je Stufe ein Angriff).' },
  eagle: { name: 'Adlerauge', short: 'ADL', color: '#ffd27a', desc: 'Zu Beginn jedes Zuges: +Fokus.' },
  pyre: { name: 'Glutherz', short: 'GLU', color: '#ff8a4a', desc: 'Zu Beginn jedes Zuges: Brand auf alle Gegner.' },
  eternal: { name: 'Ewige Flamme', short: 'EWF', color: '#ffb040', desc: 'Brand halbiert sich nicht mehr.' },
  plague: { name: 'Seuche', short: 'SEU', color: '#9aff4a', desc: 'Zu Beginn jedes Zuges: Gift auf alle Gegner.' },
  envenom: { name: 'Vergiftete Klingen', short: 'VKL', color: '#7aff5a', desc: 'Jeder Angriffstreffer verursacht zusätzlich Gift.' },
});

/* ---------- Karten ---------- */
const markCls = (c, obj) => { for (const k in obj) obj[k].cls = c; return obj; };

Object.assign(CARDS, markCls('schuetze', {
  s_schuss: { name: 'Pfeilschuss', type: 'atk', cost: 1, rar: 'start', tgt: true, art: 'bullet', v: { dmg: 6 }, up: { dmg: 9 }, text: 'Verursache {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg); } },
  s_rolle: { name: 'Ausweichrolle', type: 'skill', cost: 1, rar: 'start', art: 'shield', v: { blk: 5 }, up: { blk: 8 }, text: 'Erhalte {blk} Block.',
    async play(g, t, v) { await g.block(v.blk); } },
  s_zielen: { name: 'Zielen', type: 'skill', cost: 0, rar: 'start', art: 'eye', v: { focus: 1, draw: 0 }, up: { focus: 1, draw: 1 }, text: 'Fokus {focus}: nächster Angriff doppelt. Ziehe {draw}.',
    async play(g, t, v) { await g.buff('focus', v.focus); if (v.draw) await g.draw(v.draw); } },
  s_markieren: { name: 'Markieren', type: 'skill', cost: 1, rar: 'start', tgt: true, art: 'sigil', v: { mark: 3 }, up: { mark: 5 }, text: 'Ziel: {mark} Markierung (+{mark} Schaden je Treffer).',
    async play(g, t, v) { await g.sigil(t); g.status(t, 'mark', v.mark); } },
  s_doppelschuss: { name: 'Doppelschuss', type: 'atk', cost: 1, rar: 'common', tgt: true, art: 'bullet', v: { dmg: 4 }, up: { dmg: 6 }, text: 'Verursache 2× {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg, { times: 2 }); } },
  s_salve: { name: 'Salve', type: 'atk', cost: 1, rar: 'common', art: 'whirl', v: { dmg: 4 }, up: { dmg: 6 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern.',
    async play(g, t, v) { await g.hitAll(v.dmg); } },
  s_gezielt: { name: 'Gezielter Schuss', type: 'atk', cost: 2, rar: 'common', tgt: true, art: 'eye', v: { dmg: 12, mark: 2 }, up: { dmg: 16, mark: 3 }, text: 'Verursache {dmg} Schaden. {mark} Markierung.',
    async play(g, t, v) { await g.hit(t, v.dmg, { heavy: true }); g.status(t, 'mark', v.mark); } },
  s_rueckzug: { name: 'Rückzug', type: 'skill', cost: 1, rar: 'common', art: 'wave', v: { blk: 7, draw: 1 }, up: { blk: 10, draw: 1 }, text: 'Erhalte {blk} Block. Ziehe {draw} Karte.',
    async play(g, t, v) { await g.block(v.blk); await g.draw(v.draw); } },
  s_schnell: { name: 'Schnellschuss', type: 'atk', cost: 0, rar: 'common', tgt: true, art: 'bolt', v: { dmg: 3 }, up: { dmg: 5 }, text: 'Verursache {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg); } },
  s_falle: { name: 'Falle stellen', type: 'skill', cost: 1, rar: 'common', art: 'sigil', v: { blk: 4, weak: 1 }, up: { blk: 6, weak: 2 }, text: 'Erhalte {blk} Block. ALLE Gegner: {weak} Schwäche.',
    async play(g, t, v) { await g.block(v.blk, true); g.statusAll('weak', v.weak); } },
  s_adlerauge: { name: 'Adlerauge', type: 'power', cost: 2, rar: 'uncommon', art: 'eye', v: { n: 1 }, up: { n: 1, cost: 1 }, text: 'Zu Beginn jedes Zuges: Fokus {n}.',
    async play(g, t, v) { await g.buff('eagle', v.n); } },
  s_hagel: { name: 'Geschosshagel', type: 'atk', cost: 2, rar: 'uncommon', art: 'storm', v: { dmg: 4 }, up: { dmg: 5 }, text: 'Verursache 3× {dmg} Schaden an ALLEN Gegnern.',
    async play(g, t, v) { await g.hitAll(v.dmg, { times: 3 }); } },
  s_durchschlag: { name: 'Durchschlag', type: 'atk', cost: 1, rar: 'uncommon', tgt: true, art: 'charge', v: { dmg: 8 }, up: { dmg: 11 }, text: 'Verursache {dmg} Schaden. Ignoriert Block.',
    async play(g, t, v) { await g.hit(t, v.dmg, { pierce: true }); } },
  s_konzentration: { name: 'Konzentration', type: 'skill', cost: 1, rar: 'uncommon', art: 'eye', v: { focus: 2, draw: 0 }, up: { focus: 2, draw: 1 }, text: 'Fokus {focus}. Ziehe {draw}.',
    async play(g, t, v) { await g.buff('focus', v.focus); if (v.draw) await g.draw(v.draw); } },
  s_kopfgeld: { name: 'Kopfgeld', type: 'skill', cost: 1, rar: 'uncommon', art: 'sigil', v: { mark: 3 }, up: { mark: 5 }, text: 'ALLE Gegner: {mark} Markierung.',
    async play(g, t, v) { g.statusAll('mark', v.mark); } },
  s_nachladen: { name: 'Nachladen', type: 'skill', cost: 1, rar: 'uncommon', art: 'gear', v: { draw: 2 }, up: { draw: 2, cost: 0 }, text: 'Ziehe {draw} Karten.',
    async play(g, t, v) { await g.draw(v.draw); } },
  s_todesschuss: { name: 'Todesschuss', type: 'atk', cost: 3, rar: 'rare', tgt: true, art: 'hammer', v: { dmg: 22 }, up: { dmg: 22, cost: 2 }, text: 'Verursache {dmg} Schaden, gegen markierte Ziele doppelt.',
    async play(g, t, v) { await g.hit(t, t && t.st.mark > 0 ? v.dmg * 2 : v.dmg, { heavy: true, holy: true }); } },
  s_dauerfeuer: { name: 'Dauerfeuer', type: 'atk', cost: 2, rar: 'rare', tgt: true, art: 'bullet', v: { dmg: 3 }, up: { dmg: 4 }, text: 'Verursache 6× {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg, { times: 6 }); } },
  s_scharfschuetze: { name: 'Meisterschütze', type: 'power', cost: 2, rar: 'rare', art: 'sun', v: { str: 2 }, up: { str: 2, cost: 1 }, text: 'Erhalte {str} Stärke und Fokus 1.',
    async play(g, t, v) { await g.buff('str', v.str); await g.buff('focus', 1); } },
}));

Object.assign(CARDS, markCls('arkanist', {
  a_funke: { name: 'Funke', type: 'atk', cost: 1, rar: 'start', tgt: true, art: 'bolt', v: { dmg: 6 }, up: { dmg: 9 }, text: 'Verursache {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg); } },
  a_barriere: { name: 'Barriere', type: 'skill', cost: 1, rar: 'start', art: 'shield', v: { blk: 5 }, up: { blk: 8 }, text: 'Erhalte {blk} Block.',
    async play(g, t, v) { await g.block(v.blk); } },
  a_entzuenden: { name: 'Entzünden', type: 'skill', cost: 1, rar: 'start', tgt: true, art: 'sun', v: { burn: 5 }, up: { burn: 8 }, text: 'Ziel: {burn} Brand.',
    async play(g, t, v) { await g.bolt(t); g.status(t, 'burn', v.burn); } },
  a_fokus: { name: 'Sammeln', type: 'skill', cost: 0, rar: 'start', art: 'star', v: { draw: 0 }, up: { draw: 1 }, text: 'Nächster Zug: +1 Energie. Ziehe {draw}.',
    async play(g, t, v) { await g.buff('energized', 1); if (v.draw) await g.draw(v.draw); } },
  a_feuerball: { name: 'Feuerball', type: 'atk', cost: 2, rar: 'common', tgt: true, art: 'sun', v: { dmg: 10, burn: 3 }, up: { dmg: 14, burn: 4 }, text: 'Verursache {dmg} Schaden. {burn} Brand.',
    async play(g, t, v) { await g.hit(t, v.dmg, { heavy: true }); g.status(t, 'burn', v.burn); } },
  a_frostnova: { name: 'Frostnova', type: 'skill', cost: 1, rar: 'common', art: 'atom', v: { blk: 5, weak: 1 }, up: { blk: 7, weak: 2 }, text: 'Erhalte {blk} Block. ALLE Gegner: {weak} Schwäche.',
    async play(g, t, v) { await g.block(v.blk, true); await g.sigil(); g.statusAll('weak', v.weak); } },
  a_kettenblitz: { name: 'Kettenblitz', type: 'atk', cost: 1, rar: 'common', art: 'bolt', v: { dmg: 5 }, up: { dmg: 7 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern.',
    async play(g, t, v) { await g.hitAll(v.dmg); } },
  a_glut: { name: 'Glutsplitter', type: 'atk', cost: 0, rar: 'common', tgt: true, art: 'star', v: { dmg: 3, burn: 2 }, up: { dmg: 5, burn: 3 }, text: 'Verursache {dmg} Schaden. {burn} Brand.',
    async play(g, t, v) { await g.hit(t, v.dmg); g.status(t, 'burn', v.burn); } },
  a_spiegel: { name: 'Spiegelschild', type: 'skill', cost: 1, rar: 'common', art: 'shield', v: { blk: 7, draw: 1 }, up: { blk: 10, draw: 1 }, text: 'Erhalte {blk} Block. Ziehe {draw}.',
    async play(g, t, v) { await g.block(v.blk); await g.draw(v.draw); } },
  a_feuerwand: { name: 'Flammenwand', type: 'skill', cost: 2, rar: 'common', art: 'wall', v: { burn: 4, blk: 4 }, up: { burn: 6, blk: 6 }, text: 'Erhalte {blk} Block. ALLE Gegner: {burn} Brand.',
    async play(g, t, v) { await g.block(v.blk, true); g.statusAll('burn', v.burn); } },
  a_glutherz: { name: 'Glutherz', type: 'power', cost: 1, rar: 'uncommon', art: 'sun', v: { n: 2 }, up: { n: 3 }, text: 'Zu Beginn jedes Zuges: {n} Brand auf ALLE Gegner.',
    async play(g, t, v) { await g.buff('pyre', v.n); } },
  a_detonation: { name: 'Detonation', type: 'atk', cost: 1, rar: 'uncommon', tgt: true, art: 'grenade', v: { mult: 3 }, up: { mult: 4 }, text: 'Verursache {mult}× den Brand des Ziels als Schaden. Entfernt den Brand.',
    async play(g, t, v) { await g.ignite(t, v.mult); } },
  a_eislanze: { name: 'Eislanze', type: 'atk', cost: 1, rar: 'uncommon', tgt: true, art: 'charge', v: { dmg: 8, weak: 2 }, up: { dmg: 11, weak: 2 }, text: 'Verursache {dmg} Schaden. {weak} Schwäche.',
    async play(g, t, v) { await g.hit(t, v.dmg); g.status(t, 'weak', v.weak); } },
  a_manastrom: { name: 'Energiestrom', type: 'skill', cost: 1, rar: 'uncommon', art: 'wave', ex: true, v: { draw: 1 }, up: { draw: 2 }, text: '+2 Energie. Ziehe {draw}. Verbrauchen.',
    async play(g, t, v) { g.gainEnergy(2); await g.draw(v.draw); } },
  a_inferno: { name: 'Inferno', type: 'atk', cost: 2, rar: 'uncommon', art: 'whirl', v: { dmg: 7, burn: 3 }, up: { dmg: 10, burn: 4 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern. Alle: {burn} Brand.',
    async play(g, t, v) { await g.hitAll(v.dmg, { heavy: true }); g.statusAll('burn', v.burn); } },
  a_runenwall: { name: 'Runenwall', type: 'skill', cost: 2, rar: 'uncommon', art: 'tower', v: { blk: 14 }, up: { blk: 14, cost: 1 }, text: 'Erhalte {blk} Block.',
    async play(g, t, v) { await g.block(v.blk); } },
  a_meteor: { name: 'Meteor', type: 'atk', cost: 3, rar: 'rare', art: 'rocket', v: { dmg: 20 }, up: { dmg: 28 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern.',
    async play(g, t, v) { await g.hitAll(v.dmg, { heavy: true, holy: true }); } },
  a_feuerseele: { name: 'Ewige Flamme', type: 'power', cost: 2, rar: 'rare', art: 'sun', v: {}, up: { cost: 1 }, text: 'Brand halbiert sich nicht mehr.',
    async play(g) { await g.buff('eternal', 1); } },
  a_konvergenz: { name: 'Konvergenz', type: 'skill', cost: 1, rar: 'rare', art: 'atom', ex: true, v: {}, up: { cost: 0 }, text: 'Verdopple den Brand aller Gegner. Verbrauchen.',
    async play(g) { await g.sigil(); g.multiplyStatus('burn', 2); } },
}));

Object.assign(CARDS, markCls('schatten', {
  z_stich: { name: 'Stich', type: 'atk', cost: 1, rar: 'start', tgt: true, art: 'sword', v: { dmg: 6 }, up: { dmg: 9 }, text: 'Verursache {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg); } },
  z_ausweichen: { name: 'Abtauchen', type: 'skill', cost: 1, rar: 'start', art: 'shield', v: { blk: 5 }, up: { blk: 8 }, text: 'Erhalte {blk} Block.',
    async play(g, t, v) { await g.block(v.blk); } },
  z_giftklinge: { name: 'Giftklinge', type: 'atk', cost: 1, rar: 'start', tgt: true, art: 'sword', v: { dmg: 3, poison: 3 }, up: { dmg: 4, poison: 5 }, text: 'Verursache {dmg} Schaden. {poison} Gift.',
    async play(g, t, v) { await g.hit(t, v.dmg); g.status(t, 'poison', v.poison); } },
  z_wurfmesser: { name: 'Wurfmesser', type: 'atk', cost: 0, rar: 'start', tgt: true, art: 'charge', v: { dmg: 3 }, up: { dmg: 5 }, text: 'Verursache {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg); } },
  z_doppelstich: { name: 'Doppelstich', type: 'atk', cost: 1, rar: 'common', tgt: true, art: 'swords', v: { dmg: 4 }, up: { dmg: 6 }, text: 'Verursache 2× {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg, { times: 2 }); } },
  z_giftnebel: { name: 'Giftnebel', type: 'skill', cost: 1, rar: 'common', art: 'wave', v: { poison: 3 }, up: { poison: 5 }, text: 'ALLE Gegner: {poison} Gift.',
    async play(g, t, v) { await g.sigil(); g.statusAll('poison', v.poison); } },
  z_mantel: { name: 'Schattenmantel', type: 'skill', cost: 1, rar: 'common', art: 'eye', v: { blk: 3, evade: 1 }, up: { blk: 6, evade: 1 }, text: 'Ausweichen {evade}. Erhalte {blk} Block.',
    async play(g, t, v) { await g.block(v.blk, true); await g.buff('evade', v.evade); } },
  z_klingenwirbel: { name: 'Klingenwirbel', type: 'atk', cost: 1, rar: 'common', art: 'whirl', v: { dmg: 4 }, up: { dmg: 6 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern.',
    async play(g, t, v) { await g.hitAll(v.dmg); } },
  z_hinterhalt: { name: 'Hinterhalt', type: 'atk', cost: 1, rar: 'common', tgt: true, art: 'charge', v: { dmg: 8, weak: 1 }, up: { dmg: 11, weak: 1 }, text: 'Verursache {dmg} Schaden. {weak} Schwäche.',
    async play(g, t, v) { await g.hit(t, v.dmg); g.status(t, 'weak', v.weak); } },
  z_faecher: { name: 'Messerfächer', type: 'atk', cost: 1, rar: 'common', art: 'swords', v: { dmg: 3 }, up: { dmg: 4 }, text: 'Verursache 3× {dmg} Schaden an zufälligen Gegnern.',
    async play(g, t, v) { await g.hitRandom(v.dmg, 3); } },
  z_nervengift: { name: 'Nervengift', type: 'skill', cost: 1, rar: 'uncommon', tgt: true, art: 'atom', v: { poison: 7 }, up: { poison: 10 }, text: 'Ziel: {poison} Gift.',
    async play(g, t, v) { await g.sigil(t); g.status(t, 'poison', v.poison); } },
  z_katalysator: { name: 'Katalysator', type: 'skill', cost: 1, rar: 'uncommon', tgt: true, art: 'grenade', ex: true, v: { mult: 2 }, up: { mult: 3 }, text: 'Multipliziere das Gift des Ziels mit {mult}. Verbrauchen.',
    async play(g, t, v) { await g.sigil(t); if (t) t.st.poison = (t.st.poison || 0) * v.mult; g.refresh(); } },
  z_phantom: { name: 'Phantomschritt', type: 'skill', cost: 1, rar: 'uncommon', art: 'eye', v: { evade: 2, draw: 0 }, up: { evade: 2, draw: 1 }, text: 'Ausweichen {evade}. Ziehe {draw}.',
    async play(g, t, v) { await g.buff('evade', v.evade); if (v.draw) await g.draw(v.draw); } },
  z_aderlass: { name: 'Aderlass', type: 'atk', cost: 1, rar: 'uncommon', tgt: true, art: 'swords', v: { dmg: 3 }, up: { dmg: 4 }, text: 'Verursache 3× {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg, { times: 3 }); } },
  z_giftpfeile: { name: 'Giftpfeile', type: 'atk', cost: 1, rar: 'uncommon', art: 'bullet', v: { dmg: 3, poison: 2 }, up: { dmg: 4, poison: 3 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern. Alle: {poison} Gift.',
    async play(g, t, v) { await g.hitAll(v.dmg); g.statusAll('poison', v.poison); } },
  z_rauch: { name: 'Rauchbombe', type: 'skill', cost: 1, rar: 'uncommon', art: 'grenade', v: { weak: 2, evade: 1 }, up: { weak: 2, evade: 1, cost: 0 }, text: 'ALLE Gegner: {weak} Schwäche. Ausweichen {evade}.',
    async play(g, t, v) { await g.smokeBomb(); g.statusAll('weak', v.weak); await g.buff('evade', v.evade); } },
  z_meuchel: { name: 'Meuchelstoß', type: 'atk', cost: 2, rar: 'rare', tgt: true, art: 'sword', v: { dmg: 18 }, up: { dmg: 26 }, text: 'Verursache {dmg} Schaden plus das Doppelte des Gifts am Ziel.',
    async play(g, t, v) { await g.hit(t, v.dmg + 2 * ((t && t.st.poison) || 0), { heavy: true, holy: true, raw: true }); } },
  z_seuche: { name: 'Seuche', type: 'power', cost: 2, rar: 'rare', art: 'atom', v: { n: 2 }, up: { n: 3 }, text: 'Zu Beginn jedes Zuges: {n} Gift auf ALLE Gegner.',
    async play(g, t, v) { await g.buff('plague', v.n); } },
  z_vergiftet: { name: 'Vergiftete Klingen', type: 'power', cost: 1, rar: 'rare', art: 'swords', v: { n: 1 }, up: { n: 2 }, text: 'Jeder Angriffstreffer verursacht zusätzlich {n} Gift.',
    async play(g, t, v) { await g.buff('envenom', v.n); } },
}));

/* Vorhut-Karten als solche kennzeichnen */
for (const k in CARDS) if (!CARDS[k].cls) CARDS[k].cls = 'vorhut';

/* ---------- Namen je Epoche (nur wo der Grundname nicht passt) ---------- */
const CF = (ep, obj) => Object.assign(CARD_FLAVOR[ep], obj);
CF('steampunk', {
  s_schuss: ['Revolverschuss', 'bullet'], s_rolle: ['Hechtsprung'], s_zielen: ['Hahn spannen'], s_markieren: ['Steckbrief'], s_salve: ['Fächerfeuer'], s_falle: ['Stolperdraht'],
  s_adlerauge: ['Fernrohr'], s_hagel: ['Kugelregen'], s_todesschuss: ['Duellschuss'], s_scharfschuetze: ['Revolvermeister'],
  a_funke: ['Plasmidstoß', 'bolt'], a_barriere: ['Eispanzer'], a_entzuenden: ['Brandmal'], a_fokus: ['Spritze aufziehen', 'chip'], a_feuerball: ['Feuerstoß'], a_frostnova: ['Kältewelle'],
  a_kettenblitz: ['Elektroschock'], a_spiegel: ['Spiegelplasmid'], a_feuerwand: ['Feuersbrunst'], a_glutherz: ['Brennender Puls'], a_runenwall: ['Eiswall'], a_meteor: ['Kesselbrand'], a_feuerseele: ['Glutadern'],
  z_stich: ['Stockdegen', 'sword'], z_ausweichen: ['Salto'], z_giftklinge: ['Giftnadel'], z_wurfmesser: ['Wurfstern'], z_mantel: ['Zylindertrick'], z_giftnebel: ['Laudanum-Wolke'],
  z_hinterhalt: ['Taschendiebstahl'], z_seuche: ['Schwarze Pest'], z_meuchel: ['Großer Coup'], z_vergiftet: ['Präparierte Klingen'],
});
CF('modern', {
  s_schuss: ['Schuss', 'bullet'], s_rolle: ['In Deckung'], s_zielen: ['Atem anhalten'], s_markieren: ['Laser markieren'], s_salve: ['Feuerstoß'], s_falle: ['Claymore'],
  s_adlerauge: ['Spotter'], s_hagel: ['Unterdrückungsfeuer'], s_todesschuss: ['Kopfschuss'], s_scharfschuetze: ['Scharfschützenausbildung'], s_nachladen: ['Magazinwechsel'],
  a_funke: ['Drohnenschuss', 'plane'], a_barriere: ['Störfeld'], a_entzuenden: ['Thermit-Ladung'], a_fokus: ['Akku laden', 'chip'], a_feuerball: ['Brandsatz', 'grenade'], a_frostnova: ['Störsender'],
  a_kettenblitz: ['EMP-Puls'], a_spiegel: ['Täuschkörper'], a_feuerwand: ['Napalm-Streifen'], a_glutherz: ['Drohnenpatrouille'], a_detonation: ['Fernzünder'], a_runenwall: ['Abwehrsystem'], a_meteor: ['Raketenschlag', 'rocket'], a_feuerseele: ['Weißer Phosphor'], a_konvergenz: ['Zielkoordinaten'],
  z_stich: ['Kampfmesser', 'sword'], z_ausweichen: ['Abtauchen'], z_giftklinge: ['Präparierte Klinge'], z_wurfmesser: ['Schalldämpfer-Schuss', 'bullet'], z_mantel: ['Tarnung'], z_giftnebel: ['Nervengas'],
  z_hinterhalt: ['Lautlos ausschalten'], z_rauch: ['Rauchgranate'], z_seuche: ['Chemiewaffe'], z_meuchel: ['Lautloser Zugriff'], z_giftpfeile: ['Betäubungspfeile'],
});
CF('cyberpunk', {
  s_schuss: ['Smartgun-Schuss', 'bullet'], s_rolle: ['Reflexbooster'], s_zielen: ['Zielsoftware'], s_markieren: ['Tag setzen', 'chip'], s_salve: ['Smartlink-Salve'], s_falle: ['Mine'],
  s_adlerauge: ['Kiroshi-Optik'], s_hagel: ['Kugelsturm'], s_todesschuss: ['Tech-Schuss'], s_scharfschuetze: ['Sandevistan'], s_nachladen: ['Schnellmagazin'],
  a_funke: ['Quickhack', 'chip'], a_barriere: ['Firewall'], a_entzuenden: ['Überhitzen'], a_fokus: ['RAM laden', 'chip'], a_feuerball: ['Synapsenbrand'], a_frostnova: ['Systemreset'],
  a_kettenblitz: ['Kurzschluss'], a_spiegel: ['ICE'], a_feuerwand: ['Kontaminieren'], a_glutherz: ['Daemon'], a_detonation: ['Selbstzerstörung'], a_runenwall: ['Black ICE'], a_meteor: ['Netz-Kollaps', 'bolt'], a_feuerseele: ['Endlosschleife'], a_konvergenz: ['Rootkit'],
  z_stich: ['Mantis-Stich', 'sword'], z_ausweichen: ['Optische Tarnung'], z_giftklinge: ['Toxin-Klinge'], z_wurfmesser: ['Monodraht-Schnitt'], z_mantel: ['Holo-Köder'], z_giftnebel: ['Biohack'],
  z_hinterhalt: ['Aus dem Schatten'], z_rauch: ['Blendgranate'], z_seuche: ['Virus'], z_meuchel: ['Exekution'], z_vergiftet: ['Toxin-Implantat'],
});
CF('scifi', {
  s_schuss: ['Railshot', 'bolt'], s_rolle: ['Schubdüsen-Ausweichen'], s_zielen: ['Kalibrieren'], s_markieren: ['Zielmarker'], s_salve: ['Streufeuer'], s_falle: ['Gravitationsmine'],
  s_adlerauge: ['Zielcomputer'], s_hagel: ['Mikroraketen', 'rocket'], s_todesschuss: ['Überladener Schuss'], s_scharfschuetze: ['Neuralverbindung'], s_nachladen: ['Kondensator'],
  a_funke: ['Psi-Stoß', 'atom'], a_barriere: ['Psi-Schild'], a_entzuenden: ['Neuralbrand'], a_fokus: ['Meditation'], a_feuerball: ['Plasmakugel'], a_frostnova: ['Stasisfeld'],
  a_kettenblitz: ['Psi-Kette'], a_spiegel: ['Gedankenspiegel'], a_feuerwand: ['Plasmawand'], a_glutherz: ['Sternenfeuer'], a_detonation: ['Gehirnexplosion'], a_runenwall: ['Kinetische Barriere'], a_meteor: ['Asteroid'], a_feuerseele: ['Ewige Sonne'], a_konvergenz: ['Resonanz'],
  z_stich: ['Phasenklinge', 'sword'], z_ausweichen: ['Phasenverschiebung'], z_giftklinge: ['Nanitenklinge'], z_wurfmesser: ['Energiedolch'], z_mantel: ['Tarnfeld'], z_giftnebel: ['Nanitenwolke'],
  z_hinterhalt: ['Phasenhinterhalt'], z_rauch: ['Störfeld'], z_seuche: ['Nanitenseuche'], z_meuchel: ['Phasenexekution'], z_vergiftet: ['Naniteninjektion'],
});

/* ---------- Ausrüstungsnamen je Klasse ----------
   Waffe/Rüstung je Epoche, Präfix je Wirkung */
const GEAR_NOUN = {
  schuetze: { weapon: ['Langbogen', 'Revolver', 'Scharfschützengewehr', 'Smartgun', 'Railgun'], armor: ['Lederrüstung', 'Staubmantel', 'Ghillie-Anzug', 'Panzerjacke', 'Kampfanzug'] },
  arkanist: { weapon: ['Zauberstab', 'Plasmid-Handschuh', 'Drohnensteuerung', 'Cyberdeck', 'Psi-Verstärker'], armor: ['Robe', 'Weste', 'Taktikweste', 'Netzanzug', 'Psi-Robe'] },
  schatten: { weapon: ['Dolche', 'Stockdegen', 'Kampfmesser', 'Mantis-Klingen', 'Phasenklingen'], armor: ['Schattenmantel', 'Akrobatenanzug', 'Tarnanzug', 'Tarnhaut', 'Phasenanzug'] },
};
const GEAR_PREFIX = { w_dmg: 'Brand-', w_charge: 'Fokus-', w_open: 'Wucht-', a_hp: 'Panzer-', a_thorns: 'Dornen-', a_block: 'Schild-' };
const GEAR_ICON = {
  schuetze: { weapon: '🏹', armor: '🧥' }, arkanist: { weapon: '🪄', armor: '🥋' }, schatten: { weapon: '🗡️', armor: '🥷' },
};
