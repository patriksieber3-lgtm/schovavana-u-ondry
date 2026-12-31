'use strict';

window.SoundFX = (() => {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    if (muted) return;
    const audio = ensureContext();
    if (!audio) return;
    if (audio.state === 'suspended') {
      audio.resume().catch(() => {});
    }
  }

  function tone(freq, duration, type = 'sine', gainVal = 0.08, endFreq = null, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    unlock,
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    step() {
      tone(150 + Math.random() * 45, 0.045, 'triangle', 0.025, 90);
    },
    switchChar() {
      tone(420, 0.07, 'sine', 0.06, 560);
    },
    pushBox() {
      tone(130, 0.18, 'sawtooth', 0.055, 75);
      tone(180, 0.14, 'triangle', 0.04, 110, 0.04);
    },
    meow() {
      tone(680, 0.14, 'sine', 0.06, 860);
      tone(840, 0.2, 'sine', 0.055, 520, 0.12);
    },
    catPurr() {
      tone(480, 0.1, 'sine', 0.05, 620);
      tone(620, 0.14, 'triangle', 0.055, 780, 0.09);
    },
    baa() {
      tone(290, 0.09, 'sawtooth', 0.04, 330);
      tone(320, 0.11, 'sawtooth', 0.04, 260, 0.09);
      tone(270, 0.12, 'sawtooth', 0.035, 220, 0.18);
    },
    whistle() {
      tone(980, 0.12, 'sine', 0.06, 1380);
      tone(1380, 0.16, 'sine', 0.05, 1140, 0.12);
    },
    mediate() {
      tone(523.25, 0.18, 'triangle', 0.07);
      tone(659.25, 0.2, 'triangle', 0.07, null, 0.09);
      tone(783.99, 0.28, 'triangle', 0.075, null, 0.18);
    },
    pickup() {
      tone(587, 0.09, 'sine', 0.07, 880);
      tone(880, 0.16, 'sine', 0.07, 1175, 0.08);
    },
    hammer() {
      tone(190, 0.08, 'square', 0.06, 95);
      tone(220, 0.08, 'square', 0.06, 110, 0.11);
      tone(260, 0.1, 'square', 0.06, 130, 0.22);
    },
    bonk() {
      tone(360, 0.1, 'triangle', 0.08, 120);
      tone(540, 0.12, 'sine', 0.06, 260, 0.07);
    },
    burglarAlert() {
      tone(660, 0.12, 'sawtooth', 0.055, 520);
      tone(660, 0.12, 'sawtooth', 0.055, 520, 0.16);
    },
    siren() {
      tone(520, 0.22, 'sawtooth', 0.05, 880);
      tone(880, 0.22, 'sawtooth', 0.05, 520, 0.22);
      tone(520, 0.22, 'sawtooth', 0.05, 880, 0.44);
    },
    switchClick() {
      tone(240, 0.05, 'square', 0.05, 120);
      tone(520, 0.08, 'triangle', 0.05, 700, 0.06);
    },
    ondraLaugh() {
      tone(310, 0.08, 'triangle', 0.06, 260);
      tone(340, 0.08, 'triangle', 0.06, 280, 0.1);
      tone(370, 0.1, 'triangle', 0.06, 290, 0.2);
    },
    error() {
      tone(220, 0.14, 'sawtooth', 0.05, 150);
    },
    defeat() {
      tone(392, 0.2, 'sawtooth', 0.06, 330);
      tone(330, 0.22, 'sawtooth', 0.06, 262, 0.22);
      tone(262, 0.36, 'sawtooth', 0.06, 196, 0.46);
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
      const durs = [0.12, 0.12, 0.14, 0.18, 0.12, 0.45];
      notes.forEach((n, i) => tone(n, durs[i], 'triangle', 0.09, null, times[i]));
    },
  };
})();
