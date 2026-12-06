'use strict';
/* =========================================================
   EPOCHENBRUCH – Meta-Progression
   Dauerhafte Bilanz, Freischaltungen, Aufstiegsstufen,
   Kodex (entdeckt), Statistik, Einstellungen
   ========================================================= */
const META_KEY = 'epochenbruch.meta.v1';
const META = (() => {
  const base = {
    total: 0, best: 0, runs: 0, deaths: 0, kills: 0,
    wins: {}, highest: {}, asc: {},
    seen: { cards: {}, enemies: {}, fin: {} },
    history: [],
    settings: { sound: true, music: true, vibe: true },
    aura: 'none',
  };
  try {
    const s = JSON.parse(localStorage.getItem(META_KEY) || 'null');
    if (s) {
      const m = Object.assign(base, s);
      m.seen = Object.assign({ cards: {}, enemies: {}, fin: {} }, s.seen || {});
      m.settings = Object.assign({ sound: true, music: true, vibe: true }, s.settings || {});
      return m;
    }
  } catch (e) { /* egal */ }
  try { const old = JSON.parse(localStorage.getItem('epochenbruch.best') || '0'); if (old) base.best = old; } catch (e) { /* egal */ }
  return base;
})();
let metaTimer = null;
function saveMeta(now) {
  const doSave = () => { try { localStorage.setItem(META_KEY, JSON.stringify(META)); } catch (e) { /* egal */ } };
  if (now) { clearTimeout(metaTimer); doSave(); return; }
  clearTimeout(metaTimer);
  metaTimer = setTimeout(doSave, 600);
}
const seen = (kind, id) => { if (!META.seen[kind][id]) { META.seen[kind][id] = 1; saveMeta(); } };

/* ---------- Freischaltungen (über die gesamte Splitter-Bilanz) ---------- */
const UNLOCKS = [
  { id: 'startrelic', at: 300, name: 'Erbe der Zeit', desc: 'Zu Beginn jedes Runs wählst du eines von drei Relikten.' },
  { id: 'legendplus', at: 1200, name: 'Zeitlinien-Echo', desc: 'Legendäre Zeitkarten erscheinen doppelt so oft.' },
  { id: 'aura_gold', at: 2500, name: 'Goldene Aura', desc: 'Kosmetisch: goldene Aura für alle Gestalten.' },
  { id: 'startgold', at: 4000, name: 'Kriegskasse', desc: 'Jeder Akt beginnt mit 150 statt 99 Gold.' },
  { id: 'aura_shadow', at: 6000, name: 'Schattenaura', desc: 'Kosmetisch: violette Schattenaura.' },
  { id: 'heirplus', at: 9000, name: 'Veredeltes Erbstück', desc: 'Das Erbstück wird beim Epochenbruch automatisch verbessert.' },
  { id: 'aura_prism', at: 13000, name: 'Prisma-Aura', desc: 'Kosmetisch: schillernde Prisma-Aura.' },
];
const unlocked = id => { const u = UNLOCKS.find(x => x.id === id); return !!u && META.total >= u.at; };

/* ---------- Aufstiegsstufen ---------- */
const ASCENSION = [
  null,
  { name: 'Zähe Eliten', desc: 'Eliten haben 15 % mehr Leben.' },
  { name: 'Zähe Gegner', desc: 'Normale Gegner haben 10 % mehr Leben.' },
  { name: 'Kurze Rast', desc: 'Rasten heilt nur noch 20 % statt 30 %.' },
  { name: 'Gewappnet', desc: 'Gegner beginnen jeden Kampf mit Block.' },
  { name: 'Mächtige Bosse', desc: 'Bosse haben 20 % mehr Leben.' },
  { name: 'Magere Beute', desc: '25 % weniger Gold aus Kämpfen.' },
  { name: 'Zeitnarbe', desc: 'Jeder Akt beginnt mit einer unspielbaren Zeitnarbe im Deck.' },
  { name: 'Grimmige Feinde', desc: 'Alle Gegner beginnen mit 1 Stärke.' },
  { name: 'Teure Zeit', desc: 'Preise im Tauschhaus +25 %.' },
  { name: 'Epochenbruch', desc: 'Alle Gegner verursachen 10 % mehr Schaden.' },
];
const ascLvl = () => (G.run && G.run.asc) || 0;
const asc = n => ascLvl() >= n;
const ascMax = cls => META.asc[cls] || 0;

/* ---------- Run-Ende verbuchen ---------- */
function metaRunEnd(won) {
  const r = G.run;
  if (!r || r._counted) return 0;
  r._counted = true;
  let gain = r.totalSplinters || 0;
  if (won) gain += 100 + 20 * (r.asc || 0);
  else gain += (r.floor || 0) * 3 + (r.act - 1) * 15;
  META.total += gain;
  META.best = Math.max(META.best, r.totalSplinters || 0);
  if (won) {
    META.wins[r.cls] = (META.wins[r.cls] || 0) + 1;
    if ((r.asc || 0) >= (META.asc[r.cls] || 0) && (r.asc || 0) < 10) META.asc[r.cls] = (r.asc || 0) + 1;
  } else META.deaths++;
  META.highest[r.cls] = Math.max(META.highest[r.cls] || 0, r.act);
  META.history.unshift({ cls: r.cls, ep: r.ep, act: r.act, floor: r.floor, won: !!won, splinters: r.totalSplinters || 0, asc: r.asc || 0, date: new Date().toISOString().slice(0, 10) });
  META.history = META.history.slice(0, 12);
  saveMeta(true);
  return gain;
}
