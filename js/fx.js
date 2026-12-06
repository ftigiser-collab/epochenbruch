'use strict';
/* =========================================================
   EPOCHENBRUCH – FX-Engine
   Canvas-Renderer: Hintergründe, Figuren, Partikel, Licht,
   Shake, Hitstop, Zeitlupe, Kinematik-Overlays, Tweens
   ========================================================= */
const FX = (() => {
  const cv = document.getElementById('stage');
  const ctx = cv.getContext('2d');

  const S = {
    W: 0, H: 0, DPR: 1, u: 1, groundY: 0,
    t: 0, timeScale: 1, tsTarget: 1,
    scene: 'title', dim: 0, dimTarget: 0, bars: 0, barsTarget: 0,
    freeze: 0, trauma: 0, flash: 0, flashColor: '255,255,255',
    tint: 0, tintColor: '255,200,120', glitch: 0,
    cam: { z: 1, x: 0, y: 0 },
    entities: [], ambient: true, sceneFade: 0,
  };

  const parts = [];
  const lights = [];
  const texts = [];
  const tweens = [];
  const beams = [];
  const MAX_PARTS = 900;

  /* ---------- Helfer ---------- */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = {
    lin: k => k,
    out: k => 1 - Math.pow(1 - k, 3),
    in: k => k * k * k,
    inOut: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    back: k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
    elastic: k => (k === 0 || k === 1) ? k : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
  };

  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* ---------- Glow-Sprites (vorgerendert) ---------- */
  const glowCache = {};
  function glow(color) {
    if (glowCache[color]) return glowCache[color];
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const [r, gg, b] = hexToRgb(color);
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.18, `rgba(${r},${gg},${b},0.95)`);
    gr.addColorStop(0.5, `rgba(${r},${gg},${b},0.35)`);
    gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return (glowCache[color] = c);
  }
  const softCache = {};
  function soft(color) {
    if (softCache[color]) return softCache[color];
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const [r, gg, b] = hexToRgb(color);
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${r},${gg},${b},0.9)`);
    gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return (softCache[color] = c);
  }

  /* ---------- Resize ---------- */
  let bgCanvas = null;
  function resize() {
    S.DPR = Math.min(2, window.devicePixelRatio || 1);
    S.W = window.innerWidth;
    S.H = window.innerHeight;
    cv.width = Math.round(S.W * S.DPR);
    cv.height = Math.round(S.H * S.DPR);
    cv.style.width = S.W + 'px';
    cv.style.height = S.H + 'px';
    S.u = Math.min(S.W / 300, S.H / 610);
    // Boden knapp über der Aktionsleiste (Kartenhöhe + Leiste + Platz für Lebensbalken)
    const cw = Math.min(112, S.W / 3.8), ch = cw * 1.4;
    S.groundY = Math.round(Math.max(S.H * 0.5, S.H - ch - 30 - 46 - 58 * S.u));
    buildBackground();
    if (hooks.resize) hooks.resize();
  }

  /* ---------- Hintergründe ---------- */
  const SCENES = {};
  const sceneState = { torches: [], seed: 1 };

  function seeded(seed) {
    let s = seed;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function buildBackground() {
    if (!S.W) return;
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = cv.width;
    bgCanvas.height = cv.height;
    const g = bgCanvas.getContext('2d');
    g.scale(S.DPR, S.DPR);
    sceneState.torches = [];
    sceneState.amb = null;
    sceneState.ember = null;
    const fn = SCENES[S.scene] || SCENES.fantasy;
    fn(g, S.W, S.H, S.groundY, S.u);
  }

  function drawStars(g, W, H, n, maxY, rand) {
    for (let i = 0; i < n; i++) {
      const x = rand() * W, y = rand() * maxY, r = rand() * 1.3 + 0.2;
      g.globalAlpha = rand() * 0.7 + 0.2;
      g.fillStyle = '#fff';
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  }

  function ridge(g, W, baseY, amp, step, color, rand, jag = 1) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, baseY + 400);
    let y = baseY;
    for (let x = 0; x <= W + step; x += step) {
      y = baseY - rand() * amp * jag;
      g.lineTo(x, y);
    }
    g.lineTo(W, baseY + 400);
    g.closePath();
    g.fill();
  }

  function floorPlane(g, W, H, gy, top, bottom, line) {
    const gr = g.createLinearGradient(0, gy - 30, 0, H);
    gr.addColorStop(0, top);
    gr.addColorStop(0.35, bottom);
    gr.addColorStop(1, '#030305');
    g.fillStyle = gr;
    g.fillRect(0, gy - 30, W, H - gy + 30);
    // Perspektiv-Fugen
    g.strokeStyle = line;
    g.lineWidth = 1;
    const vx = W / 2, vy = gy - 160;
    for (let i = -10; i <= 10; i++) {
      const x = W / 2 + i * W * 0.14;
      g.globalAlpha = 0.35;
      g.beginPath();
      const k = (gy - 30 - vy) / (H - vy);
      g.moveTo(lerp(vx, x, k), gy - 30);
      g.lineTo(x, H);
      g.stroke();
    }
    for (let j = 0; j < 7; j++) {
      const y = gy - 30 + Math.pow(j / 7, 1.8) * (H * 0.2);
      g.globalAlpha = 0.25;
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }
    g.globalAlpha = 1;
  }

  SCENES.fantasy = (g, W, H, gy, u) => {
    const rand = seeded(7);
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#070a1f');
    sky.addColorStop(0.55, '#1b1840');
    sky.addColorStop(1, '#4b2a45');
    g.fillStyle = sky; g.fillRect(0, 0, W, gy);
    drawStars(g, W, H, 140, gy * 0.7, rand);
    // Mond
    const mx = W * 0.8, my = gy * 0.22, mr = 26 * u;
    const mg = g.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 5);
    mg.addColorStop(0, 'rgba(255,240,210,0.35)');
    mg.addColorStop(1, 'rgba(255,240,210,0)');
    g.fillStyle = mg; g.fillRect(0, 0, W, gy);
    g.fillStyle = '#f6ecd2';
    g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(180,160,140,0.25)';
    g.beginPath(); g.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.25, 0, 7); g.fill();
    g.beginPath(); g.arc(mx + mr * 0.35, my + mr * 0.3, mr * 0.18, 0, 7); g.fill();
    // Ferne Berge
    ridge(g, W, gy * 0.72, gy * 0.18, 26, '#1a1838', rand);
    // Burg-Silhouette
    g.fillStyle = '#100f24';
    const cx = W * 0.3, cb = gy * 0.8;
    const towers = [[-70, 60, 14], [-40, 95, 18], [-5, 70, 26], [30, 120, 16], [60, 80, 20], [95, 55, 14]];
    g.fillRect(cx - 80 * u, cb - 45 * u, 190 * u, 60 * u);
    towers.forEach(([dx, h, w]) => {
      const x = cx + dx * u, top = cb - h * u;
      g.fillRect(x - w / 2 * u, top, w * u, h * u + 10);
      g.beginPath(); g.moveTo(x - w / 2 * u - 3, top); g.lineTo(x, top - w * 1.2 * u); g.lineTo(x + w / 2 * u + 3, top); g.fill();
    });
    // Fenster
    towers.forEach(([dx, h], i) => {
      if (i % 2) return;
      const x = cx + dx * u, y = cb - h * u * 0.6;
      g.fillStyle = 'rgba(255,190,90,0.9)';
      g.fillRect(x - 1.5 * u, y, 3 * u, 5 * u);
      const wg = g.createRadialGradient(x, y, 0, x, y, 14 * u);
      wg.addColorStop(0, 'rgba(255,170,70,0.35)'); wg.addColorStop(1, 'rgba(255,170,70,0)');
      g.fillStyle = wg; g.fillRect(x - 15 * u, y - 15 * u, 30 * u, 30 * u);
      g.fillStyle = '#100f24';
    });
    // Nahe Hügel / Bäume
    ridge(g, W, gy * 0.9, gy * 0.08, 14, '#0c0b1c', rand);
    for (let i = 0; i < 9; i++) {
      const x = rand() * W, h = (40 + rand() * 50) * u, y = gy - 22;
      g.fillStyle = '#08081a';
      g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - h * 0.28, y); g.lineTo(x + h * 0.28, y); g.fill();
    }
    floorPlane(g, W, H, gy, '#221a2c', '#0d0a14', 'rgba(150,120,170,0.25)');
    sceneState.torches = [
      { x: W * 0.06, y: gy - 40 * u, color: '#ff9a3c', r: 120 },
      { x: W * 0.94, y: gy - 40 * u, color: '#ff9a3c', r: 120 },
    ];
    sceneState.ember = '#ffb060';
    sceneState.fog = 'rgba(160,140,200,0.06)';
  };

  SCENES.crypt = (g, W, H, gy, u) => {
    const rand = seeded(11);
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#020806');
    sky.addColorStop(0.6, '#08201a');
    sky.addColorStop(1, '#0f3328');
    g.fillStyle = sky; g.fillRect(0, 0, W, gy);
    // Gewölbe-Bögen
    for (let i = 0; i < 4; i++) {
      const x = W * (i / 3), w = W * 0.36, top = gy * 0.15;
      g.strokeStyle = 'rgba(80,200,150,0.08)';
      g.lineWidth = 18 * u;
      g.beginPath(); g.arc(x, top + w * 0.6, w * 0.6, Math.PI, 0); g.stroke();
    }
    // Säulen
    const cols = [0.12, 0.38, 0.62, 0.88];
    cols.forEach(cx => {
      const x = W * cx, w = 30 * u;
      const pg = g.createLinearGradient(x - w, 0, x + w, 0);
      pg.addColorStop(0, '#05110d'); pg.addColorStop(0.5, '#123328'); pg.addColorStop(1, '#05110d');
      g.fillStyle = pg;
      g.fillRect(x - w / 2, gy * 0.05, w, gy);
      g.fillRect(x - w * 0.75, gy * 0.05, w * 1.5, 10 * u);
      g.fillRect(x - w * 0.75, gy - 40 * u, w * 1.5, 12 * u);
    });
    // Runen an der Wand
    g.fillStyle = 'rgba(90,255,180,0.18)';
    for (let i = 0; i < 26; i++) {
      const x = rand() * W, y = gy * (0.2 + rand() * 0.5);
      g.fillRect(x, y, 2 * u, (4 + rand() * 6) * u);
    }
    floorPlane(g, W, H, gy, '#10241e', '#06100c', 'rgba(90,220,170,0.2)');
    sceneState.torches = [
      { x: W * 0.25, y: gy - 50 * u, color: '#46ff9e', r: 130 },
      { x: W * 0.75, y: gy - 50 * u, color: '#46ff9e', r: 130 },
    ];
    sceneState.ember = '#5dffb0';
    sceneState.fog = 'rgba(80,220,160,0.07)';
  };

  SCENES.title = (g, W, H, gy, u) => {
    const rand = seeded(3);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#04040c');
    bg.addColorStop(0.5, '#0c0a1c');
    bg.addColorStop(1, '#020205');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    drawStars(g, W, H, 200, H, rand);
    // Fünf Epochen-Schichten als Bänder
    const cols = ['#d9a441', '#b86b2d', '#7c8a4a', '#ff3fb4', '#46b8ff'];
    cols.forEach((c, i) => {
      const y = H * (0.18 + i * 0.15);
      const gr = g.createLinearGradient(0, y - 40, 0, y + 40);
      const [r, gg, b] = hexToRgb(c);
      gr.addColorStop(0, `rgba(${r},${gg},${b},0)`);
      gr.addColorStop(0.5, `rgba(${r},${gg},${b},0.08)`);
      gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
      g.fillStyle = gr; g.fillRect(0, y - 40, W, 80);
    });
    sceneState.torches = [];
    sceneState.ember = '#ffffff';
    sceneState.fog = null;
  };


  SCENES.steampunk = (g, W, H, gy, u) => {
    const rand = seeded(21);
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#02121a'); sky.addColorStop(0.5, '#06303a'); sky.addColorStop(1, '#0c4a50');
    g.fillStyle = sky; g.fillRect(0, 0, W, gy);
    // Lichtschächte von oben
    for (let i = 0; i < 5; i++) {
      const x = rand() * W, w = (30 + rand() * 50) * u;
      const gr = g.createLinearGradient(0, 0, 0, gy);
      gr.addColorStop(0, 'rgba(160,255,240,0.13)'); gr.addColorStop(1, 'rgba(160,255,240,0)');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(x - w * 0.3, 0); g.lineTo(x + w * 0.3, 0); g.lineTo(x + w + 40 * u, gy); g.lineTo(x - w + 40 * u, gy); g.fill();
    }
    // Art-déco-Türme hinter Glas
    for (let layer = 0; layer < 2; layer++) {
      const col = layer ? '#05222a' : '#0a3640';
      for (let i = 0; i < 9; i++) {
        const x = (i / 8) * W + (rand() - 0.5) * 40, w = (24 + rand() * 30) * u, h = gy * (0.35 + rand() * 0.45) * (layer ? 0.8 : 1);
        g.fillStyle = col;
        g.fillRect(x - w / 2, gy - h, w, h);
        g.beginPath(); g.moveTo(x - w / 2, gy - h); g.lineTo(x, gy - h - w * 0.8); g.lineTo(x + w / 2, gy - h); g.fill();
        for (let k = 0; k < 8; k++) {
          if (rand() < 0.45) {
            g.fillStyle = `rgba(255,${190 + rand() * 50 | 0},110,${layer ? 0.5 : 0.8})`;
            g.fillRect(x - w / 2 + 3 + rand() * (w - 8), gy - h + 6 + rand() * (h - 12), 2.5 * u, 3.5 * u);
          }
        }
      }
    }
    // Glasbogen und Messingrahmen
    g.strokeStyle = 'rgba(208,160,90,0.55)'; g.lineWidth = 6 * u;
    g.beginPath(); g.arc(W / 2, gy + W * 0.1, W * 0.75, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.08 + i * 0.14);
      g.lineWidth = 3 * u;
      g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * W * 0.75, gy + W * 0.1 + Math.sin(a) * W * 0.75); g.lineTo(W / 2 + Math.cos(a) * W * 0.3, gy); g.stroke();
    }
    floorPlane(g, W, H, gy, '#2a2216', '#0e0a06', 'rgba(220,170,100,0.25)');
    sceneState.torches = [
      { x: W * 0.06, y: gy - 50 * u, color: '#ffcf6a', r: 120 },
      { x: W * 0.94, y: gy - 50 * u, color: '#ffcf6a', r: 120 },
    ];
    sceneState.ember = null; sceneState.amb = 'bubbles';
    sceneState.fog = 'rgba(120,220,220,0.05)';
  };

  SCENES.modern = (g, W, H, gy, u) => {
    const rand = seeded(31);
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#1a0e12'); sky.addColorStop(0.5, '#5a2418'); sky.addColorStop(1, '#c0602a');
    g.fillStyle = sky; g.fillRect(0, 0, W, gy);
    const sun = g.createRadialGradient(W * 0.3, gy * 0.75, 0, W * 0.3, gy * 0.75, W * 0.5);
    sun.addColorStop(0, 'rgba(255,170,80,0.5)'); sun.addColorStop(1, 'rgba(255,170,80,0)');
    g.fillStyle = sun; g.fillRect(0, 0, W, gy);
    // Rauchsäulen
    for (let i = 0; i < 3; i++) {
      const x = W * (0.15 + i * 0.35 + rand() * 0.1);
      for (let k = 0; k < 14; k++) {
        g.fillStyle = `rgba(30,24,26,${0.18 + rand() * 0.12})`;
        g.beginPath(); g.arc(x + k * 6 * u + rand() * 10, gy * 0.85 - k * gy * 0.06, (12 + k * 4) * u, 0, 7); g.fill();
      }
    }
    // Ruinen
    for (let layer = 0; layer < 2; layer++) {
      g.fillStyle = layer ? '#120c0c' : '#241818';
      for (let i = 0; i < 8; i++) {
        const x = (i / 7) * W + (rand() - 0.5) * 30, w = (30 + rand() * 40) * u, h = gy * (0.25 + rand() * 0.4) * (layer ? 0.75 : 1);
        g.beginPath();
        g.moveTo(x - w / 2, gy);
        g.lineTo(x - w / 2, gy - h);
        g.lineTo(x - w / 6, gy - h - rand() * 20 * u);
        g.lineTo(x + w / 8, gy - h + rand() * 30 * u);
        g.lineTo(x + w / 2, gy - h * (0.6 + rand() * 0.3));
        g.lineTo(x + w / 2, gy); g.fill();
        if (!layer) for (let k = 0; k < 5; k++) {
          g.fillStyle = rand() < 0.2 ? 'rgba(255,140,60,0.7)' : 'rgba(0,0,0,0.6)';
          g.fillRect(x - w / 2 + 4 + rand() * (w - 10), gy - h * 0.8 + rand() * h * 0.6, 4 * u, 5 * u);
          g.fillStyle = '#241818';
        }
      }
    }
    floorPlane(g, W, H, gy, '#2a2420', '#0c0a08', 'rgba(200,170,140,0.18)');
    sceneState.torches = [
      { x: W * 0.06, y: gy - 30 * u, color: '#ff7a2a', r: 140 },
      { x: W * 0.94, y: gy - 30 * u, color: '#ff7a2a', r: 140 },
    ];
    sceneState.ember = '#ff9a4a'; sceneState.amb = 'ash';
    sceneState.fog = 'rgba(80,60,60,0.08)';
  };

  SCENES.cyberpunk = (g, W, H, gy, u) => {
    const rand = seeded(41);
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#05030e'); sky.addColorStop(0.6, '#1a0a2e'); sky.addColorStop(1, '#3a1048');
    g.fillStyle = sky; g.fillRect(0, 0, W, gy);
    const neon = ['#ff3fb4', '#4ff0ff', '#ffcf4a', '#a06aff'];
    for (let layer = 0; layer < 3; layer++) {
      const col = ['#160c26', '#0e0818', '#08040e'][layer];
      for (let i = 0; i < 10; i++) {
        const x = (i / 9) * W + (rand() - 0.5) * 30, w = (22 + rand() * 34) * u * (1 - layer * 0.15);
        const h = gy * (0.4 + rand() * 0.55) * (1 - layer * 0.18);
        g.fillStyle = col;
        g.fillRect(x - w / 2, gy - h, w, h);
        for (let k = 0; k < 14; k++) {
          if (rand() < 0.4) {
            g.fillStyle = rand() < 0.7 ? `rgba(120,200,255,${0.25 + layer * 0.1})` : `rgba(255,80,200,${0.3 + layer * 0.1})`;
            g.fillRect(x - w / 2 + 2 + rand() * (w - 5), gy - h + 4 + rand() * (h - 8), 2 * u, 2 * u);
          }
        }
        if (layer === 2 && rand() < 0.6) {
          const c = neon[(rand() * 4) | 0], sw = w * 0.7, sh = 10 * u, sy = gy - h * (0.3 + rand() * 0.5);
          const ng = g.createRadialGradient(x, sy, 0, x, sy, sw);
          const [r, gg, b] = hexToRgb(c);
          ng.addColorStop(0, `rgba(${r},${gg},${b},0.45)`); ng.addColorStop(1, `rgba(${r},${gg},${b},0)`);
          g.fillStyle = ng; g.fillRect(x - sw, sy - sw, sw * 2, sw * 2);
          g.fillStyle = c; g.fillRect(x - sw / 2, sy - sh / 2, sw, sh);
          g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x - sw / 2 + 2, sy - 1, sw - 4, 2);
        }
      }
    }
    const fl = g.createLinearGradient(0, gy - 30, 0, H);
    fl.addColorStop(0, '#1a0e24'); fl.addColorStop(0.4, '#08050e'); fl.addColorStop(1, '#020104');
    g.fillStyle = fl; g.fillRect(0, gy - 30, W, H - gy + 30);
    for (let i = 0; i < 18; i++) {
      const x = rand() * W, c = neon[(rand() * 4) | 0];
      const [r, gg, b] = hexToRgb(c);
      const rg = g.createLinearGradient(0, gy - 30, 0, gy + 90 * u);
      rg.addColorStop(0, `rgba(${r},${gg},${b},0.35)`); rg.addColorStop(1, `rgba(${r},${gg},${b},0)`);
      g.fillStyle = rg; g.fillRect(x, gy - 30, (2 + rand() * 5) * u, 120 * u);
    }
    sceneState.torches = [
      { x: W * 0.05, y: gy - 70 * u, color: '#ff3fb4', r: 130 },
      { x: W * 0.95, y: gy - 70 * u, color: '#4ff0ff', r: 130 },
    ];
    sceneState.ember = null; sceneState.amb = 'rain';
    sceneState.fog = 'rgba(160,80,220,0.06)';
  };

  SCENES.scifi = (g, W, H, gy, u) => {
    const rand = seeded(51);
    g.fillStyle = '#02040a'; g.fillRect(0, 0, W, gy);
    drawStars(g, W, H, 180, gy, rand);
    // Planet mit Ring
    const px = W * 0.72, py = gy * 0.42, pr = 70 * u;
    const pg = g.createRadialGradient(px - pr * 0.4, py - pr * 0.4, pr * 0.1, px, py, pr);
    pg.addColorStop(0, '#9ad8ff'); pg.addColorStop(0.5, '#2a6ab0'); pg.addColorStop(1, '#06142a');
    g.fillStyle = pg; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
    g.strokeStyle = 'rgba(180,220,255,0.5)'; g.lineWidth = 3 * u;
    g.beginPath(); g.ellipse(px, py, pr * 1.7, pr * 0.32, -0.25, 0, Math.PI * 2); g.stroke();
    const at = g.createRadialGradient(px, py, pr, px, py, pr * 1.4);
    at.addColorStop(0, 'rgba(100,180,255,0.3)'); at.addColorStop(1, 'rgba(100,180,255,0)');
    g.fillStyle = at; g.fillRect(px - pr * 2, py - pr * 2, pr * 4, pr * 4);
    // Stationsfenster-Rahmen
    g.fillStyle = '#0c1220';
    g.fillRect(0, 0, W, gy * 0.08);
    g.fillRect(0, gy * 0.82, W, gy * 0.2);
    for (let i = 0; i <= 4; i++) {
      const x = W * i / 4;
      g.fillRect(x - 7 * u, 0, 14 * u, gy);
      g.fillStyle = 'rgba(70,184,255,0.5)'; g.fillRect(x - 1 * u, gy * 0.1, 2 * u, gy * 0.7); g.fillStyle = '#0c1220';
    }
    // Boden: leuchtendes Raster
    const fl = g.createLinearGradient(0, gy - 30, 0, H);
    fl.addColorStop(0, '#101a2c'); fl.addColorStop(0.4, '#060a14'); fl.addColorStop(1, '#020306');
    g.fillStyle = fl; g.fillRect(0, gy - 30, W, H - gy + 30);
    g.strokeStyle = 'rgba(70,184,255,0.35)'; g.lineWidth = 1;
    const vx = W / 2, vy = gy - 160;
    for (let i = -10; i <= 10; i++) {
      const x = W / 2 + i * W * 0.14, k = (gy - 30 - vy) / (H - vy);
      g.beginPath(); g.moveTo(lerp(vx, x, k), gy - 30); g.lineTo(x, H); g.stroke();
    }
    for (let j = 0; j < 8; j++) { const y = gy - 30 + Math.pow(j / 8, 1.8) * H * 0.25; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    sceneState.torches = [
      { x: W * 0.06, y: gy - 60 * u, color: '#46b8ff', r: 120 },
      { x: W * 0.94, y: gy - 60 * u, color: '#46b8ff', r: 120 },
    ];
    sceneState.ember = null; sceneState.amb = 'motes';
    sceneState.fog = 'rgba(70,140,255,0.05)';
  };

  SCENES.map = (g, W, H, gy, u) => {
    (SCENES[sceneState.mapBase] || SCENES.fantasy)(g, W, H, gy, u);
    g.fillStyle = 'rgba(4,4,12,0.62)';
    g.fillRect(0, 0, W, H);
    sceneState.torches = [];
    sceneState.fog = null;
  };

  SCENES.rift = (g, W, H, gy, u) => {
    SCENES.title(g, W, H, gy, u);
  };

  function setScene(name, mapBase) {
    if (mapBase) sceneState.mapBase = mapBase;
    S.scene = name;
    buildBackground();
  }

  /* ---------- Partikel ---------- */
  function spawn(o) {
    if (parts.length >= MAX_PARTS) parts.shift();
    const p = {
      x: 0, y: 0, vx: 0, vy: 0, life: 1, size: 4, color: '#ffffff', type: 'glow',
      grav: 0, drag: 0, grow: 0, rot: 0, vr: 0, alpha: 1, tx: null, ty: null, home: 0, onArrive: null, delay: 0,
    };
    Object.assign(p, o);
    if (!p.color) p.color = '#ffffff';
    p.max = p.life;
    parts.push(p);
    return p;
  }

  function burst(x, y, o = {}) {
    const n = o.n || 20, sp = o.speed || 220, color = o.color || '#ffd27a';
    for (let i = 0; i < n; i++) {
      const a = (o.angle !== undefined ? o.angle + rnd(-1, 1) * (o.spread || Math.PI) : rnd(0, Math.PI * 2));
      const v = rnd(0.25, 1) * sp * S.u;
      spawn({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        life: rnd(0.35, 0.8) * (o.life || 1), size: rnd(2, 5) * (o.size || 1) * S.u,
        color, type: o.type || 'spark', grav: o.grav !== undefined ? o.grav : 400 * S.u, drag: o.drag || 2,
      });
    }
  }

  function ring(x, y, o = {}) {
    spawn({ x, y, type: 'ring', size: (o.r0 || 6) * S.u, grow: (o.grow || 600) * S.u, life: o.life || 0.5, color: o.color || '#ffffff', lw: (o.lw || 6) * S.u });
  }

  function shards(x, y, o = {}) {
    const n = o.n || 10;
    for (let i = 0; i < n; i++) {
      const a = rnd(-Math.PI, 0) + rnd(-0.3, 0.3);
      const v = rnd(150, 420) * S.u;
      spawn({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.6, 1.2), size: rnd(3, 8) * S.u, color: o.color || '#8a7a6a', type: 'shard', grav: 900 * S.u, rot: rnd(0, 6), vr: rnd(-12, 12), drag: 0.5 });
    }
  }

  function smoke(x, y, o = {}) {
    const n = o.n || 8;
    for (let i = 0; i < n; i++) {
      spawn({ x: x + rnd(-20, 20) * S.u, y: y + rnd(-10, 10) * S.u, vx: rnd(-40, 40) * S.u, vy: rnd(-60, -10) * S.u, life: rnd(0.8, 1.6), size: rnd(14, 30) * S.u, grow: 30 * S.u, color: o.color || '#3a3040', type: 'smoke', drag: 1.5, alpha: o.alpha || 0.5 });
    }
  }

  function converge(x, y, o = {}) {
    const n = o.n || 30;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(60, 160) * S.u * (o.radius || 1);
      spawn({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, tx: x, ty: y, home: o.home || 5, life: o.life || 0.9, size: rnd(2, 4.5) * S.u, color: o.color || '#ffe7a0', type: 'glow', delay: rnd(0, o.stagger || 0.4) });
    }
  }

  function updateParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.life -= dt;
      if (p.life <= 0) {
        if (p.onArrive) p.onArrive(p);
        parts.splice(i, 1);
        continue;
      }
      if (p.tx !== null) {
        const k = 1 - Math.exp(-p.home * dt);
        p.x = lerp(p.x, p.tx, k);
        p.y = lerp(p.y, p.ty, k);
        if (Math.abs(p.x - p.tx) < 3 && Math.abs(p.y - p.ty) < 3 && p.onArrive) { p.onArrive(p); p.onArrive = null; p.life = Math.min(p.life, 0.05); }
      } else {
        p.vy += p.grav * dt;
        const d = Math.exp(-p.drag * dt);
        p.vx *= d; p.vy *= d;
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
      p.size += p.grow * dt;
      p.rot += p.vr * dt;
    }
  }

  function drawParts(c) {
    for (const p of parts) {
      if (p.delay > 0) continue;
      const k = clamp(p.life / p.max, 0, 1);
      if (p.type === 'smoke') {
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = k * p.alpha;
        const s = p.size * 2;
        c.drawImage(soft(p.color), p.x - s / 2, p.y - s / 2, s, s);
        continue;
      }
      c.globalCompositeOperation = 'lighter';
      if (p.type === 'glow') {
        c.globalAlpha = Math.min(1, k * 1.5) * p.alpha;
        const s = Math.max(0, p.size * 4);
        c.drawImage(glow(p.color), p.x - s / 2, p.y - s / 2, s, s);
      } else if (p.type === 'spark') {
        c.globalAlpha = k * p.alpha;
        c.strokeStyle = p.color;
        c.lineWidth = Math.max(1, p.size * 0.55 * k);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
        c.stroke();
        const s = p.size * 3;
        c.globalAlpha = k * 0.6;
        c.drawImage(glow(p.color), p.x - s / 2, p.y - s / 2, s, s);
      } else if (p.type === 'ring') {
        c.globalAlpha = k * k;
        c.strokeStyle = p.color;
        c.lineWidth = p.lw * k + 1;
        if (p.size > 0) { c.beginPath(); c.ellipse(p.x, p.y, p.size, p.size * (p.flat || 1), 0, 0, Math.PI * 2); c.stroke(); }
      } else if (p.type === 'bubble') {
        c.globalAlpha = Math.min(1, k * 2) * p.alpha;
        c.strokeStyle = p.color; c.lineWidth = 1;
        const bx = p.x + Math.sin(S.t * 3 + (p.wob || 0)) * 3 * S.u;
        c.beginPath(); c.arc(bx, p.y, p.size, 0, Math.PI * 2); c.stroke();
        c.fillStyle = p.color; c.globalAlpha *= 0.6;
        c.beginPath(); c.arc(bx - p.size * 0.35, p.y - p.size * 0.35, p.size * 0.25, 0, Math.PI * 2); c.fill();
      } else if (p.type === 'square') {
        c.globalAlpha = Math.min(1, k * 1.5) * p.alpha;
        c.fillStyle = p.color;
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
        c.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        c.restore();
      } else if (p.type === 'hex' || p.type === 'gear') {
        c.globalAlpha = Math.min(1, k * 1.8) * p.alpha;
        c.strokeStyle = p.color; c.lineWidth = Math.max(1, p.size * 0.22);
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
        c.beginPath();
        if (p.type === 'hex') {
          for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * 1.0472) * p.size, Math.sin(i * 1.0472) * p.size);
          c.closePath();
        } else {
          const n = 8;
          for (let i = 0; i < n * 2; i++) { const r = i % 2 ? p.size : p.size * 0.72; const a = i / (n * 2) * Math.PI * 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          c.closePath();
          c.moveTo(p.size * 0.3, 0); c.arc(0, 0, p.size * 0.3, 0, Math.PI * 2);
        }
        c.stroke();
        c.restore();
      } else if (p.type === 'rain') {
        c.globalAlpha = p.alpha;
        c.strokeStyle = p.color; c.lineWidth = 1;
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.02, p.y - p.vy * 0.02); c.stroke();
        if (p.y > S.groundY + 20 * S.u) { p.life = 0; if (Math.random() < 0.3) spawn({ x: p.x, y: p.y, type: 'ring', size: 1, grow: 30 * S.u, life: 0.25, color: '#a0b8ff', lw: 1 }); }
      } else if (p.type === 'shard') {
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = Math.min(1, k * 2);
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
        c.fillStyle = p.color;
        c.beginPath(); c.moveTo(-p.size, -p.size * 0.6); c.lineTo(p.size, 0); c.lineTo(-p.size * 0.4, p.size * 0.7); c.fill();
        c.restore();
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  /* ---------- Lichter ---------- */
  function light(x, y, o = {}) {
    lights.push({ x, y, r: (o.r || 120) * S.u, color: o.color || '#ffd27a', life: o.life || 0.4, max: o.life || 0.4, i: o.i || 1, follow: o.follow || null });
  }
  function drawLights(c, dt) {
    c.globalCompositeOperation = 'lighter';
    // Fackeln (dauerhaft, flackernd)
    for (const t of sceneState.torches) {
      const f = 0.75 + Math.sin(S.t * 9 + t.x) * 0.08 + Math.sin(S.t * 23 + t.y) * 0.06 + rnd(-0.04, 0.04);
      const r = t.r * S.u * f;
      c.globalAlpha = 0.33;
      c.drawImage(glow(t.color), t.x - r, t.y - r, r * 2, r * 2);
    }
    for (let i = lights.length - 1; i >= 0; i--) {
      const L = lights[i];
      L.life -= dt;
      if (L.life <= 0) { lights.splice(i, 1); continue; }
      if (L.follow) { L.x = L.follow.x + (L.follow.ox || 0); L.y = L.follow.y + (L.follow.oy || 0) - 40 * S.u; }
      const k = L.life / L.max;
      c.globalAlpha = clamp(k * L.i, 0, 1);
      const r = L.r * (0.8 + 0.2 * k);
      c.drawImage(glow(L.color), L.x - r, L.y - r, r * 2, r * 2);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  /* ---------- Lichtsäulen / Strahlen ---------- */
  function beam(x, o = {}) {
    beams.push({ x, y0: o.y0 !== undefined ? o.y0 : -20, y1: o.y1 !== undefined ? o.y1 : S.groundY, w: (o.w || 40) * S.u, color: o.color || '#fff2c0', life: o.life || 0.6, max: o.life || 0.6, grow: o.grow || 0 });
  }
  function drawBeams(c, dt) {
    c.globalCompositeOperation = 'lighter';
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      b.life -= dt;
      if (b.life <= 0) { beams.splice(i, 1); continue; }
      const k = b.life / b.max;
      const w = b.w * (b.grow ? (1 + (1 - k) * b.grow) : (0.4 + 0.6 * Math.sin(k * Math.PI)));
      const [r, g, bb] = hexToRgb(b.color);
      const gr = c.createLinearGradient(b.x - w, 0, b.x + w, 0);
      gr.addColorStop(0, `rgba(${r},${g},${bb},0)`);
      gr.addColorStop(0.35, `rgba(${r},${g},${bb},${0.35 * k})`);
      gr.addColorStop(0.5, `rgba(255,255,255,${0.95 * k})`);
      gr.addColorStop(0.65, `rgba(${r},${g},${bb},${0.35 * k})`);
      gr.addColorStop(1, `rgba(${r},${g},${bb},0)`);
      c.fillStyle = gr;
      c.fillRect(b.x - w, b.y0, w * 2, b.y1 - b.y0);
      // Fußpunkt-Glühen
      const s = w * 3;
      c.globalAlpha = k;
      c.drawImage(glow(b.color), b.x - s, b.y1 - s * 0.5, s * 2, s);
      c.globalAlpha = 1;
    }
    c.globalCompositeOperation = 'source-over';
  }

  /* ---------- Strahlenkranz ---------- */
  const halos = [];
  function halo(o) { if (!o.color) delete o.color; halos.push(Object.assign({ x: 0, y: 0, r: 160, n: 14, color: '#ffe9a8', life: 1, max: o.life || 1, spin: 0.6, follow: null }, o)); halos[halos.length - 1].max = halos[halos.length - 1].life; }
  function drawHalos(c, dt) {
    c.globalCompositeOperation = 'lighter';
    for (let i = halos.length - 1; i >= 0; i--) {
      const h = halos[i];
      h.life -= dt;
      if (h.life <= 0) { halos.splice(i, 1); continue; }
      const k = h.life / h.max;
      const fade = Math.min(1, (1 - k) * 4) * Math.min(1, k * 3);
      const x = h.follow ? h.follow.x + (h.follow.ox || 0) : h.x;
      const y = h.follow ? h.follow.y + (h.follow.oy || 0) + (h.dy || 0) : h.y;
      const R = h.r * S.u;
      const [r, g, b] = hexToRgb(h.color);
      for (let j = 0; j < h.n; j++) {
        const a = j / h.n * Math.PI * 2 + S.t * h.spin;
        const gr = c.createLinearGradient(x, y, x + Math.cos(a) * R, y + Math.sin(a) * R);
        gr.addColorStop(0, `rgba(${r},${g},${b},${0.5 * fade})`);
        gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
        c.fillStyle = gr;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(a - 0.07) * R, y + Math.sin(a - 0.07) * R);
        c.lineTo(x + Math.cos(a + 0.07) * R, y + Math.sin(a + 0.07) * R);
        c.closePath();
        c.fill();
      }
    }
    c.globalCompositeOperation = 'source-over';
  }

  /* ---------- Schwerthieb-Bögen ---------- */
  const slashes = [];
  function slash(x, y, o = {}) {
    slashes.push({ x, y, r: (o.r || 60) * S.u, a0: o.a0 !== undefined ? o.a0 : -2.2, a1: o.a1 !== undefined ? o.a1 : 0.9, color: o.color || '#ffffff', life: o.life || 0.28, max: o.life || 0.28, w: (o.w || 12) * S.u, flip: o.flip || 1 });
  }
  function drawSlashes(c, dt) {
    c.globalCompositeOperation = 'lighter';
    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i];
      s.life -= dt;
      if (s.life <= 0) { slashes.splice(i, 1); continue; }
      const k = 1 - s.life / s.max;
      const head = lerp(s.a0, s.a1, ease.out(Math.min(1, k * 1.6)));
      const tail = lerp(s.a0, s.a1, ease.in(k));
      const steps = 16;
      for (let j = 0; j < steps; j++) {
        const a = lerp(tail, head, j / steps);
        const a2 = lerp(tail, head, (j + 1) / steps);
        c.strokeStyle = s.color;
        c.globalAlpha = (j / steps) * (1 - k * 0.7);
        c.lineWidth = s.w * (j / steps) + 1;
        c.beginPath();
        c.arc(s.x, s.y, s.r, s.flip > 0 ? a : Math.PI - a, s.flip > 0 ? a2 : Math.PI - a2, s.flip < 0);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    c.globalCompositeOperation = 'source-over';
  }

  /* ---------- Schadenszahlen / Texte ---------- */
  function text(x, y, str, o = {}) {
    texts.push({ x, y, str, color: o.color || '#ffffff', size: (o.size || 26) * S.u, life: o.life || 1.1, max: o.life || 1.1, vy: (o.vy || -70) * S.u, vx: rnd(-25, 25) * S.u, big: o.big || false });
  }
  function drawTexts(c, dt) {
    for (let i = texts.length - 1; i >= 0; i--) {
      const t = texts[i];
      t.life -= dt;
      if (t.life <= 0) { texts.splice(i, 1); continue; }
      const age = t.max - t.life;
      t.y += t.vy * dt; t.x += t.vx * dt;
      t.vy *= Math.exp(-2.5 * dt);
      const pop = age < 0.12 ? ease.back(age / 0.12) : 1;
      const k = clamp(t.life / 0.35, 0, 1);
      c.save();
      c.translate(t.x, t.y);
      c.scale(pop, pop);
      c.globalAlpha = k;
      c.font = `900 ${t.size}px "Trebuchet MS", system-ui, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = Math.max(3, t.size * 0.16);
      c.strokeStyle = 'rgba(0,0,0,0.85)';
      c.strokeText(t.str, 0, 0);
      if (t.big) { c.shadowColor = t.color; c.shadowBlur = 18; }
      c.fillStyle = t.color;
      c.fillText(t.str, 0, 0);
      c.restore();
    }
  }

  /* ---------- Tweens ---------- */
  function tween(obj, to, ms, e = 'out') {
    return new Promise(res => {
      const from = {};
      for (const k in to) from[k] = obj[k] || 0;
      tweens.push({ obj, from, to, dur: ms / 1000, t: 0, e: ease[e] || ease.out, res });
    });
  }
  function updateTweens(dt) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i];
      tw.t += dt;
      const k = clamp(tw.t / tw.dur, 0, 1);
      const v = tw.e(k);
      for (const key in tw.to) tw.obj[key] = lerp(tw.from[key], tw.to[key], v);
      if (k >= 1) { tweens.splice(i, 1); tw.res(); }
    }
  }

  /* ---------- Kamera-Effekte ---------- */
  function shake(a) { S.trauma = Math.min(1.2, S.trauma + a); }
  function flash(a = 0.8, color = '255,255,255') { S.flash = Math.max(S.flash, a); S.flashColor = color; }
  function hitstop(ms) { S.freeze = Math.max(S.freeze, ms / 1000); }
  function slowmo(ts) { S.tsTarget = ts; }

  /* ---------- Ambient ---------- */
  let emberAcc = 0;
  function ambient(dt) {
    if (!S.ambient) return;
    emberAcc += dt;
    const rate = S.scene === 'title' ? 0.03 : 0.07;
    while (emberAcc > rate) {
      emberAcc -= rate;
      if (S.scene === 'title') {
        const cols = ['#d9a441', '#ff7a3c', '#a6c46a', '#ff3fb4', '#46b8ff'];
        const x = S.W / 2 + rnd(-12, 12) * S.u;
        spawn({ x, y: rnd(S.H * 0.1, S.H * 0.95), vx: rnd(-80, 80) * S.u, vy: rnd(-30, 30) * S.u, life: rnd(1.5, 3.5), size: rnd(1.5, 3.5) * S.u, color: cols[(Math.random() * 5) | 0], type: 'glow', drag: 0.4, alpha: 0.9 });
      } else if (sceneState.amb === 'bubbles') {
        spawn({ x: rnd(0, S.W), y: S.groundY + rnd(0, 60) * S.u, vx: 0, vy: rnd(-60, -25) * S.u, life: rnd(3, 6), size: rnd(1.5, 4) * S.u, color: '#bff0ff', type: 'bubble', alpha: 0.7, wob: rnd(0, 6) });
      } else if (sceneState.amb === 'motes') {
        spawn({ x: rnd(0, S.W), y: rnd(S.H * 0.1, S.groundY + 30 * S.u), vx: rnd(-8, 8) * S.u, vy: rnd(-12, 4) * S.u, life: rnd(2, 4), size: rnd(1, 2.2) * S.u, color: '#8fd8ff', type: 'glow', alpha: 0.6 });
      } else if (sceneState.amb === 'ash') {
        spawn({ x: rnd(0, S.W * 1.2), y: rnd(-20, S.groundY * 0.6), vx: rnd(-30, -10) * S.u, vy: rnd(15, 40) * S.u, life: rnd(3, 5), size: rnd(1.5, 3) * S.u, color: '#6a6060', type: 'smoke', alpha: 0.5 });
        if (Math.random() < 0.5) spawn({ x: rnd(0, S.W), y: S.groundY + rnd(-10, 40) * S.u, vx: rnd(-15, 15) * S.u, vy: rnd(-50, -20) * S.u, life: rnd(2, 4), size: rnd(1, 2) * S.u, color: sceneState.ember, type: 'glow', drag: 0.2, alpha: 0.7 });
      } else if (sceneState.ember) {
        spawn({ x: rnd(0, S.W), y: S.groundY + rnd(-10, 40) * S.u, vx: rnd(-15, 15) * S.u, vy: rnd(-50, -20) * S.u, life: rnd(2, 4), size: rnd(1, 2.2) * S.u, color: sceneState.ember, type: 'glow', drag: 0.2, alpha: 0.7 });
      }
    }
    if (sceneState.amb === 'rain') {
      for (let i = 0; i < 4; i++) spawn({ x: rnd(-40, S.W + 40), y: rnd(-30, S.H * 0.3), vx: -60 * S.u, vy: rnd(700, 900) * S.u, life: 0.9, size: 1, color: '#a0b8ff', type: 'rain', alpha: 0.35 });
    }
    // Fackelflammen
    for (const t of sceneState.torches) {
      if (sceneState.amb === 'rain' || sceneState.amb === 'motes' || sceneState.amb === 'bubbles') continue;
      if (Math.random() < 0.7) spawn({ x: t.x + rnd(-4, 4) * S.u, y: t.y, vx: rnd(-10, 10) * S.u, vy: rnd(-90, -50) * S.u, life: rnd(0.3, 0.6), size: rnd(3, 6) * S.u, color: t.color, type: 'glow', drag: 1, grow: -6 * S.u });
    }
  }

  function drawTorchStands(c) {
    for (const t of sceneState.torches) {
      c.fillStyle = '#0a0810';
      c.strokeStyle = 'rgba(255,255,255,0.08)';
      const w = 8 * S.u;
      c.beginPath();
      c.moveTo(t.x - w, t.y + 4 * S.u); c.lineTo(t.x + w, t.y + 4 * S.u);
      c.lineTo(t.x + w * 0.4, S.groundY - 22 * S.u + 40 * S.u); c.lineTo(t.x - w * 0.4, S.groundY - 22 * S.u + 40 * S.u);
      c.fill();
      c.fillRect(t.x - w * 1.4, t.y, w * 2.8, 5 * S.u);
    }
  }

  function drawFog(c) {
    if (!sceneState.fog) return;
    c.fillStyle = sceneState.fog;
    for (let i = 0; i < 3; i++) {
      const x = ((S.t * (12 + i * 7) * S.u + i * 300) % (S.W + 400)) - 200;
      const y = S.groundY - (10 + i * 22) * S.u;
      c.beginPath();
      c.ellipse(x, y, 220 * S.u, 26 * S.u, 0, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(x - S.W * 0.6, y + 8 * S.u, 260 * S.u, 22 * S.u, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  /* ---------- Hauptschleife ---------- */
  let last = performance.now();
  const hooks = { overlay: null, beforeEntities: null, resize: null };

  function frame(now) {
    let rdt = Math.min(0.05, (now - last) / 1000);
    last = now;
    S.timeScale = lerp(S.timeScale, S.tsTarget, 1 - Math.exp(-8 * rdt));
    let dt = rdt * S.timeScale;
    if (S.freeze > 0) { S.freeze -= rdt; dt = 0; }
    S.t += dt;
    dtGlobal = dt;

    updateTweens(rdt);
    ambient(dt);
    updateParts(dt);

    S.dim = lerp(S.dim, S.dimTarget, 1 - Math.exp(-6 * rdt));
    S.bars = lerp(S.bars, S.barsTarget, 1 - Math.exp(-7 * rdt));
    S.flash *= Math.exp(-7 * rdt);
    S.trauma = Math.max(0, S.trauma - rdt * 1.6);

    const c = ctx;
    c.setTransform(S.DPR, 0, 0, S.DPR, 0, 0);
    // Shake
    const sh = S.trauma * S.trauma;
    const sx = sh * 22 * S.u * (Math.random() * 2 - 1);
    const sy = sh * 22 * S.u * (Math.random() * 2 - 1);
    c.translate(sx, sy);
    const cam = S.cam;
    if (cam.z !== 1) {
      c.translate(S.W / 2, S.H * 0.45);
      c.scale(cam.z, cam.z);
      c.translate(-(cam.x || S.W / 2), -(cam.y || S.H * 0.45));
    }

    if (bgCanvas) {
      c.drawImage(bgCanvas, -12, -12, S.W + 24, S.H + 24);
    } else { c.fillStyle = '#000'; c.fillRect(0, 0, S.W, S.H); }

    drawTorchStands(c);
    drawFog(c);
    if (hooks.beforeEntities) hooks.beforeEntities(c, S);

    const ents = S.entities.slice().sort((a, b) => (a.z || 0) - (b.z || 0));
    for (const e of ents) if (!e.spot) drawEntity(c, e, dt);

    // Vignette
    const vg = c.createRadialGradient(S.W / 2, S.H * 0.42, S.H * 0.25, S.W / 2, S.H * 0.42, S.H * 0.85);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.65)');
    c.fillStyle = vg;
    c.fillRect(-20, -20, S.W + 40, S.H + 40);

    if (S.dim > 0.01) {
      c.fillStyle = `rgba(0,0,0,${S.dim})`;
      c.fillRect(-20, -20, S.W + 40, S.H + 40);
    }
    for (const e of ents) if (e.spot) drawEntity(c, e, dt);

    drawHalos(c, dt);
    drawBeams(c, dt);
    drawLights(c, dt);
    drawSlashes(c, dt);
    drawParts(c);
    if (hooks.overlay) hooks.overlay(c, S, dt);
    drawTexts(c, dt);

    c.setTransform(S.DPR, 0, 0, S.DPR, 0, 0);
    if (S.flash > 0.01) {
      c.fillStyle = `rgba(${S.flashColor},${S.flash})`;
      c.fillRect(0, 0, S.W, S.H);
    }
    if (S.glitch > 0.02) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      const n = 3 + (S.glitch * 8 | 0);
      for (let i = 0; i < n; i++) {
        const y = Math.random() * cv.height, h = (4 + Math.random() * 30) * S.DPR, dx = (Math.random() - 0.5) * 60 * S.glitch * S.DPR;
        try { c.drawImage(cv, 0, y, cv.width, h, dx, y, cv.width, h); } catch (e) { /* egal */ }
      }
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = `rgba(255,40,180,${0.06 * Math.min(1, S.glitch)})`; c.fillRect(Math.random() * 8 * S.DPR, 0, cv.width, cv.height);
      c.fillStyle = `rgba(40,240,255,${0.05 * Math.min(1, S.glitch)})`; c.fillRect(-Math.random() * 8 * S.DPR, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'source-over';
      c.setTransform(S.DPR, 0, 0, S.DPR, 0, 0);
    }
    S.glitch = Math.max(0, (S.glitch || 0) - rdt * 2.2);
    if (S.bars > 0.005) {
      const bh = S.H * 0.11 * S.bars;
      c.fillStyle = '#000';
      c.fillRect(0, 0, S.W, bh);
      c.fillRect(0, S.H - bh, S.W, bh);
    }
    requestAnimationFrame(frame);
  }

  function drawEntity(c, e, dt) {
    if (e.hidden) return;
    const fig = FIG[e.fig];
    if (!fig) return;
    e.flash = Math.max(0, (e.flash || 0) - dt * 4);
    const x = e.x + (e.ox || 0), y = e.y + (e.oy || 0);
    const sc = (e.s || 1) * S.u;
    // Schatten
    if (!e.noShadow) {
      c.globalAlpha = 0.5 * (e.alpha === undefined ? 1 : e.alpha);
      c.fillStyle = '#000';
      c.beginPath();
      c.ellipse(e.x + (e.ox || 0), e.y + 2 * S.u, (e.shadowW || 30) * sc, 6 * sc, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = e.alpha === undefined ? 1 : e.alpha;
    if (e.aura && e.aura !== 'none') drawAura(c, e, x, y, sc);
    if (e.back) {
      // weiches Gegenlicht trennt die Figur vom Hintergrund
      const hh = (e.backH || 90) * sc * (e.vs || 1);
      const pa = c.globalAlpha;
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = pa * (0.16 + Math.sin(S.t * 1.7 + (e.seed || 0)) * 0.03);
      c.drawImage(glow(e.back), x - hh * 0.55, y - hh * 1.05, hh * 1.1, hh * 1.1);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = pa;
    }
    c.save();
    if (e.tint && e._tintSrc !== e.tint) { e._tintObj = FIG.parseTint(e.tint); e._tintSrc = e.tint; }
    FIG._tint = e.tint ? e._tintObj : null;
    c.translate(x, y);
    if (e.rot) c.rotate(e.rot);
    const vs = e.vs || 1;
    c.scale(sc * vs * (e.face || 1) * (e.sx || 1), sc * vs * (e.sy || 1));
    FIG._flash = e.flash;
    fig(c, e, S.t);
    FIG._flash = 0;
    FIG._tint = null;
    c.restore();
    c.globalAlpha = 1;
  }

  function drawAura(c, e, x, y, sc) {
    const t = S.t;
    const cols = e.aura === 'gold' ? ['#ffd27a', '#fff2c0'] : e.aura === 'shadow' ? ['#8a4aff', '#c890ff'] : ['#ff6a6a', '#ffd27a', '#9cffb8', '#8fd8ff', '#c890ff'];
    const col = e.aura === 'prism' ? cols[Math.floor(t * 2) % cols.length] : cols[0];
    c.save();
    c.globalCompositeOperation = 'lighter';
    const r = 70 * sc * (1 + Math.sin(t * 2) * 0.05);
    c.globalAlpha *= 0.35;
    c.drawImage(glow(col), x - r, y - 50 * sc - r * 1.2, r * 2, r * 2.4);
    c.restore();
    if (Math.random() < 0.25 && dtGlobal > 0) {
      spawn({ x: x + rnd(-22, 22) * sc, y: y - rnd(0, 90) * sc, vy: rnd(-50, -20) * S.u, life: rnd(0.6, 1.2), size: rnd(1.5, 2.8) * S.u, color: e.aura === 'prism' ? cols[(Math.random() * cols.length) | 0] : cols[(Math.random() * 2) | 0], type: e.aura === 'shadow' ? 'square' : 'glow', rot: Math.random() * 3, alpha: 0.8 });
    }
  }
  let dtGlobal = 0;
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);

  return {
    S, ctx, rnd, clamp, lerp, ease, hexToRgb, glow,
    spawn, burst, ring, shards, smoke, converge, light, beam, halo, slash, text,
    tween, shake, flash, hitstop, slowmo, setScene, resize, hooks,
    SCENES, sceneState, seeded, ridge, floorPlane, drawStars,
    get parts() { return parts; },
    clear() { parts.length = 0; lights.length = 0; texts.length = 0; beams.length = 0; halos.length = 0; slashes.length = 0; },
  };
})();
