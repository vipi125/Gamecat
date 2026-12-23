/**
 * Web Audio procedural sound effects & adaptive relaxing / inverted-tense music.
 */
window.GameAudio = (() => {
  const AUDIO_PREFS_KEY = 'super_flap_audio_prefs_v1';
  let ctx = null;
  let sfxGain = null;
  let musicGain = null;
  let muted = false;
  let musicEnabled = true;
  let musicVolume = 0.28; // Gentle non-fatiguing default
  let sfxVolume = 0.60;
  let musicMood = 'relax'; // 'relax' | 'tense'
  let musicPausedDucked = false;
  let musicTimer = null;
  let nextNoteTime = 0;
  let stepIndex = 0;

  try {
    const raw = localStorage.getItem(AUDIO_PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (typeof p.musicEnabled === 'boolean') musicEnabled = p.musicEnabled;
      if (Number.isFinite(Number(p.musicVolume))) musicVolume = Math.max(0, Math.min(1, Number(p.musicVolume)));
      if (Number.isFinite(Number(p.sfxVolume))) sfxVolume = Math.max(0, Math.min(1, Number(p.sfxVolume)));
    }
  } catch (_) {}

  function savePrefs() {
    try {
      localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify({
        musicEnabled,
        musicVolume: Math.round(musicVolume * 100) / 100,
        sfxVolume: Math.round(sfxVolume * 100) / 100
      }));
    } catch (_) {}
  }

  function applyGainLevels() {
    if (!ctx) return;
    const now = ctx.currentTime;
    if (sfxGain) {
      const targetSfx = muted ? 0 : sfxVolume;
      sfxGain.gain.setTargetAtTime(targetSfx, now, 0.025);
    }
    if (musicGain) {
      const duck = musicPausedDucked ? 0.30 : 1.0;
      const targetMusic = (muted || !musicEnabled) ? 0 : (musicVolume * 0.16 * duck);
      musicGain.gain.setTargetAtTime(targetMusic, now, 0.06);
    }
  }

  function ensureContext(allowWhenMuted = false) {
    if (muted && !allowWhenMuted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      sfxGain = ctx.createGain();
      musicGain = ctx.createGain();
      sfxGain.connect(ctx.destination);
      musicGain.connect(ctx.destination);
      applyGainLevels();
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
    if (musicEnabled && !muted && !musicTimer) {
      startMusic(musicMood);
    }
  }

  function playTone(freqStart, freqEnd, duration, type = 'square', vol = 0.12, delay = 0) {
    const c = ensureContext();
    if (!c || muted || !sfxGain || sfxVolume <= 0.005) return;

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
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function scheduleMusicVoice(time, freq, duration, type, peakGain, attack = 0.04) {
    if (!ctx || !musicGain || muted || !musicEnabled) return;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peakGain, time + attack);
    env.gain.exponentialRampToValueAtTime(0.0008, time + duration);

    osc.connect(env);
    env.connect(musicGain);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  // Calm Fmaj7 - G6 - Em7 - Am7 ambient progression + gentle chimes
  const RELAX_CHORDS = [
    [174.61, 220.00, 261.63, 329.63], // Fmaj7
    [196.00, 246.94, 293.66, 329.63], // G6
    [164.81, 196.00, 246.94, 293.66], // Em7
    [220.00, 261.63, 329.63, 392.00]  // Am7
  ];
  const RELAX_BELL = [523.25, 659.25, 587.33, 783.99, 659.25, 587.33, 493.88, 659.25,
                      523.25, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25];

  // Urgent Phrygian minor tension ostinato for Inverted Mode
  const TENSE_BASS = [110.00, 110.00, 116.54, 110.00, 123.47, 116.54, 110.00, 103.83];
  const TENSE_LEAD = [440.00, 466.16, 523.25, 466.16, 440.00, 587.33, 554.37, 466.16];

  function scheduleStep(t, idx) {
    if (musicMood === 'tense') {
      const bFreq = TENSE_BASS[idx % TENSE_BASS.length];
      const lFreq = TENSE_LEAD[idx % TENSE_LEAD.length];
      // Urgent rhythmic bass heartbeat pulse
      scheduleMusicVoice(t, bFreq, 0.19, 'triangle', 0.55, 0.012);
      // Tense chromatic upper tick on off-beats
      if (idx % 2 === 1) {
        scheduleMusicVoice(t, lFreq, 0.15, 'triangle', 0.24, 0.01);
      }
      if (idx % 4 === 0) {
        scheduleMusicVoice(t, lFreq * 0.5, 0.28, 'sine', 0.30, 0.015);
      }
    } else {
      // Soft atmospheric pad on every chord change (4 steps)
      if (idx % 4 === 0) {
        const chord = RELAX_CHORDS[Math.floor(idx / 4) % RELAX_CHORDS.length];
        scheduleMusicVoice(t, chord[0] * 0.5, 1.85, 'sine', 0.34, 0.16);
        scheduleMusicVoice(t, chord[1], 1.75, 'sine', 0.22, 0.18);
        scheduleMusicVoice(t, chord[2], 1.75, 'triangle', 0.14, 0.20);
        scheduleMusicVoice(t, chord[3], 1.65, 'sine', 0.16, 0.22);
      }
      // Delicate wind-chime / lullaby melody every 2 steps
      if (idx % 2 === 0) {
        const bellNote = RELAX_BELL[Math.floor(idx / 2) % RELAX_BELL.length];
        scheduleMusicVoice(t, bellNote, 0.92, 'sine', 0.17, 0.03);
      }
    }
  }

  function tickMusicScheduler() {
    if (!ctx || muted || !musicEnabled || document.hidden || ctx.state !== 'running') return;
    const stepDur = musicMood === 'tense' ? 0.21 : 0.44;
    if (nextNoteTime < ctx.currentTime - 0.5) {
      nextNoteTime = ctx.currentTime + 0.04;
    }
    while (nextNoteTime < ctx.currentTime + 0.32) {
      scheduleStep(nextNoteTime, stepIndex);
      nextNoteTime += stepDur;
      stepIndex += 1;
    }
  }

  function startMusic(mood = null) {
    if (mood) musicMood = mood === 'tense' ? 'tense' : 'relax';
    if (muted || !musicEnabled) {
      stopMusic();
      return;
    }
    const c = ensureContext();
    if (!c) return;
    applyGainLevels();
    if (!musicTimer) {
      nextNoteTime = c.currentTime + 0.06;
      musicTimer = setInterval(tickMusicScheduler, 140);
    }
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    applyGainLevels();
  }

  function setMusicMood(mood) {
    const nextMood = mood === 'tense' ? 'tense' : 'relax';
    if (musicMood === nextMood) return;
    musicMood = nextMood;
    if (ctx && musicEnabled && !muted) {
      nextNoteTime = Math.min(nextNoteTime, ctx.currentTime + 0.06);
      stepIndex = 0;
    }
  }

  function setMusicEnabled(val) {
    musicEnabled = Boolean(val);
    savePrefs();
    if (!musicEnabled || muted) {
      stopMusic();
    } else if (ctx) {
      startMusic(musicMood);
    }
  }

  function setMusicVolume(vol01) {
    const v = Number(vol01);
    musicVolume = Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.28;
    savePrefs();
    applyGainLevels();
  }

  function setSfxVolume(vol01) {
    const v = Number(vol01);
    sfxVolume = Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.60;
    savePrefs();
    applyGainLevels();
  }

  function setPausedDucked(val) {
    musicPausedDucked = Boolean(val);
    applyGainLevels();
  }

  function getSettings() {
    return {
      muted,
      musicEnabled,
      musicVolume,
      sfxVolume,
      musicMood
    };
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

  function playReady() {
    playTone(523.25, 659.25, 0.11, 'square', 0.1, 0);
    playTone(783.99, 1046.5, 0.18, 'square', 0.11, 0.1);
  }

  function playPawCatch() {
    playTone(340, 620, 0.06, 'triangle', 0.09, 0);
    playTone(1046.5, 1318.51, 0.12, 'square', 0.08, 0.05);
  }

  function playMeow() {
    playTone(540, 820, 0.085, 'triangle', 0.07, 0);
    playTone(820, 490, 0.14, 'sine', 0.06, 0.07);
  }

  function playPurr() {
    playTone(115, 132, 0.09, 'triangle', 0.045, 0);
    playTone(130, 118, 0.11, 'sine', 0.04, 0.07);
  }

  function setMuted(val) {
    muted = Boolean(val);
    if (muted) {
      stopMusic();
    } else if (musicEnabled && ctx) {
      startMusic(musicMood);
    }
    applyGainLevels();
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
    playReady,
    playPawCatch,
    playMeow,
    playPurr,
    setMuted,
    isMuted,
    startMusic,
    stopMusic,
    setMusicMood,
    setMusicEnabled,
    setMusicVolume,
    setSfxVolume,
    setPausedDucked,
    getSettings
  };
})();
