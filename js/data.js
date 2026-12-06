'use strict';
/* =========================================================
   EPOCHENBRUCH – Daten: Klassen, Karten, Gegner, Relikte
   Stufe 2: Vorhut · Akte 1–5
   ========================================================= */

const EPOCHS = [
  {
    id: 'fantasy', name: 'Fantasy', color: '#d9a441', region: 'Das Reich der verlöschenden Krone',
    scene: 'fantasy', bossScene: 'crypt', fig: 'knight', form: 'Paladin', style: 'melee', fx: '#ffe7a0',
    special: { name: 'Schildbrecher', color: '#8fd0ff' }, finisher: { name: 'Urteil des Lichts', fn: 'light', color: '#ffd27a' },
    currency: 'Gold',
  },
  {
    id: 'steampunk', name: 'Steampunk', color: '#c0702e', region: 'Tiefseestadt Aurelia',
    scene: 'steampunk', bossScene: 'steampunk', fig: 'diver', form: 'Taucheranzug-Koloss', style: 'melee', fx: '#ffb060',
    special: { name: 'Bohrsturm', color: '#ffb060' }, finisher: { name: 'Druckkammer-Kollaps', fn: 'steam', color: '#9fe8ff' },
    currency: 'Münzen',
  },
  {
    id: 'modern', name: 'Modern Warfare', color: '#8a9a52', region: 'Frontstadt Grauwall',
    scene: 'modern', bossScene: 'modern', fig: 'breacher', form: 'Breacher', style: 'gun', fx: '#ffcc66',
    special: { name: 'Schildramme', color: '#d8e0a0' }, finisher: { name: 'Luftschlag', fn: 'airstrike', color: '#ff6a2a' },
    currency: 'Sold',
  },
  {
    id: 'cyberpunk', name: 'Cyberpunk', color: '#ff3fb4', region: 'Megastadt Neonhafen',
    scene: 'cyberpunk', bossScene: 'cyberpunk', fig: 'chrome', form: 'Chrom-Brecher', style: 'melee', fx: '#ff4fd0',
    special: { name: 'Hydraulikramme', color: '#4ff0ff' }, finisher: { name: 'Systemabsturz', fn: 'glitch', color: '#ff3fb4' },
    currency: 'Eddies',
  },
  {
    id: 'scifi', name: 'Sci-Fi', color: '#46b8ff', region: 'Forschungsstation Perihel',
    scene: 'scifi', bossScene: 'scifi', fig: 'exo', form: 'Exo-Marine', style: 'melee', fx: '#8fd8ff',
    special: { name: 'Phasenramme', color: '#8fd8ff' }, finisher: { name: 'Singularität', fn: 'singularity', color: '#b48aff' },
    currency: 'Credits',
  },
];
const EP = id => EPOCHS.find(e => e.id === id) || EPOCHS[0];
const EP_INDEX = id => Math.max(0, EPOCHS.findIndex(e => e.id === id));
const EP_SCALE = [1, 1.2, 1.4, 1.6, 1.8];

const CLASSES = {
  vorhut: {
    name: 'Vorhut', role: 'Tank · Nahkampf', hp: 80, playable: true, color: '#e2c47c',
    blurb: 'Block aufbauen, zurückschlagen, mit dem Schild durchbrechen.',
    forms: ['Paladin', 'Taucheranzug-Koloss', 'Breacher', 'Chrom-Brecher', 'Exo-Marine'],
    special: { name: 'Schildbrecher', desc: '10 Schaden, 2 Verwundbar, +8 Block' },
    finisher: { name: 'Urteil des Lichts', desc: '40 Schaden an alle Gegner' },
  },
  schuetze: {
    name: 'Schütze', role: 'Fernkampf · Kritisch', hp: 70, playable: false, color: '#7fd0ff',
    blurb: 'Zielen, Schwachstellen markieren, aus der Distanz vernichten.',
    forms: ['Waldläufer', 'Revolverheld', 'Sniper', 'Smartgun-Söldner', 'Railgun-Schütze'],
  },
  arkanist: {
    name: 'Arkanist', role: 'Elemente · Combos', hp: 66, playable: false, color: '#c890ff',
    blurb: 'Elemente verketten und in Kettenreaktionen entladen.',
    forms: ['Magier', 'Plasmid-Junkie', 'EloKa-Spezialist', 'Netrunner', 'Psioniker'],
  },
  schatten: {
    name: 'Schatten', role: 'Gift · Ausweichen', hp: 68, playable: false, color: '#8affc0',
    blurb: 'Stapel aufbauen, ausweichen, im richtigen Moment zünden.',
    forms: ['Assassine', 'Akrobat-Dieb', 'Spec-Ops', 'Mantis-Klinge', 'Phasen-Agent'],
  },
};

/* ---------- Karten-Symbole (SVG, viewBox 0 0 48 48) ---------- */
const ART = {
  sword: '<path d="M34 6l8 0 0 8-20 20-4-4z"/><path d="M14 30l4 4-6 6-4-4z"/><path d="M10 26l12 12"/>',
  shield: '<path d="M24 5l15 5v12c0 10-7 17-15 21C16 39 9 32 9 22V10z"/><path d="M24 12v24M16 22h16"/>',
  bash: '<path d="M18 8l12 4v10c0 8-5 13-12 16-7-3-12-8-12-16V12z"/><path d="M33 14l9-4M34 22h9M33 30l9 4"/>',
  shout: '<path d="M8 20h6l12-9v26l-12-9H8z"/><path d="M32 16c4 4 4 12 0 16M37 11c7 7 7 19 0 26"/>',
  bigsword: '<path d="M30 4h12v12L20 38l-10-10z"/><path d="M8 32l8 8-4 4-8-8z"/><path d="M26 14l8 8"/>',
  swordshield: '<path d="M30 6h10v10L24 32l-8-8z"/><path d="M8 24l10 3v7c0 5-4 8-8 10-4-2-6-5-6-10z"/>',
  whirl: '<path d="M24 24m-16 0a16 16 0 1 0 32 0a16 16 0 1 0-32 0" stroke-dasharray="6 5"/><path d="M24 8l5 6M40 24l-6 5M24 40l-5-6M8 24l6-5"/>',
  wall: '<path d="M6 14h36v24H6z"/><path d="M6 22h36M6 30h36M18 14v8M30 14v8M12 22v8M24 22v8M36 22v8M18 30v8M30 30v8"/>',
  swords: '<path d="M8 8l22 22M40 8L18 30"/><path d="M26 34l8 8M22 34l-8 8"/>',
  eye: '<path d="M4 24c6-10 14-14 20-14s14 4 20 14c-6 10-14 14-20 14S10 34 4 24z"/><circle cx="24" cy="24" r="6"/>',
  holysword: '<path d="M24 4v30M16 30h16M24 34v10"/><path d="M14 10l-4-4M34 10l4-4M10 18H5M38 18h5"/>',
  sun: '<circle cx="24" cy="24" r="8"/><path d="M24 4v8M24 36v8M4 24h8M36 24h8M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6"/>',
  tower: '<path d="M12 44V14h24v30z"/><path d="M12 14V6h5v4h5V6h4v4h5V6h5v8"/><path d="M21 44v-9h6v9"/>',
  spikes: '<path d="M24 6l14 6v10c0 10-6 16-14 20-8-4-14-10-14-20V12z"/><path d="M24 2v4M44 14l-6 2M4 14l6 2M40 34l-5-3M8 34l5-3"/>',
  sigil: '<circle cx="24" cy="24" r="16"/><path d="M24 10l12 20H12z"/><circle cx="24" cy="24" r="3"/>',
  oath: '<path d="M24 6l14 6v10c0 10-6 16-14 20-8-4-14-10-14-20V12z"/><path d="M17 23l5 5 9-10"/>',
  star: '<path d="M24 4l5 14h15l-12 9 5 15-13-9-13 9 5-15L4 18h15z"/>',
  charge: '<path d="M6 30h18l-4 10 22-18H24l4-12z"/>',
  hammer: '<path d="M10 10h20v12H10z"/><path d="M20 22v22M30 14h8"/><path d="M6 6l4 4"/>',
  heart: '<path d="M24 42S6 30 6 17c0-6 5-10 10-10 4 0 7 2 8 5 1-3 4-5 8-5 5 0 10 4 10 10 0 13-18 25-18 25z"/>',
  dawn: '<path d="M4 34h40"/><path d="M12 34a12 12 0 0 1 24 0"/><path d="M24 10v6M10 18l4 4M38 18l-4 4M4 26h5M39 26h5"/>',
  storm: '<path d="M10 20a10 10 0 0 1 20-4 8 8 0 1 1 4 16H12a6 6 0 0 1-2-12z"/><path d="M22 32l-4 10 8-6-4 10"/>',
};

Object.assign(ART, {
  drill: '<path d="M6 30l14-14 12 12-14 14z"/><path d="M26 22l16-16-6 16-10 0z"/><path d="M12 36l-6 6"/><path d="M14 22l12 12M18 18l12 12"/>',
  gear: '<circle cx="24" cy="24" r="7"/><path d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5"/><circle cx="24" cy="24" r="14"/>',
  bullet: '<path d="M8 28h22l10-4-10-4H8z"/><path d="M14 20v8M8 34h18M8 14h12"/>',
  grenade: '<circle cx="22" cy="28" r="13"/><path d="M18 15V9h8v6M26 10l8-4M14 28h16M22 20v16"/>',
  bolt: '<path d="M28 4L10 28h12l-4 16 20-26H26z"/>',
  chip: '<rect x="12" y="12" width="24" height="24" rx="3"/><rect x="19" y="19" width="10" height="10"/><path d="M18 4v8M30 4v8M18 36v8M30 36v8M4 18h8M4 30h8M36 18h8M36 30h8"/>',
  atom: '<circle cx="24" cy="24" r="3"/><ellipse cx="24" cy="24" rx="20" ry="8"/><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(-60 24 24)"/>',
  fist: '<path d="M12 22V14a4 4 0 0 1 8 0v6M20 20v-8a4 4 0 0 1 8 0v8M28 20v-6a4 4 0 0 1 8 0v14c0 8-6 14-14 14-6 0-12-4-12-12v-8a4 4 0 0 1 8 0"/>',
  plane: '<path d="M4 28l40-12-8 14-14-2-6 10-3-11z"/>',
  rocket: '<path d="M30 6c8 0 12 4 12 12L24 36l-12-12z"/><path d="M12 24l-6 4 4 4M24 36l-4 6-4-4M14 34l-8 8"/><circle cx="31" cy="17" r="3"/>',
  wave: '<path d="M4 24c5-8 10-8 15 0s10 8 15 0 7-6 10-4"/><path d="M4 34c5-8 10-8 15 0s10 8 15 0"/><path d="M4 14c5-8 10-8 15 0s10 8 15 0"/>',
});

const TYPE_LABEL = { atk: 'Angriff', skill: 'Fertigkeit', power: 'Macht' };
const RAR_LABEL = { start: 'Basis', common: 'Gewöhnlich', uncommon: 'Ungewöhnlich', rare: 'Selten' };

/* ---------- Karten: Vorhut · Fantasy ----------
   v: Basiswerte, up: verbesserte Werte (überschreibt v)
   text: {dmg} wird mit Stärke/Schwäche verrechnet angezeigt   */
const CARDS = {
  hieb: {
    name: 'Hieb', type: 'atk', cost: 1, rar: 'start', tgt: true, art: 'sword',
    v: { dmg: 6 }, up: { dmg: 9 }, text: 'Verursache {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg); },
  },
  abwehr: {
    name: 'Abwehr', type: 'skill', cost: 1, rar: 'start', art: 'shield',
    v: { blk: 5 }, up: { blk: 8 }, text: 'Erhalte {blk} Block.',
    async play(g, t, v) { await g.block(v.blk); },
  },
  schildstoss: {
    name: 'Schildstoß', type: 'atk', cost: 1, rar: 'start', tgt: true, art: 'bash',
    v: {}, up: { cost: 0 }, text: 'Verursache Schaden in Höhe deines Blocks ({block}).',
    async play(g, t) { await g.hit(t, g.player.block, { fx: 'bash', raw: false }); },
  },
  kampfschrei: {
    name: 'Kampfschrei', type: 'skill', cost: 0, rar: 'start', art: 'shout',
    v: { draw: 1, sp: 10 }, up: { draw: 2, sp: 15 }, text: 'Ziehe {draw} Karte(n). Spezial +{sp}.',
    async play(g, t, v) { await g.shout(); await g.draw(v.draw); g.charge(v.sp); },
  },
  schwerer_hieb: {
    name: 'Schwerer Hieb', type: 'atk', cost: 2, rar: 'common', tgt: true, art: 'bigsword',
    v: { dmg: 14, vuln: 2 }, up: { dmg: 18, vuln: 3 }, text: 'Verursache {dmg} Schaden. {vuln} Verwundbar.',
    async play(g, t, v) { await g.hit(t, v.dmg, { heavy: true }); g.status(t, 'vuln', v.vuln); },
  },
  gegenwehr: {
    name: 'Gegenwehr', type: 'atk', cost: 1, rar: 'common', tgt: true, art: 'swordshield',
    v: { dmg: 5, blk: 5 }, up: { dmg: 7, blk: 7 }, text: 'Erhalte {blk} Block. Verursache {dmg} Schaden.',
    async play(g, t, v) { await g.block(v.blk, true); await g.hit(t, v.dmg); },
  },
  wirbelklinge: {
    name: 'Wirbelklinge', type: 'atk', cost: 1, rar: 'common', art: 'whirl',
    v: { dmg: 5 }, up: { dmg: 8 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern.',
    async play(g, t, v) { await g.hitAll(v.dmg); },
  },
  bollwerk: {
    name: 'Bollwerk', type: 'skill', cost: 2, rar: 'common', art: 'wall',
    v: { blk: 12 }, up: { blk: 16 }, text: 'Erhalte {blk} Block.',
    async play(g, t, v) { await g.block(v.blk); },
  },
  doppelschlag: {
    name: 'Doppelschlag', type: 'atk', cost: 1, rar: 'common', tgt: true, art: 'swords',
    v: { dmg: 4 }, up: { dmg: 6 }, text: 'Verursache 2× {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg, { times: 2 }); },
  },
  schildrempler: {
    name: 'Schildrempler', type: 'atk', cost: 0, rar: 'common', tgt: true, art: 'bash',
    v: { dmg: 3, blk: 3 }, up: { dmg: 5, blk: 5 }, text: 'Erhalte {blk} Block. Verursache {dmg} Schaden.',
    async play(g, t, v) { await g.block(v.blk, true); await g.hit(t, v.dmg, { fx: 'bash' }); },
  },
  wachsam: {
    name: 'Wachsamkeit', type: 'skill', cost: 1, rar: 'common', art: 'eye',
    v: { blk: 6, draw: 1 }, up: { blk: 9, draw: 1 }, text: 'Erhalte {blk} Block. Ziehe {draw} Karte.',
    async play(g, t, v) { await g.block(v.blk); await g.draw(v.draw); },
  },
  geweihter_stoss: {
    name: 'Geweihter Stoß', type: 'atk', cost: 1, rar: 'common', tgt: true, art: 'holysword',
    v: { dmg: 7, sp: 25 }, up: { dmg: 10, sp: 35 }, text: 'Verursache {dmg} Schaden. Spezial +{sp}.',
    async play(g, t, v) { await g.hit(t, v.dmg, { holy: true }); g.charge(v.sp); },
  },
  heiliger_zorn: {
    name: 'Heiliger Zorn', type: 'power', cost: 1, rar: 'uncommon', art: 'sun',
    v: { str: 2 }, up: { str: 3 }, text: 'Erhalte {str} Stärke.',
    async play(g, t, v) { await g.buff('str', v.str); },
  },
  bastion: {
    name: 'Bastion', type: 'skill', cost: 2, rar: 'uncommon', art: 'tower',
    v: {}, up: { cost: 1 }, text: 'Verdopple deinen Block ({block}).',
    async play(g) { await g.block(g.player.block); },
  },
  vergeltung: {
    name: 'Vergeltung', type: 'power', cost: 1, rar: 'uncommon', art: 'spikes',
    v: { thorns: 3 }, up: { thorns: 5 }, text: 'Wirst du angegriffen, erleidet der Angreifer {thorns} Schaden.',
    async play(g, t, v) { await g.buff('thorns', v.thorns); },
  },
  erbarmungslos: {
    name: 'Erbarmungslos', type: 'atk', cost: 2, rar: 'uncommon', art: 'whirl',
    v: { dmg: 10 }, up: { dmg: 14 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern.',
    async play(g, t, v) { await g.hitAll(v.dmg, { heavy: true }); },
  },
  lichtsiegel: {
    name: 'Lichtsiegel', type: 'skill', cost: 1, rar: 'uncommon', art: 'sigil',
    v: { weak: 1, blk: 4 }, up: { weak: 2, blk: 6 }, text: 'Erhalte {blk} Block. ALLE Gegner: {weak} Schwäche.',
    async play(g, t, v) { await g.block(v.blk, true); await g.sigil(); g.statusAll('weak', v.weak); },
  },
  geloebnis: {
    name: 'Gelöbnis', type: 'power', cost: 1, rar: 'uncommon', art: 'oath',
    v: { plated: 3 }, up: { plated: 4 }, text: 'Zu Beginn jedes Zuges: +{plated} Block.',
    async play(g, t, v) { await g.buff('plated', v.plated); },
  },
  weihe: {
    name: 'Weihe', type: 'skill', cost: 0, rar: 'uncommon', art: 'star', ex: true,
    v: { fin: 20 }, up: { fin: 30 }, text: 'Finisher +{fin}. Verbrauchen.',
    async play(g, t, v) { await g.shout('#ffe7a0'); g.finCharge(v.fin); },
  },
  ansturm: {
    name: 'Ansturm', type: 'atk', cost: 1, rar: 'uncommon', tgt: true, art: 'charge',
    v: { dmg: 8 }, up: { dmg: 11 }, text: 'Verursache {dmg} Schaden. Ist das Ziel Verwundbar: +1 Energie, ziehe 1.',
    async play(g, t, v) {
      const wasVuln = t && t.st.vuln > 0;
      await g.hit(t, v.dmg, { fx: 'bash' });
      if (wasVuln) { g.gainEnergy(1); await g.draw(1); }
    },
  },
  richtspruch: {
    name: 'Richtspruch', type: 'atk', cost: 3, rar: 'rare', tgt: true, art: 'hammer',
    v: { dmg: 32 }, up: { dmg: 32, cost: 2 }, text: 'Verursache {dmg} Schaden.',
    async play(g, t, v) { await g.hit(t, v.dmg, { heavy: true, holy: true }); },
  },
  unerschuetterlich: {
    name: 'Unerschütterlich', type: 'power', cost: 3, rar: 'rare', art: 'tower',
    v: {}, up: { cost: 2 }, text: 'Dein Block verfällt nicht mehr am Zugbeginn.',
    async play(g) { await g.buff('barricade', 1); },
  },
  maertyrer: {
    name: 'Märtyrer', type: 'skill', cost: 1, rar: 'rare', art: 'heart',
    v: { draw: 2 }, up: { draw: 3 }, text: 'Verliere 4 LP. +2 Energie. Ziehe {draw} Karten.',
    async play(g, t, v) { await g.loseHp(4); g.gainEnergy(2); await g.draw(v.draw); },
  },
  morgenroete: {
    name: 'Morgenröte', type: 'skill', cost: 1, rar: 'rare', art: 'dawn', ex: true,
    v: { blk: 4 }, up: { blk: 10 }, text: 'Spezial sofort voll. Erhalte {blk} Block. Verbrauchen.',
    async play(g, t, v) { await g.block(v.blk); g.charge(999); },
  },
  lichtgewitter: {
    name: 'Lichtgewitter', type: 'atk', cost: 2, rar: 'rare', art: 'storm',
    v: { dmg: 4 }, up: { dmg: 6 }, text: 'Verursache 3× {dmg} Schaden an ALLEN Gegnern.',
    async play(g, t, v) { await g.hitAll(v.dmg, { times: 3, holy: true }); },
  },
};

/* ---------- Epochen-Unikate (nur in ihrer Epoche erhältlich) ---------- */
Object.assign(CARDS, {
  tauchgang: {
    name: 'Tauchgang', type: 'skill', cost: 1, rar: 'common', art: 'wave', eps: ['steampunk'],
    v: { blk: 7 }, up: { blk: 10 }, text: 'Erhalte {blk} Block. Nächster Zug: +1 Energie.',
    async play(g, t, v) { await g.block(v.blk); await g.buff('energized', 1); },
  },
  nietenkanone: {
    name: 'Nietenkanone', type: 'atk', cost: 1, rar: 'uncommon', art: 'bullet', eps: ['steampunk'],
    v: { dmg: 3 }, up: { dmg: 4 }, text: 'Verursache 4× {dmg} Schaden an zufälligen Gegnern.',
    async play(g, t, v) { await g.hitRandom(v.dmg, 4); },
  },
  granate: {
    name: 'Splittergranate', type: 'atk', cost: 1, rar: 'common', art: 'grenade', eps: ['modern'],
    v: { dmg: 6, vuln: 1 }, up: { dmg: 9, vuln: 1 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern. Alle: {vuln} Verwundbar.',
    async play(g, t, v) { await g.grenade(v.dmg); g.statusAll('vuln', v.vuln); },
  },
  stellung: {
    name: 'Stellung halten', type: 'skill', cost: 1, rar: 'uncommon', art: 'wall', eps: ['modern'],
    v: { blk: 9 }, up: { blk: 13 }, text: 'Erhalte {blk} Block. Dein Block bleibt bis zum übernächsten Zug.',
    async play(g, t, v) { await g.block(v.blk); await g.buff('retain', 1); },
  },
  ueberladung: {
    name: 'Überladung', type: 'atk', cost: 1, rar: 'uncommon', tgt: true, art: 'bolt', eps: ['cyberpunk'],
    v: { dmg: 4, per: 3 }, up: { dmg: 6, per: 4 }, text: 'Verursache {dmg} Schaden, +{per} je in diesem Zug gespielter Karte.',
    async play(g, t, v) { await g.hit(t, v.dmg + v.per * g.cardsThisTurn, { holy: true }); },
  },
  stimpak: {
    name: 'Kampf-Stim', type: 'skill', cost: 0, rar: 'common', art: 'chip', eps: ['cyberpunk'], ex: true,
    v: { draw: 1 }, up: { draw: 2 }, text: '+1 Energie. Ziehe {draw} Karte(n). Verbrauchen.',
    async play(g, t, v) { await g.shout('#ff4fd0'); g.gainEnergy(1); await g.draw(v.draw); },
  },
  singularitaet: {
    name: 'Mini-Singularität', type: 'atk', cost: 2, rar: 'rare', art: 'atom', eps: ['scifi'], ex: true,
    v: { dmg: 14, weak: 2 }, up: { dmg: 20, weak: 2 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern. Alle: {weak} Schwäche. Verbrauchen.',
    async play(g, t, v) { await g.hitAll(v.dmg, { holy: true, heavy: true }); g.statusAll('weak', v.weak); },
  },
  phasenwechsel: {
    name: 'Phasenwechsel', type: 'skill', cost: 1, rar: 'common', art: 'shield', eps: ['scifi'],
    v: { blk: 6, draw: 2 }, up: { blk: 9, draw: 2 }, text: 'Erhalte {blk} Block. Ziehe {draw} Karten.',
    async play(g, t, v) { await g.block(v.blk); await g.draw(v.draw); },
  },
});

/* ---------- Karten-Namen und -Symbole je Epoche ----------
   Gleiche Mechanik, eigene Gestalt.  [Name, Symbol] (Symbol optional) */
const CARD_FLAVOR = {
  steampunk: {
    hieb: ['Bohrstoß', 'drill'], abwehr: ['Panzerplatte'], schildstoss: ['Druckwelle', 'wave'], kampfschrei: ['Ventil auf', 'gear'],
    schwerer_hieb: ['Tiefenbohrer', 'drill'], gegenwehr: ['Kolbenkonter'], wirbelklinge: ['Dampfwirbel', 'wave'], bollwerk: ['Druckschott'],
    doppelschlag: ['Doppelniete', 'bullet'], schildrempler: ['Messingstoß'], wachsam: ['Tiefenlot'], geweihter_stoss: ['Überdruckstoß', 'gear'],
    heiliger_zorn: ['Kesseldruck', 'gear'], bastion: ['Tauchglocke'], vergeltung: ['Stachelpanzer'], erbarmungslos: ['Kesselexplosion', 'grenade'],
    lichtsiegel: ['Tintenwolke'], geloebnis: ['Nietenpanzerung'], weihe: ['Manometer rot', 'gear'], ansturm: ['Rammbohrer', 'drill'],
    richtspruch: ['Ankerschlag', 'hammer'], unerschuetterlich: ['Tiefseepanzer'], maertyrer: ['Notdruck'], morgenroete: ['Glühender Kessel'], lichtgewitter: ['Nietenhagel', 'bullet'],
  },
  modern: {
    hieb: ['Schrotschuss', 'bullet'], abwehr: ['Schild hoch'], schildstoss: ['Schildstoß'], kampfschrei: ['Funkspruch', 'shout'],
    schwerer_hieb: ['Breaching-Ladung', 'grenade'], gegenwehr: ['Deckungsfeuer', 'bullet'], wirbelklinge: ['Schrotsalve', 'bullet'], bollwerk: ['Sandsackwall'],
    doppelschlag: ['Doppelschuss', 'bullet'], schildrempler: ['Schildrempler'], wachsam: ['Lagebild', 'eye'], geweihter_stoss: ['Leuchtspur', 'bullet'],
    heiliger_zorn: ['Kampfrausch'], bastion: ['Verbarrikadieren'], vergeltung: ['Stacheldraht'], erbarmungslos: ['Sperrfeuer', 'rocket'],
    lichtsiegel: ['Blendgranate', 'grenade'], geloebnis: ['Schutzweste'], weihe: ['Zielmarkierung', 'eye'], ansturm: ['Sturmangriff'],
    richtspruch: ['Mörserschlag', 'rocket'], unerschuetterlich: ['Festungsprotokoll'], maertyrer: ['Adrenalinspritze'], morgenroete: ['Feuerunterstützung', 'plane'], lichtgewitter: ['Artilleriefeuer', 'rocket'],
  },
  cyberpunk: {
    hieb: ['Hydraulikschlag', 'fist'], abwehr: ['Kraftfeld'], schildstoss: ['Rückstoß'], kampfschrei: ['Adrenalin-Stim', 'chip'],
    schwerer_hieb: ['Pressluftfaust', 'fist'], gegenwehr: ['Konterschlag', 'fist'], wirbelklinge: ['Schockwelle', 'bolt'], bollwerk: ['Barriereprotokoll', 'chip'],
    doppelschlag: ['Doppelpunch', 'fist'], schildrempler: ['Schulterramme'], wachsam: ['Zielerfassung', 'eye'], geweihter_stoss: ['Überladener Schlag', 'bolt'],
    heiliger_zorn: ['Kraftverstärker', 'chip'], bastion: ['Redundanzschild'], vergeltung: ['Elektroschockhaut', 'bolt'], erbarmungslos: ['EMP-Schlag', 'bolt'],
    lichtsiegel: ['Systemstörung', 'chip'], geloebnis: ['Nanopanzer'], weihe: ['Overclock', 'chip'], ansturm: ['Sprintramme'],
    richtspruch: ['Gigafaust', 'fist'], unerschuetterlich: ['Panzerkernprozess', 'chip'], maertyrer: ['Schmerzinhibitor'], morgenroete: ['Turbomodus', 'bolt'], lichtgewitter: ['Neonsturm', 'bolt'],
  },
  scifi: {
    hieb: ['Plasmaschnitt'], abwehr: ['Phasenschild'], schildstoss: ['Impulsramme', 'wave'], kampfschrei: ['Taktik-Scan', 'eye'],
    schwerer_hieb: ['Fusionshieb', 'atom'], gegenwehr: ['Reflexschild'], wirbelklinge: ['Plasmabogen'], bollwerk: ['Schildmatrix'],
    doppelschlag: ['Zwillingsschnitt'], schildrempler: ['Kraftstoß', 'wave'], wachsam: ['Sensorscan', 'eye'], geweihter_stoss: ['Ionenstoß', 'atom'],
    heiliger_zorn: ['Servo-Boost', 'gear'], bastion: ['Schildverdopplung'], vergeltung: ['Ionenhaut', 'bolt'], erbarmungslos: ['Nova-Puls', 'atom'],
    lichtsiegel: ['Neuralstörer', 'chip'], geloebnis: ['Regenerativpanzer'], weihe: ['Energiezelle', 'bolt'], ansturm: ['Schubdüsen-Angriff', 'rocket'],
    richtspruch: ['Gravitonhammer', 'hammer'], unerschuetterlich: ['Unzerstörbarkeit'], maertyrer: ['Reaktorüberlast', 'atom'], morgenroete: ['Fusionskern', 'atom'], lichtgewitter: ['Ionensturm', 'bolt'],
  },
};

const STARTER_DECK = ['hieb', 'hieb', 'hieb', 'hieb', 'abwehr', 'abwehr', 'abwehr', 'abwehr', 'schildstoss', 'kampfschrei'];

/* ---------- Statuseffekte ---------- */
const STATUS = {
  str: { name: 'Stärke', short: 'STR', color: '#ff7a4a', desc: 'Erhöht Angriffsschaden um den Wert.' },
  vuln: { name: 'Verwundbar', short: 'VER', color: '#ff4a8a', desc: 'Erleidet 50 % mehr Schaden aus Angriffen.' },
  weak: { name: 'Schwäche', short: 'SCH', color: '#9a8aff', desc: 'Verursacht 25 % weniger Angriffsschaden.' },
  thorns: { name: 'Vergeltung', short: 'VGL', color: '#ffd04a', desc: 'Angreifer erleiden Schaden.' },
  plated: { name: 'Gelöbnis', short: 'GEL', color: '#7fc8ff', desc: 'Block zu Beginn jedes Zuges.' },
  barricade: { name: 'Unerschütterlich', short: 'UNE', color: '#c8e0ff', desc: 'Block verfällt nicht.' },
  energized: { name: 'Aufgeladen', short: 'ENE', color: '#ffd27a', desc: 'Nächster Zug: +1 Energie je Stufe.' },
  retain: { name: 'Stellung', short: 'STL', color: '#d8e0a0', desc: 'Block verfällt beim nächsten Zugbeginn nicht.' },
};

/* ---------- Gegner ---------- */
const ENEMIES = {
  goblin: {
    name: 'Goblin-Plünderer', fig: 'goblin', hp: [13, 17], h: 58, w: 26, color: '#86cc5e',
    ai(e, n) {
      if (n % 3 === 2) return { name: 'Dreckiger Stich', dmg: 4, weak: 1 };
      return { name: 'Stich', dmg: 6 };
    },
  },
  wolf: {
    name: 'Schattenwolf', fig: 'wolf', hp: [11, 14], h: 46, w: 34, color: '#8a94c4',
    ai(e, n) {
      if (n === 0 && Math.random() < 0.5) return { name: 'Heulen', str: 2 };
      return { name: 'Biss', dmg: 5 + (n % 2) };
    },
  },
  skeleton: {
    name: 'Skelettbogner', fig: 'skeleton', hp: [17, 21], h: 84, w: 22, color: '#ddd8c6', ranged: true,
    ai(e, n) {
      const c = n % 3;
      if (c === 0) return { name: 'Pfeilhagel', dmg: 3, hits: 3 };
      if (c === 1) return { name: 'Deckung', blk: 7, dmg: 4 };
      return { name: 'Gezielter Schuss', dmg: 9 };
    },
  },
  cultist: {
    name: 'Kultist', fig: 'cultist', hp: [24, 28], h: 92, w: 22, color: '#b97cff', ranged: true,
    ai(e, n) {
      if (n === 0) return { name: 'Dunkles Ritual', str: 3 };
      if (n % 3 === 2) return { name: 'Fluchwort', vuln: 2, dmg: 4 };
      return { name: 'Schattenblitz', dmg: 6 };
    },
  },
  orc: {
    name: 'Ork-Kriegsherr', fig: 'orc', hp: [54, 60], h: 118, w: 34, color: '#8ac65e', elite: true,
    ai(e, n) {
      if (!e.raged && e.hp < e.maxHp / 2) { e.raged = true; return { name: 'Blutrausch', str: 4, blk: 6 }; }
      const c = n % 3;
      if (c === 0) return { name: 'Kriegsschrei', str: 2, blk: 8 };
      if (c === 1) return { name: 'Spaltschlag', dmg: 15 };
      return { name: 'Wirbelaxt', dmg: 6, hits: 2 };
    },
  },
  golem: {
    name: 'Steingolem', fig: 'golem', hp: [62, 68], h: 128, w: 44, color: '#ff8a30', elite: true,
    ai(e, n) {
      const c = n % 3;
      if (c === 0) return { name: 'Steinhaut', blk: 16 };
      if (c === 1) return { name: 'Erdstoß', dmg: 8, vuln: 2 };
      return { name: 'Zermalmen', dmg: 22 };
    },
  },
  lich: {
    name: 'Der Lichverweser', fig: 'lich', hp: [140, 140], h: 160, w: 34, color: '#46ff9e', boss: true, ranged: true,
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Phylakterion', blk: 25, str: 3 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Fluch der Gruft', weak: 2, vuln: 2 };
      if (c === 1) return { name: 'Knochenhagel', dmg: 4, hits: 4 };
      if (c === 2) return { name: 'Seelenentzug', dmg: 12, heal: 8 };
      return { name: 'Schwarze Litanei', str: 2, blk: 12 };
    },
  },
};

const ENCOUNTERS = {
  fantasy: {
    easy: [['goblin'], ['wolf', 'wolf'], ['skeleton']],
    normal: [['goblin', 'goblin'], ['cultist'], ['goblin', 'skeleton'], ['wolf', 'cultist'], ['wolf', 'wolf', 'goblin'], ['skeleton', 'skeleton']],
    elite: [['orc'], ['golem']], boss: [['lich']],
  },
  steampunk: {
    easy: [['splicer'], ['secdrone', 'secdrone'], ['turret']],
    normal: [['splicer', 'splicer'], ['firesplicer', 'secdrone'], ['turret', 'splicer'], ['secdrone', 'secdrone', 'splicer'], ['firesplicer', 'splicer']],
    elite: [['rustgiant'], ['automaton']], boss: [['chancellor']],
  },
  modern: {
    easy: [['rifleman'], ['dog', 'dog'], ['grenadier']],
    normal: [['rifleman', 'rifleman'], ['grenadier', 'dog'], ['kamikaze', 'kamikaze', 'rifleman'], ['dog', 'dog', 'rifleman'], ['grenadier', 'rifleman']],
    elite: [['juggernaut'], ['gunship']], boss: [['tank']],
  },
  cyberpunk: {
    easy: [['ganger'], ['cyberdrone', 'cyberdrone'], ['netrunner']],
    normal: [['ganger', 'ganger'], ['netrunner', 'bladerunner'], ['cyberdrone', 'cyberdrone', 'ganger'], ['bladerunner', 'ganger'], ['netrunner', 'cyberdrone']],
    elite: [['psycho'], ['mech']], boss: [['exec']],
  },
  scifi: {
    easy: [['xdrone'], ['spore', 'spore'], ['synth']],
    normal: [['xdrone', 'xdrone'], ['synth', 'spore'], ['hound', 'xdrone'], ['spore', 'spore', 'xdrone'], ['synth', 'hound']],
    elite: [['brute'], ['warden']], boss: [['queen']],
  },
};

/* ---------- Gegner Akt 2–5 ---------- */
Object.assign(ENEMIES, {
  // Steampunk
  splicer: { name: 'Spleißer', fig: 'splicer', hp: [22, 26], h: 86, w: 22, color: '#ff9a6a',
    ai(e, n) { const c = n % 3; if (c === 2) return { name: 'Rausch', str: 2, dmg: 4 }; if (c === 1) return { name: 'Raserei', dmg: 4, hits: 2 }; return { name: 'Hakenhieb', dmg: 8 }; } },
  secdrone: { name: 'Wachdrohne', fig: 'secdrone', hp: [14, 18], h: 96, hy: 0.73, w: 22, color: '#ffcf6a', ranged: true, fly: true,
    ai(e, n) { return n % 2 ? { name: 'Panzerung', blk: 7 } : { name: 'Bolzenschuss', dmg: 7 }; } },
  turret: { name: 'Wachgeschütz', fig: 'turret', hp: [26, 30], h: 60, hy: 0.6, w: 26, color: '#ffb060', ranged: true,
    ai(e, n) { return n % 2 ? { name: 'Zielerfassung', vuln: 1, dmg: 5 } : { name: 'Salve', dmg: 3, hits: 3 }; } },
  firesplicer: { name: 'Feuerspleißer', fig: 'firesplicer', hp: [24, 28], h: 86, w: 22, color: '#ff6a2a', ranged: true,
    ai(e, n) { return n % 3 === 1 ? { name: 'Brandmal', weak: 2, dmg: 4 } : { name: 'Feuerball', dmg: 10 }; } },
  rustgiant: { name: 'Rostkoloss', fig: 'rustgiant', hp: [78, 84], h: 124, w: 38, color: '#d07040', elite: true,
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Panzerung', blk: 18, str: 2 }; if (c === 1) return { name: 'Bohrangriff', dmg: 18 }; return { name: 'Stampfen', dmg: 8, vuln: 2 }; } },
  automaton: { name: 'Dampfautomat', fig: 'automaton', hp: [72, 78], h: 130, w: 36, color: '#9fe8ff', elite: true,
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Überdruck', str: 3, blk: 10 }; if (c === 1) return { name: 'Kolbenhieb', dmg: 7, hits: 2 }; return { name: 'Dampfstoß', dmg: 13, weak: 1 }; } },
  chancellor: { name: 'Der Kanzler der Tiefe', fig: 'chancellor', hp: [190, 190], h: 170, w: 44, color: '#ffcf6a', boss: true, ranged: true,
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Notventil', blk: 25, heal: 12, str: 3 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Tiefendruck', weak: 2, vuln: 2 };
      if (c === 1) return { name: 'Nietenhagel', dmg: 5, hits: 4 };
      if (c === 2) return { name: 'Hydraulikschlag', dmg: 22 };
      return { name: 'Ballast abwerfen', blk: 15, str: 2 };
    } },
  // Modern Warfare
  rifleman: { name: 'Schütze', fig: 'rifleman', hp: [26, 30], h: 88, w: 22, color: '#c8d090', ranged: true,
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Feuerstoß', dmg: 4, hits: 3 }; if (c === 1) return { name: 'Deckung', blk: 10, dmg: 5 }; return { name: 'Gezielter Schuss', dmg: 13 }; } },
  grenadier: { name: 'Grenadier', fig: 'grenadier', hp: [28, 32], h: 88, w: 24, color: '#e0a060', ranged: true,
    ai(e, n) { return n % 2 ? { name: 'Nachladen', str: 2, blk: 6 } : { name: 'Granate', dmg: 11, vuln: 1 }; } },
  dog: { name: 'Kampfhund', fig: 'dog', hp: [18, 22], h: 48, w: 34, color: '#c8a070',
    ai(e, n) { return n % 2 ? { name: 'Reißen', dmg: 5, hits: 2 } : { name: 'Biss', dmg: 8 }; } },
  kamikaze: { name: 'Kamikazedrohne', fig: 'kamikaze', hp: [10, 12], h: 84, hy: 0.83, w: 18, color: '#ff8a4a', fly: true, ranged: true,
    ai(e, n) { return n === 0 ? { name: 'Anflug', blk: 4 } : { name: 'Detonation', dmg: 16, suicide: true }; } },
  juggernaut: { name: 'Juggernaut', fig: 'juggernaut', hp: [92, 98], h: 120, w: 34, color: '#a0a890', elite: true, ranged: true,
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Minigun', dmg: 3, hits: 5 }; if (c === 1) return { name: 'Panzerung', blk: 20 }; return { name: 'Granatwerfer', dmg: 15, weak: 1 }; } },
  gunship: { name: 'Kampfhubschrauber', fig: 'gunship', hp: [84, 90], h: 140, hy: 0.74, w: 44, color: '#ff8a4a', elite: true, ranged: true, fly: true,
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Raketensalve', dmg: 6, hits: 3 }; if (c === 1) return { name: 'Suchscheinwerfer', vuln: 2, dmg: 6 }; return { name: 'Ausweichmanöver', blk: 18, str: 2 }; } },
  tank: { name: 'Kampfpanzer Mammut', fig: 'tank', hp: [230, 230], h: 100, hy: 0.6, w: 62, color: '#ffb060', boss: true, ranged: true,
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Überhitzt', str: 4, blk: 20 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Koaxial-MG', dmg: 4, hits: 5 };
      if (c === 1) return { name: 'Laden', blk: 15, str: 1 };
      if (c === 2) return { name: 'Hauptgeschütz', dmg: 28 };
      return { name: 'Rauchwand', blk: 20, weak: 2 };
    } },
  // Cyberpunk
  ganger: { name: 'Gangster', fig: 'ganger', hp: [30, 34], h: 88, w: 22, color: '#ff4fd0', ranged: true,
    ai(e, n) { return n % 3 === 1 ? { name: 'Stim', str: 3 } : { name: 'Pistolensalve', dmg: 5, hits: 3 }; } },
  netrunner: { name: 'Netrunner', fig: 'netrunner', hp: [26, 30], h: 84, w: 22, color: '#4ff0ff', ranged: true,
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Quickhack', weak: 2, vuln: 2 }; if (c === 1) return { name: 'Kurzschluss', dmg: 13 }; return { name: 'Firewall', blk: 14 }; } },
  cyberdrone: { name: 'Konzerndrohne', fig: 'cyberdrone', hp: [22, 26], h: 84, hy: 0.83, w: 22, color: '#ff3fb4', ranged: true, fly: true,
    ai(e, n) { return n % 2 ? { name: 'Schild', blk: 10 } : { name: 'Laser', dmg: 9 }; } },
  bladerunner: { name: 'Klingenläufer', fig: 'bladerunner', hp: [32, 36], h: 90, w: 22, color: '#a0ff6a',
    ai(e, n) { return n % 2 ? { name: 'Ausweichen', blk: 12, dmg: 6 } : { name: 'Klingenwirbel', dmg: 7, hits: 2 }; } },
  psycho: { name: 'Cyberpsycho', fig: 'psycho', hp: [116, 122], h: 112, w: 30, color: '#ff3040', elite: true,
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Raserei', str: 4 }; if (c === 1) return { name: 'Amok', dmg: 6, hits: 4 }; return { name: 'Implantat-Overdrive', dmg: 24 }; } },
  mech: { name: 'Sicherheitsmech', fig: 'mech', hp: [126, 132], h: 140, w: 42, color: '#ffcf4a', elite: true, ranged: true,
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Raketen', dmg: 8, hits: 3 }; if (c === 1) return { name: 'Panzerplatten', blk: 24 }; return { name: 'Zermalmer', dmg: 22, vuln: 2 }; } },
  exec: { name: 'Der Exekutor', fig: 'exec', hp: [280, 280], h: 150, w: 30, color: '#ff3fb4', boss: true,
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Neustart', heal: 30, str: 4 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Monodraht', dmg: 8, hits: 4 };
      if (c === 1) return { name: 'Konzernprotokoll', weak: 3, vuln: 3, blk: 18 };
      if (c === 2) return { name: 'Orbitalmarkierung', dmg: 32 };
      return { name: 'Drohnenschwarm', dmg: 4, hits: 5 };
    } },
  // Sci-Fi
  xdrone: { name: 'Xeno-Drohne', fig: 'xdrone', hp: [30, 34], h: 70, w: 30, color: '#9aff4a',
    ai(e, n) { return n % 2 ? { name: 'Säure', dmg: 10, weak: 1 } : { name: 'Klauen', dmg: 7, hits: 2 }; } },
  synth: { name: 'Synth-Soldat', fig: 'synth', hp: [38, 42], h: 92, w: 22, color: '#8fd8ff', ranged: true,
    ai(e, n) { return n % 2 ? { name: 'Schildmatrix', blk: 16, dmg: 6 } : { name: 'Pulsgewehr', dmg: 5, hits: 3 }; } },
  spore: { name: 'Sporenkapsel', fig: 'spore', hp: [22, 26], h: 100, hy: 0.72, w: 22, color: '#d0ff6a', ranged: true, fly: true,
    ai(e, n) { return n % 2 ? { name: 'Sporenstoß', dmg: 13 } : { name: 'Sporenwolke', weak: 2, vuln: 2, dmg: 4 }; } },
  hound: { name: 'Xeno-Jäger', fig: 'hound', hp: [34, 38], h: 56, w: 38, color: '#b0ff6a',
    ai(e, n) { return n % 2 ? { name: 'Lauern', str: 3, blk: 8 } : { name: 'Sprungangriff', dmg: 15 }; } },
  brute: { name: 'Xeno-Brecher', fig: 'brute', hp: [150, 156], h: 130, w: 44, color: '#9aff4a', elite: true,
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Panzerchitin', blk: 28, str: 2 }; if (c === 1) return { name: 'Zermalmen', dmg: 28 }; return { name: 'Rammstoß', dmg: 12, hits: 2 }; } },
  warden: { name: 'Synth-Wächter', fig: 'warden', hp: [142, 148], h: 150, hy: 0.59, w: 34, color: '#8fd8ff', elite: true, ranged: true, fly: true,
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Gravitonstrahl', dmg: 9, hits: 3 }; if (c === 1) return { name: 'Phasenwechsel', blk: 26 }; return { name: 'Disruptor', dmg: 20, vuln: 2, weak: 2 }; } },
  queen: { name: 'Die Schwarmkönigin', fig: 'queen', hp: [340, 340], h: 180, w: 50, color: '#c8ff4a', boss: true,
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Metamorphose', str: 5, blk: 40 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Pheromon', str: 3, weak: 2 };
      if (c === 1) return { name: 'Schwarmhagel', dmg: 6, hits: 5 };
      if (c === 2) return { name: 'Königsstachel', dmg: 36 };
      return { name: 'Brutpflege', heal: 22, blk: 20 };
    } },
});

/* ---------- Relikte (Dauerboni) ---------- */
const RELICS = {
  eisenring: { name: 'Eisenring', icon: '💍', desc: '+8 maximale LP.', onGain(run) { run.maxHp += 8; run.hp += 8; } },
  wetzstein: { name: 'Wetzstein', icon: '🪨', desc: 'Dein erster Angriff in jedem Kampf verursacht +8 Schaden.' },
  ankerkette: { name: 'Ankerkette', icon: '⚓', desc: 'Beginne jeden Kampf mit 10 Block.' },
  glutkern: { name: 'Glutkern', icon: '🔥', desc: 'Spezial lädt 50 % schneller.' },
  morgentau: { name: 'Phiole des Morgens', icon: '🧪', desc: 'Heile 6 LP nach jedem Kampf.' },
  kriegsbanner: { name: 'Kriegsbanner', icon: '🚩', desc: 'Beginne jeden Kampf mit 1 Stärke.' },
  funkenrune: { name: 'Funkenrune', icon: '✴️', desc: 'Der Finisher startet jeden Kampf mit 30 % Ladung.' },
  sanduhr: { name: 'Zersprungene Sanduhr', icon: '⏳', desc: 'Ziehe in der ersten Runde jedes Kampfes 2 Karten mehr.' },
  pilgerstab: { name: 'Pilgerstab', icon: '🦯', desc: 'Rasten heilt zusätzlich 10 LP.' },
  goldzahn: { name: 'Goldzahn', icon: '🦷', desc: '+50 % Gold aus Kämpfen.' },
};

/* Relikt-Gestalt je Epoche: gleiche Wirkung, eigener Name/Symbol */
const RELIC_FLAVOR = {
  steampunk: { eisenring: ['Messingherz', '⚙️'], wetzstein: ['Ölkännchen', '🛢️'], ankerkette: ['Taucherglocke', '🔔'], glutkern: ['Kohlekessel', '🔥'], morgentau: ['Notration', '🍲'], kriegsbanner: ['Propaganda-Plakat', '📜'], funkenrune: ['Tesla-Spule', '🌩️'], sanduhr: ['Taschenuhr', '⌚'], pilgerstab: ['Reparaturset', '🔧'], goldzahn: ['Schwarzmarktmarke', '🪙'] },
  modern: { eisenring: ['Erkennungsmarke', '🏷️'], wetzstein: ['Hohlspitzmunition', '🔩'], ankerkette: ['Sandsäcke', '🧱'], glutkern: ['Energydrink', '🥫'], morgentau: ['Sanitasche', '🩹'], kriegsbanner: ['Regimentsabzeichen', '🎖️'], funkenrune: ['Laserzielgerät', '🔴'], sanduhr: ['Taktischer Plan', '🗺️'], pilgerstab: ['Feldbett', '🛏️'], goldzahn: ['Soldkasse', '💵'] },
  cyberpunk: { eisenring: ['Biomonitor', '💉'], wetzstein: ['Zielsoftware', '🎯'], ankerkette: ['Schildprojektor', '🛡️'], glutkern: ['Overclock-Chip', '💾'], morgentau: ['Nanoheiler', '💊'], kriegsbanner: ['Kampfdroge', '⚗️'], funkenrune: ['Neuroport', '🧠'], sanduhr: ['Prognose-KI', '📡'], pilgerstab: ['Schlafkapsel', '🛌'], goldzahn: ['Krypto-Wallet', '💳'] },
  scifi: { eisenring: ['Nanozellen', '🧬'], wetzstein: ['Fokuskristall', '💎'], ankerkette: ['Deflektor', '🌀'], glutkern: ['Fusionszelle', '⚛️'], morgentau: ['Medibot', '🤖'], kriegsbanner: ['Kampfstimulator', '⚡'], funkenrune: ['Antimaterie-Kern', '✨'], sanduhr: ['Zeitdilatator', '⏱️'], pilgerstab: ['Kryokammer', '❄️'], goldzahn: ['Konzernaktie', '📈'] },
};

/* ---------- Ausrüstung: Waffe + Rüstung, sichtbar an der Figur ----------
   mech: w_dmg (+3 Angriffsschaden), w_charge (Spezial +6 je Karte), w_open (+6 erster Angriff je Zug)
         a_hp (+15 max LP), a_thorns (3 Vergeltung zu Kampfbeginn), a_block (10 Block zu Kampfbeginn) */
const GEAR_MECH = {
  w_dmg: 'Alle Angriffe +3 Schaden.',
  w_charge: 'Spezial lädt +6 je gespielter Karte.',
  w_open: 'Erster Angriff jedes Zuges +6 Schaden.',
  a_hp: '+15 maximale LP.',
  a_thorns: 'Beginne jeden Kampf mit 3 Vergeltung.',
  a_block: 'Beginne jeden Kampf mit 10 Block.',
};
const ITEMS = {
  flammenschwert: { ep: 'fantasy', slot: 'weapon', mech: 'w_dmg', vis: 'flame', name: 'Flammenschwert', icon: '🗡️' },
  runenklinge: { ep: 'fantasy', slot: 'weapon', mech: 'w_charge', vis: 'rune', name: 'Runenklinge', icon: '🔷' },
  kriegshammer: { ep: 'fantasy', slot: 'weapon', mech: 'w_open', vis: 'hammer', name: 'Kriegshammer', icon: '🔨' },
  plattenruestung: { ep: 'fantasy', slot: 'armor', mech: 'a_hp', vis: 'gold', name: 'Goldene Plattenrüstung', icon: '🥇' },
  dornenpanzer: { ep: 'fantasy', slot: 'armor', mech: 'a_thorns', vis: 'spikes', name: 'Dornenpanzer', icon: '🌵' },
  segensmantel: { ep: 'fantasy', slot: 'armor', mech: 'a_block', vis: 'blessed', name: 'Segensmantel', icon: '🕊️' },

  gluehbohrer: { ep: 'steampunk', slot: 'weapon', mech: 'w_dmg', vis: 'hot', name: 'Glühbohrer', icon: '🔥' },
  teslabohrer: { ep: 'steampunk', slot: 'weapon', mech: 'w_charge', vis: 'tesla', name: 'Tesla-Bohrer', icon: '⚡' },
  ankerhammer: { ep: 'steampunk', slot: 'weapon', mech: 'w_open', vis: 'anchor', name: 'Ankerhammer', icon: '⚓' },
  messingpanzer: { ep: 'steampunk', slot: 'armor', mech: 'a_hp', vis: 'brass', name: 'Messingpanzer', icon: '🛡️' },
  stachelanzug: { ep: 'steampunk', slot: 'armor', mech: 'a_thorns', vis: 'spikes', name: 'Stachelanzug', icon: '🦔' },
  druckpanzer: { ep: 'steampunk', slot: 'armor', mech: 'a_block', vis: 'tanks', name: 'Druckluft-Panzer', icon: '🫧' },

  brandmunition: { ep: 'modern', slot: 'weapon', mech: 'w_dmg', vis: 'incendiary', name: 'Schrotflinte mit Brandmunition', icon: '🔥' },
  praezisionsgewehr: { ep: 'modern', slot: 'weapon', mech: 'w_charge', vis: 'laser', name: 'Präzisionsgewehr', icon: '🎯' },
  vorschlaghammer: { ep: 'modern', slot: 'weapon', mech: 'w_open', vis: 'sledge', name: 'Vorschlaghammer', icon: '🔨' },
  plattenweste: { ep: 'modern', slot: 'armor', mech: 'a_hp', vis: 'heavy', name: 'Schwere Plattenweste', icon: '🦺' },
  drahtschild: { ep: 'modern', slot: 'armor', mech: 'a_thorns', vis: 'wire', name: 'Stacheldraht-Schild', icon: '➰' },
  reaktivpanzer: { ep: 'modern', slot: 'armor', mech: 'a_block', vis: 'era', name: 'Reaktivpanzerung', icon: '🧱' },

  thermofaust: { ep: 'cyberpunk', slot: 'weapon', mech: 'w_dmg', vis: 'thermo', name: 'Thermofaust', icon: '🔥' },
  neurofaust: { ep: 'cyberpunk', slot: 'weapon', mech: 'w_charge', vis: 'shock', name: 'Neuro-Schockfaust', icon: '⚡' },
  rammbockarm: { ep: 'cyberpunk', slot: 'weapon', mech: 'w_open', vis: 'ram', name: 'Rammbock-Arm', icon: '🦾' },
  subdermal: { ep: 'cyberpunk', slot: 'armor', mech: 'a_hp', vis: 'chrome', name: 'Subdermalpanzer', icon: '🪞' },
  schockweste: { ep: 'cyberpunk', slot: 'armor', mech: 'a_thorns', vis: 'spikes', name: 'Elektro-Stachelweste', icon: '🌩️' },
  projektorschild: { ep: 'cyberpunk', slot: 'armor', mech: 'a_block', vis: 'hex', name: 'Projektorschild', icon: '🔶' },

  fusionsklinge: { ep: 'scifi', slot: 'weapon', mech: 'w_dmg', vis: 'fusion', name: 'Fusionsklinge', icon: '☀️' },
  resonanzklinge: { ep: 'scifi', slot: 'weapon', mech: 'w_charge', vis: 'reso', name: 'Resonanzklinge', icon: '〰️' },
  gravhammer: { ep: 'scifi', slot: 'weapon', mech: 'w_open', vis: 'grav', name: 'Gravitonhammer', icon: '🟣' },
  titanexo: { ep: 'scifi', slot: 'armor', mech: 'a_hp', vis: 'titan', name: 'Titan-Exoskelett', icon: '🦿' },
  ionenpanzer: { ep: 'scifi', slot: 'armor', mech: 'a_thorns', vis: 'ion', name: 'Ionenstachel-Panzer', icon: '💠' },
  schildgenerator: { ep: 'scifi', slot: 'armor', mech: 'a_block', vis: 'gen', name: 'Schildgenerator', icon: '🔵' },
};

/* ---------- Zeitsplitter-Werte (Epochenbruch) ---------- */
const SPLINTER = { start: 4, common: 10, uncommon: 18, rare: 30, upgraded: 8, relic: 25, item: 30, goldPer: 4 };
/* Preise im Tauschhaus (Zeitsplitter) */
const TRADE = { common: 30, uncommon: 50, rare: 80, upgraded: 25, relic: 70, item: 60, heal: 40 };
