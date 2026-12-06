'use strict';
/* =========================================================
   EPOCHENBRUCH – Stufe 6: mehr Vielfalt
   Neue Gegner, zweite Bosse, Champion-Affixe, neue Karten,
   Relikte und Ereignisse
   ========================================================= */

/* ---------- Status ---------- */
Object.assign(STATUS, {
  riposte: { name: 'Konter', short: 'KON', color: '#ffb46a', desc: 'Bis zu deinem nächsten Zug erleidet jeder Angreifer Schaden.' },
  ember: { name: 'Glutschild', short: 'GLU', color: '#ff8a3c', desc: 'Bis zu deinem nächsten Zug erhält jeder Angreifer Brand.' },
  pyro: { name: 'Feuerzirkel', short: 'FZK', color: '#ff6a2a', desc: 'Jede gespielte Karte setzt einen zufälligen Gegner in Brand.' },
  stun: { name: 'Betäubt', short: 'BET', color: '#f0f070', desc: 'Setzt die nächste Aktion aus.' },
});
SCALED.push('riposte', 'ember', 'side');

/* ---------- Neue Passive ---------- */
Object.assign(PASSIVES, {
  split: { name: 'Zerfall', color: '#c8a050', desc: () => 'Zerfällt beim Tod in zwei kleinere Exemplare.' },
  vampir: { name: 'Blutsauger', color: '#ff4a6a', desc: () => 'Heilt sich um den Schaden, den er dir zufügt.' },
  mimic: { name: 'Schatzkiste', color: '#ffd27a', desc: n => `Hinterlässt beim Tod ${n} Gold.` },
});

/* ---------- Neue Gegner ---------- */
Object.assign(ENEMIES, {
  // Fantasy
  harpy: { name: 'Harpyie', fig: 'harpy', hp: [18, 22], h: 90, hy: 0.72, w: 22, color: '#ffc080', fly: true, atkStyle: 'leap',
    ai(e, n) { return n % 2 ? { name: 'Kreischen', dmg: 3, weak: 1 } : { name: 'Sturzflug', dmg: 4, hits: 2 }; } },
  mimic: { name: 'Mimik', fig: 'mimic', hp: [34, 38], h: 40, hy: 0.6, w: 30, color: '#ffcf4a', atkStyle: 'leap', passive: { id: 'mimic', n: 30 },
    ai(e, n) { if (n === 0) return { name: 'Lauern', blk: 12 }; return n % 2 ? { name: 'Verschlingen', dmg: 13 } : { name: 'Zuschnappen', dmg: 5, hits: 2 }; } },
  // Steampunk
  clockspider: { name: 'Uhrwerkspinne', fig: 'clockspider', hp: [26, 30], h: 40, hy: 0.6, w: 26, color: '#ffd27a', kind: 'mech', atkStyle: 'leap', passive: { id: 'split', into: 'spiderling' },
    ai(e, n) { return n % 2 ? { name: 'Netz spinnen', weak: 2, blk: 5 } : { name: 'Bohrbiss', dmg: 7 }; } },
  spiderling: { name: 'Spinnling', fig: 'clockspider', vs: 0.6, hp: [8, 10], h: 26, hy: 0.6, w: 14, color: '#ffd27a', kind: 'mech', atkStyle: 'leap',
    ai() { return { name: 'Biss', dmg: 4 }; } },
  rivetgunner: { name: 'Nietenschütze', fig: 'rivetgunner', hp: [26, 30], h: 92, w: 24, color: '#ffb060', ranged: true, atkStyle: 'shot',
    ai(e, n) { return n % 2 ? { name: 'Druckkessel', blk: 8, str: 1 } : { name: 'Nietensalve', dmg: 3, hits: 3 }; } },
  // Modern
  sniper: { name: 'Scharfschütze', fig: 'sniper', hp: [22, 26], h: 72, w: 24, color: '#ff4a3a', ranged: true, atkStyle: 'shot',
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Anvisieren', vuln: 1 }; if (c === 1) return { name: 'Kopfschuss', dmg: 18 }; return { name: 'Stellungswechsel', blk: 10 }; } },
  flamer: { name: 'Flammenwerfer', fig: 'flamer', hp: [32, 36], h: 100, w: 26, color: '#ff8a3c', ranged: true, atkStyle: 'beam',
    ai(e, n) { return n % 2 ? { name: 'Druck ablassen', blk: 10 } : { name: 'Flammenstoß', dmg: 6, addCard: 'wunde', count: 1 }; } },
  // Cyberpunk
  samurai: { name: 'Cyber-Samurai', fig: 'samurai', hp: [38, 42], h: 98, w: 22, color: '#ff3fb4', atkStyle: 'charge', passive: { id: 'parry' },
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Iaido-Haltung', blk: 10, parry: true }; if (c === 1) return { name: 'Iaido', dmg: 16 }; return { name: 'Klingenwirbel', dmg: 5, hits: 3 }; } },
  glitchling: { name: 'Glitchling', fig: 'glitchling', hp: [24, 28], h: 46, hy: 0.65, w: 18, color: '#4ff0ff', kind: 'mech', atkStyle: 'leap', passive: { id: 'split', into: 'glitchbit' },
    ai(e, n) { return n % 2 ? { name: 'Bitfehler', weak: 1, addCard: 'virus', count: 1 } : { name: 'Datenbiss', dmg: 8 }; } },
  glitchbit: { name: 'Glitch-Bit', fig: 'glitchling', vs: 0.6, hp: [10, 12], h: 28, hy: 0.65, w: 12, color: '#4ff0ff', kind: 'mech', atkStyle: 'leap',
    ai() { return { name: 'Pixelbiss', dmg: 5 }; } },
  // Sci-Fi
  parasite: { name: 'Blutparasit', fig: 'parasite', hp: [26, 30], h: 30, hy: 0.6, w: 26, color: '#9aff4a', kind: 'xeno', atkStyle: 'leap', passive: { id: 'vampir' },
    ai(e, n) { return n % 2 ? { name: 'Häuten', blk: 8, str: 1 } : { name: 'Saugen', dmg: 8 }; } },
  voidpriest: { name: 'Leere-Priester', fig: 'voidpriest', hp: [34, 38], h: 104, w: 22, color: '#b48aff', kind: 'xeno', ranged: true, atkStyle: 'beam', passive: { id: 'support' },
    ai(e, n) { return n % 2 ? { name: 'Leere-Lanze', dmg: 10 } : { name: 'Segen der Leere', blkAll: 10, healAll: 6 }; } },

  /* ---------- Zweite Bosse ---------- */
  dragon: { name: 'Der Aschedrache', fig: 'dragon', hp: [150, 150], h: 170, hy: 0.5, w: 52, color: '#ff7a3c', boss: true, ranged: true, atkStyle: 'beam', passive: { id: 'summoner' },
    epithet: 'Glut unter den Schwingen',
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Flammenmantel', blk: 25, str: 3 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Flügelsturm', dmg: 6, weak: 2 };
      if (c === 1) return { name: 'Feueratem', dmg: 6, hits: 3 };
      if (c === 2) return { name: 'Klauenhieb', dmg: 18 };
      return { name: 'Brut rufen', summon: 'harpy', blk: 10 };
    } },
  matriarch: { name: 'Die Uhrwerk-Matriarchin', fig: 'matriarch', hp: [200, 200], h: 196, hy: 0.6, w: 44, color: '#ffd27a', boss: true, kind: 'mech', atkStyle: 'slam', passive: { id: 'summoner' },
    epithet: 'Jede Sekunde gehört ihr',
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Feder spannen', heal: 20, str: 3 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Aufziehen', str: 2, blk: 15 };
      if (c === 1) return { name: 'Zahnradsturm', dmg: 5, hits: 4 };
      if (c === 2) return { name: 'Pendelschlag', dmg: 24 };
      return { name: 'Brut ausschwärmen', summon: 'clockspider', blk: 12 };
    } },
  general: { name: 'General Varga', fig: 'general', hp: [240, 240], h: 150, hy: 0.6, w: 40, color: '#e0c040', boss: true, ranged: true, atkStyle: 'shot', passive: { id: 'summoner' },
    epithet: 'Keinen Schritt zurück',
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Kampfstimulans', blk: 30, str: 4 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Feuerbefehl', vuln: 2, weak: 1 };
      if (c === 1) return { name: 'Minigun', dmg: 4, hits: 6 };
      if (c === 2) return { name: 'Raketenschlag', dmg: 28 };
      return { name: 'Scharfschützen!', summon: 'sniper', blk: 15 };
    } },
  oracle: { name: 'ORAKEL', fig: 'oracle', hp: [290, 290], h: 150, hy: 0.66, w: 40, color: '#4ff0ff', boss: true, kind: 'mech', ranged: true, fly: true, atkStyle: 'beam', passive: { id: 'summoner' },
    epithet: 'Die KI, die deine Züge kennt',
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Firewall', blk: 30, str: 3, phase: true }; }
      const c = n % 4;
      if (c === 0) return { name: 'Prognose', weak: 3, vuln: 2 };
      if (c === 1) return { name: 'Datenflut', dmg: 7, hits: 4 };
      if (c === 2) return { name: 'Logikbombe', dmg: 34 };
      return { name: 'Subroutine', summon: 'glitchling', blk: 18 };
    } },
  devourer: { name: 'Der Sternenfresser', fig: 'devourer', hp: [350, 350], h: 200, hy: 0.85, w: 60, color: '#9aff4a', boss: true, kind: 'xeno', atkStyle: 'slam', passive: { id: 'summoner' },
    epithet: 'Hunger zwischen den Sternen',
    ai(e, n) {
      if (!e.phase2 && e.hp < e.maxHp / 2) { e.phase2 = true; return { name: 'Häutung', blk: 45, str: 5 }; }
      const c = n % 4;
      if (c === 0) return { name: 'Beben', dmg: 10, vuln: 2 };
      if (c === 1) return { name: 'Verschlingen', dmg: 20, heal: 15 };
      if (c === 2) return { name: 'Säureschwall', dmg: 7, hits: 5 };
      return { name: 'Brut', summon: 'parasite', blk: 20 };
    } },
});

ENCOUNTERS.fantasy.easy.push(['harpy', 'harpy']);
ENCOUNTERS.fantasy.normal.push(['mimic'], ['harpy', 'goblin'], ['mimic', 'skeleton'], ['harpy', 'harpy', 'wolf']);
ENCOUNTERS.fantasy.boss.push(['dragon']);
ENCOUNTERS.steampunk.easy.push(['clockspider']);
ENCOUNTERS.steampunk.normal.push(['clockspider', 'splicer'], ['rivetgunner', 'rivetgunner'], ['rivetgunner', 'clockspider'], ['rivetgunner', 'shieldsmith']);
ENCOUNTERS.steampunk.boss.push(['matriarch']);
ENCOUNTERS.modern.easy.push(['sniper']);
ENCOUNTERS.modern.normal.push(['sniper', 'rifleman'], ['flamer', 'dog'], ['flamer', 'medic'], ['sniper', 'flamer']);
ENCOUNTERS.modern.boss.push(['general']);
ENCOUNTERS.cyberpunk.easy.push(['glitchling']);
ENCOUNTERS.cyberpunk.normal.push(['samurai'], ['glitchling', 'ganger'], ['samurai', 'netrunner'], ['glitchling', 'glitchling']);
ENCOUNTERS.cyberpunk.boss.push(['oracle']);
ENCOUNTERS.scifi.easy.push(['parasite']);
ENCOUNTERS.scifi.normal.push(['parasite', 'parasite'], ['voidpriest', 'synth'], ['voidpriest', 'parasite', 'xdrone'], ['voidpriest', 'hound']);
ENCOUNTERS.scifi.boss.push(['devourer']);

/* ---------- Champion-Affixe ---------- */
const AFFIXES = {
  gepanzert: { name: 'Gepanzert', color: '#8fd0ff', desc: 'Erhält in jedem seiner Züge zusätzlich Block.' },
  rasend: { name: 'Rasend', color: '#ff7a4a', desc: 'Gewinnt in jedem seiner Züge 1 Stärke.' },
  vampir: { name: 'Vampirisch', color: '#ff4a6a', desc: 'Heilt sich um den Schaden, den er dir zufügt.' },
  dornig: { name: 'Dornig', color: '#9aff6a', desc: 'Jeder deiner Treffer kostet dich 2 LP (durch Block abfangbar).' },
  flink: { name: 'Flink', color: '#9fe8ff', desc: 'Weicht in jeder Runde deinem ersten Treffer aus.' },
  explosiv: { name: 'Explosiv', color: '#ffd04a', desc: 'Explodiert beim Tod.' },
  robust: { name: 'Robust', color: '#c8a070', desc: '30 % mehr Leben.' },
  fluch: { name: 'Verfluchend', color: '#b36bff', desc: 'Mischt dir jede zweite Runde eine Wunde ins Deck.' },
};

/* ---------- Neue Karten ---------- */
const NEW_CARDS = {
  vorhut: {
    v_rammbock: { name: 'Rammbock', type: 'atk', cost: 2, rar: 'uncommon', tgt: true, art: 'bash', v: { dmg: 11 }, up: { dmg: 15 }, text: 'Verursache {dmg} Schaden. Erhalte Block in Höhe des verursachten Schadens.',
      async play(g, t, v) { const d0 = B.dealt || 0; await g.hit(t, v.dmg, { fx: 'bash', heavy: true }); const n = (B.dealt || 0) - d0; if (n > 0) await g.block(n); } },
    v_gegenwehr: { name: 'Gegenwehr', type: 'skill', cost: 1, rar: 'common', art: 'swordshield', v: { blk: 6, riposte: 3 }, up: { blk: 8, riposte: 5 }, text: 'Erhalte {blk} Block. Konter {riposte}: Angreifer erleiden bis zu deinem Zug {riposte} Schaden.',
      async play(g, t, v) { await g.block(v.blk); await g.buff('riposte', v.riposte); } },
    v_bastion: { name: 'Letzte Bastion', type: 'skill', cost: 2, rar: 'rare', ex: true, art: 'tower', v: {}, up: { cost: 1 }, text: 'Verdopple deinen Block. Verbrauchen.',
      async play(g) { const n = g.player.block; if (n > 0) await g.block(n); } },
  },
  schuetze: {
    s_abpraller: { name: 'Abpraller', type: 'atk', cost: 1, rar: 'common', tgt: true, art: 'bullet', v: { dmg: 6, side: 3 }, up: { dmg: 8, side: 5 }, text: 'Verursache {dmg} Schaden, danach {side} Schaden an jedem anderen Gegner.',
      async play(g, t, v) { await g.hit(t, v.dmg); for (const e of alive()) if (e !== t) hitEnemy(e, calcDmg(v.side, B.player, e), {}); } },
    s_sperrfeuer: { name: 'Sperrfeuer', type: 'atk', cost: 2, rar: 'uncommon', art: 'storm', v: { dmg: 6, weak: 1 }, up: { dmg: 8, weak: 2 }, text: 'Verursache {dmg} Schaden an ALLEN Gegnern. Alle: {weak} Schwäche.',
      async play(g, t, v) { await g.hitAll(v.dmg); g.statusAll('weak', v.weak); } },
    s_kaltbluetig: { name: 'Kaltblütig', type: 'skill', cost: 0, rar: 'rare', ex: true, art: 'eye', v: { draw: 1 }, up: { draw: 2 }, text: '+1 Energie, Fokus 1, ziehe {draw}. Verbrauchen.',
      async play(g, t, v) { g.gainEnergy(1); await g.buff('focus', 1); await g.draw(v.draw); } },
  },
  arkanist: {
    a_funkenkette: { name: 'Funkenkette', type: 'atk', cost: 1, rar: 'common', tgt: true, art: 'bolt', v: { dmg: 5, burn: 2 }, up: { dmg: 7, burn: 3 }, text: 'Verursache {dmg} Schaden. Alle: {burn} Brand.',
      async play(g, t, v) { await g.hit(t, v.dmg); g.statusAll('burn', v.burn); } },
    a_glutschild: { name: 'Glutschild', type: 'skill', cost: 1, rar: 'uncommon', art: 'sun', v: { blk: 7, ember: 3 }, up: { blk: 10, ember: 4 }, text: 'Erhalte {blk} Block. Angreifer erhalten bis zu deinem Zug {ember} Brand.',
      async play(g, t, v) { await g.block(v.blk); await g.buff('ember', v.ember); } },
    a_feuerzirkel: { name: 'Feuerzirkel', type: 'power', cost: 2, rar: 'rare', art: 'sigil', v: { n: 2 }, up: { n: 3 }, text: 'Jede weitere gespielte Karte: {n} Brand auf einen zufälligen Gegner.',
      async play(g, t, v) { await g.buff('pyro', v.n); } },
  },
  schatten: {
    z_drahtschlinge: { name: 'Drahtschlinge', type: 'atk', cost: 1, rar: 'uncommon', tgt: true, art: 'swords', v: { dmg: 5, weak: 2 }, up: { dmg: 8, weak: 2 }, text: 'Verursache {dmg} Schaden. {weak} Schwäche. Ist das Ziel vergiftet: +1 Energie.',
      async play(g, t, v) { const p = t && t.st.poison > 0; await g.hit(t, v.dmg); g.status(t, 'weak', v.weak); if (p) g.gainEnergy(1); } },
    z_schattenschritt: { name: 'Schattenschritt', type: 'skill', cost: 1, rar: 'uncommon', art: 'eye', v: { draw: 1 }, up: { draw: 2 }, text: 'Ausweichen 1. Ziehe {draw}.',
      async play(g, t, v) { await g.buff('evade', 1); await g.draw(v.draw); } },
    z_todeskuss: { name: 'Todeskuss', type: 'atk', cost: 1, rar: 'rare', tgt: true, art: 'swords', v: { dmg: 6 }, up: { dmg: 9 }, text: 'Verdopple das Gift des Ziels, dann verursache {dmg} Schaden.',
      async play(g, t, v) { if (t && t.st.poison) g.status(t, 'poison', t.st.poison); await g.hit(t, v.dmg, { holy: true }); } },
  },
};
for (const cls in NEW_CARDS) for (const id in NEW_CARDS[cls]) CARDS[id] = Object.assign(NEW_CARDS[cls][id], { cls });
Object.assign(CARDS, {
  zeitbruch: { name: 'Zeitbruch', type: 'skill', cost: 2, rar: 'legend', cls: 'all', ex: true, art: 'wave', v: {}, up: { cost: 1 }, text: 'Betäube ALLE Gegner: Sie setzen ihre nächste Aktion aus. Verbrauchen.',
    async play(g) { g.statusAll('stun', 1); FX.flash(0.35, '240,240,140'); } },
  aeonenklinge: { name: 'Äonenklinge', type: 'atk', cost: 1, rar: 'legend', cls: 'all', tgt: true, art: 'holysword', v: { dmg: 5 }, up: { dmg: 7 }, text: 'Verursache {dmg} Schaden – einmal für jede Epoche, die du erreicht hast.',
    async play(g, t, v) { await g.hit(t, v.dmg, { times: actIdx() + 1, holy: true }); } },
});
KEYWORDS.push(['Konter', 'Angreifer erleiden bis zu deinem nächsten Zug Schaden.'], ['Betäube', 'Betäubte Gegner setzen ihre nächste Aktion aus.'], ['Fokus', 'Der nächste Angriff verursacht doppelten Schaden.']);

/* ---------- Neue Relikte ---------- */
Object.assign(RELICS, {
  uhrwerkherz: { name: 'Uhrwerkherz', icon: '⚙️', desc: 'In der ersten Runde jedes Kampfes +1 Energie.' },
  dornenreif: { name: 'Dornenreif', icon: '🌹', desc: 'Beginne jeden Kampf mit 3 Vergeltung.' },
  blutstein: { name: 'Blutstein', icon: '🩸', desc: 'Heile 2 LP, wenn ein Gegner stirbt.' },
  spiegel: { name: 'Zersprungener Spiegel', icon: '🪞', desc: 'Weiche in jedem Kampf dem ersten Angriff aus.' },
  chronometer: { name: 'Chronometer', icon: '⏱️', desc: 'Jede dritte Runde +1 Energie.' },
  beutesack: { name: 'Beutesack', icon: '🎒', desc: 'Kartenbelohnungen bieten eine Karte mehr.' },
});

/* ---------- Neue Ereignisse ---------- */
Object.assign(EVENT_TEXT, {
  bloodaltar: {
    fantasy: ['Blutaltar', '🩸', 'Ein Altar, rot verkrustet. Eine Inschrift verspricht Stärke für den, der gibt.'],
    steampunk: ['Transfusionsmaschine', '💉', 'Ein Apparat aus Glas und Messing pumpt etwas Leuchtendes durch Schläuche. Er braucht Blut.'],
    modern: ['Feldlazarett', '🏥', 'Ein verlassenes Lazarett. Die Kampfdrogen im Schrank haben einen Preis.'],
    cyberpunk: ['Organ-Händler', '🫀', '„Ein bisschen von dir gegen ein bisschen Chrom?“ Der Doc lächelt.'],
    scifi: ['Bio-Symbiont', '🧬', 'Ein Organismus bietet sich an, mit dir zu verschmelzen – gegen Lebenskraft.'],
  },
  traveler: {
    fantasy: ['Der Zeitwanderer', '⌛', 'Ein Mann mit Sanduhr-Augen bietet einen Tausch an: etwas Altes gegen etwas Seltenes.'],
    steampunk: ['Uhrmacher aus der Zukunft', '🕰', 'Seine Taschenuhr läuft rückwärts. Er handelt mit Dingen, die es noch nicht gibt.'],
    modern: ['Überläufer', '🎒', 'Ein Soldat in einer Uniform, die es nie gab. Sein Rucksack ist voller Kuriositäten.'],
    cyberpunk: ['Datenhändlerin', '💽', 'Sie verkauft Erinnerungen an Zukünfte. Bezahlt wird in Altlasten.'],
    scifi: ['Chronist der Leere', '🌌', 'Ein Wesen aus Licht sammelt Momente – und tauscht sie.'],
  },
  library: {
    fantasy: ['Verlassene Bibliothek', '📚', 'Staubige Folianten voller Kampftechniken. Ein Buch liegt aufgeschlagen.'],
    steampunk: ['Patentamt', '📜', 'Regale voller Baupläne. Einige davon sind brillant – und unbewacht.'],
    modern: ['Geheimdienstarchiv', '🗂', 'Akten über Taktiken, die nie zum Einsatz kamen.'],
    cyberpunk: ['Schwarzes Datenarchiv', '🖥', 'Ein ungesichertes Archiv voller Kampfsoftware.'],
    scifi: ['Archiv der Vorläufer', '🔭', 'Ein Kristall speichert das Wissen einer ausgestorbenen Kriegerkaste.'],
  },
});
EVENTS.push(
  { key: 'bloodaltar', opts: r => {
    const cost = Math.round(r.maxHp * 0.15);
    return [
      { label: 'Blut geben', sub: `−${cost} LP · 2 zufällige Karten verbessern`, ok: r.hp > cost && r.deck.some(c => !c.up), run() {
        r.hp -= cost;
        const list = shuffle(r.deck.filter(c => !c.up && !CARDS[c.id].unplayable)).slice(0, 2);
        list.forEach(c => { c.up = true; });
        return `Verbessert: ${list.map(c => cardName(c) + '+').join(', ')}.`;
      } },
      { label: 'Lebenskraft opfern', sub: '−5 Max-LP · legendäre Zeitkarte', ok: r.maxHp > 30, run() {
        r.maxHp -= 5; r.hp = Math.min(r.hp, r.maxHp);
        const id = pick(Object.keys(CARDS).filter(k => CARDS[k].rar === 'legend'));
        r.deck.push({ id, up: false, uid: uid() });
        return `Du erhältst die Zeitkarte ${cardName({ id })}.`;
      } },
      { label: 'Weitergehen', sub: '', run() { return 'Nicht heute.'; } },
    ];
  } },
  { key: 'traveler', opts: r => [
    { label: 'Tauschen', sub: 'Gib eine Karte, erhalte eine zufällige seltene', async run() {
      const ci = await pickCardModal('Welche Karte gibst du her?', r.deck.filter(c => !CARDS[c.id].unplayable), {});
      if (!ci) return 'Du behältst deine Karten.';
      const pool = Object.keys(CARDS).filter(k => CARDS[k].rar === 'rare' && CARDS[k].cls === r.cls && (!CARDS[k].eps || CARDS[k].eps.includes(r.ep)));
      const id = pick(pool);
      r.deck = r.deck.filter(c => c !== ci);
      r.deck.push({ id, up: false, uid: uid() });
      return `${cardName(ci)} gegen ${cardName({ id })}.`;
    } },
    { label: 'Kaufen', sub: '−90 · zufälliges Relikt', ok: r.gold >= 90, run() {
      r.gold -= 90; const id = rollRelic(); gainRelic(id);
      return id ? `Du erhältst ${relicInfo(id).icon} ${relicInfo(id).name}.` : 'Er hat nichts mehr für dich.';
    } },
    { label: 'Weitergehen', sub: '', run() { return 'Er verschwindet zwischen zwei Augenblicken.'; } },
  ] },
  { key: 'library', opts: r => [
    { label: 'Studieren', sub: 'Wähle 1 von 3 Karten', async run() {
      const pool = Object.keys(CARDS).filter(k => CARDS[k].cls === r.cls && ['common', 'uncommon', 'rare'].includes(CARDS[k].rar) && (!CARDS[k].eps || CARDS[k].eps.includes(r.ep)));
      const offer = shuffle(pool).slice(0, 3).map(id => ({ id, up: false }));
      const ci = await pickCardModal('Was lernst du?', offer, {});
      if (!ci) return 'Du klappst das Buch wieder zu.';
      r.deck.push({ id: ci.id, up: false, uid: uid() });
      return `Gelernt: ${cardName(ci)}.`;
    } },
    { label: 'Ausruhen', sub: 'Heile 12 LP', run() { r.hp = Math.min(r.maxHp, r.hp + 12); return 'In der Stille kommst du zu Kräften.'; } },
  ] },
);
