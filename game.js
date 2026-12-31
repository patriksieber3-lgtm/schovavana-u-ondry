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
  const questTitle = document.getElementById('questTitle');
  const questList = document.getElementById('questList');
  const questToggleBtn = document.getElementById('questToggleBtn');
  const timerDisplay = document.getElementById('timerDisplay');
  const shieldPill = document.getElementById('shieldPill');
  const roomNameEl = document.getElementById('roomName');
  const burglarAlertEl = document.getElementById('burglarAlert');
  const sirenAlertEl = document.getElementById('sirenAlert');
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
  const anickaCard = document.getElementById('anickaCard');

  const startOverlay = document.getElementById('startOverlay');
  const keypadOverlay = document.getElementById('keypadOverlay');
  const helpOverlay = document.getElementById('helpOverlay');
  const defeatOverlay = document.getElementById('defeatOverlay');
  const victoryOverlay = document.getElementById('victoryOverlay');
  const startGameBtn = document.getElementById('startGameBtn');

  // Konstanty Kapitoly 1
  const WORLD_W = 1480;
  const WORLD_H = 980;
  const PEN_BOUNDS = { x: 46, y: 58, w: 280, h: 224 };

  const ROOMS_C1 = [
    { name: 'Zahrada', x: 0, y: 0, w: 460, h: 980 },
    { name: 'Obývák', x: 460, y: 0, w: 520, h: 490 },
    { name: 'Kuchyň', x: 980, y: 0, w: 500, h: 490 },
    { name: 'Chodba & kočky', x: 460, y: 490, w: 520, h: 490 },
    { name: 'Vstup do sklepa', x: 980, y: 490, w: 500, h: 490 },
  ];

  const WALLS_C1 = [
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

  const DECORS_C1 = [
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
  ];
  const KLARA_MEDIATIONS = [
    'Ondro, pojďme najít konstruktivní dohodu. Dej si pauzu u jezírka.',
    'V rámci mediační dohody teď na chvíli necháš dveře volné, ano?',
  ];
  const PATRIK_LINES = ['Ovce v ohradě, klid v duši.'];
  const ONDRA_TAUNTS = [
    'Hehe, přes tenhle bordel jen tak neprojdete!',
    'Kočky, na místa! Schovávaná pokračuje!',
    'Anička dole drží rekord, jen tak ji nenajdete!',
  ];

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let viewScale = 1;
  let dpr = 1;

  let selectedChapter = 2;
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
    return viewW <= 900 || viewH <= 520 || window.matchMedia('(pointer: coarse)').matches;
  }

  function computeViewScale() {
    if (viewW < 680 || viewH < 500) {
      return Math.max(0.6, Math.min(0.92, Math.min(viewW / 570, viewH / 470)));
    }
    return 1;
  }

  function getWorldSize() {
    return state ? { w: state.worldW || WORLD_W, h: state.worldH || WORLD_H } : { w: WORLD_W, h: WORLD_H };
  }

  function getCameraBounds() {
    const { w: ww, h: wh } = getWorldSize();
    const visibleW = viewW / viewScale;
    const visibleH = viewH / viewScale;
    let camX = state.camera.x - visibleW / 2;
    let camY = state.camera.y - visibleH / 2;
    if (ww > visibleW) camX = Math.max(0, Math.min(ww - visibleW, camX));
    else camX = (ww - visibleW) / 2;
    if (wh > visibleH) camY = Math.max(0, Math.min(wh - visibleH, camY));
    else camY = (wh - visibleH) / 2;
    return { camX, camY, visibleW, visibleH };
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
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
    for (let i = 0; i < 120; i++) {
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

  // === KAPITOLA 1 ===
  function createChapter1State() {
    return {
      chapter: 1,
      worldW: WORLD_W,
      worldH: WORLD_H,
      time: 0,
      elapsed: 0,
      won: false,
      lost: false,
      code: [0, 1, 2].map(() => Math.floor(Math.random() * 9) + 1),
      enteredCode: '',
      activeChar: 'tomas',
      lightsOff: false,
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
      ],
      sheep: [
        { id: 1, x: 115, y: 140, vx: 0, vy: 0, escaped: false, returning: false, targetX: 120, targetY: 140 },
        { id: 2, x: 190, y: 125, vx: 0, vy: 0, escaped: false, returning: false, targetX: 195, targetY: 130 },
        { id: 3, x: 255, y: 165, vx: 0, vy: 0, escaped: false, returning: false, targetX: 250, targetY: 160 },
      ],
      bubbles: [],
      particles: [],
      confetti: [],
      stepSoundAccum: 0,
    };
  }

  function isInsidePenC1(s) {
    return s.x > PEN_BOUNDS.x + 12 && s.x < PEN_BOUNDS.x + PEN_BOUNDS.w - 12 && s.y > PEN_BOUNDS.y + 12 && s.y < PEN_BOUNDS.y + PEN_BOUNDS.h - 4;
  }
  function randomPenSpotC1() {
    return { x: PEN_BOUNDS.x + 36 + Math.random() * (PEN_BOUNDS.w - 72), y: PEN_BOUNDS.y + 36 + Math.random() * (PEN_BOUNDS.h - 80) };
  }
  function getSheepWaypointC1(s) {
    if (s.x > 460) return { x: 425, y: 452 };
    if (s.y > 286) {
      if (s.x < 156 || s.x > 220) return { x: 188, y: 308 };
      return { x: 188, y: 230 };
    }
    return { x: 188, y: 170 };
  }
  function getSolidRectsC1(forSheep = false) {
    const rects = [...WALLS_C1];
    for (const c of state.clutter) if (!c.cleared) rects.push(c);
    if (!state.inventory.catsFed && !forSheep) rects.push({ x: 952, y: 660, w: 46, h: 135 });
    return rects;
  }

  function findNearestInteractionC1() {
    const p = state.chars[state.activeChar];
    const candidates = [];
    if (dist(p, state.ondra) < 92 && state.ondra.calmTimer <= 0) {
      candidates.push({ type: 'mediate', dist: dist(p, state.ondra), label: p.id === 'klara' ? 'Zmediovat Ondru' : 'Na Ondru pošli Kláru', canDo: p.id === 'klara', target: state.ondra });
    }
    for (const c of state.clutter) {
      if (c.cleared) continue;
      const ctr = { x: c.x + c.w / 2, y: c.y + c.h / 2 };
      const d = dist(p, ctr);
      if (d < Math.max(c.w, c.h) * 0.65 + 52) {
        candidates.push({ type: 'clutter', dist: d, item: c, label: p.id === 'tomas' ? 'Odsunout bordel' : 'Přepni na Tomáše', canDo: p.id === 'tomas', target: ctr });
      }
    }
    if (state.sheep.some((s) => s.escaped)) {
      const sh = state.sheep.find((s) => s.escaped && dist(p, s) < 135);
      if (sh) candidates.push({ type: 'herdSheep', dist: dist(p, sh), label: p.id === 'patrik' ? 'Zahnat ovečky' : 'Přepni na Patrika', canDo: p.id === 'patrik', target: sh });
    }
    if (state.lightsOff && dist(p, state.items.fuseBox) < 82) {
      candidates.push({ type: 'fuse', dist: dist(p, state.items.fuseBox), label: 'Nahodit pojistky', canDo: true, target: state.items.fuseBox });
    }
    [['clue1', 'Sebrat 1. číslici', null], ['clue2', 'Sebrat 2. číslici', null], ['clue3', 'Rozluštit šifru', 'klara'], ['tuna', 'Vzít tuňáka', null], ['key', 'Sebrat klíč', null]].forEach(([k, lbl, req]) => {
      const it = state.items[k];
      if (it.taken || (k === 'key' && !it.visible)) return;
      const d = dist(p, it);
      if (d < 72) candidates.push({ type: 'pickup', key: k, dist: d, label: !req || p.id === req ? lbl : 'Šifru rozluští Klára', canDo: !req || p.id === req, target: it });
    });
    if (state.inventory.tuna && !state.inventory.catsFed && dist(p, state.items.bowlSpot) < 90) {
      candidates.push({ type: 'feedCats', dist: dist(p, state.items.bowlSpot), label: 'Položit tuňáka kočkám', canDo: true, target: state.items.bowlSpot });
    }
    if (dist(p, state.items.basementDoor) < 96) {
      candidates.push({ type: 'basementDoor', dist: dist(p, state.items.basementDoor), label: state.inventory.key ? 'Odemknout sklep 🔐' : 'Chybí klíč od zámku!', canDo: true, target: state.items.basementDoor });
    }
    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0] || null;
  }

  function performActionC1() {
    const p = state.chars[state.activeChar];
    const act = findNearestInteractionC1();
    if (!act) {
      if (p.id === 'patrik' && state.sheep.some((s) => s.escaped)) {
        window.SoundFX.whistle();
        addBubble('patrik', 'Fííí! Ovečky, všechny zpátky do ohrady!', 2.4, '#dcfce7');
        state.sheep.forEach((s) => { if (s.escaped) { s.returning = true; spawnParticles(s.x, s.y - 8, '#86efac', 6); } });
        return;
      }
      addBubble(p.id, 'Tady zrovna nic není.', 1.4);
      return;
    }
    if (!act.canDo) { window.SoundFX.error(); addBubble(p.id, act.label, 2.4, '#fecaca'); return; }

    if (act.type === 'mediate') {
      state.ondra.calmTimer = 14; state.stats.mediations += 1; window.SoundFX.mediate();
      spawnParticles(state.ondra.x, state.ondra.y - 10, '#34d399', 16);
      addBubble('klara', KLARA_MEDIATIONS[state.stats.mediations % KLARA_MEDIATIONS.length], 3.3, '#ede9fe');
      addBubble('ondra', 'Dobře, Kláro... jdu si sednout k jezírku.', 3.2, '#ccfbf1');
    } else if (act.type === 'clutter') {
      act.item.cleared = true; state.stats.clutterCleared += 1; window.SoundFX.pushBox();
      spawnParticles(act.item.x + act.item.w / 2, act.item.y + act.item.h / 2, '#d97706', 18);
      addBubble('tomas', TOMAS_JUDGMENTS[state.stats.clutterCleared % TOMAS_JUDGMENTS.length], 3.2, '#fef3c7');
    } else if (act.type === 'herdSheep') {
      window.SoundFX.whistle();
      state.sheep.forEach((s) => { if (s.escaped && dist(p, s) < 280) { s.returning = true; spawnParticles(s.x, s.y - 8, '#86efac', 8); } });
      addBubble('patrik', 'Kšá, zpátky do ohrady, holky!', 2.3, '#dcfce7');
    } else if (act.type === 'fuse') {
      state.lightsOff = false; window.SoundFX.switchClick(); spawnParticles(state.items.fuseBox.x, state.items.fuseBox.y, '#fde047', 14);
      addBubble(p.id, 'Budiž světlo!', 2.4, '#fef08a');
    } else if (act.type === 'pickup') {
      const k = act.key; state.items[k].taken = true; state.inventory[k] = true; window.SoundFX.pickup();
      spawnParticles(state.items[k].x, state.items[k].y, '#fbbf24', 16);
      const msgs = {
        clue1: `1. číslice kódu: ${state.code[0]}!`,
        clue2: `2. číslice na lednici: ${state.code[1]}!`,
        clue3: `Rozluštěno! 3. číslice je ${state.code[2]}!`,
        tuna: 'Voňavý tuňák! Dej ho do misky v chodbě!',
        key: 'Máme klíč od sklepa!',
      };
      addBubble(p.id, msgs[k], 3.2, '#fde68a');
    } else if (act.type === 'feedCats') {
      state.inventory.catsFed = true; window.SoundFX.meow(); spawnParticles(state.items.bowlSpot.x, state.items.bowlSpot.y, '#f97316', 18);
      state.cats.forEach((c, i) => { if (c.blocker) { c.eating = true; c.targetX = state.items.bowlSpot.x + (i - 1) * 26; c.targetY = state.items.bowlSpot.y + 18; } });
      addBubble(p.id, 'Mňam! Cesta ke sklepu je volná!', 3.4, '#fed7aa');
    } else if (act.type === 'basementDoor') {
      if (!state.inventory.key) { window.SoundFX.error(); addBubble(p.id, 'Visací zámek! Nejdřív s Patrikem zažeň ovečky pro klíč.', 3.4, '#fecaca'); }
      else openKeypadModal();
    }
  }

  function updateChapter1(dt, modalOpen) {
    const solids = getSolidRectsC1(false);
    const active = state.chars[state.activeChar];
    Object.values(state.chars).forEach((ch) => { if (ch.id !== active.id) { ch.vx = 0; ch.vy = 0; solids.forEach((r) => resolveCircleRect(ch, r)); } });

    const ondra = state.ondra;
    if (!state.won && !modalOpen) {
      if (ondra.calmTimer > 0) {
        ondra.calmTimer = Math.max(0, ondra.calmTimer - dt);
        const dx = 255 - ondra.x, dy = 760 - ondra.y, d = Math.hypot(dx, dy);
        if (d > 14) { ondra.vx = (dx / d) * 125; ondra.vy = (dy / d) * 125; ondra.facingX = Math.sign(ondra.vx); ondra.x += ondra.vx * dt; ondra.y += ondra.vy * dt; }
        else { ondra.vx = 0; ondra.vy = 0; }
      } else {
        const dx = ondra.waypoint.x - ondra.x, dy = ondra.waypoint.y - ondra.y, d = Math.hypot(dx, dy);
        if (d < 20) {
          const spots = [{ x: 640, y: 260 }, { x: 860, y: 250 }, { x: 1090, y: 210 }, { x: 700, y: 610 }, { x: 820, y: 760 }];
          ondra.waypoint = spots[Math.floor(Math.random() * spots.length)];
        } else {
          ondra.vx = (dx / d) * 95; ondra.vy = (dy / d) * 95; ondra.facingX = Math.sign(ondra.vx); ondra.x += ondra.vx * dt; ondra.y += ondra.vy * dt;
        }
        solids.forEach((r) => resolveCircleRect(ondra, r));
        ondra.sabotageCooldown -= dt;
        if (ondra.sabotageCooldown <= 0) {
          ondra.sabotageCooldown = 19;
          if (!state.lightsOff && Math.random() < 0.45) {
            state.lightsOff = true; window.SoundFX.ondraLaugh(); addBubble('ondra', 'Cvk! Pojistky dole!', 3.4, '#ccfbf1');
          } else if (state.clutter.filter((c) => !c.cleared).length < 4) {
            const ox = Math.max(510, Math.min(900, ondra.x - 28)), oy = Math.max(170, Math.min(760, ondra.y - 24));
            if (!Object.values(state.chars).some((ch) => dist(ch, { x: ox + 28, y: oy + 22 }) < 62)) {
              state.clutter.push({ id: 'o_' + Date.now(), x: ox, y: oy, w: 56, h: 44, kind: 'ondraPile', label: 'Ondrova překážka (Tomáš)', cleared: false });
              window.SoundFX.ondraLaugh(); spawnParticles(ox + 28, oy + 22, '#f59e0b', 12);
              addBubble('ondra', ONDRA_TAUNTS[Math.floor(Math.random() * ONDRA_TAUNTS.length)], 3.2, '#ccfbf1');
            }
          }
        }
      }
    }

    if (!state.won && !modalOpen && state.elapsed >= state.nextSheepEscapeAt && !state.sheep.some((s) => s.escaped)) {
      state.nextSheepEscapeAt = Infinity;
      const targets = [{ x: 340, y: 570 }, { x: 540, y: 445 }, { x: 270, y: 650 }];
      state.sheep.forEach((s, i) => { s.escaped = true; s.returning = false; s.x = 185 + (i - 1) * 24; s.y = 305 + i * 16; s.targetX = targets[i].x; s.targetY = targets[i].y; });
      window.SoundFX.baa(); addBubble('patrik', 'Jejda! Ovečky zdrhly z ohrady! Přepni na mě!', 4.2, '#fef08a');
    }

    const patrik = state.chars.patrik;
    const sheepSolids = getSolidRectsC1(true);
    let ret = 0;
    state.sheep.forEach((s) => {
      if (s.escaped) {
        if (!s.returning && dist(patrik, s) < 125) { s.returning = true; window.SoundFX.baa(); spawnParticles(s.x, s.y - 8, '#86efac', 6); }
        if (s.returning) {
          const wp = getSheepWaypointC1(s), a = Math.atan2(wp.y - s.y, wp.x - s.x);
          s.vx = Math.cos(a) * 185; s.vy = Math.sin(a) * 185;
        } else {
          const dx = s.targetX - s.x, dy = s.targetY - s.y, d = Math.hypot(dx, dy);
          if (d < 16) { s.targetX = 180 + Math.random() * 440; s.targetY = 330 + Math.random() * 380; }
          else { s.vx = (dx / d) * 58; s.vy = (dy / d) * 58; }
        }
        s.x += s.vx * dt; s.y += s.vy * dt;
        const tmp = { x: s.x, y: s.y, radius: 15 }; sheepSolids.forEach((r) => resolveCircleRect(tmp, r)); s.x = tmp.x; s.y = tmp.y;
        if (isInsidePenC1(s)) {
          s.escaped = false; s.returning = false; s.vx = 0; s.vy = 0;
          const sp = randomPenSpotC1(); s.targetX = sp.x; s.targetY = sp.y;
          state.stats.sheepHerded += 1; ret++; window.SoundFX.pickup(); spawnParticles(s.x, s.y, '#f8fafc', 12);
        }
      } else {
        const dx = s.targetX - s.x, dy = s.targetY - s.y, d = Math.hypot(dx, dy);
        if (d < 10) { const sp = randomPenSpotC1(); s.targetX = sp.x; s.targetY = sp.y; }
        else { s.vx = (dx / d) * 20; s.vy = (dy / d) * 20; s.x += s.vx * dt; s.y += s.vy * dt; }
        s.x = Math.max(PEN_BOUNDS.x + 26, Math.min(PEN_BOUNDS.x + PEN_BOUNDS.w - 26, s.x));
        s.y = Math.max(PEN_BOUNDS.y + 26, Math.min(PEN_BOUNDS.y + PEN_BOUNDS.h - 26, s.y));
      }
    });
    if (ret > 0 && !state.sheep.some((s) => s.escaped)) {
      state.nextSheepEscapeAt = state.elapsed + 75;
      if (!state.sheepKeyDropped) { state.sheepKeyDropped = true; state.items.key.visible = true; addBubble('patrik', 'Všechny ovečky zpátky! V ohradě leží klíč od sklepa!', 4.4, '#a7f3d0'); }
      else addBubble('patrik', PATRIK_LINES[0], 2.6, '#dcfce7');
    }

    state.cats.forEach((cat) => {
      if (cat.eating && cat.targetX !== undefined) {
        const dx = cat.targetX - cat.x, dy = cat.targetY - cat.y, d = Math.hypot(dx, dy);
        if (d > 4) { cat.x += (dx / d) * 110 * dt; cat.y += (dy / d) * 110 * dt; }
      } else if (!cat.blocker && !cat.sleeping) {
        cat.x = cat.homeX + Math.sin(state.time * 0.9 + (cat.phase || 0)) * 34;
        cat.y = cat.homeY + Math.cos(state.time * 0.7 + (cat.phase || 0)) * 22;
      }
    });

    if (!state.won && !modalOpen && state.elapsed > state.anicka.nextHintAt) {
      state.anicka.nextHintAt = state.elapsed + 24;
      addBubble({ x: state.items.basementDoor.x, y: state.items.basementDoor.y - 20 }, 'Halóó! Už jste blízko? Tady dole je pohoda!', 3.4, '#fce7f3');
    }
  }

  function drawWorldChapter1() {
    ctx.fillStyle = '#4d7c3f'; ctx.fillRect(24, 24, 436, WORLD_H - 48);
    ctx.fillStyle = '#65a34e'; ctx.fillRect(PEN_BOUNDS.x, PEN_BOUNDS.y, PEN_BOUNDS.w, PEN_BOUNDS.h);
    ctx.fillStyle = 'rgba(255,255,255,0.68)'; ctx.font = '700 13px sans-serif'; ctx.fillText('OHRADA PRO OVEČKY', PEN_BOUNDS.x + 68, PEN_BOUNDS.y + 26);
    ctx.fillStyle = '#9c6e46'; ctx.fillRect(466, 24, 514, 466);
    ctx.fillStyle = '#e5e7eb'; ctx.fillRect(986, 24, 470, 466);
    ctx.fillStyle = '#cbd5e1';
    for (let tx = 986; tx < 1456; tx += 36) for (let ty = 24; ty < 490; ty += 36) if (((tx + ty) / 36) % 2 === 0) ctx.fillRect(tx, ty, 36, 36);
    ctx.fillStyle = '#8b6d5c'; ctx.fillRect(466, 496, 514, 460);
    ctx.fillStyle = '#475569'; ctx.fillRect(986, 496, 470, 460);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.font = '800 18px sans-serif';
    ctx.fillText('OBÝVÁK', 670, 74); ctx.fillText('KUCHYŇ', 1170, 155); ctx.fillText('CHODBA & KOČKY', 610, 540); ctx.fillText('SKLEP (SCHOVÁVANÁ)', 1110, 550);

    DECORS_C1.forEach((d) => {
      if (d.kind === 'rug') { ctx.fillStyle = d.color; ctx.beginPath(); ctx.roundRect(d.x, d.y, d.w, d.h, 10); ctx.fill(); }
      else if (d.kind === 'table') { ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.roundRect(d.x, d.y, d.w, d.h, 8); ctx.fill(); }
      else if (d.kind === 'bowlSpot') {
        ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(d.x, d.y, d.w, d.h, 8); ctx.fill();
        ctx.fillStyle = state.inventory.catsFed ? '#fb923c' : '#94a3b8'; ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + d.h / 2, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef3c7'; ctx.font = '700 10.5px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(state.inventory.catsFed ? 'Mňam!' : 'Miska pro kočky', d.x + d.w / 2, d.y - 6); ctx.textAlign = 'left';
      }
    });

    if (tapRipple) {
      const p = 1 - tapRipple.ttl / 0.45;
      ctx.save(); ctx.strokeStyle = `rgba(251, 191, 36, ${Math.max(0, 1 - p)})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(tapRipple.x, tapRipple.y, 8 + p * 20, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }

    WALLS_C1.forEach((w) => {
      if (w.kind === 'pond') {
        ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.roundRect(w.x - 10, w.y - 10, w.w + 20, w.h + 20, 34); ctx.fill();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.roundRect(w.x + 6, w.y + 6, w.w - 12, w.h - 12, 24); ctx.fill();
        ctx.fillStyle = '#e0f2fe'; ctx.font = '700 11px sans-serif'; ctx.fillText('Ondrovo jezírko', w.x + 42, w.y + w.h - 14);
      } else if (w.kind === 'couch') { ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 12); ctx.fill(); }
      else if (w.kind === 'fridge') { ctx.fillStyle = '#f1f5f9'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 6); ctx.fill(); ctx.stroke(); }
      else if (w.kind === 'fence') { ctx.fillStyle = '#92400e'; ctx.fillRect(w.x, w.y, w.w, w.h); }
      else { ctx.fillStyle = w.kind === 'counter' ? '#78716c' : '#334155'; ctx.fillRect(w.x, w.y, w.w, w.h); }
    });

    const fb = state.items.fuseBox;
    ctx.fillStyle = state.lightsOff ? '#ef4444' : '#22c55e'; ctx.beginPath(); ctx.roundRect(fb.x - 16, fb.y - 16, 32, 32, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚡', fb.x, fb.y + 6); ctx.textAlign = 'left';

    const bd = state.items.basementDoor;
    ctx.save(); ctx.translate(bd.x, bd.y);
    ctx.fillStyle = state.won ? '#10b981' : '#78350f'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-42, -54, 84, 108, 10); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    if (state.won) { ctx.fillStyle = '#fef3c7'; ctx.fillRect(-32, -44, 64, 88); }
    else { ctx.font = '26px sans-serif'; ctx.fillText('🔐', 0, 8); ctx.font = '700 12px sans-serif'; ctx.fillStyle = '#fef3c7'; ctx.fillText('SKLEP (ANIČKA)', 0, -64); }
    ctx.restore();

    state.clutter.forEach((c) => { if (!c.cleared) window.CartoonArt.drawClutter(ctx, c); });

    const drawPickup = (it, icon, glow) => {
      if (it.taken) return;
      const bob = Math.sin(state.time * 4 + it.x) * 4;
      ctx.save(); ctx.translate(it.x, it.y + bob); ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
      ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(icon, 0, 1);
      ctx.font = '700 10.5px sans-serif'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 3;
      ctx.strokeText(it.label, 0, -24); ctx.fillText(it.label, 0, -24); ctx.restore();
    };
    drawPickup(state.items.clue1, '📝', 'rgba(251, 191, 36, 0.38)');
    drawPickup(state.items.clue2, '🧲', 'rgba(251, 191, 36, 0.38)');
    drawPickup(state.items.clue3, '📜', 'rgba(167, 139, 250, 0.42)');
    drawPickup(state.items.tuna, '🐟', 'rgba(56, 189, 248, 0.42)');
    if (state.items.key.visible) drawPickup(state.items.key, '🔑', 'rgba(52, 211, 153, 0.45)');

    const ents = [];
    state.cats.forEach((c) => ents.push({ y: c.y, draw: () => window.CartoonArt.drawCat(ctx, c, state.time) }));
    state.sheep.forEach((s) => ents.push({ y: s.y, draw: () => window.CartoonArt.drawSheep(ctx, s, state.time) }));
    Object.values(state.chars).forEach((ch) => ents.push({ y: ch.y, draw: () => window.CartoonArt.drawCharacter(ctx, ch.id, ch.x, ch.y, { time: state.time, moving: Math.hypot(ch.vx, ch.vy) > 5, facingX: ch.facingX, active: state.activeChar === ch.id, label: ch.name }) }));
    ents.push({ y: state.ondra.y, draw: () => window.CartoonArt.drawCharacter(ctx, 'ondra', state.ondra.x, state.ondra.y, { time: state.time, moving: Math.hypot(state.ondra.vx, state.ondra.vy) > 5, facingX: state.ondra.facingX, calmTimer: state.ondra.calmTimer, label: state.ondra.calmTimer > 0 ? `Ondra (${Math.ceil(state.ondra.calmTimer)}s)` : 'Ondra' }) });
    if (state.anicka.released) ents.push({ y: state.anicka.y, draw: () => window.CartoonArt.drawCharacter(ctx, 'anicka', state.anicka.x, state.anicka.y, { time: state.time, moving: true, facingX: -1, label: 'Anička 🎉' }) });
    ents.sort((a, b) => a.y - b.y).forEach((e) => e.draw());

    if (state.lightsOff) {
      const p = state.chars[state.activeChar];
      const grad = ctx.createRadialGradient(p.x, p.y, 45, p.x, p.y, 240);
      grad.addColorStop(0, 'rgba(10, 14, 28, 0.05)'); grad.addColorStop(1, 'rgba(8, 11, 22, 0.84)');
      ctx.fillStyle = grad; ctx.fillRect(466, 24, WORLD_W - 490, WORLD_H - 48);
    }
  }

  // === SPOLEČNÁ LOGIKA PRO OBĚ KAPITOLY ===
  const hostApi = {
    addBubble,
    spawnParticles,
    resolveCircleRect,
    openKeypad: openKeypadModal,
    onVictory: triggerVictory,
    onDefeat: triggerDefeat,
  };

  function switchCharacter(id) {
    if (!state || !state.chars[id] || state.activeChar === id) return;
    state.activeChar = id;
    moveTarget = null;
    window.SoundFX.switchChar();
    document.querySelectorAll('.char-card').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.char === id);
    });
    const greetings = {
      tomas: state.chapter === 2 ? 'Jdu na zloděje i na bordel!' : 'Jdu na to. Snad tu není další bordel...',
      klara: state.chapter === 2 ? 'Paragrafy připraveny!' : 'Jsem připravena na mediaci i šifry.',
      patrik: 'Pohoda, kde jsou ty ovečky?',
      anicka: 'Běžím za kočkama!',
    };
    addBubble(id, greetings[id] || 'Jdu na to!', 2.1);
    updateHUD(true);
  }

  function findNearestInteraction() {
    return state.chapter === 2 ? window.Chapter2.findNearestInteraction(state) : findNearestInteractionC1();
  }

  function performAction() {
    if (!state || state.won || state.lost || !keypadOverlay.classList.contains('hidden')) return;
    window.SoundFX.unlock();
    if (state.chapter === 2) window.Chapter2.performAction(state, hostApi);
    else performActionC1();
    updateHUD(true);
  }

  function openKeypadModal() {
    state.enteredCode = '';
    const isC2 = state.chapter === 2;
    document.getElementById('keypadTitle').textContent = isC2 ? '🚨 Panel domovního alarmu' : '🔐 Zámek dveří do sklepa';
    document.getElementById('keypadSub').textContent = isC2
      ? 'Zadej 4-místný kód alarmu a připrav se na 30s obranu pelíšku!'
      : 'Zadej 3-místný kód z nalezených nápověd:';
    renderKeypad();
    keypadOverlay.classList.remove('hidden');
  }

  function renderKeypad() {
    const len = state.code.length;
    const clueStrip = document.getElementById('keypadClues');
    const clues = [];
    for (let i = 0; i < len; i++) {
      const ok = Boolean(state.inventory[`clue${i + 1}`]);
      clues.push(`<div class="clue-note ${ok ? '' : 'missing'}">${i + 1}.: ${ok ? state.code[i] : '?'}</div>`);
    }
    clueStrip.innerHTML = clues.join('');
    document.getElementById('codeDisplay').textContent = state.enteredCode.padEnd(len, '_').split('').join(' ');
    document.getElementById('keypadMsg').textContent = '';
  }

  function handleKeypadInput(digit, action) {
    const len = state.code.length;
    if (action === 'clear') { state.enteredCode = ''; renderKeypad(); return; }
    if (action === 'submit') {
      if (state.enteredCode === state.code.join('')) {
        keypadOverlay.classList.add('hidden');
        if (state.chapter === 2) {
          state.phase = 3;
          state.alarmCountdown = 30;
          window.SoundFX.siren();
          addBubble('ondra', 'ALARM AKTIVOVÁN! 30 sekund – zloději jdou všichni na pelíšek! BRAŇTE KOČKY!', 4.8, '#fde047');
          state.burglars.forEach((b, i) => {
            if (!b.active) b.spawnAt = state.elapsed + 1 + i * 3;
            else { b.fleeing = false; b.stunnedTimer = 0; }
          });
          updateHUD(true);
        } else {
          triggerVictory();
        }
      } else {
        window.SoundFX.error();
        document.getElementById('keypadMsg').textContent = 'Špatný kód! Zkontroluj nalezené číslice.';
        state.enteredCode = '';
        document.getElementById('codeDisplay').textContent = '_'.repeat(len).split('').join(' ');
      }
      return;
    }
    if (digit !== undefined && state.enteredCode.length < len) {
      window.SoundFX.switchClick();
      state.enteredCode += digit;
      renderKeypad();
    }
  }

  function triggerDefeat() {
    defeatOverlay.classList.remove('hidden');
  }

  function triggerVictory() {
    state.won = true;
    if (state.chapter === 1) state.anicka.released = true;
    window.SoundFX.victory();
    spawnConfetti();

    const totalSecs = Math.floor(state.elapsed);
    const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
    const secs = String(totalSecs % 60).padStart(2, '0');

    const nextBtn = document.getElementById('nextChapterBtn');
    if (state.chapter === 2) {
      const stars = state.shields === 3 ? '⭐⭐⭐' : state.shields === 2 ? '⭐⭐' : '⭐';
      document.getElementById('victoryBadge').textContent = `🎉 Kapitola 2 vyhrána! ${stars}`;
      document.getElementById('victoryHeading').textContent = 'Kočičí království ubráněno!';
      document.getElementById('victoryQuote').textContent = '„Siréna zafungovala! Zloději zdrhli až za roh a všech 5 koček spokojně přede!“';
      nextBtn.classList.add('hidden');
      document.getElementById('victoryStats').innerHTML = `
        <div class="stat-box"><div class="stat-val">${mins}:${secs}</div><div class="stat-label">Celkový čas</div></div>
        <div class="stat-box"><div class="stat-val">${state.stats.burglarsStopped}×</div><div class="stat-label">Zastaveno zlodějů</div></div>
        <div class="stat-box"><div class="stat-val">${state.shields}/${state.maxShields}</div><div class="stat-label">Zbývající štíty (${stars})</div></div>
        <div class="stat-box"><div class="stat-val">${state.stats.clutterCleared}× / ${state.stats.sheepHerded}×</div><div class="stat-label">Bordel / Ovečky</div></div>
      `;
    } else {
      document.getElementById('victoryBadge').textContent = '🎉 Kapitola 1 vyhrána!';
      document.getElementById('victoryHeading').textContent = 'Anička je nalezena!';
      document.getElementById('victoryQuote').textContent = '„Konečně! Už mi tu dole došly křupky a jedna kočka mi usnula na botě!“';
      nextBtn.classList.remove('hidden');
      document.getElementById('victoryStats').innerHTML = `
        <div class="stat-box"><div class="stat-val">${mins}:${secs}</div><div class="stat-label">Celkový čas hledání</div></div>
        <div class="stat-box"><div class="stat-val">${state.stats.clutterCleared}×</div><div class="stat-label">Tomáš odsunul bordel</div></div>
        <div class="stat-box"><div class="stat-val">${state.stats.sheepHerded}×</div><div class="stat-label">Patrik zahnal ovečku</div></div>
        <div class="stat-box"><div class="stat-val">${state.stats.mediations}×</div><div class="stat-label">Klára zmediovala Ondru</div></div>
      `;
    }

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
    const isC2 = state.chapter === 2;

    const totalSecs = Math.floor(state.elapsed);
    if (force || hudCache.sec !== totalSecs) {
      hudCache.sec = totalSecs;
      timerDisplay.textContent = `${String(Math.floor(totalSecs / 60)).padStart(2, '0')}:${String(totalSecs % 60).padStart(2, '0')}`;
    }

    const p = state.chars[state.activeChar];
    const rooms = isC2 ? window.Chapter2.ROOMS : ROOMS_C1;
    const room = rooms.find((r) => p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h);
    const roomText = room ? room.name : 'Zahrada';
    if (force || hudCache.room !== roomText) {
      hudCache.room = roomText;
      roomNameEl.textContent = roomText;
    }

    // Štíty pro Kapitolu 2
    const shieldSig = isC2 ? `${state.shields}` : 'off';
    if (force || hudCache.shieldSig !== shieldSig) {
      hudCache.shieldSig = shieldSig;
      shieldPill.classList.toggle('hidden', !isC2);
      if (isC2) {
        shieldPill.textContent = `🛡️ ${state.shields}/${state.maxShields}`;
        shieldPill.classList.toggle('low', state.shields <= 1);
      }
    }

    const escaped = state.sheep.filter((s) => s.escaped).length;
    const stolen = isC2 ? state.burglars.find((b) => b.active && b.carryingCat) : null;
    const sirenSec = isC2 && state.phase === 3 ? Math.ceil(state.alarmCountdown) : 0;
    const alertSig = `${escaped}|${state.lightsOff}|${state.activeChar}|${Boolean(stolen)}|${sirenSec}`;
    if (force || hudCache.alertSig !== alertSig) {
      hudCache.alertSig = alertSig;
      burglarAlertEl.classList.toggle('hidden', !stolen);
      if (stolen) burglarAlertEl.textContent = `🚨 ${stolen.name.split(' ')[0]} krade ${stolen.carryingCat.name}! Zastav ho!`;
      sirenAlertEl.classList.toggle('hidden', sirenSec <= 0);
      if (sirenSec > 0) sirenAlertEl.textContent = `📢 Alarm za ${sirenSec} s – BRAŇ PELÍŠEK!`;
      sheepAlertEl.classList.toggle('hidden', escaped === 0);
      sheepAlertEl.textContent = `🐑 Utekly ovečky (${escaped}/3)! Přepni na Patrika`;
      darkAlertEl.classList.toggle('hidden', !state.lightsOff);
      alertBannerRow.classList.toggle('hidden', !stolen && sirenSec <= 0 && escaped === 0 && !state.lightsOff);

      const patrikCard = document.querySelector('.char-card[data-char="patrik"]');
      if (patrikCard) patrikCard.classList.toggle('alert-pulse', escaped > 0 && state.activeChar !== 'patrik');
    }

    const invSig = isC2
      ? `${window.Chapter2.countCatsSafe(state)}|${JSON.stringify(state.inventory)}|${state.shedUnlocked}|${state.windowBoarded}|${state.phase}|${state.won}`
      : `${JSON.stringify(state.inventory)}|${state.won}`;
    if (force || hudCache.invSig !== invSig) {
      hudCache.invSig = invSig;
      if (isC2) {
        inventoryBar.innerHTML = window.Chapter2.getInventoryHTML(state);
        const quests = window.Chapter2.getQuests(state);
        questList.innerHTML = quests.map((q) => `<li class="${q.done ? 'done' : ''}"><span>${q.done ? '✅' : '⬜'}</span><span>${q.text}</span></li>`).join('');
      } else {
        const inv = state.inventory;
        const cc = (inv.clue1 ? 1 : 0) + (inv.clue2 ? 1 : 0) + (inv.clue3 ? 1 : 0);
        inventoryBar.innerHTML = `
          <span class="inv-chip ${cc === 3 ? 'collected' : ''}">🔢 ${cc}/3</span>
          <span class="inv-chip ${inv.key ? 'collected' : ''}">🔑 Klíč</span>
          <span class="inv-chip ${inv.catsFed || inv.tuna ? 'collected' : ''}">🐟 ${inv.catsFed ? 'Syté' : 'Tuňák'}</span>
        `;
        const quests = [
          { done: inv.clue1, text: 'Obývák: Tomáš odsune bordel → 1. číslice' },
          { done: inv.clue2, text: 'Kuchyň: Tomáš odsune krabice → 2. číslice' },
          { done: inv.clue3, text: 'Chodba: Klára rozluští šifru → 3. číslice' },
          { done: inv.key, text: 'Zahrada: Patrik zažene ovečky → Klíč' },
          { done: inv.catsFed, text: 'Tuňák z kuchyně → odlákat kočky v chodbě' },
          { done: state.won, text: 'Odemknout sklep a najít Aničku!' },
        ];
        questList.innerHTML = quests.map((q) => `<li class="${q.done ? 'done' : ''}"><span>${q.done ? '✅' : '⬜'}</span><span>${q.text}</span></li>`).join('');
      }
    }

    const act = findNearestInteraction();
    const actText = act ? act.label : state.activeChar === 'patrik' && escaped > 0 ? 'Hvízdnout na ovečky' : '';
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

  function getNextObjectivePointC1() {
    const inv = state.inventory;
    if (state.sheep.some((s) => s.escaped) && !inv.key) return state.sheep.find((s) => s.escaped);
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
    const modalOpen =
      !keypadOverlay.classList.contains('hidden') ||
      !helpOverlay.classList.contains('hidden') ||
      !defeatOverlay.classList.contains('hidden');
    if (!state.won && !state.lost && !modalOpen) state.elapsed += dt;

    const active = state.chars[state.activeChar];
    const solids = state.chapter === 2 ? window.Chapter2.getSolidRects(state, false) : getSolidRectsC1(false);

    let ix = 0, iy = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) ix -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) ix += 1;
    if (keys['ArrowUp'] || keys['KeyW']) iy -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) iy += 1;

    if (Math.hypot(joystickVec.x, joystickVec.y) > 0.12) { ix = joystickVec.x; iy = joystickVec.y; moveTarget = null; }
    else if (ix !== 0 || iy !== 0) moveTarget = null;
    else if (moveTarget) {
      const dx = moveTarget.x - active.x, dy = moveTarget.y - active.y, d = Math.hypot(dx, dy);
      if (d < 10) moveTarget = null;
      else { ix = dx / d; iy = dy / d; }
    }

    const mag = Math.hypot(ix, iy);
    const baseSpeed = active.id === 'anicka' ? 252 : active.id === 'patrik' ? 210 : 220;
    const sheepSlow = state.sheep.some((s) => s.escaped) && active.id !== 'patrik' ? 0.88 : 1.0;
    const speed = baseSpeed * sheepSlow;

    if (mag > 0.01 && !modalOpen && !state.lost) {
      active.vx = (ix / mag) * speed;
      active.vy = (iy / mag) * speed;
      if (Math.abs(active.vx) > 5) active.facingX = Math.sign(active.vx);
      active.x += active.vx * dt;
      active.y += active.vy * dt;
      solids.forEach((r) => resolveCircleRect(active, r));
      state.stepSoundAccum += dt;
      if (state.stepSoundAccum > 0.27) { state.stepSoundAccum = 0; window.SoundFX.step(); }
    } else {
      active.vx = 0; active.vy = 0;
    }

    if (state.chapter === 2) window.Chapter2.update(state, dt, modalOpen, hostApi);
    else updateChapter1(dt, modalOpen);

    if (tapRipple) { tapRipple.ttl -= dt; if (tapRipple.ttl <= 0) tapRipple = null; }
    state.bubbles.forEach((b) => (b.ttl -= dt));
    state.bubbles = state.bubbles.filter((b) => b.ttl > 0);
    state.particles.forEach((pt) => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 120 * dt; pt.ttl -= dt; });
    state.particles = state.particles.filter((pt) => pt.ttl > 0);
    state.confetti.forEach((cf) => { cf.x += cf.vx * dt; cf.y += cf.vy * dt; cf.rot += cf.vrot * dt; if (cf.y > viewH + 30) cf.y = -20; });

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

    if (state.chapter === 2) window.Chapter2.drawWorld(state, ctx, tapRipple);
    else drawWorldChapter1();

    // Částice
    state.particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.ttl * 1.4);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Komiksové bubliny
    state.bubbles.forEach((b) => {
      let bx = b.x, by = b.y;
      if (b.anchor) {
        const ent = b.anchor === 'ondra' ? state.ondra : state.chars[b.anchor];
        if (ent) { bx = ent.x; by = ent.y - 48; }
      }
      ctx.save();
      ctx.font = '700 12.5px "Segoe UI", sans-serif';
      const maxBubbleW = Math.min(285, visibleW - 28);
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

    // Navigační šipka (červená při krádeži kočky!)
    if (showHintArrow && !state.won && !state.lost) {
      const p = state.chars[state.activeChar];
      const goal = state.chapter === 2 ? window.Chapter2.getNextObjectivePoint(state) : getNextObjectivePointC1();
      if (goal) {
        const dx = goal.x - p.x, dy = goal.y - p.y;
        if (Math.hypot(dx, dy) > 105) {
          const ang = Math.atan2(dy, dx);
          ctx.save();
          ctx.translate(p.x + Math.cos(ang) * 58, p.y + Math.sin(ang) * 58);
          ctx.rotate(ang);
          ctx.fillStyle = goal.urgent ? '#ef4444' : '#fbbf24';
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(12, 0); ctx.lineTo(-7, -7); ctx.lineTo(-4, 0); ctx.lineTo(-7, 7); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }
    }

    ctx.restore();

    state.confetti.forEach((cf) => {
      ctx.save(); ctx.translate(cf.x, cf.y); ctx.rotate(cf.rot); ctx.fillStyle = cf.color;
      ctx.fillRect(-cf.size / 2, -cf.size / 2, cf.size, cf.size * 0.6); ctx.restore();
    });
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

  function populateHelpModal(chapter) {
    const title = document.getElementById('helpTitle');
    const steps = document.getElementById('helpSteps');
    if (chapter === 2) {
      title.textContent = '📖 Kapitola 2: Obrana koček';
      steps.innerHTML = `
        <li><strong>Zastavujte zloděje:</strong> Mirek, Karel a Šéf Béďa chtějí odnést kočky k brance vlevo! Přepni na nejbližší postavu a zmáčkni <strong>AKCE</strong> – <strong>Tomáš</strong> je vyžene, <strong>Klára (MPS)</strong> je na 9 s zmrazí přednáškou a <strong>Anička</strong> je oslní laserem.</li>
        <li><strong>Ovečky & Kůlna:</strong> <strong>Patrik</strong> zažene ovečky do ohrady → získá klíč od kůlny → uvnitř jsou <strong>Prkna</strong> (Tomáš zabední rozbité okno v obýváku!) a <strong>Laser</strong> (pro Aničku).</li>
        <li><strong>Zachraň 5 koček do pelíšku:</strong> Mourku, Zrzka a Čertíka přivolá <strong>Anička</strong> s laserem, Bělinku u jezírka uklidní <strong>Patrik</strong> a plachou Mínu v chodbě <strong>Klára</strong>.</li>
        <li><strong>4 číslice alarmu & 30s finále:</strong> Najdi číslice v kuchyni, na plánku v zahradě (Klára), ve sklepě a 4. vypadne ze <strong>Šéfa Bédi</strong> po jeho zastavení. Pak nahoď pojistky, zadej kód ve sklepě a braň pelíšek 30 sekund!</li>
      `;
    } else {
      title.textContent = '📖 Kapitola 1: Tajemství sklepa';
      steps.innerHTML = `
        <li><strong>3 číslice kódu:</strong> v obýváku (Tomáš odsune bordel), v kuchyni u lednice (Tomáš odsune krabice) a na šifře v chodbě (rozluští Klára).</li>
        <li><strong>Klíč od zámku:</strong> až utečou ovečky, přepni na <strong>Patrika</strong> a zažeň všechny 3 zpět do ohrady – v ohradě se objeví klíč!</li>
        <li><strong>Kočičí zátaras:</strong> vezmi v kuchyni <strong>tuňáka</strong> a polož ho k misce v chodbě.</li>
        <li><strong>Kroť Ondru:</strong> pošli na něj <strong>Kláru</strong> – mediační rozhovor ho pošle na pauzu k jezírku!</li>
      `;
    }
  }

  function startChapter(chapterNum) {
    selectedChapter = chapterNum;
    window.SoundFX.unlock();
    state = chapterNum === 2 ? window.Chapter2.createState() : createChapter1State();
    hudCache = {};
    moveTarget = null;
    tapRipple = null;

    startOverlay.classList.add('hidden');
    victoryOverlay.classList.add('hidden');
    defeatOverlay.classList.add('hidden');
    keypadOverlay.classList.add('hidden');
    helpOverlay.classList.add('hidden');
    hudTop.classList.remove('hidden');
    hudBottom.classList.remove('hidden');

    anickaCard.classList.toggle('hidden', chapterNum !== 2);
    questTitle.textContent = chapterNum === 2 ? '📋 Kapitola 2: Obrana koček' : '📋 Kapitola 1: Schovávaná';
    populateHelpModal(chapterNum);

    questPanelOpen = !isMobileLayout();
    syncQuestPanelVisibility();
    syncResponsiveControls();

    document.querySelectorAll('.char-card').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.char === 'tomas');
    });

    if (chapterNum === 2) {
      addBubble('ondra', 'Pomoc! Blíží se zloději koček! Dostaňte všech 5 koček ke mně do pelíšku!', 4.5, '#fde68a');
      addBubble('tomas', 'Klid Ondro, zabedníme okno a rozjedeme alarm!', 3.6, '#fef3c7');
    } else {
      addBubble('tomas', 'Dobře, najdeme Aničku! Ondro, připrav se!', 3.2, '#fef3c7');
      addBubble('ondra', 'Hodně štěstí! Kočky i bordel jsou připravené!', 3.6, '#ccfbf1');
    }
    updateHUD(true);

    if (!running) {
      running = true;
      lastFrame = 0;
      requestAnimationFrame(loop);
    }
  }

  function openMenu() {
    running = false;
    startOverlay.classList.remove('hidden');
    victoryOverlay.classList.add('hidden');
    defeatOverlay.classList.add('hidden');
    helpOverlay.classList.add('hidden');
    keypadOverlay.classList.add('hidden');
    hudTop.classList.add('hidden');
    hudBottom.classList.add('hidden');
    questPanel.classList.add('hidden');
    alertBannerRow.classList.add('hidden');
    touchControls.classList.add('hidden');
    touchControls.classList.remove('visible');
  }

  // Výběr kapitoly na úvodní obrazovce
  document.querySelectorAll('.chapter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedChapter = Number(btn.dataset.chapter);
      document.querySelectorAll('.chapter-btn').forEach((b) => b.classList.toggle('active', b === btn));
      startGameBtn.textContent =
        selectedChapter === 2 ? '▶ Spustit Kapitolu 2: Obrana koček' : '▶ Spustit Kapitolu 1: Tajemství sklepa';
    });
  });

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
    else if (e.code === 'Digit4' && state.chapter === 2) switchCharacter('anicka');
    else if (e.code === 'Space' || e.code === 'KeyE') {
      e.preventDefault();
      performAction();
    } else if (e.code === 'KeyM') {
      const m = window.SoundFX.toggleMute();
      document.getElementById('soundToggleBtn').textContent = m ? '🔇' : '🔊';
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  // Ťuknutí na mapu
  canvas.addEventListener('pointerdown', (e) => {
    window.SoundFX.unlock();
    if (!state || state.won || state.lost) return;
    if (!startOverlay.classList.contains('hidden') || !keypadOverlay.classList.contains('hidden')) return;

    const rect = canvas.getBoundingClientRect();
    const { camX, camY } = getCameraBounds();
    const wx = (e.clientX - rect.left) / viewScale + camX;
    const wy = (e.clientY - rect.top) / viewScale + camY;

    const nearAct = findNearestInteraction();
    if (nearAct && nearAct.canDo && nearAct.target && dist({ x: wx, y: wy }, nearAct.target) < 62) {
      performAction();
      return;
    }
    moveTarget = { x: wx, y: wy };
    tapRipple = { x: wx, y: wy, ttl: 0.45 };
  });

  // Joystick
  let joyPointerId = null;
  function updateJoystick(clientX, clientY) {
    const r = joystickZone.getBoundingClientRect();
    const maxR = Math.min(34, r.width * 0.34);
    let dx = clientX - (r.left + r.width / 2);
    let dy = clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joystickVec = { x: dx / maxR, y: dy / maxR };
  }
  joystickZone.addEventListener('pointerdown', (e) => { window.SoundFX.unlock(); joyPointerId = e.pointerId; joystickZone.setPointerCapture(e.pointerId); updateJoystick(e.clientX, e.clientY); });
  joystickZone.addEventListener('pointermove', (e) => { if (e.pointerId === joyPointerId) updateJoystick(e.clientX, e.clientY); });
  function resetJoystick(e) { if (e.pointerId !== joyPointerId) return; joyPointerId = null; joystickVec = { x: 0, y: 0 }; joystickKnob.style.transform = 'translate(0px, 0px)'; }
  joystickZone.addEventListener('pointerup', resetJoystick);
  joystickZone.addEventListener('pointercancel', resetJoystick);

  touchActionBtn.addEventListener('click', performAction);
  actionPromptBtn.addEventListener('click', performAction);
  document.querySelectorAll('.char-card').forEach((btn) => {
    btn.addEventListener('click', () => { window.SoundFX.unlock(); switchCharacter(btn.dataset.char); });
  });

  startGameBtn.addEventListener('click', () => startChapter(selectedChapter));
  document.getElementById('playAgainBtn').addEventListener('click', () => startChapter(state.chapter));
  document.getElementById('retryChapterBtn').addEventListener('click', () => startChapter(state.chapter));
  document.getElementById('nextChapterBtn').addEventListener('click', () => startChapter(2));
  document.getElementById('backToMenuBtn').addEventListener('click', openMenu);
  document.getElementById('defeatMenuBtn').addEventListener('click', openMenu);
  document.getElementById('victoryMenuBtn').addEventListener('click', openMenu);
  document.getElementById('closeKeypadBtn').addEventListener('click', () => keypadOverlay.classList.add('hidden'));
  document.getElementById('helpBtn').addEventListener('click', () => helpOverlay.classList.remove('hidden'));
  document.getElementById('closeHelpBtn').addEventListener('click', () => helpOverlay.classList.add('hidden'));
  document.getElementById('resumeFromHelpBtn').addEventListener('click', () => helpOverlay.classList.add('hidden'));
  questToggleBtn.addEventListener('click', () => { questPanelOpen = !questPanelOpen; syncQuestPanelVisibility(); });
  document.getElementById('questCollapseBtn').addEventListener('click', () => { questPanelOpen = false; syncQuestPanelVisibility(); });

  const hintToggleBtn = document.getElementById('hintToggleBtn');
  hintToggleBtn.classList.add('active');
  hintToggleBtn.addEventListener('click', () => { showHintArrow = !showHintArrow; hintToggleBtn.classList.toggle('active', showHintArrow); });
  document.getElementById('soundToggleBtn').addEventListener('click', (e) => { const m = window.SoundFX.toggleMute(); e.currentTarget.textContent = m ? '🔇' : '🔊'; });
  document.getElementById('keypadGrid').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) handleKeypadInput(b.dataset.digit, b.dataset.action); });

  document.getElementById('shareResultBtn').addEventListener('click', async () => {
    const s = Math.floor(state.elapsed);
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    const urlPart = window.location.protocol.startsWith('http') ? ` Zahraj si taky: ${window.location.href}` : '';
    const text =
      state.chapter === 2
        ? `🎉 Schovávaná u Ondry 2 (Obrana koček) dohrána za ${mm}:${ss}! Zastavili jsme ${state.stats.burglarsStopped}× zloděje a ubránili pelíšek se ${state.shields}/${state.maxShields} štíty!${urlPart}`
        : `🎉 Schovávaná u Ondry 1 dokončena za ${mm}:${ss}! Tomáš odsunul ${state.stats.clutterCleared}× bordel, Patrik zahnal ${state.stats.sheepHerded}× ovečku a Klára ${state.stats.mediations}× zmediovala Ondru!${urlPart}`;
    const fb = document.getElementById('shareFeedback');
    try { await navigator.clipboard.writeText(text); fb.textContent = 'Zkopírováno do schránky! Můžeš to poslat přátelům.'; }
    catch { fb.textContent = text; }
  });

  document.addEventListener('visibilitychange', () => { if (!document.hidden) lastFrame = 0; });
  window.addEventListener('resize', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  resize();
  document.querySelectorAll('canvas[data-portrait]').forEach((c) => window.CartoonArt.drawPortrait(c, c.dataset.portrait));
})();
