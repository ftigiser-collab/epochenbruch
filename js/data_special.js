'use strict';
/* =========================================================
   EPOCHENBRUCH – Sondermechaniken
   Legendäre Zeitkarten, Statuskarten, Gegner-Passive,
   neue Gegner, Beschwörungen, Angriffsstile
   ========================================================= */

TYPE_LABEL.status = 'Status';
RAR_LABEL.legend = 'Legendär';
RAR_LABEL.status = 'Status';
SPLINTER.legend = 45;
SPLINTER.status = 0;
TRADE.legend = 120;

Object.assign(STATUS, {
  reflect: { name: 'Spiegelzeit', short: 'SPG', color: '#e0d0ff', desc: 'Der nächste gegnerische Treffer wird auf den Angreifer zurückgeworfen (je Stufe ein Treffer).' },
  chrono: { name: 'Chronoschild', short: 'CHR', color: '#9fe8ff', desc: 'Am Zugende: Block je in diesem Zug gespielter Karte.' },
  phase: { name: 'Phase', short: 'PHS', color: '#8ff0ff', desc: 'Nimmt höchstens 1 Schaden je Treffer.' },
});

/* ---------- Gegner-Passive ---------- */
const PASSIVES = {
  regen: { name: 'Regeneration', color: '#6aff9a', desc: n => `Heilt zu Beginn seines Zuges ${n} LP.` },
  armor: { name: 'Panzerung', color: '#8fd0ff', desc: () => 'Block verfällt nicht.' },
  enrage: { name: 'Wut', color: '#ff6a5a', desc: n => `Jeder erlittene Treffer: +${n} Stärke.` },
  phase: { name: 'Phasenwechsel', color: '#8ff0ff', desc: () => 'Jeden zweiten Zug nur 1 Schaden je Treffer.' },
  shieldgen: { name: 'Schildgenerator', color: '#46b8ff', desc: () => 'Solange er lebt, erleiden seine Verbündeten nur halben Schaden.' },
  burst: { name: 'Explosiv', color: '#d0ff6a', desc: n => `Explodiert beim Tod und verursacht ${n} Schaden.` },
  thief: { name: 'Dieb', color: '#ffd27a', desc: () => 'Stiehlt Gold und flieht. Besiegt gibt er die Beute zurück.' },
  summoner: { name: 'Beschwörer', color: '#c890ff', desc: () => 'Ruft Verstärkung herbei.' },
  support: { name: 'Unterstützer', color: '#9fe8ff', desc: () => 'Schützt oder heilt seine Verbündeten.' },
  corrupt: { name: 'Verderber', color: '#b36bff', desc: () => 'Mischt dir schädliche Statuskarten ins Deck.' },
};

/* ---------- Statuskarten (nur im Kampf) ---------- */
Object.assign(CARDS, {
  wunde: { name: 'Wunde', type: 'status', cost: 0, rar: 'status', art: 'heart', cls: 'none', unplayable: true, temp: true,
    v: {}, up: {}, text: 'Unspielbar. Verschwindet nach dem Kampf.', async play() {} },
  virus: { name: 'Virus', type: 'status', cost: 0, rar: 'status', art: 'chip', cls: 'none', unplayable: true, temp: true,
    v: {}, up: {}, text: 'Unspielbar. Am Zugende auf der Hand: −2 LP.', async play() {} },
});

/* ---------- Legendäre Zeitkarten (alle Klassen) ---------- */
const LEG = obj => { for (const k in obj) Object.assign(obj[k], { cls: 'all', rar: 'legend' }); return obj; };
Object.assign(CARDS, LEG({
  zeitriss: { name: 'Zeitriss', type: 'skill', cost: 1, art: 'atom', ex: true,
    v: { draw: 3 }, up: { draw: 4 }, text: 'Ziehe {draw} Karten. Alle Karten außer Echo-Karten kosten in diesem Zug 0. Verbrauchen.',
    async play(g, t, v) { await g.timeRift(); await g.draw(v.draw); } },
  echoklinge: { name: 'Echoklinge', type: 'atk', cost: 1, tgt: true, art: 'swords', echo: true,
    v: { dmg: 5 }, up: { dmg: 7 }, text: 'Verursache {dmg} Schaden. Kehrt auf die Hand zurück, +3 Schaden je Einsatz.',
    async play(g, t, v) { await g.hit(t, v.dmg, { holy: true }); } },
  paradoxon: { name: 'Paradoxon', type: 'atk', cost: 2, tgt: true, art: 'wave',
    v: { mult: 2 }, up: { mult: 3 }, text: 'Verursache {mult}× so viel Schaden, wie Karten im Ablagestapel liegen.',
    async play(g, t, v) { await g.hit(t, v.mult * g.discardCount, { heavy: true, holy: true }); } },
  epochenbeben: { name: 'Epochenbeben', type: 'atk', cost: 2, art: 'grenade',
    v: { dmg: 10, vuln: 2 }, up: { dmg: 14, vuln: 2 }, text: 'Alle Gegner verlieren ihren Block. {dmg} Schaden an ALLEN, {vuln} Verwundbar.',
    async play(g, t, v) { await g.quake(); await g.hitAll(v.dmg, { heavy: true }); g.statusAll('vuln', v.vuln); } },
  spiegelzeit: { name: 'Spiegelzeit', type: 'skill', cost: 1, art: 'shield',
    v: { n: 2 }, up: { n: 3 }, text: 'Die nächsten {n} gegnerischen Treffer werden auf den Angreifer zurückgeworfen.',
    async play(g, t, v) { await g.buff('reflect', v.n); } },
  seelenraub: { name: 'Seelenraub', type: 'atk', cost: 2, tgt: true, art: 'heart',
    v: { dmg: 14 }, up: { dmg: 19 }, text: 'Verursache {dmg} Schaden. Heile die Hälfte des verursachten Schadens.',
    async play(g, t, v) { await g.lifesteal(t, v.dmg); } },
  kettenreaktion: { name: 'Kettenreaktion', type: 'atk', cost: 1, tgt: true, art: 'bolt',
    v: { dmg: 9 }, up: { dmg: 13 }, text: 'Verursache {dmg} Schaden. Stirbt das Ziel, springt der Schaden auf alle anderen Gegner über.',
    async play(g, t, v) { await g.chain(t, v.dmg); } },
  blutpakt: { name: 'Blutpakt', type: 'skill', cost: 0, art: 'heart', ex: true,
    v: { draw: 0 }, up: { draw: 2 }, text: 'Verliere 6 LP. +3 Energie. Ziehe {draw}. Verbrauchen.',
    async play(g, t, v) { await g.loseHp(6); g.gainEnergy(3); if (v.draw) await g.draw(v.draw); } },
  chronoschild: { name: 'Chronoschild', type: 'power', cost: 2, art: 'gear',
    v: {}, up: { cost: 1 }, text: 'Am Zugende: 3 Block je in diesem Zug gespielter Karte.',
    async play(g) { await g.buff('chrono', 1); } },
  zeitschleife: { name: 'Zeitschleife', type: 'skill', cost: 1, art: 'wave', ex: true,
    v: {}, up: { cost: 0 }, text: 'Hole die zuletzt gespielte Karte aus dem Ablagestapel zurück auf die Hand. Verbrauchen.',
    async play(g) { await g.rewind(); } },
}));

/* ---------- Gegner: Passive, Angriffsstile, Typen ---------- */
const ENEMY_EXTRA = {
  goblin: { passive: { id: 'thief' } }, wolf: { atkStyle: 'leap' }, skeleton: { kind: 'undead' },
  cultist: { passive: { id: 'corrupt' } }, orc: { atkStyle: 'charge' }, golem: { atkStyle: 'slam', kind: 'mech' },
  lich: { kind: 'undead', passive: { id: 'summoner' } },
  splicer: { atkStyle: 'charge' }, secdrone: { kind: 'mech' }, turret: { kind: 'mech' },
  rustgiant: { atkStyle: 'slam', kind: 'mech' }, automaton: { atkStyle: 'slam', kind: 'mech', passive: { id: 'armor' } },
  chancellor: { kind: 'mech', passive: { id: 'summoner' } },
  grenadier: { atkStyle: 'lob' }, dog: { atkStyle: 'leap' }, kamikaze: { kind: 'mech' },
  juggernaut: { kind: 'mech', passive: { id: 'armor' } }, gunship: { kind: 'mech' }, tank: { kind: 'mech', atkStyle: 'lob' },
  netrunner: { atkStyle: 'beam', passive: { id: 'corrupt' } }, cyberdrone: { kind: 'mech', atkStyle: 'beam' },
  bladerunner: { atkStyle: 'charge' }, psycho: { atkStyle: 'charge', passive: { id: 'enrage', n: 1 } },
  mech: { kind: 'mech', atkStyle: 'lob' }, exec: { passive: { id: 'summoner' } },
  xdrone: { kind: 'xeno', atkStyle: 'leap' }, synth: { kind: 'mech', atkStyle: 'beam' },
  spore: { kind: 'xeno', passive: { id: 'burst', n: 9 } }, hound: { kind: 'xeno', atkStyle: 'leap' },
  brute: { kind: 'xeno', atkStyle: 'slam' }, warden: { kind: 'mech', atkStyle: 'beam', passive: { id: 'shieldgen' } },
  queen: { kind: 'xeno', passive: { id: 'summoner' } },
};
for (const id in ENEMY_EXTRA) Object.assign(ENEMIES[id], ENEMY_EXTRA[id]);

/* Geänderte Absichten für Gegner mit Sondermechanik */
ENEMIES.goblin.ai = (e, n) => {
  if (n === 0 || n === 1) return { name: 'Taschendiebstahl', dmg: 4, steal: 15 };
  if (n === 2) return { name: 'Rauchbombe', blk: 8 };
  return { name: 'Flucht', flee: true };
};
ENEMIES.cultist.ai = (e, n) => {
  if (n === 0) return { name: 'Dunkles Ritual', str: 3 };
  if (n % 3 === 2) return { name: 'Fluchwort', addCard: 'wunde', count: 2, dmg: 4 };
  return { name: 'Schattenblitz', dmg: 6 };
};
ENEMIES.lich.ai = (e, n) => {
  if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Phylakterion', blk: 25, str: 3 }; }
  const c = n % 4;
  if (c === 0) return { name: 'Fluch der Gruft', weak: 2, vuln: 2 };
  if (c === 1) return { name: 'Knochenhagel', dmg: 4, hits: 4 };
  if (c === 2) return { name: 'Seelenentzug', dmg: 12, heal: 8 };
  return { name: 'Totenruf', summon: 'skeleton', blk: 10 };
};
ENEMIES.chancellor.ai = (e, n) => {
  if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Notventil', blk: 25, heal: 12, str: 3 }; }
  const c = n % 4;
  if (c === 0) return { name: 'Tiefendruck', weak: 2, vuln: 2 };
  if (c === 1) return { name: 'Nietenhagel', dmg: 5, hits: 4 };
  if (c === 2) return { name: 'Hydraulikschlag', dmg: 22 };
  return { name: 'Wachdrohnen rufen', summon: 'secdrone', blk: 15 };
};
ENEMIES.netrunner.ai = (e, n) => {
  const c = n % 3;
  if (c === 0) return { name: 'Virenupload', addCard: 'virus', count: 2, weak: 1 };
  if (c === 1) return { name: 'Kurzschluss', dmg: 13 };
  return { name: 'Firewall', blk: 14 };
};
ENEMIES.exec.ai = (e, n) => {
  if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Neustart', heal: 30, str: 4 }; }
  const c = n % 4;
  if (c === 0) return { name: 'Monodraht', dmg: 8, hits: 4 };
  if (c === 1) return { name: 'Konzernprotokoll', weak: 3, vuln: 3, blk: 18 };
  if (c === 2) return { name: 'Orbitalmarkierung', dmg: 32 };
  return { name: 'Drohnen anfordern', summon: 'cyberdrone', dmg: 4, hits: 3 };
};
ENEMIES.queen.ai = (e, n) => {
  if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Metamorphose', str: 5, blk: 40 }; }
  const c = n % 4;
  if (c === 0) return { name: 'Pheromon', str: 3, weak: 2 };
  if (c === 1) return { name: 'Schwarmhagel', dmg: 6, hits: 5 };
  if (c === 2) return { name: 'Königsstachel', dmg: 36 };
  return { name: 'Brut legen', summon: 'xdrone', heal: 15 };
};

/* ---------- Neue Gegner ---------- */
Object.assign(ENEMIES, {
  troll: { name: 'Höhlentroll', fig: 'troll', hp: [34, 38], h: 100, w: 32, color: '#9ab07a', atkStyle: 'slam', passive: { id: 'regen', n: 4 },
    ai(e, n) { const c = n % 3; if (c === 1) return { name: 'Brüllen', str: 2, blk: 6 }; return { name: 'Keulenschlag', dmg: 9 }; } },
  shieldsmith: { name: 'Schildmechaniker', fig: 'shieldsmith', hp: [20, 24], h: 86, w: 22, color: '#ffcf6a', passive: { id: 'support' },
    ai(e, n) { return n % 2 ? { name: 'Schraubenschlüssel', dmg: 6 } : { name: 'Schilde verteilen', blkAll: 9 }; } },
  medic: { name: 'Feldsanitäter', fig: 'medic', hp: [22, 26], h: 88, w: 22, color: '#ff6a6a', ranged: true, passive: { id: 'support' },
    ai(e, n) { return n % 2 ? { name: 'Pistole', dmg: 5, hits: 2 } : { name: 'Erste Hilfe', healAll: 10 }; } },
  hologram: { name: 'Holo-Doppelgänger', fig: 'hologram', hp: [30, 34], h: 90, w: 22, color: '#8ff0ff', kind: 'mech', atkStyle: 'charge', passive: { id: 'phase' },
    ai(e, n) { return n % 2 ? { name: 'Spiegelbild', blk: 8, dmg: 5 } : { name: 'Glitch-Schnitt', dmg: 10 }; } },
  nanoswarm: { name: 'Nanitenschwarm', fig: 'nanoswarm', hp: [36, 40], h: 96, w: 30, hy: 0.6, color: '#8fd8ff', kind: 'mech', fly: true, passive: { id: 'regen', n: 6 },
    ai(e, n) { return n % 2 ? { name: 'Rekonfiguration', blk: 12 } : { name: 'Zersetzen', dmg: 6, addCard: 'wunde', count: 1 }; } },
});
ENCOUNTERS.fantasy.normal.push(['troll'], ['troll', 'goblin']);
ENCOUNTERS.steampunk.normal.push(['shieldsmith', 'splicer'], ['shieldsmith', 'splicer', 'secdrone']);
ENCOUNTERS.modern.normal.push(['medic', 'rifleman'], ['medic', 'grenadier', 'dog']);
ENCOUNTERS.cyberpunk.normal.push(['hologram'], ['hologram', 'ganger']);
ENCOUNTERS.cyberpunk.easy.push(['hologram']);
ENCOUNTERS.scifi.normal.push(['nanoswarm', 'synth'], ['nanoswarm', 'xdrone']);
