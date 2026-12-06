'use strict';
/* =========================================================
   EPOCHENBRUCH – Daten: Klassen, Karten, Gegner, Relikte
   Stufe 1: Vorhut · Akt 1 (Fantasy)
   ========================================================= */

const EPOCHS = [
  { id: 'fantasy', name: 'Fantasy', color: '#d9a441' },
  { id: 'steampunk', name: 'Steampunk', color: '#c0702e' },
  { id: 'modern', name: 'Modern Warfare', color: '#8a9a52' },
  { id: 'cyberpunk', name: 'Cyberpunk', color: '#ff3fb4' },
  { id: 'scifi', name: 'Sci-Fi', color: '#46b8ff' },
];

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

const STARTER_DECK = ['hieb', 'hieb', 'hieb', 'hieb', 'abwehr', 'abwehr', 'abwehr', 'abwehr', 'schildstoss', 'kampfschrei'];

/* ---------- Statuseffekte ---------- */
const STATUS = {
  str: { name: 'Stärke', short: 'STR', color: '#ff7a4a', desc: 'Erhöht Angriffsschaden um den Wert.' },
  vuln: { name: 'Verwundbar', short: 'VER', color: '#ff4a8a', desc: 'Erleidet 50 % mehr Schaden aus Angriffen.' },
  weak: { name: 'Schwäche', short: 'SCH', color: '#9a8aff', desc: 'Verursacht 25 % weniger Angriffsschaden.' },
  thorns: { name: 'Vergeltung', short: 'VGL', color: '#ffd04a', desc: 'Angreifer erleiden Schaden.' },
  plated: { name: 'Gelöbnis', short: 'GEL', color: '#7fc8ff', desc: 'Block zu Beginn jedes Zuges.' },
  barricade: { name: 'Unerschütterlich', short: 'UNE', color: '#c8e0ff', desc: 'Block verfällt nicht.' },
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
  easy: [['goblin'], ['wolf', 'wolf'], ['skeleton']],
  normal: [['goblin', 'goblin'], ['cultist'], ['goblin', 'skeleton'], ['wolf', 'cultist'], ['wolf', 'wolf', 'goblin'], ['skeleton', 'skeleton']],
  elite: [['orc'], ['golem']],
  boss: [['lich']],
};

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

/* ---------- Zeitsplitter-Werte (Epochenbruch) ---------- */
const SPLINTER = { start: 4, common: 10, uncommon: 18, rare: 30, upgraded: 8, relic: 25, goldPer: 4 };
