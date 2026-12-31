'use strict';

window.Chapter2 = (() => {
  const WORLD_W = 1660;
  const WORLD_H = 1080;
  const PEN = { x: 52, y: 54, w: 260, h: 220 };
  const BED = { x: 560, y: 665, w: 230, h: 185 };
  const SHED = { x: 336, y: 60, w: 112, h: 132 };

  const ROOMS = [
    { name: 'Zahrada & Branka', x: 0, y: 0, w: 470, h: 1080 },
    { name: 'Obývák & Okno', x: 470, y: 0, w: 570, h: 530 },
    { name: 'Kuchyň a spižírna', x: 1040, y: 0, w: 620, h: 530 },
    { name: 'Chodba & Pelíšek', x: 470, y: 530, w: 570, h: 550 },
    { name: 'Sklep & Alarm', x: 1040, y: 530, w: 620, h: 550 },
  ];

  const BASE_WALLS = [
    // Vnější okraje (vlevo je branka y: 475..595)
    { x: 0, y: 0, w: WORLD_W, h: 24 },
    { x: 0, y: WORLD_H - 24, w: WORLD_W, h: 24 },
    { x: 0, y: 0, w: 24, h: 475 },
    { x: 0, y: 595, w: 24, h: WORLD_H - 595 },
    { x: WORLD_W - 24, y: 0, w: 24, h: WORLD_H },

    // Ohrada pro ovečky (branka x: 146..226)
    { x: 46, y: 48, w: 272, h: 12, kind: 'fence' },
    { x: 46, y: 48, w: 12, h: 232, kind: 'fence' },
    { x: 306, y: 48, w: 12, h: 232, kind: 'fence' },
    { x: 46, y: 268, w: 100, h: 12, kind: 'fence' },
    { x: 226, y: 268, w: 92, h: 12, kind: 'fence' },

    // Kůlna na zahradě (dveře dole x: 368..420)
    { x: 332, y: 54, w: 120, h: 12, kind: 'shedWall' },
    { x: 332, y: 54, w: 12, h: 144, kind: 'shedWall' },
    { x: 440, y: 54, w: 12, h: 144, kind: 'shedWall' },
    { x: 332, y: 186, w: 36, h: 12, kind: 'shedWall' },
    { x: 420, y: 186, w: 32, h: 12, kind: 'shedWall' },

    // Západní zeď domu (x=470), hlavní vchod y: 435..575
    { x: 464, y: 24, w: 18, h: 411 },
    { x: 464, y: 575, w: 18, h: 481 },

    // Zeď mezi obývákem a kuchyní (x=1040), průchod y: 195..335
    { x: 1034, y: 24, w: 18, h: 171 },
    { x: 1034, y: 335, w: 18, h: 204 },

    // Zeď mezi obývákem a chodbou (y=530), průchod x: 670..815
    { x: 482, y: 524, w: 188, h: 18 },
    { x: 815, y: 524, w: 237, h: 18 },

    // Plná zeď mezi kuchyní a sklepem (y=530)
    { x: 1040, y: 524, w: 596, h: 18 },

    // Zeď mezi chodbou a sklepem (x=1040), průchod y: 690..835
    { x: 1034, y: 542, w: 18, h: 148 },
    { x: 1034, y: 835, w: 18, h: 221 },

    // Pevný nábytek
    { x: 525, y: 92, w: 145, h: 52, kind: 'couch' },
    { x: 1185, y: 54, w: 300, h: 56, kind: 'counter' },
    { x: 1545, y: 180, w: 68, h: 115, kind: 'fridge' },
    { x: 64, y: 790, w: 172, h: 135, kind: 'pond' },
  ];

  const TOMAS_LINES = [
    'Bordel pryč! Ale zlodějům to nedaruju!',
    'HEJ! Ruce pryč od Ondrových koček!',
    'Konečně pořádný prkna – okno drží jak skála!',
    'Ondro, po tomhle si fakt uklidíš!',
  ];

  const KLARA_LINES = [
    'Pane, za tohle hrozí probační dohled! Pusťte tu kočku!',
    'Rozluštila jsem zlodějský plánek – mám číslici kódu!',
    'Pojď, Míno, u Ondry v pelíšku je bezpečno.',
  ];

  const PATRIK_LINES = [
    'Ovečky zpátky a tady leží klíč od kůlny!',
    'Klid, Bělinko, pojď se mnou k ostatním kočkám.',
    'Klid, brácho, žádný kradení koček!',
  ];

  const ANICKA_LINES = [
    'Kšá, zloději! Laser přímo do škrabošky!',
    'Čičí, pojď za laserem rovnou do pelíšku!',
    'Rychlejší nohy než celá banda!',
  ];

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function randomPenSpot() {
    return {
      x: PEN.x + 34 + Math.random() * (PEN.w - 68),
      y: PEN.y + 34 + Math.random() * (PEN.h - 74),
    };
  }

  function isInsidePen(s) {
    return s.x > PEN.x + 12 && s.x < PEN.x + PEN.w - 12 && s.y > PEN.y + 12 && s.y < PEN.y + PEN.h - 4;
  }

  function isInsideBed(ent) {
    return ent.x >= BED.x - 10 && ent.x <= BED.x + BED.w + 10 && ent.y >= BED.y - 10 && ent.y <= BED.y + BED.h + 10;
  }

  function getSheepHomeWaypoint(s) {
    if (s.x > 470) return { x: 435, y: 505 };
    if (s.y > 280) {
      if (s.x < 152 || s.x > 220) return { x: 186, y: 300 };
      return { x: 186, y: 225 };
    }
    return { x: 186, y: 160 };
  }

  function getBedWaypoint(c) {
    if (c.x < 470) return { x: 495, y: 505 };
    if (c.x > 1040 && c.y < 530) return { x: 1005, y: 265 };
    if (c.x > 1040 && c.y >= 530) return { x: 1005, y: 760 };
    if (c.y < 530) return { x: 742, y: 560 };
    return { x: 675 + (c.id - 3) * 32, y: 760 + ((c.id % 2) * 30 - 15) };
  }

  function getBurglarWaypoint(from, to) {
    const inGarden = (p) => p.x < 470;
    const inLiving = (p) => p.x >= 470 && p.x < 1040 && p.y < 530;
    const inKitchen = (p) => p.x >= 1040 && p.y < 530;
    const inHall = (p) => p.x >= 470 && p.x < 1040 && p.y >= 530;
    const inBasement = (p) => p.x >= 1040 && p.y >= 530;

    if (inGarden(from) && !inGarden(to)) return { x: 495, y: 505 };
    if (!inGarden(from) && inGarden(to)) {
      if (inKitchen(from)) return { x: 1005, y: 265 };
      if (inBasement(from)) return { x: 1005, y: 760 };
      if (inHall(from) && from.y > 610) return { x: 742, y: 515 };
      return { x: 435, y: 505 };
    }
    if (inLiving(from) && (inHall(to) || inBasement(to))) return { x: 742, y: 565 };
    if (inLiving(from) && inKitchen(to)) return { x: 1075, y: 265 };
    if (inKitchen(from) && !inKitchen(to)) return { x: 1005, y: 265 };
    if (inHall(from) && inBasement(to)) return { x: 1075, y: 760 };
    if (inHall(from) && (inLiving(to) || inKitchen(to))) return { x: 742, y: 495 };
    if (inBasement(from) && !inBasement(to)) return { x: 1005, y: 760 };
    return to;
  }

  function createState() {
    const code = [0, 1, 2, 3].map(() => Math.floor(Math.random() * 9) + 1);
    return {
      chapter: 2,
      worldW: WORLD_W,
      worldH: WORLD_H,
      time: 0,
      elapsed: 0,
      won: false,
      lost: false,
      phase: 1, // 1: záchrana 5 koček & opravy, 2: 4-místný kód alarmu, 3: 30s finální obrana
      shields: 3,
      maxShields: 3,
      alarmCountdown: 0,
      code,
      enteredCode: '',
      activeChar: 'tomas',
      lightsOff: false,
      nextSheepEscapeAt: 8,
      shedKeyDropped: false,
      shedUnlocked: false,
      windowBoarded: false,
      bossSpawned: false,
      bossDigitDropped: false,
      stats: {
        clutterCleared: 0,
        sheepHerded: 0,
        burglarsStopped: 0,
        catsRescued: 0,
      },
      inventory: {
        shedKey: false,
        planks: false,
        laser: false,
        clue1: false,
        clue2: false,
        clue3: false,
        clue4: false,
      },
      camera: { x: 650, y: 650 },
      chars: {
        tomas: { id: 'tomas', name: 'Tomáš', x: 605, y: 585, vx: 0, vy: 0, facingX: 1, radius: 18 },
        klara: { id: 'klara', name: 'Klára', x: 695, y: 610, vx: 0, vy: 0, facingX: -1, radius: 18 },
        patrik: { id: 'patrik', name: 'Patrik', x: 255, y: 390, vx: 0, vy: 0, facingX: 1, radius: 18 },
        anicka: { id: 'anicka', name: 'Anička', x: 785, y: 595, vx: 0, vy: 0, facingX: -1, radius: 17 },
      },
      ondra: { id: 'ondra', name: 'Ondra', x: 675, y: 725, vx: 0, vy: 0, facingX: 0, radius: 18 },
      clutter: [
        { id: 'c1', x: 815, y: 92, w: 66, h: 56, kind: 'boxes', label: 'Bordel (Tomáš)', cleared: false },
        { id: 'c2', x: 1410, y: 392, w: 72, h: 56, kind: 'boxes', label: 'Krabice (Tomáš)', cleared: false },
        { id: 'c3', x: 515, y: 892, w: 86, h: 48, kind: 'laundry', label: 'Prádlo (Tomáš)', cleared: false },
        { id: 'c4', x: 1405, y: 598, w: 72, h: 56, kind: 'boxes', label: 'Sklepní bedny (Tomáš)', cleared: false },
      ],
      items: {
        shedKey: { x: 186, y: 160, visible: false, taken: false, label: 'Klíč od kůlny' },
        planks: { x: 368, y: 120, visible: true, taken: false, label: 'Prkna & kladivo' },
        laser: { x: 416, y: 120, visible: true, taken: false, label: 'Laser pro kočky' },
        shedDoor: { x: 394, y: 198 },
        brokenWindow: { x: 760, y: 46 },
        fuseBox: { x: 1095, y: 68 },
        clue1: { x: 1535, y: 428, taken: false, label: 'Kuchařka (1. číslice)' },
        clue2: { x: 112, y: 665, taken: false, label: 'Plánek (Klára · 2.)' },
        clue3: { x: 1535, y: 626, taken: false, label: 'Bedna (3. číslice)' },
        clue4: { x: 760, y: 450, visible: false, taken: false, label: 'Šéfův lístek (4.)' },
        alarmPanel: { x: 1290, y: 815 },
      },
      cats: [
        { id: 1, name: 'Mourka', x: 925, y: 122, color: '#f97316', stripe: '#c2410c', chubby: false, req: 'anicka', inBed: false, goingToBed: false, stolenBy: null },
        { id: 2, name: 'Zrzek', x: 1465, y: 165, color: '#eab308', stripe: '#a16207', chubby: true, req: 'anicka', inBed: false, goingToBed: false, stolenBy: null },
        { id: 3, name: 'Bělinka', x: 268, y: 860, color: '#e2e8f0', stripe: '#94a3b8', chubby: false, req: 'patrik', inBed: false, goingToBed: false, stolenBy: null },
        { id: 4, name: 'Mína', x: 550, y: 975, color: '#64748b', stripe: '#334155', chubby: false, req: 'klara', inBed: false, goingToBed: false, stolenBy: null },
        { id: 5, name: 'Čertík', x: 1495, y: 935, color: '#1f2937', stripe: null, chubby: true, req: 'anicka', inBed: false, goingToBed: false, stolenBy: null },
      ],
      burglars: [
        { id: 'b1', name: 'Mirek „Tlapka“', x: -80, y: 530, vx: 0, vy: 0, radius: 18, active: false, spawnAt: 15, boss: false, speed: 108, stunnedTimer: 0, fleeing: false, carryingCat: null },
        { id: 'b2', name: 'Karel „Pytel“', x: -80, y: 530, vx: 0, vy: 0, radius: 18, active: false, spawnAt: 36, boss: false, speed: 118, stunnedTimer: 0, fleeing: false, carryingCat: null },
        { id: 'b3', name: 'Šéf Béďa', x: -80, y: 530, vx: 0, vy: 0, radius: 20, active: false, spawnAt: 9999, boss: true, speed: 114, stunnedTimer: 0, fleeing: false, carryingCat: null },
      ],
      sheep: [
        { id: 1, x: 115, y: 135, vx: 0, vy: 0, escaped: false, returning: false, targetX: 120, targetY: 135 },
        { id: 2, x: 185, y: 125, vx: 0, vy: 0, escaped: false, returning: false, targetX: 190, targetY: 130 },
        { id: 3, x: 250, y: 165, vx: 0, vy: 0, escaped: false, returning: false, targetX: 245, targetY: 160 },
      ],
      bubbles: [],
      particles: [],
      confetti: [],
      stepSoundAccum: 0,
      lastSirenTick: 0,
    };
  }

  function getSolidRects(state, forSheep = false) {
    const rects = [...BASE_WALLS];
    if (!state.shedUnlocked) {
      rects.push({ x: 368, y: 186, w: 52, h: 12 });
    }
    for (const c of state.clutter) {
      if (!c.cleared) rects.push(c);
    }
    return rects;
  }

  function countCatsSafe(state) {
    return state.cats.filter((c) => c.inBed && !c.stolenBy).length;
  }

  function countEscapedSheep(state) {
    return state.sheep.filter((s) => s.escaped).length;
  }

  function findNearestInteraction(state) {
    const p = state.chars[state.activeChar];
    const candidates = [];

    // 1. Zastavení zloděje (nejvyšší priorita!)
    for (const b of state.burglars) {
      if (!b.active || b.fleeing) continue;
      const d = dist(p, b);
      const reach = p.id === 'klara' ? 128 : 118;
      if (d < reach) {
        const label =
          p.id === 'tomas'
            ? `Vyhnat zloděje (${b.name.split(' ')[0]})`
            : p.id === 'klara'
              ? 'Probační domluva (zmrazit)'
              : p.id === 'anicka'
                ? 'Oslnit zloděje laserem'
                : 'Zastavit zloděje';
        candidates.push({ type: 'stopBurglar', dist: d - 40, burglar: b, label, canDo: true, target: b });
      }
    }

    // 2. Odsunutí bordelu
    for (const c of state.clutter) {
      if (c.cleared) continue;
      const ctr = { x: c.x + c.w / 2, y: c.y + c.h / 2 };
      const d = dist(p, ctr);
      if (d < Math.max(c.w, c.h) * 0.65 + 54) {
        candidates.push({
          type: 'clutter',
          dist: d,
          item: c,
          label: p.id === 'tomas' ? 'Odsunout bordel' : 'Přepni na Tomáše (1)',
          canDo: p.id === 'tomas',
          target: ctr,
        });
      }
    }

    // 3. Zabednit rozbité okno v obýváku
    if (!state.windowBoarded && dist(p, state.items.brokenWindow) < 88) {
      const hasPlanks = state.inventory.planks;
      const ok = hasPlanks && p.id === 'tomas';
      candidates.push({
        type: 'boardWindow',
        dist: dist(p, state.items.brokenWindow),
        label: !hasPlanks
          ? 'Potřebuješ prkna z kůlny!'
          : p.id === 'tomas'
            ? 'Zabednit okno (Tomáš)'
            : 'Okno zabední Tomáš (1)',
        canDo: ok,
        target: state.items.brokenWindow,
      });
    }

    // 4. Odemknout kůlnu na zahradě
    if (!state.shedUnlocked && dist(p, state.items.shedDoor) < 80) {
      candidates.push({
        type: 'unlockShed',
        dist: dist(p, state.items.shedDoor),
        label: state.inventory.shedKey ? 'Odemknout kůlnu 🔑' : 'Zamčeno! Zažeň ovečky (Patrik)',
        canDo: state.inventory.shedKey,
        target: state.items.shedDoor,
      });
    }

    // 5. Zahánění oveček
    if (countEscapedSheep(state) > 0) {
      const nearSheep = state.sheep.find((s) => s.escaped && !s.returning && dist(p, s) < 140);
      if (nearSheep) {
        candidates.push({
          type: 'herdSheep',
          dist: dist(p, nearSheep),
          label: p.id === 'patrik' ? 'Zahnat ovečky (Patrik)' : 'Přepni na Patrika (3)',
          canDo: p.id === 'patrik',
          target: nearSheep,
        });
      }
    }

    // 6. Pojistková skříňka
    if (state.lightsOff && dist(p, state.items.fuseBox) < 84) {
      candidates.push({
        type: 'fuse',
        dist: dist(p, state.items.fuseBox),
        label: 'Nahodit pojistky ⚡',
        canDo: true,
        target: state.items.fuseBox,
      });
    }

    // 7. Záchrana koček do pelíšku
    for (const cat of state.cats) {
      if (cat.inBed || cat.goingToBed || cat.stolenBy) continue;
      const d = dist(p, cat);
      if (d < 86) {
        let canDo = false;
        let label = '';
        if (cat.req === 'patrik') {
          canDo = p.id === 'patrik';
          label = canDo ? `Uklidnit ${cat.name} do pelíšku` : `${cat.name} věří jen Patrikovi (3)`;
        } else if (cat.req === 'klara') {
          canDo = p.id === 'klara';
          label = canDo ? `Domluvit ${cat.name} do pelíšku` : `${cat.name} poslechne Kláru (2)`;
        } else {
          canDo = p.id === 'anicka' && state.inventory.laser;
          label = !state.inventory.laser
            ? 'Vezmi laser z kůlny pro Aničku!'
            : p.id === 'anicka'
              ? `Přivolat ${cat.name} laserem`
              : `Přepni na Aničku (4) s laserem`;
        }
        candidates.push({ type: 'rescueCat', dist: d, cat, label, canDo, target: cat });
      }
    }

    // 8. Sebratelné předměty
    const pickups = [
      { key: 'shedKey', label: 'Sebrat klíč od kůlny', reqChar: null },
      { key: 'planks', label: 'Vzít prkna a kladivo', reqChar: null },
      { key: 'laser', label: 'Vzít laser pro kočky', reqChar: null },
      { key: 'clue1', label: 'Sebrat 1. číslici alarmu', reqChar: null },
      { key: 'clue2', label: 'Rozluštit plánek (Klára · 2.)', reqChar: 'klara' },
      { key: 'clue3', label: 'Sebrat 3. číslici alarmu', reqChar: null },
      { key: 'clue4', label: 'Sebrat 4. číslici alarmu', reqChar: null },
    ];
    for (const pc of pickups) {
      const it = state.items[pc.key];
      if (it.taken) continue;
      if (it.visible === false) continue;
      if ((pc.key === 'planks' || pc.key === 'laser') && !state.shedUnlocked) continue;
      const d = dist(p, it);
      if (d < 74) {
        const ok = !pc.reqChar || p.id === pc.reqChar;
        candidates.push({
          type: 'pickup',
          key: pc.key,
          dist: d,
          label: ok ? pc.label : 'Plánek rozluští jen Klára (2)',
          canDo: ok,
          target: it,
        });
      }
    }

    // 9. Panel alarmu ve sklepě
    if (state.phase < 3 && dist(p, state.items.alarmPanel) < 96) {
      const allCats = countCatsSafe(state) === 5;
      let label = 'Aktivovat domovní alarm 🚨';
      let canDo = true;
      if (!allCats) {
        label = `Nejdřív zachraň všech 5 koček (${countCatsSafe(state)}/5)`;
        canDo = false;
      } else if (state.lightsOff) {
        label = 'Alarm nemá proud! Nahoď pojistky';
        canDo = false;
      }
      candidates.push({ type: 'alarmPanel', dist: dist(p, state.items.alarmPanel), label, canDo, target: state.items.alarmPanel });
    }

    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0] || null;
  }

  function performAction(state, host) {
    const p = state.chars[state.activeChar];
    const act = findNearestInteraction(state);

    if (!act) {
      if (p.id === 'patrik' && countEscapedSheep(state) > 0) {
        window.SoundFX.whistle();
        host.addBubble('patrik', 'Fííí! Ovečky, všechny zpátky do ohrady!', 2.4, '#dcfce7');
        state.sheep.forEach((s) => {
          if (s.escaped) {
            s.returning = true;
            host.spawnParticles(s.x, s.y - 8, '#86efac', 6);
          }
        });
        return;
      }
      host.addBubble(p.id, 'Tady zrovna nic není.', 1.4);
      return;
    }

    if (!act.canDo) {
      window.SoundFX.error();
      host.addBubble(p.id, act.label, 2.5, '#fecaca');
      return;
    }

    if (act.type === 'stopBurglar') {
      const b = act.burglar;
      if (b.carryingCat) {
        const c = b.carryingCat;
        c.stolenBy = null;
        c.goingToBed = true;
        b.carryingCat = null;
        window.SoundFX.catPurr();
        host.addBubble('ondra', `Díky! ${c.name} běží zpátky do pelíšku!`, 2.8, '#ccfbf1');
      }

      if (b.boss && !state.bossDigitDropped) {
        state.bossDigitDropped = true;
        state.items.clue4.x = Math.max(120, Math.min(WORLD_W - 120, b.x));
        state.items.clue4.y = Math.max(120, Math.min(WORLD_H - 120, b.y));
        state.items.clue4.visible = true;
        host.spawnParticles(b.x, b.y, '#fde047', 22);
        host.addBubble(p.id, 'Šéfovi vypadla 4. číslice kódu alarmu! Seber ji!', 3.8, '#fef08a');
      }

      state.stats.burglarsStopped += 1;

      if (p.id === 'klara') {
        b.stunnedTimer = 9;
        b.fleeing = true;
        window.SoundFX.mediate();
        host.spawnParticles(b.x, b.y - 12, '#a78bfa', 18);
        host.addBubble('klara', KLARA_LINES[0], 3.2, '#ede9fe');
      } else if (p.id === 'tomas') {
        b.fleeing = true;
        b.stunnedTimer = 1.2;
        window.SoundFX.bonk();
        host.spawnParticles(b.x, b.y - 10, '#f59e0b', 20);
        host.addBubble('tomas', TOMAS_LINES[1], 2.8, '#fef3c7');
      } else if (p.id === 'anicka') {
        b.stunnedTimer = 4.5;
        b.fleeing = true;
        window.SoundFX.switchClick();
        host.spawnParticles(b.x, b.y - 10, '#f472b6', 18);
        host.addBubble('anicka', ANICKA_LINES[0], 2.8, '#fce7f3');
      } else {
        b.fleeing = true;
        b.stunnedTimer = 2.5;
        window.SoundFX.bonk();
        host.spawnParticles(b.x, b.y - 10, '#86efac', 16);
        host.addBubble('patrik', PATRIK_LINES[2], 2.8, '#dcfce7');
      }
    } else if (act.type === 'clutter') {
      act.item.cleared = true;
      state.stats.clutterCleared += 1;
      window.SoundFX.pushBox();
      host.spawnParticles(act.item.x + act.item.w / 2, act.item.y + act.item.h / 2, '#d97706', 18);
      host.addBubble('tomas', TOMAS_LINES[state.stats.clutterCleared % TOMAS_LINES.length], 3, '#fef3c7');
    } else if (act.type === 'boardWindow') {
      state.windowBoarded = true;
      window.SoundFX.hammer();
      host.spawnParticles(state.items.brokenWindow.x, state.items.brokenWindow.y, '#fbbf24', 22);
      host.addBubble('tomas', TOMAS_LINES[2], 3.4, '#fef3c7');
    } else if (act.type === 'unlockShed') {
      state.shedUnlocked = true;
      window.SoundFX.pickup();
      host.spawnParticles(state.items.shedDoor.x, state.items.shedDoor.y, '#34d399', 18);
      host.addBubble(p.id, 'Kůlna otevřená! Vezmi prkna pro Tomáše a laser pro Aničku!', 3.6, '#a7f3d0');
    } else if (act.type === 'herdSheep') {
      window.SoundFX.whistle();
      state.sheep.forEach((s) => {
        if (s.escaped && dist(p, s) < 280) {
          s.returning = true;
          host.spawnParticles(s.x, s.y - 8, '#86efac', 8);
        }
      });
      host.addBubble('patrik', 'Kšá, zpátky do ohrady, holky!', 2.3, '#dcfce7');
    } else if (act.type === 'fuse') {
      state.lightsOff = false;
      window.SoundFX.switchClick();
      host.spawnParticles(state.items.fuseBox.x, state.items.fuseBox.y, '#fde047', 16);
      host.addBubble(p.id, 'Pojistky nahozeny! Alarm má zase proud!', 2.8, '#fef08a');
    } else if (act.type === 'rescueCat') {
      const cat = act.cat;
      cat.goingToBed = true;
      window.SoundFX.catPurr();
      host.spawnParticles(cat.x, cat.y, '#f472b6', 14);
      if (p.id === 'anicka') host.addBubble('anicka', ANICKA_LINES[1], 2.8, '#fce7f3');
      else if (p.id === 'klara') host.addBubble('klara', KLARA_LINES[2], 2.8, '#ede9fe');
      else host.addBubble('patrik', PATRIK_LINES[1], 2.8, '#dcfce7');
    } else if (act.type === 'pickup') {
      const k = act.key;
      state.items[k].taken = true;
      state.inventory[k] = true;
      window.SoundFX.pickup();
      host.spawnParticles(state.items[k].x, state.items[k].y, '#fbbf24', 16);
      const msgs = {
        shedKey: 'Máme klíč od zahradní kůlny!',
        planks: 'Prkna a kladivo! Tomáš teď může zabednit okno v obýváku.',
        laser: 'Laserové ukazovátko! Anička teď přivolá toulavé kočky!',
        clue1: `1. číslice alarmu (z kuchařky): ${state.code[0]}!`,
        clue2: `2. číslice alarmu (rozluštěný plánek): ${state.code[1]}!`,
        clue3: `3. číslice alarmu (ze sklepa): ${state.code[2]}!`,
        clue4: `4. číslice alarmu (od Šéfa Bédi): ${state.code[3]}!`,
      };
      host.addBubble(p.id, msgs[k], 3.4, '#fde68a');
    } else if (act.type === 'alarmPanel') {
      host.openKeypad();
    }
  }

  function spawnBurglar(state, b, host) {
    b.active = true;
    b.fleeing = false;
    b.stunnedTimer = 0;
    b.carryingCat = null;
    if (!state.windowBoarded && b.id === 'b2') {
      // Karel leze rozbitým oknem v obýváku, dokud ho Tomáš nezabední!
      b.x = 760;
      b.y = 74;
      host.addBubble('ondra', 'Pozor! Karel vlezl rozbitým oknem v obýváku! Zabedni ho!', 4, '#fecaca');
    } else {
      b.x = 48;
      b.y = 530;
    }
    window.SoundFX.burglarAlert();
    host.spawnParticles(b.x, b.y, '#ef4444', 14);
  }

  function update(state, dt, modalOpen, host) {
    const solids = getSolidRects(state, false);
    const active = state.chars[state.activeChar];

    // Přechod Fáze 1 → Fáze 2 po záchraně všech 5 koček
    if (state.phase === 1 && countCatsSafe(state) === 5) {
      state.phase = 2;
      state.lightsOff = true;
      window.SoundFX.burglarAlert();
      host.addBubble('ondra', 'Všech 5 koček v bezpečí! Ale zloději shodili pojistky – spusť alarm ve sklepě!', 4.8, '#fde68a');
      const boss = state.burglars.find((b) => b.boss);
      if (boss && !boss.active) {
        boss.spawnAt = state.elapsed + 3;
      }
    }

    // Fáze 3: 30s odpočítávání sirény
    if (state.phase === 3 && !state.won && !state.lost && !modalOpen) {
      state.alarmCountdown = Math.max(0, state.alarmCountdown - dt);
      if (state.time - state.lastSirenTick > 5) {
        state.lastSirenTick = state.time;
        window.SoundFX.switchClick();
      }
      if (state.alarmCountdown <= 0) {
        state.won = true;
        window.SoundFX.siren();
        state.burglars.forEach((b) => {
          if (b.carryingCat) {
            b.carryingCat.stolenBy = null;
            b.carryingCat.goingToBed = true;
            b.carryingCat = null;
          }
          b.fleeing = true;
        });
        host.onVictory();
        return;
      }
    }

    // Ovečky (stejná spolehlivá opravená logika!)
    if (!state.won && !state.lost && !modalOpen && state.elapsed >= state.nextSheepEscapeAt && countEscapedSheep(state) === 0) {
      state.nextSheepEscapeAt = Infinity;
      const targets = [
        { x: 315, y: 580 },
        { x: 525, y: 465 },
        { x: 245, y: 690 },
      ];
      state.sheep.forEach((s, i) => {
        s.escaped = true;
        s.returning = false;
        s.x = 186 + (i - 1) * 22;
        s.y = 295 + i * 16;
        s.targetX = targets[i].x;
        s.targetY = targets[i].y;
      });
      window.SoundFX.baa();
      host.addBubble('patrik', 'Ovečky utekly! Zaženu je do ohrady pro klíč od kůlny!', 4, '#fef08a');
    }

    const patrik = state.chars.patrik;
    const sheepSolids = getSolidRects(state, true);
    let newlyReturned = 0;
    state.sheep.forEach((s) => {
      if (s.escaped) {
        if (!s.returning && dist(patrik, s) < 125) {
          s.returning = true;
          window.SoundFX.baa();
          host.spawnParticles(s.x, s.y - 8, '#86efac', 6);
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
            s.targetX = 140 + Math.random() * 340;
            s.targetY = 330 + Math.random() * 360;
          } else {
            s.vx = (dx / d) * 56;
            s.vy = (dy / d) * 56;
          }
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const tmp = { x: s.x, y: s.y, radius: 15 };
        sheepSolids.forEach((r) => host.resolveCircleRect(tmp, r));
        s.x = tmp.x;
        s.y = tmp.y;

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
          host.spawnParticles(s.x, s.y, '#f8fafc', 12);
        }
      } else {
        const dx = s.targetX - s.x;
        const dy = s.targetY - s.y;
        const d = Math.hypot(dx, dy);
        if (d < 10) {
          const spot = randomPenSpot();
          s.targetX = spot.x;
          s.targetY = spot.y;
        } else {
          s.vx = (dx / d) * 18;
          s.vy = (dy / d) * 18;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
        }
        s.x = Math.max(PEN.x + 24, Math.min(PEN.x + PEN.w - 24, s.x));
        s.y = Math.max(PEN.y + 24, Math.min(PEN.y + PEN.h - 24, s.y));
      }
    });

    if (newlyReturned > 0 && countEscapedSheep(state) === 0) {
      state.nextSheepEscapeAt = state.elapsed + 85;
      if (!state.shedKeyDropped) {
        state.shedKeyDropped = true;
        state.items.shedKey.visible = true;
        host.addBubble('patrik', PATRIK_LINES[0], 4.2, '#a7f3d0');
      }
    }

    // Pohyb zachraňovaných koček do pelíšku
    state.cats.forEach((cat) => {
      if (cat.stolenBy) {
        cat.x = cat.stolenBy.x + 14;
        cat.y = cat.stolenBy.y - 4;
      } else if (cat.goingToBed) {
        const wp = getBedWaypoint(cat);
        const dx = wp.x - cat.x;
        const dy = wp.y - cat.y;
        const d = Math.hypot(dx, dy);
        if (d > 8) {
          cat.x += (dx / d) * 170 * dt;
          cat.y += (dy / d) * 170 * dt;
        }
        if (isInsideBed(cat) && d < 28) {
          cat.goingToBed = false;
          if (!cat.inBed) {
            cat.inBed = true;
            state.stats.catsRescued += 1;
            window.SoundFX.catPurr();
            host.spawnParticles(cat.x, cat.y, '#34d399', 14);
          }
        }
      }
    });

    // AI zlodějů
    if (!state.won && !state.lost && !modalOpen) {
      state.burglars.forEach((b) => {
        if (!b.active) {
          if (state.elapsed >= b.spawnAt) {
            spawnBurglar(state, b, host);
          }
          return;
        }

        if (b.stunnedTimer > 0) {
          b.stunnedTimer = Math.max(0, b.stunnedTimer - dt);
          b.vx = 0;
          b.vy = 0;
          return;
        }

        // Prchající zloděj utíká zpět ven za branku
        if (b.fleeing) {
          const gate = { x: -45, y: 530 };
          const wp = getBurglarWaypoint(b, gate);
          const dx = wp.x - b.x;
          const dy = wp.y - b.y;
          const d = Math.hypot(dx, dy);
          const sp = 185;
          if (d > 4) {
            b.vx = (dx / d) * sp;
            b.vy = (dy / d) * sp;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
          }
          if (b.x < 10) {
            b.active = false;
            b.fleeing = false;
            const respawnDelay = state.phase === 3 ? 6 : b.boss ? 24 : 20;
            b.spawnAt = state.elapsed + respawnDelay;
          }
          return;
        }

        // Nese ukradenou kočku → míří pomaleji k brance
        if (b.carryingCat) {
          const gate = { x: 40, y: 530 };
          const wp = getBurglarWaypoint(b, gate);
          const dx = wp.x - b.x;
          const dy = wp.y - b.y;
          const d = Math.hypot(dx, dy);
          // Ovečky na zahradě zloděje trochu brzdí!
          const sheepNear = state.sheep.some((s) => s.escaped && dist(b, s) < 70);
          const sp = sheepNear ? 55 : 88;
          if (d > 4) {
            b.vx = (dx / d) * sp;
            b.vy = (dy / d) * sp;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
          }
          if (b.x < 68) {
            // Zloděj utekl k brance -> ztráta 1 štítu, kočka se lekne a uteče zpátky do pelíšku/domu
            const c = b.carryingCat;
            c.stolenBy = null;
            c.x = 675;
            c.y = 755;
            c.inBed = true;
            c.goingToBed = false;
            b.carryingCat = null;
            b.active = false;
            b.spawnAt = state.elapsed + (state.phase === 3 ? 7 : 22);
            state.shields = Math.max(0, state.shields - 1);
            window.SoundFX.error();
            host.addBubble('ondra', `Auvajs! Prorazili obranu! Zbývají štíty: ${state.shields}/${state.maxShields}!`, 3.6, '#fecaca');
            if (state.shields <= 0) {
              state.lost = true;
              window.SoundFX.defeat();
              host.onDefeat();
            }
          }
          return;
        }

        // Hledá volnou kočku (v Fázi 2/3 míří i do pelíšku!)
        let targetCat = state.cats.find((c) => !c.stolenBy && !c.inBed && !c.goingToBed);
        if (!targetCat || state.phase >= 2) {
          targetCat = state.cats.find((c) => !c.stolenBy && !c.goingToBed) || state.cats[0];
        }
        if (targetCat) {
          const wp = getBurglarWaypoint(b, targetCat);
          const dx = wp.x - b.x;
          const dy = wp.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d > 4) {
            b.vx = (dx / d) * b.speed;
            b.vy = (dy / d) * b.speed;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
          }
          solids.forEach((r) => host.resolveCircleRect(b, r));

          if (dist(b, targetCat) < 34 && !targetCat.stolenBy) {
            b.carryingCat = targetCat;
            targetCat.stolenBy = b;
            targetCat.goingToBed = false;
            window.SoundFX.burglarAlert();
            host.addBubble(
              { x: b.x, y: b.y - 46 },
              `Mám kočku ${targetCat.name}! Honem k dodávce!`,
              3.2,
              '#fecaca'
            );
          }
        }
      });
    }

    // Neaktivní postavy drží kolize
    Object.values(state.chars).forEach((ch) => {
      if (ch.id !== active.id) {
        ch.vx = 0;
        ch.vy = 0;
        solids.forEach((r) => host.resolveCircleRect(ch, r));
      }
    });
  }

  function getNextObjectivePoint(state) {
    // 1. Zloděj nese kočku → nejvyšší priorita!
    const thief = state.burglars.find((b) => b.active && b.carryingCat);
    if (thief) return { x: thief.x, y: thief.y, urgent: true };

    // 2. Fáze 3 → ukazuj na nejbližšího aktivního zloděje
    if (state.phase === 3) {
      const atk = state.burglars.find((b) => b.active && !b.fleeing && b.stunnedTimer <= 0);
      if (atk) return { x: atk.x, y: atk.y, urgent: true };
      return { x: 675, y: 745 };
    }

    if (state.lightsOff) return state.items.fuseBox;
    if (countEscapedSheep(state) > 0 && !state.inventory.shedKey) {
      const sh = state.sheep.find((s) => s.escaped);
      if (sh) return sh;
    }
    if (state.items.shedKey.visible && !state.inventory.shedKey) return state.items.shedKey;
    if (state.inventory.shedKey && !state.shedUnlocked) return state.items.shedDoor;
    if (state.shedUnlocked && !state.inventory.laser) return state.items.laser;
    if (state.shedUnlocked && !state.inventory.planks) return state.items.planks;
    if (state.inventory.planks && !state.windowBoarded) return state.items.brokenWindow;

    const freeCat = state.cats.find((c) => !c.inBed && !c.goingToBed && !c.stolenBy);
    if (freeCat) return freeCat;

    if (!state.inventory.clue1) return state.items.clue1;
    if (!state.inventory.clue2) return state.items.clue2;
    if (!state.inventory.clue3) return state.items.clue3;
    if (state.items.clue4.visible && !state.inventory.clue4) return state.items.clue4;
    if (!state.inventory.clue4) {
      const boss = state.burglars.find((b) => b.boss && b.active);
      if (boss) return boss;
    }
    return state.items.alarmPanel;
  }

  function getQuests(state) {
    const inv = state.inventory;
    const catsSafe = countCatsSafe(state);
    const clues = [inv.clue1, inv.clue2, inv.clue3, inv.clue4].filter(Boolean).length;
    return [
      { done: state.shedUnlocked, text: 'Patrik zažene ovečky → Klíč → Otevřít kůlnu' },
      { done: state.windowBoarded, text: 'Tomáš vezme prkna a zabední okno v obýváku' },
      { done: catsSafe === 5, text: `Zachránit 5 koček do pelíšku (${catsSafe}/5)` },
      { done: clues === 4, text: `Získat 4 číslice alarmu (${clues}/4 · vč. Šéfa Bédi)` },
      { done: state.phase === 3 || state.won, text: 'Spustit alarm ve sklepě (4-místný kód)' },
      { done: state.won, text: 'Ubránit pelíšek během 30s odpočtu sirény!' },
    ];
  }

  function getInventoryHTML(state) {
    const inv = state.inventory;
    const catsSafe = countCatsSafe(state);
    const clues = [inv.clue1, inv.clue2, inv.clue3, inv.clue4].filter(Boolean).length;
    return `
      <span class="inv-chip ${catsSafe === 5 ? 'collected' : ''}">🐱 ${catsSafe}/5</span>
      <span class="inv-chip ${clues === 4 ? 'collected' : ''}">🔢 ${clues}/4</span>
      <span class="inv-chip ${inv.laser ? 'collected' : ''}">🔦</span>
      <span class="inv-chip ${state.windowBoarded ? 'collected' : inv.planks ? 'collected' : ''}">🔨</span>
    `;
  }

  function drawWorld(state, ctx, tapRipple) {
    // 1. Podlahy
    ctx.fillStyle = '#48753b';
    ctx.fillRect(24, 24, 446, WORLD_H - 48);

    // Branka zlodějů (vlevo)
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(10, 472, 24, 126);
    ctx.fillStyle = '#fef2f2';
    ctx.font = '800 11px sans-serif';
    ctx.save();
    ctx.translate(34, 535);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('BRANKA', 0, 0);
    ctx.restore();

    // Ohrada
    ctx.fillStyle = '#65a34e';
    ctx.fillRect(PEN.x, PEN.y, PEN.w, PEN.h);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText('OHRADA PRO OVEČKY', PEN.x + 58, PEN.y + 24);

    // Kůlna podlaha
    ctx.fillStyle = '#785a3a';
    ctx.fillRect(SHED.x, SHED.y, SHED.w, SHED.h);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText(state.shedUnlocked ? 'KŮLNA (OTEVŘENO)' : 'KŮLNA 🔐', SHED.x + 12, SHED.y + 24);

    // Obývák
    ctx.fillStyle = '#9c6e46';
    ctx.fillRect(476, 24, 564, 506);

    // Kuchyň
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(1046, 24, 590, 506);
    ctx.fillStyle = '#cbd5e1';
    for (let tx = 1046; tx < 1636; tx += 36) {
      for (let ty = 24; ty < 530; ty += 36) {
        if (((tx + ty) / 36) % 2 === 0) ctx.fillRect(tx, ty, 36, 36);
      }
    }

    // Chodba
    ctx.fillStyle = '#826455';
    ctx.fillRect(476, 536, 564, 520);

    // Bezpečný kočičí pelíšek (Kočičí pevnost)
    ctx.fillStyle = state.phase === 3 ? 'rgba(245, 158, 11, 0.34)' : 'rgba(139, 92, 246, 0.28)';
    ctx.strokeStyle = state.phase === 3 ? '#fbbf24' : '#a78bfa';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(BED.x, BED.y, BED.w, BED.h, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.font = '800 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🐾 KOČIČÍ PELÍŠEK (${countCatsSafe(state)}/5)`, BED.x + BED.w / 2, BED.y + 22);
    ctx.textAlign = 'left';

    // Sklep
    ctx.fillStyle = '#475569';
    ctx.fillRect(1046, 536, 590, 520);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    for (let sx = 1046; sx < 1636; sx += 54) {
      for (let sy = 536; sy < 1056; sy += 48) {
        ctx.strokeRect(sx, sy, 54, 48);
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.font = '800 18px sans-serif';
    ctx.fillText('OBÝVÁK', 705, 84);
    ctx.fillText('KUCHYŇ', 1270, 155);
    ctx.fillText('CHODBA', 710, 580);
    ctx.fillText('SKLEP & ALARM', 1220, 585);

    // Indikátor ťuknutí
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
    BASE_WALLS.forEach((w) => {
      if (w.kind === 'fence' || w.kind === 'shedWall') {
        ctx.fillStyle = w.kind === 'shedWall' ? '#573b22' : '#92400e';
        ctx.fillRect(w.x, w.y, w.w, w.h);
      } else if (w.kind === 'couch') {
        ctx.fillStyle = '#7c2d12';
        ctx.beginPath();
        ctx.roundRect(w.x, w.y, w.w, w.h, 12);
        ctx.fill();
      } else if (w.kind === 'counter') {
        ctx.fillStyle = '#78716c';
        ctx.fillRect(w.x, w.y, w.w, w.h);
      } else if (w.kind === 'fridge') {
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(w.x, w.y, w.w, w.h, 6);
        ctx.fill();
        ctx.stroke();
      } else if (w.kind === 'pond') {
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.roundRect(w.x - 10, w.y - 10, w.w + 20, w.h + 20, 34);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.roundRect(w.x + 6, w.y + 6, w.w - 12, w.h - 12, 24);
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '700 11px sans-serif';
        ctx.fillText('Ondrovo jezírko', w.x + 40, w.y + w.h - 14);
      } else {
        ctx.fillStyle = '#334155';
        ctx.fillRect(w.x, w.y, w.w, w.h);
      }
    });

    // Dveře kůlny (pokud zamčeno)
    if (!state.shedUnlocked) {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(368, 184, 52, 14);
    }

    // Rozbité / zabedněné okno v obýváku (x: 710..810, y: 12..34)
    ctx.save();
    if (state.windowBoarded) {
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2;
      ctx.fillRect(710, 12, 100, 18);
      ctx.strokeRect(710, 12, 100, 18);
      ctx.fillStyle = '#a7f3d0';
      ctx.font = '700 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓ Okno zabedněno', 760, 46);
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(710, 12, 100, 18);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(710, 12, 100, 18);
      ctx.fillStyle = '#fecaca';
      ctx.font = '700 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ Rozbité okno (Tomáš)', 760, 46);
    }
    ctx.restore();

    // Pojistky
    const fb = state.items.fuseBox;
    ctx.fillStyle = state.lightsOff ? '#ef4444' : '#22c55e';
    ctx.beginPath();
    ctx.roundRect(fb.x - 16, fb.y - 16, 32, 32, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '800 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡', fb.x, fb.y + 6);
    ctx.textAlign = 'left';

    // Panel alarmu ve sklepě
    const ap = state.items.alarmPanel;
    ctx.save();
    ctx.translate(ap.x, ap.y);
    ctx.fillStyle = state.phase === 3 ? '#f59e0b' : state.won ? '#10b981' : '#1e293b';
    ctx.strokeStyle = state.phase === 3 ? '#fef08a' : '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-34, -34, 68, 68, 12);
    ctx.fill();
    ctx.stroke();
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.won ? '✅' : '🚨', 0, 9);
    ctx.font = '700 11.5px sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(state.phase === 3 ? `ALARM: ${Math.ceil(state.alarmCountdown)}s` : 'PANEL ALARMU', 0, -42);
    ctx.restore();

    // Bordel
    state.clutter.forEach((c) => {
      if (!c.cleared) window.CartoonArt.drawClutter(ctx, c);
    });

    // Předměty
    const drawPickup = (it, icon, glow) => {
      if (it.taken || it.visible === false) return;
      const bob = Math.sin(state.time * 4 + it.x) * 4;
      ctx.save();
      ctx.translate(it.x, it.y + bob);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, 0, 1);
      ctx.font = '700 10.5px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = 'rgba(0,0,0,0.78)';
      ctx.lineWidth = 3;
      ctx.strokeText(it.label, 0, -24);
      ctx.fillText(it.label, 0, -24);
      ctx.restore();
    };

    drawPickup(state.items.shedKey, '🔑', 'rgba(52, 211, 153, 0.45)');
    if (state.shedUnlocked) {
      drawPickup(state.items.planks, '🔨', 'rgba(251, 191, 36, 0.42)');
      drawPickup(state.items.laser, '🔦', 'rgba(244, 114, 182, 0.45)');
    }
    drawPickup(state.items.clue1, '📖', 'rgba(251, 191, 36, 0.4)');
    drawPickup(state.items.clue2, '🗺️', 'rgba(167, 139, 250, 0.45)');
    drawPickup(state.items.clue3, '📦', 'rgba(251, 191, 36, 0.4)');
    drawPickup(state.items.clue4, '🎫', 'rgba(239, 68, 68, 0.48)');

    // Entity seřazené dle Y
    const ents = [];
    state.cats.forEach((cat) => {
      ents.push({
        y: cat.y,
        draw: () => {
          window.CartoonArt.drawCat(ctx, cat, state.time);
          if (!cat.inBed && !cat.stolenBy) {
            ctx.save();
            ctx.font = '700 10.5px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = cat.goingToBed ? '#86efac' : '#fde68a';
            ctx.strokeStyle = 'rgba(0,0,0,0.72)';
            ctx.lineWidth = 3;
            const t = cat.goingToBed ? '✓ Do pelíšku!' : cat.name;
            ctx.strokeText(t, cat.x, cat.y - 18);
            ctx.fillText(t, cat.x, cat.y - 18);
            ctx.restore();
          }
        },
      });
    });

    state.sheep.forEach((s) => ents.push({ y: s.y, draw: () => window.CartoonArt.drawSheep(ctx, s, state.time) }));

    Object.values(state.chars).forEach((ch) => {
      ents.push({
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

    ents.push({
      y: state.ondra.y,
      draw: () =>
        window.CartoonArt.drawCharacter(ctx, 'ondra', state.ondra.x, state.ondra.y, {
          time: state.time,
          moving: false,
          facingX: 0,
          label: 'Ondra (hlídá kočky)',
        }),
    });

    state.burglars.forEach((b) => {
      if (!b.active) return;
      ents.push({ y: b.y, draw: () => window.CartoonArt.drawBurglar(ctx, b, state.time) });
    });

    ents.sort((a, b) => a.y - b.y);
    ents.forEach((e) => e.draw());

    // Tma při shozených pojistkách
    if (state.lightsOff) {
      const p = state.chars[state.activeChar];
      const grad = ctx.createRadialGradient(p.x, p.y, 48, p.x, p.y, 250);
      grad.addColorStop(0, 'rgba(10, 14, 28, 0.05)');
      grad.addColorStop(1, 'rgba(8, 11, 22, 0.82)');
      ctx.fillStyle = grad;
      ctx.fillRect(476, 24, WORLD_W - 500, WORLD_H - 48);
    }
  }

  return {
    ROOMS,
    createState,
    getSolidRects,
    countCatsSafe,
    countEscapedSheep,
    findNearestInteraction,
    performAction,
    update,
    getNextObjectivePoint,
    getQuests,
    getInventoryHTML,
    drawWorld,
  };
})();
