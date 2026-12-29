'use strict';

(() => {
  // Polyfill roundRect pro starší mobilní prohlížeče
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const rad = typeof r === 'number' ? Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2) : 6;
      this.moveTo(x + rad, y);
      this.arcTo(x + w, y, x + w, y + h, rad);
      this.arcTo(x + w, y + h, x, y + h, rad);
      this.arcTo(x, y + h, x, y, rad);
      this.arcTo(x, y, x + w, y, rad);
      this.closePath();
      return this;
    };
  }

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // UI odkazy
  const hudTop = document.getElementById('hud-top');
  const hudBottom = document.getElementById('hud-bottom');
  const alertBannerRow = document.getElementById('alertBannerRow');
  const questPanel = document.getElementById('questPanel');
  const questList = document.getElementById('questList');
  const questToggleBtn = document.getElementById('questToggleBtn');
  const timerDisplay = document.getElementById('timerDisplay');
  const roomNameEl = document.getElementById('roomName');
  const sheepAlertEl = document.getElementById('sheepAlert');
  const darkAlertEl = document.getElementById('darkAlert');
  const inventoryBar = document.getElementById('inventoryBar');
  const actionPromptBtn = document.getElementById('desktopActionBtn');
  const actionPromptText = document.getElementById('actionPromptText');
  const touchControls = document.getElementById('touchControls');
  const joystickZone = document.getElementById('joystickZone');
  const joystickKnob = document.getElementById('joystickKnob');
  const touchActionBtn = document.getElementById('touchActionBtn');
  const mobileActionLabel = document.getElementById('mobileActionLabel');

  const startOverlay = document.getElementById('startOverlay');
  const keypadOverlay = document.getElementById('keypadOverlay');
  const helpOverlay = document.getElementById('helpOverlay');
  const victoryOverlay = document.getElementById('victoryOverlay');

  const WORLD_W = 1480;
  const WORLD_H = 980;
  const PEN_BOUNDS = { x: 46, y: 58, w: 280, h: 224 };

  const ROOMS = [
    { name: 'Zahrada', x: 0, y: 0, w: 460, h: 980 },
    { name: 'Obývák', x: 460, y: 0, w: 520, h: 490 },
    { name: 'Kuchyň', x: 980, y: 0, w: 500, h: 490 },
    { name: 'Chodba & kočky', x: 460, y: 490, w: 520, h: 490 },
    { name: 'Vstup do sklepa', x: 980, y: 490, w: 500, h: 490 },
  ];

  const WALLS = [
    { x: 0, y: 0, w: WORLD_W, h: 24 },
    { x: 0, y: WORLD_H - 24, w: WORLD_W, h: 24 },
    { x: 0, y: 0, w: 24, h: WORLD_H },
    { x: WORLD_W - 24, y: 0, w: 24, h: WORLD_H },
    { x: 40, y: 52, w: 292, h: 12, kind: 'fence' },
    { x: 40, y: 52, w: 12, h: 236, kind: 'fence' },
    { x: 320, y: 52, w: 12, h: 236, kind: 'fence' },
    { x: 40, y: 276, w: 106, h: 12, kind: 'fence' },
    { x: 230, y: 276, w: 102, h: 12, kind: 'fence' },
    { x: 454, y: 24, w: 18, h: 366 },
    { x: 454, y: 515, w: 18, h: 445 },
    { x: 974, y: 24, w: 18, h: 151 },
    { x: 974, y: 300, w: 18, h: 198 },
    { x: 472, y: 484, w: 168, h: 18 },
    { x: 770, y: 484, w: 210, h: 18 },
    { x: 980, y: 484, w: 476, h: 18 },
    { x: 974, y: 502, w: 18, h: 158 },
    { x: 974, y: 795, w: 18, h: 165 },
    { x: 525, y: 80, w: 145, h: 52, kind: 'couch' },
    { x: 1120, y: 54, w: 270, h: 56, kind: 'counter' },
    { x: 1360, y: 180, w: 72, h: 110, kind: 'fridge' },
    { x: 60, y: 710, w: 175, h: 135, kind: 'pond' },
  ];

  const DECORS = [
    { x: 540, y: 170, w: 110, h: 66, kind: 'rug', color: '#991b1b' },
    { x: 565, y: 640, w: 140, h: 90, kind: 'rug', color: '#4338ca' },
    { x: 1140, y: 240, w: 115, h: 72, kind: 'table' },
    { x: 840, y: 545, w: 54, h: 36, kind: 'bowlSpot' },
    { x: 520, y: 540, w: 48, h: 48, kind: 'catTree' },
    { x: 910, y: 870, w: 52, h: 38, kind: 'litter' },
  ];

  const TOMAS_JUDGMENTS = [
    'Ondro, tady je fakt neskutečnej bordel!',
    'Jak v tomhle můžeš bydlet?! Ale dobrá, odnesu to...',
    'Zase krabice! Říkal jsem ti, ať to vyhodíš!',
    'Jednou ti pomůžu, ale fakt tě za tohle odsuzuju!',
    'Kočičí chlupy i na krabici od bot... klasickej Ondra.',
  ];

  const KLARA_MEDIATIONS = [
    'Ondro, pojďme najít konstruktivní dohodu. Dej si pauzu u jezírka.',
    'V rámci mediační dohody teď na chvíli necháš dveře volné, ano?',
    'Respektuj pravidla hry, Ondro! Odpočiň si na zahradě.',
  ];

  const PATRIK_LINES = [
    'Já se tu jen poflakuju... a zrovna teď utečou ovce!',
    'Pojďte zpátky, holky! Bééé!',
    'Hlavně v klidu, nikam se nežeňme...',
    'Ovce v ohradě, klid v duši.',
  ];

  const ONDRA_TAUNTS = [
    'Hehe, přes tenhle bordel jen tak neprojdete!',
    'Kočky, na místa! Schovávaná pokračuje!',
    'Ups, asi vypadly pojistky! Kde je baterka?',
    'Anička dole drží rekord, jen tak ji nenajdete!',
  ];

  // Viewport & HiDPI metrika
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let viewScale = 1;
  let dpr = 1;

  // Stav hry & HUD cache (zamezuje zbytečnému přepisování DOM 60× za sekundu)
  let state = null;
  let running = false;
  let lastFrame = 0;
  let showHintArrow = true;
  let questPanelOpen = false;
  let hudCache = {};

  const keys = {};
  let joystickVec = { x: 0, y: 0 };
  let moveTarget = null;
  let tapRipple = null;

  function isMobileLayout() {
    return (
      viewW <= 900 ||
      viewH <= 520 ||
      window.matchMedia('(pointer: coarse)').matches
    );
  }

  function computeViewScale() {
    if (viewW < 680 || viewH < 500) {
      return Math.max(0.62, Math.min(0.95, Math.min(viewW / 560, viewH / 460)));
    }
    return 1;
  }

  function getCameraBounds() {
    const visibleW = viewW / viewScale;
    const visibleH = viewH / viewScale;
    let camX = state.camera.x - visibleW / 2;
    let camY = state.camera.y - visibleH / 2;
    if (WORLD_W > visibleW) camX = Math.max(0, Math.min(WORLD_W - visibleW, camX));
    else camX = (WORLD_W - visibleW) / 2;
    if (WORLD_H > visibleH) camY = Math.max(0, Math.min(WORLD_H - visibleH, camY));
    else camY = (WORLD_H - visibleH) / 2;
    return { camX, camY, visibleW, visibleH };
  }

  function randomCode() {
    return [0, 1, 2].map(() => Math.floor(Math.random() * 9) + 1);
  }

  function createInitialState() {
    return {
      time: 0,
      elapsed: 0,
      won: false,
      code: randomCode(),
      enteredCode: '',
      activeChar: 'tomas',
      lightsOff: false,
      sheepWaveCount: 0,
      nextSheepEscapeAt: 5.5,
      sheepKeyDropped: false,
      stats: { clutterCleared: 0, sheepHerded: 0, mediations: 0, fusesFixed: 0 },
      inventory: { clue1: false, clue2: false, clue3: false, tuna: false, catsFed: false, key: false },
      camera: { x: 360, y: 440 },
      chars: {
        tomas: { id: 'tomas', name: 'Tomáš', x: 380, y: 440, vx: 0, vy: 0, facingX: 1, radius: 18 },
        klara: { id: 'klara', name: 'Klára', x: 325, y: 485, vx: 0, vy: 0, facingX: 1, radius: 18 },
        patrik: { id: 'patrik', name: 'Patrik', x: 235, y: 365, vx: 0, vy: 0, facingX: 1, radius: 18 },
      },
      ondra: {
        id: 'ondra', name: 'Ondra', x: 740, y: 280, vx: 0, vy: 0, facingX: -1,
        radius: 19, calmTimer: 0, sabotageCooldown: 11, waypoint: { x: 760, y: 260 },
      },
      anicka: { id: 'anicka', name: 'Anička', x: 1315, y: 725, released: false, nextHintAt: 14 },
      clutter: [
        { id: 'c1', x: 785, y: 110, w: 66, h: 52, kind: 'boxes', label: 'Bordel (Tomáš)', cleared: false },
        { id: 'c2', x: 645, y: 428, w: 112, h: 48, kind: 'laundry', label: 'Hora prádla (Tomáš)', cleared: false },
        { id: 'c3', x: 1245, y: 318, w: 72, h: 56, kind: 'boxes', label: 'Krabice (Tomáš)', cleared: false },
      ],
      items: {
        clue1: { x: 890, y: 112, taken: false, label: 'Lístek č. 1' },
        clue2: { x: 1385, y: 355, taken: false, label: 'Magnetka č. 2' },
        clue3: { x: 545, y: 860, taken: false, label: 'Šifra č. 3 (Klára)' },
        tuna: { x: 1235, y: 132, taken: false, label: 'Miska s tuňákem' },
        key: { x: 185, y: 170, visible: false, taken: false, label: 'Klíč od sklepa' },
        fuseBox: { x: 1035, y: 66 },
        bowlSpot: { x: 867, y: 563 },
        basementDoor: { x: 1215, y: 725 },
      },
      cats: [
        { id: 1, x: 965, y: 690, homeX: 965, homeY: 690, color: '#f97316', stripe: '#c2410c', chubby: true, blocker: true, eating: false, sleeping: false },
        { id: 2, x: 970, y: 730, homeX: 970, homeY: 730, color: '#64748b', stripe: '#334155', chubby: true, blocker: true, eating: false, sleeping: false },
        { id: 3, x: 962, y: 770, homeX: 962, homeY: 770, color: '#1f2937', stripe: null, chubby: true, blocker: true, eating: false, sleeping: false },
        { id: 4, x: 590, y: 270, homeX: 590, homeY: 270, color: '#eab308', stripe: '#a16207', chubby: false, blocker: false, eating: false, sleeping: true },
        { id: 5, x: 1100, y: 390, homeX: 1100, homeY: 390, color: '#e2e8f0', stripe: '#94a3b8', chubby: false, blocker: false, eating: false, sleeping: false, phase: 1.2 },
        { id: 6, x: 650, y: 780, homeX: 650, homeY: 780, color: '#d97706', stripe: '#78350f', chubby: false, blocker: false, eating: false, sleeping: false, phase: 2.8 },
        { id: 7, x: 840, y: 340, homeX: 840, homeY: 340, color: '#475569', stripe: null, chubby: false, blocker: false, eating: false, sleeping: true },
      ],
      sheep: [
        { id: 1, x: 115, y: 140, vx: 0, vy: 0, escaped: false, targetX: 120, targetY: 140 },
        { id: 2, x: 190, y: 125, vx: 0, vy: 0, escaped: false, targetX: 195, targetY: 130 },
        { id: 3, x: 255, y: 165, vx: 0, vy: 0, escaped: false, targetX: 250, targetY: 160 },
      ],
      bubbles: [],
      particles: [],
      confetti: [],
      stepSoundAccum: 0,
    };
  }

  function addBubble(anchorOrPos, text, duration = 3.2, color = '#ffffff') {
    state.bubbles.push({
      anchor: typeof anchorOrPos === 'string' ? anchorOrPos : null,
      x: typeof anchorOrPos === 'object' ? anchorOrPos.x : 0,
      y: typeof anchorOrPos === 'object' ? anchorOrPos.y : 0,
      text,
      ttl: duration,
      color,
    });
    if (state.bubbles.length > 5) state.bubbles.shift();
  }

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * 90;
      state.particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 20,
        r: 3 + Math.random() * 4, color, ttl: 0.45 + Math.random() * 0.4,
      });
    }
  }

  function spawnConfetti() {
    const colors = ['#f59e0b', '#34d399', '#a78bfa', '#f472b6', '#38bdf8', '#fde047'];
    for (let i = 0; i < 110; i++) {
      state.confetti.push({
        x: Math.random() * viewW,
        y: -20 - Math.random() * 240,
        vx: (Math.random() - 0.5) * 90,
        vy: 85 + Math.random() * 140,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 8,
        color: colors[i % colors.length],
      });
    }
  }

  function getActiveChar() {
    return state.chars[state.activeChar];
  }

  function switchCharacter(id) {
    if (!state || !state.chars[id] || state.activeChar === id) return;
    state.activeChar = id;
    moveTarget = null;
    window.SoundFX.switchChar();
    document.querySelectorAll('.char-card').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.char === id);
    });
    const greetings = {
      tomas: 'Jdu na to. Snad tu není další hromada bordelu...',
      klara: 'Jsem připravena na mediaci i šifry.',
      patrik: 'Pohoda, kde jsou ty ovečky?',
    };
    addBubble(id, greetings[id], 2.2);
    updateHUD(true);
  }

  function resolveCircleRect(ent, rect) {
    const closestX = Math.max(rect.x, Math.min(ent.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(ent.y, rect.y + rect.h));
    const dx = ent.x - closestX;
    const dy = ent.y - closestY;
    const distSq = dx * dx + dy * dy;
    const r = ent.radius;
    if (distSq < r * r) {
      const d = Math.sqrt(distSq);
      if (d > 0.001) {
        const overlap = r - d;
        ent.x += (dx / d) * overlap;
        ent.y += (dy / d) * overlap;
      } else {
        const leftPen = Math.abs(ent.x - rect.x);
        const rightPen = Math.abs(rect.x + rect.w - ent.x);
        const topPen = Math.abs(ent.y - rect.y);
        const botPen = Math.abs(rect.y + rect.h - ent.y);
        const m = Math.min(leftPen, rightPen, topPen, botPen);
        if (m === leftPen) ent.x = rect.x - r;
        else if (m === rightPen) ent.x = rect.x + rect.w + r;
        else if (m === topPen) ent.y = rect.y - r;
        else ent.y = rect.y + rect.h + r;
      }
    }
  }

  function getSolidRects(forSheep = false) {
    const rects = [...WALLS];
    for (const c of state.clutter) {
      if (!c.cleared) rects.push(c);
    }
    if (!state.inventory.catsFed && !forSheep) {
      rects.push({ x: 952, y: 660, w: 46, h: 135 });
    }
    return rects;
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function isInsidePen(s) {
    return (
      s.x > PEN_BOUNDS.x + 12 &&
      s.x < PEN_BOUNDS.x + PEN_BOUNDS.w - 12 &&
      s.y > PEN_BOUNDS.y + 12 &&
      s.y < PEN_BOUNDS.y + PEN_BOUNDS.h - 4
    );
  }

  function randomPenSpot() {
    return {
      x: PEN_BOUNDS.x + 36 + Math.random() * (PEN_BOUNDS.w - 72),
      y: PEN_BOUNDS.y + 36 + Math.random() * (PEN_BOUNDS.h - 80),
    };
  }

  function getSheepHomeWaypoint(s) {
    if (s.x > 460) return { x: 425, y: 452 };
    if (s.y > 286) {
      if (s.x < 156 || s.x > 220) return { x: 188, y: 308 };
      return { x: 188, y: 230 };
    }
    return { x: 188, y: 170 };
  }

  function countEscapedSheep() {
    return state.sheep.filter((s) => s.escaped).length;
  }

  function triggerSheepEscape() {
    state.sheepWaveCount += 1;
    const targets = [
      { x: 340, y: 570 },
      { x: 540, y: 445 },
      { x: 270, y: 650 },
    ];
    state.sheep.forEach((s, i) => {
      s.escaped = true;
      s.returning = false;
      s.x = 185 + (i - 1) * 24;
      s.y = 305 + i * 16;
      s.targetX = targets[i].x + (Math.random() - 0.5) * 50;
      s.targetY = targets[i].y + (Math.random() - 0.5) * 50;
    });
    window.SoundFX.baa();
    addBubble('patrik', 'Jejda! Ovečky zdrhly z ohrady! Přepni na mě a zažeň je!', 4.2, '#fef08a');
    updateHUD(true);
  }

  function findNearestInteraction() {
    const p = getActiveChar();
    const candidates = [];

    if (dist(p, state.ondra) < 92 && state.ondra.calmTimer <= 0) {
      candidates.push({
        type: 'mediate',
        dist: dist(p, state.ondra),
        label: p.id === 'klara' ? 'Zmediovat Ondru' : 'Na Ondru pošli Kláru',
        canDo: p.id === 'klara',
        target: state.ondra,
      });
    }

    for (const c of state.clutter) {
      if (c.cleared) continue;
      const center = { x: c.x + c.w / 2, y: c.y + c.h / 2 };
      const d = dist(p, center);
      if (d < Math.max(c.w, c.h) * 0.65 + 52) {
        candidates.push({
          type: 'clutter',
          dist: d,
          item: c,
          label: p.id === 'tomas' ? 'Odsunout bordel' : 'Přepni na Tomáše',
          canDo: p.id === 'tomas',
          target: center,
        });
      }
    }

    if (countEscapedSheep() > 0) {
      const nearSheep = state.sheep.find((s) => s.escaped && dist(p, s) < 135);
      if (nearSheep) {
        candidates.push({
          type: 'herdSheep',
          dist: dist(p, nearSheep),
          label: p.id === 'patrik' ? 'Zahnat ovečky' : 'Přepni na Patrika',
          canDo: p.id === 'patrik',
          target: nearSheep,
        });
      }
    }

    if (state.lightsOff && dist(p, state.items.fuseBox) < 82) {
      candidates.push({
        type: 'fuse',
        dist: dist(p, state.items.fuseBox),
        label: 'Nahodit pojistky',
        canDo: true,
        target: state.items.fuseBox,
      });
    }

    const pickupChecks = [
      { key: 'clue1', label: 'Sebrat 1. číslici', reqChar: null },
      { key: 'clue2', label: 'Sebrat 2. číslici', reqChar: null },
      { key: 'clue3', label: 'Rozluštit šifru', reqChar: 'klara' },
      { key: 'tuna', label: 'Vzít tuňáka', reqChar: null },
      { key: 'key', label: 'Sebrat klíč', reqChar: null },
    ];
    for (const pc of pickupChecks) {
      const it = state.items[pc.key];
      if (it.taken) continue;
      if (pc.key === 'key' && !it.visible) continue;
      const d = dist(p, it);
      if (d < 72) {
        const ok = !pc.reqChar || p.id === pc.reqChar;
        candidates.push({
          type: 'pickup',
          key: pc.key,
          dist: d,
          label: ok ? pc.label : 'Šifru rozluští Klára',
          canDo: ok,
          target: it,
        });
      }
    }

    if (state.inventory.tuna && !state.inventory.catsFed && dist(p, state.items.bowlSpot) < 90) {
      candidates.push({
        type: 'feedCats',
        dist: dist(p, state.items.bowlSpot),
        label: 'Položit tuňáka kočkám',
        canDo: true,
        target: state.items.bowlSpot,
      });
    }

    if (dist(p, state.items.basementDoor) < 96) {
      candidates.push({
        type: 'basementDoor',
        dist: dist(p, state.items.basementDoor),
        label: state.inventory.key ? 'Odemknout sklep 🔐' : 'Chybí klíč od zámku!',
        canDo: true,
        target: state.items.basementDoor,
      });
    }

    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0] || null;
  }

  function performAction() {
    if (!state || state.won || !keypadOverlay.classList.contains('hidden')) return;
    window.SoundFX.unlock();
    const p = getActiveChar();
    const action = findNearestInteraction();

    if (!action) {
      if (p.id === 'patrik' && countEscapedSheep() > 0) {
        window.SoundFX.whistle();
        addBubble('patrik', 'Fííí! Ovečky, všechny zpátky do ohrady!', 2.4, '#dcfce7');
        state.sheep.forEach((s) => {
          if (s.escaped) {
            s.returning = true;
            spawnParticles(s.x, s.y - 8, '#86efac', 6);
          }
        });
        return;
      }
      addBubble(p.id, 'Tady zrovna nic není.', 1.4);
      return;
    }

    if (!action.canDo) {
      window.SoundFX.error();
      addBubble(p.id, action.label, 2.4, '#fecaca');
      return;
    }

    if (action.type === 'mediate') {
      state.ondra.calmTimer = 14;
      state.stats.mediations += 1;
      window.SoundFX.mediate();
      spawnParticles(state.ondra.x, state.ondra.y - 10, '#34d399', 16);
      const line = KLARA_MEDIATIONS[state.stats.mediations % KLARA_MEDIATIONS.length];
      addBubble('klara', line, 3.3, '#ede9fe');
      addBubble('ondra', 'Dobře, Kláro, máš pravdu... jdu si sednout k jezírku.', 3.4, '#ccfbf1');
    } else if (action.type === 'clutter') {
      action.item.cleared = true;
      state.stats.clutterCleared += 1;
      window.SoundFX.pushBox();
      spawnParticles(action.item.x + action.item.w / 2, action.item.y + action.item.h / 2, '#d97706', 18);
      const msg = TOMAS_JUDGMENTS[state.stats.clutterCleared % TOMAS_JUDGMENTS.length];
      addBubble('tomas', msg, 3.2, '#fef3c7');
    } else if (action.type === 'herdSheep') {
      window.SoundFX.whistle();
      let pushed = 0;
      state.sheep.forEach((s) => {
        if (s.escaped && dist(p, s) < 280) {
          s.returning = true;
          spawnParticles(s.x, s.y - 8, '#86efac', 8);
          pushed++;
        }
      });
      if (pushed > 0) addBubble('patrik', 'Kšá, zpátky do ohrady, holky!', 2.3, '#dcfce7');
    } else if (action.type === 'fuse') {
      state.lightsOff = false;
      state.stats.fusesFixed += 1;
      window.SoundFX.switchClick();
      spawnParticles(state.items.fuseBox.x, state.items.fuseBox.y, '#fde047', 14);
      addBubble(p.id, 'Budiž světlo! Ondro, tohle bylo nefér!', 2.6, '#fef08a');
    } else if (action.type === 'pickup') {
      const k = action.key;
      state.items[k].taken = true;
      state.inventory[k] = true;
      window.SoundFX.pickup();
      spawnParticles(state.items[k].x, state.items[k].y, '#fbbf24', 16);
      if (k === 'clue1') addBubble(p.id, `Mám 1. číslici kódu: ${state.code[0]}!`, 3.2, '#fde68a');
      else if (k === 'clue2') addBubble(p.id, `Na lednici byla 2. číslice: ${state.code[1]}!`, 3.2, '#fde68a');
      else if (k === 'clue3') addBubble('klara', `Rozluštila jsem Ondrovu šifru! 3. číslice je ${state.code[2]}!`, 3.5, '#ede9fe');
      else if (k === 'tuna') addBubble(p.id, 'Super, voňavý tuňák! Teď ho dej do misky v chodbě!', 3.2, '#bae6fd');
      else if (k === 'key') addBubble(p.id, 'Máme klíč od visacího zámku ke sklepu!', 3.2, '#a7f3d0');
    } else if (action.type === 'feedCats') {
      state.inventory.catsFed = true;
      window.SoundFX.meow();
      spawnParticles(state.items.bowlSpot.x, state.items.bowlSpot.y, '#f97316', 18);
      state.cats.forEach((cat, idx) => {
        if (cat.blocker) {
          cat.eating = true;
          cat.targetX = state.items.bowlSpot.x + (idx - 1) * 26;
          cat.targetY = state.items.bowlSpot.y + 18 + (idx % 2) * 10;
        }
      });
      addBubble(p.id, 'Mňam! Kočky šly na tuňáka, cesta ke sklepu je volná!', 3.4, '#fed7aa');
    } else if (action.type === 'basementDoor') {
      if (!state.inventory.key) {
        window.SoundFX.error();
        addBubble(p.id, 'Je tu visací zámek! Nejdřív s Patrikem zažeň ovečky pro klíč.', 3.4, '#fecaca');
      } else {
        openKeypadModal();
      }
    }

    updateHUD(true);
  }

  function openKeypadModal() {
    state.enteredCode = '';
    renderKeypad();
    keypadOverlay.classList.remove('hidden');
  }

  function renderKeypad() {
    const clueStrip = document.getElementById('keypadClues');
    const clues = [
      { ok: state.inventory.clue1, label: '1.', val: state.code[0] },
      { ok: state.inventory.clue2, label: '2.', val: state.code[1] },
      { ok: state.inventory.clue3, label: '3.', val: state.code[2] },
    ];
    clueStrip.innerHTML = clues
      .map((c) => `<div class="clue-note ${c.ok ? '' : 'missing'}">${c.label} číslice: ${c.ok ? c.val : '?'}</div>`)
      .join('');

    const display = document.getElementById('codeDisplay');
    display.textContent = state.enteredCode.padEnd(3, '_').split('').join(' ');
    document.getElementById('keypadMsg').textContent = '';
  }

  function handleKeypadInput(digit, action) {
    if (action === 'clear') {
      state.enteredCode = '';
      renderKeypad();
      return;
    }
    if (action === 'submit') {
      if (state.enteredCode === state.code.join('')) {
        keypadOverlay.classList.add('hidden');
        triggerVictory();
      } else {
        window.SoundFX.error();
        document.getElementById('keypadMsg').textContent = 'Špatný kód! Zkontroluj nalezené nápovědy.';
        state.enteredCode = '';
        document.getElementById('codeDisplay').textContent = '_ _ _';
      }
      return;
    }
    if (digit !== undefined && state.enteredCode.length < 3) {
      window.SoundFX.switchClick();
      state.enteredCode += digit;
      renderKeypad();
    }
  }

  function triggerVictory() {
    state.won = true;
    state.anicka.released = true;
    window.SoundFX.victory();
    spawnConfetti();

    const totalSecs = Math.floor(state.elapsed);
    const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
    const secs = String(totalSecs % 60).padStart(2, '0');

    document.getElementById('victoryStats').innerHTML = `
      <div class="stat-box"><div class="stat-val">${mins}:${secs}</div><div class="stat-label">Celkový čas hledání</div></div>
      <div class="stat-box"><div class="stat-val">${state.stats.clutterCleared}×</div><div class="stat-label">Tomáš odsunul bordel</div></div>
      <div class="stat-box"><div class="stat-val">${state.stats.sheepHerded}×</div><div class="stat-label">Patrik zahnal ovečku</div></div>
      <div class="stat-box"><div class="stat-val">${state.stats.mediations}×</div><div class="stat-label">Klára zmediovala Ondru</div></div>
    `;

    document.getElementById('shareFeedback').textContent = '';
    setTimeout(() => victoryOverlay.classList.remove('hidden'), 650);
  }

  function syncQuestPanelVisibility() {
    if (!state) return;
    questPanel.classList.toggle('hidden', !questPanelOpen);
    questToggleBtn.classList.toggle('active', questPanelOpen);
  }

  function syncResponsiveControls() {
    if (!state) return;
    const mobile = isMobileLayout();
    touchControls.classList.toggle('hidden', !mobile);
    touchControls.classList.toggle('visible', mobile);
  }

  function updateHUD(force = false) {
    if (!state) return;

    const totalSecs = Math.floor(state.elapsed);
    if (force || hudCache.sec !== totalSecs) {
      hudCache.sec = totalSecs;
      const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
      const secs = String(totalSecs % 60).padStart(2, '0');
      timerDisplay.textContent = `${mins}:${secs}`;
    }

    const p = getActiveChar();
    const room = ROOMS.find((r) => p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h);
    const roomText = room ? room.name : 'Zahrada';
    if (force || hudCache.room !== roomText) {
      hudCache.room = roomText;
      roomNameEl.textContent = roomText;
    }

    const escaped = countEscapedSheep();
    const alertSig = `${escaped}|${state.lightsOff}|${state.activeChar}`;
    if (force || hudCache.alertSig !== alertSig) {
      hudCache.alertSig = alertSig;
      sheepAlertEl.classList.toggle('hidden', escaped === 0);
      sheepAlertEl.textContent = `🐑 Utekly ovečky (${escaped}/3)! Přepni na Patrika`;
      darkAlertEl.classList.toggle('hidden', !state.lightsOff);
      alertBannerRow.classList.toggle('hidden', escaped === 0 && !state.lightsOff);

      const patrikCard = document.querySelector('.char-card[data-char="patrik"]');
      if (patrikCard) {
        patrikCard.classList.toggle('alert-pulse', escaped > 0 && state.activeChar !== 'patrik');
      }
    }

    const inv = state.inventory;
    const invSig = `${inv.clue1}${inv.clue2}${inv.clue3}${inv.tuna}${inv.catsFed}${inv.key}${state.won}`;
    if (force || hudCache.invSig !== invSig) {
      hudCache.invSig = invSig;
      const cluesCount = (inv.clue1 ? 1 : 0) + (inv.clue2 ? 1 : 0) + (inv.clue3 ? 1 : 0);
      inventoryBar.innerHTML = `
        <span class="inv-chip ${cluesCount === 3 ? 'collected' : ''}">🔢 <span class="inv-txt">Kód </span>${cluesCount}/3</span>
        <span class="inv-chip ${inv.key ? 'collected' : ''}">🔑<span class="inv-txt"> Klíč</span></span>
        <span class="inv-chip ${inv.catsFed || inv.tuna ? 'collected' : ''}">🐟<span class="inv-txt"> ${inv.catsFed ? 'Syté' : 'Tuňák'}</span></span>
      `;

      const quests = [
        { done: inv.clue1, text: 'Obývák: Tomáš odsune bordel → 1. číslice' },
        { done: inv.clue2, text: 'Kuchyň: Tomáš odsune krabice → 2. číslice' },
        { done: inv.clue3, text: 'Chodba: Klára rozluští šifru → 3. číslice' },
        { done: inv.key, text: 'Zahrada: Patrik zažene ovečky → Klíč' },
        { done: inv.catsFed, text: 'Tuňák z kuchyně → odlákat kočky v chodbě' },
        { done: state.won, text: 'Odemknout sklep a najít Aničku!' },
      ];
      questList.innerHTML = quests
        .map((q) => `<li class="${q.done ? 'done' : ''}"><span>${q.done ? '✅' : '⬜'}</span><span>${q.text}</span></li>`)
        .join('');
    }

    const act = findNearestInteraction();
    const actText = act
      ? act.label
      : state.activeChar === 'patrik' && escaped > 0
        ? 'Hvízdnout na ovečky'
        : '';
    const actReady = act ? act.canDo : state.activeChar === 'patrik' && escaped > 0;
    const actSig = `${actText}|${actReady}`;
    if (force || hudCache.actSig !== actSig) {
      hudCache.actSig = actSig;
      actionPromptText.textContent = actText || 'Prozkoumej dům a zahradu';
      actionPromptBtn.classList.toggle('ready', actReady);

      touchActionBtn.classList.toggle('ready', actReady);
      mobileActionLabel.textContent = actText;
      mobileActionLabel.classList.toggle('hidden', !actText);
      mobileActionLabel.classList.toggle('ready', actReady);
    }
  }

  function getNextObjectivePoint() {
    const inv = state.inventory;
    if (countEscapedSheep() > 0 && !inv.key) {
      const s = state.sheep.find((sh) => sh.escaped);
      if (s) return { x: s.x, y: s.y };
    }
    if (state.items.key.visible && !inv.key) return state.items.key;
    if (state.lightsOff) return state.items.fuseBox;
    if (!inv.clue1) return state.items.clue1;
    if (!inv.tuna && !inv.catsFed) return state.items.tuna;
    if (!inv.clue2) return state.items.clue2;
    if (!inv.clue3) return state.items.clue3;
    if (inv.tuna && !inv.catsFed) return state.items.bowlSpot;
    return state.items.basementDoor;
  }

  function update(dt) {
    if (document.hidden) return;
    state.time += dt;
    const modalOpen = !keypadOverlay.classList.contains('hidden') || !helpOverlay.classList.contains('hidden');
    if (!state.won && !modalOpen) state.elapsed += dt;

    const active = getActiveChar();
    const solids = getSolidRects(false);

    let ix = 0;
    let iy = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) ix -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) ix += 1;
    if (keys['ArrowUp'] || keys['KeyW']) iy -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) iy += 1;

    if (Math.hypot(joystickVec.x, joystickVec.y) > 0.12) {
      ix = joystickVec.x;
      iy = joystickVec.y;
      moveTarget = null;
    } else if (ix !== 0 || iy !== 0) {
      moveTarget = null;
    } else if (moveTarget) {
      const dx = moveTarget.x - active.x;
      const dy = moveTarget.y - active.y;
      const d = Math.hypot(dx, dy);
      if (d < 10) {
        moveTarget = null;
      } else {
        ix = dx / d;
        iy = dy / d;
      }
    }

    const mag = Math.hypot(ix, iy);
    const sheepSlow = countEscapedSheep() > 0 && active.id !== 'patrik' ? 0.85 : 1.0;
    const speed = (active.id === 'patrik' ? 205 : 215) * sheepSlow;

    if (mag > 0.01 && !modalOpen) {
      active.vx = (ix / mag) * speed;
      active.vy = (iy / mag) * speed;
      if (Math.abs(active.vx) > 5) active.facingX = Math.sign(active.vx);
      active.x += active.vx * dt;
      active.y += active.vy * dt;
      solids.forEach((r) => resolveCircleRect(active, r));

      state.stepSoundAccum += dt;
      if (state.stepSoundAccum > 0.28) {
        state.stepSoundAccum = 0;
        window.SoundFX.step();
      }
    } else {
      active.vx = 0;
      active.vy = 0;
    }

    Object.values(state.chars).forEach((ch) => {
      if (ch.id !== active.id) {
        ch.vx = 0;
        ch.vy = 0;
        solids.forEach((r) => resolveCircleRect(ch, r));
      }
    });

    // AI Ondry
    const ondra = state.ondra;
    if (!state.won && !modalOpen) {
      if (ondra.calmTimer > 0) {
        ondra.calmTimer = Math.max(0, ondra.calmTimer - dt);
        const dx = 255 - ondra.x;
        const dy = 760 - ondra.y;
        const d = Math.hypot(dx, dy);
        if (d > 14) {
          ondra.vx = (dx / d) * 125;
          ondra.vy = (dy / d) * 125;
          ondra.facingX = Math.sign(ondra.vx);
          ondra.x += ondra.vx * dt;
          ondra.y += ondra.vy * dt;
        } else {
          ondra.vx = 0;
          ondra.vy = 0;
        }
      } else {
        const dx = ondra.waypoint.x - ondra.x;
        const dy = ondra.waypoint.y - ondra.y;
        const d = Math.hypot(dx, dy);
        if (d < 20) {
          const spots = [
            { x: 640, y: 260 },
            { x: 860, y: 250 },
            { x: 1090, y: 210 },
            { x: 700, y: 610 },
            { x: 820, y: 760 },
          ];
          ondra.waypoint = spots[Math.floor(Math.random() * spots.length)];
        } else {
          ondra.vx = (dx / d) * 95;
          ondra.vy = (dy / d) * 95;
          ondra.facingX = Math.sign(ondra.vx);
          ondra.x += ondra.vx * dt;
          ondra.y += ondra.vy * dt;
        }
        solids.forEach((r) => resolveCircleRect(ondra, r));

        ondra.sabotageCooldown -= dt;
        if (ondra.sabotageCooldown <= 0) {
          ondra.sabotageCooldown = 19;
          const activeClutterCount = state.clutter.filter((c) => !c.cleared).length;
          if (!state.lightsOff && Math.random() < 0.45) {
            state.lightsOff = true;
            window.SoundFX.ondraLaugh();
            addBubble('ondra', 'Cvk! Pojistky dole! Schovávaná po tmě je větší sranda!', 3.6, '#ccfbf1');
          } else if (activeClutterCount < 4) {
            const ox = Math.max(510, Math.min(900, ondra.x - 28));
            const oy = Math.max(170, Math.min(760, ondra.y - 24));
            const tooClose = Object.values(state.chars).some((ch) => dist(ch, { x: ox + 28, y: oy + 22 }) < 62);
            if (!tooClose) {
              state.clutter.push({
                id: 'ondra_' + Math.floor(state.time),
                x: ox, y: oy, w: 56, h: 44, kind: 'ondraPile',
                label: 'Ondrova překážka (Tomáš)', cleared: false,
              });
              window.SoundFX.ondraLaugh();
              spawnParticles(ox + 28, oy + 22, '#f59e0b', 12);
              addBubble('ondra', ONDRA_TAUNTS[Math.floor(Math.random() * ONDRA_TAUNTS.length)], 3.2, '#ccfbf1');
            }
          }
        }
      }
    }

    // Ovečky
    if (!state.won && !modalOpen && state.elapsed >= state.nextSheepEscapeAt && countEscapedSheep() === 0) {
      triggerSheepEscape();
      // Další útěk se naplánuje až POTÉ, co se všechny vrátí zpět do ohrady
      state.nextSheepEscapeAt = Infinity;
    }

    const patrik = state.chars.patrik;
    const sheepSolids = getSolidRects(true);
    let newlyReturned = 0;

    state.sheep.forEach((s) => {
      if (s.escaped) {
        if (!s.returning && dist(patrik, s) < 125) {
          s.returning = true;
          window.SoundFX.baa();
          spawnParticles(s.x, s.y - 8, '#86efac', 6);
        }

        if (s.returning) {
          const wp = getSheepHomeWaypoint(s);
          const ang = Math.atan2(wp.y - s.y, wp.x - s.x);
          s.vx = Math.cos(ang) * 185;
          s.vy = Math.sin(ang) * 185;
        } else {
          const dx = s.targetX - s.x;
          const dy = s.targetY - s.y;
          const d = Math.hypot(dx, dy);
          if (d < 16) {
            s.targetX = 180 + Math.random() * 440;
            s.targetY = 330 + Math.random() * 380;
          } else {
            s.vx = (dx / d) * 58;
            s.vy = (dy / d) * 58;
          }
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const tempCircle = { x: s.x, y: s.y, radius: 15 };
        sheepSolids.forEach((r) => resolveCircleRect(tempCircle, r));
        s.x = tempCircle.x;
        s.y = tempCircle.y;

        if (isInsidePen(s)) {
          s.escaped = false;
          s.returning = false;
          s.vx = 0;
          s.vy = 0;
          const spot = randomPenSpot();
          s.targetX = spot.x;
          s.targetY = spot.y;
          state.stats.sheepHerded += 1;
          newlyReturned += 1;
          window.SoundFX.pickup();
          spawnParticles(s.x, s.y, '#f8fafc', 12);
        }
      } else {
        // Poklidná pastva bezpečně uvnitř ohrady
        const dx = s.targetX - s.x;
        const dy = s.targetY - s.y;
        const d = Math.hypot(dx, dy);
        if (d < 10) {
          const spot = randomPenSpot();
          s.targetX = spot.x;
          s.targetY = spot.y;
        } else {
          s.vx = (dx / d) * 20;
          s.vy = (dy / d) * 20;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
        }
        // Nikdy nevylezou samy skrz plot zpět ven
        s.x = Math.max(PEN_BOUNDS.x + 26, Math.min(PEN_BOUNDS.x + PEN_BOUNDS.w - 26, s.x));
        s.y = Math.max(PEN_BOUNDS.y + 26, Math.min(PEN_BOUNDS.y + PEN_BOUNDS.h - 26, s.y));
      }
    });

    if (newlyReturned > 0 && countEscapedSheep() === 0) {
      // Po návratu všech oveček mají hráči minimálně 75 sekund klid
      state.nextSheepEscapeAt = state.elapsed + 75;
      if (!state.sheepKeyDropped) {
        state.sheepKeyDropped = true;
        state.items.key.visible = true;
        addBubble('patrik', 'Všechny ovečky zpátky! V ohradě se leskne klíč od sklepa!', 4.4, '#a7f3d0');
      } else {
        addBubble('patrik', PATRIK_LINES[3], 2.8, '#dcfce7');
      }
    }

    state.cats.forEach((cat) => {
      if (cat.eating && cat.targetX !== undefined) {
        const dx = cat.targetX - cat.x;
        const dy = cat.targetY - cat.y;
        const d = Math.hypot(dx, dy);
        if (d > 4) {
          cat.x += (dx / d) * 110 * dt;
          cat.y += (dy / d) * 110 * dt;
        }
      } else if (!cat.blocker && !cat.sleeping) {
        cat.x = cat.homeX + Math.sin(state.time * 0.9 + (cat.phase || 0)) * 34;
        cat.y = cat.homeY + Math.cos(state.time * 0.7 + (cat.phase || 0)) * 22;
      }
    });

    if (!state.won && !modalOpen && state.elapsed > state.anicka.nextHintAt) {
      state.anicka.nextHintAt = state.elapsed + 24;
      const lines = [
        'Halóó! Už jste blízko? Tady dole je pohoda!',
        'Slyším nahoře kočky! Dejte jim tuňáka!',
        'Ondro, neshazuj jim ty pojistky pořád!',
      ];
      addBubble(
        { x: state.items.basementDoor.x, y: state.items.basementDoor.y - 20 },
        lines[Math.floor(Math.random() * lines.length)],
        3.5,
        '#fce7f3'
      );
    }

    if (tapRipple) {
      tapRipple.ttl -= dt;
      if (tapRipple.ttl <= 0) tapRipple = null;
    }

    state.bubbles.forEach((b) => (b.ttl -= dt));
    state.bubbles = state.bubbles.filter((b) => b.ttl > 0);

    state.particles.forEach((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 120 * dt;
      pt.ttl -= dt;
    });
    state.particles = state.particles.filter((pt) => pt.ttl > 0);

    state.confetti.forEach((cf) => {
      cf.x += cf.vx * dt;
      cf.y += cf.vy * dt;
      cf.rot += cf.vrot * dt;
      if (cf.y > viewH + 30) cf.y = -20;
    });

    state.camera.x += (active.x - state.camera.x) * Math.min(1, dt * 7);
    state.camera.y += (active.y - state.camera.y) * Math.min(1, dt * 7);

    updateHUD(false);
  }

  function drawWorld() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.fillStyle = '#1b2621';
    ctx.fillRect(0, 0, viewW, viewH);

    const { camX, camY, visibleW } = getCameraBounds();

    ctx.save();
    ctx.scale(viewScale, viewScale);
    ctx.translate(-Math.round(camX), -Math.round(camY));

    // Podlahy
    ctx.fillStyle = '#4d7c3f';
    ctx.fillRect(24, 24, 436, WORLD_H - 48);
    ctx.fillStyle = '#5c914b';
    for (let gx = 55; gx < 430; gx += 46) {
      for (let gy = 55; gy < 930; gy += 54) {
        ctx.fillRect(gx + ((gy * 7) % 18), gy, 10, 4);
      }
    }
    ctx.fillStyle = '#a8a29e';
    for (let py = 290; py <= 450; py += 28) {
      ctx.beginPath();
      ctx.ellipse(190 + (py - 290) * 1.4, py, 16, 10, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#65a34e';
    ctx.fillRect(PEN_BOUNDS.x, PEN_BOUNDS.y, PEN_BOUNDS.w, PEN_BOUNDS.h);
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '700 13px sans-serif';
    ctx.fillText('OHRADA PRO OVEČKY', PEN_BOUNDS.x + 68, PEN_BOUNDS.y + 26);

    ctx.fillStyle = '#9c6e46';
    ctx.fillRect(466, 24, 514, 466);
    ctx.strokeStyle = 'rgba(65, 38, 18, 0.22)';
    ctx.lineWidth = 1.5;
    for (let y = 44; y < 486; y += 26) {
      ctx.beginPath();
      ctx.moveTo(466, y);
      ctx.lineTo(980, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(986, 24, 470, 466);
    ctx.fillStyle = '#cbd5e1';
    for (let tx = 986; tx < 1456; tx += 36) {
      for (let ty = 24; ty < 490; ty += 36) {
        if (((tx + ty) / 36) % 2 === 0) ctx.fillRect(tx, ty, 36, 36);
      }
    }

    ctx.fillStyle = '#8b6d5c';
    ctx.fillRect(466, 496, 514, 460);

    ctx.fillStyle = '#475569';
    ctx.fillRect(986, 496, 470, 460);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    for (let sx = 986; sx < 1456; sx += 52) {
      for (let sy = 496; sy < 956; sy += 46) {
        ctx.strokeRect(sx, sy, 52, 46);
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.font = '800 18px sans-serif';
    ctx.fillText('OBÝVÁK', 670, 74);
    ctx.fillText('KUCHYŇ', 1170, 155);
    ctx.fillText('CHODBA & KOČKY', 610, 540);
    ctx.fillText('SKLEP (SCHOVÁVANÁ)', 1110, 550);

    // Dekorace
    DECORS.forEach((d) => {
      if (d.kind === 'rug') {
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.roundRect(d.x, d.y, d.w, d.h, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 3;
        ctx.strokeRect(d.x + 8, d.y + 8, d.w - 16, d.h - 16);
      } else if (d.kind === 'table') {
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.roundRect(d.x, d.y, d.w, d.h, 8);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(d.x + 26, d.y + 24, 6, 0, Math.PI * 2);
        ctx.arc(d.x + 76, d.y + 42, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.kind === 'bowlSpot') {
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.roundRect(d.x, d.y, d.w, d.h, 8);
        ctx.fill();
        ctx.fillStyle = state.inventory.catsFed ? '#fb923c' : '#94a3b8';
        ctx.beginPath();
        ctx.arc(d.x + d.w / 2, d.y + d.h / 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef3c7';
        ctx.font = '700 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(state.inventory.catsFed ? 'Mňam!' : 'Miska pro kočky', d.x + d.w / 2, d.y - 6);
        ctx.textAlign = 'left';
      } else if (d.kind === 'catTree') {
        ctx.fillStyle = '#d6d3d1';
        ctx.beginPath();
        ctx.roundRect(d.x, d.y, d.w, d.h, 10);
        ctx.fill();
        ctx.fillStyle = '#a8a29e';
        ctx.beginPath();
        ctx.arc(d.x + 24, d.y + 24, 14, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.kind === 'litter') {
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.roundRect(d.x, d.y, d.w, d.h, 6);
        ctx.fill();
        ctx.fillStyle = '#e7e5e4';
        ctx.fillRect(d.x + 5, d.y + 5, d.w - 10, d.h - 10);
      }
    });

    // Indikátor kliknutí/ťuknutí na podlahu
    if (tapRipple) {
      const p = 1 - tapRipple.ttl / 0.45;
      ctx.save();
      ctx.strokeStyle = `rgba(251, 191, 36, ${Math.max(0, 1 - p)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(tapRipple.x, tapRipple.y, 8 + p * 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Zdi a nábytek
    WALLS.forEach((w) => {
      if (w.kind === 'fence') {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(w.x, w.y, w.w, w.h);
      } else if (w.kind === 'couch') {
        ctx.fillStyle = '#7c2d12';
        ctx.beginPath();
        ctx.roundRect(w.x, w.y, w.w, w.h, 12);
        ctx.fill();
        ctx.fillStyle = '#9a3412';
        ctx.beginPath();
        ctx.roundRect(w.x + 8, w.y + 14, w.w - 16, w.h - 20, 8);
        ctx.fill();
      } else if (w.kind === 'counter') {
        ctx.fillStyle = '#78716c';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#292524';
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x, w.y, w.w, w.h);
      } else if (w.kind === 'fridge') {
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(w.x, w.y, w.w, w.h, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(w.x + 8, w.y + 20, 5, 36);
      } else if (w.kind === 'pond') {
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.roundRect(w.x - 10, w.y - 10, w.w + 20, w.h + 20, 34);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.roundRect(w.x + 6, w.y + 6, w.w - 12, w.h - 12, 24);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 2;
        const r = 14 + Math.sin(state.time * 3) * 4;
        ctx.beginPath();
        ctx.ellipse(w.x + w.w * 0.5, w.y + w.h * 0.5, r * 2, r, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#a855f7';
        [[w.x + 12, w.y - 4], [w.x + 26, w.y - 8], [w.x + w.w - 12, w.y + w.h + 2]].forEach(([fx, fy]) => {
          ctx.beginPath();
          ctx.arc(fx, fy, 7, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '700 11px sans-serif';
        ctx.fillText('Ondrovo jezírko', w.x + 42, w.y + w.h - 14);
      } else {
        ctx.fillStyle = '#334155';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(w.x, w.y, w.w, w.h);
      }
    });

    // Pojistky
    const fb = state.items.fuseBox;
    ctx.fillStyle = state.lightsOff ? '#ef4444' : '#22c55e';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(fb.x - 16, fb.y - 16, 32, 32, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = '800 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡', fb.x, fb.y + 6);
    ctx.textAlign = 'left';

    // Dveře do sklepa
    const bd = state.items.basementDoor;
    ctx.save();
    ctx.translate(bd.x, bd.y);
    ctx.fillStyle = state.won ? '#10b981' : '#78350f';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-42, -54, 84, 108, 10);
    ctx.fill();
    ctx.stroke();
    if (state.won) {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-32, -44, 64, 88);
    } else {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '800 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔐', 0, 8);
      ctx.font = '700 12px sans-serif';
      ctx.fillStyle = '#fef3c7';
      ctx.fillText('SKLEP (ANIČKA)', 0, -64);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    state.clutter.forEach((c) => {
      if (!c.cleared) window.CartoonArt.drawClutter(ctx, c);
    });

    const drawPickup = (it, icon, glowColor) => {
      if (it.taken) return;
      const bob = Math.sin(state.time * 4 + it.x) * 4;
      ctx.save();
      ctx.translate(it.x, it.y + bob);
      ctx.fillStyle = glowColor;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, 0, 1);
      ctx.font = '700 10.5px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 3;
      ctx.strokeText(it.label, 0, -24);
      ctx.fillText(it.label, 0, -24);
      ctx.restore();
    };

    drawPickup(state.items.clue1, '📝', 'rgba(251, 191, 36, 0.38)');
    drawPickup(state.items.clue2, '🧲', 'rgba(251, 191, 36, 0.38)');
    drawPickup(state.items.clue3, '📜', 'rgba(167, 139, 250, 0.42)');
    drawPickup(state.items.tuna, '🐟', 'rgba(56, 189, 248, 0.42)');
    if (state.items.key.visible) drawPickup(state.items.key, '🔑', 'rgba(52, 211, 153, 0.45)');

    const entities = [];
    state.cats.forEach((cat) => entities.push({ y: cat.y, draw: () => window.CartoonArt.drawCat(ctx, cat, state.time) }));
    state.sheep.forEach((s) => entities.push({ y: s.y, draw: () => window.CartoonArt.drawSheep(ctx, s, state.time) }));
    Object.values(state.chars).forEach((ch) => {
      entities.push({
        y: ch.y,
        draw: () =>
          window.CartoonArt.drawCharacter(ctx, ch.id, ch.x, ch.y, {
            time: state.time,
            moving: Math.hypot(ch.vx, ch.vy) > 5,
            facingX: ch.facingX,
            active: state.activeChar === ch.id,
            label: ch.name,
          }),
      });
    });
    entities.push({
      y: state.ondra.y,
      draw: () =>
        window.CartoonArt.drawCharacter(ctx, 'ondra', state.ondra.x, state.ondra.y, {
          time: state.time,
          moving: Math.hypot(state.ondra.vx, state.ondra.vy) > 5,
          facingX: state.ondra.facingX,
          calmTimer: state.ondra.calmTimer,
          label: state.ondra.calmTimer > 0 ? `Ondra (klid ${Math.ceil(state.ondra.calmTimer)}s)` : 'Ondra',
        }),
    });
    if (state.anicka.released) {
      entities.push({
        y: state.anicka.y,
        draw: () =>
          window.CartoonArt.drawCharacter(ctx, 'anicka', state.anicka.x, state.anicka.y, {
            time: state.time, moving: true, facingX: -1, label: 'Anička 🎉',
          }),
      });
    }
    entities.sort((a, b) => a.y - b.y);
    entities.forEach((e) => e.draw());

    state.particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.ttl * 1.4);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    if (state.lightsOff) {
      const p = getActiveChar();
      const grad = ctx.createRadialGradient(p.x, p.y, 45, p.x, p.y, 240);
      grad.addColorStop(0, 'rgba(10, 14, 28, 0.05)');
      grad.addColorStop(1, 'rgba(8, 11, 22, 0.84)');
      ctx.fillStyle = grad;
      ctx.fillRect(466, 24, WORLD_W - 490, WORLD_H - 48);
    }

    // Komiksové bubliny (oříznuté dovnitř viditelné obrazovky, aby nikdy neutekly mimo x=0)
    state.bubbles.forEach((b) => {
      let bx = b.x;
      let by = b.y;
      if (b.anchor) {
        const ent = b.anchor === 'ondra' ? state.ondra : state.chars[b.anchor];
        if (ent) {
          bx = ent.x;
          by = ent.y - 48;
        }
      }
      ctx.save();
      ctx.font = '700 12.5px "Segoe UI", sans-serif';
      const maxBubbleW = Math.min(280, visibleW - 28);
      const w = Math.min(maxBubbleW, ctx.measureText(b.text).width + 22);
      const minX = camX + w / 2 + 12;
      const maxX = camX + visibleW - w / 2 - 12;
      if (minX <= maxX) bx = Math.max(minX, Math.min(maxX, bx));
      by = Math.max(camY + 62, by);

      ctx.globalAlpha = Math.min(1, b.ttl * 2);
      ctx.fillStyle = b.color || '#ffffff';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx - w / 2, by - 26, w, 28, 11);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.text, bx, by - 12, w - 12);
      ctx.restore();
    });

    if (showHintArrow && !state.won) {
      const p = getActiveChar();
      const goal = getNextObjectivePoint();
      const dx = goal.x - p.x;
      const dy = goal.y - p.y;
      if (Math.hypot(dx, dy) > 110) {
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.translate(p.x + Math.cos(ang) * 58, p.y + Math.sin(ang) * 58);
        ctx.rotate(ang);
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-7, -7);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-7, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();

    if (state.confetti.length > 0) {
      state.confetti.forEach((cf) => {
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        ctx.fillStyle = cf.color;
        ctx.fillRect(-cf.size / 2, -cf.size / 2, cf.size, cf.size * 0.6);
        ctx.restore();
      });
    }
  }

  function loop(ts) {
    if (!running) return;
    if (!lastFrame) lastFrame = ts;
    const dt = Math.min(0.05, (ts - lastFrame) / 1000);
    lastFrame = ts;
    update(dt);
    drawWorld();
    requestAnimationFrame(loop);
  }

  function resize() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewScale = computeViewScale();
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    canvas.style.width = `${viewW}px`;
    canvas.style.height = `${viewH}px`;
    syncResponsiveControls();
  }

  function renderAllPortraits() {
    document.querySelectorAll('canvas[data-portrait]').forEach((c) => {
      window.CartoonArt.drawPortrait(c, c.dataset.portrait);
    });
  }

  function startNewGame() {
    window.SoundFX.unlock();
    state = createInitialState();
    hudCache = {};
    moveTarget = null;
    tapRipple = null;

    startOverlay.classList.add('hidden');
    victoryOverlay.classList.add('hidden');
    keypadOverlay.classList.add('hidden');
    helpOverlay.classList.add('hidden');
    hudTop.classList.remove('hidden');
    hudBottom.classList.remove('hidden');

    // Na mobilu/úzkých obrazovkách začne panel úkolů sbalený, aby nezakrýval hru
    questPanelOpen = !isMobileLayout();
    syncQuestPanelVisibility();
    syncResponsiveControls();

    document.querySelectorAll('.char-card').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.char === 'tomas');
    });

    addBubble('tomas', 'Dobře, najdeme Aničku! Ondro, připrav se!', 3.2, '#fef3c7');
    addBubble('ondra', 'Hodně štěstí! Kočky i bordel jsou připravené!', 3.6, '#ccfbf1');
    updateHUD(true);

    if (!running) {
      running = true;
      lastFrame = 0;
      requestAnimationFrame(loop);
    }
  }

  // Klávesnice
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (!state) return;

    if (!keypadOverlay.classList.contains('hidden')) {
      if (e.key >= '0' && e.key <= '9') handleKeypadInput(e.key);
      else if (e.key === 'Backspace') handleKeypadInput(undefined, 'clear');
      else if (e.key === 'Enter') handleKeypadInput(undefined, 'submit');
      else if (e.key === 'Escape') keypadOverlay.classList.add('hidden');
      return;
    }

    if (e.code === 'Digit1') switchCharacter('tomas');
    else if (e.code === 'Digit2') switchCharacter('klara');
    else if (e.code === 'Digit3') switchCharacter('patrik');
    else if (e.code === 'Space' || e.code === 'KeyE') {
      e.preventDefault();
      performAction();
    } else if (e.code === 'KeyM') {
      const m = window.SoundFX.toggleMute();
      document.getElementById('soundToggleBtn').textContent = m ? '🔇' : '🔊';
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // Ťuknutí / kliknutí na mapu (pohyb + přímá interakce při ťuknutí na blízký cíl)
  canvas.addEventListener('pointerdown', (e) => {
    window.SoundFX.unlock();
    if (!state || state.won) return;
    if (!startOverlay.classList.contains('hidden') || !keypadOverlay.classList.contains('hidden')) return;

    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { camX, camY } = getCameraBounds();
    const wx = sx / viewScale + camX;
    const wy = sy / viewScale + camY;

    const nearAct = findNearestInteraction();
    if (nearAct && nearAct.canDo && nearAct.target && dist({ x: wx, y: wy }, nearAct.target) < 58) {
      performAction();
      return;
    }

    moveTarget = { x: wx, y: wy };
    tapRipple = { x: wx, y: wy, ttl: 0.45 };
  });

  // Virtuální joystick
  let joyPointerId = null;
  function updateJoystick(clientX, clientY) {
    const r = joystickZone.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const maxR = Math.min(34, r.width * 0.34);
    let dx = clientX - cx;
    let dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joystickVec = { x: dx / maxR, y: dy / maxR };
  }

  joystickZone.addEventListener('pointerdown', (e) => {
    window.SoundFX.unlock();
    joyPointerId = e.pointerId;
    joystickZone.setPointerCapture(e.pointerId);
    updateJoystick(e.clientX, e.clientY);
  });
  joystickZone.addEventListener('pointermove', (e) => {
    if (e.pointerId === joyPointerId) updateJoystick(e.clientX, e.clientY);
  });
  function resetJoystick(e) {
    if (e.pointerId !== joyPointerId) return;
    joyPointerId = null;
    joystickVec = { x: 0, y: 0 };
    joystickKnob.style.transform = 'translate(0px, 0px)';
  }
  joystickZone.addEventListener('pointerup', resetJoystick);
  joystickZone.addEventListener('pointercancel', resetJoystick);

  touchActionBtn.addEventListener('click', performAction);
  actionPromptBtn.addEventListener('click', performAction);

  document.querySelectorAll('.char-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.SoundFX.unlock();
      switchCharacter(btn.dataset.char);
    });
  });

  document.getElementById('startGameBtn').addEventListener('click', startNewGame);
  document.getElementById('playAgainBtn').addEventListener('click', startNewGame);
  document.getElementById('closeKeypadBtn').addEventListener('click', () => keypadOverlay.classList.add('hidden'));
  document.getElementById('helpBtn').addEventListener('click', () => helpOverlay.classList.remove('hidden'));
  document.getElementById('closeHelpBtn').addEventListener('click', () => helpOverlay.classList.add('hidden'));
  document.getElementById('resumeFromHelpBtn').addEventListener('click', () => helpOverlay.classList.add('hidden'));

  questToggleBtn.addEventListener('click', () => {
    questPanelOpen = !questPanelOpen;
    syncQuestPanelVisibility();
  });
  document.getElementById('questCollapseBtn').addEventListener('click', () => {
    questPanelOpen = false;
    syncQuestPanelVisibility();
  });

  const hintToggleBtn = document.getElementById('hintToggleBtn');
  hintToggleBtn.classList.add('active');
  hintToggleBtn.addEventListener('click', () => {
    showHintArrow = !showHintArrow;
    hintToggleBtn.classList.toggle('active', showHintArrow);
  });

  document.getElementById('soundToggleBtn').addEventListener('click', (e) => {
    const m = window.SoundFX.toggleMute();
    e.currentTarget.textContent = m ? '🔇' : '🔊';
  });

  document.getElementById('keypadGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    handleKeypadInput(btn.dataset.digit, btn.dataset.action);
  });

  document.getElementById('shareResultBtn').addEventListener('click', async () => {
    const totalSecs = Math.floor(state.elapsed);
    const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
    const secs = String(totalSecs % 60).padStart(2, '0');
    const urlPart = window.location.protocol.startsWith('http') ? ` Zahraj si taky: ${window.location.href}` : '';
    const text = `🎉 Schovávaná u Ondry dokončena za ${mins}:${secs}! Tomáš odsunul ${state.stats.clutterCleared}× bordel, Patrik zahnal ${state.stats.sheepHerded}× ovečku a Klára ${state.stats.mediations}× zmediovala Ondru!${urlPart}`;
    const fb = document.getElementById('shareFeedback');
    try {
      await navigator.clipboard.writeText(text);
      fb.textContent = 'Zkopírováno do schránky! Můžeš to poslat přátelům.';
    } catch {
      fb.textContent = text;
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) lastFrame = 0;
  });

  window.addEventListener('resize', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  resize();
  renderAllPortraits();
})();
