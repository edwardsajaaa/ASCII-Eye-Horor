(() => {
  'use strict';

  const canvas = document.getElementById('eyeCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  const countLabelEl = document.getElementById('countLabel');
  const stateLabelEl = document.getElementById('stateLabel');
  const hudTop = document.getElementById('hudTop');
  const hudBottom = document.getElementById('hudBottom');
  const hideUiBtn = document.getElementById('hideUiBtn');
  const restoreUiBtn = document.getElementById('restoreUiBtn');
  const paletteBtn = document.getElementById('paletteBtn');
  const paletteText = document.getElementById('paletteText');
  const paletteSwatch = document.getElementById('paletteSwatch');
  const torchBtn = document.getElementById('torchBtn');
  const torchText = document.getElementById('torchText');
  const tremorBtn = document.getElementById('tremorBtn');
  const tremorText = document.getElementById('tremorText');
  const replayBtn = document.getElementById('replayBtn');
  const blinkBtn = document.getElementById('blinkBtn');
  const modeButtons = document.querySelectorAll('.seg-btn[data-mode]');

  const BASE_TITLE = 'BIN_EYE // COLONIAL';
  const AWAY_TITLES = ['STILL WATCHING', "DON'T LEAVE", '25 EYES OPEN', 'COME BACK', 'IT MOVED'];

  const WHISPERS_AMBIENT = [
    "DON'T BLINK",
    'STILL HERE',
    'WE SEE YOU',
    'LOOK CLOSER',
    'CANNOT SLEEP',
    'STILL AWAKE',
    'BEHIND YOU',
    'UNDER THE SKIN',
  ];
  const WHISPERS_POKE = ['IT HURTS', "DON'T TOUCH", 'STOP IT', 'LEAVE IT'];
  const WHISPERS_PIN = ['LET GO', 'STOP PRESSING', 'IT BURNS', 'PLEASE STOP'];
  const WHISPERS_SLASH = ['IT BLEEDS', 'WHY', 'CUT DEEPER', 'OPEN US'];
  const WHISPERS_STILL = ["DON'T MOVE", 'WE FOUND YOU', 'TOO QUIET', 'RIGHT THERE'];
  const WHISPERS_RETURN = ['YOU CAME BACK', 'WE WAITED', 'SAW YOU LEAVE'];
  const WHISPERS_LOCK = ['LOOK AT US', "DON'T LOOK AWAY", 'ALL OF US'];

  const IS_LITTLE_ENDIAN = new Uint8Array(new Uint32Array([0x11223344]).buffer)[0] === 0x44;

  let rngState = 0x9e3779b9;
  function fastRand() {
    rngState ^= rngState << 13; rngState ^= rngState >>> 17; rngState ^= rngState << 5;
    return (rngState >>> 0) / 4294967296;
  }

  function clamp(v, min, max) { return v < min ? min : v > max ? max : v; }
  function smoothstep(e0, e1, x) { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
  function smootherstep(t) { const c = clamp(t, 0, 1); return c * c * c * (c * (c * 6 - 15) + 10); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hash2D(x, y) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123; return n - Math.floor(n); }

  function smoothDamp(current, target, vel, omega, dt) {
    const x = omega * dt;
    const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const change = current - target;
    const temp = (vel + omega * change) * dt;
    return [target + (change + temp) * exp, (vel - omega * temp) * exp];
  }

  // ---- Rich Multi-Stop Color Gradient Palettes ----
  const PALETTES = [
    {
      name: 'Crimson', swatch: 'radial-gradient(circle at 35% 35%, #ff7a63, #d91c2e 62%, #3a040a)',
      glowRgb: '142, 14, 26', glowAlpha: 0.17, veinStrength: 1.0, fleshStrength: 0.46, slabTint: 0.38,
      scleraStops: [[0.0, [11, 10, 15]], [0.2, [44, 41, 48]], [0.48, [122, 116, 115]], [0.76, [206, 198, 190]], [0.92, [240, 234, 228]], [1.0, [255, 252, 248]]],
      irisStops: [[0.0, [26, 3, 7]], [0.26, [118, 11, 20]], [0.58, [218, 36, 42]], [0.82, [250, 96, 68]], [0.95, [255, 162, 122]], [1.0, [255, 222, 198]]],
      veinStops: [[0.0, [52, 5, 11]], [0.35, [132, 12, 24]], [0.68, [214, 30, 44]], [0.9, [244, 78, 86]], [1.0, [255, 146, 148]]],
      socketStops: [[0.0, [9, 7, 11]], [0.34, [42, 24, 30]], [0.68, [104, 44, 52]], [0.9, [178, 102, 104]], [1.0, [226, 168, 166]]],
    },
    {
      name: 'Flesh', swatch: 'radial-gradient(circle at 35% 35%, #ff9366, #b81a1a 60%, #400606)',
      glowRgb: '168, 22, 18', glowAlpha: 0.23, veinStrength: 1.2, fleshStrength: 0.94, slabTint: 0.9,
      scleraStops: [[0.0, [20, 11, 12]], [0.22, [74, 54, 49]], [0.52, [154, 132, 118]], [0.8, [220, 198, 180]], [0.94, [246, 232, 214]], [1.0, [255, 248, 234]]],
      irisStops: [[0.0, [36, 5, 6]], [0.3, [148, 24, 20]], [0.64, [230, 72, 48]], [0.88, [255, 138, 86]], [1.0, [255, 214, 174]]],
      veinStops: [[0.0, [74, 7, 9]], [0.4, [158, 18, 20]], [0.75, [224, 46, 42]], [1.0, [252, 118, 98]]],
      socketStops: [[0.0, [22, 4, 5]], [0.34, [88, 14, 16]], [0.68, [164, 34, 34]], [0.9, [224, 96, 86]], [1.0, [250, 162, 148]]],
    },
    {
      name: 'Abyss', swatch: 'radial-gradient(circle at 35% 35%, #ff3b6b, #b01038 62%, #181c28)',
      glowRgb: '122, 12, 42', glowAlpha: 0.16, veinStrength: 0.95, fleshStrength: 0.28, slabTint: 0.24,
      scleraStops: [[0.0, [8, 11, 18]], [0.24, [40, 48, 64]], [0.54, [114, 126, 144]], [0.82, [196, 208, 224]], [1.0, [246, 252, 255]]],
      irisStops: [[0.0, [24, 3, 12]], [0.32, [136, 10, 42]], [0.68, [238, 22, 66]], [0.9, [255, 92, 126]], [1.0, [255, 192, 208]]],
      veinStops: [[0.0, [50, 5, 22]], [0.42, [148, 12, 50]], [0.78, [236, 28, 72]], [1.0, [255, 112, 140]]],
      socketStops: [[0.0, [9, 11, 17]], [0.4, [32, 35, 48]], [0.74, [84, 68, 86]], [1.0, [178, 164, 180]]],
    },
    {
      name: 'Ash', swatch: 'radial-gradient(circle at 35% 35%, #f2f2f2, #7a7a82 65%, #18181c)',
      glowRgb: '110, 22, 28', glowAlpha: 0.09, veinStrength: 0.54, fleshStrength: 0.12, slabTint: 0.12,
      scleraStops: [[0.0, [10, 10, 12]], [0.24, [48, 48, 52]], [0.54, [128, 128, 134]], [0.82, [206, 206, 212]], [1.0, [252, 252, 255]]],
      irisStops: [[0.0, [22, 5, 7]], [0.34, [106, 16, 22]], [0.72, [190, 34, 44]], [1.0, [244, 126, 130]]],
      veinStops: [[0.0, [48, 12, 16]], [0.48, [122, 26, 32]], [1.0, [202, 72, 78]]],
      socketStops: [[0.0, [9, 9, 11]], [0.44, [40, 40, 44]], [0.78, [104, 104, 110]], [1.0, [190, 190, 196]]],
    },
  ];

  function bakeRamp(stops) {
    const lut = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      let s0 = stops[0], s1 = stops[stops.length - 1];
      for (let j = 0; j < stops.length - 1; j++) {
        if (t >= stops[j][0] && t <= stops[j + 1][0]) { s0 = stops[j]; s1 = stops[j + 1]; break; }
      }
      const localT = clamp((t - s0[0]) / Math.max(s1[0] - s0[0], 1e-5), 0, 1);
      const st = localT * localT * (3 - 2 * localT);
      lut[i * 3] = Math.round(s0[1][0] + (s1[1][0] - s0[1][0]) * st);
      lut[i * 3 + 1] = Math.round(s0[1][1] + (s1[1][1] - s0[1][1]) * st);
      lut[i * 3 + 2] = Math.round(s0[1][2] + (s1[1][2] - s0[1][2]) * st);
    }
    return lut;
  }

  PALETTES.forEach((p) => {
    p.scleraLut = bakeRamp(p.scleraStops); p.irisLut = bakeRamp(p.irisStops);
    p.veinLut = bakeRamp(p.veinStops); p.socketLut = bakeRamp(p.socketStops);
  });

  const TREMOR_LEVELS = [{ name: 'High', mult: 1.0 }, { name: 'Extreme', mult: 1.65 }, { name: 'Low', mult: 0.44 }];

  // ---- High-Res Dual-Tier Bloodshot Vein Map (384x384) ----
  const VEIN_SIZE = 384, VEIN_HALF = 192;
  const veinMap = new Float32Array(VEIN_SIZE * VEIN_SIZE);
  const veinDepthMap = new Float32Array(VEIN_SIZE * VEIN_SIZE);

  (function buildVeinMap() {
    let seed = 1337429;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    function splat(fx, fy, radius, strength, capF) {
      const ix0 = Math.max(0, Math.floor(fx - radius)), ix1 = Math.min(VEIN_SIZE - 1, Math.ceil(fx + radius));
      const iy0 = Math.max(0, Math.floor(fy - radius)), iy1 = Math.min(VEIN_SIZE - 1, Math.ceil(fy + radius));
      const r2 = radius * radius;
      for (let y = iy0; y <= iy1; y++) {
        const dy = y - fy, rowOff = y * VEIN_SIZE;
        for (let x = ix0; x <= ix1; x++) {
          const dx = x - fx, d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const val = (1 - Math.sqrt(d2) / radius) * strength, idx = rowOff + x;
            if (val > veinMap[idx]) { veinMap[idx] = val; veinDepthMap[idx] = capF; }
          }
        }
      }
    }
    function growVein(x, y, angle, length, thickness, strength, depth) {
      let cx = x, cy = y, curAngle = angle;
      const steps = Math.max(5, Math.floor(length));
      for (let i = 0; i < steps; i++) {
        const p = i / steps;
        curAngle += (rand() - 0.5) * (0.58 + depth * 0.14);
        cx += Math.cos(curAngle) * 1.5; cy += Math.sin(curAngle) * 1.5;
        if (Math.hypot(cx - VEIN_HALF, cy - VEIN_HALF) < 30 || cx < 2 || cx > VEIN_SIZE - 3 || cy < 2 || cy > VEIN_SIZE - 3) break;
        const curThick = thickness * (1 - p * 0.52), curStr = strength * (1 - p * 0.36);
        splat(cx, cy, Math.max(0.85, curThick), curStr, clamp(depth * 0.28 + p * 0.45, 0, 1));
        if (depth < 4 && i > 3 && rand() < (depth === 0 ? 0.17 : 0.13)) {
          growVein(cx, cy, curAngle + (rand() < 0.5 ? -1 : 1) * (0.36 + rand() * 0.62), length * (0.48 + rand() * 0.32), curThick * 0.68, curStr * 0.85, depth + 1);
        }
      }
    }
    for (let i = 0; i < 68; i++) {
      const angle = i < 42 ? (i % 2 === 0 ? 0 : Math.PI) + (rand() - 0.5) * 1.48 : rand() * Math.PI * 2;
      const startR = 142 + rand() * 44;
      growVein(VEIN_HALF + Math.cos(angle) * startR, VEIN_HALF + Math.sin(angle) * startR, angle + Math.PI + (rand() - 0.5) * 0.48, 52 + rand() * 72, i < 24 ? 2.3 + rand() * 1.8 : 1.15 + rand() * 1.1, 0.78 + rand() * 0.22, i < 24 ? 0 : 1);
    }
  })();

  function sampleVeinIdx(u, v) {
    const px = ((u * 0.5 + 0.5) * (VEIN_SIZE - 1)) | 0, py = ((v * 0.5 + 0.5) * (VEIN_SIZE - 1)) | 0;
    if (px < 0 || px >= VEIN_SIZE || py < 0 || py >= VEIN_SIZE) return -1;
    return py * VEIN_SIZE + px;
  }

  // ---- 25 Permanent Colonial Eyes + 3 Dynamic Mitosis/Budding Fissure Eyes ----
  const BASE_EYE_SPECS = [
    { ox: 0.0, oy: 0.01, scaleW: 1.0, aspectH: 0.52, tilt: -0.09, archExp: 1.14, asym: 0.09, upperMul: 1.05, lowerMul: 0.96, waveFreq: 5.2, waveAmp: 0.036, wavePhase: 0.6, irisRatio: 0.32, necroticRatio: 0.5, veinRot: 0.0, caruncleSide: -1, freqX: 29.3, freqY: 35.1, wakeDelay: 0.45, emergeDur: 0.95, peelDelay: 0.7, peelDur: 1.15, isMain: true, polycoria: true, polyAngle: 0.18, canCrawl: true },
    { ox: -0.86, oy: -0.68, scaleW: 0.47, aspectH: 0.44, tilt: 0.34, archExp: 1.34, asym: -0.22, upperMul: 1.16, lowerMul: 0.78, waveFreq: 6.8, waveAmp: 0.09, wavePhase: 1.7, irisRatio: 0.36, necroticRatio: 0.56, veinRot: 1.1, caruncleSide: 1, freqX: 34.7, freqY: 41.3, wakeDelay: 2.5, emergeDur: 0.72, peelDelay: 0.44, peelDur: 0.82, isMain: false, polycoria: false, polyAngle: 0, canCrawl: true },
    { ox: 0.86, oy: 0.68, scaleW: 0.5, aspectH: 0.4, tilt: 0.24, archExp: 1.28, asym: -0.26, upperMul: 1.12, lowerMul: 0.82, waveFreq: 6.1, waveAmp: 0.1, wavePhase: 2.3, irisRatio: 0.39, necroticRatio: 0.59, veinRot: 5.1, caruncleSide: -1, freqX: 31.9, freqY: 44.4, wakeDelay: 3.6, emergeDur: 0.68, peelDelay: 0.4, peelDur: 0.76, isMain: false, polycoria: true, polyAngle: -0.35, canCrawl: true },
    { ox: 0.94, oy: -0.64, scaleW: 0.38, aspectH: 0.72, tilt: -0.42, archExp: 0.84, asym: 0.26, upperMul: 1.05, lowerMul: 1.15, waveFreq: 5.4, waveAmp: 0.085, wavePhase: 3.1, irisRatio: 0.32, necroticRatio: 0.5, veinRot: 2.4, caruncleSide: -1, freqX: 38.1, freqY: 31.9, wakeDelay: 4.5, emergeDur: 0.62, peelDelay: 0.34, peelDur: 0.7, isMain: false, polycoria: true, polyAngle: 1.15, canCrawl: false },
    { ox: -0.84, oy: 0.66, scaleW: 0.37, aspectH: 0.58, tilt: -0.46, archExp: 1.04, asym: 0.32, upperMul: 0.84, lowerMul: 1.22, waveFreq: 7.5, waveAmp: 0.11, wavePhase: 4.5, irisRatio: 0.35, necroticRatio: 0.54, veinRot: 3.9, caruncleSide: 1, freqX: 42.5, freqY: 37.2, wakeDelay: 5.3, emergeDur: 0.58, peelDelay: 0.3, peelDur: 0.66, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: -1.72, oy: -0.04, scaleW: 0.56, aspectH: 0.54, tilt: 0.14, archExp: 1.1, asym: 0.18, upperMul: 1.08, lowerMul: 0.94, waveFreq: 5.8, waveAmp: 0.06, wavePhase: 0.9, irisRatio: 0.34, necroticRatio: 0.53, veinRot: 0.65, caruncleSide: 1, freqX: 30.1, freqY: 39.8, wakeDelay: 6.0, emergeDur: 0.55, peelDelay: 0.27, peelDur: 0.62, isMain: false, polycoria: true, polyAngle: 0.55, canCrawl: true },
    { ox: 1.74, oy: 0.06, scaleW: 0.58, aspectH: 0.5, tilt: -0.2, archExp: 1.18, asym: -0.16, upperMul: 0.98, lowerMul: 1.06, waveFreq: 6.3, waveAmp: 0.07, wavePhase: 2.9, irisRatio: 0.33, necroticRatio: 0.52, veinRot: 4.3, caruncleSide: -1, freqX: 36.4, freqY: 33.5, wakeDelay: 6.62, emergeDur: 0.52, peelDelay: 0.25, peelDur: 0.58, isMain: false, polycoria: true, polyAngle: -0.68, canCrawl: true },
    { ox: 0.05, oy: -0.98, scaleW: 0.46, aspectH: 0.48, tilt: 0.07, archExp: 1.2, asym: -0.15, upperMul: 0.92, lowerMul: 1.12, waveFreq: 6.5, waveAmp: 0.075, wavePhase: 5.1, irisRatio: 0.35, necroticRatio: 0.54, veinRot: 1.9, caruncleSide: -1, freqX: 39.2, freqY: 34.6, wakeDelay: 7.15, emergeDur: 0.5, peelDelay: 0.22, peelDur: 0.55, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: -0.06, oy: 0.98, scaleW: 0.48, aspectH: 0.47, tilt: -0.12, archExp: 1.16, asym: 0.2, upperMul: 1.14, lowerMul: 0.88, waveFreq: 5.9, waveAmp: 0.08, wavePhase: 3.7, irisRatio: 0.34, necroticRatio: 0.53, veinRot: 3.15, caruncleSide: 1, freqX: 33.8, freqY: 42.2, wakeDelay: 7.62, emergeDur: 0.48, peelDelay: 0.2, peelDur: 0.52, isMain: false, polycoria: true, polyAngle: 0.08, canCrawl: true },
    { ox: -1.82, oy: -0.88, scaleW: 0.44, aspectH: 0.52, tilt: -0.3, archExp: 1.06, asym: 0.24, upperMul: 1.06, lowerMul: 0.98, waveFreq: 7.1, waveAmp: 0.09, wavePhase: 1.2, irisRatio: 0.35, necroticRatio: 0.55, veinRot: 5.6, caruncleSide: 1, freqX: 44.3, freqY: 36.7, wakeDelay: 8.05, emergeDur: 0.46, peelDelay: 0.19, peelDur: 0.5, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: 1.82, oy: 0.9, scaleW: 0.42, aspectH: 0.62, tilt: -0.36, archExp: 0.92, asym: -0.26, upperMul: 0.94, lowerMul: 1.14, waveFreq: 6.4, waveAmp: 0.095, wavePhase: 4.1, irisRatio: 0.33, necroticRatio: 0.52, veinRot: 2.05, caruncleSide: -1, freqX: 35.1, freqY: 46.4, wakeDelay: 8.44, emergeDur: 0.44, peelDelay: 0.18, peelDur: 0.48, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: 1.84, oy: -0.84, scaleW: 0.46, aspectH: 0.44, tilt: 0.34, archExp: 1.3, asym: -0.22, upperMul: 1.16, lowerMul: 0.84, waveFreq: 7.3, waveAmp: 0.085, wavePhase: 0.4, irisRatio: 0.38, necroticRatio: 0.58, veinRot: 4.85, caruncleSide: -1, freqX: 40.6, freqY: 32.2, wakeDelay: 8.8, emergeDur: 0.42, peelDelay: 0.17, peelDur: 0.46, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: -1.78, oy: 0.9, scaleW: 0.47, aspectH: 0.43, tilt: 0.28, archExp: 1.26, asym: 0.22, upperMul: 0.9, lowerMul: 1.12, waveFreq: 6.7, waveAmp: 0.09, wavePhase: 2.6, irisRatio: 0.37, necroticRatio: 0.57, veinRot: 0.95, caruncleSide: 1, freqX: 32.4, freqY: 40.9, wakeDelay: 9.12, emergeDur: 0.4, peelDelay: 0.16, peelDur: 0.44, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: -1.12, oy: -1.22, scaleW: 0.3, aspectH: 0.58, tilt: 0.5, archExp: 0.98, asym: -0.3, upperMul: 1.12, lowerMul: 0.92, waveFreq: 8.1, waveAmp: 0.11, wavePhase: 3.3, irisRatio: 0.38, necroticRatio: 0.58, veinRot: 3.45, caruncleSide: 1, freqX: 46.2, freqY: 38.1, wakeDelay: 9.4, emergeDur: 0.38, peelDelay: 0.15, peelDur: 0.42, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: 1.14, oy: -1.2, scaleW: 0.31, aspectH: 0.48, tilt: -0.45, archExp: 1.18, asym: 0.28, upperMul: 1.04, lowerMul: 1.06, waveFreq: 7.8, waveAmp: 0.1, wavePhase: 1.5, irisRatio: 0.4, necroticRatio: 0.6, veinRot: 1.62, caruncleSide: -1, freqX: 37.8, freqY: 47.6, wakeDelay: 9.65, emergeDur: 0.38, peelDelay: 0.15, peelDur: 0.42, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: -1.14, oy: 1.22, scaleW: 0.32, aspectH: 0.46, tilt: -0.32, archExp: 1.22, asym: 0.3, upperMul: 0.88, lowerMul: 1.18, waveFreq: 7.4, waveAmp: 0.1, wavePhase: 4.9, irisRatio: 0.39, necroticRatio: 0.59, veinRot: 5.4, caruncleSide: 1, freqX: 43.4, freqY: 34.3, wakeDelay: 9.88, emergeDur: 0.36, peelDelay: 0.14, peelDur: 0.4, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: 1.16, oy: 1.2, scaleW: 0.29, aspectH: 0.64, tilt: 0.42, archExp: 0.88, asym: -0.28, upperMul: 1.1, lowerMul: 1.04, waveFreq: 8.3, waveAmp: 0.11, wavePhase: 0.8, irisRatio: 0.36, necroticRatio: 0.55, veinRot: 2.8, caruncleSide: -1, freqX: 36.2, freqY: 48.5, wakeDelay: 10.1, emergeDur: 0.36, peelDelay: 0.14, peelDur: 0.4, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: -2.52, oy: -0.42, scaleW: 0.38, aspectH: 0.54, tilt: 0.4, archExp: 1.08, asym: 0.22, upperMul: 1.06, lowerMul: 0.96, waveFreq: 6.6, waveAmp: 0.085, wavePhase: 2.1, irisRatio: 0.36, necroticRatio: 0.56, veinRot: 4.15, caruncleSide: 1, freqX: 41.7, freqY: 33.9, wakeDelay: 10.3, emergeDur: 0.35, peelDelay: 0.13, peelDur: 0.38, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: 2.52, oy: 0.42, scaleW: 0.38, aspectH: 0.5, tilt: -0.36, archExp: 1.16, asym: -0.24, upperMul: 0.96, lowerMul: 1.08, waveFreq: 6.9, waveAmp: 0.09, wavePhase: 5.5, irisRatio: 0.36, necroticRatio: 0.56, veinRot: 1.35, caruncleSide: -1, freqX: 34.6, freqY: 43.8, wakeDelay: 10.48, emergeDur: 0.35, peelDelay: 0.13, peelDur: 0.38, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: -1.24, oy: -0.36, scaleW: 0.23, aspectH: 0.48, tilt: -0.28, archExp: 1.24, asym: 0.26, upperMul: 1.08, lowerMul: 0.9, waveFreq: 8.5, waveAmp: 0.12, wavePhase: 1.1, irisRatio: 0.41, necroticRatio: 0.62, veinRot: 2.6, caruncleSide: 1, freqX: 48.1, freqY: 39.4, wakeDelay: 10.66, emergeDur: 0.34, peelDelay: 0.12, peelDur: 0.36, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: 1.25, oy: 0.36, scaleW: 0.23, aspectH: 0.52, tilt: 0.3, archExp: 1.14, asym: -0.28, upperMul: 0.92, lowerMul: 1.12, waveFreq: 8.2, waveAmp: 0.11, wavePhase: 3.9, irisRatio: 0.4, necroticRatio: 0.6, veinRot: 0.45, caruncleSide: -1, freqX: 39.7, freqY: 50.2, wakeDelay: 10.82, emergeDur: 0.34, peelDelay: 0.12, peelDur: 0.36, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: -0.46, oy: -1.36, scaleW: 0.26, aspectH: 0.54, tilt: -0.22, archExp: 1.04, asym: -0.24, upperMul: 1.04, lowerMul: 1.04, waveFreq: 7.9, waveAmp: 0.1, wavePhase: 2.4, irisRatio: 0.38, necroticRatio: 0.58, veinRot: 4.9, caruncleSide: 1, freqX: 44.8, freqY: 36.1, wakeDelay: 10.98, emergeDur: 0.32, peelDelay: 0.12, peelDur: 0.36, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: 0.5, oy: 1.36, scaleW: 0.26, aspectH: 0.52, tilt: 0.2, archExp: 1.12, asym: 0.25, upperMul: 1.1, lowerMul: 0.94, waveFreq: 7.6, waveAmp: 0.1, wavePhase: 5.2, irisRatio: 0.38, necroticRatio: 0.58, veinRot: 1.75, caruncleSide: -1, freqX: 35.9, freqY: 45.7, wakeDelay: 11.12, emergeDur: 0.32, peelDelay: 0.12, peelDur: 0.36, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: -2.48, oy: 0.46, scaleW: 0.34, aspectH: 0.48, tilt: -0.34, archExp: 1.18, asym: -0.2, upperMul: 0.94, lowerMul: 1.1, waveFreq: 7.0, waveAmp: 0.09, wavePhase: 0.7, irisRatio: 0.37, necroticRatio: 0.57, veinRot: 3.1, caruncleSide: 1, freqX: 42.3, freqY: 35.4, wakeDelay: 11.26, emergeDur: 0.32, peelDelay: 0.12, peelDur: 0.36, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
    { ox: 2.5, oy: -0.46, scaleW: 0.34, aspectH: 0.52, tilt: 0.32, archExp: 1.1, asym: 0.22, upperMul: 1.08, lowerMul: 0.96, waveFreq: 7.2, waveAmp: 0.09, wavePhase: 4.3, irisRatio: 0.37, necroticRatio: 0.57, veinRot: 5.7, caruncleSide: -1, freqX: 37.1, freqY: 46.8, wakeDelay: 11.4, emergeDur: 0.32, peelDelay: 0.12, peelDur: 0.36, isMain: false, polycoria: false, polyAngle: 0, canCrawl: false },
  ];

  // Safe dark flesh crevices where extra Mitosis/Budding eyes can rupture open & close!
  const BUD_ANCHORS = [
    { ox: -1.26, oy: 0.36, tilt: 0.28, scaleW: 0.23, aspectH: 0.52 },
    { ox: 1.26, oy: -0.36, tilt: -0.32, scaleW: 0.23, aspectH: 0.50 },
    { ox: 0.48, oy: -1.36, tilt: 0.24, scaleW: 0.26, aspectH: 0.52 },
    { ox: -0.5, oy: 1.36, tilt: -0.22, scaleW: 0.26, aspectH: 0.54 },
    { ox: -2.28, oy: -1.14, tilt: 0.42, scaleW: 0.25, aspectH: 0.56 },
    { ox: 2.3, oy: 1.14, tilt: -0.4, scaleW: 0.25, aspectH: 0.54 },
  ];

  const BASE_EYE_COUNT = BASE_EYE_SPECS.length; // 25 base eyes (budding eyes push count to 26/25, 27/25!)
  const BUD_EYE_COUNT = 3;
  const CLIMAX_LOCK_TIME = 12.25;

  function makeEyeObject(spec, index, isBud = false) {
    return {
      spec, index, isBud,
      cosT: Math.cos(-spec.tilt), sinT: Math.sin(-spec.tilt),
      cosV: Math.cos(spec.veinRot), sinV: Math.sin(spec.veinRot),
      cosP: Math.cos(spec.polyAngle), sinP: Math.sin(spec.polyAngle),
      cx: 0, cy: 0, halfW: 100, openHalfH: 50,
      invHalfW: 0.01, invOpenHalfH: 0.02, invEyeballR: 0.01,
      minX: 0, maxX: 0, minY: 0, maxY: 0,
      emergeAlpha: 0, peelAmount: 0, isAwake: false,
      gazeX: 0, gazeY: 0, targetX: 0, targetY: 0,
      autoTargetX: 0, autoTargetY: 0, velX: 0, velY: 0,
      nextSaccadeTime: 0.5 + index * 0.16,
      tremorX: 0, tremorY: 0, lidTwitchUpper: 0, lidTwitchLower: 0,
      shakeX: 0, shakeY: 0, panicLevel: 0.36, spasmEndTime: 0,
      nextSpasmTime: 3.0 + index * 0.65,
      blinkAmount: 0, blinkState: 'open', blinkTimer: 0,
      nextBlinkTime: 6.0 + index * 0.95 + Math.random() * 4.5,
      halfBlinkMode: false, pupilScale: 0.88, targetPupilScale: 0.88, strainWide: 0,
      pokeHold: 0, winceAmount: 0, irritation: 0,
      polySplit: 0, polySplitTarget: 0, nextPolyTime: 5.5 + index * 1.4, polyHoldUntil: 0,

      // ---- NEW: Ocular Roll Seizure (eyeball rolls back exposing blank bloodshot white!) ----
      rollAmount: 0,
      rollState: 'none', // 'none' | 'up' | 'hold' | 'down'
      rollTimer: 0,
      rollHoldDur: 1.0,
      nextRollTime: 9.0 + index * 2.3 + Math.random() * 6.0,

      // ---- NEW: Sub-Conjunctival Crawler (dark writhing silhouette beneath sclera!) ----
      crawlActive: false,
      crawlProgress: 0,
      crawlSpeed: 0.16,
      crawlSide: 1,
      crawlYOff: 0,
      crawlSeed: index * 3.7,
      nextCrawlTime: 6.5 + index * 2.8 + Math.random() * 5.0,
      crawlX: new Float32Array(6),
      crawlY: new Float32Array(6),

      // ---- NEW: Mitosis / Budding Fissure Eye Lifecycle ----
      budState: 'dormant', // 'dormant' | 'swell' | 'open' | 'close'
      budTimer: 0,
      budHoldDur: 6.0,
      budAnchorIdx: -1,
      nextBudTime: 13.5 + (index - BASE_EYE_COUNT) * 4.2,

      // ---- NEW: Rogue Watcher Uncanny Desync Lag ----
      rogueLagTimer: 0,
      rogueStepX: 0,
      rogueStepY: 0,

      // Torch glare exposure (0..1)
      torchGlare: 0,
      // Fast-swipe startle & shockwave hit tracking
      startleUntil: 0,
      lastWaveId: 0,
      // Dynamic budding eye custom world-relative anchor
      isCustomBud: false,

      effGazeX: 0, effGazeY: 0, openFactor: 0, gazeLidShiftY: 0, upperArchH: 50, lowerArchH: 50,
      irisLocalX: 0, irisLocalY: 0, eyeballR: 100, necroticOuterR: 25, irisOuterR: 17, pupilR: 8,
      cosG: 1, sinG: 0, foreshorten: 1,
    };
  }

  const eyes = BASE_EYE_SPECS.map((spec, idx) => makeEyeObject(spec, idx, false));
  for (let b = 0; b < BUD_EYE_COUNT; b++) {
    const a = BUD_ANCHORS[b];
    const budSpec = {
      ox: a.ox, oy: a.oy, scaleW: a.scaleW, aspectH: a.aspectH, tilt: a.tilt,
      archExp: 1.15, asym: (b % 2 === 0 ? 0.24 : -0.24), upperMul: 1.04, lowerMul: 1.02,
      waveFreq: 8.2, waveAmp: 0.12, wavePhase: b * 2.1,
      irisRatio: 0.4, necroticRatio: 0.6, veinRot: b * 2.3,
      caruncleSide: b % 2 === 0 ? 1 : -1, freqX: 43 + b * 4.1, freqY: 37 + b * 3.7,
      wakeDelay: 999, emergeDur: 1, peelDelay: 0, peelDur: 1,
      isMain: false, polycoria: false, polyAngle: 0, canCrawl: false,
    };
    eyes.push(makeEyeObject(budSpec, BASE_EYE_COUNT + b, true));
  }

  const MAX_DROPS = 36;
  const drops = Array.from({ length: MAX_DROPS }, () => ({
    active: false, x: 0, y: 0, vy: 0, age: 0, maxAge: 3, trailCells: 6, intensity: 1,
  }));

  const bufCanvas = document.createElement('canvas');
  const bufCtx = bufCanvas.getContext('2d');
  let frameImg = null, pixels32 = null;
  const glyph0 = { dx: null, dy: null, cov: null, len: 0 };
  const glyph1 = { dx: null, dy: null, cov: null, len: 0 };
  const charGlyphs = Object.create(null);
  const WHISPER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ'";

  function bakeGlyphMasks(cellW, cellH, fontSize) {
    const tmp = document.createElement('canvas');
    tmp.width = cellW; tmp.height = cellH;
    const tctx = tmp.getContext('2d');
    function bakeChar(ch, out) {
      tctx.clearRect(0, 0, cellW, cellH);
      tctx.fillStyle = '#ffffff';
      tctx.font = `600 ${fontSize}px ui-monospace, 'JetBrains Mono', 'Cascadia Code', Consolas, monospace`;
      tctx.textAlign = 'center'; tctx.textBaseline = 'middle';
      tctx.fillText(ch, cellW * 0.5, cellH * 0.52);
      const data = tctx.getImageData(0, 0, cellW, cellH).data;
      const dxArr = [], dyArr = [], covArr = [];
      for (let y = 0; y < cellH; y++) {
        for (let x = 0; x < cellW; x++) {
          const a = data[(y * cellW + x) * 4 + 3];
          if (a >= 18) { dxArr.push(x); dyArr.push(y); covArr.push(a); }
        }
      }
      out.dx = new Int8Array(dxArr); out.dy = new Int8Array(dyArr); out.cov = new Uint8Array(covArr); out.len = dxArr.length;
    }
    bakeChar('0', glyph0); bakeChar('1', glyph1);
    for (let i = 0; i < WHISPER_CHARS.length; i++) {
      const ch = WHISPER_CHARS[i], g = { dx: null, dy: null, cov: null, len: 0 };
      bakeChar(ch, g); charGlyphs[ch] = g;
    }
  }

  // ---- Global State ----
  const state = {
    mode: 'hybrid', paletteIndex: 0, tremorIndex: 0, uiHidden: false,
    torchMode: false, // Flashlight exploration mode!
    torchX: 0, torchY: 0, torchRadius: 210,

    width: 0, height: 0, cellW: 6, cellH: 8, fontSize: 8, cols: 0, rows: 0,
    bits: null, bitPhase: null, bitSpeed: null, cellNoise: null,
    slabBase: null, slabRedBoost: null, slabPhase: null, fissurePoints: [], rowEyes: [],

    mouseX: 0, mouseY: 0, prevMouseX: 0, prevMouseY: 0, mouseSpeed: 0,
    lastMouseMoveTime: -99999, mouseInside: false, leftAtTime: -99999,
    stillStare: 0,

    // Tactile Interactive States: Drag-to-Slash, Click-and-Hold Pin/Rupture, Shockwave, Zoom
    pointerDown: false, pointerDownTime: 0, pointerDownX: 0, pointerDownY: 0,
    isDragging: false, pinnedEyeIndex: -1, holdRuptureDone: false, pressSwell: 0,
    lastClickTime: -99,
    scarField: null, activeScars: [],
    woundX: 0, woundY: 0, woundUntil: 0,
    waveActive: false, waveId: 0, waveX: 0, waveY: 0, waveRadius: 0, waveMaxRadius: 1000,
    zoom: 1.0, targetZoom: 1.0,

    seqTime: 0, climaxTriggered: false, syncStareUntil: 0, nextSyncStareTime: 18.0,

    pokedEyeIndex: -1, hiveProtectLevel: 0, caughtStareUntil: 0, returnBannerUntil: 0,

    // Rogue Watcher (1 eye defies mouse tracking & stares coldly straight at YOU!)
    rogueIndex: -1,
    rogueUntil: 0,
    nextRogueTime: 8.5,

    whisperActive: false, whisperText: '', whisperRow: 0, whisperCol: 0, whisperStart: 0, whisperEnd: 0, nextWhisperTime: 7.5,

    heartPhase: 0, heartBpm: 62, heartPulse: 0,
    roomLight: 1.0, darkBreath: 0.0,
    flickerActive: false, flickerElapsed: 0, flickerDur: 0.6, flickerSeed: 0, nextFlickerTime: 7.5,
    nextDropSpawn: 1.8,

    glitchActive: false, glitchRow: 0, glitchBand: 2, glitchEndTime: 0, nextGlitchTime: 3.2,
    lastFrameTime: 0, elapsed: 0, lastTelemetryUpdate: 0,
  };

  function triggerSubliminalWhisper(pool, preferredRow = -1, duration = 0) {
    if (state.cols < 20 || state.rows < 12) return;
    const text = pool[Math.floor(fastRand() * pool.length)], len = text.length;
    if (len + 4 >= state.cols) return;
    const minR = Math.floor(state.rows * 0.22), maxR = Math.floor(state.rows * 0.78);
    const row = preferredRow >= minR && preferredRow <= maxR ? preferredRow : minR + Math.floor(fastRand() * Math.max(1, maxR - minR));
    const minC = Math.max(2, Math.floor(state.cols * 0.18));
    const maxC = Math.max(minC + 1, Math.min(state.cols - len - 2, Math.floor(state.cols * 0.82) - len));
    state.whisperActive = true; state.whisperText = text; state.whisperRow = row;
    state.whisperCol = minC + Math.floor(fastRand() * Math.max(1, maxC - minC));
    state.whisperStart = state.elapsed;
    state.whisperEnd = state.elapsed + (duration > 0 ? duration : 0.24 + fastRand() * 0.16);
  }

  function triggerReturnCaughtStare() {
    if (state.seqTime < 3.5) return;
    const now = state.elapsed;
    state.caughtStareUntil = now + 1.85; state.returnBannerUntil = now + 2.4;
    state.flickerActive = true; state.flickerElapsed = 0; state.flickerDur = 0.42; state.flickerSeed = fastRand() * 100;
    for (let i = 0; i < eyes.length; i++) {
      if (!eyes[i].isAwake) continue;
      eyes[i].gazeX = 0; eyes[i].gazeY = 0; eyes[i].velX = 0; eyes[i].velY = 0;
      eyes[i].spasmEndTime = Math.max(eyes[i].spasmEndTime, state.caughtStareUntil);
      eyes[i].pupilScale = 0.56;
      if (eyes[i].spec.polycoria) eyes[i].polySplit = 0.92;
    }
    triggerSubliminalWhisper(WHISPERS_RETURN, Math.floor(state.rows * 0.5), 0.36);
  }

  function buildColonialSlabField() {
    const { cols, rows, cellW, cellH, width, height, cellNoise } = state;
    const total = cols * rows;
    state.slabBase = new Float32Array(total); state.slabRedBoost = new Float32Array(total); state.slabPhase = new Float32Array(total); state.fissurePoints = [];
    const tileW = clamp(Math.min(width, height) * 0.22, 108, 200), tileH = tileW * 0.68;
    const gxCount = Math.ceil(width / tileW) + 3, gyCount = Math.ceil(height / tileH) + 3;
    const ptsX = new Float32Array(gxCount * gyCount), ptsY = new Float32Array(gxCount * gyCount);
    const ptsPhase = new Float32Array(gxCount * gyCount), ptsAngle = new Float32Array(gxCount * gyCount);

    for (let gy = 0; gy < gyCount; gy++) {
      const stagger = (gy % 2) * 0.44;
      for (let gx = 0; gx < gxCount; gx++) {
        const i = gy * gxCount + gx, h1 = hash2D(gx * 3.1 + 11.7, gy * 5.3 + 2.9), h2 = hash2D(gx * 7.7 + 4.2, gy * 2.1 + 9.4);
        ptsX[i] = (gx - 1 + stagger + (h1 - 0.5) * 0.48) * tileW; ptsY[i] = (gy - 1 + (h2 - 0.5) * 0.44) * tileH;
        ptsPhase[i] = h1 * Math.PI * 2; ptsAngle[i] = (h2 - 0.5) * Math.PI;
      }
    }

    const cx = width * 0.5, cy = height * 0.5, invRx = 1 / (width * 0.58), invRy = 1 / (height * 0.58);
    for (let r = 0; r < rows; r++) {
      const py = (r + 0.5) * cellH, baseGy = clamp(Math.floor(py / tileH) + 1, 1, gyCount - 2), rowOff = r * cols;
      for (let c = 0; c < cols; c++) {
        const idx = rowOff + c, px = (c + 0.5) * cellW;
        const wx = px + Math.sin(py * 0.025) * 10 + Math.cos(px * 0.019) * 6;
        const wy = py + Math.cos(px * 0.026) * 8 + Math.sin(py * 0.021) * 5;
        const baseGx = clamp(Math.floor(px / tileW) + 1, 1, gxCount - 2);
        let d1 = 1e9, d2 = 1e9, bestPhase = 0, bestAng = 0;
        for (let oy = -1; oy <= 1; oy++) {
          const gRow = (baseGy + oy) * gxCount;
          for (let ox = -1; ox <= 1; ox++) {
            const pIdx = gRow + baseGx + ox, dx = (wx - ptsX[pIdx]) / tileW, dy = (wy - ptsY[pIdx]) / tileH;
            const dist = Math.hypot(dx, dy) * 0.7 + Math.max(Math.abs(dx), Math.abs(dy)) * 0.3;
            if (dist < d1) { d2 = d1; d1 = dist; bestPhase = ptsPhase[pIdx]; bestAng = ptsAngle[pIdx]; }
            else if (dist < d2) d2 = dist;
          }
        }
        const edgeDelta = d2 - d1, seam = smoothstep(0.012, 0.13, edgeDelta);
        if (edgeDelta < 0.022 && (c * 7 + r * 13) % 29 === 0 && py < height * 0.82 && state.fissurePoints.length < 64) state.fissurePoints.push(px, py);
        if (((c + r) % 2 !== 0 && cellNoise[idx] >= 0.52) || seam <= 0.12) { state.slabBase[idx] = 0; continue; }
        const radialReveal = clamp(1.18 - Math.hypot((px - cx) * invRx, (py - cy) * invRy) * 0.9, 0, 1);
        const edgeBevel = smoothstep(0.12, 0.38, seam) * (1 - smoothstep(0.38, 0.88, seam));
        const sCoord = wx * Math.cos(bestAng) + wy * Math.sin(bestAng), tCoord = -wx * Math.sin(bestAng) + wy * Math.cos(bestAng);
        const striation = 0.5 + 0.32 * Math.sin(sCoord * 0.16 + Math.sin(tCoord * 0.05) * 2.2) + 0.18 * Math.cos(tCoord * 0.11);
        const subVein = smoothstep(0.92, 0.995, 1 - Math.abs(Math.sin(wx * 0.045 + Math.sin(wy * 0.032) * 3.1))) * 0.7;
        state.slabBase[idx] = clamp((0.1 + striation * 0.24 + edgeBevel * 0.32 + subVein * 0.18) * seam * radialReveal, 0, 0.48);
        state.slabRedBoost[idx] = clamp(edgeBevel * 0.58 + subVein * 0.96, 0, 1);
        state.slabPhase[idx] = bestPhase;
      }
    }
  }

  function resetAwakeningSequence() {
    state.seqTime = 0; state.climaxTriggered = false; state.syncStareUntil = 0; state.nextSyncStareTime = CLIMAX_LOCK_TIME + 9.0;
    state.flickerActive = false; state.nextFlickerTime = 6.5; state.caughtStareUntil = 0; state.returnBannerUntil = 0;
    state.whisperActive = false; state.pokedEyeIndex = -1; state.hiveProtectLevel = 0;
    state.rogueIndex = -1; state.rogueUntil = 0; state.nextRogueTime = 9.0;
    state.targetZoom = 1.0; state.waveActive = false; state.woundUntil = 0; state.pinnedEyeIndex = -1; state.pressSwell = 0;
    if (state.scarField) state.scarField.fill(0);
    state.activeScars.length = 0;
    for (let i = 0; i < MAX_DROPS; i++) drops[i].active = false;
    for (let i = 0; i < eyes.length; i++) {
      const e = eyes[i];
      e.emergeAlpha = 0; e.peelAmount = 0; e.isAwake = false; e.blinkState = 'open'; e.blinkAmount = 0; e.blinkTimer = 0;
      e.nextBlinkTime = state.elapsed + e.spec.wakeDelay + 5.5 + fastRand() * 5.0;
      e.gazeX = (fastRand() - 0.5) * 0.24; e.gazeY = (fastRand() - 0.5) * 0.2;
      e.velX = 0; e.velY = 0; e.panicLevel = 0.44; e.spasmEndTime = 0;
      e.targetPupilScale = 0.78; e.pupilScale = 0.78;
      e.pokeHold = 0; e.winceAmount = 0; e.irritation = 0;
      e.polySplit = 0; e.polySplitTarget = 0; e.nextPolyTime = state.elapsed + e.spec.wakeDelay + 4.5 + fastRand() * 5.5;
      e.rollAmount = 0; e.rollState = 'none'; e.nextRollTime = state.elapsed + 8.5 + i * 1.4 + fastRand() * 7.0;
      e.crawlActive = false; e.crawlProgress = 0; e.nextCrawlTime = state.elapsed + 5.5 + i * 2.0 + fastRand() * 5.0;
      e.rogueLagTimer = 0; e.torchGlare = 0; e.startleUntil = 0; e.lastWaveId = 0; e.isCustomBud = false;
      if (e.isBud) {
        e.budState = 'dormant'; e.budTimer = 0; e.budAnchorIdx = -1;
        e.nextBudTime = state.elapsed + 12.8 + (i - BASE_EYE_COUNT) * 3.8 + fastRand() * 3.0;
      }
    }
  }

  function resize() {
    state.width = window.innerWidth; state.height = window.innerHeight;
    canvas.width = state.width; canvas.height = state.height;
    bufCanvas.width = state.width; bufCanvas.height = state.height;
    frameImg = bufCtx.createImageData(state.width, state.height);
    pixels32 = new Uint32Array(frameImg.data.buffer);

    const minDim = Math.min(state.width, state.height);
    state.fontSize = clamp(Math.round(minDim / 96), 7, 10);
    state.cellW = Math.max(5, Math.round(state.fontSize * 0.72));
    state.cellH = Math.max(7, Math.round(state.fontSize * 0.96));
    state.torchRadius = clamp(minDim * 0.34, 150, 260);
    state.torchX = state.width * 0.5;
    state.torchY = state.height * 0.5;
    bakeGlyphMasks(state.cellW, state.cellH, state.fontSize);

    state.cols = Math.floor(state.width / state.cellW); state.rows = Math.floor(state.height / state.cellH);
    const total = state.cols * state.rows;
    state.bits = new Uint8Array(total); state.bitPhase = new Float32Array(total);
    state.bitSpeed = new Float32Array(total); state.cellNoise = new Float32Array(total);
    state.scarField = new Float32Array(total); state.activeScars.length = 0;
    for (let i = 0; i < total; i++) {
      state.bits[i] = fastRand() > 0.5 ? 1 : 0; state.bitPhase[i] = fastRand();
      state.bitSpeed[i] = 0.8 + fastRand() * 4.2; state.cellNoise[i] = fastRand();
    }
    state.rowEyes = new Array(state.rows);
    for (let r = 0; r < state.rows; r++) state.rowEyes[r] = [];
    buildColonialSlabField();
  }

  function triggerEyeTwitch(eye, spasmBurst = true) {
    if (!eye.isAwake) return;
    if (eye.blinkState === 'open') { eye.blinkState = 'closing'; eye.blinkTimer = 0; eye.halfBlinkMode = fastRand() < 0.44; }
    if (spasmBurst) { eye.spasmEndTime = Math.max(eye.spasmEndTime, state.elapsed + 0.55 + fastRand() * 0.6); eye.targetPupilScale = 0.66; }
  }

  function triggerClusterTwitch() {
    let delay = 0;
    for (let i = 0; i < eyes.length; i++) {
      const eye = eyes[i]; if (!eye.isAwake) continue;
      const d = delay; delay += 18 + fastRand() * 20;
      if (d === 0) triggerEyeTwitch(eye, true); else setTimeout(() => triggerEyeTwitch(eye, true), d);
    }
    // Occasionally trigger an unsettling ocular eye-roll seizure on 1 eye when twitched!
    const rollCand = eyes[1 + Math.floor(fastRand() * Math.min(12, BASE_EYE_COUNT - 1))];
    if (rollCand && rollCand.isAwake && rollCand.rollState === 'none' && fastRand() < 0.65) {
      rollCand.rollState = 'up'; rollCand.rollTimer = 0; rollCand.rollHoldDur = 0.85 + fastRand() * 0.9;
    }
    if (!state.flickerActive && fastRand() < 0.55) {
      state.flickerActive = true; state.flickerElapsed = 0; state.flickerDur = 0.38; state.flickerSeed = fastRand() * 100;
    }
    if (fastRand() < 0.5) triggerSubliminalWhisper(WHISPERS_AMBIENT);
  }

  // ---- Interactive Helpers: Trauma Shockwave, Flesh Slash, & Manual Eye Rupture ----
  function spawnDropAt(x, y, intensity = 0.95) {
    let slot = null;
    for (let i = 0; i < MAX_DROPS; i++) if (!drops[i].active) { slot = drops[i]; break; }
    if (!slot) return;
    slot.x = x; slot.y = y;
    slot.vy = 18 + fastRand() * 26;
    slot.trailCells = 5 + Math.floor(fastRand() * 6);
    slot.intensity = intensity;
    slot.active = true; slot.age = 0; slot.maxAge = 2.2 + fastRand() * 2.2;
  }

  function triggerTraumaShockwave(x, y) {
    state.waveActive = true;
    state.waveId++;
    state.waveX = x; state.waveY = y;
    state.waveRadius = 6;
    state.waveMaxRadius = Math.hypot(Math.max(x, state.width - x), Math.max(y, state.height - y)) + 80;
    state.flickerActive = true; state.flickerElapsed = 0; state.flickerDur = 0.44; state.flickerSeed = fastRand() * 100;
    for (let k = 0; k < 4; k++) spawnDropAt(x + (fastRand() - 0.5) * 32, y + (fastRand() - 0.5) * 20, 1.0);
    triggerSubliminalWhisper(WHISPERS_LOCK, clamp(Math.floor(y / state.cellH), 4, state.rows - 4), 0.36);
  }

  function stampScarLine(x0, y0, x1, y1) {
    if (!state.scarField) return;
    const { cols, rows, cellW, cellH, scarField, activeScars } = state;
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / (cellW * 0.65)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const sx = lerp(x0, x1, t), sy = lerp(y0, y1, t);
      const cc = Math.floor(sx / cellW), rr = Math.floor(sy / cellH);
      for (let oy = -1; oy <= 1; oy++) {
        const r = rr + oy; if (r < 0 || r >= rows) continue;
        for (let ox = -1; ox <= 1; ox++) {
          const c = cc + ox; if (c < 0 || c >= cols) continue;
          const fall = ox === 0 && oy === 0 ? 1.0 : (ox === 0 || oy === 0 ? 0.72 : 0.38);
          const idx = r * cols + c;
          if (scarField[idx] <= 0.001) activeScars.push(idx);
          const nextVal = Math.min(1.0, Math.max(scarField[idx], fall));
          scarField[idx] = nextVal;
        }
      }
    }
    state.woundX = x1; state.woundY = y1; state.woundUntil = state.elapsed + 3.6;
    if (fastRand() < 0.42) spawnDropAt(x1 + (fastRand() - 0.5) * 10, y1 + 4, 0.96);
    if (!state.whisperActive && fastRand() < 0.08) {
      triggerSubliminalWhisper(WHISPERS_SLASH, clamp(Math.floor(y1 / state.cellH), 4, state.rows - 4), 0.3);
    }
  }

  function ruptureBudEyeAt(x, y, baseCx, baseCy, mainHalfW) {
    // Pick a dormant budding eye, or recycle the oldest open custom bud
    let chosen = null;
    for (let k = BASE_EYE_COUNT; k < eyes.length; k++) {
      if (eyes[k].budState === 'dormant') { chosen = eyes[k]; break; }
    }
    if (!chosen) chosen = eyes[BASE_EYE_COUNT + Math.floor(fastRand() * BUD_EYE_COUNT)];
    chosen.isCustomBud = true;
    chosen.budAnchorIdx = -1;
    chosen.spec.ox = (x - baseCx) / Math.max(mainHalfW, 40);
    chosen.spec.oy = (y - baseCy) / Math.max(mainHalfW, 40);
    chosen.spec.scaleW = 0.25 + fastRand() * 0.1;
    chosen.spec.aspectH = 0.48 + fastRand() * 0.12;
    chosen.spec.tilt = (fastRand() - 0.5) * 0.72;
    chosen.cosT = Math.cos(-chosen.spec.tilt);
    chosen.sinT = Math.sin(-chosen.spec.tilt);
    chosen.budState = 'swell';
    chosen.budTimer = 0.55; // Already halfway swollen from user holding!
    chosen.budHoldDur = 7.5 + fastRand() * 4.5;
    chosen.gazeX = 0; chosen.gazeY = 0;
    chosen.spasmEndTime = state.elapsed + 1.1;
    for (let d = 0; d < 3; d++) spawnDropAt(x + (fastRand() - 0.5) * 18, y + 6, 1.0);
    triggerSubliminalWhisper(WHISPERS_SLASH, clamp(Math.floor(y / state.cellH), 4, state.rows - 4), 0.34);
  }

  function findEyeAtPoint(x, y) {
    let bestIdx = -1, bestDist = 1e9;
    for (let i = 0; i < eyes.length; i++) {
      const e = eyes[i];
      if (!e.isAwake || e.openFactor < 0.12) continue;
      const dx = x - e.cx, dy = y - e.cy;
      const lx = dx * e.cosT - dy * e.sinT, ly = dx * e.sinT + dy * e.cosT;
      if (Math.abs(lx) <= e.halfW * 1.05 && Math.abs(ly) <= e.openHalfH * 1.1) {
        const d = Math.hypot(dx, dy);
        if (d < bestDist) { bestDist = d; bestIdx = i; }
      }
    }
    return bestIdx;
  }

  function updateEyeBlink(eye, dt) {
    if (!eye.isAwake) { eye.blinkAmount = 0; return; }
    if (eye.blinkState === 'open') { if (state.elapsed >= eye.nextBlinkTime) triggerEyeTwitch(eye, fastRand() < 0.3); eye.blinkAmount = 0; return; }
    eye.blinkTimer += dt;
    const maxClose = eye.halfBlinkMode ? 0.54 : 0.95;
    if (eye.blinkState === 'closing') {
      const t = clamp(eye.blinkTimer / (eye.spec.isMain ? 0.065 : 0.055), 0, 1);
      eye.blinkAmount = smootherstep(t) * maxClose;
      if (t >= 1) { eye.blinkState = 'hold'; eye.blinkTimer = 0; }
    } else if (eye.blinkState === 'hold') {
      eye.blinkAmount = maxClose;
      if (eye.blinkTimer >= 0.025) { eye.blinkState = 'opening'; eye.blinkTimer = 0; }
    } else if (eye.blinkState === 'opening') {
      const t = clamp(eye.blinkTimer / 0.13, 0, 1);
      eye.blinkAmount = maxClose * (1 - smootherstep(t));
      if (t >= 1) { eye.blinkAmount = 0; eye.blinkState = 'open'; eye.nextBlinkTime = state.elapsed + (eye.spec.isMain ? 5.5 : 3.8) + fastRand() * 7.5; }
    }
  }

  // ---- Ocular Roll Seizure State Machine (Iris vanishes under upper lid -> blank veined white!) ----
  function updateEyeRoll(eye, dt, inSyncStare) {
    if (!eye.isAwake || eye.isBud) { eye.rollAmount = 0; return; }
    if (eye.rollState === 'none') {
      if (!inSyncStare && state.elapsed >= eye.nextRollTime) {
        // Keep simultaneous rolling eyes rare (1-2 at a time) so it feels genuinely shocking!
        let activeRolls = 0;
        for (let k = 0; k < BASE_EYE_COUNT; k++) if (eyes[k].rollState !== 'none') activeRolls++;
        if (activeRolls < 2 && fastRand() < 0.5) {
          eye.rollState = 'up'; eye.rollTimer = 0; eye.rollHoldDur = 0.8 + fastRand() * 1.1;
        } else {
          eye.nextRollTime = state.elapsed + 5.5 + fastRand() * 9.0;
        }
      }
      eye.rollAmount = 0;
      return;
    }

    eye.rollTimer += dt;
    if (eye.rollState === 'up') {
      const t = clamp(eye.rollTimer / 0.28, 0, 1);
      eye.rollAmount = smootherstep(t);
      if (t >= 1) { eye.rollState = 'hold'; eye.rollTimer = 0; }
    } else if (eye.rollState === 'hold') {
      eye.rollAmount = 1.0;
      if (eye.rollTimer >= eye.rollHoldDur || inSyncStare) { eye.rollState = 'down'; eye.rollTimer = 0; }
    } else if (eye.rollState === 'down') {
      const t = clamp(eye.rollTimer / 0.19, 0, 1);
      eye.rollAmount = 1 - smootherstep(t);
      if (t >= 1) {
        eye.rollAmount = 0; eye.rollState = 'none';
        eye.nextRollTime = state.elapsed + 11.0 + fastRand() * 14.0;
        eye.spasmEndTime = Math.max(eye.spasmEndTime, state.elapsed + 0.45);
      }
    }
  }

  // ---- Sub-Conjunctival Sclera Crawler Update (Precomputes 6 sinuous spine points per frame!) ----
  function updateEyeCrawler(eye, dt) {
    if (!eye.spec.canCrawl || !eye.isAwake) { eye.crawlActive = false; return; }
    if (!eye.crawlActive) {
      if (state.elapsed >= eye.nextCrawlTime) {
        eye.crawlActive = true;
        eye.crawlProgress = 0;
        eye.crawlSpeed = 0.11 + fastRand() * 0.08;
        eye.crawlSide = fastRand() < 0.5 ? -1 : 1;
        eye.crawlYOff = (fastRand() - 0.5) * 0.48;
        eye.crawlSeed = fastRand() * 20;
      }
      return;
    }

    eye.crawlProgress += dt * eye.crawlSpeed;
    if (eye.crawlProgress >= 1.15) {
      eye.crawlActive = false;
      eye.nextCrawlTime = state.elapsed + 6.0 + fastRand() * 10.0;
      return;
    }

    // Build 6 writhing spine points in eye-local coordinates creeping across sclera -> behind iris!
    const side = eye.crawlSide;
    const baseStartX = side * eye.halfW * 0.94;
    const targetX = eye.irisLocalX + side * eye.irisOuterR * 0.55;
    const baseY = eye.openHalfH * eye.crawlYOff;
    const tNow = state.elapsed;

    for (let s = 0; s < 6; s++) {
      const segProg = clamp(eye.crawlProgress - s * 0.045, 0, 1);
      const sx = lerp(baseStartX, targetX, segProg);
      // Organic writhing serpentine wiggle beneath the wet conjunctiva
      const wiggle = Math.sin(segProg * 14.0 - tNow * 6.5 + eye.crawlSeed) * eye.openHalfH * 0.13;
      const archCurve = Math.sin(segProg * Math.PI) * eye.openHalfH * 0.18 * (eye.crawlYOff >= 0 ? 1 : -1);
      eye.crawlX[s] = sx;
      eye.crawlY[s] = baseY + archCurve + wiggle;
    }
  }

  // ---- Dynamic Mitosis / Flesh Budding Fissure Eyes ----
  function updateBuddingEye(eye, dt) {
    const now = state.elapsed;
    if (eye.budState === 'dormant') {
      eye.emergeAlpha = 0; eye.peelAmount = 0; eye.isAwake = false;
      if (state.seqTime > 12.6 && now >= eye.nextBudTime) {
        // Pick an unoccupied dark Colonial fissure pocket
        const used = new Set();
        for (let k = BASE_EYE_COUNT; k < eyes.length; k++) {
          if (eyes[k].budState !== 'dormant') used.add(eyes[k].budAnchorIdx);
        }
        const free = [];
        for (let a = 0; a < BUD_ANCHORS.length; a++) if (!used.has(a)) free.push(a);
        if (free.length > 0) {
          const pick = free[Math.floor(fastRand() * free.length)];
          const anc = BUD_ANCHORS[pick];
          eye.budAnchorIdx = pick;
          eye.spec.ox = anc.ox; eye.spec.oy = anc.oy;
          eye.spec.scaleW = anc.scaleW; eye.spec.aspectH = anc.aspectH;
          eye.spec.tilt = anc.tilt;
          eye.cosT = Math.cos(-anc.tilt); eye.sinT = Math.sin(-anc.tilt);
          eye.budState = 'swell'; eye.budTimer = 0;
          eye.budHoldDur = 5.5 + fastRand() * 5.0;
          eye.gazeX = 0; eye.gazeY = 0;
        } else {
          eye.nextBudTime = now + 3.0;
        }
      }
      return;
    }

    eye.budTimer += dt;
    if (eye.budState === 'swell') {
      const t = clamp(eye.budTimer / 1.8, 0, 1);
      eye.emergeAlpha = smootherstep(clamp(t * 1.35, 0, 1));
      eye.peelAmount = t > 0.38 ? smootherstep((t - 0.38) / 0.62) : 0;
      if (t >= 1) {
        eye.budState = 'open'; eye.budTimer = 0; eye.isAwake = true;
        eye.spasmEndTime = now + 0.65;
        spawnDropFromEye(eye);
      }
    } else if (eye.budState === 'open') {
      eye.emergeAlpha = 1; eye.peelAmount = 1; eye.isAwake = true;
      if (eye.budTimer >= eye.budHoldDur) {
        eye.budState = 'close'; eye.budTimer = 0;
      }
    } else if (eye.budState === 'close') {
      const t = clamp(eye.budTimer / 1.6, 0, 1);
      eye.peelAmount = 1 - smootherstep(clamp(t * 1.25, 0, 1));
      eye.emergeAlpha = 1 - smootherstep(clamp((t - 0.25) / 0.75, 0, 1));
      if (t >= 1) {
        eye.budState = 'dormant'; eye.budTimer = 0; eye.isAwake = false; eye.budAnchorIdx = -1;
        eye.emergeAlpha = 0; eye.peelAmount = 0;
        eye.nextBudTime = now + 4.5 + fastRand() * 7.5;
      }
    }
  }

  function pickNextEyeTarget(eye) {
    const roll = fastRand();
    if (roll < 0.26) {
      eye.autoTargetX = (fastRand() - 0.5) * 0.08; eye.autoTargetY = (fastRand() - 0.5) * 0.08;
      eye.nextSaccadeTime = state.elapsed + 1.2 + fastRand() * 1.9; eye.targetPupilScale = 0.7 + fastRand() * 0.12;
      if (fastRand() < 0.55) eye.spasmEndTime = state.elapsed + 0.6 + fastRand() * 0.8;
    } else if (roll < 0.74) {
      const angle = fastRand() * Math.PI * 2, dist = 0.52 + fastRand() * 0.46;
      eye.autoTargetX = Math.cos(angle) * dist; eye.autoTargetY = Math.sin(angle) * dist * 0.82;
      eye.nextSaccadeTime = state.elapsed + (eye.spec.isMain ? 0.65 : 0.4) + fastRand() * 1.25; eye.targetPupilScale = 0.78 + fastRand() * 0.28;
    } else {
      eye.autoTargetX = clamp(eye.gazeX + (fastRand() - 0.5) * 0.85, -0.96, 0.96);
      eye.autoTargetY = clamp(eye.gazeY + (fastRand() - 0.5) * 0.64, -0.82, 0.82);
      eye.nextSaccadeTime = state.elapsed + 0.32 + fastRand() * 0.5; eye.targetPupilScale = 0.74 + fastRand() * 0.2;
    }
  }

  function spawnDropFromEye(eye) {
    let slot = null;
    for (let i = 0; i < MAX_DROPS; i++) if (!drops[i].active) { slot = drops[i]; break; }
    if (!slot) return;
    const localX = fastRand() < 0.64 ? eye.spec.caruncleSide * eye.halfW * 0.76 : (fastRand() - 0.5) * eye.halfW * 1.05;
    const localY = eye.openHalfH * (0.42 + fastRand() * 0.44);
    slot.x = eye.cx + localX * eye.cosT + localY * eye.sinT;
    slot.y = eye.cy - localX * eye.sinT + localY * eye.cosT;
    slot.vy = 20 + fastRand() * 28; slot.trailCells = 5 + Math.floor(fastRand() * 7); slot.intensity = 0.9 + fastRand() * 0.15;
    slot.active = true; slot.age = 0; slot.maxAge = 2.4 + fastRand() * 2.5;
  }

  function spawnWeepDrop(openEyes) {
    const fromFissure = openEyes.length === 0 || (state.fissurePoints.length > 4 && fastRand() < 0.34);
    if (fromFissure && state.fissurePoints.length >= 2) {
      let slot = null;
      for (let i = 0; i < MAX_DROPS; i++) if (!drops[i].active) { slot = drops[i]; break; }
      if (!slot) return;
      const fIdx = Math.floor(fastRand() * (state.fissurePoints.length * 0.5)) * 2;
      slot.x = state.fissurePoints[fIdx]; slot.y = state.fissurePoints[fIdx + 1];
      slot.vy = 14 + fastRand() * 16; slot.trailCells = 4 + Math.floor(fastRand() * 5); slot.intensity = 0.62 + fastRand() * 0.26;
      slot.active = true; slot.age = 0; slot.maxAge = 2.4 + fastRand() * 2.6;
    } else if (openEyes.length > 0) {
      spawnDropFromEye(openEyes[Math.floor(fastRand() * openEyes.length)]);
    }
  }

  function updateDrops(dt, openEyes, avgPanic) {
    const now = state.elapsed;
    if (openEyes.length > 0 && now >= state.nextDropSpawn) {
      spawnWeepDrop(openEyes);
      state.nextDropSpawn = now + (0.28 + fastRand() * 0.55) * lerp(1.0, 0.42, clamp(avgPanic, 0, 1));
    }
    for (let i = 0; i < MAX_DROPS; i++) {
      const d = drops[i]; if (!d.active) continue;
      d.age += dt;
      d.vy = Math.min(d.vy + (d.age < 0.35 ? 10 : 28) * dt, 78);
      d.y += d.vy * dt;
      if (d.age >= d.maxAge || d.y > state.height + 60) d.active = false;
    }
  }

  function updateCluster(dt) {
    const now = state.elapsed;
    state.seqTime += dt;
    const seqT = state.seqTime;
    const tremorMult = TREMOR_LEVELS[state.tremorIndex].mult;

    // Smooth claustrophobic zoom (0.78x .. 1.72x)
    state.zoom = lerp(state.zoom, state.targetZoom, 1 - Math.exp(-dt * 8.5));
    state.mouseSpeed = lerp(state.mouseSpeed, 0, 1 - Math.exp(-dt * 10));

    // Decay bleeding flesh scars in O(activeScars)
    if (state.activeScars.length > 0 && state.scarField) {
      const sf = state.scarField;
      const act = state.activeScars;
      const decay = dt * 0.24;
      let write = 0;
      for (let k = 0; k < act.length; k++) {
        const idx = act[k];
        const nv = sf[idx] - decay;
        if (nv > 0.015) { sf[idx] = nv; act[write++] = idx; }
        else sf[idx] = 0;
      }
      act.length = write;
    }

    // Advance expanding Trauma Shockwave ring
    if (state.waveActive) {
      state.waveRadius += dt * Math.max(state.width, state.height) * 0.92;
      if (state.waveRadius >= state.waveMaxRadius) state.waveActive = false;
    }

    // Stillness Stalk: holding cursor completely still makes eyes lock & dilate eerily
    const stillDur = state.mouseInside && !state.pointerDown ? now - state.lastMouseMoveTime : 0;
    const inStillStalk = state.mode !== 'auto' && state.mouseInside && !state.pointerDown && stillDur > 2.2 && stillDur < 9.5 && seqT > 4.5;
    const prevStill = state.stillStare;
    state.stillStare = lerp(state.stillStare, inStillStalk ? clamp((stillDur - 2.2) / 2.2, 0, 1) : 0, 1 - Math.exp(-dt * 3.5));
    if (prevStill < 0.35 && state.stillStare >= 0.35 && !state.whisperActive) {
      triggerSubliminalWhisper(WHISPERS_STILL, Math.floor(state.rows * 0.5), 0.36);
    }

    const cursorFresh = state.mouseInside && (now - state.lastMouseMoveTime < 3.4 || inStillStalk || state.pointerDown);
    let usingCursor = state.mode === 'cursor' ? state.mouseInside : state.mode === 'hybrid' ? cursorFresh : false;
    const inCaughtStare = now < state.caughtStareUntil;

    // Smooth handheld torch beam position (follows mouse, or wanders eerily when idle!)
    const desiredTorchX = state.mouseInside
      ? state.mouseX + Math.sin(now * 6.4) * 5.5
      : state.width * (0.5 + Math.sin(now * 0.42) * 0.28);
    const desiredTorchY = state.mouseInside
      ? state.mouseY + Math.cos(now * 7.8) * 5.0
      : state.height * (0.5 + Math.cos(now * 0.55) * 0.22);
    state.torchX = lerp(state.torchX, desiredTorchX, 1 - Math.exp(-dt * 14));
    state.torchY = lerp(state.torchY, desiredTorchY, 1 - Math.exp(-dt * 14));

    if (!state.climaxTriggered && seqT >= CLIMAX_LOCK_TIME) {
      state.climaxTriggered = true; state.syncStareUntil = now + 2.6; state.nextSyncStareTime = now + 11.5 + fastRand() * 6.0;
      for (let i = 0; i < BASE_EYE_COUNT; i++) eyes[i].spasmEndTime = Math.max(eyes[i].spasmEndTime, state.syncStareUntil);
      triggerSubliminalWhisper(WHISPERS_LOCK, Math.floor(state.rows * 0.5), 0.36);
    }
    if (state.climaxTriggered && !usingCursor && !inCaughtStare && now >= state.nextSyncStareTime) {
      state.syncStareUntil = now + 2.1 + fastRand() * 1.3; state.nextSyncStareTime = now + 9.0 + fastRand() * 6.5;
      for (let i = 0; i < eyes.length; i++) if (eyes[i].isAwake) eyes[i].spasmEndTime = Math.max(eyes[i].spasmEndTime, state.syncStareUntil);
      triggerSubliminalWhisper(WHISPERS_LOCK);
    }
    const inSyncStare = inCaughtStare || (now < state.syncStareUntil && (!usingCursor || seqT < CLIMAX_LOCK_TIME + 2.7));

    // ---- Rogue Watcher Desync Logic (1 defiant eye refuses to follow your cursor & stares dead at YOU!) ----
    if (usingCursor && !inSyncStare && seqT > 6.0) {
      if (state.rogueIndex < 0 && now >= state.nextRogueTime) {
        // Pick main eye or one of the prominent inner eyes (0..8)
        const cand = fastRand() < 0.42 ? 0 : 1 + Math.floor(fastRand() * 8);
        if (eyes[cand].isAwake && eyes[cand].rollState === 'none') {
          state.rogueIndex = cand;
          state.rogueUntil = now + 2.6 + fastRand() * 2.2;
        }
      } else if (state.rogueIndex >= 0 && now >= state.rogueUntil) {
        // Trigger uncanny delayed robotic catch-up steps on the former rogue eye!
        eyes[state.rogueIndex].rogueLagTimer = 0.65;
        state.rogueIndex = -1;
        state.nextRogueTime = now + 6.5 + fastRand() * 6.0;
      }
    } else if (!usingCursor && state.rogueIndex >= 0) {
      state.rogueIndex = -1;
    }

    const baseCx = state.width * 0.5, baseCy = state.height * 0.5;
    const mainHalfW = Math.min(state.width * 0.19, state.height * 0.255, 200) * state.zoom;

    // ---- Click & Hold: Agony Pin (on an eye) OR Rupture New Eye (on empty flesh) ----
    let pinningEyeIdx = -1;
    if (state.pointerDown && !state.isDragging) {
      const holdDur = now - state.pointerDownTime;
      if (state.pinnedEyeIndex >= 0 && holdDur > 0.18) {
        pinningEyeIdx = state.pinnedEyeIndex;
        const pe = eyes[pinningEyeIdx];
        if (pe && pe.isAwake) {
          pe.irritation = lerp(pe.irritation, 1.0, 1 - Math.exp(-dt * 12));
          if (fastRand() < dt * 8.5) spawnDropFromEye(pe);
          if (holdDur > 0.45 && !state.whisperActive && fastRand() < dt * 2.2) {
            triggerSubliminalWhisper(WHISPERS_PIN, clamp(Math.floor(pe.cy / state.cellH), 4, state.rows - 4), 0.34);
          }
        }
        state.pressSwell = 0;
      } else if (state.pinnedEyeIndex < 0 && holdDur > 0.15 && !state.holdRuptureDone) {
        state.pressSwell = clamp((holdDur - 0.15) / 0.62, 0, 1);
        if (fastRand() < dt * 4.0) spawnDropAt(state.pointerDownX + (fastRand() - 0.5) * 14, state.pointerDownY + 4, 0.85);
        if (holdDur >= 0.77) {
          state.holdRuptureDone = true;
          state.pressSwell = 0;
          ruptureBudEyeAt(state.pointerDownX, state.pointerDownY, baseCx, baseCy, mainHalfW);
        }
      } else {
        state.pressSwell = lerp(state.pressSwell, 0, 1 - Math.exp(-dt * 10));
      }
    } else {
      state.pressSwell = lerp(state.pressSwell, 0, 1 - Math.exp(-dt * 10));
    }

    // ---- Detect Ocular Poke ----
    let pokedIdx = -1;
    if (state.mouseInside && pinningEyeIdx < 0) {
      let bestDist = 1e9;
      for (let i = 0; i < eyes.length; i++) {
        const e = eyes[i];
        if (!e.isAwake || e.openFactor < 0.15 || e.rollAmount > 0.45) continue;
        const ix = e.cx + e.irisLocalX * e.cosT + e.irisLocalY * e.sinT;
        const iy = e.cy - e.irisLocalX * e.sinT + e.irisLocalY * e.cosT;
        const d = Math.hypot(state.mouseX - ix, state.mouseY - iy);
        const pokeRadius = Math.max(e.irisOuterR * 1.65, 24);
        if (d < pokeRadius && d < bestDist) { bestDist = d; pokedIdx = i; }
      }
    }
    state.pokedEyeIndex = pokedIdx;

    let targetProtect = pinningEyeIdx >= 0 ? 1.0 : 0;
    if (pokedIdx >= 0) {
      const pe = eyes[pokedIdx];
      pe.pokeHold += dt;
      if (pe.pokeHold > 0.25) targetProtect = Math.max(targetProtect, clamp((pe.pokeHold - 0.25) / 0.65, 0, 1));
      if (pe.pokeHold > 0.2 && fastRand() < dt * 5.2) spawnDropFromEye(pe);
      if (pe.pokeHold > 0.35 && !state.whisperActive && fastRand() < dt * 1.8) {
        triggerSubliminalWhisper(WHISPERS_POKE, clamp(Math.floor(pe.cy / state.cellH), 4, state.rows - 4), 0.32);
      }
    }
    state.hiveProtectLevel = lerp(state.hiveProtectLevel, targetProtect, 1 - Math.exp(-dt * 5.5));

    // ---- Synchronized Cardiac 'lub-dub' Heartbeat ----
    const zoomBpmBoost = state.zoom > 1.05 ? (state.zoom - 1.05) * 44 : 0;
    const woundBoost = now < state.woundUntil ? 26 : 0;
    const targetBpm = clamp(
      (pinningEyeIdx >= 0 || state.waveActive ? 142 : state.hiveProtectLevel > 0.35 ? 128 : inSyncStare ? 116 : lerp(58, 108, clamp(eyes[0].panicLevel, 0, 1)))
      + zoomBpmBoost + woundBoost,
      54, 156
    );
    state.heartBpm = lerp(state.heartBpm, targetBpm, 1 - Math.exp(-dt * 3.0));
    state.heartPhase = (state.heartPhase + dt * (state.heartBpm / 60)) % 1.0;
    const hp = state.heartPhase;
    state.heartPulse = clamp(Math.exp(-Math.pow((hp - 0.08) / 0.042, 2)) + Math.exp(-Math.pow((hp - 0.26) / 0.052, 2)) * 0.68, 0, 1);

    // ---- Breathing Darkness & Dying Light Flicker ----
    state.darkBreath = clamp(0.5 + 0.5 * Math.sin(now * 0.48) * 0.7 + 0.15 * Math.sin(now * 1.13 + 0.8), 0, 1);
    let lightMul = lerp(0.74, 1.04, 1 - state.darkBreath * 0.72);
    if (inCaughtStare) lightMul *= 0.64;

    if (!state.flickerActive && now >= state.nextFlickerTime && seqT > 2.8) {
      state.flickerActive = true; state.flickerElapsed = 0; state.flickerDur = 0.35 + fastRand() * 0.55; state.flickerSeed = fastRand() * 50;
      if (fastRand() < 0.48) triggerSubliminalWhisper(WHISPERS_AMBIENT);
    }
    if (state.flickerActive) {
      state.flickerElapsed += dt;
      const ft = state.flickerElapsed / state.flickerDur;
      if (ft >= 1) { state.flickerActive = false; state.nextFlickerTime = now + (inSyncStare ? 3.0 + fastRand() * 3.0 : 5.5 + fastRand() * 7.5); }
      else {
        const fWave = Math.sin(ft * 34 + state.flickerSeed) * Math.cos(ft * 19 + state.flickerSeed * 0.7);
        lightMul *= fWave < -0.18 ? 0.16 : fWave < 0.25 ? 0.52 : 0.96;
      }
    }
    state.roomLight = lerp(state.roomLight, lightMul, 1 - Math.exp(-dt * 28));

    if (state.whisperActive && now >= state.whisperEnd) {
      state.whisperActive = false; state.nextWhisperTime = now + 4.5 + fastRand() * 6.5;
    } else if (!state.whisperActive && seqT > 5.0 && now >= state.nextWhisperTime) {
      triggerSubliminalWhisper(WHISPERS_AMBIENT);
    }

    for (let r = 0; r < state.rows; r++) state.rowEyes[r].length = 0;

    let openCount = 0, panicSum = 0;
    const openEyesList = [];

    for (let i = 0; i < eyes.length; i++) {
      const eye = eyes[i], sp = eye.spec;

      if (eye.isBud) {
        updateBuddingEye(eye, dt);
      } else {
        eye.emergeAlpha = smootherstep(clamp((seqT - sp.wakeDelay) / sp.emergeDur, 0, 1));
        const rawPeel = clamp((seqT - (sp.wakeDelay + sp.peelDelay)) / sp.peelDur, 0, 1);
        let peelCurve = smootherstep(rawPeel);
        if (rawPeel > 0.12 && rawPeel < 0.88) peelCurve = clamp(peelCurve + Math.sin(rawPeel * Math.PI * 3.0) * 0.032, 0, 1);
        eye.peelAmount = peelCurve;
        if (!eye.isAwake && rawPeel >= 0.98) { eye.isAwake = true; eye.spasmEndTime = now + 0.6; pickNextEyeTarget(eye); }
      }

      if (eye.peelAmount > 0.2 && eye.emergeAlpha > 0.1) { openCount++; openEyesList.push(eye); }
      if (eye.emergeAlpha < 0.005) { eye.openFactor = 0; continue; }

      updateEyeBlink(eye, dt);
      updateEyeRoll(eye, dt, inSyncStare);

      const isPinned = i === pinningEyeIdx;
      const isPoked = i === pokedIdx && !isPinned;
      const isRogue = i === state.rogueIndex && !isPoked && !isPinned;
      const isStartled = now < eye.startleUntil;
      if (!isPoked) eye.pokeHold = Math.max(0, eye.pokeHold - dt * 2.2);

      const anchorX = baseCx + sp.ox * mainHalfW, anchorY = baseCy + sp.oy * mainHalfW;
      eye.halfW = mainHalfW * sp.scaleW; eye.openHalfH = eye.halfW * sp.aspectH;
      eye.invHalfW = 1 / eye.halfW; eye.invOpenHalfH = 1 / eye.openHalfH;

      // Trauma shockwave chain reaction as expanding ring crosses this eye!
      if (state.waveActive && eye.lastWaveId !== state.waveId) {
        const dWave = Math.hypot(anchorX - state.waveX, anchorY - state.waveY);
        if (Math.abs(dWave - state.waveRadius) < 42) {
          eye.lastWaveId = state.waveId;
          triggerEyeTwitch(eye, true);
          eye.irritation = Math.min(1, eye.irritation + 0.65);
          if (sp.polycoria) eye.polySplit = 0.95;
          if (!sp.isMain && !eye.isBud && eye.rollState === 'none' && fastRand() < 0.22) {
            eye.rollState = 'up'; eye.rollTimer = 0; eye.rollHoldDur = 0.7 + fastRand() * 0.7;
          }
        }
      }

      // Torchlight glare sensitivity (eyes directly hit by the flashlight beam wince slightly & shrink pupils!)
      if (state.torchMode) {
        const dTorch = Math.hypot(anchorX - state.torchX, anchorY - state.torchY);
        const glareTarget = clamp(1 - dTorch / (state.torchRadius * 0.85), 0, 1);
        eye.torchGlare = lerp(eye.torchGlare, glareTarget, 1 - Math.exp(-dt * 8));
      } else {
        eye.torchGlare = lerp(eye.torchGlare, 0, 1 - Math.exp(-dt * 8));
      }

      const targetWince = isPinned
        ? 0
        : isPoked
          ? clamp(0.45 + eye.pokeHold * 0.45, 0.45, 0.72)
          : isStartled
            ? 0.36
            : eye.torchGlare * 0.22;
      eye.winceAmount = lerp(eye.winceAmount, targetWince, 1 - Math.exp(-dt * (isPoked || isStartled ? 14 : 5.0)));
      eye.irritation = (isPoked || isPinned) ? lerp(eye.irritation, 1.0, 1 - Math.exp(-dt * 8)) : Math.max(0, eye.irritation - dt * 0.28);

      let desiredPanic = sp.isMain ? 0.34 : 0.4, desiredStrain = state.zoom > 1.2 ? (state.zoom - 1.2) * 0.28 : 0;
      if (eye.rollAmount > 0.2 || isStartled) desiredPanic = 0.96;

      if (isPinned) {
        // AGONY PIN: forced wide open, frantic shaking straight at viewer
        eye.targetX = 0; eye.targetY = 0;
        desiredPanic = 1.0; desiredStrain = 0.32; eye.targetPupilScale = 0.48;
      } else if (isPoked) {
        const dxS = anchorX - state.mouseX, dyS = anchorY - state.mouseY, invD = 1 / Math.max(Math.hypot(dxS, dyS), 12);
        eye.targetX = clamp(dxS * invD * 0.38, -0.5, 0.5); eye.targetY = clamp(dyS * invD * 0.38, -0.45, 0.45);
        desiredPanic = 1.0; eye.targetPupilScale = 0.52;
      } else if (isRogue) {
        // ROGUE WATCHER: icy, unblinking dead-straight stare directly at YOU while ignoring your cursor!
        eye.targetX = 0; eye.targetY = 0;
        desiredPanic = 0.18;
        desiredStrain = 0.16;
        eye.targetPupilScale = 0.62 + Math.sin(now * 2.2) * 0.08;
      } else if (now < state.woundUntil && Math.hypot(anchorX - state.woundX, anchorY - state.woundY) < mainHalfW * 1.9) {
        // Nearby eyes stare in horrified fixation at the bleeding slash wound!
        const dxW = state.woundX - anchorX, dyW = state.woundY - anchorY;
        const lx = dxW * eye.cosT - dyW * eye.sinT, ly = dxW * eye.sinT + dyW * eye.cosT;
        const trackRange = Math.max(eye.halfW * 1.7, state.width * 0.16);
        eye.targetX = clamp(lx / trackRange, -1, 1); eye.targetY = clamp(ly / (trackRange * 0.85), -1, 1);
        desiredPanic = 0.94; desiredStrain = 0.18; eye.targetPupilScale = 0.56;
      } else if (state.hiveProtectLevel > 0.15 && state.mouseInside) {
        const dxScreen = state.mouseX - anchorX, dyScreen = state.mouseY - anchorY;
        const lx = dxScreen * eye.cosT - dyScreen * eye.sinT, ly = dxScreen * eye.sinT + dyScreen * eye.cosT;
        const trackRange = Math.max(eye.halfW * 1.9, state.width * 0.18);
        eye.targetX = clamp(lx / trackRange, -1, 1); eye.targetY = clamp(ly / (trackRange * 0.85), -1, 1);
        desiredPanic = 0.75 + state.hiveProtectLevel * 0.25; desiredStrain = 0.14 * state.hiveProtectLevel; eye.targetPupilScale = 0.56;
      } else if (inSyncStare) {
        eye.targetX = 0; eye.targetY = 0; desiredPanic = 0.96; desiredStrain = 0.18; eye.targetPupilScale = 0.6;
      } else if (usingCursor) {
        const dxScreen = state.mouseX - anchorX, dyScreen = state.mouseY - anchorY;
        const lx = dxScreen * eye.cosT - dyScreen * eye.sinT, ly = dxScreen * eye.sinT + dyScreen * eye.cosT;
        const trackRange = Math.max(eye.halfW * 2.2, state.width * 0.22);
        eye.targetX = clamp(lx / trackRange, -1, 1); eye.targetY = clamp(ly / (trackRange * 0.85), -1, 1);
        const proximity = clamp(1 - Math.hypot(dxScreen, dyScreen) / (eye.halfW * 2.4 + 75), 0, 1);
        if (state.stillStare > 0.15) {
          // Creeping Stillness Stalk: uncanny quiet + dark wide dilated pupils locked onto frozen cursor
          desiredPanic = lerp(0.34 + proximity * 0.5, 0.22, state.stillStare);
          desiredStrain = Math.max(desiredStrain, 0.16 * state.stillStare);
          eye.targetPupilScale = lerp(0.86, 1.18, state.stillStare);
        } else {
          desiredPanic = 0.34 + proximity * 0.66 + eye.torchGlare * 0.35;
          desiredStrain = Math.max(desiredStrain, proximity * 0.22);
          eye.targetPupilScale = lerp(0.98, 0.54, clamp(proximity + eye.torchGlare * 0.6, 0, 1));
        }
      } else {
        if (now >= eye.nextSaccadeTime) pickNextEyeTarget(eye);
        eye.targetX = eye.autoTargetX; eye.targetY = eye.autoTargetY;
      }

      if (eye.isAwake && !isRogue && now >= eye.nextSpasmTime) {
        eye.spasmEndTime = Math.max(eye.spasmEndTime, now + 0.45 + fastRand() * 0.85);
        eye.nextSpasmTime = now + 2.8 + fastRand() * 5.2;
      }
      if (!isRogue && now < eye.spasmEndTime) { desiredPanic = Math.max(desiredPanic, 0.9); desiredStrain = Math.max(desiredStrain, 0.14); }

      const sr = 1 - Math.exp(-dt * 7.5);
      eye.panicLevel = lerp(eye.panicLevel, desiredPanic, sr); eye.strainWide = lerp(eye.strainWide, desiredStrain, sr);
      panicSum += eye.panicLevel;

      // Polycoria
      if (sp.polycoria && eye.isAwake) {
        if (inSyncStare || isPoked || isRogue || state.hiveProtectLevel > 0.5 || eye.panicLevel > 0.78) eye.polySplitTarget = 0.94;
        else if (now >= eye.nextPolyTime) { eye.polyHoldUntil = now + 2.6 + fastRand() * 2.8; eye.nextPolyTime = eye.polyHoldUntil + 4.5 + fastRand() * 6.5; }
        else eye.polySplitTarget = now < eye.polyHoldUntil ? 0.86 : 0.0;
        const splitTremor = eye.polySplit > 0.15 ? Math.sin(now * 26 + i * 2) * 0.06 * tremorMult : 0;
        eye.polySplit = lerp(eye.polySplit, clamp(eye.polySplitTarget + splitTremor, 0, 1), 1 - Math.exp(-dt * 3.8));
      } else eye.polySplit = 0;

      // Uncanny stepped catch-up when a Rogue Watcher stops defying you!
      if (eye.rogueLagTimer > 0) {
        eye.rogueLagTimer -= dt;
        // Quantized robotic micro-snaps catching up late
        if (Math.floor((eye.rogueLagTimer + dt) * 6) !== Math.floor(eye.rogueLagTimer * 6)) {
          eye.gazeX = lerp(eye.gazeX, eye.targetX, 0.45);
          eye.gazeY = lerp(eye.gazeY, eye.targetY, 0.45);
          eye.velX = 0; eye.velY = 0;
        }
      } else {
        const omega = (isPoked || state.hiveProtectLevel > 0.3 ? 16.0 : isRogue ? 5.5 : usingCursor ? 11.5 : 13.5) * (sp.isMain ? 1.0 : 1.12);
        const sx = smoothDamp(eye.gazeX, eye.targetX, eye.velX, omega, dt);
        const sy = smoothDamp(eye.gazeY, eye.targetY, eye.velY, omega, dt);
        eye.gazeX = clamp(sx[0], -1.05, 1.05); eye.velX = sx[1]; eye.gazeY = clamp(sy[0], -1.0, 1.0); eye.velY = sy[1];
      }

      const amp = (isRogue ? 0.008 : 0.022 + eye.panicLevel * 0.058 + (isPoked ? 0.035 : 0) + (isPinned ? 0.055 : 0)) * tremorMult * (sp.isMain ? 1.0 : 1.14);
      const env = 0.72 + 0.28 * Math.sin(now * 5.3 + i * 1.9);
      eye.tremorX = (Math.sin(now * sp.freqX + i) * 0.46 + Math.sin(now * (sp.freqX * 1.618) + 1.7) * 0.34 + Math.sin(now * (sp.freqX * 2.414) + 0.4) * 0.2) * amp * env;
      eye.tremorY = (Math.cos(now * sp.freqY + 0.9 + i) * 0.46 + Math.sin(now * (sp.freqY * 1.732) + 2.3) * 0.34 + Math.cos(now * (sp.freqY * 2.236)) * 0.2) * amp * env * 0.92;

      const lidAmp = (0.016 + eye.panicLevel * 0.046 + eye.winceAmount * 0.05 + eye.rollAmount * 0.06 + (isPinned ? 0.07 : 0)) * tremorMult;
      eye.lidTwitchUpper = (Math.sin(now * (24 + i * 3.1)) * 0.55 + Math.sin(now * (49 + i * 4.7)) * 0.45) * lidAmp;
      eye.lidTwitchLower = (Math.cos(now * (21 + i * 2.7) + 1.4) * 0.55 + Math.sin(now * (43 + i * 3.9)) * 0.45) * lidAmp;

      const sockAmp = (isRogue ? 0.15 : 0.35 + eye.panicLevel * 1.7 + (isPoked ? 1.4 : 0) + (isPinned ? 2.4 : 0)) * tremorMult * (sp.isMain ? 1.0 : 0.8);
      eye.shakeX = (Math.sin(now * 37.2 + i * 2.1) * 0.6 + Math.cos(now * 61.8 + i) * 0.4) * sockAmp;
      eye.shakeY = (Math.cos(now * 41.5 + i * 1.7) * 0.6 + Math.sin(now * 57.3 + i) * 0.4) * sockAmp;
      eye.cx = anchorX + eye.shakeX; eye.cy = anchorY + eye.shakeY;

      const pupilFlutter = (Math.sin(now * (19 + i * 2.3)) * 0.04 + Math.cos(now * (33 + i * 3.7)) * 0.025) * tremorMult - state.heartPulse * 0.065;
      eye.pupilScale = lerp(eye.pupilScale, clamp(eye.targetPupilScale + pupilFlutter, 0.48, 1.24), 1 - Math.exp(-dt * 11));

      eye.effGazeX = clamp(eye.gazeX + eye.tremorX, -1.12, 1.12); eye.effGazeY = clamp(eye.gazeY + eye.tremorY, -1.05, 1.05);
      const closeFactor = (isRogue || isPinned) ? 0 : clamp(Math.max(eye.blinkAmount, eye.winceAmount), 0, 0.96);
      eye.openFactor = clamp(eye.peelAmount * (1 - closeFactor), 0, 1);
      eye.gazeLidShiftY = eye.effGazeY * eye.openHalfH * 0.14;

      const glareSquint = !isPoked && state.hiveProtectLevel > 0.2 ? 1 - state.hiveProtectLevel * 0.14 : 1;
      const strainMul = (1 + eye.strainWide) * glareSquint;
      eye.upperArchH = eye.openHalfH * (sp.upperMul * strainMul - eye.effGazeY * 0.09 + eye.lidTwitchUpper);
      eye.lowerArchH = eye.openHalfH * (sp.lowerMul * strainMul + eye.effGazeY * 0.09 + eye.lidTwitchLower);

      // Ocular Roll Seizure rolls iris & pupil violently UPWARD behind the upper lid!
      eye.irisLocalX = eye.effGazeX * eye.halfW * 0.48;
      eye.irisLocalY = eye.effGazeY * eye.openHalfH * 0.44 - eye.openHalfH * 1.48 * eye.rollAmount;

      eye.eyeballR = eye.halfW * 0.98; eye.invEyeballR = 1 / eye.eyeballR;
      eye.necroticOuterR = eye.openHalfH * sp.necroticRatio; eye.irisOuterR = eye.openHalfH * sp.irisRatio;
      eye.pupilR = Math.max(state.cellW * 0.56, eye.irisOuterR * 0.43 * eye.pupilScale);

      // Update sub-conjunctival writhing crawler AFTER irisLocal is computed
      updateEyeCrawler(eye, dt);

      const gazeMag = clamp(Math.hypot(eye.effGazeX, eye.effGazeY), 0, 1), gazeAngle = Math.atan2(eye.effGazeY, eye.effGazeX);
      eye.cosG = Math.cos(-gazeAngle); eye.sinG = Math.sin(-gazeAngle); eye.foreshorten = 1 + gazeMag * gazeMag * 0.25;

      const boundR = Math.hypot(eye.halfW * 1.48, eye.openHalfH * 1.9);
      eye.minX = eye.cx - boundR; eye.maxX = eye.cx + boundR; eye.minY = eye.cy - boundR; eye.maxY = eye.cy + boundR;
      const r0 = Math.max(0, Math.floor(eye.minY / state.cellH)), r1 = Math.min(state.rows - 1, Math.ceil(eye.maxY / state.cellH));
      for (let r = r0; r <= r1; r++) state.rowEyes[r].push(eye);
    }

    updateDrops(dt, openEyesList, openCount > 0 ? panicSum / openCount : 0);

    if (openCount > 0 && !state.glitchActive && now >= state.nextGlitchTime) {
      state.glitchActive = true;
      state.glitchRow = Math.floor(state.rows * 0.5) + Math.floor((fastRand() - 0.5) * 2 * Math.max(10, Math.floor(state.rows * 0.42)));
      state.glitchBand = 1 + Math.floor(fastRand() * 2); state.glitchEndTime = now + 0.045 + fastRand() * 0.08;
      if (!state.whisperActive && fastRand() < 0.38) triggerSubliminalWhisper(WHISPERS_AMBIENT, state.glitchRow);
    } else if (state.glitchActive && now >= state.glitchEndTime) {
      state.glitchActive = false; state.nextGlitchTime = now + (inSyncStare ? 0.55 + fastRand() * 0.85 : 1.9 + fastRand() * 3.0);
    }

    if (now - state.lastTelemetryUpdate > 0.08) {
      state.lastTelemetryUpdate = now;
      // Quietly ticks past 25 (e.g. 26/25, 27/25) whenever Mitosis/Budding eyes hatch open!
      const zoomTag = Math.abs(state.zoom - 1.0) > 0.04 ? ` · ${state.zoom.toFixed(1)}×` : '';
      countLabelEl.textContent = `${String(openCount).padStart(2, '0')}/${BASE_EYE_COUNT}${zoomTag}`;
      let label = 'DORMANT';
      if (pinningEyeIdx >= 0) label = 'LET GO';
      else if (state.pressSwell > 0.12) label = 'RUPTURING';
      else if (state.waveActive) label = 'SHOCKWAVE';
      else if (state.isDragging || now < state.woundUntil - 1.6) label = 'BLEEDING';
      else if (pokedIdx >= 0) label = eyes[pokedIdx].pokeHold > 0.5 ? "DON'T TOUCH" : 'IT HURTS';
      else if (now < state.returnBannerUntil) label = 'YOU CAME BACK';
      else if (state.zoom > 1.32) label = 'TOO CLOSE';
      else if (state.stillStare > 0.42) label = "DON'T MOVE";
      else if (openCount > BASE_EYE_COUNT) label = 'MULTIPLYING';
      else if (openCount > 0 && openCount < BASE_EYE_COUNT) label = 'AWAKENING';
      else if (openCount >= BASE_EYE_COUNT) {
        if (inSyncStare) label = 'ALL LOCKED';
        else if (state.torchMode) label = 'IN THE DARK';
        else if (usingCursor) label = 'FIXATED';
        else label = 'WATCHING';
      }
      stateLabelEl.textContent = label;
    }
  }

  const evalOut = {
    hit: false, insideEye: false, isRim: false, isIrisGlow: false,
    r: 0, g: 0, b: 0, alpha: 0, lum: 0, flipMul: 0.8, forceBit: -1, panic: 0,
  };

  function evaluateEye(eye, px, py, c, r, pal, heartPulse) {
    evalOut.hit = false; evalOut.insideEye = false; evalOut.isRim = false; evalOut.isIrisGlow = false;
    const sp = eye.spec, rawDx = px - eye.cx, rawDy = py - eye.cy;
    const lx = rawDx * eye.cosT - rawDy * eye.sinT, ly = rawDx * eye.sinT + rawDy * eye.cosT;
    const nx = lx * eye.invHalfW, absNx = nx < 0 ? -nx : nx;
    if (absNx > 1.5 || (ly < 0 ? -ly : ly) > eye.openHalfH * 2.0) return evalOut;

    let insideEye = false, upperLidY = 0, lowerLidY = 0, lidDist = 9999, isUpperSide = ly < 0, arch = 0;

    if (absNx <= 1.12) {
      const clampedNx = absNx > 1 ? 1 : absNx;
      arch = Math.pow(Math.cos(clampedNx * 1.5707963), sp.archExp);
      const organicWave = Math.sin(nx * sp.waveFreq + sp.wavePhase) * sp.waveAmp + Math.cos(nx * (sp.waveFreq * 1.75) - sp.wavePhase) * (sp.waveAmp * 0.45);
      const asym = 1 + nx * sp.asym * (1 - clampedNx);
      const closedY = eye.openHalfH * 0.08 * arch + eye.gazeLidShiftY * 0.25;
      const openUpper = -eye.upperArchH * arch * (asym + organicWave) + eye.gazeLidShiftY * arch;
      const openLower = eye.lowerArchH * arch * (2 - asym - organicWave * 0.85) + eye.gazeLidShiftY * arch * 0.5;
      upperLidY = closedY + (openUpper - closedY) * eye.openFactor;
      lowerLidY = closedY + (openLower - closedY) * eye.openFactor;
      insideEye = absNx <= 1.0 && ly >= upperLidY && ly <= lowerLidY && eye.openFactor > 0.035;
      const distTop = ly > upperLidY ? ly - upperLidY : upperLidY - ly;
      const distBot = ly > lowerLidY ? ly - lowerLidY : lowerLidY - ly;
      isUpperSide = distTop <= distBot;
      lidDist = distTop < distBot ? distTop : distBot;
    }

    const cellH = state.cellH, scleraLut = pal.scleraLut, irisLut = pal.irisLut, veinLut = pal.veinLut, socketLut = pal.socketLut, emerge = eye.emergeAlpha;
    let cr = 0, cg = 0, cb = 0, lum = 0, flipMul = 0.8 + eye.panicLevel * 0.7, forceBit = -1;
    const veinHeartBoost = pal.veinStrength * (1.0 + heartPulse * 0.36 + eye.irritation * 0.75 + eye.rollAmount * 0.4);

    if (insideEye) {
      const dx = lx - eye.irisLocalX, dy = ly - eye.irisLocalY;
      const rx = dx * eye.cosG - dy * eye.sinG, ry = dx * eye.sinG + dy * eye.cosG;
      const fx = rx * eye.foreshorten, distIris = Math.sqrt(fx * fx + ry * ry), angle = Math.atan2(dy, dx);

      const ldx = (lx + eye.halfW * 0.16) * (eye.invHalfW * 0.926), ldy = (ly + eye.openHalfH * 0.22) * (eye.invOpenHalfH * 0.82);
      const sphereShade = clamp(1.0 - (ldx * ldx + ldy * ldy) * 0.66, 0.18, 1.0);

      const distFromTop = ly - upperLidY, distFromBot = lowerLidY - ly, aoScale = sp.isMain ? 1.0 : 0.66;
      const topShadow = smoothstep(0, cellH * 2.8 * aoScale, distFromTop), botShadow = smoothstep(0, cellH * 2.1 * aoScale, distFromBot);
      const lidAO = (0.26 + 0.74 * topShadow) * (0.46 + 0.54 * botShadow);

      const raggedNoise = Math.sin(angle * 7 + sp.wavePhase) * 0.14 + Math.sin(angle * 15 - 1.1) * 0.1 + Math.cos(angle * 27 + state.elapsed * 2.0) * 0.06;
      const localNecroticR = eye.necroticOuterR * (1 + raggedNoise);

      const rawU = fx * eye.invEyeballR, rawV = ry * eye.invEyeballR;
      const veinU = rawU * eye.cosV - rawV * eye.sinV, veinV = rawU * eye.sinV + rawV * eye.cosV;
      const vMapIdx = sampleVeinIdx(veinU, veinV);
      const veinVal = vMapIdx >= 0 ? veinMap[vMapIdx] : 0, veinCap = vMapIdx >= 0 ? veinDepthMap[vMapIdx] : 0.5;
      const inCaruncle = nx * sp.caruncleSide > 0.76 && (ly < 0 ? -ly : ly) < eye.openHalfH * 0.36;

      let inPupil = false, pupilNorm = 1;
      const polySplit = eye.polySplit;
      if (polySplit > 0.06) {
        const sep = eye.irisOuterR * 0.34 * polySplit, pxOff = eye.cosP * sep, pyOff = eye.sinP * sep;
        const rSub = eye.pupilR * lerp(1.0, 0.66, polySplit);
        const d1 = Math.sqrt((fx - pxOff) * (fx - pxOff) + (ry - pyOff) * (ry - pyOff));
        const d2 = Math.sqrt((fx + pxOff) * (fx + pxOff) + (ry + pyOff) * (ry + pyOff));
        const dMin = d1 < d2 ? d1 : d2;
        if (dMin < rSub) { inPupil = true; pupilNorm = dMin / rSub; }
      } else if (distIris < eye.pupilR) { inPupil = true; pupilNorm = distIris / eye.pupilR; }

      if (inCaruncle && pal.veinStrength > 0) {
        const cStr = smoothstep(0.76, 0.96, nx * sp.caruncleSide);
        const wetGlint = cStr > 0.45 && cStr < 0.72 && distFromTop < cellH * 2.6 ? 0.25 : 0;
        const vIdx = ((clamp(0.32 + cStr * 0.48 * sphereShade + wetGlint + heartPulse * 0.12, 0, 1) * 255) | 0) * 3;
        cr = veinLut[vIdx]; cg = veinLut[vIdx + 1]; cb = veinLut[vIdx + 2]; lum = 0.38 + cStr * 0.36 + wetGlint; flipMul = 2.0;
      } else if (inPupil) {
        const lip = smoothstep(0.64, 1.0, pupilNorm);
        cr = (5 + 56 * lip) | 0; cg = (4 + 3 * lip) | 0; cb = (7 + 6 * lip) | 0; lum = 0.045 + lip * 0.16; flipMul = 1.6; forceBit = 0;
      } else if (distIris < eye.irisOuterR) {
        flipMul = 4.4 + eye.panicLevel * 3.0;
        const iNorm = clamp((distIris - eye.pupilR * (1 - polySplit * 0.35)) / Math.max(eye.irisOuterR - eye.pupilR * 0.65, 1), 0, 1);
        const dRing = (iNorm - 0.42) * 3.2, ringPeak = Math.exp(-dRing * dRing);
        const septumGlow = polySplit > 0.35 && distIris < eye.pupilR * 0.9 ? 0.58 * polySplit : 0;
        const crypts = 0.56 + 0.22 * Math.sin(angle * 18 + Math.sin(iNorm * 7) * 1.1) + 0.14 * Math.cos(angle * 39 - state.elapsed * 0.85) + 0.08 * Math.sin(angle * 61 + iNorm * 9);
        const irisT = clamp((0.14 + Math.max(ringPeak * 0.86 * crypts, septumGlow) + heartPulse * 0.14 + state.hiveProtectLevel * 0.14) * (0.64 + 0.36 * lidAO), 0, 1);
        const lutIdx = ((irisT * 255) | 0) * 3;
        cr = irisLut[lutIdx]; cg = irisLut[lutIdx + 1]; cb = irisLut[lutIdx + 2]; lum = 0.28 + irisT * 0.72;
        evalOut.isIrisGlow = true;
      } else if (distIris < localNecroticR) {
        flipMul = 2.5;
        const smudge = 1 - smoothstep(0.05, 1.0, (distIris - eye.irisOuterR) / Math.max(localNecroticR - eye.irisOuterR, 1));
        const scleraT = clamp(0.8 * sphereShade * lidAO, 0.08, 0.92), sIdx = ((scleraT * 255) | 0) * 3, blend = smudge * 0.94;
        cr = lerp(scleraLut[sIdx], lerp(28, 6, smudge), blend) | 0; cg = lerp(scleraLut[sIdx + 1], lerp(16, 4, smudge), blend) | 0; cb = lerp(scleraLut[sIdx + 2], lerp(21, 7, smudge), blend) | 0;
        lum = lerp(scleraT, 0.07, blend);
        if (veinVal > 0.11 && veinHeartBoost > 0) {
          const vMix = clamp(smoothstep(0.11, 0.66, veinVal) * (1 - smudge * 0.62) * veinHeartBoost, 0, 0.96);
          const vIdx = ((clamp(0.18 + veinCap * 0.55 + sphereShade * 0.2 + heartPulse * 0.14, 0, 1) * 255) | 0) * 3;
          cr = lerp(cr, veinLut[vIdx], vMix) | 0; cg = lerp(cg, veinLut[vIdx + 1], vMix) | 0; cb = lerp(cb, veinLut[vIdx + 2], vMix) | 0;
          if (0.28 * vMix > lum) lum = 0.28 * vMix;
        }
        if (smudge > 0.56) forceBit = 0;
      } else {
        flipMul = 1.0 + eye.panicLevel * 1.2;
        const scleraT = clamp(0.84 * sphereShade * lidAO * (0.93 + 0.07 * Math.sin(veinU * 22) * Math.cos(veinV * 22)), 0.08, 0.94);
        const sIdx = ((scleraT * 255) | 0) * 3;
        cr = scleraLut[sIdx]; cg = scleraLut[sIdx + 1]; cb = scleraLut[sIdx + 2]; lum = scleraT;

        const flushAmt = clamp((smoothstep(0.6, 1.0, absNx) * 0.6 + ((1 - topShadow) * 0.36 + (1 - botShadow) * 0.36) * 0.45 + eye.irritation * 0.42) * veinHeartBoost, 0, 0.88);
        if (flushAmt > 0.02) {
          const fIdx = ((clamp(0.18 + scleraT * 0.46 + heartPulse * 0.12 + eye.irritation * 0.16, 0, 1) * 255) | 0) * 3;
          cr = lerp(cr, veinLut[fIdx], flushAmt) | 0; cg = lerp(cg, veinLut[fIdx + 1], flushAmt) | 0; cb = lerp(cb, veinLut[fIdx + 2], flushAmt) | 0;
        }
        if (veinVal > 0.08 && veinHeartBoost > 0) {
          const vMask = clamp(smoothstep(0.08, 0.56, veinVal) * veinHeartBoost, 0, 0.98);
          const veinTone = clamp(0.12 + veinCap * 0.44 + sphereShade * lidAO * 0.36 + heartPulse * 0.18, 0, 1);
          const vIdx = ((veinTone * 255) | 0) * 3;
          cr = lerp(cr, veinLut[vIdx], vMask) | 0; cg = lerp(cg, veinLut[vIdx + 1], vMask) | 0; cb = lerp(cb, veinLut[vIdx + 2], vMask) | 0;
          lum = lerp(lum, 0.45 + veinTone * 0.38, vMask * 0.68); flipMul = 2.4;
        }

        // ---- Sub-Conjunctival Crawler Writhing Beneath the Pale Sclera! ----
        if (eye.crawlActive) {
          let minD2 = 1e9;
          const cxArr = eye.crawlX, cyArr = eye.crawlY;
          for (let s = 0; s < 6; s++) {
            const cdx = lx - cxArr[s], cdy = ly - cyArr[s];
            const d2 = cdx * cdx + cdy * cdy;
            if (d2 < minD2) minD2 = d2;
          }
          const wormR = cellH * (sp.isMain ? 1.15 : 0.9);
          if (minD2 < wormR * wormR) {
            const wMask = 1 - Math.sqrt(minD2) / wormR;
            // Bruised dark arterial-charcoal writhing silhouette underneath the translucent sclera!
            cr = lerp(cr, 42, wMask * 0.88) | 0;
            cg = lerp(cg, 8, wMask * 0.92) | 0;
            cb = lerp(cb, 12, wMask * 0.9) | 0;
            lum = lerp(lum, 0.28, wMask * 0.72);
            flipMul = 5.0;
            forceBit = 0;
          }
        }
      }

      const glintNx = (lx + eye.halfW * 0.18) * (eye.invHalfW * 2.27), glintMaxH = cellH * (sp.isMain ? 2.5 : 1.75);
      if (glintNx > -1.0 && glintNx < 1.0 && distFromTop > cellH * 0.22 && distFromTop < glintMaxH) {
        const halfH = glintMaxH * 0.5, dH = distFromTop - halfH;
        const glintCore = (1 - glintNx * glintNx) * (1 - (dH < 0 ? -dH : dH) / halfH);
        if (glintCore > 0.14) {
          const gStr = smoothstep(0.14, 0.84, glintCore);
          cr = lerp(cr, 255, gStr) | 0; cg = lerp(cg, 248, gStr * 0.96) | 0; cb = lerp(cb, 245, gStr * 0.92) | 0;
          if (0.85 + gStr * 0.15 > lum) lum = 0.85 + gStr * 0.15; if (gStr > 0.45) forceBit = 1;
        }
      }

      const g2x = dx + eye.irisOuterR * 0.42, g2y = dy + eye.irisOuterR * 0.38;
      const g2R = Math.max(state.cellW * 0.72, eye.irisOuterR * 0.22), g2Dist2 = g2x * g2x + g2y * g2y;
      if (g2Dist2 < g2R * g2R) {
        const g2Str = 1 - Math.sqrt(g2Dist2) / g2R;
        cr = lerp(cr, 255, g2Str) | 0; cg = lerp(cg, 252, g2Str) | 0; cb = lerp(cb, 250, g2Str) | 0;
        if (0.9 > lum) lum = 0.92; forceBit = 1;
      }

      if (distFromBot < cellH * (0.95 + eye.irritation * 0.55) && absNx < 0.8) {
        const tearStr = (1 - distFromBot / (cellH * (0.95 + eye.irritation * 0.55))) * (1 - absNx * 0.82) * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(nx * 11.0 + state.elapsed * 0.6)));
        if (tearStr > 0.2) {
          cr = lerp(cr, 242, tearStr * 0.76) | 0; cg = lerp(cg, 204, tearStr * 0.66) | 0; cb = lerp(cb, 208, tearStr * 0.66) | 0;
          if (0.78 > lum) lum = 0.78; if (tearStr > 0.5) forceBit = 1;
        }
      }

      evalOut.hit = true; evalOut.insideEye = true;
    } else {
      const waterlineThick = cellH * (sp.isMain ? 0.68 : 0.52), rimThick = cellH * (sp.isMain ? 1.85 : 1.35);
      if (absNx <= 1.04 && lidDist < waterlineThick && eye.openFactor > 0.12 && pal.veinStrength > 0) {
        const wT = 1 - lidDist / waterlineThick, wetSpec = Math.sin(nx * 14.0 + sp.wavePhase) > 0.62 ? 0.3 : 0;
        const vIdx = ((clamp(0.42 + wT * 0.4 + wetSpec + heartPulse * 0.1 + eye.irritation * 0.18, 0, 1) * 255) | 0) * 3;
        cr = veinLut[vIdx]; cg = veinLut[vIdx + 1]; cb = veinLut[vIdx + 2]; lum = 0.54 + wT * 0.34 + wetSpec * 0.2;
        flipMul = 2.0 + eye.panicLevel; if (wetSpec > 0) forceBit = 1;
        evalOut.hit = true; evalOut.isRim = true;
      } else if (absNx <= 1.08 && lidDist < rimThick) {
        const rimT = 1 - (lidDist - waterlineThick * 0.5) / rimThick, dRim = (rimT - 0.52) * 3.4;
        const rimHighlight = Math.exp(-dRim * dRim);
        const upperSheen = isUpperSide ? smoothstep(0.16, 0.96, 1 - Math.abs(nx + 0.06) * 1.35) * 0.42 : 0;
        const tone = clamp((0.16 + rimHighlight * 0.54 + upperSheen) * (0.38 + 0.62 * clamp(rimT, 0, 1)) * (eye.openFactor < 0.15 ? 0.72 : 1.0), 0, 1);
        const sIdx = ((tone * 255) | 0) * 3, mono = (22 + 196 * tone) | 0;
        const fleshMix = clamp(pal.fleshStrength + smoothstep(0.58, 1.04, absNx) * 0.4 + heartPulse * 0.12 + eye.irritation * 0.3 + (eye.isBud ? 0.35 : 0), 0, 1);
        cr = lerp(mono, socketLut[sIdx], fleshMix) | 0; cg = lerp(mono, socketLut[sIdx + 1], fleshMix) | 0; cb = lerp(mono + 4, socketLut[sIdx + 2], fleshMix) | 0;
        lum = tone * 0.9; flipMul = 1.6 + eye.panicLevel;
        evalOut.hit = true; evalOut.isRim = true;
      } else {
        const sx = lx * (eye.invHalfW * 0.68), sy = ly * (eye.invOpenHalfH * 0.53), sockNorm = Math.sqrt(sx * sx + sy * sy);
        let creaseHit = 0;
        if (absNx <= 1.06 && ly < 0) {
          const upperFoldY = upperLidY - cellH * (sp.isMain ? 2.6 : 1.85) * (0.45 + 0.55 * arch);
          const dFold = ly > upperFoldY ? ly - upperFoldY : upperFoldY - ly;
          if (dFold < cellH * 0.9) creaseHit = (1 - dFold / (cellH * 0.9)) * 0.46 * (0.4 + 0.6 * arch);
        }
        let crowFeet = 0;
        if (absNx > 0.88 && absNx < 1.44 && (ly < 0 ? -ly : ly) < eye.openHalfH * 0.85) {
          const fan = Math.sin(Math.atan2(ly, (absNx - 0.86) * eye.halfW) * 9.0 + sp.wavePhase);
          if (fan > 0.55) crowFeet = (fan - 0.55) * 0.72 * (1 - smoothstep(0.88, 1.44, absNx));
        }
        if (sockNorm < 1.1 || creaseHit > 0.08 || crowFeet > 0.08) {
          const falloff = Math.pow(clamp(1 - sockNorm * 0.91, 0, 1), 1.55);
          const ridge = smoothstep(-0.1, 0.86, Math.sin(sockNorm * 15.0 + Math.sin(nx * 5.0 + sp.wavePhase) * 1.1));
          const combined = Math.max(ridge * falloff * 0.44, creaseHit, crowFeet);
          if (combined > 0.1 && (creaseHit > 0.14 || crowFeet > 0.12 || state.cellNoise[r * state.cols + c] > 0.22)) {
            const tone = clamp(combined * 1.15, 0, 0.68), sIdx = ((tone * 255) | 0) * 3, mono = (18 + 116 * tone) | 0;
            cr = lerp(mono, socketLut[sIdx], pal.fleshStrength) | 0; cg = lerp(mono, socketLut[sIdx + 1], pal.fleshStrength) | 0; cb = lerp(mono + 3, socketLut[sIdx + 2], pal.fleshStrength) | 0;
            lum = tone * 0.72; evalOut.hit = true;
          }
        }
      }
    }

    evalOut.r = (cr * emerge) | 0; evalOut.g = (cg * emerge) | 0; evalOut.b = (cb * emerge) | 0;
    evalOut.lum = lum * emerge; evalOut.alpha = clamp(evalOut.lum * 1.28, 0, 1);
    evalOut.flipMul = flipMul; evalOut.forceBit = forceBit; evalOut.panic = eye.panicLevel;
    return evalOut;
  }

  function blitGlyph(glyph, x0, y0, r, g, b, alphaByte, bufW, bufH) {
    const len = glyph.len, dxArr = glyph.dx, dyArr = glyph.dy, covArr = glyph.cov;
    const rgbPacked = IS_LITTLE_ENDIAN
      ? ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)
      : ((r & 255) << 24) | ((g & 255) << 16) | ((b & 255) << 8);
    if (IS_LITTLE_ENDIAN) {
      for (let k = 0; k < len; k++) {
        const px = x0 + dxArr[k], py = y0 + dyArr[k];
        if (px < 0 || px >= bufW || py < 0 || py >= bufH) continue;
        const fa = (covArr[k] * alphaByte) >> 8;
        if (fa > 10) pixels32[py * bufW + px] = (fa << 24) | rgbPacked;
      }
    } else {
      for (let k = 0; k < len; k++) {
        const px = x0 + dxArr[k], py = y0 + dyArr[k];
        if (px < 0 || px >= bufW || py < 0 || py >= bufH) continue;
        const fa = (covArr[k] * alphaByte) >> 8;
        if (fa > 10) pixels32[py * bufW + px] = rgbPacked | (fa & 255);
      }
    }
  }

  function render(dt) {
    const {
      width, height, cols, rows, cellW, cellH,
      bits, bitPhase, bitSpeed, cellNoise,
      slabBase, slabRedBoost, slabPhase, elapsed,
      heartPulse, roomLight, darkBreath, torchMode, torchX, torchY, torchRadius,
    } = state;
    if (!pixels32) return;

    const pal = PALETTES[state.paletteIndex], tremorMult = TREMOR_LEVELS[state.tremorIndex].mult;

    ctx.fillStyle = '#020203'; ctx.fillRect(0, 0, width, height);

    let wallWakeSum = 0;
    for (let i = 0; i < BASE_EYE_COUNT; i++) wallWakeSum += eyes[i].emergeAlpha;
    const wallWakeRatio = wallWakeSum / BASE_EYE_COUNT;

    if (wallWakeRatio > 0.01) {
      if (torchMode) {
        // Handheld flashlight beam glow centered at cursor!
        const beamR = torchRadius * 1.15;
        const tGrad = ctx.createRadialGradient(torchX, torchY, beamR * 0.05, torchX, torchY, beamR);
        tGrad.addColorStop(0, `rgba(255, 240, 232, ${(0.075 * roomLight).toFixed(3)})`);
        tGrad.addColorStop(0.45, `rgba(${pal.glowRgb}, ${(0.09 * roomLight).toFixed(3)})`);
        tGrad.addColorStop(1, 'rgba(2, 2, 3, 0)');
        ctx.fillStyle = tGrad; ctx.fillRect(0, 0, width, height);
      } else {
        const cx = width * 0.5, cy = height * 0.5;
        const glowR = Math.max(width, height) * (0.24 + wallWakeRatio * 0.34 - darkBreath * 0.06 + heartPulse * 0.05);
        const glowA = pal.glowAlpha * (0.42 + wallWakeRatio * 0.72 + heartPulse * 0.58 + state.hiveProtectLevel * 0.35) * (0.45 + 0.55 * roomLight);
        const bgGrad = ctx.createRadialGradient(cx, cy, glowR * 0.04, cx, cy, glowR);
        bgGrad.addColorStop(0, `rgba(${pal.glowRgb}, ${glowA.toFixed(3)})`);
        bgGrad.addColorStop(0.52, `rgba(${pal.glowRgb}, ${(glowA * 0.3).toFixed(3)})`);
        bgGrad.addColorStop(1, 'rgba(2, 2, 3, 0)');
        ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, width, height);
      }
    }

    pixels32.fill(0);
    const veinLut = pal.veinLut, socketLut = pal.socketLut;
    const slabRevealMax = clamp(wallWakeRatio * 1.28, 0, 1), breathTime = elapsed * 0.95;
    const cx = width * 0.5, cy = height * 0.5, darkTightness = 0.25 + darkBreath * 0.38;
    const invHalfW = 1 / (width * 0.54), invHalfH = 1 / (height * 0.54);
    const invTorchR2 = 1 / (torchRadius * torchRadius);

    const wActive = state.whisperActive, wRow = state.whisperRow, wCol = state.whisperCol, wText = state.whisperText, wLen = wText.length;
    const wEnv = wActive ? Math.sin(clamp((elapsed - state.whisperStart) / Math.max(state.whisperEnd - state.whisperStart, 0.05), 0, 1) * Math.PI) : 0;
    const scarField = state.scarField, hasScars = state.activeScars.length > 0;
    const waveActive = state.waveActive, waveX = state.waveX, waveY = state.waveY, waveR = state.waveRadius, waveThick = 34;
    const pressSwell = state.pressSwell, swellX = state.pointerDownX, swellY = state.pointerDownY, swellR = 26 + pressSwell * 22;

    for (let r = 0; r < rows; r++) {
      const y0 = r * cellH, py = y0 + cellH * 0.5, rowBucket = state.rowEyes[r], bucketLen = rowBucket.length;
      const isGlitchRow = state.glitchActive && r >= state.glitchRow && r < state.glitchRow + state.glitchBand;
      const isWhisperRow = wActive && r === wRow;
      const rowOff = r * cols, glitchOffsetX = isGlitchRow ? Math.round(Math.sin(elapsed * 110 + r) * 4) : 0;
      const nyScreen = (py - cy) * invHalfH, ny2 = nyScreen * nyScreen;
      const tdy = py - torchY, tdy2 = tdy * tdy;
      const wdy = py - waveY, wdy2 = wdy * wdy;
      const sdy = py - swellY, sdy2 = sdy * sdy;

      for (let c = 0; c < cols; c++) {
        const idx = rowOff + c, x0 = c * cellW, px = x0 + cellW * 0.5;
        let bestPriority = 0, isIrisGlow = false, cr = 0, cg = 0, cb = 0, lum = 0, alpha = 0, flipMul = 0.65, forceBit = -1, cellPanic = 0.35;

        for (let i = 0; i < bucketLen; i++) {
          const eye = rowBucket[i];
          if (px < eye.minX || px > eye.maxX) continue;
          const res = evaluateEye(eye, px, py, c, r, pal, heartPulse);
          if (!res.hit) continue;
          const priority = res.insideEye ? 3 : res.isRim ? 2 : 1;
          if (priority > bestPriority) {
            bestPriority = priority; isIrisGlow = res.isIrisGlow;
            cr = res.r; cg = res.g; cb = res.b; lum = res.lum; alpha = res.alpha;
            flipMul = res.flipMul; forceBit = res.forceBit; cellPanic = res.panic;
            if (priority === 3) break;
          } else if (priority === bestPriority && res.lum > lum) {
            isIrisGlow = res.isIrisGlow;
            cr = res.r; cg = res.g; cb = res.b; lum = res.lum; alpha = res.alpha;
            flipMul = Math.max(flipMul, res.flipMul); forceBit = res.forceBit; cellPanic = Math.max(cellPanic, res.panic);
          }
        }

        if (bestPriority === 0) {
          if (slabRevealMax > 0.02) {
            const baseTone = slabBase[idx];
            if (baseTone > 0) {
              const redBoost = slabRedBoost[idx];
              const tone = baseTone * (0.78 + 0.22 * Math.sin(breathTime + slabPhase[idx])) * slabRevealMax * (1 + heartPulse * (0.22 + redBoost * 0.65));
              if (tone > 0.032) {
                const sIdx = ((clamp(tone * 1.48, 0, 1) * 255) | 0) * 3, mono = (16 + 96 * tone * 1.8) | 0;
                const tintMix = clamp(pal.slabTint + redBoost * (0.45 + heartPulse * 0.4) * pal.veinStrength, 0, 1);
                cr = lerp(mono, socketLut[sIdx], tintMix) | 0; cg = lerp(mono, socketLut[sIdx + 1], tintMix) | 0; cb = lerp(mono + 2, socketLut[sIdx + 2], tintMix) | 0;
                lum = tone; alpha = clamp(tone * 1.42, 0.04, 0.54); flipMul = 0.35;
              }
            }
          } else if (cellNoise[idx] < 0.035 && (c + r) % 3 === 0) {
            lum = 0.05; cr = 62; cg = 58; cb = 64; alpha = 0.08 * (0.5 + 0.5 * Math.sin(elapsed * 1.4 + idx)); flipMul = 0.25;
          }
        }

        // ---- Interactive Bleeding Slash Wound on Colonial Flesh Wall ----
        if (hasScars && bestPriority < 3) {
          const sv = scarField[idx];
          if (sv > 0.04) {
            const pulseS = sv * (0.85 + 0.15 * Math.sin(elapsed * 12 + idx));
            const vIdx = ((clamp(0.32 + pulseS * 0.64 + heartPulse * 0.16, 0, 1) * 255) | 0) * 3;
            const wMix = bestPriority === 0 ? 1.0 : clamp(pulseS * 0.75, 0, 0.8);
            cr = lerp(cr, veinLut[vIdx], wMix) | 0;
            cg = lerp(cg, veinLut[vIdx + 1], wMix) | 0;
            cb = lerp(cb, veinLut[vIdx + 2], wMix) | 0;
            lum = Math.max(lum, pulseS * 0.85);
            alpha = Math.max(alpha, clamp(pulseS * 0.96, 0.14, 0.96));
            flipMul = Math.max(flipMul, 6.5);
            isIrisGlow = true;
            if (sv > 0.82) forceBit = 1;
          }
        }

        // ---- Interactive Hold-to-Rupture Swelling Crevice ----
        if (pressSwell > 0.05 && bestPriority < 3 && sdy2 < swellR * swellR) {
          const sdx = px - swellX, sd2 = sdx * sdx + sdy2;
          if (sd2 < swellR * swellR) {
            const dNorm = Math.sqrt(sd2) / swellR;
            const ring = Math.exp(-Math.pow((dNorm - 0.55) * 4.0, 2)) * pressSwell;
            const slit = Math.abs(sdy) < cellH * (0.9 + pressSwell * 1.2) && Math.abs(sdx) < swellR * 0.72 ? pressSwell * 0.9 : 0;
            const sw = Math.max(ring, slit);
            if (sw > 0.14) {
              const vIdx = ((clamp(0.45 + sw * 0.52, 0, 1) * 255) | 0) * 3;
              cr = lerp(cr, veinLut[vIdx], clamp(sw, 0, 0.95)) | 0;
              cg = lerp(cg, veinLut[vIdx + 1], clamp(sw, 0, 0.95)) | 0;
              cb = lerp(cb, veinLut[vIdx + 2], clamp(sw, 0, 0.95)) | 0;
              lum = Math.max(lum, sw * 0.9);
              alpha = Math.max(alpha, clamp(sw, 0.2, 0.96));
              flipMul = Math.max(flipMul, 7.5);
              isIrisGlow = true;
            }
          }
        }

        // ---- Interactive Double-Click Trauma Shockwave Ring ----
        let waveShiftX = 0;
        if (waveActive) {
          const wdx = px - waveX;
          const distW = Math.sqrt(wdx * wdx + wdy2);
          const diffW = Math.abs(distW - waveR);
          if (diffW < waveThick) {
            const wStr = (1 - diffW / waveThick) * clamp(1 - waveR / state.waveMaxRadius, 0.18, 1);
            const vIdx = ((clamp(0.55 + wStr * 0.42, 0, 1) * 255) | 0) * 3;
            cr = lerp(cr, veinLut[vIdx], wStr * 0.85) | 0;
            cg = lerp(cg, veinLut[vIdx + 1], wStr * 0.85) | 0;
            cb = lerp(cb, veinLut[vIdx + 2], wStr * 0.85) | 0;
            lum = Math.max(lum, wStr * 0.65);
            alpha = Math.max(alpha, wStr * 0.75);
            flipMul = Math.max(flipMul, 8.5);
            waveShiftX = Math.round((wdx / Math.max(distW, 1)) * wStr * 3.5);
            isIrisGlow = true;
          }
        }

        let whisperGlyph = null;
        if (isWhisperRow && c >= wCol && c < wCol + wLen) {
          const ch = wText[c - wCol];
          if (ch !== ' ' && charGlyphs[ch]) {
            whisperGlyph = charGlyphs[ch];
            const vIdx = ((clamp(0.72 + wEnv * 0.24, 0, 1) * 255) | 0) * 3;
            cr = lerp(248, veinLut[vIdx], 0.68) | 0; cg = lerp(240, veinLut[vIdx + 1], 0.68) | 0; cb = lerp(240, veinLut[vIdx + 2], 0.68) | 0;
            lum = Math.max(lum, 0.78 * wEnv); alpha = Math.max(alpha, 0.92 * wEnv); isIrisGlow = true;
          }
        }

        if (isGlitchRow && lum > 0.045) {
          const gIdx = ((clamp(0.45 + lum * 0.5, 0, 1) * 255) | 0) * 3;
          cr = lerp(cr, veinLut[gIdx], 0.84) | 0; cg = lerp(cg, veinLut[gIdx + 1], 0.84) | 0; cb = lerp(cb, veinLut[gIdx + 2], 0.84) | 0;
          alpha = clamp(alpha + 0.32, 0.18, 1); flipMul = 9.0;
        }

        if (lum < 0.026 || alpha < 0.03) continue;

        let effLight;
        if (torchMode) {
          // Pitch-dark basement exploration: ONLY the trembling torch cone illuminates the flesh wall,
          // while crimson irises outside the beam still glow eerily in the surrounding dark!
          const tdx = px - torchX;
          const beamNorm2 = (tdx * tdx + tdy2) * invTorchR2;
          const beam = beamNorm2 < 1.35 ? Math.pow(clamp(1 - beamNorm2 * 0.74, 0, 1), 1.75) : 0;
          effLight = isIrisGlow
            ? clamp(0.42 + beam * 0.82, 0.38, 1.2) * lerp(0.55, 1.05, roomLight)
            : (0.04 + beam * 1.18) * roomLight;
        } else {
          const nxScreen = (px - cx) * invHalfW;
          const edgeDim = clamp(1 - (nxScreen * nxScreen + ny2) * darkTightness, 0.22, 1.0);
          effLight = isIrisGlow ? lerp(0.65, 1.08, roomLight) : roomLight * edgeDim;
        }

        const litAlpha = clamp(alpha * (torchMode && !isIrisGlow ? effLight * 1.15 : 0.28 + 0.72 * effLight), 0, 1);
        if (litAlpha < 0.03) continue;

        const lr = clamp((cr * effLight) | 0, 0, 255), lg = clamp((cg * effLight) | 0, 0, 255), lb = clamp((cb * effLight) | 0, 0, 255);

        bitPhase[idx] += dt * bitSpeed[idx] * flipMul;
        if (bitPhase[idx] >= 1) {
          bitPhase[idx] -= Math.floor(bitPhase[idx]);
          if (forceBit === 0) bits[idx] = fastRand() < 0.88 ? 0 : 1;
          else if (forceBit === 1) bits[idx] = fastRand() < 0.88 ? 1 : 0;
          else bits[idx] ^= 1;
        }

        const glyph = whisperGlyph || (forceBit === 1 || bits[idx] === 1 ? glyph1 : glyph0);
        const shiverX = (bestPriority === 3 && cellPanic > 0.65) || whisperGlyph
          ? Math.round(Math.sin(elapsed * 42 + r * 1.7 + c * 0.5) * 0.8 * tremorMult) : 0;
        blitGlyph(glyph, x0 + glitchOffsetX + shiverX + waveShiftX, y0, lr, lg, lb, (litAlpha * 255) | 0, width, height);
      }
    }

    if (pal.veinStrength > 0) {
      for (let i = 0; i < MAX_DROPS; i++) {
        const d = drops[i]; if (!d.active) continue;
        const lifeFade = Math.sin(clamp(d.age / d.maxAge, 0, 1) * Math.PI);
        const headRow = Math.floor(d.y / cellH), col = Math.floor(d.x / cellW);
        if (col < 0 || col >= cols) continue;
        let dropLight = lerp(0.45, 1.05, roomLight);
        if (torchMode) {
          const tdx = d.x - torchX, tdy = d.y - torchY;
          const beam = Math.pow(clamp(1 - (tdx * tdx + tdy * tdy) * invTorchR2 * 0.75, 0, 1), 1.6);
          dropLight *= 0.14 + beam * 1.05;
        }
        for (let t = 0; t < d.trailCells; t++) {
          const rr = headRow - t; if (rr < 0 || rr >= rows) continue;
          const tailFrac = 1 - t / d.trailCells;
          const vIdx = ((clamp((t === 0 ? 0.82 : 0.18 + tailFrac * 0.52) + heartPulse * 0.14, 0, 1) * 255) | 0) * 3;
          const dr = clamp((veinLut[vIdx] * dropLight) | 0, 0, 255), dg = clamp((veinLut[vIdx + 1] * dropLight) | 0, 0, 255), db = clamp((veinLut[vIdx + 2] * dropLight) | 0, 0, 255);
          const da = clamp(tailFrac * d.intensity * lifeFade * (t === 0 ? 0.96 : 0.62) * (torchMode ? clamp(dropLight * 1.4, 0.15, 1) : 1), 0, 1);
          if (da < 0.05) continue;
          blitGlyph(t === 0 ? glyph1 : ((rr + col) & 1) === 0 ? glyph0 : glyph1, col * cellW, rr * cellH, dr, dg, db, (da * 255) | 0, width, height);
        }
      }
    }

    bufCtx.putImageData(frameImg, 0, 0);
    ctx.drawImage(bufCanvas, 0, 0);
  }

  function loop(timestamp) {
    if (!state.lastFrameTime) state.lastFrameTime = timestamp;
    const dt = Math.min((timestamp - state.lastFrameTime) / 1000, 0.05);
    state.lastFrameTime = timestamp; state.elapsed += dt;
    updateCluster(dt); render(dt);
    requestAnimationFrame(loop);
  }

  function setUiHidden(hidden) {
    state.uiHidden = hidden;
    hudTop.classList.toggle('hidden', hidden);
    hudBottom.classList.toggle('hidden', hidden);
    restoreUiBtn.classList.toggle('visible', hidden);
  }

  function applyPaletteUI() {
    const pal = PALETTES[state.paletteIndex];
    paletteText.textContent = pal.name; paletteSwatch.style.background = pal.swatch;
  }

  function toggleTorchMode() {
    state.torchMode = !state.torchMode;
    torchText.textContent = state.torchMode ? 'On' : 'Off';
    torchBtn.classList.toggle('action-btn', state.torchMode);
  }

  function updatePointer(clientX, clientY) {
    const now = state.elapsed;
    const wasAway = !state.mouseInside && now - state.leftAtTime > 5.0;
    const dtMove = Math.max(now - state.lastMouseMoveTime, 0.012);
    const prevX = state.mouseInside ? state.mouseX : clientX;
    const prevY = state.mouseInside ? state.mouseY : clientY;
    const moveDist = Math.hypot(clientX - prevX, clientY - prevY);

    state.prevMouseX = prevX; state.prevMouseY = prevY;
    state.mouseInside = true; state.lastMouseMoveTime = now;
    state.mouseX = clientX; state.mouseY = clientY;

    if (moveDist > 1) {
      const spd = Math.min(moveDist / dtMove, 4500);
      state.mouseSpeed = lerp(state.mouseSpeed, spd, 0.5);
      // Fast-swipe startle wave along the cursor path!
      if (!state.pointerDown && spd > 1350) {
        for (let i = 0; i < eyes.length; i++) {
          const e = eyes[i];
          if (!e.isAwake || now < e.startleUntil) continue;
          if (Math.hypot(e.cx - clientX, e.cy - clientY) < e.halfW * 1.65 + 48) {
            e.startleUntil = now + 0.34 + fastRand() * 0.22;
            e.spasmEndTime = Math.max(e.spasmEndTime, now + 0.55);
            if (e.blinkState === 'open' && fastRand() < 0.55) {
              e.blinkState = 'closing'; e.blinkTimer = 0; e.halfBlinkMode = true;
            }
          }
        }
      }
    }

    if (state.pointerDown) {
      if (!state.isDragging && Math.hypot(clientX - state.pointerDownX, clientY - state.pointerDownY) > 12) {
        state.isDragging = true;
        state.pinnedEyeIndex = -1;
        state.pressSwell = 0;
      }
      if (state.isDragging) {
        stampScarLine(prevX, prevY, clientX, clientY);
      }
    }

    if (wasAway) triggerReturnCaughtStare();
  }

  function handlePointerDown(clientX, clientY) {
    updatePointer(clientX, clientY);
    state.pointerDown = true;
    state.pointerDownTime = state.elapsed;
    state.pointerDownX = clientX;
    state.pointerDownY = clientY;
    state.isDragging = false;
    state.holdRuptureDone = false;
    state.pinnedEyeIndex = findEyeAtPoint(clientX, clientY);
  }

  function handlePointerUp(clientX, clientY) {
    if (!state.pointerDown) return;
    const holdDur = state.elapsed - state.pointerDownTime;
    const wasQuickTap = !state.isDragging && holdDur < 0.28 && !state.holdRuptureDone;
    state.pointerDown = false;
    state.isDragging = false;
    state.pinnedEyeIndex = -1;
    state.pressSwell = 0;

    if (wasQuickTap) {
      if (state.elapsed - state.lastClickTime < 0.32) {
        state.lastClickTime = -99;
        triggerTraumaShockwave(clientX, clientY);
      } else {
        state.lastClickTime = state.elapsed;
        triggerClusterTwitch();
      }
    }
  }

  window.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY));
  window.addEventListener('mouseleave', () => {
    state.mouseInside = false; state.leftAtTime = state.elapsed;
    state.pointerDown = false; state.isDragging = false; state.pinnedEyeIndex = -1; state.pressSwell = 0;
  });
  canvas.addEventListener('mousedown', (e) => { if (e.button === 0) handlePointerDown(e.clientX, e.clientY); });
  window.addEventListener('mouseup', (e) => { if (e.button === 0) handlePointerUp(e.clientX, e.clientY); });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    state.targetZoom = clamp(state.targetZoom - e.deltaY * 0.00085, 0.78, 1.72);
  }, { passive: false });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) document.title = AWAY_TITLES[Math.floor(fastRand() * AWAY_TITLES.length)];
    else { document.title = BASE_TITLE; triggerReturnCaughtStare(); }
  });
  window.addEventListener('blur', () => { document.title = AWAY_TITLES[Math.floor(fastRand() * AWAY_TITLES.length)]; });
  window.addEventListener('focus', () => { document.title = BASE_TITLE; triggerReturnCaughtStare(); });

  canvas.addEventListener('touchstart', (e) => { if (e.touches.length > 0) handlePointerDown(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  canvas.addEventListener('touchmove', (e) => { if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  window.addEventListener('touchend', () => handlePointerUp(state.mouseX, state.mouseY), { passive: true });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.mode = btn.dataset.mode;
      modeButtons.forEach((b) => b.classList.toggle('active', b === btn));
      if (state.mode === 'auto') eyes.forEach((eye) => { if (eye.isAwake) pickNextEyeTarget(eye); });
    });
  });

  tremorBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    state.tremorIndex = (state.tremorIndex + 1) % TREMOR_LEVELS.length;
    tremorText.textContent = TREMOR_LEVELS[state.tremorIndex].name;
  });

  paletteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    state.paletteIndex = (state.paletteIndex + 1) % PALETTES.length;
    applyPaletteUI();
  });

  torchBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleTorchMode(); });
  replayBtn.addEventListener('click', (e) => { e.stopPropagation(); resetAwakeningSequence(); });
  blinkBtn.addEventListener('click', (e) => { e.stopPropagation(); triggerClusterTwitch(); });
  hideUiBtn.addEventListener('click', (e) => { e.stopPropagation(); setUiHidden(true); });
  restoreUiBtn.addEventListener('click', (e) => { e.stopPropagation(); setUiHidden(false); });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); triggerClusterTwitch(); }
    else if (e.key === 'h' || e.key === 'H') setUiHidden(!state.uiHidden);
    else if (e.key === 'r' || e.key === 'R') resetAwakeningSequence();
    else if (e.key === 'f' || e.key === 'F') toggleTorchMode();
  });

  window.addEventListener('resize', resize);

  resize();
  applyPaletteUI();
  resetAwakeningSequence();
  requestAnimationFrame(loop);
})();
