(() => {
  'use strict';

  const canvas = document.getElementById('eyeCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  const coordLabelEl = document.getElementById('coordLabel');
  const stateLabelEl = document.getElementById('stateLabel');
  const hudTop = document.getElementById('hudTop');
  const hudBottom = document.getElementById('hudBottom');
  const hideUiBtn = document.getElementById('hideUiBtn');
  const restoreUiBtn = document.getElementById('restoreUiBtn');
  const paletteBtn = document.getElementById('paletteBtn');
  const paletteText = document.getElementById('paletteText');
  const paletteSwatch = document.getElementById('paletteSwatch');
  const tremorBtn = document.getElementById('tremorBtn');
  const tremorText = document.getElementById('tremorText');
  const blinkBtn = document.getElementById('blinkBtn');
  const modeButtons = document.querySelectorAll('.seg-btn[data-mode]');

  // ---- Multi-Stop Color Gradient Engine ----
  // Each palette defines smooth multi-stop color ramps for:
  // sclera (dark shadow -> mid ash -> warm bone -> bright wet highlight)
  // iris   (deep dark crimson -> vivid scarlet -> glowing ember core)
  // vein   (dark venous maroon -> arterial crimson -> delicate capillary rose)
  // socket (obsidian shadow -> dark bruised slate/flesh -> glistening lid edge)
  const PALETTES = [
    {
      name: 'Crimson',
      swatch: 'radial-gradient(circle at 35% 35%, #ff7a63, #d91c2e 62%, #3a040a)',
      glowRgb: '140, 14, 26',
      glowAlpha: 0.14,
      veinStrength: 0.96,
      fleshStrength: 0.42,
      scleraStops: [
        [0.0, [14, 13, 18]],
        [0.24, [52, 49, 55]],
        [0.54, [132, 126, 124]],
        [0.82, [212, 205, 198]],
        [1.0, [252, 248, 244]],
      ],
      irisStops: [
        [0.0, [34, 4, 8]],
        [0.32, [136, 14, 24]],
        [0.68, [226, 44, 48]],
        [0.9, [252, 108, 76]],
        [1.0, [255, 178, 138]],
      ],
      veinStops: [
        [0.0, [68, 7, 14]],
        [0.45, [158, 16, 28]],
        [0.8, [224, 38, 52]],
        [1.0, [246, 94, 98]],
      ],
      socketStops: [
        [0.0, [12, 10, 14]],
        [0.4, [44, 28, 33]],
        [0.75, [106, 52, 58]],
        [1.0, [196, 128, 126]],
      ],
    },
    {
      name: 'Flesh',
      swatch: 'radial-gradient(circle at 35% 35%, #ff9366, #b81a1a 60%, #400606)',
      glowRgb: '165, 22, 18',
      glowAlpha: 0.2,
      veinStrength: 1.15,
      fleshStrength: 0.92,
      scleraStops: [
        [0.0, [22, 14, 14]],
        [0.25, [76, 58, 52]],
        [0.56, [158, 136, 122]],
        [0.84, [222, 200, 182]],
        [1.0, [255, 244, 228]],
      ],
      irisStops: [
        [0.0, [42, 6, 6]],
        [0.35, [156, 28, 22]],
        [0.7, [232, 78, 54]],
        [0.92, [255, 142, 92]],
        [1.0, [255, 206, 164]],
      ],
      veinStops: [
        [0.0, [82, 8, 10]],
        [0.45, [168, 22, 22]],
        [0.82, [228, 52, 46]],
        [1.0, [248, 112, 94]],
      ],
      socketStops: [
        [0.0, [26, 5, 6]],
        [0.38, [88, 14, 16]],
        [0.72, [164, 34, 34]],
        [1.0, [238, 114, 102]],
      ],
    },
    {
      name: 'Abyss',
      swatch: 'radial-gradient(circle at 35% 35%, #ff3b6b, #b01038 62%, #181c28)',
      glowRgb: '120, 12, 42',
      glowAlpha: 0.14,
      veinStrength: 0.9,
      fleshStrength: 0.24,
      scleraStops: [
        [0.0, [10, 13, 20]],
        [0.26, [44, 52, 66]],
        [0.56, [118, 130, 146]],
        [0.84, [198, 210, 224]],
        [1.0, [244, 250, 255]],
      ],
      irisStops: [
        [0.0, [28, 4, 14]],
        [0.35, [142, 10, 44]],
        [0.72, [238, 24, 68]],
        [0.92, [255, 92, 124]],
        [1.0, [255, 182, 198]],
      ],
      veinStops: [
        [0.0, [58, 6, 24]],
        [0.45, [154, 14, 52]],
        [0.82, [236, 30, 74]],
        [1.0, [255, 104, 134]],
      ],
      socketStops: [
        [0.0, [10, 12, 18]],
        [0.42, [34, 36, 48]],
        [0.76, [84, 72, 86]],
        [1.0, [172, 160, 174]],
      ],
    },
    {
      name: 'Ash',
      swatch: 'radial-gradient(circle at 35% 35%, #f2f2f2, #7a7a82 65%, #18181c)',
      glowRgb: '110, 24, 30',
      glowAlpha: 0.08,
      veinStrength: 0.48,
      fleshStrength: 0.08,
      scleraStops: [
        [0.0, [12, 12, 14]],
        [0.26, [52, 52, 56]],
        [0.56, [132, 132, 136]],
        [0.84, [208, 208, 212]],
        [1.0, [252, 252, 254]],
      ],
      irisStops: [
        [0.0, [24, 6, 8]],
        [0.36, [108, 18, 24]],
        [0.74, [186, 36, 46]],
        [1.0, [240, 122, 126]],
      ],
      veinStops: [
        [0.0, [54, 14, 18]],
        [0.5, [124, 28, 34]],
        [1.0, [196, 68, 74]],
      ],
      socketStops: [
        [0.0, [10, 10, 12]],
        [0.45, [42, 42, 46]],
        [0.8, [104, 104, 110]],
        [1.0, [188, 188, 194]],
      ],
    },
  ];

  // Pre-bake 256-entry RGB lookup tables per ramp for ultra-fast smooth gradients at 60fps
  function bakeRamp(stops) {
    const lut = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      let s0 = stops[0];
      let s1 = stops[stops.length - 1];
      for (let j = 0; j < stops.length - 1; j++) {
        if (t >= stops[j][0] && t <= stops[j + 1][0]) {
          s0 = stops[j];
          s1 = stops[j + 1];
          break;
        }
      }
      const span = Math.max(s1[0] - s0[0], 1e-5);
      const localT = clamp((t - s0[0]) / span, 0, 1);
      // Smooth cubic interpolation between stops for silky tonal continuity
      const st = localT * localT * (3 - 2 * localT);
      lut[i * 3] = Math.round(s0[1][0] + (s1[1][0] - s0[1][0]) * st);
      lut[i * 3 + 1] = Math.round(s0[1][1] + (s1[1][1] - s0[1][1]) * st);
      lut[i * 3 + 2] = Math.round(s0[1][2] + (s1[1][2] - s0[1][2]) * st);
    }
    return lut;
  }

  PALETTES.forEach((p) => {
    p.scleraLut = bakeRamp(p.scleraStops);
    p.irisLut = bakeRamp(p.irisStops);
    p.veinLut = bakeRamp(p.veinStops);
    p.socketLut = bakeRamp(p.socketStops);
  });

  const TREMOR_LEVELS = [
    { name: 'High', mult: 1.0 },
    { name: 'Extreme', mult: 1.7 },
    { name: 'Low', mult: 0.42 },
  ];

  // ---- Procedural Bloodshot Vein Map (256x256 in Eyeball UV Space) ----
  const VEIN_SIZE = 256;
  const veinMap = new Float32Array(VEIN_SIZE * VEIN_SIZE);

  function buildVeinMap() {
    let seed = 133742;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    function splat(fx, fy, radius, strength) {
      const ix0 = Math.max(0, Math.floor(fx - radius));
      const ix1 = Math.min(VEIN_SIZE - 1, Math.ceil(fx + radius));
      const iy0 = Math.max(0, Math.floor(fy - radius));
      const iy1 = Math.min(VEIN_SIZE - 1, Math.ceil(fy + radius));
      const r2 = radius * radius;
      for (let y = iy0; y <= iy1; y++) {
        const dy = y - fy;
        const rowOff = y * VEIN_SIZE;
        for (let x = ix0; x <= ix1; x++) {
          const dx = x - fx;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const falloff = 1 - Math.sqrt(d2) / radius;
            const val = falloff * strength;
            if (val > veinMap[rowOff + x]) {
              veinMap[rowOff + x] = val;
            }
          }
        }
      }
    }

    function growVein(x, y, angle, length, thickness, strength, depth) {
      let cx = x;
      let cy = y;
      let curAngle = angle;
      const steps = Math.max(4, Math.floor(length));

      for (let i = 0; i < steps; i++) {
        const progress = i / steps;
        curAngle += (rand() - 0.5) * 0.62;
        cx += Math.cos(curAngle) * 1.45;
        cy += Math.sin(curAngle) * 1.45;

        const distCenter = Math.hypot(cx - 128, cy - 128);
        if (distCenter < 24 || cx < 2 || cx > VEIN_SIZE - 3 || cy < 2 || cy > VEIN_SIZE - 3) {
          break;
        }

        const curThick = thickness * (1 - progress * 0.55);
        const curStr = strength * (1 - progress * 0.42);
        splat(cx, cy, Math.max(0.85, curThick), curStr);

        if (depth < 3 && i > 3 && rand() < 0.145) {
          const forkSign = rand() < 0.5 ? -1 : 1;
          const forkAngle = curAngle + forkSign * (0.42 + rand() * 0.55);
          growVein(
            cx,
            cy,
            forkAngle,
            length * (0.46 + rand() * 0.3),
            curThick * 0.72,
            curStr * 0.85,
            depth + 1
          );
        }
      }
    }

    const numRoots = 38;
    for (let i = 0; i < numRoots; i++) {
      let angle;
      if (i < 24) {
        const side = i % 2 === 0 ? 0 : Math.PI;
        angle = side + (rand() - 0.5) * 1.35;
      } else {
        angle = rand() * Math.PI * 2;
      }

      const startR = 96 + rand() * 26;
      const sx = 128 + Math.cos(angle) * startR;
      const sy = 128 + Math.sin(angle) * startR;
      const inwardAngle = angle + Math.PI + (rand() - 0.5) * 0.45;
      const len = 36 + rand() * 46;
      const thick = 1.65 + rand() * 1.5;
      const str = 0.78 + rand() * 0.22;
      growVein(sx, sy, inwardAngle, len, thick, str, 0);
    }
  }

  buildVeinMap();

  function sampleVein(u, v) {
    const px = Math.floor((u * 0.5 + 0.5) * (VEIN_SIZE - 1));
    const py = Math.floor((v * 0.5 + 0.5) * (VEIN_SIZE - 1));
    if (px < 0 || px >= VEIN_SIZE || py < 0 || py >= VEIN_SIZE) return 0;
    return veinMap[py * VEIN_SIZE + px];
  }

  // ---- 5-Eye Irregular Cluster Blueprint (1 Main + 4 Small Distorted Eyes) ----
  const EYE_SPECS = [
    {
      id: 'main',
      isMain: true,
      ox: 0.0,
      oy: 0.02,
      scaleW: 1.0,
      aspectH: 0.52,
      tilt: -0.12,
      archExp: 1.15,
      asym: 0.09,
      upperMul: 1.02,
      lowerMul: 0.94,
      waveFreq: 5.2,
      waveAmp: 0.035,
      wavePhase: 0.6,
      irisRatio: 0.34,
      necroticRatio: 0.52,
      veinRot: 0.0,
      freqX: 67.3,
      freqY: 79.1,
    },
    {
      id: 'sat_ul',
      isMain: false,
      ox: -0.82,
      oy: -0.66,
      scaleW: 0.46,
      aspectH: 0.43,
      tilt: 0.36,
      archExp: 1.38,
      asym: -0.24,
      upperMul: 1.18,
      lowerMul: 0.76,
      waveFreq: 6.9,
      waveAmp: 0.1,
      wavePhase: 1.7,
      irisRatio: 0.39,
      necroticRatio: 0.58,
      veinRot: 1.15,
      freqX: 83.7,
      freqY: 97.3,
    },
    {
      id: 'sat_ur',
      isMain: false,
      ox: 0.92,
      oy: -0.62,
      scaleW: 0.36,
      aspectH: 0.72,
      tilt: -0.44,
      archExp: 0.82,
      asym: 0.28,
      upperMul: 1.04,
      lowerMul: 1.16,
      waveFreq: 5.4,
      waveAmp: 0.09,
      wavePhase: 3.1,
      irisRatio: 0.32,
      necroticRatio: 0.5,
      veinRot: 2.42,
      freqX: 91.1,
      freqY: 71.9,
    },
    {
      id: 'sat_ll',
      isMain: false,
      ox: -0.8,
      oy: 0.62,
      scaleW: 0.33,
      aspectH: 0.6,
      tilt: -0.5,
      archExp: 1.04,
      asym: 0.34,
      upperMul: 0.82,
      lowerMul: 1.24,
      waveFreq: 7.6,
      waveAmp: 0.12,
      wavePhase: 4.5,
      irisRatio: 0.37,
      necroticRatio: 0.56,
      veinRot: 3.9,
      freqX: 103.5,
      freqY: 88.2,
    },
    {
      id: 'sat_lr',
      isMain: false,
      ox: 0.78,
      oy: 0.66,
      scaleW: 0.5,
      aspectH: 0.37,
      tilt: 0.25,
      archExp: 1.32,
      asym: -0.28,
      upperMul: 1.14,
      lowerMul: 0.8,
      waveFreq: 6.1,
      waveAmp: 0.11,
      wavePhase: 2.3,
      irisRatio: 0.42,
      necroticRatio: 0.62,
      veinRot: 5.15,
      freqX: 74.9,
      freqY: 109.4,
    },
  ];

  function createEyeInstance(spec, index) {
    return {
      spec,
      cosT: Math.cos(-spec.tilt),
      sinT: Math.sin(-spec.tilt),
      cosV: Math.cos(spec.veinRot),
      sinV: Math.sin(spec.veinRot),

      cx: 0,
      cy: 0,
      halfW: 100,
      openHalfH: 50,
      minX: 0,
      maxX: 0,
      minY: 0,
      maxY: 0,

      gazeX: (Math.random() - 0.5) * 0.4,
      gazeY: (Math.random() - 0.5) * 0.3,
      targetX: 0,
      targetY: 0,
      autoTargetX: 0,
      autoTargetY: 0,
      velX: 0,
      velY: 0,
      nextSaccadeTime: 0.3 + index * 0.27,

      tremorX: 0,
      tremorY: 0,
      lidTwitchUpper: 0,
      lidTwitchLower: 0,
      shakeX: 0,
      shakeY: 0,
      panicLevel: 0.32,
      spasmEndTime: 0,
      nextSpasmTime: 1.8 + index * 1.15,

      blinkAmount: 0,
      blinkState: 'open',
      blinkTimer: 0,
      nextBlinkTime: 3.0 + index * 1.6 + Math.random() * 2.5,
      halfBlinkMode: false,

      pupilScale: 0.92,
      targetPupilScale: 0.92,

      effGazeX: 0,
      effGazeY: 0,
      openFactor: 1,
      gazeLidShiftY: 0,
      upperArchH: 50,
      lowerArchH: 50,
      irisLocalX: 0,
      irisLocalY: 0,
      eyeballR: 100,
      necroticOuterR: 25,
      irisOuterR: 17,
      pupilR: 8,
      cosG: 1,
      sinG: 0,
      foreshorten: 1,
    };
  }

  const eyes = EYE_SPECS.map((spec, idx) => createEyeInstance(spec, idx));

  // ---- Global State ----
  const state = {
    mode: 'hybrid',
    paletteIndex: 0,
    tremorIndex: 0,
    uiHidden: false,

    width: 0,
    height: 0,
    dpr: 1,
    cellW: 8,
    cellH: 11,
    fontSize: 10,
    cols: 0,
    rows: 0,

    bits: null,
    bitPhase: null,
    bitSpeed: null,
    cellNoise: null,

    mouseX: 0,
    mouseY: 0,
    lastMouseMoveTime: -99999,
    mouseInside: false,

    syncStareUntil: 0,
    nextSyncStareTime: 5.5,

    glitchActive: false,
    glitchRow: 0,
    glitchBand: 2,
    glitchEndTime: 0,
    nextGlitchTime: 2.0,

    lastFrameTime: 0,
    elapsed: 0,
    lastTelemetryUpdate: 0,
  };

  // ---- Helpers ----
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hash2D(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  // ---- Resize & Grid Initialization ----
  function resize() {
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = window.innerWidth;
    state.height = window.innerHeight;

    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    const minDim = Math.min(state.width, state.height);
    state.fontSize = clamp(Math.round(minDim / 84), 7, 11);
    state.cellW = Math.max(5, Math.round(state.fontSize * 0.74));
    state.cellH = Math.max(7, Math.round(state.fontSize * 1.0));

    state.cols = Math.ceil(state.width / state.cellW) + 1;
    state.rows = Math.ceil(state.height / state.cellH) + 1;

    const total = state.cols * state.rows;
    state.bits = new Uint8Array(total);
    state.bitPhase = new Float32Array(total);
    state.bitSpeed = new Float32Array(total);
    state.cellNoise = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      state.bits[i] = Math.random() > 0.5 ? 1 : 0;
      state.bitPhase[i] = Math.random();
      state.bitSpeed[i] = 0.8 + Math.random() * 4.5;
      state.cellNoise[i] = Math.random();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
  }

  // ---- Per-Eye Blink / Twitch ----
  function triggerEyeTwitch(eye, spasmBurst = true) {
    if (eye.blinkState === 'open') {
      eye.blinkState = 'closing';
      eye.blinkTimer = 0;
      eye.halfBlinkMode = Math.random() < 0.38;
    }
    if (spasmBurst) {
      eye.spasmEndTime = Math.max(eye.spasmEndTime, state.elapsed + 0.55 + Math.random() * 0.6);
      eye.targetPupilScale = 0.7;
    }
  }

  function triggerClusterTwitch() {
    eyes.forEach((eye, idx) => {
      if (idx === 0) {
        triggerEyeTwitch(eye, true);
      } else {
        setTimeout(() => triggerEyeTwitch(eye, true), 30 + idx * 32 + Math.random() * 45);
      }
    });
  }

  function updateEyeBlink(eye, dt) {
    if (eye.blinkState === 'open') {
      if (state.elapsed >= eye.nextBlinkTime) {
        triggerEyeTwitch(eye, Math.random() < 0.35);
      }
      eye.blinkAmount = 0;
      return;
    }

    eye.blinkTimer += dt;
    const maxClose = eye.halfBlinkMode ? 0.58 : 0.96;

    if (eye.blinkState === 'closing') {
      const dur = eye.spec.isMain ? 0.06 : 0.05;
      const t = clamp(eye.blinkTimer / dur, 0, 1);
      eye.blinkAmount = t * t * maxClose;
      if (t >= 1) {
        eye.blinkState = 'hold';
        eye.blinkTimer = 0;
      }
    } else if (eye.blinkState === 'hold') {
      eye.blinkAmount = maxClose;
      if (eye.blinkTimer >= 0.025) {
        eye.blinkState = 'opening';
        eye.blinkTimer = 0;
      }
    } else if (eye.blinkState === 'opening') {
      const dur = 0.11;
      const t = clamp(eye.blinkTimer / dur, 0, 1);
      eye.blinkAmount = maxClose * (1 - Math.pow(t, 0.7));
      if (t >= 1) {
        eye.blinkAmount = 0;
        eye.blinkState = 'open';
        eye.nextBlinkTime = state.elapsed + (eye.spec.isMain ? 4.4 : 2.8) + Math.random() * 5.8;
      }
    }
  }

  function pickNextEyeTarget(eye) {
    const roll = Math.random();
    if (roll < 0.24) {
      eye.autoTargetX = (Math.random() - 0.5) * 0.1;
      eye.autoTargetY = (Math.random() - 0.5) * 0.1;
      eye.nextSaccadeTime = state.elapsed + 1.0 + Math.random() * 1.8;
      eye.targetPupilScale = 0.75 + Math.random() * 0.14;
      if (Math.random() < 0.55) {
        eye.spasmEndTime = state.elapsed + 0.6 + Math.random() * 0.8;
      }
    } else if (roll < 0.74) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.52 + Math.random() * 0.48;
      eye.autoTargetX = Math.cos(angle) * dist;
      eye.autoTargetY = Math.sin(angle) * dist * 0.8;
      eye.nextSaccadeTime = state.elapsed + (eye.spec.isMain ? 0.45 : 0.28) + Math.random() * 1.1;
      eye.targetPupilScale = 0.84 + Math.random() * 0.3;
    } else {
      eye.autoTargetX = clamp(eye.gazeX + (Math.random() - 0.5) * 0.9, -0.95, 0.95);
      eye.autoTargetY = clamp(eye.gazeY + (Math.random() - 0.5) * 0.65, -0.8, 0.8);
      eye.nextSaccadeTime = state.elapsed + 0.2 + Math.random() * 0.45;
      eye.targetPupilScale = 0.78 + Math.random() * 0.22;
    }
  }

  // ---- Update Cluster Physics & Tremor ----
  function updateCluster(dt) {
    const now = state.elapsed;
    const tremorMult = TREMOR_LEVELS[state.tremorIndex].mult;
    const cursorFresh = state.mouseInside && now - state.lastMouseMoveTime < 2.8;

    let usingCursor = false;
    if (state.mode === 'cursor') {
      usingCursor = state.mouseInside;
    } else if (state.mode === 'hybrid') {
      usingCursor = cursorFresh;
    }

    if (!usingCursor && now >= state.nextSyncStareTime) {
      state.syncStareUntil = now + 1.35 + Math.random() * 1.1;
      state.nextSyncStareTime = now + 6.5 + Math.random() * 6.0;
      for (let i = 0; i < eyes.length; i++) {
        eyes[i].spasmEndTime = Math.max(eyes[i].spasmEndTime, state.syncStareUntil);
      }
    }
    const inSyncStare = !usingCursor && now < state.syncStareUntil;

    const baseCx = state.width * 0.5;
    const baseCy = state.height * 0.5;
    const mainHalfW = Math.min(state.width * 0.26, state.height * 0.34, 245);

    for (let i = 0; i < eyes.length; i++) {
      const eye = eyes[i];
      const sp = eye.spec;

      updateEyeBlink(eye, dt);

      const anchorX = baseCx + sp.ox * mainHalfW;
      const anchorY = baseCy + sp.oy * mainHalfW;
      eye.halfW = mainHalfW * sp.scaleW;
      eye.openHalfH = eye.halfW * sp.aspectH;

      let desiredPanic = sp.isMain ? 0.34 : 0.4;

      if (usingCursor) {
        const dxScreen = state.mouseX - anchorX;
        const dyScreen = state.mouseY - anchorY;
        const lx = dxScreen * eye.cosT - dyScreen * eye.sinT;
        const ly = dxScreen * eye.sinT + dyScreen * eye.cosT;
        const trackRange = Math.max(eye.halfW * 2.1, state.width * 0.26);

        eye.targetX = clamp(lx / trackRange, -1, 1);
        eye.targetY = clamp(ly / (trackRange * 0.85), -1, 1);

        const distPx = Math.hypot(dxScreen, dyScreen);
        const proximity = clamp(1 - distPx / (mainHalfW * 1.45), 0, 1);
        desiredPanic = 0.34 + proximity * 0.66;
        eye.targetPupilScale = lerp(1.04, 0.68, proximity);
      } else if (inSyncStare) {
        eye.targetX = 0;
        eye.targetY = 0;
        desiredPanic = 0.95;
        eye.targetPupilScale = 0.72;
      } else {
        if (now >= eye.nextSaccadeTime) {
          pickNextEyeTarget(eye);
        }
        eye.targetX = eye.autoTargetX;
        eye.targetY = eye.autoTargetY;
      }

      if (now >= eye.nextSpasmTime) {
        eye.spasmEndTime = Math.max(eye.spasmEndTime, now + 0.4 + Math.random() * 0.85);
        eye.nextSpasmTime = now + 2.2 + Math.random() * 4.5;
      }

      const inSpasm = now < eye.spasmEndTime;
      if (inSpasm) {
        desiredPanic = Math.max(desiredPanic, 0.9);
      }

      eye.panicLevel = lerp(eye.panicLevel, desiredPanic, 1 - Math.exp(-dt * 8));

      const stiffness = (usingCursor ? 17.0 : 23.0) * (sp.isMain ? 1.0 : 1.2);
      const damping = 0.67;

      const ax = (eye.targetX - eye.gazeX) * stiffness;
      const ay = (eye.targetY - eye.gazeY) * stiffness;
      eye.velX = (eye.velX + ax * dt * 10) * Math.pow(damping, dt * 60);
      eye.velY = (eye.velY + ay * dt * 10) * Math.pow(damping, dt * 60);

      eye.gazeX = clamp(eye.gazeX + eye.velX * dt, -1.05, 1.05);
      eye.gazeY = clamp(eye.gazeY + eye.velY * dt, -1.0, 1.0);

      // High-frequency independent horror trembling
      const amp = (0.026 + eye.panicLevel * 0.062) * tremorMult * (sp.isMain ? 1.0 : 1.18);
      const jx =
        Math.sin(now * sp.freqX + i) * 0.38 +
        Math.sin(now * (sp.freqX * 1.68) + 1.3) * 0.32 +
        (Math.random() - 0.5) * 0.95;
      const jy =
        Math.cos(now * sp.freqY + 0.7 + i) * 0.38 +
        Math.sin(now * (sp.freqY * 1.63)) * 0.32 +
        (Math.random() - 0.5) * 0.95;

      eye.tremorX = jx * amp;
      eye.tremorY = jy * amp * 0.92;

      const lidAmp = (0.018 + eye.panicLevel * 0.05) * tremorMult;
      eye.lidTwitchUpper =
        (Math.sin(now * (51 + i * 7)) * 0.4 + (Math.random() - 0.5) * 0.9) * lidAmp +
        (Math.random() < 0.045 * tremorMult ? (Math.random() - 0.5) * 0.16 : 0);
      eye.lidTwitchLower =
        (Math.cos(now * (45 + i * 5) + 2.1) * 0.4 + (Math.random() - 0.5) * 0.85) * lidAmp;

      const sockAmp = (0.45 + eye.panicLevel * 2.4) * tremorMult * (sp.isMain ? 1.0 : 0.85);
      eye.shakeX = (Math.random() - 0.5) * 2 * sockAmp;
      eye.shakeY = (Math.random() - 0.5) * 2 * sockAmp;

      eye.cx = anchorX + eye.shakeX;
      eye.cy = anchorY + eye.shakeY;

      const pupilFlutter =
        Math.sin(now * (32 + i * 6)) * 0.05 * tremorMult +
        (Math.random() - 0.5) * 0.05 * eye.panicLevel;
      eye.pupilScale = lerp(
        eye.pupilScale,
        clamp(eye.targetPupilScale + pupilFlutter, 0.62, 1.25),
        1 - Math.exp(-dt * 12)
      );

      eye.effGazeX = clamp(eye.gazeX + eye.tremorX, -1.12, 1.12);
      eye.effGazeY = clamp(eye.gazeY + eye.tremorY, -1.05, 1.05);
      eye.openFactor = clamp(1 - eye.blinkAmount, 0, 1);
      eye.gazeLidShiftY = eye.effGazeY * eye.openHalfH * 0.14;

      eye.upperArchH = eye.openHalfH * (sp.upperMul - eye.effGazeY * 0.1 + eye.lidTwitchUpper);
      eye.lowerArchH = eye.openHalfH * (sp.lowerMul + eye.effGazeY * 0.1 + eye.lidTwitchLower);

      eye.irisLocalX = eye.effGazeX * eye.halfW * 0.48;
      eye.irisLocalY = eye.effGazeY * eye.openHalfH * 0.44;

      eye.eyeballR = eye.halfW * 0.98;
      eye.necroticOuterR = eye.openHalfH * sp.necroticRatio;
      eye.irisOuterR = eye.openHalfH * sp.irisRatio;
      eye.pupilR = Math.max(state.cellW * 0.72, eye.irisOuterR * 0.45 * eye.pupilScale);

      const gazeMag = clamp(Math.hypot(eye.effGazeX, eye.effGazeY), 0, 1);
      const gazeAngle = Math.atan2(eye.effGazeY, eye.effGazeX);
      eye.cosG = Math.cos(-gazeAngle);
      eye.sinG = Math.sin(-gazeAngle);
      eye.foreshorten = 1 + gazeMag * gazeMag * 0.25;

      const boundR = Math.hypot(eye.halfW * 1.42, eye.openHalfH * 1.75);
      eye.minX = eye.cx - boundR;
      eye.maxX = eye.cx + boundR;
      eye.minY = eye.cy - boundR;
      eye.maxY = eye.cy + boundR;
    }

    if (!state.glitchActive && now >= state.nextGlitchTime) {
      state.glitchActive = true;
      const centerRow = Math.floor(state.rows * 0.5);
      const spread = Math.max(8, Math.floor(state.rows * 0.34));
      state.glitchRow = centerRow + Math.floor((Math.random() - 0.5) * 2 * spread);
      state.glitchBand = 1 + Math.floor(Math.random() * 3);
      state.glitchEndTime = now + 0.05 + Math.random() * 0.09;
    } else if (state.glitchActive && now >= state.glitchEndTime) {
      state.glitchActive = false;
      const cooldown = inSyncStare ? 0.5 + Math.random() * 0.9 : 1.6 + Math.random() * 3.0;
      state.nextGlitchTime = now + cooldown;
    }

    if (now - state.lastTelemetryUpdate > 0.065) {
      state.lastTelemetryUpdate = now;
      const main = eyes[0];
      const gx = clamp(main.effGazeX, -1, 1);
      const gy = clamp(main.effGazeY, -1, 1);
      coordLabelEl.textContent = `${gx.toFixed(2)}, ${gy.toFixed(2)}`;

      let label = 'WATCHING';
      if (inSyncStare) {
        label = 'LOCKED';
      } else if (main.blinkAmount > 0.35) {
        label = 'TWITCH';
      } else if (main.panicLevel > 0.72) {
        label = 'FRANTIC';
      } else if (usingCursor) {
        label = 'TRACKING';
      } else if (Math.hypot(gx, gy) < 0.14) {
        label = 'STARING';
      }
      stateLabelEl.textContent = label;
    }
  }

  // ---- Multi-Stop Color Evaluation for Each Eye ----
  // Returns direct shaded RGB + opacity & bit metadata so every anatomical zone
  // gets rich multi-stop gradients (subsurface shadow, iris ember core, tiered arterial veins).
  const evalOut = {
    hit: false,
    insideEye: false,
    isRim: false,
    r: 0,
    g: 0,
    b: 0,
    alpha: 0,
    lum: 0,
    flipMul: 0.8,
    forceBit: -1,
    panic: 0,
  };

  function evaluateEye(eye, px, py, c, r, pal) {
    evalOut.hit = false;
    evalOut.insideEye = false;
    evalOut.isRim = false;

    const sp = eye.spec;
    const rawDx = px - eye.cx;
    const rawDy = py - eye.cy;
    const lx = rawDx * eye.cosT - rawDy * eye.sinT;
    const ly = rawDx * eye.sinT + rawDy * eye.cosT;

    const nx = lx / eye.halfW;
    const absNx = Math.abs(nx);

    if (absNx > 1.48 || Math.abs(ly) > eye.openHalfH * 1.9) {
      return evalOut;
    }

    let insideEye = false;
    let upperLidY = 0;
    let lowerLidY = 0;
    let lidDist = 9999;
    let isUpperSide = ly < 0;

    if (absNx <= 1.1) {
      const clampedNx = clamp(absNx, 0, 1);
      const arch = Math.pow(Math.cos(clampedNx * Math.PI * 0.5), sp.archExp);
      const organicWave =
        Math.sin(nx * sp.waveFreq + sp.wavePhase) * sp.waveAmp +
        Math.cos(nx * (sp.waveFreq * 1.75) - sp.wavePhase) * (sp.waveAmp * 0.45);
      const asym = 1 + nx * sp.asym * (1 - clampedNx);

      const closedY = eye.openHalfH * 0.1 * arch + eye.gazeLidShiftY * 0.3;
      const openUpper = -eye.upperArchH * arch * (asym + organicWave) + eye.gazeLidShiftY * arch;
      const openLower =
        eye.lowerArchH * arch * (2 - asym - organicWave * 0.85) + eye.gazeLidShiftY * arch * 0.5;

      upperLidY = lerp(closedY, openUpper, eye.openFactor);
      lowerLidY = lerp(closedY, openLower, eye.openFactor);

      insideEye = absNx <= 1.0 && ly >= upperLidY && ly <= lowerLidY && eye.openFactor > 0.03;

      const distTop = Math.abs(ly - upperLidY);
      const distBot = Math.abs(ly - lowerLidY);
      isUpperSide = distTop <= distBot;
      lidDist = Math.min(distTop, distBot);
    }

    const cellH = state.cellH;
    const scleraLut = pal.scleraLut;
    const irisLut = pal.irisLut;
    const veinLut = pal.veinLut;
    const socketLut = pal.socketLut;

    let cr = 0;
    let cg = 0;
    let cb = 0;
    let lum = 0;
    let flipMul = 0.8 + eye.panicLevel * 0.7;
    let forceBit = -1;

    if (insideEye) {
      const dx = lx - eye.irisLocalX;
      const dy = ly - eye.irisLocalY;
      const rx = dx * eye.cosG - dy * eye.sinG;
      const ry = dx * eye.sinG + dy * eye.cosG;
      const distIris = Math.hypot(rx * eye.foreshorten, ry);
      const angle = Math.atan2(dy, dx);

      // Rich directional 3D eyeball dome lighting (top-left key light + cool deep socket wrap)
      const lightShiftX = (lx + eye.halfW * 0.16) / (eye.halfW * 1.08);
      const lightShiftY = (ly + eye.openHalfH * 0.22) / (eye.openHalfH * 1.22);
      const sphereNorm = Math.hypot(lightShiftX, lightShiftY);
      const sphereShade = clamp(1.0 - Math.pow(sphereNorm, 1.95) * 0.68, 0.18, 1.0);

      // Smooth curved ambient occlusion shadows under both heavy eyelids
      const distFromTop = ly - upperLidY;
      const distFromBot = lowerLidY - ly;
      const aoScale = sp.isMain ? 1.0 : 0.68;
      const topShadow = smoothstep(0, cellH * 2.8 * aoScale, distFromTop);
      const botShadow = smoothstep(0, cellH * 2.1 * aoScale, distFromBot);
      const lidAO = (0.3 + 0.7 * topShadow) * (0.48 + 0.52 * botShadow);

      // Ragged organic boundary for dark smoky necrotic halo
      const raggedNoise =
        Math.sin(angle * 7 + sp.wavePhase) * 0.14 +
        Math.sin(angle * 15 - 1.1) * 0.09 +
        Math.cos(angle * 23 + state.elapsed * 1.9) * 0.05;
      const localNecroticR = eye.necroticOuterR * (1 + raggedNoise);

      // Per-eye rotated UV for unique blood-vessel branching
      const rawU = (rx * eye.foreshorten) / eye.eyeballR;
      const rawV = ry / eye.eyeballR;
      const veinU = rawU * eye.cosV - rawV * eye.sinV;
      const veinV = rawU * eye.sinV + rawV * eye.cosV;
      const veinVal = sampleVein(veinU, veinV);

      if (distIris < eye.pupilR) {
        // ---- PINPOINT ABYSS PUPIL (with subtle deep crimson-violet inner lip) ----
        const pNorm = distIris / Math.max(eye.pupilR, 1);
        const lip = smoothstep(0.68, 1.0, pNorm);
        cr = Math.round(lerp(8, 56, lip));
        cg = Math.round(lerp(6, 8, lip));
        cb = Math.round(lerp(10, 14, lip));
        lum = 0.06 + lip * 0.14;
        flipMul = 1.5;
        forceBit = 0;
      } else if (distIris < eye.irisOuterR) {
        // ---- MULTI-STOP GLOWING EMBER-CRIMSON IRIS RING ----
        flipMul = 4.2 + eye.panicLevel * 3.0;
        const iNorm = (distIris - eye.pupilR) / Math.max(eye.irisOuterR - eye.pupilR, 1);
        // Smooth bell curve peaking in the middle of the iris ring + fine radial muscle fibers
        const ringPeak = Math.exp(-Math.pow((iNorm - 0.45) / 0.31, 2));
        const fibers =
          0.66 +
          0.22 * Math.sin(angle * 20 + iNorm * 5) +
          0.12 * Math.cos(angle * 37 - state.elapsed * 0.8);
        const irisT = clamp((0.12 + ringPeak * 0.86 * fibers) * (0.65 + 0.35 * lidAO), 0, 1);
        const lutIdx = Math.round(irisT * 255) * 3;
        cr = irisLut[lutIdx];
        cg = irisLut[lutIdx + 1];
        cb = irisLut[lutIdx + 2];
        lum = 0.24 + irisT * 0.72;
      } else if (distIris < localNecroticR) {
        // ---- RAGGED SMOKY NECROTIC HALO (multi-stop charcoal -> bruised ash -> sclera) ----
        flipMul = 2.6;
        const nNorm = (distIris - eye.irisOuterR) / Math.max(localNecroticR - eye.irisOuterR, 1);
        const smudge = 1 - smoothstep(0.06, 1.0, nNorm);
        const scleraT = clamp(0.76 * sphereShade * lidAO, 0.08, 0.9);
        const sIdx = Math.round(scleraT * 255) * 3;

        // Smudge has subtle bruised dark-plum/charcoal gradient rather than flat gray
        const darkR = Math.round(lerp(28, 8, smudge));
        const darkG = Math.round(lerp(18, 6, smudge));
        const darkB = Math.round(lerp(22, 9, smudge));

        const blend = smudge * 0.92;
        cr = Math.round(lerp(scleraLut[sIdx], darkR, blend));
        cg = Math.round(lerp(scleraLut[sIdx + 1], darkG, blend));
        cb = Math.round(lerp(scleraLut[sIdx + 2], darkB, blend));
        lum = lerp(scleraT, 0.08, blend);

        // Veins bleed subtly into the outer smoky edge
        if (veinVal > 0.14 && pal.veinStrength > 0) {
          const vMix = clamp(smoothstep(0.14, 0.72, veinVal) * (1 - smudge * 0.65) * pal.veinStrength, 0, 0.92);
          const vIdx = Math.round(clamp(0.28 + veinVal * 0.58, 0, 1) * 255) * 3;
          cr = Math.round(lerp(cr, veinLut[vIdx], vMix));
          cg = Math.round(lerp(cg, veinLut[vIdx + 1], vMix));
          cb = Math.round(lerp(cb, veinLut[vIdx + 2], vMix));
          lum = Math.max(lum, 0.26 * vMix);
        }
        if (smudge > 0.58) forceBit = 0;
      } else {
        // ---- MULTI-STOP PALE SCLERA + DEPTH-GRADED ARTERIAL VEINS ----
        flipMul = 1.0 + eye.panicLevel * 1.2;
        const mottle = 0.94 + 0.06 * Math.sin(veinU * 18) * Math.cos(veinV * 18);
        const scleraT = clamp(0.8 * sphereShade * lidAO * mottle, 0.08, 0.92);
        const sIdx = Math.round(scleraT * 255) * 3;
        cr = scleraLut[sIdx];
        cg = scleraLut[sIdx + 1];
        cb = scleraLut[sIdx + 2];
        lum = scleraT;

        // Subtle subsurface crimson flush near tear-duct corners & deep eyelid crease
        const cornerFlush = smoothstep(0.64, 1.0, absNx);
        const lidCreaseFlush = (1 - topShadow) * 0.32 + (1 - botShadow) * 0.26;
        const flushAmt = clamp((cornerFlush * 0.56 + lidCreaseFlush * 0.42) * pal.veinStrength, 0, 0.72);
        if (flushAmt > 0.02) {
          const fIdx = Math.round(clamp(0.2 + scleraT * 0.45, 0, 1) * 255) * 3;
          cr = Math.round(lerp(cr, veinLut[fIdx], flushAmt));
          cg = Math.round(lerp(cg, veinLut[fIdx + 1], flushAmt));
          cb = Math.round(lerp(cb, veinLut[fIdx + 2], flushAmt));
        }

        // Branching bloodshot veins: thick dark maroon at roots, vivid crimson mid, delicate rose tips
        if (veinVal > 0.11 && pal.veinStrength > 0) {
          const vMask = clamp(smoothstep(0.11, 0.68, veinVal) * pal.veinStrength, 0, 0.96);
          // Thicker/darker veins near edges, brighter delicate capillaries closer to lit sclera center
          const veinTone = clamp(0.18 + sphereShade * lidAO * 0.58 + (1 - veinVal) * 0.24, 0, 1);
          const vIdx = Math.round(veinTone * 255) * 3;
          cr = Math.round(lerp(cr, veinLut[vIdx], vMask));
          cg = Math.round(lerp(cg, veinLut[vIdx + 1], vMask));
          cb = Math.round(lerp(cb, veinLut[vIdx + 2], vMask));
          lum = lerp(lum, 0.46 + veinTone * 0.34, vMask * 0.65);
          flipMul = 2.4;
        }
      }

      // ---- WET GLOSSY SPECULAR STREAK ALONG UPPER-LEFT EYEBALL ----
      const glintNx = clamp((lx + eye.halfW * 0.18) / (eye.halfW * 0.44), -1.5, 1.5);
      const glintMaxH = cellH * (sp.isMain ? 2.4 : 1.75);
      if (Math.abs(glintNx) < 1.0 && distFromTop > cellH * 0.25 && distFromTop < glintMaxH) {
        const glintCore =
          (1 - glintNx * glintNx) *
          (1 - Math.abs(distFromTop - glintMaxH * 0.52) / (glintMaxH * 0.52));
        if (glintCore > 0.14) {
          const gStr = smoothstep(0.14, 0.85, glintCore);
          // Crisp pure-white glossy reflection with subtle soft ivory-rose fringe
          cr = Math.round(lerp(cr, 255, gStr));
          cg = Math.round(lerp(cg, 248, gStr * 0.96));
          cb = Math.round(lerp(cb, 245, gStr * 0.92));
          lum = Math.max(lum, 0.82 + gStr * 0.18);
          if (gStr > 0.45) forceBit = 1;
        }
      }

      evalOut.hit = true;
      evalOut.insideEye = true;
    } else {
      // ---- THICK STRAINED EYELID RIM (Multi-Stop Wet Rim Gradient) ----
      const rimThick = cellH * (sp.isMain ? 1.6 : 1.25);
      if (absNx <= 1.06 && lidDist < rimThick) {
        const rimT = 1 - lidDist / rimThick;
        const rimHighlight = Math.exp(-Math.pow((rimT - 0.56) / 0.27, 2));
        const upperSheen = isUpperSide
          ? smoothstep(0.18, 0.96, 1 - Math.abs(nx + 0.06) * 1.38) * 0.38
          : 0;
        const tone = clamp((0.18 + rimHighlight * 0.52 + upperSheen) * (0.4 + 0.6 * rimT), 0, 1);
        const sIdx = Math.round(tone * 255) * 3;

        // Blend monochrome lid edge with palette's socket/flesh rim gradient
        const mono = Math.round(lerp(24, 214, tone));
        const fleshMix = clamp(pal.fleshStrength + smoothstep(0.62, 1.04, absNx) * 0.35, 0, 1);
        cr = Math.round(lerp(mono, socketLut[sIdx], fleshMix));
        cg = Math.round(lerp(mono, socketLut[sIdx + 1], fleshMix));
        cb = Math.round(lerp(mono + 4, socketLut[sIdx + 2], fleshMix));
        lum = tone * 0.88;
        flipMul = 1.6 + eye.panicLevel;
        evalOut.hit = true;
        evalOut.isRim = true;
      } else {
        // ---- SUNKEN ORGANIC SOCKET WRINKLES ----
        const sockNorm = Math.hypot(lx / (eye.halfW * 1.4), ly / (eye.openHalfH * 1.75));
        if (sockNorm < 1.08) {
          const falloff = Math.pow(clamp(1 - sockNorm / 1.08, 0, 1), 1.6);
          const ridgeWave = Math.sin(sockNorm * 13.5 + Math.sin(nx * 4.5 + sp.wavePhase) * 1.1);
          const ridge = smoothstep(-0.12, 0.85, ridgeWave);
          const pattern = hash2D(c, r);
          if (ridge * falloff > 0.14 && pattern > 0.26) {
            const tone = clamp(falloff * (0.14 + ridge * 0.38), 0, 0.65);
            const sIdx = Math.round(tone * 255) * 3;
            const mono = Math.round(lerp(18, 128, tone));
            cr = Math.round(lerp(mono, socketLut[sIdx], pal.fleshStrength));
            cg = Math.round(lerp(mono, socketLut[sIdx + 1], pal.fleshStrength));
            cb = Math.round(lerp(mono + 3, socketLut[sIdx + 2], pal.fleshStrength));
            lum = tone * 0.68;
            evalOut.hit = true;
          }
        }
      }
    }

    evalOut.r = cr;
    evalOut.g = cg;
    evalOut.b = cb;
    evalOut.lum = lum;
    evalOut.alpha = clamp(lum * 1.25, 0.08, 1);
    evalOut.flipMul = flipMul;
    evalOut.forceBit = forceBit;
    evalOut.panic = eye.panicLevel;
    return evalOut;
  }

  // ---- Main Render Loop ----
  function render(dt) {
    const { width, height, cols, rows, cellW, cellH, bits, bitPhase, bitSpeed, cellNoise, elapsed } =
      state;
    const pal = PALETTES[state.paletteIndex];
    const tremorMult = TREMOR_LEVELS[state.tremorIndex].mult;

    // Deep obsidian void background
    ctx.fillStyle = '#030305';
    ctx.fillRect(0, 0, width, height);

    const centerX = width * 0.5;
    const centerY = height * 0.5;
    const mainPanic = eyes[0].panicLevel;

    // Compute union bounding box of all 5 eyes
    let minX = width;
    let maxX = 0;
    let minY = height;
    let maxY = 0;
    for (let i = 0; i < eyes.length; i++) {
      const e = eyes[i];
      if (e.minX < minX) minX = e.minX;
      if (e.maxX > maxX) maxX = e.maxX;
      if (e.minY < minY) minY = e.minY;
      if (e.maxY > maxY) maxY = e.maxY;
    }

    // ---- Subtle Atmospheric Multi-Stop Backlight Glow behind the 5-eye Cluster ----
    const clusterR = Math.max(maxX - minX, maxY - minY) * 0.56;
    const glowAlpha = pal.glowAlpha * (0.85 + mainPanic * 0.55);
    const bgGrad = ctx.createRadialGradient(centerX, centerY, clusterR * 0.06, centerX, centerY, clusterR * 1.15);
    bgGrad.addColorStop(0, `rgba(${pal.glowRgb}, ${glowAlpha.toFixed(3)})`);
    bgGrad.addColorStop(0.52, `rgba(${pal.glowRgb}, ${(glowAlpha * 0.35).toFixed(3)})`);
    bgGrad.addColorStop(1, 'rgba(3, 3, 5, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle concentrated iris ember aura behind each open eyeball
    for (let i = 0; i < eyes.length; i++) {
      const e = eyes[i];
      if (e.openFactor < 0.25) continue;
      // Convert local iris offset back to screen space (inverse tilt = +tilt)
      const ix = e.cx + e.irisLocalX * e.cosT + e.irisLocalY * e.sinT;
      const iy = e.cy - e.irisLocalX * e.sinT + e.irisLocalY * e.cosT;
      const aR = e.irisOuterR * 2.4;
      const iAlpha = pal.glowAlpha * (0.45 + e.panicLevel * 0.45) * e.openFactor;
      const irisGlow = ctx.createRadialGradient(ix, iy, e.pupilR * 0.5, ix, iy, aR);
      irisGlow.addColorStop(0, `rgba(${pal.glowRgb}, ${iAlpha.toFixed(3)})`);
      irisGlow.addColorStop(1, 'rgba(3, 3, 5, 0)');
      ctx.fillStyle = irisGlow;
      ctx.fillRect(ix - aR, iy - aR, aR * 2, aR * 2);
    }

    ctx.font = `500 ${state.fontSize}px 'JetBrains Mono', 'Cascadia Code', 'Fira Code', 'Consolas', monospace`;

    const startCol = Math.max(0, Math.floor(minX / cellW));
    const endCol = Math.min(cols - 1, Math.ceil(maxX / cellW));
    const startRow = Math.max(0, Math.floor(minY / cellH));
    const endRow = Math.min(rows - 1, Math.ceil(maxY / cellH));

    // Sparse ambient binary dust outside cluster
    for (let r = 0; r < rows; r += 2) {
      const py = (r + 0.5) * cellH;
      for (let c = 0; c < cols; c += 3) {
        if (c >= startCol && c <= endCol && r >= startRow && r <= endRow) continue;
        const idx = r * cols + c;
        if (cellNoise[idx] > 0.1) continue;

        bitPhase[idx] += dt * bitSpeed[idx] * (0.4 + mainPanic * 0.7);
        if (bitPhase[idx] >= 1) {
          bitPhase[idx] -= Math.floor(bitPhase[idx]);
          bits[idx] ^= 1;
        }

        const px = (c + 0.5) * cellW;
        const dNorm = Math.hypot((px - centerX) / (width * 0.55), (py - centerY) / (height * 0.55));
        const alpha = clamp((1 - dNorm) * 0.075, 0.01, 0.065);
        ctx.fillStyle = `rgba(155, 152, 158, ${alpha.toFixed(3)})`;
        ctx.fillText(bits[idx] === 1 ? '1' : '0', px, py);
      }
    }

    // ---- Main 5-Eye Binary Rendering Pass ----
    const veinLut = pal.veinLut;
    const socketLut = pal.socketLut;

    for (let r = startRow; r <= endRow; r++) {
      const py = (r + 0.5) * cellH;
      const isGlitchRow =
        state.glitchActive && r >= state.glitchRow && r < state.glitchRow + state.glitchBand;

      for (let c = startCol; c <= endCol; c++) {
        const idx = r * cols + c;
        const px = (c + 0.5) * cellW;

        let bestPriority = 0;
        let cr = 0;
        let cg = 0;
        let cb = 0;
        let lum = 0;
        let alpha = 0;
        let flipMul = 0.7;
        let forceBit = -1;
        let cellPanic = mainPanic;

        for (let i = 0; i < eyes.length; i++) {
          const eye = eyes[i];
          if (px < eye.minX || px > eye.maxX || py < eye.minY || py > eye.maxY) continue;

          const res = evaluateEye(eye, px, py, c, r, pal);
          if (!res.hit) continue;

          const priority = res.insideEye ? 3 : res.isRim ? 2 : 1;

          if (priority > bestPriority) {
            bestPriority = priority;
            cr = res.r;
            cg = res.g;
            cb = res.b;
            lum = res.lum;
            alpha = res.alpha;
            flipMul = res.flipMul;
            forceBit = res.forceBit;
            cellPanic = res.panic;
            if (priority === 3) break;
          } else if (priority === bestPriority && res.lum > lum) {
            cr = res.r;
            cg = res.g;
            cb = res.b;
            lum = res.lum;
            alpha = res.alpha;
            flipMul = Math.max(flipMul, res.flipMul);
            forceBit = res.forceBit;
            cellPanic = Math.max(cellPanic, res.panic);
          }
        }

        // Subtle dark connective membrane weaving between the 5 clustered eyes
        if (bestPriority === 0) {
          const dCluster = Math.hypot((px - centerX) / (clusterR * 0.92), (py - centerY) / (clusterR * 0.8));
          if (dCluster < 1.0) {
            const tissueWave =
              Math.sin(px * 0.035 + Math.sin(py * 0.025) * 2.1) *
              Math.cos(py * 0.04 - Math.sin(px * 0.02) * 1.8);
            if (tissueWave > 0.24 && hash2D(c, r) > 0.42) {
              const fade = Math.pow(1 - dCluster, 1.55);
              const tTone = clamp(fade * 0.34 * (tissueWave - 0.18), 0, 0.35);
              const sIdx = Math.round(tTone * 255) * 3;
              cr = socketLut[sIdx];
              cg = socketLut[sIdx + 1];
              cb = socketLut[sIdx + 2];
              lum = tTone * 0.55;
              alpha = clamp(fade * 0.42, 0.05, 0.4);
            }
          }
        }

        // Corrupted horizontal crimson glitch tear
        if (isGlitchRow && lum > 0.05) {
          const gIdx = Math.round(clamp(0.45 + lum * 0.5, 0, 1) * 255) * 3;
          cr = Math.round(lerp(cr, veinLut[gIdx], 0.82));
          cg = Math.round(lerp(cg, veinLut[gIdx + 1], 0.82));
          cb = Math.round(lerp(cb, veinLut[gIdx + 2], 0.82));
          alpha = clamp(alpha + 0.32, 0.2, 1);
          flipMul = 9.0;
        }

        if (lum < 0.03) continue;

        // Advance binary bit flicker
        bitPhase[idx] += dt * bitSpeed[idx] * flipMul;
        if (bitPhase[idx] >= 1) {
          bitPhase[idx] -= Math.floor(bitPhase[idx]);
          if (forceBit === 0) {
            bits[idx] = Math.random() < 0.88 ? 0 : 1;
          } else if (forceBit === 1) {
            bits[idx] = Math.random() < 0.88 ? 1 : 0;
          } else {
            bits[idx] ^= 1;
          }
        }

        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(2)})`;

        const ch = forceBit === 1 ? '1' : bits[idx] === 1 ? '1' : '0';
        const glitchX = isGlitchRow ? Math.sin(elapsed * 120 + r) * 4.5 : 0;
        const shiverX =
          bestPriority === 3 && cellPanic > 0.62 ? (Math.random() - 0.5) * 1.15 * tremorMult : 0;
        ctx.fillText(ch, px + glitchX + shiverX, py);
      }
    }
  }

  // ---- Main Loop ----
  function loop(timestamp) {
    if (!state.lastFrameTime) state.lastFrameTime = timestamp;
    const dt = Math.min((timestamp - state.lastFrameTime) / 1000, 0.05);
    state.lastFrameTime = timestamp;
    state.elapsed += dt;

    updateCluster(dt);
    render(dt);

    requestAnimationFrame(loop);
  }

  // ---- UI Visibility Helper ----
  function setUiHidden(hidden) {
    state.uiHidden = hidden;
    hudTop.classList.toggle('hidden', hidden);
    hudBottom.classList.toggle('hidden', hidden);
    restoreUiBtn.classList.toggle('visible', hidden);
  }

  function applyPaletteUI() {
    const pal = PALETTES[state.paletteIndex];
    paletteText.textContent = pal.name;
    paletteSwatch.style.background = pal.swatch;
  }

  // ---- Event Listeners ----
  function updatePointer(clientX, clientY) {
    state.mouseInside = true;
    state.lastMouseMoveTime = state.elapsed;
    state.mouseX = clientX;
    state.mouseY = clientY;
  }

  window.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY));
  window.addEventListener('mouseleave', () => {
    state.mouseInside = false;
  });

  window.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );

  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 0) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );

  canvas.addEventListener('click', () => {
    triggerClusterTwitch();
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.mode = btn.dataset.mode;
      modeButtons.forEach((b) => b.classList.toggle('active', b === btn));
      if (state.mode === 'auto') {
        eyes.forEach((eye) => pickNextEyeTarget(eye));
      }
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

  blinkBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerClusterTwitch();
  });

  hideUiBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setUiHidden(true);
  });

  restoreUiBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setUiHidden(false);
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      triggerClusterTwitch();
    } else if (e.key === 'h' || e.key === 'H') {
      setUiHidden(!state.uiHidden);
    }
  });

  window.addEventListener('resize', resize);

  resize();
  applyPaletteUI();
  eyes.forEach((eye) => pickNextEyeTarget(eye));
  requestAnimationFrame(loop);
})();
