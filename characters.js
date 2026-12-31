'use strict';

window.CartoonArt = (() => {
  function drawHeadAndFace(ctx, id, time, facingX = 0, blink = false) {
    const skin = id === 'klara' ? '#ecc09f' : '#f3c6a5';

    // Uši
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(-13, -2, 3.5, 0, Math.PI * 2);
    ctx.arc(13, -2, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Zadní dlouhé vlasy pro Kláru a Aničku
    if (id === 'klara') {
      ctx.fillStyle = '#3d2416';
      ctx.beginPath();
      ctx.ellipse(0, 4, 17, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      // Vlnité prameny po stranách
      ctx.beginPath();
      ctx.ellipse(-13, 12, 6, 13, 0.15, 0, Math.PI * 2);
      ctx.ellipse(13, 12, 6, 13, -0.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'anicka') {
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      // Culík na boku
      ctx.beginPath();
      ctx.ellipse(15, 1, 5.5, 8.5, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hlava
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#2a1f1b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -3, 13.5, 14.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Vlasy / vousy / detaily specifické pro postavy
    if (id === 'tomas') {
      // Krátké rozcuchané hnědé vlasy
      ctx.fillStyle = '#4a3323';
      ctx.beginPath();
      ctx.arc(0, -7, 13.5, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(12, -13);
      ctx.quadraticCurveTo(4, -20, -4, -18);
      ctx.quadraticCurveTo(-11, -17, -13, -9);
      ctx.closePath();
      ctx.fill();

      // Jemné strniště
      ctx.fillStyle = 'rgba(74, 51, 35, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 1, 11.5, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.fill();
    } else if (id === 'patrik') {
      // Hladká hlava s jemným leskem
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.beginPath();
      ctx.ellipse(-4, -12, 4, 2, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Sluneční brýle posazené na čele
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-10.5, -14.5, 8.5, 5, 2.2);
      ctx.roundRect(2, -14.5, 8.5, 5, 2.2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, -12.5);
      ctx.lineTo(2, -12.5);
      ctx.stroke();

      // Plnovous
      ctx.fillStyle = '#2d231d';
      ctx.beginPath();
      ctx.arc(0, 1.5, 12.2, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.quadraticCurveTo(0, 16, -11.5, 5);
      ctx.closePath();
      ctx.fill();
    } else if (id === 'klara') {
      // Pěšinka a ofina kolem obličeje
      ctx.fillStyle = '#3d2416';
      ctx.beginPath();
      ctx.arc(0, -6.5, 13.8, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(6, -11, 0, -14);
      ctx.quadraticCurveTo(-7, -11, -13.5, -5);
      ctx.closePath();
      ctx.fill();
    } else if (id === 'ondra') {
      // Krátké tmavě hnědé vlasy
      ctx.fillStyle = '#3b281d';
      ctx.beginPath();
      ctx.arc(0, -7.5, 13.2, Math.PI * 1.08, Math.PI * 1.92);
      ctx.lineTo(11, -13);
      ctx.quadraticCurveTo(0, -19, -11, -13);
      ctx.closePath();
      ctx.fill();

      // Bradka a knírek
      ctx.fillStyle = '#472f22';
      ctx.beginPath();
      ctx.ellipse(0, 7.5, 6.5, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 2.5, 5.5, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'anicka') {
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(0, -6.5, 13.8, Math.PI * 1.04, Math.PI * 1.96);
      ctx.quadraticCurveTo(4, -12, -4, -11);
      ctx.closePath();
      ctx.fill();
    }

    // Oči
    const eyeShift = Math.max(-2, Math.min(2, facingX * 1.8));
    if (blink) {
      ctx.strokeStyle = '#1f1612';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-6.5 + eyeShift, -3.5);
      ctx.lineTo(-2.5 + eyeShift, -3.5);
      ctx.moveTo(2.5 + eyeShift, -3.5);
      ctx.lineTo(6.5 + eyeShift, -3.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1e1b18';
      ctx.beginPath();
      ctx.arc(-4.5 + eyeShift, -3.5, 2.1, 0, Math.PI * 2);
      ctx.arc(4.5 + eyeShift, -3.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-5.1 + eyeShift, -4.2, 0.75, 0, Math.PI * 2);
      ctx.arc(3.9 + eyeShift, -4.2, 0.75, 0, Math.PI * 2);
      ctx.fill();
    }

    // Obočí (vyjadřuje povahu!)
    ctx.strokeStyle = '#2d1e17';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (id === 'tomas') {
      // Mírně kritické / zvednuté obočí
      ctx.moveTo(-7.5, -7.8);
      ctx.lineTo(-2, -6.5);
      ctx.moveTo(2, -8.2);
      ctx.lineTo(7.5, -7.2);
    } else if (id === 'ondra') {
      // Šibalské obočí
      ctx.moveTo(-7.5, -7.8);
      ctx.lineTo(-2, -6.0);
      ctx.moveTo(2, -6.0);
      ctx.lineTo(7.5, -7.8);
    } else {
      ctx.moveTo(-7, -7.5);
      ctx.lineTo(-2.2, -7.5);
      ctx.moveTo(2.2, -7.5);
      ctx.lineTo(7, -7.5);
    }
    ctx.stroke();

    // Ústa / úsměv
    ctx.strokeStyle = id === 'patrik' ? '#f7d6bf' : '#4a231c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (id === 'tomas') {
      // Poloviční úšklebek
      ctx.moveTo(-4, 4.5);
      ctx.quadraticCurveTo(1, 5.5, 5, 3.2);
    } else if (id === 'ondra') {
      // Šibalský úsměv
      ctx.moveTo(-4.5, 4.2);
      ctx.quadraticCurveTo(0, 8.2, 5, 3.8);
    } else {
      // Přátelský úsměv
      ctx.moveTo(-4.5, 4.2);
      ctx.quadraticCurveTo(0, 7.6, 4.5, 4.2);
    }
    ctx.stroke();

    // Růžové tvářičky u Kláry a Aničky
    if (id === 'klara' || id === 'anicka') {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
      ctx.beginPath();
      ctx.arc(-8.2, 1.2, 2.6, 0, Math.PI * 2);
      ctx.arc(8.2, 1.2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCharacter(ctx, id, x, y, opts = {}) {
    const {
      time = 0,
      moving = false,
      facingX = 0,
      active = false,
      calmTimer = 0,
      label = '',
      scale = 1,
    } = opts;

    const bob = moving ? Math.abs(Math.sin(time * 11)) * 3.5 : Math.sin(time * 2.5 + x) * 1.1;
    const legSwing = moving ? Math.sin(time * 11) * 5.5 : 0;
    const blink = Math.sin(time * 1.3 + id.length * 2.1) > 0.96;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Zvýrazňovací kruh pro aktivní postavu
    if (active) {
      const pulse = 1 + Math.sin(time * 6) * 0.07;
      ctx.save();
      ctx.scale(pulse, pulse * 0.6);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 34, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Stín na zemi
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);

    // Nohy / sukně
    if (id === 'klara') {
      // Dlouhá levandulová sukně s knoflíky
      ctx.fillStyle = '#c4b5fd';
      ctx.strokeStyle = '#2a1f1b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-10, 4);
      ctx.lineTo(10, 4);
      ctx.lineTo(14, 20);
      ctx.lineTo(-14, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Knoflíčky
      ctx.fillStyle = '#5b21b6';
      for (let k = 8; k <= 17; k += 4) {
        ctx.beginPath();
        ctx.arc(0, k, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Sandálky
      ctx.fillStyle = '#6b3e26';
      ctx.fillRect(-7, 19 + legSwing * 0.3, 5, 3.5);
      ctx.fillRect(2, 19 - legSwing * 0.3, 5, 3.5);
    } else {
      // Kraťasy / kalhoty + nohy
      const shortColor =
        id === 'patrik' ? '#556b2f' : id === 'tomas' ? '#1e293b' : id === 'ondra' ? '#1d4ed8' : '#334155';
      const skin = '#f3c6a5';

      // Levá noha
      ctx.fillStyle = skin;
      ctx.fillRect(-7.5, 11 + legSwing * 0.45, 5, 10);
      // Pravá noha
      ctx.fillRect(2.5, 11 - legSwing * 0.45, 5, 10);

      // Kraťasy
      ctx.fillStyle = shortColor;
      ctx.strokeStyle = '#2a1f1b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-10, 6, 20, 9, 3);
      ctx.fill();
      ctx.stroke();

      // Boty / sandály
      ctx.fillStyle = id === 'patrik' ? '#7c4a2d' : '#111827';
      ctx.fillRect(-8.5, 19.5 + legSwing * 0.45, 6.5, 3.5);
      ctx.fillRect(2, 19.5 - legSwing * 0.45, 6.5, 3.5);
    }

    // Tělo / tričko
    const shirtColor =
      id === 'tomas'
        ? '#f8fafc'
        : id === 'patrik'
          ? '#cbd5e1'
          : id === 'klara'
            ? '#5c3a2a'
            : id === 'ondra'
              ? '#0f766e'
              : '#ec4899';

    ctx.fillStyle = shirtColor;
    ctx.strokeStyle = '#2a1f1b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-11.5, -6, 23, 15, 6);
    ctx.fill();
    ctx.stroke();

    // Detaily oblečení
    if (id === 'tomas') {
      // Svalnaté paže (bílé tílko!) a stříbrný řetízek
      ctx.fillStyle = '#f3c6a5';
      ctx.strokeStyle = '#2a1f1b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-16, -4 - legSwing * 0.3, 5.5, 13, 3);
      ctx.roundRect(10.5, -4 + legSwing * 0.3, 5.5, 13, 3);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -4, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (id === 'klara') {
      // Desky s nápisem MPS
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#2a1f1b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(9, -1, 8, 10, 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillRect(10.5, 1, 5, 6);
    } else if (id === 'patrik') {
      // Rukávy trička
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#2a1f1b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-15, -5, 5, 9, 2.5);
      ctx.roundRect(10, -5, 5, 9, 2.5);
      ctx.fill();
      ctx.stroke();
    } else if (id === 'ondra') {
      // Rukávy + malý symbol kočičí tlapky na triku
      ctx.fillStyle = '#0f766e';
      ctx.strokeStyle = '#2a1f1b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-15, -5, 5, 9, 2.5);
      ctx.roundRect(10, -5, 5, 9, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#99f6e4';
      ctx.beginPath();
      ctx.arc(0, 2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hlava
    ctx.save();
    ctx.translate(0, -16);
    drawHeadAndFace(ctx, id, time, facingX, blink);
    ctx.restore();

    // Mediovaná aura kolem Ondry, když je v klidu
    if (id === 'ondra' && calmTimer > 0) {
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, -6, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();

    // Jmenovka pod postavou
    if (label) {
      ctx.save();
      ctx.font = '700 12px "Segoe UI", sans-serif';
      const w = ctx.measureText(label).width + 12;
      ctx.fillStyle = active ? 'rgba(245, 158, 11, 0.92)' : 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y + 26, w, 19, 9);
      ctx.fill();
      ctx.fillStyle = active ? '#1f1606' : '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y + 35.5);
      ctx.restore();
    }
  }

  function drawPortrait(canvas, id) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bgColors = {
      tomas: ['#fef3c7', '#f59e0b'],
      klara: ['#ede9fe', '#8b5cf6'],
      patrik: ['#dcfce7', '#16a34a'],
      ondra: ['#ccfbf1', '#0d9488'],
      anicka: ['#fce7f3', '#ec4899'],
    };
    const [c1, c2] = bgColors[id] || ['#f1f5f9', '#94a3b8'];
    const grad = ctx.createRadialGradient(
      canvas.width * 0.35,
      canvas.height * 0.3,
      4,
      canvas.width * 0.5,
      canvas.height * 0.5,
      canvas.width * 0.65
    );
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scale = canvas.width / 46;
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height * 0.72);
    ctx.scale(scale, scale);

    // Ramena
    const shirt =
      id === 'tomas'
        ? '#f8fafc'
        : id === 'patrik'
          ? '#cbd5e1'
          : id === 'klara'
            ? '#5c3a2a'
            : id === 'ondra'
              ? '#0f766e'
              : '#ec4899';
    ctx.fillStyle = shirt;
    ctx.strokeStyle = '#2a1f1b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 12, 15, 11, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hlava
    ctx.translate(0, -6);
    drawHeadAndFace(ctx, id, 0, 0, false);
    ctx.restore();
  }

  function drawCat(ctx, cat, time) {
    const { x, y, color, stripe, chubby, eating, sleeping } = cat;
    const scale = chubby ? 1.25 : 0.95;
    const tailWag = Math.sin(time * (eating ? 9 : 4) + x) * 0.45;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Stín
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ocas
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.quadraticCurveTo(-18, -6 + tailWag * 10, -14 + tailWag * 6, -13);
    ctx.stroke();

    // Tělo
    ctx.fillStyle = color;
    ctx.strokeStyle = '#261d19';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 2, 12, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (stripe) {
      ctx.strokeStyle = stripe;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -5);
      ctx.lineTo(-4, 2);
      ctx.moveTo(1, -6);
      ctx.lineTo(1, 2);
      ctx.stroke();
    }

    // Hlava
    const headBob = eating ? Math.sin(time * 12) * 2.5 : 0;
    ctx.save();
    ctx.translate(9, -4 + headBob);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Uši
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(-6, -12);
    ctx.lineTo(-1, -7);
    ctx.moveTo(1, -7);
    ctx.lineTo(6, -12);
    ctx.lineTo(5, -5);
    ctx.fill();
    ctx.stroke();

    // Oči
    if (sleeping) {
      ctx.strokeStyle = '#1f1612';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-3.5, -1);
      ctx.lineTo(-1, -1);
      ctx.moveTo(1, -1);
      ctx.lineTo(3.5, -1);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(-2.5, -1, 1.7, 0, Math.PI * 2);
      ctx.arc(2.5, -1, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(-2.5, -1, 0.9, 0, Math.PI * 2);
      ctx.arc(2.5, -1, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Růžový čumáček
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(0, 1.6, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (sleeping) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 10px sans-serif';
      const zOff = (time * 12) % 10;
      ctx.fillText('zZ', 14, -12 - zOff * 0.5);
    }

    ctx.restore();
  }

  function drawSheep(ctx, sheep, time) {
    const { x, y, vx, vy, escaped } = sheep;
    const moving = Math.hypot(vx, vy) > 8;
    const hop = moving ? Math.abs(Math.sin(time * 10 + sheep.id)) * 4 : 0;
    const dir = vx < -2 ? -1 : 1;

    ctx.save();
    ctx.translate(x, y);

    // Stín
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -hop);
    ctx.scale(dir, 1);

    // Kopýtka
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-9, 6, 3.5, 7);
    ctx.fillRect(-2, 6, 3.5, 7);
    ctx.fillRect(5, 6, 3.5, 7);

    // Nadýchaná vlna
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.6;
    const puffs = [
      [-8, -1, 8],
      [0, -5, 9],
      [7, -1, 8],
      [-4, 4, 7.5],
      [4, 4, 7.5],
    ];
    ctx.beginPath();
    puffs.forEach(([px, py, r]) => {
      ctx.moveTo(px + r, py);
      ctx.arc(px, py, r, 0, Math.PI * 2);
    });
    ctx.fill();
    ctx.stroke();

    // Černá hlavička
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(13, -2, 6.5, 5.5, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Oušká
    ctx.beginPath();
    ctx.ellipse(10, -7, 4, 2, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Oko
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(15, -3, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(15.5, -3, 0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (escaped) {
      ctx.save();
      ctx.font = '700 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = sheep.returning ? '#86efac' : '#fef08a';
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 3;
      const txt = sheep.returning ? '✓ Domů!' : 'Béé!';
      ctx.strokeText(txt, x, y - 18 - hop);
      ctx.fillText(txt, x, y - 18 - hop);
      ctx.restore();
    }
  }

  function drawClutter(ctx, item) {
    const { x, y, w, h, kind, label } = item;
    ctx.save();
    ctx.translate(x, y);

    // Stín
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.roundRect(4, 6, w, h, 8);
    ctx.fill();

    if (kind === 'boxes') {
      // Hromada kartonových krabic
      ctx.fillStyle = '#b47b44';
      ctx.strokeStyle = '#5c3a1d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, 6);
      ctx.fill();
      ctx.stroke();

      // Lepicí páska
      ctx.fillStyle = '#e5c08b';
      ctx.fillRect(w * 0.42, 2, w * 0.16, h - 4);
      ctx.fillStyle = '#c88d55';
      ctx.fillRect(8, 8, w * 0.48, h * 0.48);
      ctx.strokeRect(8, 8, w * 0.48, h * 0.48);
    } else if (kind === 'laundry') {
      // Hora prádla a věcí
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, 2, w, h - 2, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.ellipse(w * 0.32, h * 0.4, 15, 11, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(w * 0.68, h * 0.55, 16, 10, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(w * 0.48, h * 0.68, 12, 8, 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Ondrova náhodná překážka (židle + krabice + hrnek)
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#d97706';
      ctx.fillRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    if (label) {
      ctx.font = '700 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 3;
      ctx.strokeText(label, w / 2, -6);
      ctx.fillText(label, w / 2, -6);
    }

    ctx.restore();
  }

  function drawBurglar(ctx, burglar, time) {
    const { x, y, vx, vy, boss, stunnedTimer, fleeing, carryingCat, name } = burglar;
    const moving = Math.hypot(vx || 0, vy || 0) > 6;
    const bob = moving ? Math.abs(Math.sin(time * 12)) * 3.5 : Math.sin(time * 3 + x) * 1.1;
    const legSwing = moving ? Math.sin(time * 12) * 6 : 0;
    const scale = boss ? 1.16 : 1.0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Červená výstražná aura, pokud nese kočku
    if (carryingCat) {
      const pulse = 1 + Math.sin(time * 10) * 0.12;
      ctx.save();
      ctx.scale(pulse, pulse * 0.62);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 32, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Stín
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);

    // Nohy a kalhoty
    ctx.fillStyle = '#111827';
    ctx.fillRect(-8, 10 + legSwing * 0.45, 6, 11);
    ctx.fillRect(2, 10 - legSwing * 0.45, 6, 11);
    ctx.fillStyle = '#030712';
    ctx.fillRect(-9, 19.5 + legSwing * 0.45, 7.5, 3.5);
    ctx.fillRect(1.5, 19.5 - legSwing * 0.45, 7.5, 3.5);

    // Pruhované zlodějské triko
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-12, -6, 24, 17, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = boss ? '#7f1d1d' : '#111827';
    ctx.fillRect(-11, -3, 22, 3);
    ctx.fillRect(-11, 3, 22, 3);
    ctx.fillRect(-11, 8, 22, 2.5);

    // Pytel / košík na zádech nebo v ruce
    ctx.fillStyle = carryingCat ? '#fb923c' : '#a16207';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(14, 2, 7.5, 9, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hlava
    ctx.save();
    ctx.translate(0, -16);
    ctx.fillStyle = '#f0c4a0';
    ctx.strokeStyle = '#1f1612';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -3, 13, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Černá čepice (kulich)
    ctx.fillStyle = boss ? '#991b1b' : '#111827';
    ctx.beginPath();
    ctx.arc(0, -8, 13.5, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-13.5, -10, 27, 4);

    // Škraboška přes oči
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-11.5, -7, 23, 6.5, 3);
    ctx.fill();

    // Oči ve škrabošce
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-4.5, -3.7, 2.3, 0, Math.PI * 2);
    ctx.arc(4.5, -3.7, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(-4.2, -3.7, 1.1, 0, Math.PI * 2);
    ctx.arc(4.8, -3.7, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Šibalský nebo vyděšený výraz
    ctx.strokeStyle = '#4a231c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (fleeing || stunnedTimer > 0) {
      ctx.arc(0, 5.5, 3.2, 0, Math.PI * 2);
    } else {
      ctx.moveTo(-4, 4.5);
      ctx.quadraticCurveTo(0, 7.5, 4.5, 4);
    }
    ctx.stroke();

    // Kroužící hvězdičky při mediaci / omráčení
    if (stunnedTimer > 0) {
      ctx.fillStyle = '#fde047';
      for (let i = 0; i < 3; i++) {
        const a = time * 5 + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 14, -18 + Math.sin(a) * 4, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.restore();

    // Popisek nad / pod zlodějem
    ctx.save();
    ctx.font = '700 11.5px "Segoe UI", sans-serif';
    const tag = stunnedTimer > 0
      ? `⚖️ Poučen (${Math.ceil(stunnedTimer)}s)`
      : fleeing
        ? '🏃 Prchá!'
        : carryingCat
          ? '🚨 Nese kočku!'
          : name || 'Zloděj';
    const tw = ctx.measureText(tag).width + 12;
    ctx.fillStyle = carryingCat
      ? 'rgba(220, 38, 38, 0.94)'
      : stunnedTimer > 0
        ? 'rgba(139, 92, 246, 0.92)'
        : 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x - tw / 2, y + 26, tw, 18, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, x, y + 35);
    ctx.restore();
  }

  return {
    drawCharacter,
    drawPortrait,
    drawCat,
    drawSheep,
    drawClutter,
    drawBurglar,
  };
})();
