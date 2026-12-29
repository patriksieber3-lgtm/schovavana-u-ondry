'use strict';

(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // UI odkazy
  const hudTop = document.getElementById('hud-top');
  const hudBottom = document.getElementById('hud-bottom');
  const questPanel = document.getElementById('questPanel');
  const questList = document.getElementById('questList');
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

  const startOverlay = document.getElementById('startOverlay');
  const keypadOverlay = document.getElementById('keypadOverlay');
  const helpOverlay = document.getElementById('helpOverlay');
  const victoryOverlay = document.getElementById('victoryOverlay');

  const WORLD_W = 1480;
  const WORLD_H = 980;
  const PEN_BOUNDS = { x: 46, y: 58, w: 280, h: 224 };
  const POND_CENTER = { x: 145, y: 780 };

  const ROOMS = [
    { name: 'Zahrada & Ohrada', x: 0, y: 0, w: 460, h: 980 },
    { name: 'Obývák plný bordelu', x: 460, y: 0, w: 520, h: 490 },
    { name: 'Kuchyň a spižírna', x: 980, y: 0, w: 500, h: 490 },
    { name: 'Chodba & Kočičí ráj', x: 460, y: 490, w: 520, h: 490 },
    { name: 'Vstup do sklepa', x: 980, y: 490, w: 500, h: 490 },
  ];

  // Zdi domu a ohrady (dveře jsou dostatečně široké >= 110 px)
  const WALLS = [
    // Okraje světa
    { x: 0, y: 0, w: WORLD_W, h: 24 },
    { x: 0, y: WORLD_H - 24, w: WORLD_W, h: 24 },
    { x: 0, y: 0, w: 24, h: WORLD_H },
    { x: WORLD_W - 24, y: 0, w: 24, h: WORLD_H },

    // Ohrada pro ovečky (branka je dole x: 146..230)
    { x: 40, y: 52, w: 292, h: 12, kind: 'fence' },
    { x: 40, y: 52, w: 12, h: 236, kind: 'fence' },
    { x: 320, y: 52, w: 12, h: 236, kind: 'fence' },
    { x: 40, y: 276, w: 106, h: 12, kind: 'fence' },
    { x: 230, y: 276, w: 102, h: 12, kind: 'fence' },

    // Západní zeď domu (x=460), hlavní dveře y: 390..515
    { x: 454, y: 24, w: 18, h: 366 },
    { x: 454, y: 515, w: 18, h: 445 },

    // Zeď mezi obývákem a kuchyní (x=980), průchod y: 175..300
    { x: 974, y: 24, w: 18, h: 151 },
    { x: 974, y: 300, w: 18, h: 198 },

    // Zeď mezi obývákem a chodbou (y=490), průchod x: 640..770
    { x: 472, y: 484, w: 168, h: 18 },
    { x: 770, y: 484, w: 210, h: 18 },

    // Zeď mezi kuchyní a vstupem do sklepa (plná zeď y=490)
    { x: 980, y: 484, w: 476, h: 18 },

    // Zeď mezi chodbou a vstupem do sklepa (x=980), průchod y: 660..795 (hlídají mlsné kočky!)
    { x: 974, y: 502, w: 18, h: 158 },
    { x: 974, y: 795, w: 18, h: 165 },

    // Pevný nábytek (gauč, kuchyňská linka, jezírko)
    { x: 525, y: 80, w: 145, h: 52, kind: 'couch' },
    { x: 1120, y: 54, w: 270, h: 56, kind: 'counter' },
    { x: 1360, y: 180, w: 72, h: 110, kind: 'fridge' },
    { x: 60, y: 710, w: 175, h: 135, kind: 'pond' },
  ];

  // Statické dekorační prvky (neblokují pohyb)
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

  // Stav hry
  let state = null;
  let running = false;
  let lastFrame = 0;
  let showHintArrow = true;
  let isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  // Vstup
  const keys = {};
  let joystickVec = { x: 0, y: 0 };
  let moveTarget = null;

  function randomCode() {
    const digits = [];
    for (let i = 0; i < 3; i++) {
      digits.push(Math.floor(Math.random() * 9) + 1);
    }
    return digits;
  }

  function createInitialState() {
    const code = randomCode();
    return {
      time: 0,
      elapsed: 0,
      won: false,
      code,
      enteredCode: '',
      activeChar: 'tomas',
      lightsOff: false,
      sheepWaveCount: 0,
      nextSheepEscapeAt: 5.5,
      sheepKeyDropped: false,
      stats: {
        clutterCleared: 0,
        sheepHerded: 0,
        mediations: 0,
        fusesFixed: 0,
      },
      inventory: {
        clue1: false,
        clue2: false,
        clue3: false,
        tuna: false,
        catsFed: false,
        key: false,
      },
      camera: { x: 260, y: 420 },
      chars: {
        tomas: { id: 'tomas', name: 'Tomáš', x: 380, y: 440, vx: 0, vy: 0, facingX: 1, radius: 18 },
        klara: { id: 'klara', name: 'Klára', x: 325, y: 485, vx: 0, vy: 0, facingX: 1, radius: 18 },
        patrik: { id: 'patrik', name: 'Patrik', x: 235, y: 365, vx: 0, vy: 0, facingX: 1, radius: 18 },
      },
      ondra: {
        id: 'ondra',
        name: 'Ondra',
        x: 740,
        y: 280,
        vx: 0,
        vy: 0,
        facingX: -1,
        radius: 19,
        calmTimer: 0,
        sabotageCooldown: 11,
        waypoint: { x: 760, y: 260 },
      },
      anicka: {
        id: 'anicka',
        name: 'Anička',
        x: 1315,
        y: 725,
        released: false,
        nextHintAt: 14,
      },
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
        // 3 mlsné kočky blokující dveře ke sklepu
        { id: 1, x: 965, y: 690, homeX: 965, homeY: 690, color: '#f97316', stripe: '#c2410c', chubby: true, blocker: true, eating: false, sleeping: false },
        { id: 2, x: 970, y: 730, homeX: 970, homeY: 730, color: '#64748b', stripe: '#334155', chubby: true, blocker: true, eating: false, sleeping: false },
        { id: 3, x: 962, y: 770, homeX: 962, homeY: 770, color: '#1f2937', stripe: null, chubby: true, blocker: true, eating: false, sleeping: false },
        // Pobíhající / spící domácí kočky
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
      maxTtl: duration,
      color,
    });
    if (state.bubbles.length > 6) state.bubbles.shift();
  }

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * 90;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        r: 3 + Math.random() * 4,
        color,
        ttl: 0.45 + Math.random() * 0.4,
      });
    }
  }

  function spawnConfetti() {
    const colors = ['#f59e0b', '#34d399', '#a78bfa', '#f472b6', '#38bdf8', '#fde047'];
    for (let i = 0; i < 120; i++) {
      state.confetti.push({
        x: Math.random() * canvas.width,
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
  }

  // Kolize kruhu proti AABB
  function resolveCircleRect(ent, rect) {
    const closestX = Math.max(rect.x, Math.min(ent.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(ent.y, rect.y + rect.h));
    const dx = ent.x - closestX;
    const dy = ent.y - closestY;
    const distSq = dx * dx + dy * dy;
    const r = ent.radius;
    if (distSq < r * r) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.001) {
        const overlap = r - dist;
        ent.x += (dx / dist) * overlap;
        ent.y += (dy / dist) * overlap;
      } else {
        // Uvnitř obdélníku - vytlačíme nejkratší cestou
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
    // Kočičí zátaras blokuje průchod ke sklepu, dokud nejsou nakrmené
    if (!state.inventory.catsFed && !forSheep) {
      rects.push({ x: 952, y: 660, w: 46, h: 135 });
    }
    return rects;
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function triggerSheepEscape() {
    state.sheepWaveCount += 1;
    const targets = [
      { x: 350, y: 580 },
      { x: 560, y: 440 },
      { x: 280, y: 660 },
    ];
    state.sheep.forEach((s, i) => {
      s.escaped = true;
      s.x = 185 + (i - 1) * 24;
      s.y = 305 + i * 16;
      s.targetX = targets[i].x + (Math.random() - 0.5) * 60;
      s.targetY = targets[i].y + (Math.random() - 0.5) * 60;
    });
    window.SoundFX.baa();
    addBubble('patrik', 'Jejda! Ovečky zase zdrhly z ohrady! Musím je zahnat!', 4.2, '#fef08a');
    updateHUD();
  }

  function isInsidePen(s) {
    return (
      s.x > PEN_BOUNDS.x + 14 &&
      s.x < PEN_BOUNDS.x + PEN_BOUNDS.w - 14 &&
      s.y > PEN_BOUNDS.y + 14 &&
      s.y < PEN_BOUNDS.y + PEN_BOUNDS.h - 14
    );
  }

  function getSheepHomeWaypoint(s) {
    if (s.x > 460) {
      return { x: 430, y: 452 };
    }
    if (s.y > 292) {
      if (s.x < 148 || s.x > 228) {
        return { x: 188, y: 312 };
      }
      return { x: 188, y: 245 };
    }
    return { x: 188, y: 170 };
  }

  function countEscapedSheep() {
    return state.sheep.filter((s) => s.escaped).length;
  }

  // Najde nejbližší smysluplnou interakci pro aktuální postavu
  function findNearestInteraction() {
    const p = getActiveChar();
    const candidates = [];

    // 1. Mediace s Ondrou
    if (dist(p, state.ondra) < 88 && state.ondra.calmTimer <= 0) {
      candidates.push({
        type: 'mediate',
        dist: dist(p, state.ondra),
        label: p.id === 'klara' ? 'Zmediovat Ondru (Klára)' : 'Na Ondru pošli Kláru (2)',
        canDo: p.id === 'klara',
        target: state.ondra,
      });
    }

    // 2. Odsunutí bordelu
    for (const c of state.clutter) {
      if (c.cleared) continue;
      const center = { x: c.x + c.w / 2, y: c.y + c.h / 2 };
      const d = dist(p, center);
      if (d < Math.max(c.w, c.h) * 0.65 + 48) {
        candidates.push({
          type: 'clutter',
          dist: d,
          item: c,
          label: p.id === 'tomas' ? 'Odsunout bordel (Tomáš)' : 'Těžký bordel! Přepni na Tomáše (1)',
          canDo: p.id === 'tomas',
          target: center,
        });
      }
    }

    // 3. Zahánění oveček (Patrikovo hvízdnutí)
    if (countEscapedSheep() > 0) {
      const nearSheep = state.sheep.find((s) => s.escaped && dist(p, s) < 130);
      if (nearSheep) {
        candidates.push({
          type: 'herdSheep',
          dist: dist(p, nearSheep),
          label: p.id === 'patrik' ? 'Zahnat ovečky do ohrady (Patrik)' : 'Ovečky poslouchají jen Patrika (3)',
          canDo: p.id === 'patrik',
          target: nearSheep,
        });
      }
    }

    // 4. Pojistková skříňka
    if (state.lightsOff && dist(p, state.items.fuseBox) < 76) {
      candidates.push({
        type: 'fuse',
        dist: dist(p, state.items.fuseBox),
        label: 'Nahodit pojistky',
        canDo: true,
        target: state.items.fuseBox,
      });
    }

    // 5. Předměty k sebrání
    const pickupChecks = [
      { key: 'clue1', label: 'Sebrat 1. číslici kódu', reqChar: null },
      { key: 'clue2', label: 'Sebrat 2. číslici kódu', reqChar: null },
      { key: 'clue3', label: 'Rozluštit Ondrovu šifru (Klára)', reqChar: 'klara' },
      { key: 'tuna', label: 'Vzít misku s tuňákem', reqChar: null },
      { key: 'key', label: 'Sebrat klíč od sklepa', reqChar: null },
    ];
    for (const pc of pickupChecks) {
      const it = state.items[pc.key];
      if (it.taken) continue;
      if (pc.key === 'key' && !it.visible) continue;
      const d = dist(p, it);
      if (d < 66) {
        const ok = !pc.reqChar || p.id === pc.reqChar;
        candidates.push({
          type: 'pickup',
          key: pc.key,
          dist: d,
          label: ok ? pc.label : 'Tuhle šifru rozluští jen Klára (2)',
          canDo: ok,
          target: it,
        });
      }
    }

    // 6. Nakrmit kočky u misky v chodbě
    if (state.inventory.tuna && !state.inventory.catsFed && dist(p, state.items.bowlSpot) < 85) {
      candidates.push({
        type: 'feedCats',
        dist: dist(p, state.items.bowlSpot),
        label: 'Položit tuňáka pro kočky',
        canDo: true,
        target: state.items.bowlSpot,
      });
    }

    // 7. Dveře do sklepa
    if (dist(p, state.items.basementDoor) < 92) {
      candidates.push({
        type: 'basementDoor',
        dist: dist(p, state.items.basementDoor),
        label: state.inventory.key ? 'Odemknout dveře do sklepa 🔐' : 'Chybí klíč od visacího zámku!',
        canDo: true,
        target: state.items.basementDoor,
      });
    }

    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0] || null;
  }

  function performAction() {
    if (!state || state.won || !keypadOverlay.classList.contains('hidden')) return;
    const p = getActiveChar();
    const action = findNearestInteraction();

    if (!action) {
      // Patrik může hvízdnout kdykoliv, když utekly ovečky
      if (p.id === 'patrik' && countEscapedSheep() > 0) {
        window.SoundFX.whistle();
        addBubble('patrik', 'Fííí! Ovečky, pojďte k ohradě!', 2.2);
        state.sheep.forEach((s) => {
          if (s.escaped) {
            s.targetX = 185 + (Math.random() - 0.5) * 90;
            s.targetY = 175 + (Math.random() - 0.5) * 60;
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
        if (s.escaped && dist(p, s) < 185) {
          const wp = getSheepHomeWaypoint(s);
          s.targetX = wp.x;
          s.targetY = wp.y;
          const ang = Math.atan2(wp.y - s.y, wp.x - s.x);
          s.vx = Math.cos(ang) * 175;
          s.vy = Math.sin(ang) * 175;
          pushed++;
        }
      });
      if (pushed > 0) {
        addBubble('patrik', 'Kšá, zpátky do ohrady, holky!', 2.2, '#dcfce7');
      }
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
      if (k === 'clue1') {
        addBubble(p.id, `Mám 1. číslici kódu: ${state.code[0]}!`, 3.2, '#fde68a');
      } else if (k === 'clue2') {
        addBubble(p.id, `Na lednici byla 2. číslice: ${state.code[1]}!`, 3.2, '#fde68a');
      } else if (k === 'clue3') {
        addBubble('klara', `Rozluštila jsem Ondrovu šifru! 3. číslice je ${state.code[2]}!`, 3.5, '#ede9fe');
      } else if (k === 'tuna') {
        addBubble(p.id, 'Super, voňavý tuňák! Teď ho dej do misky v chodbě!', 3.2, '#bae6fd');
      } else if (k === 'key') {
        addBubble(p.id, 'Máme klíč od visacího zámku ke sklepu!', 3.2, '#a7f3d0');
      }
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
        addBubble(p.id, 'Je tu visací zámek! Musíme nejdřív s Patrikem zahnat ovečky pro klíč.', 3.4, '#fecaca');
      } else {
        openKeypadModal();
      }
    }

    updateHUD();
  }

  // Zámek dveří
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
      .map(
        (c) =>
          `<div class="clue-note ${c.ok ? '' : 'missing'}">${c.label} číslice: ${c.ok ? c.val : '?'}</div>`
      )
      .join('');

    const display = document.getElementById('codeDisplay');
    const padded = state.enteredCode.padEnd(3, '_').split('').join(' ');
    display.textContent = padded;
    document.getElementById('keypadMsg').textContent = '';
  }

  function handleKeypadInput(digit, action) {
    if (action === 'clear') {
      state.enteredCode = '';
      renderKeypad();
      return;
    }
    if (action === 'submit') {
      const target = state.code.join('');
      if (state.enteredCode === target) {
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

    const statsEl = document.getElementById('victoryStats');
    statsEl.innerHTML = `
      <div class="stat-box"><div class="stat-val">${mins}:${secs}</div><div class="stat-label">Celkový čas hledání</div></div>
      <div class="stat-box"><div class="stat-val">${state.stats.clutterCleared}×</div><div class="stat-label">Tomáš odsunul a odsoudil bordel</div></div>
      <div class="stat-box"><div class="stat-val">${state.stats.sheepHerded}×</div><div class="stat-label">Patrik zahnal uprchlou ovečku</div></div>
      <div class="stat-box"><div class="stat-val">${state.stats.mediations}×</div><div class="stat-label">Klára zmediovala Ondru (MPS)</div></div>
    `;

    document.getElementById('shareFeedback').textContent = '';
    setTimeout(() => {
      victoryOverlay.classList.remove('hidden');
    }, 650);
  }

  function updateHUD() {
    if (!state) return;

    const totalSecs = Math.floor(state.elapsed);
    const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
    const secs = String(totalSecs % 60).padStart(2, '0');
    timerDisplay.textContent = `${mins}:${secs}`;

    // Aktuální místnost
    const p = getActiveChar();
    const room = ROOMS.find((r) => p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h);
    roomNameEl.textContent = room ? room.name : 'Zahrada';

    // Upozornění na ovečky a světlo
    const escaped = countEscapedSheep();
    sheepAlertEl.classList.toggle('hidden', escaped === 0);
    sheepAlertEl.textContent = `🐑 Utekly ovečky (${escaped}/3)! Přepni na Patrika`;
    darkAlertEl.classList.toggle('hidden', !state.lightsOff);

    // Zvýraznit Patrika když utečou ovečky
    const patrikCard = document.querySelector('.char-card[data-char="patrik"]');
    if (patrikCard) {
      patrikCard.classList.toggle('alert-pulse', escaped > 0 && state.activeChar !== 'patrik');
    }

    // Inventář
    const inv = state.inventory;
    const cluesCount = (inv.clue1 ? 1 : 0) + (inv.clue2 ? 1 : 0) + (inv.clue3 ? 1 : 0);
    inventoryBar.innerHTML = `
      <span class="inv-chip ${cluesCount === 3 ? 'collected' : ''}">🔢 Kód ${cluesCount}/3</span>
      <span class="inv-chip ${inv.key ? 'collected' : ''}">🔑 Klíč</span>
      <span class="inv-chip ${inv.catsFed ? 'collected' : inv.tuna ? 'collected' : ''}">🐟 ${inv.catsFed ? 'Kočky syté' : inv.tuna ? 'Tuňák' : 'Tuňák'}</span>
    `;

    // Seznam úkolů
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

    // Kontextová akce
    const act = findNearestInteraction();
    if (act) {
      actionPromptText.textContent = act.label;
      actionPromptBtn.classList.toggle('ready', act.canDo);
    } else if (state.activeChar === 'patrik' && escaped > 0) {
      actionPromptText.textContent = 'Hvízdnout na ovečky (Patrik)';
      actionPromptBtn.classList.add('ready');
    } else {
      actionPromptText.textContent = 'Prozkoumej dům a zahradu';
      actionPromptBtn.classList.remove('ready');
    }
  }

  // Nápověda – kam má hráč aktuálně namířeno
  function getNextObjectivePoint() {
    const inv = state.inventory;
    if (countEscapedSheep() > 0 && !inv.key) {
      const s = state.sheep.find((sh) => sh.escaped);
      if (s) return { x: s.x, y: s.y, label: 'Ovečka' };
    }
    if (state.items.key.visible && !inv.key) return { x: state.items.key.x, y: state.items.key.y, label: 'Klíč' };
    if (state.lightsOff) return { x: state.items.fuseBox.x, y: state.items.fuseBox.y, label: 'Pojistky' };
    if (!inv.clue1) return { x: state.items.clue1.x, y: state.items.clue1.y, label: '1. číslice' };
    if (!inv.tuna && !inv.catsFed) return { x: state.items.tuna.x, y: state.items.tuna.y, label: 'Tuňák' };
    if (!inv.clue2) return { x: state.items.clue2.x, y: state.items.clue2.y, label: '2. číslice' };
    if (!inv.clue3) return { x: state.items.clue3.x, y: state.items.clue3.y, label: 'Šifra' };
    if (inv.tuna && !inv.catsFed) return { x: state.items.bowlSpot.x, y: state.items.bowlSpot.y, label: 'Miska pro kočky' };
    return { x: state.items.basementDoor.x, y: state.items.basementDoor.y, label: 'Sklep' };
  }

  function update(dt) {
    state.time += dt;
    if (!state.won && keypadOverlay.classList.contains('hidden') && helpOverlay.classList.contains('hidden')) {
      state.elapsed += dt;
    }

    const active = getActiveChar();
    const solids = getSolidRects(false);

    // 1. Pohyb aktivní postavy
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
    // Pokud ovečky běhají volně, nepatrně zdržují ostatní mimo Patrika
    const sheepSlow = countEscapedSheep() > 0 && active.id !== 'patrik' ? 0.84 : 1.0;
    const speed = (active.id === 'patrik' ? 205 : 215) * sheepSlow;

    if (mag > 0.01 && keypadOverlay.classList.contains('hidden') && helpOverlay.classList.contains('hidden')) {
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

    // Neaktivní postavy zůstanou na svém místě, ale řeší kolize (kdyby Ondra položil překážku)
    Object.values(state.chars).forEach((ch) => {
      if (ch.id !== active.id) {
        ch.vx = 0;
        ch.vy = 0;
        solids.forEach((r) => resolveCircleRect(ch, r));
      }
    });

    // 2. AI Ondry
    const ondra = state.ondra;
    if (!state.won) {
      if (ondra.calmTimer > 0) {
        ondra.calmTimer = Math.max(0, ondra.calmTimer - dt);
        // Jde relaxovat k zahradnímu jezírku
        const target = { x: 255, y: 760 };
        const dx = target.x - ondra.x;
        const dy = target.y - ondra.y;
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
        // Ondra obchází dům a občas škodí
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

        // Ondrova škodolibost (překážka nebo pojistky)
        ondra.sabotageCooldown -= dt;
        if (ondra.sabotageCooldown <= 0) {
          ondra.sabotageCooldown = 19;
          const activeClutterCount = state.clutter.filter((c) => !c.cleared).length;
          if (!state.lightsOff && Math.random() < 0.45) {
            state.lightsOff = true;
            window.SoundFX.ondraLaugh();
            addBubble('ondra', 'Cvk! Pojistky dole! Schovávaná po tmě je větší sranda!', 3.6, '#ccfbf1');
          } else if (activeClutterCount < 4) {
            // Položí menší překážku poblíž sebe (pokud tam nikdo nestojí)
            const ox = Math.max(510, Math.min(900, ondra.x - 28));
            const oy = Math.max(170, Math.min(760, ondra.y - 24));
            const tooCloseToPlayer = Object.values(state.chars).some((ch) => dist(ch, { x: ox + 28, y: oy + 22 }) < 62);
            if (!tooCloseToPlayer) {
              state.clutter.push({
                id: 'ondra_' + Math.floor(state.time),
                x: ox,
                y: oy,
                w: 56,
                h: 44,
                kind: 'ondraPile',
                label: 'Ondrova překážka (Tomáš)',
                cleared: false,
              });
              window.SoundFX.ondraLaugh();
              spawnParticles(ox + 28, oy + 22, '#f59e0b', 12);
              addBubble('ondra', ONDRA_TAUNTS[Math.floor(Math.random() * ONDRA_TAUNTS.length)], 3.2, '#ccfbf1');
            }
          }
        }
      }
    }

    // 3. Ovečky & útěky
    if (!state.won && state.elapsed >= state.nextSheepEscapeAt && countEscapedSheep() === 0) {
      triggerSheepEscape();
      state.nextSheepEscapeAt = state.elapsed + 42;
    }

    const patrik = state.chars.patrik;
    const sheepSolids = getSolidRects(true);
    let newlyReturned = 0;

    state.sheep.forEach((s) => {
      if (s.escaped) {
        // Pokud je Patrik blízko, ovečka automaticky utíká směrem k brance ohrady!
        const dp = dist(patrik, s);
        if (dp < 115) {
          const wp = getSheepHomeWaypoint(s);
          const ang = Math.atan2(wp.y - s.y, wp.x - s.x);
          s.vx = Math.cos(ang) * 150;
          s.vy = Math.sin(ang) * 150;
        } else {
          const dx = s.targetX - s.x;
          const dy = s.targetY - s.y;
          const d = Math.hypot(dx, dy);
          if (d < 16) {
            s.targetX = 180 + Math.random() * 440;
            s.targetY = 330 + Math.random() * 380;
          } else {
            s.vx = (dx / d) * 62;
            s.vy = (dy / d) * 62;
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
          s.vx = 0;
          s.vy = 0;
          state.stats.sheepHerded += 1;
          newlyReturned += 1;
          window.SoundFX.pickup();
          spawnParticles(s.x, s.y, '#f8fafc', 10);
        }
      } else {
        // Poklidná pastva v ohradě
        const dx = s.targetX - s.x;
        const dy = s.targetY - s.y;
        const d = Math.hypot(dx, dy);
        if (d < 10) {
          s.targetX = PEN_BOUNDS.x + 30 + Math.random() * (PEN_BOUNDS.w - 60);
          s.targetY = PEN_BOUNDS.y + 30 + Math.random() * (PEN_BOUNDS.h - 60);
        } else {
          s.vx = (dx / d) * 20;
          s.vy = (dy / d) * 20;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
        }
      }
    });

    if (newlyReturned > 0 && countEscapedSheep() === 0) {
      if (!state.sheepKeyDropped) {
        state.sheepKeyDropped = true;
        state.items.key.visible = true;
        addBubble('patrik', 'Všechny ovečky zpátky! Hele, v ohradě se leskne klíč od sklepa!', 4.2, '#a7f3d0');
      } else {
        addBubble('patrik', PATRIK_LINES[3], 2.8, '#dcfce7');
      }
    }

    // 4. Pohyb koček (když jdou k tuňákovi nebo se líně procházejí)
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

    // 5. Občasná vtipná hláška od Aničky ze sklepa
    if (!state.won && state.elapsed > state.anicka.nextHintAt) {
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

    // 6. Bubliny, částice a konfety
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
      if (cf.y > canvas.height + 30) cf.y = -20;
    });

    // 7. Plynulá kamera sledující aktivní postavu
    const targetCamX = active.x;
    const targetCamY = active.y;
    state.camera.x += (targetCamX - state.camera.x) * Math.min(1, dt * 7);
    state.camera.y += (targetCamY - state.camera.y) * Math.min(1, dt * 7);

    updateHUD();
  }

  function drawWorld() {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = '#1b2621';
    ctx.fillRect(0, 0, W, H);

    // Přepočet kamery (drží mapu pěkně v okně)
    let camX = state.camera.x - W / 2;
    let camY = state.camera.y - H / 2;
    if (WORLD_W > W) camX = Math.max(0, Math.min(WORLD_W - W, camX));
    else camX = (WORLD_W - W) / 2;
    if (WORLD_H > H) camY = Math.max(0, Math.min(WORLD_H - H, camY));
    else camY = (WORLD_H - H) / 2;

    ctx.save();
    ctx.translate(-Math.round(camX), -Math.round(camY));

    // 1. Podlahy místností
    // Zahrada (tráva)
    ctx.fillStyle = '#4d7c3f';
    ctx.fillRect(24, 24, 436, WORLD_H - 48);
    // Trávníkové tečky a květinky
    ctx.fillStyle = '#5c914b';
    for (let gx = 55; gx < 430; gx += 46) {
      for (let gy = 55; gy < 930; gy += 54) {
        ctx.fillRect(gx + ((gy * 7) % 18), gy, 10, 4);
      }
    }
    // Kamenná cestička od ohrady ke dveřím
    ctx.fillStyle = '#a8a29e';
    for (let py = 290; py <= 450; py += 28) {
      ctx.beginPath();
      ctx.ellipse(190 + (py - 290) * 1.4, py, 16, 10, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ohrada pro ovečky (světlejší pastvina)
    ctx.fillStyle = '#65a34e';
    ctx.fillRect(PEN_BOUNDS.x, PEN_BOUNDS.y, PEN_BOUNDS.w, PEN_BOUNDS.h);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '700 13px sans-serif';
    ctx.fillText('OHRADA PRO OVEČKY', PEN_BOUNDS.x + 68, PEN_BOUNDS.y + 26);

    // Obývák (dřevěné parkety)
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

    // Kuchyň (kostkovaná dlažba)
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(986, 24, 470, 466);
    ctx.fillStyle = '#cbd5e1';
    for (let tx = 986; tx < 1456; tx += 36) {
      for (let ty = 24; ty < 490; ty += 36) {
        if (((tx + ty) / 36) % 2 === 0) ctx.fillRect(tx, ty, 36, 36);
      }
    }

    // Chodba (teplá dlažba)
    ctx.fillStyle = '#8b6d5c';
    ctx.fillRect(466, 496, 514, 460);

    // Vstup do sklepa (kamenná dlažba)
    ctx.fillStyle = '#475569';
    ctx.fillRect(986, 496, 470, 460);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    for (let sx = 986; sx < 1456; sx += 52) {
      for (let sy = 496; sy < 956; sy += 46) {
        ctx.strokeRect(sx, sy, 52, 46);
      }
    }

    // Popisky místností na podlaze
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.font = '800 18px sans-serif';
    ctx.fillText('OBÝVÁK', 670, 74);
    ctx.fillText('KUCHYŇ', 1170, 155);
    ctx.fillText('CHODBA & KOČKY', 610, 540);
    ctx.fillText('SKLEP (SCHOVÁVANÁ)', 1110, 550);

    // 2. Dekorace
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
        // Rozházené hrnky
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

    // 3. Zdi a pevný nábytek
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
        // Ondrovo kamenné zahradní jezírko s kytkami!
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.roundRect(w.x - 10, w.y - 10, w.w + 20, w.h + 20, 34);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.roundRect(w.x + 6, w.y + 6, w.w - 12, w.h - 12, 24);
        ctx.fill();
        // Vlnky
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 2;
        const r = 14 + Math.sin(state.time * 3) * 4;
        ctx.beginPath();
        ctx.ellipse(w.x + w.w * 0.5, w.y + w.h * 0.5, r * 2, r, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Fialové květy u jezírka
        ctx.fillStyle = '#a855f7';
        [
          [w.x + 12, w.y - 4],
          [w.x + 26, w.y - 8],
          [w.x + w.w - 12, w.y + w.h + 2],
        ].forEach(([fx, fy]) => {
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

    // Pojistková skříňka v kuchyni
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

    // Dveře do sklepa (vpravo dole)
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
    // Schody do sklepa uvnitř, pokud otevřeno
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

    // 4. Bordel (překážky)
    state.clutter.forEach((c) => {
      if (!c.cleared) window.CartoonArt.drawClutter(ctx, c);
    });

    // 5. Sebratelné předměty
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
    if (state.items.key.visible) {
      drawPickup(state.items.key, '🔑', 'rgba(52, 211, 153, 0.45)');
    }

    // 6. Vykreslení všech postav, koček a oveček seřazených podle Y (hloubka)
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
            time: state.time,
            moving: true,
            facingX: -1,
            label: 'Anička 🎉',
          }),
      });
    }

    entities.sort((a, b) => a.y - b.y);
    entities.forEach((e) => e.draw());

    // 7. Částice
    state.particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.ttl * 1.4);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // 8. Efekt zhasnutých pojistek (tma v domě s baterkou kolem aktivní postavy)
    if (state.lightsOff) {
      const p = getActiveChar();
      const grad = ctx.createRadialGradient(p.x, p.y, 45, p.x, p.y, 240);
      grad.addColorStop(0, 'rgba(10, 14, 28, 0.05)');
      grad.addColorStop(1, 'rgba(8, 11, 22, 0.84)');
      ctx.fillStyle = grad;
      ctx.fillRect(466, 24, WORLD_W - 490, WORLD_H - 48);
    }

    // 9. Komiksové bubliny s hláškami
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
      const padX = 11;
      const w = Math.min(280, ctx.measureText(b.text).width + padX * 2);
      const alpha = Math.min(1, b.ttl * 2);
      ctx.globalAlpha = alpha;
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

    // 10. Šipka nápovědy k dalšímu cíli
    if (showHintArrow && !state.won) {
      const p = getActiveChar();
      const goal = getNextObjectivePoint();
      const dx = goal.x - p.x;
      const dy = goal.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 110) {
        const ang = Math.atan2(dy, dx);
        const ax = p.x + Math.cos(ang) * 58;
        const ay = p.y + Math.sin(ang) * 58;
        ctx.save();
        ctx.translate(ax, ay);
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

    // 11. Konfety v obrazovkových souřadnicích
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
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function renderAllPortraits() {
    document.querySelectorAll('canvas[data-portrait]').forEach((c) => {
      window.CartoonArt.drawPortrait(c, c.dataset.portrait);
    });
  }

  function startNewGame() {
    state = createInitialState();
    moveTarget = null;
    startOverlay.classList.add('hidden');
    victoryOverlay.classList.add('hidden');
    keypadOverlay.classList.add('hidden');
    helpOverlay.classList.add('hidden');
    hudTop.classList.remove('hidden');
    hudBottom.classList.remove('hidden');
    questPanel.classList.remove('hidden');
    if (isTouchDevice) touchControls.classList.remove('hidden');

    document.querySelectorAll('.char-card').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.char === 'tomas');
    });

    addBubble('tomas', 'Dobře, najdeme Aničku! Ondro, připrav se!', 3.2, '#fef3c7');
    addBubble('ondra', 'Hodně štěstí! Kočky i bordel jsou připravené!', 3.6, '#ccfbf1');
    updateHUD();

    if (!running) {
      running = true;
      lastFrame = 0;
      requestAnimationFrame(loop);
    }
  }

  // Ovládání klávesnicí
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

  // Klik / ťuknutí na plátno pro pohyb
  canvas.addEventListener('pointerdown', (e) => {
    if (!state || state.won) return;
    if (!startOverlay.classList.contains('hidden') || !keypadOverlay.classList.contains('hidden')) return;

    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    let camX = state.camera.x - canvas.width / 2;
    let camY = state.camera.y - canvas.height / 2;
    if (WORLD_W > canvas.width) camX = Math.max(0, Math.min(WORLD_W - canvas.width, camX));
    else camX = (WORLD_W - canvas.width) / 2;
    if (WORLD_H > canvas.height) camY = Math.max(0, Math.min(WORLD_H - canvas.height, camY));
    else camY = (WORLD_H - canvas.height) / 2;

    moveTarget = { x: sx + camX, y: sy + camY };
  });

  // Virtuální joystick pro mobil
  let joyPointerId = null;
  function updateJoystick(clientX, clientY) {
    const r = joystickZone.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const maxR = 34;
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

  // Přepínání postav kliknutím
  document.querySelectorAll('.char-card').forEach((btn) => {
    btn.addEventListener('click', () => switchCharacter(btn.dataset.char));
  });

  // Ovládací tlačítka UI
  document.getElementById('startGameBtn').addEventListener('click', startNewGame);
  document.getElementById('playAgainBtn').addEventListener('click', startNewGame);
  document.getElementById('closeKeypadBtn').addEventListener('click', () => keypadOverlay.classList.add('hidden'));
  document.getElementById('helpBtn').addEventListener('click', () => helpOverlay.classList.remove('hidden'));
  document.getElementById('closeHelpBtn').addEventListener('click', () => helpOverlay.classList.add('hidden'));
  document.getElementById('resumeFromHelpBtn').addEventListener('click', () => helpOverlay.classList.add('hidden'));
  document.getElementById('questCollapseBtn').addEventListener('click', () => {
    questPanel.classList.toggle('collapsed');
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

  window.addEventListener('resize', resize);
  resize();
  renderAllPortraits();
})();
