'use strict';
/* =========================================================
   EPOCHENBRUCH – Akt 6: Ödland
   Postapokalyptische Welt nach dem großen Knall:
   Schrott, Strahlung, Mutanten, Plündererbanden
   ========================================================= */
EPOCHS.push({
  id: 'wasteland', name: 'Ödland', color: '#b8c050', region: 'Die Zone um Krater Sieben',
  scene: 'wasteland', bossScene: 'wasteland', fig: 'wl_vorhut', form: 'Schrott-Paladin', style: 'melee', fx: '#c8ff6a',
  special: { name: 'Schrottramme', color: '#c8ff6a' }, finisher: { name: 'Atomschlag', fn: 'nuke', color: '#c8ff6a' },
  currency: 'Kronkorken',
});
EP_SCALE.push(2.0);
CLASSES.vorhut.forms.push('Schrott-Paladin');
CLASSES.schuetze.forms.push('Kopfgeldjäger');
CLASSES.arkanist.forms.push('Strahlenseher');
CLASSES.schatten.forms.push('Plünderer');
CLASS_FORMS.schuetze.push({ form: 'Kopfgeldjäger', style: 'gun', proj: '#e0d080', fx: '#c8ff6a', special: { name: 'Gauss-Schuss', color: '#c8ff6a' }, finisher: { name: 'Mini-Atombombe', fn: 'nuke', color: '#c8ff6a' } });
CLASS_FORMS.arkanist.push({ form: 'Strahlenseher', style: 'cast', proj: '#9aff4a', fx: '#9aff4a', special: { name: 'Strahlungsfeld', color: '#9aff4a' }, finisher: { name: 'Kernschmelze', fn: 'nuke', color: '#9aff4a' } });
CLASS_FORMS.schatten.push({ form: 'Plünderer', style: 'melee', proj: '#e0c080', fx: '#e0b060', special: { name: 'Plünderzug', color: '#e0b060' }, finisher: { name: 'Fallout', fn: 'nuke', color: '#c8ff6a' } });
GEAR_NOUN.schuetze.weapon.push('Gaussgewehr'); GEAR_NOUN.schuetze.armor.push('Staubmantel');
GEAR_NOUN.arkanist.weapon.push('Strahlenfokus'); GEAR_NOUN.arkanist.armor.push('Bleiumhang');
GEAR_NOUN.schatten.weapon.push('Macheten'); GEAR_NOUN.schatten.armor.push('Plündererleder');
EP_SHAPE.wasteland = 'square';

Object.assign(ITEMS, {
  atomhammer: { ep: 'wasteland', slot: 'weapon', mech: 'w_dmg', vis: 'atom', name: 'Atomhammer', icon: '🔨' },
  teslaschwert: { ep: 'wasteland', slot: 'weapon', mech: 'w_charge', vis: 'tesla', name: 'Teslaschwert', icon: '⚡' },
  kettensaege: { ep: 'wasteland', slot: 'weapon', mech: 'w_open', vis: 'saw', name: 'Kettensäge', icon: '🪚' },
  bleipanzer: { ep: 'wasteland', slot: 'armor', mech: 'a_hp', vis: 'lead', name: 'Bleipanzer', icon: '🛡️' },
  stachelschrott: { ep: 'wasteland', slot: 'armor', mech: 'a_thorns', vis: 'spikes', name: 'Stachelschrott', icon: '🦔' },
  reaktorschild: { ep: 'wasteland', slot: 'armor', mech: 'a_block', vis: 'reactor', name: 'Reaktorschild', icon: '☢️' },
});

/* ---------- Kartennamen im Ödland ---------- */
CARD_FLAVOR.wasteland = {
  hieb: ['Rohrschlag', 'hammer'], abwehr: ['Schrottschild'], schildstoss: ['Kotflügelstoß', 'bash'], kampfschrei: ['Kriegsgeheul', 'shout'],
  schwerer_hieb: ['Vorschlaghammer', 'hammer'], gegenwehr: ['Gegenschlag'], wirbelklinge: ['Kettenwirbel', 'whirl'], bollwerk: ['Schrottbarrikade', 'wall'],
  doppelschlag: ['Doppelhammer'], schildrempler: ['Rammschild'], wachsam: ['Geigerzähler', 'eye'], geweihter_stoss: ['Strahlenhieb', 'atom'],
  heiliger_zorn: ['Psycho-Spritze'], bastion: ['Bunker', 'tower'], vergeltung: ['Stachelpanzer', 'spikes'], erbarmungslos: ['Kettensäge'],
  lichtsiegel: ['Blendlicht'], geloebnis: ['Panzerplatten'], weihe: ['Fusionskern', 'atom'], ansturm: ['Sturmangriff', 'charge'],
  richtspruch: ['Mini-Atombombe', 'atom'], unerschuetterlich: ['Schrottfestung'], maertyrer: ['Med-X'], morgenroete: ['Notstrom'], lichtgewitter: ['Atomregen', 'atom'],
  s_schuss: ['Rohrgewehr', 'bullet'], s_rolle: ['Hechtrolle'], s_zielen: ['Zielfernrohr'], s_markieren: ['Kopfgeld'], s_salve: ['Streuschuss', 'bullet'],
  s_falle: ['Tretmine'], s_adlerauge: ['Späher'], s_hagel: ['Kugelhagel', 'bullet'], s_nachladen: ['Nachladen'], s_todesschuss: ['Gaussschuss', 'bullet'], s_scharfschuetze: ['Ödland-Instinkt'],
  a_funke: ['Strahlenblitz', 'atom'], a_barriere: ['Bleischild'], a_entzuenden: ['Verstrahlen', 'atom'], a_fokus: ['Rad-Konzentration'], a_feuerball: ['Atomglut', 'atom'],
  a_frostnova: ['Strahlungswelle', 'wave'], a_kettenblitz: ['Tesla-Bogen', 'bolt'], a_spiegel: ['Bleispiegel'], a_feuerwand: ['Feuersturm'], a_glutherz: ['Reaktorherz', 'atom'],
  a_detonation: ['Kernschmelze', 'atom'], a_runenwall: ['Schrottwall', 'wall'], a_meteor: ['Atompilz', 'atom'], a_feuerseele: ['Halbwertszeit', 'atom'], a_konvergenz: ['Kettenreaktion', 'atom'],
  z_stich: ['Machete', 'sword'], z_ausweichen: ['Abtauchen'], z_giftklinge: ['Rostklinge', 'sword'], z_wurfmesser: ['Wurfbeil'], z_giftnebel: ['Giftgas', 'wave'],
  z_mantel: ['Tarnponcho'], z_hinterhalt: ['Hinterhalt'], z_rauch: ['Rauchtopf', 'grenade'], z_meuchel: ['Kopfjagd'], z_seuche: ['Rostseuche'], z_vergiftet: ['Rostgift'],
};

/* ---------- Ödland-Karten (nur in dieser Epoche) ---------- */
const radOn = (t, n) => { if (!t || t.dead) return; t.st.rad = Math.min(15, (t.st.rad || 0) + n); const h = hitPoint(t); FX.text(h.x, h.y - 50 * FX.S.u, `☢ +${n}`, { color: '#9aff4a', size: 14 }); for (let i = 0; i < 12; i++) FX.spawn({ x: h.x + FX.rnd(-20, 20) * FX.S.u, y: h.y + FX.rnd(-30, 20) * FX.S.u, vy: -FX.rnd(20, 60) * FX.S.u, life: 0.8, size: 2.5 * FX.S.u, color: '#9aff4a', type: 'glow' }); updateBattleUI(); };
Object.assign(CARDS, {
  wl_atomfaust: { cls: 'vorhut', eps: ['wasteland'], name: 'Atomfaust', type: 'atk', cost: 2, rar: 'uncommon', tgt: true, art: 'atom', v: { dmg: 13, rad: 3 }, up: { dmg: 17, rad: 4 }, text: 'Verursache {dmg} Schaden. Ziel: {rad} Strahlung.',
    async play(g, t, v) { await g.hit(t, v.dmg, { heavy: true, fx: 'bash' }); radOn(t, v.rad); } },
  wl_bleiplatte: { cls: 'vorhut', eps: ['wasteland'], name: 'Bleiplatte', type: 'skill', cost: 1, rar: 'common', art: 'shield', v: { blk: 8 }, up: { blk: 11 }, text: 'Erhalte {blk} Block. Entferne deine Strahlung.',
    async play(g, t, v) { await g.block(v.blk); B.player.st.rad = 0; } },
  wl_gauss: { cls: 'schuetze', eps: ['wasteland'], name: 'Gaussgewehr', type: 'atk', cost: 2, rar: 'uncommon', tgt: true, art: 'bullet', v: { dmg: 11 }, up: { dmg: 15 }, text: 'Verursache {dmg} Schaden. Ignoriert Block. Doppelt gegen stark verstrahlte Ziele (5+).',
    async play(g, t, v) { await g.hit(t, t && t.st.rad >= 5 ? v.dmg * 2 : v.dmg, { pierce: true, heavy: true }); } },
  wl_pluendern: { cls: 'schuetze', eps: ['wasteland'], name: 'Plündern', type: 'skill', cost: 0, rar: 'common', art: 'eye', v: { draw: 2 }, up: { draw: 3 }, text: 'Ziehe {draw}. +5 Kronkorken.',
    async play(g, t, v) { await g.draw(v.draw); G.run.gold += 5; renderTop(); } },
  wl_strahlungswelle: { cls: 'arkanist', eps: ['wasteland'], name: 'Strahlenschlag', type: 'atk', cost: 1, rar: 'uncommon', art: 'atom', v: { dmg: 4, rad: 3 }, up: { dmg: 6, rad: 4 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern. Alle: {rad} Strahlung.',
    async play(g, t, v) { await g.hitAll(v.dmg); for (const e of alive()) radOn(e, v.rad); } },
  wl_absorbieren: { cls: 'arkanist', eps: ['wasteland'], name: 'Absorbieren', type: 'skill', cost: 1, rar: 'common', art: 'atom', v: { per: 3 }, up: { per: 4 }, text: 'Entferne deine Strahlung. Erhalte {per} Block je entfernter Strahlung (mindestens 6).',
    async play(g, t, v) { const n = B.player.st.rad || 0; B.player.st.rad = 0; await g.block(Math.max(6, n * v.per)); } },
  wl_mutagen: { cls: 'schatten', eps: ['wasteland'], name: 'Mutagen', type: 'skill', cost: 1, rar: 'uncommon', tgt: true, art: 'wave', v: { k: 2 }, up: { k: 3 }, text: 'Ziel erhält Gift in Höhe seiner {k}-fachen Strahlung.',
    async play(g, t, v) { if (t) g.status(t, 'poison', Math.max(2, (t.st.rad || 0) * v.k)); } },
  wl_rostmesser: { cls: 'schatten', eps: ['wasteland'], name: 'Rostmesser', type: 'atk', cost: 1, rar: 'common', tgt: true, art: 'sword', v: { dmg: 6, rad: 2 }, up: { dmg: 9, rad: 2 }, text: 'Verursache {dmg} Schaden. Ziel: {rad} Strahlung und 2 Gift.',
    async play(g, t, v) { await g.hit(t, v.dmg); radOn(t, v.rad); g.status(t, 'poison', 2); } },
});
SCALED.push('rad');

/* ---------- Gegner im Ödland ---------- */
Object.assign(PASSIVES, { radeater: { name: 'Strahlenfresser', color: '#9aff4a', desc: () => 'Strahlung heilt ihn, statt ihm zu schaden.' } });
Object.assign(ENEMIES, {
  raider: { name: 'Plünderer', fig: 'raider', hp: [44, 50], h: 92, w: 24, color: '#e0b060', ranged: true, atkStyle: 'shot',
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Rohrgewehr', dmg: 10 }; if (c === 1) return { name: 'Ausrauben', dmg: 6, steal: 18 }; return { name: 'Deckung suchen', blk: 12 }; } },
  ghoul: { name: 'Ghul', fig: 'ghoul', hp: [40, 46], h: 86, w: 22, color: '#c8d090', kind: 'mutant', atkStyle: 'leap', passive: { id: 'radeater' },
    ai(e, n) { return n % 2 ? { name: 'Kreischen', weak: 2, rad: 2 } : { name: 'Krallen', dmg: 7, hits: 2 }; } },
  radroach: { name: 'Strahlenschabe', fig: 'radroach', hp: [22, 26], h: 30, hy: 0.6, w: 22, color: '#a07040', kind: 'mutant', atkStyle: 'leap', passive: { id: 'pack' },
    ai(e, n) { return { name: 'Nagen', dmg: 6, rad: 1 }; } },
  musclemutant: { name: 'Muskelmutant', fig: 'musclemutant', hp: [62, 70], h: 118, w: 30, color: '#8aa050', kind: 'mutant', atkStyle: 'slam', passive: { id: 'enrage', n: 1 },
    ai(e, n) { return n % 2 ? { name: 'Brüllen', str: 2, blk: 10 } : { name: 'Keulenhieb', dmg: 15 }; } },
  scrapbot: { name: 'Schrottroboter', fig: 'scrapbot', hp: [48, 54], h: 80, w: 24, color: '#ff6a3a', kind: 'mech', ranged: true, atkStyle: 'beam', passive: { id: 'burst', n: 10 },
    ai(e, n) { const c = n % 3; if (c === 1) return { name: 'Selbstreparatur', heal: 12, blk: 6 }; return { name: 'Schweißlaser', dmg: 11 }; } },
  radscorpion: { name: 'Strahlenskorpion', fig: 'radscorpion', hp: [56, 62], h: 54, hy: 0.6, w: 34, color: '#c8ff6a', kind: 'mutant', atkStyle: 'leap',
    ai(e, n) { return n % 2 ? { name: 'Panzern', blk: 14 } : { name: 'Giftstachel', dmg: 9, rad: 3 }; } },
  clawbeast: { name: 'Klauenbestie', fig: 'clawbeast', hp: [176, 186], h: 140, w: 40, color: '#c8a070', elite: true, kind: 'mutant', atkStyle: 'leap', passive: { id: 'enrage', n: 2 },
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Anpirschen', blk: 20, str: 2 }; if (c === 1) return { name: 'Zerfleischen', dmg: 9, hits: 3 }; return { name: 'Todesklaue', dmg: 30 }; } },
  warlord: { name: 'Bandenkriegsherr', fig: 'warlord', hp: [168, 176], h: 108, w: 28, color: '#ff8a3a', elite: true, ranged: true, atkStyle: 'shot', passive: { id: 'summoner' },
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Bande rufen', summon: 'raider', blk: 14 }; if (c === 1) return { name: 'Flammenwerfer', dmg: 7, hits: 3, rad: 1 }; return { name: 'Kopfgeld aussetzen', vuln: 2, weak: 2 }; } },
  sentinel: { name: 'Wachkoloss Mk. IV', fig: 'sentinel', hp: [214, 222], h: 130, w: 36, color: '#ffcf4a', elite: true, mini: true, kind: 'mech', ranged: true, atkStyle: 'lob', passive: { id: 'overheat' },
    epithet: 'Protokoll: Auslöschung',
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Raketenschwarm', dmg: 6, hits: 4 }; if (c === 1) return { name: 'Panzerung hoch', blk: 24 }; return { name: 'Minigun', dmg: 3, hits: 8 }; } },
  overseer: { name: 'Der Aufseher', fig: 'overseer', hp: [400, 400], h: 150, hy: 0.6, w: 40, color: '#4ab8ff', boss: true, kind: 'mech', ranged: true, atkStyle: 'beam', passive: { id: 'summoner' },
    epithet: 'Herr über Bunker Null',
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Notfallprotokoll', blk: 45, str: 4 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Strahlenleck', rad: 4, weak: 2 };
      if (c === 1) return { name: 'Gaussbatterie', dmg: 9, hits: 4 };
      if (c === 2) return { name: 'Orbitalschlag', dmg: 40 };
      return { name: 'Wachroboter', summon: 'scrapbot', blk: 20 };
    } },
  behemoth: { name: 'Der Behemoth', fig: 'behemoth', hp: [460, 460], h: 190, hy: 0.6, w: 54, color: '#9aff4a', boss: true, kind: 'mutant', atkStyle: 'slam', passive: { id: 'radeater' },
    epithet: 'Was der Krater gebar',
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Strahlenrausch', heal: 40, str: 5 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Erdbeben', dmg: 14, vuln: 2 };
      if (c === 1) return { name: 'Autowrack-Wurf', dmg: 36 };
      if (c === 2) return { name: 'Strahlenatem', dmg: 8, hits: 3, rad: 3 };
      return { name: 'Brut erwecken', summon: 'radroach', blk: 25 };
    } },
});
ENCOUNTERS.wasteland = {
  easy: [['raider'], ['radroach', 'radroach'], ['ghoul']],
  normal: [['raider', 'raider'], ['ghoul', 'ghoul'], ['musclemutant'], ['scrapbot', 'raider'], ['radscorpion'], ['radroach', 'radroach', 'ghoul'], ['musclemutant', 'radroach'], ['radscorpion', 'raider']],
  elite: [['clawbeast'], ['warlord', 'raider']], mini: [['sentinel']], boss: [['overseer'], ['behemoth']],
};
Object.assign(SIZE, { radroach: 0.8, musclemutant: 1.25, clawbeast: 1.7, warlord: 1.3, sentinel: 1.6, overseer: 2.0, behemoth: 2.5, radscorpion: 1.2 });
Object.assign(SPAN, { behemoth: 70, overseer: 60, clawbeast: 50, radscorpion: 40 });
/* Gegner-Absicht "rad": Strahlung auf dich */
const _enemySpecials8 = enemySpecials;
enemySpecials = async function (e, m) {
  if (m && m.rad && B && !B.over && !hasRelic('reaktorkern')) {
    const p = B.player;
    p.st.rad = Math.min(15, (p.st.rad || 0) + m.rad);
    const pe2 = pe(), u = FX.S.u;
    for (let i = 0; i < 18; i++) FX.spawn({ x: pe2.x + FX.rnd(-20, 20) * u, y: pe2.y - FX.rnd(20, 90) * u, vy: -FX.rnd(20, 60) * u, life: 0.9, size: 2.6 * u, color: '#9aff4a', type: 'glow' });
    FX.text(pe2.x, pe2.y - 120 * u, `☢ Strahlung +${m.rad}`, { color: '#9aff4a', size: 15 });
    updateBattleUI();
    await wait(260);
  }
  return _enemySpecials8(e, m);
};
const _intent8 = intentText;
intentText = function (e) {
  let t = _intent8(e);
  if (e && e.intent && e.intent.rad) t += (t ? ', ' : '') + `${e.intent.rad} Strahlung auf dich`;
  return t;
};

/* ---------- Texte für Ereignisse, Rast und Händler ---------- */
const WL_EVENTS = {
  shrine: ['Strahlender Krater', '☢', 'Im Zentrum des Kraters liegt etwas Glänzendes. Der Geigerzähler rattert wild.'],
  smith: ['Schrotthändler', '🔧', 'Ein Mann mit Schweißermaske bietet an, deine Ausrüstung aufzumotzen – für Kronkorken.'],
  well: ['Verseuchter Brunnen', '🪣', 'Das Wasser leuchtet schwach grün. Durst hast du trotzdem.'],
  armory: ['Verlassener Bunker', '🚪', 'Eine halb offene Bunkertür. Drinnen: Spinde, Kisten und Stille.'],
  gamble: ['Kronkorken-Poker', '🎲', 'Drei Plünderer würfeln um eine Dose Bohnen und einen Haufen Kronkorken.'],
  mentor: ['Alter Ödlandveteran', '🧓', 'Ein einäugiger Veteran mit Schrotflinte nickt dir zu. „Ich zeig dir, wie man hier überlebt.“'],
  curse: ['Leuchtendes Artefakt', '🟢', 'Ein Kristall aus dem Krater pulsiert. Wer ihn trägt, wird stark – und verändert sich.'],
  duel: ['Arena von Rostburg', '🏟', 'In einer Arena aus Autowracks johlt die Menge. Ein Champion fordert dich heraus.'],
  bloodaltar: ['Blutbank', '🩸', 'Eine improvisierte Klinik kauft Blut und verkauft Stimpaks.'],
  traveler: ['Karawanenhändler', '🐂', 'Ein zweiköpfiges Packtier, ein Händler und ein Haufen seltsamer Ware.'],
  library: ['Vorkriegsbibliothek', '📚', 'Zwischen eingestürzten Regalen liegen Handbücher aus der Welt vor dem Knall.'],
};
for (const k in WL_EVENTS) if (EVENT_TEXT[k]) EVENT_TEXT[k].wasteland = WL_EVENTS[k];
for (const k in EVENT_TEXT) if (!EVENT_TEXT[k].wasteland) EVENT_TEXT[k].wasteland = EVENT_TEXT[k].modern;

/* ---------- Musik ---------- */
/* (Song wird in audio.js ergänzt) */
