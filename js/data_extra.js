'use strict';
/* =========================================================
   EPOCHENBRUCH – Anomalien, neue Ereignisse, Mini-Bosse,
   Begriffslexikon, Fluchkarte
   ========================================================= */

/* ---------- Epochenanomalien (eine je Akt) ---------- */
const ANOMALIES = {
  goldrausch: { name: 'Goldrausch', icon: '💰', desc: 'Doppeltes Gold aus Kämpfen. Gegner haben 20 % mehr Leben.' },
  zerfall: { name: 'Zeitzerfall', icon: '⌛', desc: 'Zu Beginn jedes deiner Züge verlieren alle Kämpfer 2 LP – auch du.' },
  hast: { name: 'Hast', icon: '💨', desc: 'Du ziehst jeden Zug 1 Karte mehr. Gegner beginnen mit 1 Stärke.' },
  stillstand: { name: 'Stillstand', icon: '🧊', desc: 'Dein Block verfällt nur zur Hälfte. Gegner beginnen mit Block.' },
  funkensturm: { name: 'Funkensturm', icon: '⚡', desc: 'Spezial lädt doppelt so schnell, der Finisher halb so schnell.' },
  riss: { name: 'Riss in der Zeit', icon: '🌀', desc: 'Legendäre Zeitkarten erscheinen dreimal so oft.' },
  blutmond: { name: 'Blutmond', icon: '🌑', desc: 'Mehr Eliten auf der Karte. Kartenbelohnungen bieten 4 Karten.' },
  windstille: { name: 'Windstille', icon: '🍃', desc: 'Keine Besonderheit in diesem Akt.' },
};
const anom = id => !!(G.run && G.run.anomaly === id);

/* ---------- Fluchkarte (bleibt im Deck) ---------- */
CARDS.zeitnarbe = { name: 'Zeitnarbe', type: 'status', cost: 0, rar: 'status', art: 'wave', cls: 'none', unplayable: true,
  v: {}, up: {}, text: 'Unspielbar. Ein Riss aus vergangenen Epochen.', async play() {} };

/* ---------- Begriffslexikon für die Kartendetails ---------- */
const KEYWORDS = [
  ['Block', 'Fängt Schaden ab. Verfällt zu Beginn deines nächsten Zuges.'],
  ['Verbrauchen', 'Die Karte ist nach dem Ausspielen für den Rest des Kampfes weg.'],
  ['ALLEN', 'Trifft jeden Gegner gleichzeitig.'],
  ['Energie', 'Jeder Zug beginnt mit 3 Energie, Karten kosten Energie.'],
  ['Spezial', 'Lädt sich über ausgespielte Karten auf und ist bei 100 % einsetzbar.'],
  ['Finisher', 'Lädt sich über Schaden auf, einmal pro Kampf.'],
  ['zurück', 'Echo: Die Karte kehrt nach dem Ausspielen auf die Hand zurück.'],
  ['Unspielbar', 'Kann nicht gespielt werden und verstopft die Hand.'],
  ['Ablagestapel', 'Hier landen gespielte und abgelegte Karten; er wird neu gemischt, wenn der Nachziehstapel leer ist.'],
];

/* ---------- Mini-Bosse ---------- */
Object.assign(STATUS, {
  parry: { name: 'Parade', short: 'PAR', color: '#ff8a8a', desc: 'Kontert jeden erlittenen Treffer mit einem Gegenschlag.' },
});
Object.assign(PASSIVES, {
  parry: { name: 'Duellant', color: '#ff8a8a', desc: () => 'In Parade-Haltung kontert er jeden Treffer.' },
  overheat: { name: 'Überdruck', color: '#ffb060', desc: () => 'Gewinnt jeden Zug 2 Stärke und erleidet dabei 4 Schaden.' },
  twins: { name: 'Zwillinge', color: '#ff4fd0', desc: () => 'Stirbt einer, wird der andere voll geheilt und rasend.' },
  mind: { name: 'Psi-Geist', color: '#b48aff', desc: () => 'Mischt Viren ins Deck und hüllt sich in Phasenfelder.' },
});
Object.assign(ENEMIES, {
  blackknight: { name: 'Der Schwarze Ritter', fig: 'knight', tint: 'brightness(0.45) saturate(0.25)', hp: [72, 78], h: 92, w: 26, color: '#ff4a5a', elite: true, mini: true, atkStyle: 'charge', passive: { id: 'parry' },
    epithet: 'Klinge ohne Herr',
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Parade', blk: 12, parry: true }; if (c === 1) return { name: 'Klingenwirbel', dmg: 7, hits: 2 }; return { name: 'Todesstoß', dmg: 19 }; } },
  captain: { name: 'Kapitän Tiefgang', fig: 'automaton', tint: 'hue-rotate(150deg) saturate(1.4)', hp: [98, 104], h: 130, w: 36, color: '#ffb060', elite: true, mini: true, kind: 'mech', atkStyle: 'slam', passive: { id: 'overheat' },
    epithet: 'Herr der Druckkessel',
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Dampfkanone', dmg: 14 }; if (c === 1) return { name: 'Kesseldruck', blk: 16 }; return { name: 'Rammsporn', dmg: 7, hits: 3 }; } },
  commander: { name: 'Kommandant Eisenfaust', fig: 'juggernaut', tint: 'hue-rotate(300deg) saturate(1.6)', hp: [118, 124], h: 120, w: 34, color: '#ff6a4a', elite: true, mini: true, kind: 'mech', ranged: true, atkStyle: 'lob', passive: { id: 'summoner' },
    epithet: 'Feuer frei auf alles',
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Artillerie markieren', vuln: 2, blk: 10 }; if (c === 1) return { name: 'Artillerieschlag', dmg: 26 }; return { name: 'Verstärkung', summon: 'rifleman', blk: 12 }; } },
  twinA: { name: 'Zwilling Neon', fig: 'bladerunner', tint: 'hue-rotate(230deg) saturate(1.6)', hp: [72, 76], h: 90, w: 22, color: '#ff4fd0', elite: true, mini: true, atkStyle: 'charge', passive: { id: 'twins' },
    epithet: 'Zwei Klingen, ein Wille',
    ai(e, n) { return n % 2 ? { name: 'Schutzschirm', blk: 12 } : { name: 'Synchronschnitt', dmg: 7, hits: 2 }; } },
  twinB: { name: 'Zwilling Chrom', fig: 'bladerunner', tint: 'hue-rotate(60deg) saturate(1.4)', hp: [72, 76], h: 90, w: 22, color: '#4ff0ff', elite: true, mini: true, atkStyle: 'charge', passive: { id: 'twins' },
    ai(e, n) { return n % 2 ? { name: 'Synchronschnitt', dmg: 7, hits: 2 } : { name: 'Schutzschirm', blk: 12 }; } },
  brain: { name: 'Das Psi-Hirn', fig: 'brain', hp: [180, 186], h: 120, w: 30, hy: 0.6, color: '#b48aff', elite: true, mini: true, ranged: true, fly: true, atkStyle: 'beam', passive: { id: 'mind' },
    epithet: 'Es denkt. An dich.',
    ai(e, n) { const c = n % 3; if (c === 0) return { name: 'Gedankenkontrolle', addCard: 'virus', count: 2, weak: 2 }; if (c === 1) return { name: 'Psi-Lanze', dmg: 20 }; return { name: 'Neuronale Barriere', blk: 22, phase: true }; } },
});
for (const id of ['blackknight', 'captain', 'commander', 'twinA', 'twinB', 'brain']) ENEMIES[id].elite = true;
ENCOUNTERS.fantasy.mini = [['blackknight']];
ENCOUNTERS.steampunk.mini = [['captain']];
ENCOUNTERS.modern.mini = [['commander']];
ENCOUNTERS.cyberpunk.mini = [['twinA', 'twinB']];
ENCOUNTERS.scifi.mini = [['brain']];

/* Boss-Beinamen für das Intro */
Object.assign(ENEMIES.lich, { epithet: 'Wächter der letzten Krone' });
Object.assign(ENEMIES.chancellor, { epithet: 'Herrscher unter dem Meer' });
Object.assign(ENEMIES.tank, { epithet: 'Stahl, der nicht stirbt' });
Object.assign(ENEMIES.exec, { epithet: 'Vorstand für Endlösungen' });
Object.assign(ENEMIES.queen, { epithet: 'Mutter des Schwarms' });

/* ---------- Neue Ereignisse ---------- */
Object.assign(EVENT_TEXT, {
  gamble: {
    fantasy: ['Würfel in der Taverne', '🎲', 'Ein Söldner mit Augenklappe klappert mit den Würfeln. „Doppelt oder nichts?“'],
    steampunk: ['Spielautomat im Salon', '🎰', 'Ein messingglänzender Automat blinkt verheißungsvoll. Die Walzen sind noch warm.'],
    modern: ['Kartenrunde im Bunker', '🃏', 'Drei Soldaten spielen um Sold. Ein Stuhl ist noch frei.'],
    cyberpunk: ['Illegales Netzcasino', '💎', 'Ein Neon-Croupier lächelt mit zu vielen Zähnen. „Die Bank gewinnt fast immer.“'],
    scifi: ['Quanten-Lotterie', '🎱', 'Ein Automat verspricht, das Ergebnis erst festzulegen, nachdem du bezahlt hast.'],
  },
  mentor: {
    fantasy: ['Alter Waffenmeister', '🧓', 'Ein grauhaariger Veteran mustert deine Haltung. „Weniger ist manchmal mehr.“'],
    steampunk: ['Erfinder in der Werkstatt', '🔩', 'Zwischen Zahnrädern tüftelt ein Mann mit Schweißerbrille. Er will dein Werkzeug sehen.'],
    modern: ['Ausbilder', '🎖', '„Drill macht den Unterschied“, bellt ein Feldwebel. Er hat Zeit für dich.'],
    cyberpunk: ['Fixer mit Kontakten', '🕶', 'Eine Fixerin bietet an, deine Software zu entrümpeln – oder neu zu flashen.'],
    scifi: ['KI-Mentor', '🤖', 'Eine Stations-KI analysiert dein Kampfprofil und schlägt Optimierungen vor.'],
  },
  curse: {
    fantasy: ['Verfluchter Altar', '🕯', 'Ein Relikt liegt auf einem Altar aus schwarzem Stein. Es flüstert deinen Namen.'],
    steampunk: ['Verbotenes Plasmid', '💉', 'Eine leuchtende Ampulle in einer zerbrochenen Vitrine. Die Warnschilder sind abgekratzt.'],
    modern: ['Experimentelles Kampfmittel', '☢', 'Eine Kiste mit Prototyp-Ausrüstung. Der Begleitzettel ist voller Schwärzungen.'],
    cyberpunk: ['Raubkopierte Software', '💾', 'Ein Chip mit Militärsoftware – geknackt, aber garantiert nicht virenfrei.'],
    scifi: ['Fremdes Artefakt', '🔮', 'Ein pulsierendes Objekt reagiert auf deine Nähe. Es will mit dir kommen.'],
  },
  duel: {
    fantasy: ['Herausforderung des Champions', '⚔', 'Ein Champion in voller Rüstung versperrt den Weg. Sein Preis: eine erlesene Waffe.'],
    steampunk: ['Kampf im Druckkessel', '🥊', 'In einer Arena aus Nieten und Glas wartet ein Gegner. Der Sieger bekommt die Ausrüstung.'],
    modern: ['Feindliche Spezialeinheit', '🎯', 'Ein Elitetrupp hat dich entdeckt. Wer gewinnt, plündert die Ausrüstung des anderen.'],
    cyberpunk: ['Arenakampf', '🏟', 'Die Menge johlt. Ein Konzern-Champion tritt an – Preis: Prototyp-Hardware.'],
    scifi: ['Wächterprotokoll', '🛡', 'Ein Wachsystem fordert dich zum Kampf. Hinter ihm: ein gesichertes Arsenal.'],
  },
});
