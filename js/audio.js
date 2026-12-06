'use strict';
/* =========================================================
   EPOCHENBRUCH – Klang (WebAudio, komplett synthetisch),
   Musik je Epoche, Vibration. Lädt als letzte Datei,
   klinkt sich in die Kampffunktionen ein und startet das Spiel.
   ========================================================= */
const SND = (() => {
  let ac = null, master, sfxBus, musBus, noiseBuf, delay, delayGain;
  const st = { ready: false };

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    comp.connect(master);
    sfxBus = ac.createGain(); sfxBus.gain.value = META.settings.sound ? 0.8 : 0; sfxBus.connect(comp);
    musBus = ac.createGain(); musBus.gain.value = META.settings.music ? 0.32 : 0; musBus.connect(comp);
    // einfacher Hall per Delay-Rückkopplung
    delay = ac.createDelay(1); delay.delayTime.value = 0.23;
    delayGain = ac.createGain(); delayGain.gain.value = 0.28;
    delay.connect(delayGain); delayGain.connect(delay); delayGain.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    st.ready = true;
    if (pendingSong) { const s = pendingSong; pendingSong = null; playSong(s); }
  }
  const now = () => ac.currentTime;

  function env(g, t, a, peak, d, sus = 0, rel = 0.05) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sus || 0.0001), t + a + d);
    if (sus) g.gain.exponentialRampToValueAtTime(0.0001, t + a + d + rel);
  }
  function osc(type, f0, f1, dur, vol, bus, t = now(), opts = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    if (opts.detune) o.detune.value = opts.detune;
    env(g, t, opts.a || 0.005, vol, dur);
    let out = g;
    if (opts.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opts.lp; g.connect(f); out = f; }
    o.connect(g);
    out.connect(bus || sfxBus);
    if (opts.wet) out.connect(delay);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function noise(dur, vol, type, f0, f1, bus, t = now(), opts = {}) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.Q.value = opts.q || 1;
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = ac.createGain();
    env(g, t, opts.a || 0.003, vol, dur);
    s.connect(f); f.connect(g); g.connect(bus || sfxBus);
    if (opts.wet) g.connect(delay);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  const ok = () => st.ready && META.settings.sound;
  let lastHit = 0;

  /* ---------- Effekte ---------- */
  const sfx = {
    hit(heavy) {
      if (!ok()) return;
      const t = now();
      if (t - lastHit < 0.03) return;
      lastHit = t;
      noise(heavy ? 0.22 : 0.12, heavy ? 0.7 : 0.45, 'lowpass', heavy ? 2400 : 3200, 300, null, t);
      osc('sine', heavy ? 140 : 180, 40, heavy ? 0.3 : 0.15, heavy ? 0.9 : 0.5, null, t);
      if (heavy) noise(0.5, 0.25, 'lowpass', 800, 100, null, t, { wet: true });
    },
    playerHit() { if (!ok()) return; const t = now(); noise(0.18, 0.5, 'lowpass', 1500, 200, null, t); osc('square', 220, 80, 0.15, 0.18, null, t, { lp: 900 }); },
    slash() { if (!ok()) return; noise(0.14, 0.32, 'bandpass', 5000, 900, null, now(), { q: 2 }); },
    shot(kind) {
      if (!ok()) return;
      const t = now();
      if (kind === 'arrow') { noise(0.18, 0.25, 'bandpass', 2500, 6000, null, t, { q: 3 }); osc('triangle', 900, 400, 0.08, 0.12, null, t); return; }
      if (kind === 'laser') { osc('sawtooth', 1800, 200, 0.18, 0.18, null, t, { lp: 4000 }); osc('square', 2400, 300, 0.12, 0.08, null, t); return; }
      if (kind === 'zap') { osc('square', 1200, 80, 0.12, 0.15, null, t, { lp: 3000 }); noise(0.08, 0.2, 'highpass', 4000, 0, null, t); return; }
      noise(0.16, 0.6, 'lowpass', 6000, 400, null, t); osc('sine', 160, 50, 0.12, 0.5, null, t); noise(0.4, 0.12, 'bandpass', 1200, 300, null, t + 0.02, { wet: true });
    },
    cast(col) {
      if (!ok()) return;
      const t = now();
      osc('sine', 400, 1400, 0.25, 0.22, null, t, { wet: true });
      osc('triangle', 600, 2000, 0.2, 0.12, null, t + 0.03);
      noise(0.25, 0.12, 'bandpass', 3000, 8000, null, t, { q: 4 });
    },
    whiz() { if (!ok()) return; noise(0.12, 0.08, 'bandpass', 3000, 1200, null, now(), { q: 3 }); },
    block() {
      if (!ok()) return;
      const t = now();
      osc('triangle', 620, 600, 0.35, 0.22, null, t, { wet: true });
      osc('triangle', 930, 920, 0.3, 0.14, null, t, { detune: 8 });
      noise(0.05, 0.3, 'highpass', 3000, 0, null, t);
    },
    card() { if (!ok()) return; noise(0.16, 0.18, 'bandpass', 1800, 4200, null, now(), { q: 1.5 }); },
    draw() { if (!ok()) return; osc('triangle', 1400, 1600, 0.04, 0.05, null, now()); },
    buff() {
      if (!ok()) return;
      const t = now();
      [523, 659, 784, 1046].forEach((f, i) => osc('triangle', f, f, 0.22, 0.12, null, t + i * 0.06, { wet: true }));
    },
    debuff() {
      if (!ok()) return;
      const t = now();
      osc('sawtooth', 500, 160, 0.4, 0.12, null, t, { lp: 1600 });
      osc('sawtooth', 520, 150, 0.4, 0.1, null, t, { lp: 1600, detune: 25 });
    },
    explosion(scale = 1) {
      if (!ok()) return;
      const t = now();
      noise(0.9 * scale, 0.8, 'lowpass', 1800, 60, null, t, { wet: true });
      osc('sine', 90, 30, 0.6, 0.9, null, t);
    },
    death(kind) {
      if (!ok()) return;
      const t = now();
      if (kind === 'mech') { noise(0.5, 0.5, 'lowpass', 3000, 200, null, t); osc('square', 300, 40, 0.5, 0.12, null, t, { lp: 1200 }); return; }
      if (kind === 'undead') { for (let i = 0; i < 5; i++) noise(0.05, 0.3, 'bandpass', 2500 + i * 300, 0, null, t + i * 0.05, { q: 6 }); return; }
      if (kind === 'xeno') { noise(0.4, 0.4, 'bandpass', 900, 300, null, t, { q: 3 }); osc('sawtooth', 300, 60, 0.4, 0.1, null, t, { lp: 900 }); return; }
      noise(0.5, 0.35, 'bandpass', 1200, 200, null, t, { q: 1.2, wet: true });
      osc('sine', 330, 110, 0.5, 0.15, null, t);
    },
    coin() { if (!ok()) return; const t = now(); osc('sine', 1568, 1568, 0.12, 0.15, null, t); osc('sine', 2093, 2093, 0.25, 0.15, null, t + 0.07, { wet: true }); },
    click() { if (!ok()) return; osc('triangle', 900, 700, 0.05, 0.08, null, now()); },
    turn() { if (!ok()) return; const t = now(); osc('sine', 784, 784, 0.4, 0.1, null, t, { wet: true }); osc('sine', 1175, 1175, 0.5, 0.07, null, t + 0.08, { wet: true }); },
    special() {
      if (!ok()) return;
      const t = now();
      noise(0.45, 0.3, 'bandpass', 400, 4000, null, t, { q: 2 });
      osc('sawtooth', 120, 600, 0.45, 0.12, null, t, { lp: 2000 });
    },
    riser(dur = 1.8) {
      if (!ok()) return;
      const t = now();
      noise(dur, 0.35, 'bandpass', 300, 6000, null, t, { q: 3, a: dur * 0.8 });
      osc('sawtooth', 80, 640, dur, 0.14, null, t, { lp: 2500, a: dur * 0.7 });
      osc('sine', 40, 80, dur, 0.4, null, t, { a: dur * 0.5 });
    },
    boom() {
      if (!ok()) return;
      const t = now();
      noise(1.6, 0.9, 'lowpass', 2500, 50, null, t, { wet: true });
      osc('sine', 70, 25, 1.2, 1, null, t);
      osc('square', 110, 40, 0.4, 0.2, null, t, { lp: 600 });
    },
    victory() { if (!ok()) return; const t = now(); [523, 659, 784, 1046, 1318].forEach((f, i) => osc('triangle', f, f, 0.5, 0.14, null, t + i * 0.09, { wet: true })); },
    defeat() { if (!ok()) return; const t = now(); [392, 349, 311, 262].forEach((f, i) => osc('triangle', f, f * 0.98, 0.7, 0.14, null, t + i * 0.22, { wet: true, lp: 1800 })); },
    rift() { if (!ok()) return; const t = now(); noise(2.5, 0.45, 'bandpass', 200, 8000, null, t, { q: 2, wet: true }); osc('sine', 55, 220, 2.5, 0.4, null, t); },
    shimmer() { if (!ok()) return; const t = now(); for (let i = 0; i < 10; i++) osc('sine', 1200 + i * 220, 1200 + i * 220, 0.3, 0.05, null, t + i * 0.05, { wet: true }); },
    summon() { if (!ok()) return; const t = now(); osc('sawtooth', 110, 330, 0.6, 0.12, null, t, { lp: 1200, wet: true }); noise(0.6, 0.2, 'lowpass', 600, 2000, null, t); },
    steal() { if (!ok()) return; const t = now(); osc('sine', 2093, 1046, 0.2, 0.12, null, t); osc('sine', 1568, 784, 0.25, 0.1, null, t + 0.08); },
    roar() { if (!ok()) return; const t = now(); noise(1.2, 0.6, 'bandpass', 300, 120, null, t, { q: 1.5, wet: true }); osc('sawtooth', 90, 55, 1.1, 0.25, null, t, { lp: 700 }); },
    upgrade() { if (!ok()) return; const t = now(); [784, 988, 1175, 1568].forEach((f, i) => osc('sine', f, f, 0.3, 0.1, null, t + i * 0.05, { wet: true })); },
  };

  /* ---------- Musik ---------- */
  const N = m => 440 * Math.pow(2, (m - 69) / 12);
  const SONGS = {
    title: { bpm: 64, chords: [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]], pad: 'sine', arp: null, bell: true, drums: {} },
    fantasy: { bpm: 84, chords: [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 60]], pad: 'triangle', arp: { wave: 'triangle', pat: [0, 2, 1, 3, 2, 1, 0, 2], oct: 12, vol: 0.07 }, drums: { tom: [0, 10], kick: [0] } },
    steampunk: { bpm: 100, beats: 3, chords: [[45, 52, 57, 60], [40, 47, 56, 62], [38, 45, 53, 57], [40, 47, 52, 56]], pad: 'square', padLp: 900, arp: { wave: 'square', pat: [0, 1, 2, 1, 2, 3], oct: 12, vol: 0.04, lp: 1600 }, drums: { kick: [0], clank: [4, 8] } },
    modern: { bpm: 112, chords: [[40, 47, 52, 55], [36, 43, 48, 52], [38, 45, 50, 54], [35, 42, 47, 51]], pad: 'sawtooth', padLp: 700, arp: { wave: 'sawtooth', pat: [0, 0, 1, 0, 0, 2, 0, 1], oct: 12, vol: 0.05, lp: 1200 }, drums: { kick: [0, 6, 10], snare: [4, 12], hat: [2, 6, 10, 14] } },
    cyberpunk: { bpm: 118, chords: [[41, 48, 53, 56], [37, 44, 49, 53], [44, 51, 56, 60], [39, 46, 51, 55]], pad: 'sawtooth', padLp: 1400, bass8: true, arp: { wave: 'square', pat: [0, 1, 2, 3, 2, 1, 2, 3], oct: 24, vol: 0.04, lp: 3000 }, drums: { kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] } },
    wasteland: { bpm: 76, chords: [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]], pad: 'triangle', padLp: 900, arp: { wave: 'triangle', pat: [0, 2, 1, 2, 3, 2], oct: 12, vol: 0.05, lp: 1400 }, drums: { kick: [0, 10], tom: [6], clank: [12] } },
    scifi: { bpm: 70, chords: [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]], pad: 'sawtooth', padLp: 600, bell: true, arp: null, drums: { pulse: [0, 8] } },
  };
  let cur = null, pendingSong = null, timer = null, nextBar = 0, barIdx = 0, boss = false;
  function playSong(name, isBoss = false) {
    if (!st.ready) { pendingSong = name; return; }
    if (cur === name && boss === isBoss) return;
    stopSong();
    cur = name; boss = isBoss;
    nextBar = now() + 0.1; barIdx = 0;
    timer = setInterval(schedule, 120);
    schedule();
  }
  function stopSong() { clearInterval(timer); timer = null; cur = null; }
  function schedule() {
    if (!cur || !META.settings.music) return;
    const S = SONGS[cur] || SONGS.title;
    const bpm = S.bpm * (boss ? 1.12 : 1);
    const beats = S.beats || 4;
    const barLen = 60 / bpm * beats;
    if (nextBar < now() - 0.05) nextBar = now() + 0.05;
    while (nextBar < now() + 0.6) {
      scheduleBar(S, nextBar, barLen, beats, barIdx);
      nextBar += barLen;
      barIdx++;
    }
  }
  function scheduleBar(S, t0, barLen, beats, bi) {
    const ch = S.chords[bi % S.chords.length];
    const step = barLen / (beats * 4);
    // Fläche
    ch.slice(1).forEach((m, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
      o.type = S.pad; o.frequency.value = N(m); o.detune.value = (i - 1) * 6;
      f.type = 'lowpass'; f.frequency.value = S.padLp || 1800;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.045, t0 + barLen * 0.3);
      g.gain.linearRampToValueAtTime(0.0001, t0 + barLen * 1.02);
      o.connect(f); f.connect(g); g.connect(musBus);
      o.start(t0); o.stop(t0 + barLen * 1.05);
    });
    // Bass
    if (S.bass8) for (let k = 0; k < beats * 2; k++) osc('sawtooth', N(ch[0] - 12), N(ch[0] - 12), step * 1.6, 0.09, musBus, t0 + k * step * 2, { lp: 500 });
    else osc(S.pad === 'square' ? 'triangle' : 'sine', N(ch[0] - 12), N(ch[0] - 12), barLen * 0.9, 0.14, musBus, t0, { a: 0.04 });
    // Arpeggio
    if (S.arp) {
      const A = S.arp;
      const n = beats * 2;
      for (let k = 0; k < n; k++) {
        const m = ch[A.pat[k % A.pat.length] % ch.length] + A.oct;
        osc(A.wave, N(m), N(m), step * 1.8, A.vol, musBus, t0 + k * step * 2, { lp: A.lp || 2600 });
      }
    }
    if (S.bell && bi % 2 === 0) osc('sine', N(ch[3] + 24), N(ch[3] + 24), barLen * 0.8, 0.05, musBus, t0 + step * 4, { wet: true });
    // Schlagwerk
    const D = S.drums || {};
    const hitAt = (arr, fn) => (arr || []).forEach(k => { if (k < beats * 4) fn(t0 + k * step); });
    hitAt(D.kick, t => osc('sine', 120, 40, 0.25, boss ? 0.5 : 0.38, musBus, t));
    hitAt(D.snare, t => noise(0.14, 0.18, 'bandpass', 1800, 900, musBus, t, { q: 0.8 }));
    hitAt(D.hat, t => noise(0.04, 0.06, 'highpass', 7000, 0, musBus, t));
    hitAt(D.tom, t => osc('sine', 160, 70, 0.35, 0.28, musBus, t));
    hitAt(D.clank, t => { osc('square', 900, 850, 0.06, 0.03, musBus, t, { lp: 3000 }); noise(0.05, 0.08, 'bandpass', 3500, 0, musBus, t, { q: 5 }); });
    hitAt(D.pulse, t => osc('sine', 55, 50, 0.6, 0.25, musBus, t, { a: 0.05 }));
    if (boss) hitAt([2, 6, 10, 14], t => osc('sine', 90, 45, 0.18, 0.25, musBus, t));
  }

  function setSound(on) { META.settings.sound = on; if (sfxBus) sfxBus.gain.value = on ? 0.8 : 0; saveMeta(); }
  function setMusic(on) {
    META.settings.music = on;
    if (musBus) musBus.gain.value = on ? 0.32 : 0;
    saveMeta();
  }
  return { init, sfx, playSong, stopSong, setSound, setMusic, get song() { return cur; } };
})();

/* ---------- Vibration ---------- */
function vibe(p) {
  if (!META.settings.vibe || !navigator.vibrate) return;
  try { navigator.vibrate(p); } catch (e) { /* egal */ }
}

/* ---------- Einklinken in Spiel und Kampf ---------- */
(() => {
  const S = SND.sfx;
  document.addEventListener('pointerdown', () => SND.init(), { passive: true });
  document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('.btn, .opt, .node, .mini-btn, .tb-deck, .tb-sound')) S.click(); }, true);

  const wrap = (name, before) => {
    const orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function (...args) { try { before.apply(this, args); } catch (e) { /* Klang darf nie stören */ } return orig.apply(this, args); };
  };
  // Funktionsdeklarationen sind globale Bindungen – neu zuweisen
  const _impact = impact;
  impact = function (t, dmg, res, opts = {}) {
    try {
      const heavy = opts.heavy || dmg >= 14;
      if (t.isPlayer) { if (res.hpLoss > 0) { S.playerHit(); vibe(heavy ? 45 : 22); } else if (res.blocked) S.block(); }
      else if (res.hpLoss > 0 || res.blocked) { S.hit(heavy); vibe(heavy ? 30 : 10); }
    } catch (e) { /* egal */ }
    return _impact(t, dmg, res, opts);
  };
  const _block = blockFx;
  blockFx = function (n, quiet) { try { S.block(); } catch (e) { /* egal */ } return _block(n, quiet); };
  const _kill = killEnemy;
  killEnemy = function (e) { try { if (!e.dead) { S.death(e.def.kind); META.kills++; saveMeta(); } } catch (x) { /* egal */ } return _kill(e); };
  const _expl = explosion;
  explosion = function (x, y, scale = 1) { try { S.explosion(scale); vibe(scale > 1 ? 60 : 30); } catch (e) { /* egal */ } return _expl(x, y, scale); };
  const _gun = gunShot;
  gunShot = function (t, opts, k, pellets) {
    try {
      const f = B && B.ep && B.ep.form;
      S.shot(f === 'Waldläufer' ? 'arrow' : f === 'Railgun-Schütze' ? 'laser' : f === 'Smartgun-Söldner' ? 'zap' : 'bang');
    } catch (e) { /* egal */ }
    return _gun(t, opts, k, pellets);
  };
  const _cast = castBolt;
  castBolt = function (t, opts, k) { try { S.cast(); } catch (e) { /* egal */ } return _cast(t, opts, k); };
  const _slash = FX.slash;
  FX.slash = function (...a) { try { S.slash(); } catch (e) { /* egal */ } return _slash(...a); };
  const _flash = FX.flash;
  FX.flash = function (a = 0.8, c) { try { if (a >= 0.75) { S.boom(); vibe([40, 30, 90]); } } catch (e) { /* egal */ } return _flash(a, c); };
  const _play = playCard;
  playCard = function (ci, target) { try { if (B && !B.busy && !CARDS[ci.id].unplayable && cardCost(ci) <= B.energy) S.card(); } catch (e) { /* egal */ } return _play(ci, target); };
  const _mk = makeHandCard;
  makeHandCard = function (ci) { try { S.draw(); } catch (e) { /* egal */ } return _mk(ci); };
  const _buff = api.buff;
  api.buff = function (k, n) { try { S.buff(); } catch (e) { /* egal */ } return _buff.call(api, k, n); };
  const _status = api.status;
  api.status = function (t, k, n) { try { S.debuff(); } catch (e) { /* egal */ } return _status.call(api, t, k, n); };
  const _spec = doSpecial;
  doSpecial = function (t) { try { if (B && !B.busy && B.special >= 100) { S.special(); vibe(25); } } catch (e) { /* egal */ } return _spec(t); };
  const _fin = doFinisher;
  doFinisher = function () { try { if (B && !B.busy && B.fin >= 100 && !B.finUsed) { S.riser(2.2); vibe(20); } } catch (e) { /* egal */ } return _fin(); };
  const _turn = bannerTurn;
  bannerTurn = function (t) { try { if (t === 'Dein Zug') S.turn(); } catch (e) { /* egal */ } return _turn(t); };
  const _spawn = spawnEnemy;
  spawnEnemy = function (id, f) { try { S.summon(); } catch (e) { /* egal */ } return _spawn(id, f); };
  const _proj = projectile;
  projectile = function (...a) { try { S.whiz(); } catch (e) { /* egal */ } return _proj(...a); };

  // Screens: Musik und Jingles
  const _reward = showReward;
  showReward = function (k) { try { S.victory(); } catch (e) { /* egal */ } return _reward(k); };
  const _defeatS = showDefeat;
  showDefeat = function (...a) { try { S.defeat(); SND.playSong('title'); } catch (e) { /* egal */ } return _defeatS(...a); };
  const _eb = showEpochenbruch;
  showEpochenbruch = function () { try { S.rift(); SND.playSong('title'); } catch (e) { /* egal */ } return _eb(); };
  const _title = showTitle;
  showTitle = function () { try { SND.playSong('title'); } catch (e) { /* egal */ } return _title(); };
  const _map = showMap;
  showMap = function (f) { try { if (G.run) SND.playSong(G.run.ep); } catch (e) { /* egal */ } return _map(f); };
  const _battle = startBattle;
  startBattle = function (kind) { try { if (G.run) SND.playSong(G.run.ep, kind === 'boss' || kind === 'mini'); } catch (e) { /* egal */ } return _battle(kind); };
})();

/* ---------- Start ---------- */
showTitle();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // Nach einem Update übernimmt der neue Service Worker – einmal neu laden, damit alle Dateien zusammenpassen
  const hadCtrl = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadCtrl || reloading) return;
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js').then(reg => reg.update()).catch(() => { /* egal */ });
}
