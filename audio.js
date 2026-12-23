/**
 * Retro 8-bit Web Audio synthesizer with iOS/Android unlock support.
 */
window.GameAudio = (() => {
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
    const c = ensureContext();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(0);
      osc.stop(c.currentTime + 0.01);
    } catch (_) {}
  }

  function playTone(freqStart, freqEnd, duration, type = 'square', vol = 0.12, delay = 0) {
    const c = ensureContext();
    if (!c || muted) return;

    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function playJump(chargeRatio = 0.5) {
    const base = 240 + chargeRatio * 180;
    playTone(base, base * 2.1, 0.16, 'square', 0.1);
  }

  function playLand() {
    playTone(160, 95, 0.06, 'triangle', 0.09);
  }

  function playCoin() {
    playTone(987.77, 987.77, 0.07, 'square', 0.09, 0);
    playTone(1318.51, 1318.51, 0.22, 'square', 0.09, 0.07);
  }

  function playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      playTone(n, n, 0.12, 'square', 0.1, i * 0.09);
    });
  }

  function playHit() {
    playTone(220, 65, 0.22, 'sawtooth', 0.14);
  }

  function playGameOver() {
    const notes = [392, 349.23, 329.63, 261.63];
    notes.forEach((n, i) => {
      playTone(n, n * 0.92, 0.18, 'triangle', 0.14, i * 0.15);
    });
  }

  function playTypeTick() {
    const f = 560 + Math.random() * 110;
    playTone(f, f * 0.88, 0.022, 'triangle', 0.026);
  }

  function setMuted(val) {
    muted = Boolean(val);
  }

  function isMuted() {
    return muted;
  }

  return {
    unlock,
    playJump,
    playLand,
    playCoin,
    playLevelUp,
    playHit,
    playGameOver,
    playTypeTick,
    setMuted,
    isMuted
  };
})();
