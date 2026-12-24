(() => {
  'use strict';

  const STORAGE_KEY = 'super_flap_bros_prod_v1';
  const FIRST_ENTRY_STORY_KEY = 'super_flap_first_entry_story_v1';
  const HALF_COIN_KEY = 'super_flap_half_coins_v1';
  const GRAVITY = 1520;
  const INITIAL_JUMP_VY = 470;
  const HOLD_GRAVITY_MULT = 0.22;
  const MAX_HOLD_AIR_TIME = 0.44;
  const COIN_SVG = '<svg class="gold-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/><circle cx="12" cy="12" r="8" fill="#fde047" stroke="#d97706" stroke-width="1.2"/><rect x="10.3" y="6.8" width="3.4" height="10.4" rx="1.5" fill="#d97706"/><rect x="10.8" y="7.2" width="1.6" height="9.2" rx="0.8" fill="#fef9c3"/><circle cx="8" cy="7.8" r="1.4" fill="#ffffff" opacity="0.85"/></svg>';

  const { SKINS, SHOP_ITEMS, RARITY_INFO, BIRD_SPECIES, getRealmForLevel, getRealmByIdOrLevel, resetSkyPhase, drawBackground, drawPlatform, drawCone, drawCoin, drawHeart, drawWildlifeBird, drawSnake, drawBird } = window.GameTextures;
  const Audio = window.GameAudio;
  const Auth = window.GameAuth;
  const Bus = window.GameEvents;
  const Profile = window.GameProfile;
  const CatAnim = window.CatAnimation;
  const AnimalAnim = window.AnimalAnimation;

  // DOM Elements
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const storyScreen = document.getElementById('story-screen');
  const authScreen = document.getElementById('auth-screen');
  const menuScreen = document.getElementById('menu-screen');
  const rankingScreen = document.getElementById('ranking-screen');
  const missionsScreen = document.getElementById('missions-screen');
  const shopScreen = document.getElementById('shop-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const gameoverScreen = document.getElementById('gameover-screen');
  const hud = document.getElementById('hud');

  const authForm = document.getElementById('auth-form');
  const tabAuthLogin = document.getElementById('tab-auth-login');
  const tabAuthRegister = document.getElementById('tab-auth-register');
  const authNameGroup = document.getElementById('auth-name-group');
  const authNameInput = document.getElementById('auth-name');
  const authEmailInput = document.getElementById('auth-email');
  const authPasswordInput = document.getElementById('auth-password');
  const authFeedback = document.getElementById('auth-feedback');
  const btnAuthSubmit = document.getElementById('btn-auth-submit');
  const btnAuthStory = document.getElementById('btn-auth-story');

  const menuAccountEmail = document.getElementById('menu-account-email');
  const btnLogout = document.getElementById('btn-logout');
  const btnOpenRanking = document.getElementById('btn-open-ranking');
  const btnCloseRanking = document.getElementById('btn-close-ranking');
  const btnRefreshRanking = document.getElementById('btn-refresh-ranking');
  const btnGoRanking = document.getElementById('btn-go-ranking');
  const rankingListEl = document.getElementById('ranking-list');
  const rankingModeBadge = document.getElementById('ranking-mode-badge');
  const rankingSelfScore = document.getElementById('ranking-self-score');

  const btnStoryNext = document.getElementById('btn-story-next');
  const btnStorySkip = document.getElementById('btn-story-skip');
  const storyChapterEl = document.getElementById('story-chapter');
  const storyTitleEl = document.getElementById('story-title');
  const storySceneEl = document.getElementById('story-scene');
  const storyCanvas = document.getElementById('story-canvas');
  const storyCtx = storyCanvas ? storyCanvas.getContext('2d') : null;
  const storyTextBoxEl = document.getElementById('story-text-box');
  const storySpeakerEl = document.getElementById('story-speaker');
  const storySubPromptEl = document.getElementById('story-sub-prompt');
  const storyParagraphEl = document.getElementById('story-paragraph');
  const storyChoicesEl = document.getElementById('story-choices');
  const storyDotsEl = document.getElementById('story-dots');
  const btnShowStory = document.getElementById('btn-show-story');
  const btnStartGame = document.getElementById('btn-start-game');
  const btnResume = document.getElementById('btn-resume');
  const btnPauseRestart = document.getElementById('btn-pause-restart');
  const btnPauseMenu = document.getElementById('btn-pause-menu');
  const btnRestart = document.getElementById('btn-restart');
  const btnBackMenu = document.getElementById('btn-back-menu');
  const btnPause = document.getElementById('btn-pause');
  const btnMute = document.getElementById('btn-mute');
  const btnMenuMute = document.getElementById('btn-menu-mute');
  const btnMusicToggle = document.getElementById('btn-music-toggle');
  const volMusicInput = document.getElementById('vol-music');
  const volMusicVal = document.getElementById('vol-music-val');
  const volSfxInput = document.getElementById('vol-sfx');
  const volSfxVal = document.getElementById('vol-sfx-val');

  const btnModeSingle = document.getElementById('btn-mode-single');
  const btnModeDual = document.getElementById('btn-mode-dual');
  const inputsGrid = document.querySelector('.inputs-grid');
  const p2InputGroup = document.getElementById('p2-input-group');
  const usernameInput = document.getElementById('username-input');
  const p2UsernameInput = document.getElementById('p2-username-input');
  const skinListEl = document.getElementById('skin-list');

  const menuBestName = document.getElementById('menu-best-name');
  const menuBestScore = document.getElementById('menu-best-score');
  const menuCatStage = document.getElementById('menu-cat-stage');
  const menuCatCanvas = document.getElementById('menu-cat-canvas');
  const menuCatCtx = menuCatCanvas ? menuCatCanvas.getContext('2d') : null;
  const menuVamoBadge = document.getElementById('menu-vamo-badge');

  function hasSeenDeviceIntroStory() {
    try {
      return localStorage.getItem(FIRST_ENTRY_STORY_KEY) === '1';
    } catch {
      return false;
    }
  }

  function markDeviceIntroStorySeen() {
    try {
      localStorage.setItem(FIRST_ENTRY_STORY_KEY, '1');
    } catch {}
  }

  const hudP1Name = document.getElementById('hud-p1-name');
  const hudP1Score = document.getElementById('hud-p1-score');
  const hudP1Lives = document.getElementById('hud-p1-lives');
  const hudP2Card = document.getElementById('hud-p2');
  const hudP2Name = document.getElementById('hud-p2-name');
  const hudP2Score = document.getElementById('hud-p2-score');
  const hudP2Lives = document.getElementById('hud-p2-lives');
  const hudLevel = document.getElementById('hud-level');
  const hudRealm = document.getElementById('hud-realm');
  const hudCoins = document.getElementById('hud-coins');
  const menuCoins = document.getElementById('menu-coins');
  const shopCoins = document.getElementById('shop-coins');
  const btnOpenShop = document.getElementById('btn-open-shop');
  const btnCloseShop = document.getElementById('btn-close-shop');
  const shopItemsGrid = document.getElementById('shop-items-grid');
  const shopPreviewCanvas = document.getElementById('shop-preview-canvas');
  const shopPreviewCtx = shopPreviewCanvas ? shopPreviewCanvas.getContext('2d') : null;
  const shopEquippedSummary = document.getElementById('shop-equipped-summary');
  const goRunCoins = document.getElementById('go-run-coins');
  const hudInverted = document.getElementById('hud-inverted');
  const hudInvertedTime = document.getElementById('hud-inverted-time');
  const hudBest = document.getElementById('hud-best');
  
  const hintSingle = document.getElementById('hint-single');
  const hintDual = document.getElementById('hint-dual');
  let hintFadeTimer = null;
  const hintP1Name = document.getElementById('hint-p1-name');
  const hintP2Name = document.getElementById('hint-p2-name');
  const btnTrickMortal = document.getElementById('btn-trick-mortal');
  const btnTrickSpiral = document.getElementById('btn-trick-spiral');
  const btnCustomizeTricks = document.getElementById('btn-customize-tricks');
  const trickLayoutScreen = document.getElementById('trick-layout-screen');
  const trickLayoutStage = document.getElementById('trick-layout-stage');
  const trickLayoutDock = document.getElementById('trick-layout-dock');
  const dragBtnMortal = document.getElementById('drag-btn-mortal');
  const dragBtnSpiral = document.getElementById('drag-btn-spiral');
  const dragTagMortal = document.getElementById('drag-tag-mortal');
  const dragTagSpiral = document.getElementById('drag-tag-spiral');
  const btnPresetRight = document.getElementById('btn-preset-right');
  const btnPresetSplit = document.getElementById('btn-preset-split');
  const btnPresetStack = document.getElementById('btn-preset-stack');
  const btnFlipTrickDock = document.getElementById('btn-flip-trick-dock');
  const btnResetTrickLayout = document.getElementById('btn-reset-trick-layout');
  const btnCancelTrickLayout = document.getElementById('btn-cancel-trick-layout');
  const btnSaveTrickLayout = document.getElementById('btn-save-trick-layout');

  const levelToast = document.getElementById('level-toast');
  const toastTitle = document.getElementById('toast-title');
  const toastSub = document.getElementById('toast-sub');
  const runIntroBanner = document.getElementById('run-intro-banner');

  const goBadge = document.getElementById('gameover-badge');
  const goReason = document.getElementById('gameover-reason');
  const goP1Label = document.getElementById('go-p1-label');
  const goP1Score = document.getElementById('go-p1-score');
  const goP2Row = document.getElementById('go-p2-row');
  const goP2Label = document.getElementById('go-p2-label');
  const goP2Score = document.getElementById('go-p2-score');
  const goBestScore = document.getElementById('go-best-score');
  const goNewRecord = document.getElementById('go-new-record');

  // Persistent Save State (delegated to Profile Schema v2 with seamless v1->v2 migration)
  let saveData = loadSave();

  function getDefaultSave() {
    return Profile.getDefaultProfile();
  }

  function normalizeProfile(parsed = {}) {
    return Profile.migrateProfile(parsed);
  }

  function loadSave() {
    return Profile.init({ storageKey: STORAGE_KEY });
  }

  function persistSave(syncCloud = false, devOverride = false) {
    saveData = Profile.saveLocal(saveData);
    if (syncCloud && Auth && Auth.getCurrentSession()) {
      Auth.syncProfile(saveData, { devOverride }).then((res) => {
        if (res && res.profile && gameState !== 'playing') {
          saveData = Profile.saveLocal(res.profile, { preserveTimestamp: true });
          syncCoinsUI();
          if (window.GameMetaUI) window.GameMetaUI.refresh();
        }
      }).catch(() => {});
    }
  }

  function applyAccountProfile(profile, fallbackName = '') {
    const keepMuted = saveData ? saveData.muted : false;
    const merged = Profile.migrateProfile({
      ...profile,
      username: (profile && profile.username) || fallbackName || '',
      bestPlayer: (profile && profile.bestPlayer) || ((profile && Number(profile.bestScore) > 0) ? ((profile && profile.username) || fallbackName) : '---'),
      seenStory: Boolean(profile && profile.seenStory),
      muted: profile && typeof profile.muted === 'boolean' ? profile.muted : keepMuted
    });
    saveData = Profile.saveLocal(merged, { preserveTimestamp: true });
    syncMenuUI();
  }

  // Runtime State
  let mode = 'single'; // 'single' | 'dual'
  let gameState = 'menu'; // 'story' | 'menu' | 'playing' | 'gameover'
  let paused = false;
  let pauseStartTime = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;

  let scrollX = 0;
  let scrollSpeed = 155;
  let currentLevel = 1;
  let platformCount = 0;
  let invertedMode = false;
  let invertedTimer = 0;
  let invertedEndTime = 0;
  let invertedTier = 0;
  let lastInvertedTriggerLevel = 0;
  let platforms = [];
  let cones = [];
  let coins = [];
  let hearts = [];
  let heartCooldown = 0;
  let birds = [];
  let snakes = [];
  let floatingPopups = [];
  let birdCooldown = 0;
  let eagleCooldown = 0;
  let eagleClearPlats = 0;
  let stretchType = 'balanced';
  let stretchRemaining = 0;
  let particles = [];
  let brokenHearts = [];
  function spawnBrokenHeart(x, y) {
    brokenHearts.push({ x, y, life: 0.65, maxLife: 0.65 });
  }
  function updateBrokenHearts(dt) {
    for (let i = brokenHearts.length - 1; i >= 0; i--) {
      const h = brokenHearts[i];
      h.y -= 18 * dt;
      h.life -= dt;
      if (h.life <= 0) brokenHearts.splice(i, 1);
    }
  }
  function renderBrokenHearts() {
    if (!brokenHearts.length) return;
    for (const h of brokenHearts) {
      const prog = 1 - h.life / h.maxLife;
      const alpha = Math.max(0, Math.min(1, h.life / 0.28));
      const split = prog * 7.5;
      const tilt = prog * 0.48;
      ctx.save();
      ctx.globalAlpha = alpha;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(h.x + side * split, h.y + prog * 4);
        ctx.rotate(side * tilt);
        ctx.fillStyle = '#f43f5e';
        ctx.strokeStyle = '#881337';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (side === -1) {
          ctx.moveTo(0, -2.5);
          ctx.bezierCurveTo(-2, -6, -7, -4.5, -7, -0.5);
          ctx.bezierCurveTo(-7, 3, -2.5, 5.5, 0, 7.5);
          ctx.lineTo(-0.8, 3.5);
          ctx.lineTo(0.8, 0.5);
          ctx.closePath();
        } else {
          ctx.moveTo(0, -2.5);
          ctx.bezierCurveTo(2, -6, 7, -4.5, 7, -0.5);
          ctx.bezierCurveTo(7, 3, 2.5, 5.5, 0, 7.5);
          ctx.lineTo(-0.8, 3.5);
          ctx.lineTo(0.8, 0.5);
          ctx.closePath();
        }
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  }
  let players = [];
  let lastTime = 0;
  let elapsedTime = 0;
  let runActiveDurationSec = 0;
  let runCoinsCollected = 0;
  let runEndedThisMatch = false;
  let runIntroTimer = 0;
  let runIntroGoPlayed = false;
  
  const TRICK_LAYOUT_LS_KEY = 'super_flap_trick_layout_v1';
  let editingTrickPositions = null;
  let activeShopCategory = 'all';
  let toastTimer = null;
  const activePointers = new Map(); // pointerId -> playerIndex (0 or 1)

  function getDefaultTrickPositions() {
    const safeW = Math.max(320, width || window.innerWidth || 390);
    const safeH = Math.max(420, height || window.innerHeight || 844);
    const btnGapPx = safeW < 420 ? 112 : 128;
    const rightMarginPx = safeW < 420 ? 64 : 74;
    const bottomMarginPx = safeH < 560 ? 62 : 84;
    const spiralXPct = Math.max(25, Math.min(92, ((safeW - rightMarginPx) / safeW) * 100));
    const mortalXPct = Math.max(14, Math.min(spiralXPct - 12, ((safeW - rightMarginPx - btnGapPx) / safeW) * 100));
    const yPct = Math.max(60, Math.min(89, ((safeH - bottomMarginPx) / safeH) * 100));
    return {
      mortal: { xPct: Math.round(mortalXPct * 10) / 10, yPct: Math.round(yPct * 10) / 10 },
      spiral: { xPct: Math.round(spiralXPct * 10) / 10, yPct: Math.round(yPct * 10) / 10 }
    };
  }

  function getTrickLayoutLsKey() {
    const sess = Auth ? Auth.getCurrentSession() : null;
    return sess && sess.email ? `${TRICK_LAYOUT_LS_KEY}:${sess.email.trim().toLowerCase()}` : TRICK_LAYOUT_LS_KEY;
  }

  function getActiveTrickPositions() {
    if (saveData && saveData.trickPositions && saveData.trickPositions.mortal && saveData.trickPositions.spiral) {
      return saveData.trickPositions;
    }
    try {
      const raw = localStorage.getItem(getTrickLayoutLsKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.mortal && parsed.spiral) return parsed;
      }
    } catch (_) {}
    return getDefaultTrickPositions();
  }

  function positionButtonPct(btnEl, posPct, containerW, containerH) {
    if (!btnEl || !posPct) return;
    const halfW = Math.max(46, (btnEl.offsetWidth || 104) / 2) + 8;
    const halfH = Math.max(20, (btnEl.offsetHeight || 42) / 2) + 8;
    const rawX = (Number(posPct.xPct) / 100) * containerW;
    const rawY = (Number(posPct.yPct) / 100) * containerH;
    const clampedX = Math.max(halfW, Math.min(containerW - halfW, Number.isFinite(rawX) ? rawX : containerW * 0.78));
    const clampedY = Math.max(halfH, Math.min(containerH - halfH, Number.isFinite(rawY) ? rawY : containerH * 0.84));
    btnEl.style.left = `${Math.round(clampedX)}px`;
    btnEl.style.top = `${Math.round(clampedY)}px`;
  }

  function applyTrickButtonPositions(overridePos = null) {
    const pos = overridePos || getActiveTrickPositions();
    const viewW = Math.max(300, width || window.innerWidth || 390);
    const viewH = Math.max(340, height || window.innerHeight || 844);
    positionButtonPct(btnTrickMortal, pos.mortal, viewW, viewH);
    positionButtonPct(btnTrickSpiral, pos.spiral, viewW, viewH);
  }

  // Resize & Universal HiDPI Canvas setup (Desktop, Android, iOS visualViewport safe)
  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vv = window.visualViewport;
    const vw = vv ? Math.round(vv.width) : window.innerWidth;
    const vh = vv ? Math.round(vv.height) : window.innerHeight;
    width = Math.max(280, vw || window.innerWidth || 360);
    height = Math.max(320, vh || window.innerHeight || 640);
    document.documentElement.style.setProperty('--app-height', `${height}px`);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    applyTrickButtonPositions();
    if (gameState === 'trickLayout' && editingTrickPositions) {
      updateDragEditorPositions();
    }
  }

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 80));
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', resizeCanvas);
  }
  resizeCanvas();

  // Level changes every 20 platforms passed
  function getLevelForPlatforms(plats) {
    return 1 + Math.floor(Math.max(0, plats) / 20);
  }

  function getSkinById(id) {
    return SKINS.find((s) => s.id === id) || SKINS[0];
  }

  function getSkinForLevel(lvl) {
    return SKINS[Math.min(lvl - 1, SKINS.length - 1)];
  }

  // UI Sync
  function syncAudioControlsUI() {
    if (!Audio || typeof Audio.getSettings !== 'function') return;
    const st = Audio.getSettings();
    const mPct = Math.round((st.musicVolume ?? 0.28) * 100);
    const sPct = Math.round((st.sfxVolume ?? 0.60) * 100);
    if (btnMusicToggle) {
      btnMusicToggle.textContent = st.musicEnabled ? '🎵 Música: ON' : '🔇 Música: OFF';
      btnMusicToggle.classList.toggle('off', !st.musicEnabled);
    }
    if (volMusicInput) volMusicInput.value = String(mPct);
    if (volMusicVal) volMusicVal.textContent = `${mPct}%`;
    if (volSfxInput) volSfxInput.value = String(sPct);
    if (volSfxVal) volSfxVal.textContent = `${sPct}%`;
  }

  function syncMuteUI() {
    const icon = saveData.muted ? '🔇' : '🔊';
    btnMute.textContent = icon;
    btnMenuMute.textContent = icon;
    Audio.setMuted(saveData.muted);
    syncAudioControlsUI();
  }

  let halfCoinCarry = 0;
  try {
    const savedHalf = Number(localStorage.getItem(HALF_COIN_KEY));
    if (Number.isFinite(savedHalf) && savedHalf >= 0 && savedHalf < 1) {
      halfCoinCarry = Math.round(savedHalf * 2) / 2;
    }
  } catch (_) {}

  function saveHalfCoinCarry(val) {
    halfCoinCarry = Math.max(0, Math.round((Number(val) || 0) * 2) / 2);
    try { localStorage.setItem(HALF_COIN_KEY, String(halfCoinCarry)); } catch (_) {}
  }

  function creditWholeCoinsForPlayer(p, wholeAmount, sourceTag) {
    if (!p || wholeAmount <= 0) return;
    p.coinsCollected = (p.coinsCollected || 0) + wholeAmount;
    if (p.index === 0) {
      runCoinsCollected += wholeAmount;
      saveData.coins = (saveData.coins || 0) + wholeAmount;
      persistSave();
      syncCoinsUI();
      if (Bus) {
        Bus.emit(Bus.EVENTS.COIN_COLLECTED, {
          playerIndex: p.index,
          amount: wholeAmount,
          runCoinsCollected,
          walletCoins: saveData.coins,
          score: p.score,
          level: currentLevel,
          inverted: invertedMode,
          source: sourceTag
        });
      }
    }
  }

  function toggleMute() {
    Audio.unlock();
    saveData.muted = !saveData.muted;
    persistSave();
    syncMuteUI();
  }

  function renderSkinSelector() {
    skinListEl.innerHTML = '';
    SKINS.forEach((skin) => {
      const unlocked = saveData.unlockedLevel >= skin.reqLevel;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'skin-card';
      if (!unlocked) card.classList.add('locked');
      if (saveData.selectedSkinId === skin.id && unlocked) card.classList.add('selected');

      card.innerHTML = `
        <div class="skin-swatch" style="background:${skin.capColor}; color:#fff;">${unlocked ? skin.emoji : '🔒'}</div>
        <div class="skin-name">${skin.name}</div>
        <div class="skin-req">${unlocked ? 'Livre' : 'Nív ' + skin.reqLevel}</div>
      `;

      card.addEventListener('click', () => {
        if (!unlocked) return;
        saveData.selectedSkinId = skin.id;
        persistSave(true);
        renderSkinSelector();
      });

      skinListEl.appendChild(card);
    });
  }

  // Interactive Subtitled 4-Act Cat Story (Arial Bold, letter-by-letter smooth transition, plays once then starts game)
  const STORY_ACTS = [
    {
      chapter: 'ATO I DE IV • O PRÓLOGO',
      title: 'A GRANDE TEMPESTADE',
      speaker: '🎬 LEGENDA • PRÓLOGO',
      mood: 'storm',
      segments: [
        { text: 'Uma tempestade ancestral partiu o mundo em ilhas suspensas. No meio dos raios, um ' },
        { text: 'gato rajado', hl: true },
        { text: ' foi arrancado de sua ' },
        { text: 'família', hl: true },
        { text: ' e da sua amada ' },
        { text: 'donzela felina', hl: true },
        { text: '.' }
      ],
      choices: [
        { label: '🐾 "Eu vou encontrá-los!"', trick: 'mortal' },
        { label: '⚡ "Nenhum raio vai me parar!"', trick: 'spiral' }
      ]
    },
    {
      chapter: 'ATO II DE IV • A PROMESSA',
      title: 'EM BUSCA DA TERRA FIRME',
      speaker: '🎬 LEGENDA • A JORNADA',
      mood: 'dawn',
      segments: [
        { text: 'Além do horizonte está a ' },
        { text: 'Terra Firme', hl: true },
        { text: ', onde sua família o espera. Pelo caminho, junte ' },
        { text: 'moedas', hl: true },
        { text: ', capture ' },
        { text: 'pássaros', hl: true },
        { text: ' com a pata e pegue ' },
        { text: 'corações', hl: true },
        { text: ' para recuperar vidas.' }
      ],
      choices: [
        { label: '🌅 "Rumo à Terra Firme!"', trick: 'mortal' },
        { label: '💛 "Espere por mim!"', trick: 'spiral' }
      ]
    },
    {
      chapter: 'ATO III DE IV • OS 4 REINOS',
      title: 'GELO, ÁGUA, FOGO E VENTO',
      speaker: '🎬 LEGENDA • DESAFIOS',
      mood: 'elements',
      segments: [
        { text: 'A cada ' },
        { text: '20 plataformas', hl: true },
        { text: ' você sobe de nível, e a cada 3 níveis o reino muda: ' },
        { text: 'Gelo, Água, Fogo e Vento', hl: true },
        { text: '. Fuja de cobras e estalactites, pule na cabeça das ' },
        { text: 'águias', hl: true },
        { text: ' e aguente 20s de ' },
        { text: 'gravidade invertida', hl: true },
        { text: '!' }
      ],
      choices: [
        { label: '❄️🔥 "Dominarei os 4 elementos!"', trick: 'mortal' },
        { label: '🌀 "Pronto para o modo invertido!"', trick: 'spiral' }
      ]
    },
    {
      chapter: 'ATO IV DE IV • SUA MISSÃO',
      title: 'TRAGA-O PARA CASA!',
      speaker: '🎬 LEGENDA • COMANDOS',
      mood: 'hero',
      segments: [
        { text: 'Você tem ' },
        { text: '3 vidas', hl: true },
        { text: '. Toque ou aperte ESPAÇO para pular e ' },
        { text: 'segure', hl: true },
        { text: ' para ficar mais tempo no ar. ' },
        { text: 'H = MORTAL', hl: true },
        { text: ', ' },
        { text: 'J = ESPIRAL', hl: true },
        { text: ', P = pausa. Gaste suas moedas na loja e conclua missões!' }
      ],
      choices: [
        { label: '🤸 Testar Mortal do Gato', trick: 'mortal', stay: true },
        { label: '▶ COMEÇAR A JOGAR!', trick: 'spiral', start: true, primary: true }
      ]
    }
  ];

  let storyActIdx = 0;
  let storyAutoStartGame = true;
  let storyTypeTimer = null;
  let storyTyping = false;
  let storyCharSpans = [];
  let storyCharCursor = 0;
  let storyAdvanceTimeout = null;

  const storyCat = {
    yOffset: 0,
    vy: 0,
    trick: null,
    trickAngle: 0,
    sparks: []
  };

  // Interactive Menu Cat (spring-damper real motor feel: petting, paw licking, tail wag, gaze tracking)
  const menuCat = {
    x: 0,
    vx: 0,
    y: 0,
    vy: 0,
    tilt: 0,
    tiltV: 0,
    squashX: 1,
    squashY: 1,
    squashV: 0,
    lookX: 0,
    lookY: 0,
    targetLookX: 0,
    targetLookY: 0,
    pose: 'idle',
    poseTimer: 0,
    autoGroomTimer: 1.9,
    tailEnergy: 0.25,
    pawWave: 0,
    trick: null,
    trickAngle: 0,
    lastTapAt: 0,
    lastPurrAt: 0,
    lastPointerX: null,
    lastPointerY: null,
    rubAccum: 0,
    pointerDown: false,
    userHoldTimer: 0,
    seqStep: 'idle',
    seqTimer: 1.6,
    lickArmLift: 0,
    yawAngle: 0,
    targetYawAngle: 0,
    dragDist: 0,
    sparks: []
  };

  const shopCat = {
    yawAngle: 0,
    targetYawAngle: 0,
    dragging: false,
    lastX: null
  };

  function setMenuCatMood() {}

  function setMenuVamoVisible(show) {
    if (!menuVamoBadge) return;
    menuVamoBadge.classList.toggle('hidden', !show);
  }

  function spawnMenuCatSparks(color, count = 6) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 68;
      menuCat.sparks.push({
        x: 130 + menuCat.x + (Math.random() - 0.5) * 16,
        y: 66 + menuCat.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 36,
        life: 0.68,
        color: i % 2 === 0 ? color : '#fde047'
      });
    }
  }

  function updateMenuCat(dt) {
    // Damped spring oscillator for natural skeletal rebound & squash-and-stretch
    const ay = -215 * menuCat.y - 12.5 * menuCat.vy;
    menuCat.vy += ay * dt;
    menuCat.y += menuCat.vy * dt;

    const ax = -155 * menuCat.x - 11.5 * menuCat.vx;
    menuCat.vx += ax * dt;
    menuCat.x += menuCat.vx * dt;

    const at = -210 * menuCat.tilt - 13 * menuCat.tiltV;
    menuCat.tiltV += at * dt;
    menuCat.tilt += menuCat.tiltV * dt;

    const targetSquash = 1 + Math.max(-0.18, Math.min(0.18, menuCat.vy * 0.00085));
    const asq = -220 * (menuCat.squashY - targetSquash) - 14 * menuCat.squashV;
    menuCat.squashV += asq * dt;
    menuCat.squashY += menuCat.squashV * dt;
    menuCat.squashX = 1 / Math.max(0.84, Math.min(1.18, menuCat.squashY));

    if (menuCat.trick) {
      menuCat.trickAngle += dt * 11.2;
      if (menuCat.trickAngle >= Math.PI * 2) {
        menuCat.trick = null;
        menuCat.trickAngle = 0;
        menuCat.squashV -= 1.8;
      }
    }

    // Smooth pointer gaze tracking
    menuCat.lookX += (menuCat.targetLookX - menuCat.lookX) * Math.min(1, dt * 11);
    menuCat.lookY += (menuCat.targetLookY - menuCat.lookY) * Math.min(1, dt * 11);
    menuCat.tailEnergy = Math.max(0.22, menuCat.tailEnergy - dt * 0.25);
    menuCat.pawWave = Math.max(0, menuCat.pawWave - dt * 1.45);

    if (CatAnim) {
      if (menuCat.userHoldTimer > 0) {
        menuCat.lickArmLift = Math.max(0, menuCat.lickArmLift - dt * 6);
        menuCat.poseTimer -= dt;
        if (menuCat.poseTimer <= 0) {
          menuCat.pose = 'idle';
        }
      }
      CatAnim.updateMenuBehavior(menuCat, dt, (step, showVamo) => {
        setMenuVamoVisible(showVamo);
      });
    } else if (menuCat.pose !== 'idle') {
      menuCat.poseTimer -= dt;
      if (menuCat.poseTimer <= 0) {
        menuCat.pose = 'idle';
        menuCat.autoGroomTimer = 2.6 + Math.random() * 2.5;
        setMenuCatMood('🐾 Toque ou faça carinho no gatinho!');
      }
    } else {
      menuCat.autoGroomTimer -= dt;
      if (menuCat.autoGroomTimer <= 0) {
        menuCat.pose = 'grooming';
        menuCat.poseTimer = 2.8;
        setMenuCatMood('👅 Se lambendo e esperando a corrida!');
      }
    }

    menuCat.yawAngle += (menuCat.targetYawAngle - menuCat.yawAngle) * Math.min(1, dt * 18);

    for (const sp of menuCat.sparks) {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 125 * dt;
      sp.life -= dt;
    }
    menuCat.sparks = menuCat.sparks.filter((s) => s.life > 0);
  }

  function renderMenuCat() {
    if (!menuCatCtx || !menuCatCanvas) return;
    const cw = menuCatCanvas.width;
    const ch = menuCatCanvas.height;
    menuCatCtx.clearRect(0, 0, cw, ch);

    // Cozy grounded pedestal shadow responding dynamically to vertical spring height
    const groundY = ch - 18;
    const liftRatio = Math.max(0.42, 1 - Math.abs(menuCat.y) / 90);
    menuCatCtx.save();
    menuCatCtx.fillStyle = `rgba(30, 58, 138, ${0.22 * liftRatio})`;
    menuCatCtx.beginPath();
    menuCatCtx.ellipse(cw * 0.5 + menuCat.x * 0.6, groundY + 2, 42 * liftRatio, 7.5 * liftRatio, 0, 0, Math.PI * 2);
    menuCatCtx.fill();
    menuCatCtx.restore();

    const skin = getSkinById(saveData.selectedSkinId);
    const catObj = {
      x: cw * 0.5 + menuCat.x,
      y: groundY - 22 + menuCat.y,
      vy: menuCat.vy,
      radius: 18,
      onGround: true,
      invulnTimer: 0,
      introState: 'menu',
      menuPose: menuCat.pose,
      tilt: menuCat.tilt,
      squashX: menuCat.squashX * 1.48,
      squashY: menuCat.squashY * 1.48,
      lookX: menuCat.lookX,
      lookY: menuCat.lookY,
      tailEnergy: menuCat.tailEnergy,
      pawWave: menuCat.pawWave,
      lickArmLift: menuCat.lickArmLift,
      yawAngle: menuCat.yawAngle,
      trick: menuCat.trick,
      trickAngle: menuCat.trickAngle,
      trail: [],
      equipped: saveData.equippedItems
    };
    drawBird(menuCatCtx, catObj, skin, elapsedTime, null, 1, null);

    // Love hearts & celebratory sparkles when petted/tapped
    for (const sp of menuCat.sparks) {
      menuCatCtx.save();
      menuCatCtx.globalAlpha = Math.max(0, sp.life / 0.68);
      menuCatCtx.fillStyle = sp.color;
      menuCatCtx.beginPath();
      menuCatCtx.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
      menuCatCtx.fill();
      menuCatCtx.restore();
    }
  }

  if (menuCatStage) {
    const updateMenuPointerLook = (clientX, clientY) => {
      const rect = menuCatStage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return { dx: 0, dy: 0 };
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
      menuCat.targetLookX = Math.max(-1, Math.min(1, nx * 1.15));
      menuCat.targetLookY = Math.max(-1, Math.min(1, ny * 1.15));
      const dx = menuCat.lastPointerX !== null ? clientX - menuCat.lastPointerX : 0;
      const dy = menuCat.lastPointerY !== null ? clientY - menuCat.lastPointerY : 0;
      menuCat.lastPointerX = clientX;
      menuCat.lastPointerY = clientY;
      return { dx, dy };
    };

    menuCatStage.addEventListener('pointerdown', (e) => {
      Audio.unlock();
      menuCat.pointerDown = true;
      menuCat.dragDist = 0;
      menuCat.userHoldTimer = 2.6;
      setMenuVamoVisible(false);
      updateMenuPointerLook(e.clientX, e.clientY);
      const now = performance.now();
      const isDoubleTap = now - menuCat.lastTapAt < 420;
      menuCat.lastTapAt = now;

      if (isDoubleTap) {
        menuCat.vy = -215;
        menuCat.trick = Math.random() < 0.5 ? 'mortal' : 'spiral';
        menuCat.trickAngle = 0;
        menuCat.pose = 'playful';
        menuCat.poseTimer = 1.8;
        menuCat.tailEnergy = 1;
        menuCat.pawWave = 1;
        Audio.playJump(0.75);
        spawnMenuCatSparks('#38bdf8', 10);
        setMenuCatMood(menuCat.trick === 'mortal' ? '🤸 Mortal ninja no menu!' : '🌀 Giro em espiral!');
      } else {
        menuCat.vy = -125;
        menuCat.tiltV += (Math.random() < 0.5 ? -1 : 1) * 4.5;
        menuCat.pose = Math.random() < 0.45 ? 'grooming' : 'playful';
        menuCat.poseTimer = 2.4;
        menuCat.pawWave = 1;
        menuCat.tailEnergy = 0.85;
        if (Audio.playMeow) Audio.playMeow();
        spawnMenuCatSparks('#f472b6', 6);
        setMenuCatMood(menuCat.pose === 'grooming' ? '👅 Se lambendo feliz!' : '🐱 Miau! Toque 2x para mortal!');
      }
    });

    menuCatStage.addEventListener('pointermove', (e) => {
      const { dx, dy } = updateMenuPointerLook(e.clientX, e.clientY);
      const speed = Math.hypot(dx, dy);
      if (menuCat.pointerDown && Math.abs(dx) > 0.4) {
        menuCat.dragDist += Math.abs(dx);
        menuCat.targetYawAngle += dx * 0.024;
      }
      if (speed > 2) {
        menuCat.rubAccum += speed;
        menuCat.vx += Math.max(-24, Math.min(24, dx * 2.1));
        menuCat.tiltV += Math.max(-2.8, Math.min(2.8, dx * 0.28));
        if (menuCat.rubAccum > (menuCat.pointerDown ? 18 : 42)) {
          menuCat.rubAccum = 0;
          menuCat.userHoldTimer = 2.4;
          setMenuVamoVisible(false);
          menuCat.pose = 'happy';
          menuCat.poseTimer = 2.1;
          menuCat.tailEnergy = 1;
          setMenuCatMood('😻 Purrrr... adorei o carinho!');
          spawnMenuCatSparks('#f472b6', 4);
          const now = performance.now();
          if (now - menuCat.lastPurrAt > 680) {
            menuCat.lastPurrAt = now;
            if (Audio.playPurr) Audio.playPurr();
          }
        }
      }
    });

    const releaseMenuCatPointer = () => {
      menuCat.pointerDown = false;
      menuCat.lastPointerX = null;
      menuCat.lastPointerY = null;
      menuCat.targetLookX = 0;
      menuCat.targetLookY = 0;
    };
    menuCatStage.addEventListener('pointerup', releaseMenuCatPointer);
    menuCatStage.addEventListener('pointercancel', releaseMenuCatPointer);
    menuCatStage.addEventListener('pointerleave', releaseMenuCatPointer);
  }

  function triggerStoryCatAction(trickType = 'mortal') {
    Audio.unlock();
    Audio.playJump(0.65);
    if (storyCat.yOffset >= -2) {
      storyCat.vy = -215;
    } else {
      storyCat.vy = -175;
    }
    storyCat.trick = trickType;
    storyCat.trickAngle = 0;
    for (let i = 0; i < 12; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 110;
      storyCat.sparks.push({
        x: 185,
        y: 86 + storyCat.yOffset,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0.55,
        color: i % 2 === 0 ? '#fde047' : '#38bdf8'
      });
    }
  }

  function updateStoryScene(dt) {
    if (storyCat.yOffset < 0 || storyCat.vy !== 0) {
      storyCat.vy += 640 * dt;
      storyCat.yOffset += storyCat.vy * dt;
      if (storyCat.trick) {
        storyCat.trickAngle = Math.min(Math.PI * 2, storyCat.trickAngle + dt * 10.5);
      }
      if (storyCat.yOffset >= 0) {
        storyCat.yOffset = 0;
        storyCat.vy = 0;
        storyCat.trick = null;
        storyCat.trickAngle = 0;
      }
    }
    for (const sp of storyCat.sparks) {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 220 * dt;
      sp.life -= dt;
    }
    storyCat.sparks = storyCat.sparks.filter((s) => s.life > 0);
  }

  function renderStoryScene() {
    if (!storyCtx || !storyCanvas) return;
    const sw = storyCanvas.width;
    const sh = storyCanvas.height;
    const act = STORY_ACTS[storyActIdx] || STORY_ACTS[0];
    storyCtx.clearRect(0, 0, sw, sh);

    // Mood sky backdrop
    const grad = storyCtx.createLinearGradient(0, 0, 0, sh);
    if (act.mood === 'storm') {
      grad.addColorStop(0, '#090d1a');
      grad.addColorStop(0.65, '#1e293b');
      grad.addColorStop(1, '#312e81');
    } else if (act.mood === 'dawn') {
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.55, '#9333ea');
      grad.addColorStop(1, '#fbbf24');
    } else if (act.mood === 'elements') {
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.55, '#0369a1');
      grad.addColorStop(1, '#ea580c');
    } else {
      grad.addColorStop(0, '#2563eb');
      grad.addColorStop(0.7, '#93c5fd');
      grad.addColorStop(1, '#dbeafe');
    }
    storyCtx.fillStyle = grad;
    storyCtx.fillRect(0, 0, sw, sh);

    // Mood atmospheric details
    if (act.mood === 'storm') {
      const flash = Math.sin(elapsedTime * 7.3) > 0.92 ? 0.32 : 0;
      if (flash > 0) {
        storyCtx.fillStyle = `rgba(224, 242, 254, ${flash})`;
        storyCtx.fillRect(0, 0, sw, sh);
      }
      storyCtx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
      storyCtx.lineWidth = 1.3;
      for (let i = 0; i < 22; i++) {
        const rx = ((i * 37 - elapsedTime * 190) % (sw + 40) + (sw + 40)) % (sw + 40) - 20;
        const ry = ((i * 29 + elapsedTime * 260) % sh);
        storyCtx.beginPath();
        storyCtx.moveTo(rx, ry);
        storyCtx.lineTo(rx - 8, ry + 15);
        storyCtx.stroke();
      }
    } else if (act.mood === 'dawn') {
      // Rising sun & distant Terra Firme silhouette
      storyCtx.fillStyle = 'rgba(254, 240, 138, 0.88)';
      storyCtx.beginPath();
      storyCtx.arc(sw * 0.78, sh * 0.74, 26, 0, Math.PI * 2);
      storyCtx.fill();
      storyCtx.fillStyle = '#1e1b4b';
      storyCtx.beginPath();
      storyCtx.moveTo(sw * 0.64, sh * 0.86);
      storyCtx.quadraticCurveTo(sw * 0.78, sh * 0.56, sw * 0.93, sh * 0.86);
      storyCtx.closePath();
      storyCtx.fill();
    } else if (act.mood === 'elements') {
      const colors = ['#38bdf8', '#60a5fa', '#fb923c', '#34d399'];
      for (let i = 0; i < 16; i++) {
        const px = ((i * 43 - elapsedTime * 80) % sw + sw) % sw;
        const py = 18 + ((i * 23 + Math.sin(elapsedTime * 2 + i) * 14) % (sh - 36));
        storyCtx.fillStyle = colors[i % colors.length];
        storyCtx.beginPath();
        storyCtx.arc(px, py, 2.6, 0, Math.PI * 2);
        storyCtx.fill();
      }
    }

    // Floating Elemental Platform under the cat
    const levelForMood = act.mood === 'elements'
      ? (1 + (Math.floor(elapsedTime * 0.9) % 4) * 3)
      : (act.mood === 'storm' ? 1 : (act.mood === 'dawn' ? 10 : 1));
    const groundY = sh - 26;
    drawPlatform(storyCtx, {
      x: 44,
      y: groundY,
      w: sw - 88,
      h: 34,
      inverted: false,
      floating: true
    }, levelForMood, elapsedTime * 0.6);

    if (act.mood === 'hero') {
      drawCone(storyCtx, { x: sw - 118, y: groundY - 34, w: 28, h: 34, inverted: false }, 10, elapsedTime, 'wind');
    }

    // Live 3D Anatomical Cat
    const catSkin = getSkinById(saveData.selectedSkinId);
    const catObj = {
      x: 175,
      y: groundY - 18 + storyCat.yOffset,
      vy: storyCat.vy,
      radius: 18,
      onGround: storyCat.yOffset >= -0.5,
      invulnTimer: 0,
      trick: storyCat.trick,
      trickAngle: storyCat.trickAngle,
      trail: [],
      equipped: saveData.equippedItems
    };
    drawBird(storyCtx, catObj, catSkin, elapsedTime * 1.15, null, 1, groundY);

    // Interactive sparkles
    for (const sp of storyCat.sparks) {
      storyCtx.globalAlpha = Math.max(0, sp.life / 0.55);
      storyCtx.fillStyle = sp.color;
      storyCtx.beginPath();
      storyCtx.arc(sp.x, sp.y, 2.8, 0, Math.PI * 2);
      storyCtx.fill();
    }
    storyCtx.globalAlpha = 1;
  }

  function clearStoryTimers() {
    if (storyTypeTimer) {
      clearInterval(storyTypeTimer);
      storyTypeTimer = null;
    }
    if (storyAdvanceTimeout) {
      clearTimeout(storyAdvanceTimeout);
      storyAdvanceTimeout = null;
    }
  }

  function completeStoryTyping() {
    if (storyTypeTimer) {
      clearInterval(storyTypeTimer);
      storyTypeTimer = null;
    }
    storyTyping = false;
    for (const sp of storyCharSpans) {
      sp.classList.add('visible');
    }
    storyCharCursor = storyCharSpans.length;
    if (storySubPromptEl) {
      storySubPromptEl.textContent = storyActIdx === STORY_ACTS.length - 1
        ? '▾ Pronto para jogar!'
        : '▾ Toque para avançar';
    }
    if (storyChoicesEl) {
      storyChoicesEl.classList.add('ready');
    }
  }

  function renderStoryAct(idx) {
    clearStoryTimers();
    storyActIdx = Math.max(0, Math.min(STORY_ACTS.length - 1, idx));
    const act = STORY_ACTS[storyActIdx];

    if (storyChapterEl) storyChapterEl.textContent = act.chapter;
    if (storyTitleEl) storyTitleEl.textContent = act.title;
    if (storySpeakerEl) storySpeakerEl.textContent = act.speaker;
    if (storySceneEl) storySceneEl.setAttribute('data-mood', act.mood);

    // Build word-safe character spans so every letter transitions smoothly in Bold Arial without line-wrap jumps
    storyCharSpans = [];
    storyCharCursor = 0;
    if (storyParagraphEl) {
      storyParagraphEl.innerHTML = '';
      const words = [];
      let currentWord = [];
      for (const seg of act.segments) {
        const chars = Array.from(String(seg.text || '').normalize('NFC'));
        for (const ch of chars) {
          if (ch === ' ') {
            if (currentWord.length > 0) {
              words.push(currentWord);
              currentWord = [];
            }
          } else {
            currentWord.push({ ch, hl: Boolean(seg.hl) });
          }
        }
      }
      if (currentWord.length > 0) words.push(currentWord);

      words.forEach((wChars, wIdx) => {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'story-word';
        for (const item of wChars) {
          const chSpan = document.createElement('span');
          chSpan.className = item.hl ? 'story-char hl' : 'story-char';
          chSpan.textContent = item.ch;
          wordSpan.appendChild(chSpan);
          storyCharSpans.push(chSpan);
        }
        storyParagraphEl.appendChild(wordSpan);
        if (wIdx < words.length - 1) {
          storyParagraphEl.appendChild(document.createTextNode(' '));
        }
      });
    }

    // Render interactive dialogue choices
    if (storyChoicesEl) {
      storyChoicesEl.classList.remove('ready');
      storyChoicesEl.innerHTML = '';
      (act.choices || []).forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `story-choice-btn${choice.primary ? ' primary-choice' : ''}`;
        btn.textContent = choice.label;
        btn.addEventListener('click', () => {
          completeStoryTyping();
          triggerStoryCatAction(choice.trick || 'mortal');
          if (choice.stay) return;
          if (choice.start) {
            finishStory();
            return;
          }
          clearTimeout(storyAdvanceTimeout);
          storyAdvanceTimeout = setTimeout(() => {
            if (storyActIdx < STORY_ACTS.length - 1) {
              renderStoryAct(storyActIdx + 1);
            } else {
              finishStory();
            }
          }, 280);
        });
        storyChoicesEl.appendChild(btn);
      });
    }

    if (storyDotsEl) {
      storyDotsEl.innerHTML = STORY_ACTS
        .map((_, i) => `<span class="story-dot${i === storyActIdx ? ' active' : ''}"></span>`)
        .join('');
    }

    const isLast = storyActIdx === STORY_ACTS.length - 1;
    const hasSess = Boolean(Auth && Auth.getCurrentSession && Auth.getCurrentSession());
    if (btnStoryNext) {
      btnStoryNext.textContent = isLast
        ? (hasSess ? (storyAutoStartGame ? 'COMEÇAR A JOGAR ▶' : 'CONCLUIR ▶') : 'IR PARA LOGIN ▶')
        : 'PRÓXIMO ▶';
    }
    if (storySubPromptEl) {
      storySubPromptEl.textContent = '✨ Legenda em curso...';
    }

    storyTyping = true;
    storyTypeTimer = setInterval(() => {
      if (storyCharCursor < storyCharSpans.length) {
        const span = storyCharSpans[storyCharCursor];
        span.classList.add('visible');
        if (storyCharCursor % 3 === 0 && Audio.playTypeTick) {
          Audio.playTypeTick();
        }
        storyCharCursor += 1;
      } else {
        completeStoryTyping();
      }
    }, 26);
  }

  function startStoryIntro({ autoStartGame = true } = {}) {
    storyAutoStartGame = autoStartGame;
    storyCat.yOffset = 0;
    storyCat.vy = 0;
    storyCat.trick = null;
    storyCat.sparks = [];
    showScreen('story');
    renderStoryAct(0);
  }

  function advanceInteractiveStory(forceNextAct = false) {
    Audio.unlock();
    if (storyTyping && !forceNextAct) {
      completeStoryTyping();
      return;
    }
    completeStoryTyping();
    if (storyActIdx < STORY_ACTS.length - 1) {
      triggerStoryCatAction('mortal');
      renderStoryAct(storyActIdx + 1);
    } else {
      finishStory();
    }
  }

  function syncRealmHUD(lvl) {
    if (!hudRealm) return;
    let climateOv = null;
    
    const realm = getRealmByIdOrLevel(lvl, climateOv);
    hudRealm.textContent = realm.badge;
    hudRealm.style.background = realm.pillBg;
    hudRealm.style.borderColor = realm.pillBorder;
  }

  function applyPlatformFloatingState(plat, shouldFloat) {
    const surfY = getPlatSurfaceY(plat);
    plat.floating = shouldFloat;
    if (shouldFloat) {
      plat.h = 54;
      plat.y = plat.inverted ? surfY - 54 : surfY;
    } else {
      plat.h = plat.inverted ? Math.max(80, surfY) : Math.max(90, height - surfY + 40);
      plat.y = plat.inverted ? 0 : surfY;
    }
  }

  

  function formatCoinNumber(val) {
    return Math.max(0, Math.floor(val || 0)).toLocaleString('pt-BR');
  }

  function syncCoinsUI() {
    const txt = formatCoinNumber(saveData.coins);
    if (hudCoins) hudCoins.textContent = txt;
    if (menuCoins) menuCoins.textContent = txt;
    if (shopCoins) shopCoins.textContent = txt;
  }

  let shopTryOnItems = null;

  function getShopPreviewEquipped() {
    if (!shopTryOnItems) return saveData.equippedItems;
    return { ...saveData.equippedItems, ...shopTryOnItems };
  }

  function clearShopTryOn() {
    shopTryOnItems = null;
  }

  function updateEquippedSummary() {
    if (!shopEquippedSummary) return;
    const eq = getShopPreviewEquipped() || {};
    const tryingNames = [];
    if (shopTryOnItems) {
      for (const slot of ['head', 'face', 'feet', 'back', 'neck']) {
        const tryId = shopTryOnItems[slot];
        if (tryId && !saveData.ownedItems.includes(tryId)) {
          const meta = SHOP_ITEMS.find((it) => it.id === tryId);
          if (meta) tryingNames.push(`${meta.icon} ${meta.name}`);
        }
      }
    }
    if (tryingNames.length > 0) {
      shopEquippedSummary.textContent = `👁️ Experimentando: ${tryingNames.join(' • ')} (compre para ficar!)`;
      return;
    }
    const names = ['head', 'face', 'feet', 'back', 'neck']
      .map((slot) => SHOP_ITEMS.find((it) => it.id === eq[slot]))
      .filter(Boolean)
      .map((it) => `${it.icon} ${it.name}`);
    shopEquippedSummary.textContent = names.length > 0 ? names.join(' • ') : 'Gatinho Natural (Sem Roupa)';
  }

  function renderShop() {
    if (!shopItemsGrid) return;
    syncCoinsUI();
    updateEquippedSummary();
    shopItemsGrid.innerHTML = '';

    const list = SHOP_ITEMS.filter((it) => activeShopCategory === 'all' || it.slot === activeShopCategory);
    list.forEach((item) => {
      const owned = saveData.ownedItems.includes(item.id);
      const isEquipped = saveData.equippedItems[item.slot] === item.id;
      const isTrying = Boolean(!owned && shopTryOnItems && shopTryOnItems[item.slot] === item.id);
      const canAfford = saveData.coins >= item.price;
      const rInfo = RARITY_INFO[item.rarity] || { label: item.rarity };

      const card = document.createElement('div');
      card.className = `shop-card rarity-${item.rarity}${isEquipped ? ' equipped' : ''}`;

      let btnClass = 'expensive';
      let btnLabel = `🔒 ${COIN_SVG} ${formatCoinNumber(item.price)}`;
      if (isEquipped) {
        btnClass = 'active-equip';
        btnLabel = '✓ EQUIPADO (TIRAR)';
      } else if (owned) {
        btnClass = 'owned';
        btnLabel = 'EQUIPAR';
      } else if (canAfford) {
        btnClass = 'buyable';
        btnLabel = `COMPRAR • ${COIN_SVG} ${formatCoinNumber(item.price)}`;
      }

      const tryBtnHtml = !owned
        ? `<button type="button" class="shop-try-btn${isTrying ? ' active' : ''}">${isTrying ? '✖ TIRAR PRÉVIA' : '👁️ EXPERIMENTAR'}</button>`
        : '';

      card.innerHTML = `
        <div>
          <div class="shop-card-top">
            <span class="shop-item-icon">${item.icon}</span>
            <span class="rarity-tag ${item.rarity}">${rInfo.label}</span>
          </div>
          <div class="shop-item-name">${item.name}</div>
          <div class="shop-item-desc">${item.desc}</div>
        </div>
        <div class="shop-card-actions">
          ${tryBtnHtml}
          <button type="button" class="shop-buy-btn ${btnClass}">${btnLabel}</button>
        </div>
      `;

      const tryBtn = card.querySelector('.shop-try-btn');
      if (tryBtn) {
        tryBtn.addEventListener('click', () => {
          Audio.unlock();
          if (!shopTryOnItems) shopTryOnItems = {};
          if (shopTryOnItems[item.slot] === item.id) {
            delete shopTryOnItems[item.slot];
            if (Object.keys(shopTryOnItems).length === 0) shopTryOnItems = null;
          } else {
            shopTryOnItems[item.slot] = item.id;
            Audio.playLand();
          }
          renderShop();
        });
      }

      const actionBtn = card.querySelector('.shop-buy-btn');
      actionBtn.addEventListener('click', () => {
        Audio.unlock();
        if (isEquipped) {
          saveData.equippedItems[item.slot] = null;
          persistSave(true);
          renderShop();
          syncMenuUI();
          return;
        }
        if (owned) {
          saveData.equippedItems[item.slot] = item.id;
          if (shopTryOnItems) delete shopTryOnItems[item.slot];
          Audio.playLand();
          persistSave(true);
          renderShop();
          syncMenuUI();
          return;
        }
        if (saveData.coins >= item.price) {
          saveData.coins -= item.price;
          saveData.ownedItems.push(item.id);
          saveData.equippedItems[item.slot] = item.id;
          if (shopTryOnItems) delete shopTryOnItems[item.slot];
          Audio.playCoin();
          Profile.recordShopPurchase(item.id, item.price);
          persistSave(true);
          renderShop();
          syncMenuUI();
          showToast(`${item.icon} ITEM COMPRADO!`, `${item.name} equipado em todas as telas!`);
        } else {
          const diff = item.price - saveData.coins;
          Audio.playHit();
          showToast('{COIN} MOEDAS INSUFICIENTES', `Faltam ${formatCoinNumber(diff)} {COIN} para ${item.name}.`);
        }
      });

      shopItemsGrid.appendChild(card);
    });
  }

  function renderShopPreview() {
    if (!shopPreviewCtx || !shopPreviewCanvas) return;
    const pw = shopPreviewCanvas.width;
    const ph = shopPreviewCanvas.height;
    shopPreviewCtx.clearRect(0, 0, pw, ph);

    const previewBird = {
      x: pw * 0.5,
      y: ph - 26 - 18,
      vy: 0,
      radius: 18,
      onGround: true,
      invulnTimer: 0,
      introState: 'menu',
      menuPose: 'idle',
      squashX: 1.38,
      squashY: 1.38,
      yawAngle: shopCat.yawAngle,
      trick: null,
      trickAngle: 0,
      trail: [],
      equipped: getShopPreviewEquipped()
    };
    const previewSkin = getSkinById(saveData.selectedSkinId);
    drawBird(shopPreviewCtx, previewBird, previewSkin, elapsedTime, null, 1, ph - 24);
  }

  if (shopPreviewCanvas) {
    shopPreviewCanvas.addEventListener('pointerdown', (e) => {
      shopCat.dragging = true;
      shopCat.lastX = e.clientX;
    });
    window.addEventListener('pointermove', (e) => {
      if (!shopCat.dragging || shopCat.lastX === null) return;
      const dx = e.clientX - shopCat.lastX;
      shopCat.lastX = e.clientX;
      shopCat.targetYawAngle += dx * 0.024;
    });
    const endShopDrag = () => {
      shopCat.dragging = false;
      shopCat.lastX = null;
    };
    window.addEventListener('pointerup', endShopDrag);
    window.addEventListener('pointercancel', endShopDrag);
  }

  function syncMenuUI() {
    const sess = Auth ? Auth.getCurrentSession() : null;
    if (menuAccountEmail) {
      menuAccountEmail.textContent = sess ? `${sess.name || saveData.username || 'Jogador'} (${sess.email})` : 'Convidado';
    }
    if (!saveData.username && sess && sess.name) {
      saveData.username = sess.name;
    }
    usernameInput.value = saveData.username;
    p2UsernameInput.value = saveData.p2Username || 'Luigi';
    menuBestName.textContent = saveData.bestPlayer || (saveData.bestScore > 0 ? (saveData.username || '---') : '---');
    menuBestScore.textContent = saveData.bestScore;
    syncMuteUI();
    syncCoinsUI();
    renderSkinSelector();
    applyTrickButtonPositions();
    if (window.GameMetaUI) window.GameMetaUI.refresh();
  }

  function setMode(newMode) {
    mode = newMode;
    btnModeSingle.classList.toggle('active', mode === 'single');
    btnModeDual.classList.toggle('active', mode === 'dual');
    p2InputGroup.classList.toggle('hidden', mode === 'single');
    inputsGrid.classList.toggle('dual', mode === 'dual');
  }

  function finishRunIntroNow() {
    runIntroTimer = 0;
    runIntroGoPlayed = true;
    for (const p of players) {
      if (p) {
        p.introState = null;
        p.introTurn = 1;
      }
    }
    if (runIntroBanner) {
      runIntroBanner.classList.add('hidden');
      runIntroBanner.classList.remove('go');
    }
  }

  // Show screens
  function showScreen(screenName) {
    gameState = screenName;
    if (screenName !== 'shop') {
      clearShopTryOn();
    }
    if (screenName !== 'playing') {
      finishRunIntroNow();
      paused = false;
      pauseStartTime = 0;
      pauseScreen.classList.add('hidden');
      if (Audio && Audio.setPausedDucked) Audio.setPausedDucked(false);
      if (Audio && Audio.setMusicMood) Audio.setMusicMood('relax');
    }
    storyScreen.classList.toggle('hidden', screenName !== 'story');
    if (authScreen) authScreen.classList.toggle('hidden', screenName !== 'auth');
    menuScreen.classList.toggle('hidden', screenName !== 'menu');
    if (rankingScreen) rankingScreen.classList.toggle('hidden', screenName !== 'ranking');
    if (missionsScreen) missionsScreen.classList.toggle('hidden', screenName !== 'missions');
    if (shopScreen) shopScreen.classList.toggle('hidden', screenName !== 'shop');
    if (trickLayoutScreen) trickLayoutScreen.classList.toggle('hidden', screenName !== 'trickLayout');
    gameoverScreen.classList.toggle('hidden', screenName !== 'gameover');
    hud.classList.toggle('hidden', screenName !== 'playing');
    if (screenName === 'playing') {
      setTimeout(() => applyTrickButtonPositions(), 0);
    }
    if (window.GameMetaUI) window.GameMetaUI.onScreenChange(screenName);
  }

  function togglePause() {
    if (gameState !== 'playing') return;
    paused = !paused;
    if (Audio && Audio.setPausedDucked) Audio.setPausedDucked(paused);
    if (paused) {
      pauseStartTime = performance.now();
      activePointers.clear();
      for (const p of players) {
        p.holdingJump = false;
      }
      pauseScreen.classList.remove('hidden');
    } else {
      if (invertedMode && pauseStartTime > 0) {
        invertedEndTime += performance.now() - pauseStartTime;
      }
      pauseStartTime = 0;
      pauseScreen.classList.add('hidden');
    }
  }

  function formatToastRichText(str) {
    return escapeHtml(str).replace(/\{COIN\}/g, COIN_SVG);
  }

  function showToast(title, sub) {
    toastTitle.innerHTML = formatToastRichText(title);
    toastSub.innerHTML = formatToastRichText(sub);
    levelToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      levelToast.classList.add('hidden');
    }, 2800);
  }

  function showLevelToast(lvl, skin) {
    showToast(`NÍVEL ${lvl}!`, `Skin "${skin.name}" Desbloqueada! ${skin.emoji}`);
  }

  // World Generation (platforms become floating islands starting from Level 3)
  function createPlatform(x, surfaceY, w, inverted = false, customH = null) {
    const floating = currentLevel >= 3;
    const h = customH !== null
      ? customH
      : (floating ? 54 : (inverted ? Math.max(80, surfaceY) : Math.max(90, height - surfaceY + 40)));
    return {
      id: Math.random(),
      number: platformCount,
      x,
      y: inverted ? (floating ? surfaceY - h : 0) : surfaceY,
      w,
      h,
      inverted,
      floating,
      scoredBy: new Set()
    };
  }

  function getPlatSurfaceY(plat) {
    return plat.inverted ? plat.y + plat.h : plat.y;
  }

  function spawnNextPlatform() {
    const last = platforms[platforms.length - 1];
    platformCount += 1;
    const isIntro = platformCount < 15;
    const isInv = invertedMode;

    const gap = isIntro
      ? 55 + Math.random() * 40
      : Math.min(155, 70 + Math.random() * (45 + currentLevel * 6) + (isInv ? (invertedTier - 1) * 10 : 0));

    const platW = isIntro
      ? 210 + Math.random() * 60
      : Math.max(125, (250 - currentLevel * 10 - (isInv ? (invertedTier - 1) * 15 : 0)) + (Math.random() * 55 - 15));

    const lastSurface = getPlatSurfaceY(last);
    let nextSurface;

    if (isInv) {
      const minSurface = Math.max(85, height * 0.16);
      const maxSurface = Math.min(height - 190, height * 0.48);
      const maxDelta = invertedTier === 1 ? 60 : Math.min(95, 60 + (invertedTier - 1) * 15);
      const rawDelta = (Math.random() * 2 - 1) * maxDelta;
      nextSurface = Math.max(minSurface, Math.min(maxSurface, lastSurface + rawDelta));
    } else {
      const minSurface = Math.max(155, height * 0.38);
      const maxSurface = Math.min(height - 70, height * 0.82);
      const maxStepUp = isIntro ? 75 : 110;
      const maxStepDown = isIntro ? 85 : 130;
      const rawDelta = (Math.random() * 2 - 1) * (isIntro ? 80 : Math.min(125, height * 0.22));
      const deltaY = Math.max(-maxStepUp, Math.min(maxStepDown, rawDelta));
      nextSurface = Math.max(minSurface, Math.min(maxSurface, lastSurface + deltaY));
    }

    const nextX = last.x + last.w + gap;
    const plat = createPlatform(nextX, nextSurface, platW, isInv);
    platforms.push(plat);

    function spawnWildlifeEntities(placedCone, allowEagleHere) {
      // Beautiful catchable birds of varied species (convert to coins via auto paw swat during jumps!)
      if (birdCooldown > 0) birdCooldown -= 1;
      const birdSpawnProb = stretchType === 'sky_birds' ? 0.85 : (stretchType === 'cone_gauntlet' ? 0.68 : 0.58);
      if (!isInv && platformCount >= 3 && birdCooldown <= 0 && Math.random() < birdSpawnProb) {
        birdCooldown = stretchType === 'sky_birds' ? 1 : (2 + Math.floor(Math.random() * 2));
        const list = Array.isArray(BIRD_SPECIES) && BIRD_SPECIES.length > 0 ? BIRD_SPECIES : [];
        const roll = Math.random();
        let spIdx = Math.floor(Math.random() * Math.max(1, list.length - 1));
        if (roll > 0.84 && list.length >= 5) spIdx = 4; // Rarer +5 coin Oriole!
        const sp = list[spIdx] || { id: 'canary', name: 'Canário', coinValue: 2, body: '#facc15', belly: '#fef9c3', wing: '#d97706', crest: '#f59e0b', beak: '#ea580c', scale: 0.95, flapHz: 14 };
        const minFlyY = Math.max(92, Math.min(lastSurface, nextSurface) - 148);
        const maxFlyY = Math.max(minFlyY + 12, Math.min(lastSurface, nextSurface) - 56);
        const baseY = minFlyY + Math.random() * (maxFlyY - minFlyY);
        birds.push({
          kind: 'bird',
          species: sp,
          x: nextX + platW * (0.28 + Math.random() * 0.45),
          y: baseY,
          baseY,
          flySpeed: 28 + Math.random() * 34,
          waveHz: 2.2 + Math.random() * 1.4,
          amp: 10 + Math.random() * 8,
          phase: Math.random() * Math.PI * 2,
          caught: false
        });
      }

      // Hostile Eagle Predator (cruises high in sky, decides when to swoop down; never stacks on heavy cone stretches)
      let faunaBoost = false;
      
      if (eagleCooldown > 0) eagleCooldown -= 1;
      const lvl3Both = currentLevel === 3;
      const lvl5Eagles = currentLevel === 5;
      const eagleEligible = (allowEagleHere || faunaBoost || lvl3Both || lvl5Eagles) &&
        (!skipObstacles || faunaBoost) && !isInv && (platformCount >= 18 || faunaBoost || lvl3Both);
      if (eagleEligible && (eagleCooldown <= 0 || faunaBoost)) {
        eagleCooldown = faunaBoost ? 1 : (lvl5Eagles ? 3 + Math.floor(Math.random() * 2) : (lvl3Both ? 4 + Math.floor(Math.random() * 3) : 7 + Math.floor(Math.random() * 5)));
        eagleClearPlats = Math.max(eagleClearPlats, 2);
        const skyAnchor = Math.min(lastSurface, nextSurface);
        const highFlyY = Math.max(54, skyAnchor - (144 + Math.random() * 44));
        const diveTargetY = Math.max(90, nextSurface - (24 + Math.random() * 26));
        birds.push({
          kind: 'eagle',
          x: nextX + platW + 90,
          y: highFlyY,
          baseY: highFlyY,
          cruiseY: highFlyY,
          swoopLowY: diveTargetY,
          willSwoop: Math.random() < 0.85,
          swoopState: 'cruise',
          swoopTriggerDx: 175 + Math.random() * 115,
          swoopElapsed: 0,
          swoopDuration: 1.15,
          swoopVy: 0,
          dodgedByPlayer: false,
          flySpeed: 88 + Math.random() * 34,
          waveHz: 1.6,
          amp: 11,
          phase: Math.random() * Math.PI * 2,
          caught: false
        });
      }

      // Ground Serpents slithering on wide upright platforms without cones (cat jumps over!)
      const snakeProb = faunaBoost
        ? 0.88
        : (currentLevel === 9 ? 0.68 : (currentLevel === 3 ? 0.56 : (stretchType === 'rhythmic_hops' ? 0.48 : 0.36)));
      if ((!skipObstacles || faunaBoost) && !isInv && !placedCone && platW >= (faunaBoost ? 150 : 205) && Math.random() < snakeProb) {
        const margin = 30;
        const startLocalX = Math.max(margin, Math.min(platW - margin, platW * (0.45 + Math.random() * 0.30)));
        snakes.push({
          platId: plat.id,
          localX: startLocalX,
          x: nextX + startLocalX,
          y: nextSurface,
          dir: Math.random() < 0.5 ? -1 : 1,
          speed: 32 + Math.random() * 18,
          variant: Math.random() < 0.35 ? 'coral' : 'viper',
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    let conesRule = 'auto';
    

    // No obstacles until platform 15 (unless overridden in DEV testing mode)
    const skipObstacles = conesRule === 'off' || (conesRule === 'auto' && isIntro);
    if (skipObstacles) {
      if (Math.random() < 0.7) {
        const coinOffset = isInv ? 48 : -48;
        coins.push({
          x: last.x + last.w + gap * 0.5,
          y: (isInv ? Math.max(lastSurface, nextSurface) : Math.min(lastSurface, nextSurface)) + coinOffset,
          collected: false
        });
      }
      spawnWildlifeEntities(null, false);
      return;
    }

    // Dynamic segment pacing so phases evolve with distinct stretches instead of an endless static loop
    if (!isInv && stretchRemaining <= 0) {
      const rRoll = Math.random();
      const canEagleNow = platformCount >= 18 && eagleCooldown <= 0;
      if (canEagleNow && rRoll < 0.24) {
        stretchType = 'eagle_patrol';
        stretchRemaining = 3 + Math.floor(Math.random() * 2);
      } else if (rRoll < Math.min(0.64, 0.38 + (currentLevel - 1) * 0.045)) {
        stretchType = 'cone_gauntlet';
        stretchRemaining = 4 + Math.floor(Math.random() * 4);
      } else if (rRoll < 0.80) {
        stretchType = 'sky_birds';
        stretchRemaining = 3 + Math.floor(Math.random() * 3);
      } else if (currentLevel >= 2) {
        stretchType = 'rhythmic_hops';
        stretchRemaining = 4 + Math.floor(Math.random() * 3);
      } else {
        stretchType = 'balanced';
        stretchRemaining = 4 + Math.floor(Math.random() * 3);
      }
    } else if (!isInv) {
      stretchRemaining -= 1;
    }

    if (eagleClearPlats > 0) eagleClearPlats -= 1;

    // Decide Eagle patrol BEFORE placing obstacles so Cones + Eagles rarely overlap
    const wantsEagleThisPlat = !isInv && platformCount >= 18 && eagleCooldown <= 0 &&
      ((stretchType === 'eagle_patrol' && Math.random() < 0.72) || (stretchType !== 'cone_gauntlet' && Math.random() < 0.24));
    const nearActiveEagle = birds.some((b) => b.kind === 'eagle' && !b.caught && b.x > nextX - 340);
    const rareEagleConeAllowed = currentLevel >= 5 && platW >= 250 && Math.random() < 0.06;
    const blockConesForEagle = (wantsEagleThisPlat || eagleClearPlats > 0 || nearActiveEagle) && conesRule !== 'on' && !rareEagleConeAllowed;

    // Place obstacles ONLY where the jump is easy and there is enough space to charge
    const heightDiff = Math.abs(nextSurface - lastSurface);
    const easyTransition = conesRule === 'on' ? true : (heightDiff <= 55);
    const invConeBoost = isInv ? Math.min(0.28, (invertedTier - 1) * 0.1) : 0;
    const stretchConeBoost = stretchType === 'cone_gauntlet' ? 0.24 : (stretchType === 'sky_birds' ? -0.22 : 0);
    const coneChance = conesRule === 'on'
      ? 0.92
      : Math.max(0.18, Math.min(0.88, 0.38 + (currentLevel - 1) * 0.06 + invConeBoost + stretchConeBoost));
    const coneRoll = Math.random();
    let placedConeOnPlat = null;
    let placedAnyCone = false;

    if (!blockConesForEagle && easyTransition && platW >= (isInv && invertedTier >= 2 ? 190 : 225) && coneRoll < coneChance * 0.74) {
      const coneH = 38 + Math.random() * 18;
      const coneW = 34;
      const coneX = nextX + platW * 0.64; // >= 144px runway before obstacle
      placedConeOnPlat = { x: coneX, w: coneW, h: coneH };
      placedAnyCone = true;
      cones.push({
        x: coneX,
        y: isInv ? nextSurface : nextSurface - coneH,
        w: coneW,
        h: coneH,
        inverted: isInv
      });

      if (Math.random() < 0.75) {
        coins.push({
          x: coneX + coneW / 2,
          y: isInv ? nextSurface + coneH + 38 : nextSurface - coneH - 38,
          collected: false
        });
      }
    } else if (!blockConesForEagle && !isInv && easyTransition && gap <= 115 && coneRoll < coneChance) {
      const coneH = 40 + Math.random() * 14;
      const coneW = 34;
      const gapMidX = last.x + last.w + gap * 0.5 - coneW / 2;
      const ceilingY = Math.min(lastSurface, nextSurface) - 142 - coneH;
      if (ceilingY >= 64) {
        placedAnyCone = true;
        cones.push({
          x: gapMidX,
          y: ceilingY,
          w: coneW,
          h: coneH,
          inverted: true
        });
      }
      coins.push({
        x: gapMidX + coneW / 2,
        y: Math.min(lastSurface, nextSurface) - 46,
        collected: false
      });
    } else if (Math.random() < 0.68) {
      const coinOffset = isInv ? 48 : -48;
      coins.push({
        x: last.x + last.w + gap * 0.5,
        y: (isInv ? Math.max(lastSurface, nextSurface) : Math.min(lastSurface, nextSurface)) + coinOffset,
        collected: false
      });
    }

    spawnWildlifeEntities(placedConeOnPlat, wantsEagleThisPlat && !placedAnyCone);

    // Rare skill-based Heart spawn to restore a lost life (never easy, always possible)
    if (heartCooldown > 0) heartCooldown -= 1;
    const needsLife = players.some((pl) => pl.alive && pl.lives < pl.maxLives);
    if (needsLife && platformCount >= 16 && heartCooldown <= 0 && Math.random() < 0.35) {
      heartCooldown = 12;
      if (placedConeOnPlat) {
        // High-risk heart high above a cone
        hearts.push({
          x: placedConeOnPlat.x + placedConeOnPlat.w / 2,
          y: isInv
            ? Math.min(height - 55, nextSurface + placedConeOnPlat.h + 76)
            : Math.max(55, nextSurface - placedConeOnPlat.h - 76),
          collected: false
        });
      } else {
        // High-arc heart over the gap requiring ~80%+ charge
        hearts.push({
          x: last.x + last.w + gap * 0.5,
          y: isInv
            ? Math.min(height - 55, Math.max(lastSurface, nextSurface) + 112)
            : Math.max(55, Math.min(lastSurface, nextSurface) - 112),
          collected: false
        });
      }
    }
  }

  function getPlayerHomeX(p) {
    const idx = p ? p.index : 0;
    return mode === 'dual'
      ? Math.max(54, width * (idx === 0 ? 0.24 : 0.15))
      : Math.max(56, width * (width < 480 ? 0.20 : 0.24));
  }

  function createPlayer(index, name, skin) {
    const startPlat = platforms[0];
    const anchorX = getPlayerHomeX({ index });

    return {
      index,
      name,
      skin,
      x: anchorX,
      y: startPlat.y - 18,
      vy: 0,
      radius: 18,
      onGround: true,
      coyoteTimer: 0,
      holdingJump: false,
      holdAirTime: 0,
      charging: false,
      chargeTime: 0,
      chargeRatio: 0,
      trick: null,       // null | 'mortal' | 'spiral'
      queuedTrick: null, // queued while charging with Space+H / Space+J
      trickAngle: 0,
      trickCounted: false,
      lives: 3,
      maxLives: 3,
      invulnTimer: 0,
      pawSwipeTimer: 0,
      pawSwipeAimY: -6,
      introState: 'grooming',
      introTurn: 0,
      deathAnimTimer: 0,
      rig: CatAnim ? CatAnim.createRig() : null,
      trail: [],
      equipped: index === 0
        ? { ...saveData.equippedItems }
        : { head: 'cap_classic', face: null, feet: null, back: null, neck: null },
      platformsPassed: 0,
      coinsCollected: 0,
      heartsCollected: 0,
      score: 0,
      alive: true,
      deathReason: ''
    };
  }

  function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 170;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
        size: 3 + Math.random() * 4,
        color
      });
    }
  }

  // Start / Reset Game
  function startGame() {
    Audio.unlock();
    paused = false;
    pauseStartTime = 0;
    if (pauseScreen) pauseScreen.classList.add('hidden');
    setMenuVamoVisible(false);
    if (AnimalAnim) AnimalAnim.clearCatchVisuals();

    const p1Name = (usernameInput.value || '').trim() || 'Jogador 1';
    const p2Name = (p2UsernameInput.value || '').trim() || 'Jogador 2';
    saveData.username = p1Name;
    saveData.p2Username = p2Name;
    persistSave(true);

    scrollX = 0;
    resetSkyPhase(0);
    currentLevel = 1;
    platformCount = 1;
    runActiveDurationSec = 0;
    runCoinsCollected = 0;
    runEndedThisMatch = false;
    runIntroTimer = 3.05;
    runIntroGoPlayed = false;
    
    scrollSpeed = 155;
    invertedMode = false;
    invertedTimer = 0;
    invertedEndTime = 0;
    invertedTier = 0;
    lastInvertedTriggerLevel = 0;
    if (Audio && Audio.setMusicMood) Audio.setMusicMood('relax');
    if (Audio && Audio.setPausedDucked) Audio.setPausedDucked(false);
    hudInverted.classList.add('hidden');
    if (hud) hud.classList.remove('inverted-hud');
    
    platforms = [];
    cones = [];
    coins = [];
    hearts = [];
    heartCooldown = 0;
    birds = [];
    snakes = [];
    floatingPopups = [];
    birdCooldown = 0;
    eagleCooldown = 0;
    eagleClearPlats = 0;
    stretchType = 'balanced';
    stretchRemaining = 0;
    particles = [];
    brokenHearts = [];
    activePointers.clear();

    if (runIntroBanner) {
      runIntroBanner.textContent = '🐾 Preparando...';
      runIntroBanner.classList.remove('hidden', 'go');
    }

    // Starting extra-wide safe platform so player has plenty of space to charge the first jump
    const startY = Math.min(height - 90, Math.max(220, height * 0.68));
    platforms.push(createPlatform(10, startY, Math.max(380, width * 0.68)));
    while (platforms[platforms.length - 1].x < width + 500) {
      spawnNextPlatform();
    }

    const p1Skin = getSkinById(saveData.selectedSkinId);
    const p2Skin = SKINS[1]; // Luigi for Player 2

    players = [createPlayer(0, p1Name, p1Skin)];
    if (mode === 'dual') {
      players.push(createPlayer(1, p2Name, p2Skin));
    }

    // Update HUD
    hudP1Name.textContent = p1Name;
    hudP1Score.textContent = '0';
    hudLevel.textContent = 'NÍVEL 1';
    syncRealmHUD(1);
    syncCoinsUI();
    hudBest.textContent = saveData.bestScore;

    if (mode === 'dual') {
      hudP2Card.classList.remove('hidden');
      hudP2Name.textContent = p2Name;
      hudP2Score.textContent = '0';
      hintSingle.classList.add('hidden');
      hintDual.classList.remove('hidden');
      hintP1Name.textContent = p1Name;
      hintP2Name.textContent = p2Name;
    } else {
      hudP2Card.classList.add('hidden');
      hintSingle.classList.remove('hidden');
      hintDual.classList.add('hidden');
    }
    if (hintSingle) hintSingle.classList.remove('hint-faded');
    if (hintDual) hintDual.classList.remove('hint-faded');
    if (hintFadeTimer) clearTimeout(hintFadeTimer);
    hintFadeTimer = setTimeout(() => {
      if (hintSingle) hintSingle.classList.add('hint-faded');
      if (hintDual) hintDual.classList.add('hint-faded');
    }, 5000);
    syncLivesHUD();

    showScreen('playing');
    if (Bus) {
      const startRealm = getRealmForLevel(1);
      Bus.emit(Bus.EVENTS.RUN_STARTED, {
        mode,
        level: 1,
        realmId: startRealm.id,
        skinId: p1Skin.id,
        timestamp: Date.now()
      });
      Bus.emit(Bus.EVENTS.REALM_ENTERED, {
        realmId: startRealm.id,
        realmName: startRealm.name,
        level: 1
      });
    }
  }

  // Instant Jump + Hold-to-Sustain-Air-Time Controls
  function beginJump(playerIndex, trickType = null) {
    if (gameState !== 'playing' || runIntroTimer > 0) return;
    const p = players[playerIndex];
    if (!p || !p.alive) return;

    if (p.onGround || p.coyoteTimer > 0) {
      const gravDir = invertedMode ? -1 : 1;
      p.vy = -gravDir * INITIAL_JUMP_VY;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.holdingJump = true;
      p.holdAirTime = 0;
      if (trickType) {
        p.trick = trickType;
        p.trickAngle = 0;
        p.trickCounted = false;
      }
      if (CatAnim && p.rig) CatAnim.notifyJump(p.rig);
      Audio.playJump(0.5);
      spawnParticles(p.x, p.y + gravDir * p.radius, p.skin.trailColor, 6);
    } else if (trickType && p.trick !== trickType) {
      p.trick = trickType;
      p.trickAngle = 0;
      p.trickCounted = false;
      spawnParticles(p.x, p.y, trickType === 'mortal' ? '#fde047' : '#38bdf8', 8);
    }
  }

  function endJumpHold(playerIndex) {
    const p = players[playerIndex];
    if (!p) return;
    p.holdingJump = false;
  }

  // Pointer Events (unified touch & mouse, multi-touch safe via pointerId)
  canvas.addEventListener('pointerdown', (e) => {
    if (gameState !== 'playing') return;
    e.preventDefault();
    Audio.unlock();
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}

    let pIdx = 0;
    if (mode === 'dual') {
      pIdx = e.clientX < width / 2 ? 0 : 1;
    }
    activePointers.set(e.pointerId, pIdx);
    beginJump(pIdx);
  }, { passive: false });

  function handlePointerEnd(e) {
    if (!activePointers.has(e.pointerId)) return;
    const pIdx = activePointers.get(e.pointerId);
    activePointers.delete(e.pointerId);
    endJumpHold(pIdx);
  }

  canvas.addEventListener('pointerup', handlePointerEnd);
  canvas.addEventListener('pointercancel', handlePointerEnd);

  // Prevent iOS/Android context menu & release stuck touches/keys on focus change
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  ['pointerdown', 'touchstart', 'keydown'].forEach((ev) => {
    window.addEventListener(ev, () => Audio.unlock(), { passive: true, capture: true });
  });
  function releaseAllInputs() {
    activePointers.clear();
    if (typeof pressedKeys !== 'undefined' && pressedKeys) pressedKeys.clear();
    for (const p of players) p.holdingJump = false;
  }
  window.addEventListener('blur', releaseAllInputs);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) releaseAllInputs();
  });

  function triggerTrick(playerIndex, trickType) {
    beginJump(playerIndex, trickType);
  }

  // Keyboard Controls for Desktop
  const pressedKeys = new Set();
  window.addEventListener('keydown', (e) => {
    if (gameState === 'story' && (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') && !e.repeat) {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
      e.preventDefault();
      advanceInteractiveStory(false);
      return;
    }
    if (gameState !== 'playing') return;
    if (e.code === 'KeyP' && !e.repeat) {
      e.preventDefault();
      togglePause();
      return;
    }
    if (paused) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
        document.activeElement.blur();
      }
    }
    if (pressedKeys.has(e.code)) return;

    // Cat tricks: H (Mortal) and J (Spiral) jump & spin independently of Space
    if (e.code === 'KeyH') {
      e.preventDefault();
      pressedKeys.add(e.code);
      Audio.unlock();
      triggerTrick(0, 'mortal');
      return;
    }
    if (e.code === 'KeyJ') {
      e.preventDefault();
      pressedKeys.add(e.code);
      Audio.unlock();
      triggerTrick(0, 'spiral');
      return;
    }

    if (mode === 'single' && (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')) {
      e.preventDefault();
      pressedKeys.add(e.code);
      Audio.unlock();
      beginJump(0);
    } else if (mode === 'dual') {
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'KeyA') {
        e.preventDefault();
        pressedKeys.add(e.code);
        Audio.unlock();
        beginJump(0);
      } else if (e.code === 'ArrowUp' || e.code === 'Enter' || e.code === 'KeyL') {
        e.preventDefault();
        pressedKeys.add(e.code);
        Audio.unlock();
        beginJump(1);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (!pressedKeys.has(e.code)) return;
    pressedKeys.delete(e.code);

    if (e.code === 'KeyH' || e.code === 'KeyJ') {
      const anyP1HoldKey = mode === 'single'
        ? (pressedKeys.has('Space') || pressedKeys.has('ArrowUp') || pressedKeys.has('KeyW') || pressedKeys.has('KeyH') || pressedKeys.has('KeyJ'))
        : (pressedKeys.has('Space') || pressedKeys.has('KeyW') || pressedKeys.has('KeyA') || pressedKeys.has('KeyH') || pressedKeys.has('KeyJ'));
      if (!anyP1HoldKey) endJumpHold(0);
      return;
    }

    if (mode === 'single' && (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')) {
      const anyP1HoldKey = pressedKeys.has('Space') || pressedKeys.has('ArrowUp') || pressedKeys.has('KeyW') || pressedKeys.has('KeyH') || pressedKeys.has('KeyJ');
      if (!anyP1HoldKey) endJumpHold(0);
    } else if (mode === 'dual') {
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'KeyA') {
        const anyP1HoldKey = pressedKeys.has('Space') || pressedKeys.has('KeyW') || pressedKeys.has('KeyA') || pressedKeys.has('KeyH') || pressedKeys.has('KeyJ');
        if (!anyP1HoldKey) endJumpHold(0);
      } else if (e.code === 'ArrowUp' || e.code === 'Enter' || e.code === 'KeyL') {
        endJumpHold(1);
      }
    }
  });

  // Collision helper: Circle vs Triangle/Cone (green pipe top on inverted cones is 100% safe to touch/land on)
  function hitsCone(bird, cone) {
    const pad = 4;
    const bx = bird.x;
    const by = bird.y;
    const br = Math.max(8, bird.radius - pad);
    const baseH = Math.min(16, cone.h * 0.25);

    if (cone.inverted) {
      // Only the pointed orange/white section below the green pipe collar is hazardous
      const hazardTop = cone.y + baseH + 3;
      if (by < hazardTop - 2) return false;
      if (bx + br < cone.x || bx - br > cone.x + cone.w ||
          by + br < hazardTop || by - br > cone.y + cone.h) {
        return false;
      }
      const relY = (cone.y + cone.h - by) / Math.max(1, cone.h - baseH);
      const clampedRel = Math.max(0.08, Math.min(1, relY));
      const halfWidthAtY = (cone.w * 0.48) * clampedRel;
      const centerX = cone.x + cone.w / 2;
      return Math.abs(bx - centerX) < halfWidthAtY + br * 0.72;
    }

    // Normal ground cone
    if (bx + br < cone.x || bx - br > cone.x + cone.w ||
        by + br < cone.y || by - br > cone.y + cone.h) {
      return false;
    }

    const relY = (by - cone.y) / cone.h;
    const clampedRel = Math.max(0.08, Math.min(1, relY));
    const halfWidthAtY = (cone.w * 0.48) * clampedRel;
    const centerX = cone.x + cone.w / 2;

    return Math.abs(bx - centerX) < halfWidthAtY + br * 0.72;
  }

  function formatLives(lives, maxLives) {
    let html = '';
    for (let i = 0; i < maxLives; i++) {
      const full = i < lives;
      const fill = full ? '#f43f5e' : 'rgba(255,255,255,0.22)';
      const stroke = full ? '#ffe4e6' : 'rgba(255,255,255,0.35)';
      html += `<svg width="13" height="12" viewBox="0 0 16 15" aria-hidden="true"><path d="M8 14s-6.5-4.3-6.5-8.7C1.5 2.7 3.6 1 5.6 1 6.9 1 7.6 1.7 8 2.4 8.4 1.7 9.1 1 10.4 1 12.4 1 14.5 2.7 14.5 5.3 14.5 9.7 8 14 8 14z" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/></svg>`;
    }
    html += `<span class="lives-count">${Math.max(0, lives)}/${maxLives}</span>`;
    return html;
  }

  function syncLivesHUD() {
    if (players[0]) hudP1Lives.innerHTML = formatLives(players[0].lives, players[0].maxLives);
    if (players[1]) hudP2Lives.innerHTML = formatLives(players[1].lives, players[1].maxLives);
  }

  function rescuePlayerToPlatform(p) {
    // Never shift or modify existing platforms/scenery!
    const gravDir = invertedMode ? -1 : 1;
    const underPlat = platforms.find((pl) => pl.x <= p.x + 12 && pl.x + pl.w >= p.x - 12);

    if (underPlat) {
      const surfY = getPlatSurfaceY(underPlat);
      p.y = surfY - gravDir * (p.radius + 4);
      p.vy = -gravDir * 180;
      p.onGround = false;
      p.coyoteTimer = 0.1;
      return;
    }

    // Over a gap: lift cat into a safe invulnerable arc toward the next untouched platform
    const nextPlat = platforms.find((pl) => pl.x + pl.w > p.x) || platforms[0];
    const refSurf = nextPlat
      ? getPlatSurfaceY(nextPlat)
      : (invertedMode ? Math.max(100, height * 0.28) : Math.min(height - 90, height * 0.68));
    p.y = refSurf - gravDir * (p.radius + 44);
    p.vy = -gravDir * 340;
    p.onGround = false;
    p.holdingJump = false;
    p.coyoteTimer = 0;
  }

  function handlePlayerDamage(p, reason, forceRescue = false, dmgVariant = 'cone') {
    if (!p.alive) return;
    
    if (p.invulnTimer > 0 && !forceRescue) return;

    if (CatAnim && p.rig) CatAnim.notifyDamage(p.rig, dmgVariant);

    if (p.lives > 1) {
      p.lives -= 1;
      p.invulnTimer = 1.7;
      p.charging = false;
      p.trick = null;
      p.trickAngle = 0;
      p.trickCounted = false;
      Audio.playHit();
      spawnParticles(p.x, p.y, '#f43f5e', 14);
      spawnBrokenHeart(p.x, p.y - p.radius - 10);
      syncLivesHUD();
      if (Bus) {
        Bus.emit(Bus.EVENTS.PLAYER_DAMAGED, {
          playerIndex: p.index,
          reason,
          livesRemaining: p.lives,
          level: currentLevel,
          inverted: invertedMode
        });
      }
      if (forceRescue) {
        rescuePlayerToPlatform(p);
      }
      return;
    }

    p.lives = 0;
    syncLivesHUD();
    eliminatePlayer(p, reason);
  }

  function eliminatePlayer(p, reason) {
    if (!p.alive) return;
    p.alive = false;
    p.deathAnimTimer = 0.65;
    p.charging = false;
    p.trick = null;
    p.trickCounted = false;
    p.deathReason = reason;
    Audio.playHit();
    spawnParticles(p.x, p.y, '#ef4444', 18);
    if (Bus) {
      Bus.emit(Bus.EVENTS.PLAYER_DIED, {
        playerIndex: p.index,
        reason,
        finalScore: p.score,
        platformsPassed: p.platformsPassed,
        level: currentLevel,
        inverted: invertedMode
      });
    }

    // Check if all players are out
    if (players.every((pl) => !pl.alive)) {
      triggerGameOver();
    }
  }

  function finalizeAbortedRun() {
    if (runEndedThisMatch || !players || players.length === 0) return;
    runEndedThisMatch = true;
    const p1 = players[0];
    const p2 = players[1];
    const topRunScore = p2 ? Math.max(p1.score, p2.score) : p1.score;

    if (p1.score > saveData.bestScore) {
      saveData.bestScore = p1.score;
      saveData.bestPlayer = p1.name;
    }

    if (Bus) {
      const topPlatforms = p2 ? Math.max(p1.platformsPassed, p2.platformsPassed) : p1.platformsPassed;
      Bus.emit(Bus.EVENTS.RUN_ENDED, {
        mode,
        endReason: 'abandoned',
        durationSec: runActiveDurationSec,
        p1Score: p1.score,
        p2Score: p2 ? p2.score : null,
        p1PlatformsPassed: p1.platformsPassed,
        p1CoinsCollected: p1.coinsCollected || 0,
        p1HeartsCollected: p1.heartsCollected || 0,
        topRunScore,
        platformsPassed: topPlatforms,
        coinsCollected: p1.coinsCollected || 0,
        levelReached: currentLevel,
        isNewRecord: false
      });
    }

    let isDevRun = false;
    
    persistSave(true, isDevRun);
  }

  function triggerGameOver() {
    if (runEndedThisMatch) return;
    runEndedThisMatch = true;
    Audio.playGameOver();

    const p1 = players[0];
    const p2 = players[1];
    const topRunScore = p2 ? Math.max(p1.score, p2.score) : p1.score;
    const topRunName = p2 && p2.score > p1.score ? p2.name : p1.name;

    let isNewRecord = false;
    // Account record strictly reflects Player 1 (Account Owner) so Player 2 never alters P1's permanent account record
    if (p1.score > saveData.bestScore) {
      saveData.bestScore = p1.score;
      saveData.bestPlayer = p1.name;
      isNewRecord = true;
    }

    if (Bus) {
      const topPlatforms = p2 ? Math.max(p1.platformsPassed, p2.platformsPassed) : p1.platformsPassed;
      Bus.emit(Bus.EVENTS.RUN_ENDED, {
        mode,
        endReason: 'normal',
        durationSec: runActiveDurationSec,
        p1Score: p1.score,
        p2Score: p2 ? p2.score : null,
        p1PlatformsPassed: p1.platformsPassed,
        p1CoinsCollected: p1.coinsCollected || runCoinsCollected,
        p1HeartsCollected: p1.heartsCollected || 0,
        topRunScore,
        platformsPassed: topPlatforms,
        coinsCollected: runCoinsCollected,
        levelReached: currentLevel,
        isNewRecord
      });
    }

    let isDevRun = false;
    
    persistSave(true, isDevRun);

    if (mode === 'dual' && p2) {
      goBadge.textContent = 'FIM DA DISPUTA!';
      if (p1.score > p2.score) {
        goReason.textContent = `${p1.name} VENCEU! 🏆`;
      } else if (p2.score > p1.score) {
        goReason.textContent = `${p2.name} VENCEU! 🏆`;
      } else {
        goReason.textContent = 'EMPATE ÉPICO!';
      }
      goP1Label.textContent = `${p1.name}:`;
      goP1Score.textContent = p1.score;
      goP2Row.classList.remove('hidden');
      goP2Label.textContent = `${p2.name}:`;
      goP2Score.textContent = p2.score;
    } else {
      goBadge.textContent = 'GAME OVER!';
      goReason.textContent = p1.deathReason || 'VOCÊ CAIU!';
      goP1Label.textContent = `${p1.name}:`;
      goP1Score.textContent = p1.score;
      goP2Row.classList.add('hidden');
    }

    if (goRunCoins) {
      goRunCoins.innerHTML = `+${runCoinsCollected} ${COIN_SVG} (Total: ${formatCoinNumber(saveData.coins)} ${COIN_SVG})`;
    }
    goBestScore.textContent = `${saveData.bestScore} (${saveData.bestPlayer})`;
    goNewRecord.classList.toggle('hidden', !isNewRecord);

    showScreen('gameover');
  }

  // Comemoração breve de fogos a cada 10 níveis (overlay leve, não bloqueia o jogo)
  const milestoneFx = { sparks: [], bursts: 0, nextBurst: 0, label: '', labelTimer: 0 };
  function triggerMilestoneFireworks(lvl) {
    milestoneFx.bursts = 5;
    milestoneFx.nextBurst = 0;
    milestoneFx.label = `🎆 ${lvl} NÍVEIS! 🎆`;
    milestoneFx.labelTimer = 2.2;
  }
  function updateMilestoneFireworks(dt) {
    if (milestoneFx.labelTimer > 0) milestoneFx.labelTimer = Math.max(0, milestoneFx.labelTimer - dt);
    if (milestoneFx.bursts > 0) {
      milestoneFx.nextBurst -= dt;
      if (milestoneFx.nextBurst <= 0) {
        milestoneFx.bursts--;
        milestoneFx.nextBurst = 0.32;
        const cx = width * (0.3 + Math.random() * 0.55);
        const cy = height * (0.12 + Math.random() * 0.2);
        const hue = Math.floor(Math.random() * 360);
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          const sp = 90 + Math.random() * 70;
          milestoneFx.sparks.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, hue: hue + Math.random() * 30 });
        }
      }
    }
    for (let i = milestoneFx.sparks.length - 1; i >= 0; i--) {
      const s = milestoneFx.sparks[i];
      s.vy += 70 * dt;
      s.vx *= 0.985;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 0.85;
      if (s.life <= 0) milestoneFx.sparks.splice(i, 1);
    }
  }
  function renderMilestoneFireworks() {
    if (!milestoneFx.sparks.length && milestoneFx.labelTimer <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of milestoneFx.sparks) {
      ctx.globalAlpha = Math.max(0, s.life) * 0.85;
      ctx.fillStyle = `hsl(${s.hue}, 95%, 62%)`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 1.4 + s.life * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (milestoneFx.labelTimer > 0) {
      const a = Math.min(1, milestoneFx.labelTimer / 0.4, (2.2 - milestoneFx.labelTimer) / 0.3);
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.font = 'bold 22px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.fillStyle = '#fde047';
      const ly = height * 0.3;
      ctx.strokeText(milestoneFx.label, width / 2, ly);
      ctx.fillText(milestoneFx.label, width / 2, ly);
      ctx.restore();
    }
  }

  function updateLevelProgress(maxPlatformsPassed) {
    const newLvl = getLevelForPlatforms(maxPlatformsPassed);
    if (newLvl > currentLevel) {
      const prevLevel = currentLevel;
      const prevRealm = getRealmForLevel(currentLevel);
      currentLevel = newLvl;
      if (Math.floor(newLvl / 10) > Math.floor(prevLevel / 10)) {
        triggerMilestoneFireworks(Math.floor(newLvl / 10) * 10);
      }
      const newRealm = getRealmForLevel(currentLevel);

      if (Bus) {
        Bus.emit(Bus.EVENTS.LEVEL_CHANGED, {
          previousLevel: prevLevel,
          newLevel: currentLevel,
          platformsPassed: maxPlatformsPassed,
          realmId: newRealm.id
        });
        if (newRealm.id !== prevRealm.id) {
          Bus.emit(Bus.EVENTS.REALM_ENTERED, {
            realmId: newRealm.id,
            realmName: newRealm.name,
            level: currentLevel
          });
        }
      }

      if (currentLevel >= 3) {
        const anchorX = players[0] ? players[0].x : width * 0.24;
        for (const pl of platforms) {
          if (pl.x > anchorX + 30) {
            applyPlatformFloatingState(pl, true);
          }
        }
      }

      if (!invertedMode) {
        scrollSpeed = Math.min(255, 155 + (currentLevel - 1) * 14);
      }
      hudLevel.textContent = `NÍVEL ${currentLevel}`;
      
      syncRealmHUD(currentLevel);
      Audio.playLevelUp();

      const newSkin = getSkinForLevel(currentLevel);
      const p1ReachedLvl = players[0] ? getLevelForPlatforms(players[0].platformsPassed) : currentLevel;
      if (p1ReachedLvl > saveData.unlockedLevel) {
        const unlockedSkin = getSkinForLevel(p1ReachedLvl);
        saveData.unlockedLevel = Math.min(SKINS.length, p1ReachedLvl);
        saveData.selectedSkinId = unlockedSkin.id;
        persistSave();
      }

      // Evolve P1 skin automatically on level up
      if (players[0]) {
        players[0].skin = newSkin;
        spawnParticles(players[0].x, players[0].y, '#fde047', 18);
      }

      // Every 3 levels (Level 3, 6, 9, 12...), activate Inverted Gravity Special Mode!
      if (!invertedMode && currentLevel % 3 === 0 && currentLevel > lastInvertedTriggerLevel) {
        lastInvertedTriggerLevel = currentLevel;
        activateInvertedMode();
        return;
      }

      if (!invertedMode) {
        if (newRealm.id !== prevRealm.id) {
          showToast(`NOVO REINO: ${newRealm.badge}!`, `Nível ${currentLevel} — O chão agora é de ${newRealm.name}!`);
        } else {
          showLevelToast(currentLevel, newSkin);
        }
      }
    }
  }

  function getInvertedGravityScale() {
    if (!invertedMode) return 1;
    if (invertedTier >= 4) return 1.18;
    if (invertedTier === 3) return 1.08;
    return 1;
  }

  function getEffectiveScrollSpeed() {
    const mobileScale = width < 480 ? 0.86 : 1;
    const base = !invertedMode
      ? scrollSpeed
      : Math.min(320, scrollSpeed + (invertedTier - 1) * 28);
    return base * mobileScale;
  }

  function activateInvertedMode() {
    invertedMode = true;
    invertedTier += 1;
    invertedTimer = 20.0;
    invertedEndTime = performance.now() + 20000;

    hudInverted.classList.remove('hidden');
    hudInverted.innerHTML = `🌀 INV #${invertedTier}: <span id="hud-inverted-time">20.0</span>s`;
    if (hud) hud.classList.add('inverted-hud');
    
    Audio.playLevelUp();
    if (Audio && Audio.setMusicMood) Audio.setMusicMood('tense');
    if (Bus) {
      Bus.emit(Bus.EVENTS.INVERTED_STARTED, {
        tier: invertedTier,
        level: currentLevel,
        durationSec: 20
      });
    }

    const tierLabel = invertedTier === 1
      ? 'Gravidade invertida! Sobreviva 20s!'
      : invertedTier === 2
        ? 'TURBO! Mais velocidade e cones! (20s)'
        : invertedTier === 3
          ? 'EXTREMO! Gravidade mais forte + Turbo! (20s)'
          : `PESADELO #${invertedTier}! Velocidade máxima! (20s)`;
    showToast(`🌀 MODO INVERTIDO #${invertedTier}!`, tierLabel);

    // Clear ahead cones and rebuild ahead platforms as ceiling platforms above all alive players
    const anchorX = players[0] ? players[0].x : width * 0.24;
    const minPlayerY = players.reduce((minY, p) => (p.alive ? Math.min(minY, p.y) : minY), height * 0.5);
    cones = cones.filter((c) => c.x + c.w < anchorX - 20);
    hearts = hearts.filter((h) => h.x < anchorX - 20);
    birds = birds.filter((b) => b.x < anchorX - 30);
    snakes = [];
    platforms = [];

    const safeBottomY = Math.max(95, Math.min(height * 0.30, minPlayerY - 48));
    platformCount += 1;
    platforms.push(createPlatform(Math.max(10, anchorX - 90), safeBottomY, Math.max(340, width * 0.58), true));
    while (platforms[platforms.length - 1].x < width + 450) {
      spawnNextPlatform();
    }

    for (const p of players) {
      if (!p.alive) {
        if (p.deathAnimTimer > 0) {
          p.deathAnimTimer = Math.max(0, p.deathAnimTimer - dt);
          if (CatAnim && p.rig) {
            CatAnim.updatePlayerRig(p, dt, elapsedTime, { gravityDir: gravDir, groundDist: 999, birds, snakes });
          }
        }
        continue;
      }
      p.onGround = false;
      p.charging = false;
      p.vy = -360;
    }
  }

  function deactivateInvertedMode() {
    invertedMode = false;
    invertedTimer = 0;
    invertedEndTime = 0;
    scrollSpeed = Math.min(255, 155 + (currentLevel - 1) * 14);
    hudInverted.classList.add('hidden');
    if (hud) hud.classList.remove('inverted-hud');
    
    Audio.playLevelUp();
    if (Audio && Audio.setMusicMood) Audio.setMusicMood('relax');
    showToast(`✅ MODO NORMAL!`, `Você sobreviveu ao Invertido #${invertedTier}!`);
    if (Bus) {
      Bus.emit(Bus.EVENTS.INVERTED_ENDED, {
        tier: invertedTier,
        level: currentLevel,
        survived: true,
        p1Alive: Boolean(players[0] && players[0].alive)
      });
    }

    const anchorX = players[0] ? players[0].x : width * 0.24;
    const maxPlayerY = players.reduce((maxY, p) => (p.alive ? Math.max(maxY, p.y) : maxY), height * 0.5);
    cones = cones.filter((c) => c.x + c.w < anchorX - 20);
    hearts = hearts.filter((h) => h.x < anchorX - 20);
    birds = birds.filter((b) => b.x < anchorX - 30);
    snakes = [];
    platforms = [];

    const safeTopY = Math.min(height - 75, Math.max(height * 0.68, maxPlayerY + 48));
    platformCount += 1;
    platforms.push(createPlatform(Math.max(10, anchorX - 90), safeTopY, Math.max(360, width * 0.62), false));
    while (platforms[platforms.length - 1].x < width + 450) {
      spawnNextPlatform();
    }

    for (const p of players) {
      if (!p.alive) {
        if (p.deathAnimTimer > 0) {
          p.deathAnimTimer = Math.max(0, p.deathAnimTimer - dt);
          if (CatAnim && p.rig) {
            CatAnim.updatePlayerRig(p, dt, elapsedTime, { gravityDir: gravDir, groundDist: 999, birds, snakes });
          }
        }
        continue;
      }
      p.onGround = false;
      p.charging = false;
      p.vy = 180;
    }
  }

  // Main Update Step
  function update(dt) {
    if (document.hidden) {
      if (CatAnim) CatAnim.updateQuality(dt, true);
      return;
    }
    elapsedTime += dt;
    if (CatAnim) CatAnim.updateQuality(dt, false);

    if (gameState !== 'playing') {
      if (gameState === 'story') {
        updateStoryScene(dt);
      } else if (gameState === 'menu') {
        updateMenuCat(dt);
      } else if (gameState === 'shop') {
        shopCat.yawAngle += (shopCat.targetYawAngle - shopCat.yawAngle) * Math.min(1, dt * 18);
      }
      // Gentle background scroll on menu
      scrollX += 45 * dt;
      return;
    }
    if (paused) {
      return;
    }

    // Front-facing cat grooming -> smooth 3D front-to-side turn -> "VAMOS LÁ!" -> full speed run
    if (runIntroTimer > 0) {
      runIntroTimer = Math.max(0, runIntroTimer - dt);
      const isGo = runIntroTimer <= 0.55;
      const isTurning = !isGo && runIntroTimer <= 1.75;
      const turnProgress = isTurning ? (1.75 - runIntroTimer) / 1.20 : (isGo ? 1 : 0);
      for (const p of players) {
        p.introState = runIntroTimer <= 0 ? null : (isGo ? 'go' : (isTurning ? 'turning' : 'grooming'));
        p.introTurn = turnProgress;
      }
      if (isGo && !runIntroGoPlayed) {
        runIntroGoPlayed = true;
        Audio.playReady();
        if (runIntroBanner) {
          runIntroBanner.textContent = '⚡ VAMOS LÁ!';
          runIntroBanner.classList.add('go');
        }
      }
      if (runIntroTimer <= 0) {
        finishRunIntroNow();
      }
      return;
    }

    runActiveDurationSec += dt;
    Profile.updateActiveRunDuration(runActiveDurationSec);

    if (invertedMode) {
      invertedTimer = Math.max(0, (invertedEndTime - performance.now()) / 1000);
      const timeEl = document.getElementById('hud-inverted-time');
      if (timeEl) timeEl.textContent = invertedTimer.toFixed(1);
      if (invertedTimer <= 0) {
        deactivateInvertedMode();
      }
    }

    const activeSpeed = getEffectiveScrollSpeed();
    scrollX += activeSpeed * dt;

    // Move platforms, cones, coins, wildlife birds, and snakes
    for (const plat of platforms) {
      plat.x -= activeSpeed * dt;
    }
    for (const cone of cones) {
      cone.x -= activeSpeed * dt;
    }
    for (const coin of coins) {
      coin.x -= activeSpeed * dt;
    }
    for (const heart of hearts) {
      heart.x -= activeSpeed * dt;
    }
    const refPlayer = players.find((pl) => pl && pl.alive) || players[0];
    for (const b of birds) {
      if (b.dead) {
        b.x += ((b.fallVx || 30) - activeSpeed * 0.4) * dt;
        b.y += (b.fallVy || 95) * dt;
        b.fallVy = (b.fallVy || 95) + 920 * dt;
        b.deadSpin = (b.deadSpin || 0) + dt * 11;
        continue;
      }
      if (b.kind === 'eagle') {
        const speedBoost = b.swoopState === 'diving' ? 1.26 : 1.0;
        b.x -= (activeSpeed + b.flySpeed * speedBoost) * dt;
        const prevBirdY = b.y;
        if (b.swoopState === 'cruise') {
          b.y = (b.cruiseY ?? b.baseY) + Math.sin(elapsedTime * b.waveHz + b.phase) * b.amp;
          if (b.willSwoop && refPlayer) {
            const dxToCat = b.x - refPlayer.x;
            if (dxToCat <= (b.swoopTriggerDx || 220) && dxToCat > 38) {
              b.swoopState = 'diving';
              b.swoopElapsed = 0;
            }
          }
        } else if (b.swoopState === 'diving') {
          b.swoopElapsed = (b.swoopElapsed || 0) + dt;
          const u = Math.min(1, b.swoopElapsed / (b.swoopDuration || 1.15));
          const depth = Math.pow(Math.sin(u * Math.PI), 0.85);
          const hiY = b.cruiseY ?? b.baseY;
          const loY = b.swoopLowY ?? (hiY + 95);
          b.y = hiY + (loY - hiY) * depth;
          if (u >= 1) {
            b.swoopState = 'pullup';
          }
        } else {
          // pullup suave pós-rasante
          const targetHi = Math.max(46, (b.cruiseY ?? b.baseY) - 18);
          b.y += (targetHi - b.y) * Math.min(1, dt * 2.2);
        }
        b.swoopVy = dt > 0 ? (b.y - prevBirdY) / dt : 0;
      } else {
        b.x -= (activeSpeed + b.flySpeed) * dt;
        b.y = b.baseY + Math.sin(elapsedTime * b.waveHz + b.phase) * b.amp;
      }
      // Impede que aves/águias atravessem por baixo de blocos inteiriços ou ilhas
      for (const pl of platforms) {
        if (b.x + 20 <= pl.x || b.x - 20 >= pl.x + pl.w) continue;
        if (!pl.inverted) {
          if (!pl.floating) {
            if (b.y > pl.y - 20) {
              b.y = pl.y - 20;
              b.baseY = Math.min(b.baseY, pl.y - 28);
              if (b.kind === 'eagle' && b.swoopLowY > pl.y - 24) b.swoopLowY = pl.y - 24;
            }
          } else if (b.y > pl.y - 16 && b.y < pl.y + pl.h + 16) {
            b.y = pl.y - 18;
            b.baseY = Math.min(b.baseY, pl.y - 22);
          }
        } else {
          const plBot = pl.y + pl.h;
          if (!pl.floating && b.y < plBot + 20) {
            b.y = plBot + 20;
            b.baseY = Math.max(b.baseY, plBot + 28);
          }
        }
      }
    }
    if (AnimalAnim) {
      AnimalAnim.updateAnimals(birds, snakes, players, activeSpeed, dt, elapsedTime);
    }
    for (const pop of floatingPopups) {
      pop.y -= 36 * dt;
      pop.life -= dt;
    }
    floatingPopups = floatingPopups.filter((pop) => pop.life > 0);

    // Prune offscreen & spawn ahead
    platforms = platforms.filter((p) => p.x + p.w > -120);
    const platMap = new Map(platforms.map((pl) => [pl.id, pl]));
    snakes = snakes.filter((s) => {
      const hp = platMap.get(s.platId);
      if (!hp) return false;
      s.localX += s.dir * s.speed * dt;
      const minX = 28;
      const maxX = Math.max(minX, hp.w - 28);
      if (s.localX <= minX) { s.localX = minX; s.dir = 1; }
      else if (s.localX >= maxX) { s.localX = maxX; s.dir = -1; }
      const bobY = hp.floating ? Math.sin(elapsedTime * 2.4 + hp.x * 0.015) * 2.5 : 0;
      s.x = hp.x + s.localX;
      s.y = getPlatSurfaceY(hp) + bobY;
      return s.x > -70;
    });
    cones = cones.filter((c) => c.x + c.w > -80);
    coins = coins.filter((c) => c.x > -60 && !c.collected);
    hearts = hearts.filter((h) => h.x > -60 && !h.collected);
    birds = birds.filter((b) => b.x > -90 && b.y < height + 100 && b.y > -120 && !b.caught);

    while (platforms.length > 0 && platforms[platforms.length - 1].x < width + 450) {
      spawnNextPlatform();
    }

    const gravDir = invertedMode ? -1 : 1;

    // Update players
    let highestPlatformsPassed = 0;

    for (const p of players) {
      if (!p.alive) {
        if (p.deathAnimTimer > 0) {
          p.deathAnimTimer = Math.max(0, p.deathAnimTimer - dt);
          if (CatAnim && p.rig) {
            CatAnim.updatePlayerRig(p, dt, elapsedTime, { gravityDir: gravDir, groundDist: 999, birds, snakes });
          }
        }
        continue;
      }

      if (p.invulnTimer > 0) {
        p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      }
      if (p.pawSwipeTimer > 0) {
        p.pawSwipeTimer = Math.max(0, p.pawSwipeTimer - dt);
      }

      // Update subtle ninja motion trail
      for (let i = 0; i < p.trail.length; i++) {
        p.trail[i].x -= activeSpeed * dt;
      }
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 7) {
        p.trail.shift();
      }

      const prevY = p.y;

      if (!p.onGround) {
        let gravMult = 1;
        if (p.holdingJump && p.holdAirTime < MAX_HOLD_AIR_TIME) {
          p.holdAirTime += dt;
          gravMult = HOLD_GRAVITY_MULT;
        } else {
          p.holdingJump = false;
        }
        p.vy += gravDir * GRAVITY * getInvertedGravityScale() * gravMult * dt;
        p.y += p.vy * dt;
        if (p.trick === 'mortal') {
          p.trickAngle -= dt * Math.PI * 3.8;
          if (!p.trickCounted && Math.abs(p.trickAngle) >= Math.PI * 1.8) {
            p.trickCounted = true;
            if (Bus) {
              Bus.emit(Bus.EVENTS.MORTAL_PERFORMED, {
                playerIndex: p.index,
                level: currentLevel,
                inverted: invertedMode
              });
            }
          }
          if (Math.random() < 0.45) spawnParticles(p.x, p.y, '#fde047', 1);
        } else if (p.trick === 'spiral') {
          p.trickAngle += dt * Math.PI * 3.8;
          if (!p.trickCounted && Math.abs(p.trickAngle) >= Math.PI * 1.8) {
            p.trickCounted = true;
            if (Bus) {
              Bus.emit(Bus.EVENTS.SPIRAL_PERFORMED, {
                playerIndex: p.index,
                level: currentLevel,
                inverted: invertedMode
              });
            }
          }
          if (Math.random() < 0.45) spawnParticles(p.x, p.y, '#38bdf8', 1);
        }
      }

      const completeTrickOnCleanLand = () => {
        if (p.trick && !p.trickCounted && Math.abs(p.trickAngle) >= Math.PI * 1.4 && Bus) {
          const ev = p.trick === 'mortal' ? Bus.EVENTS.MORTAL_PERFORMED : Bus.EVENTS.SPIRAL_PERFORMED;
          Bus.emit(ev, { playerIndex: p.index, level: currentLevel, inverted: invertedMode });
        }
        p.trick = null;
        p.trickAngle = 0;
        p.trickCounted = false;
      };

      // Platform ground & solid wall/underside check (prevents falling through solid pillars & bounces on walls)
      let landed = false;
      let hitWall = false;
      const homeX = getPlayerHomeX(p);
      for (const plat of platforms) {
        const withinX = p.x + p.radius * 0.72 > plat.x && p.x - p.radius * 0.72 < plat.x + plat.w;
        if (!withinX) continue;

        if (!plat.inverted) {
          const prevBottom = prevY + p.radius;
          const currBottom = p.y + p.radius;

          if (p.vy >= 0 && prevBottom <= plat.y + 12 && currBottom >= plat.y) {
            if (!p.onGround) Audio.playLand();
            p.y = plat.y - p.radius;
            p.vy = 0;
            p.onGround = true;
            p.coyoteTimer = 0.1;
            completeTrickOnCleanLand();
            landed = true;

            if (!plat.scoredBy.has(p.index) && plat.number > 1) {
              plat.scoredBy.add(p.index);
              p.platformsPassed += 1;
              p.score += 1;
              if (Bus) {
                Bus.emit(Bus.EVENTS.PLATFORM_LANDED, {
                  playerIndex: p.index,
                  platformNumber: plat.number,
                  platformsPassed: p.platformsPassed,
                  score: p.score,
                  inverted: false,
                  floating: Boolean(plat.floating),
                  level: currentLevel
                });
              }
            }
            break;
          }

          // Encostar na bordinha superior sobe suavemente; bater na parede do bloco bloqueia e rebate sem atravessar
          if (p.x + p.radius > plat.x && p.x - p.radius < plat.x + 20 &&
              p.y + p.radius > plat.y && p.y - p.radius < plat.y + plat.h) {
            if (p.y + p.radius <= plat.y + 22 && p.vy >= -90) {
              if (!p.onGround) Audio.playLand();
              p.y = plat.y - p.radius;
              p.vy = 0;
              p.onGround = true;
              p.coyoteTimer = 0.1;
              completeTrickOnCleanLand();
              landed = true;
              if (!plat.scoredBy.has(p.index) && plat.number > 1) {
                plat.scoredBy.add(p.index);
                p.platformsPassed += 1;
                p.score += 1;
                if (Bus) {
                  Bus.emit(Bus.EVENTS.PLATFORM_LANDED, {
                    playerIndex: p.index,
                    platformNumber: plat.number,
                    platformsPassed: p.platformsPassed,
                    score: p.score,
                    inverted: false,
                    floating: Boolean(plat.floating),
                    level: currentLevel
                  });
                }
              }
            } else {
              p.x = Math.min(p.x, plat.x - p.radius * 0.74);
              if (p.vy < 0) p.vy *= 0.65;
              hitWall = true;
            }
            break;
          }

          // Bloqueia atravessar por baixo em ilhas flutuantes
          if (plat.floating && p.vy < 0 && prevY - p.radius >= plat.y + plat.h - 12 && p.y - p.radius <= plat.y + plat.h) {
            p.y = plat.y + plat.h + p.radius;
            p.vy = Math.max(40, -p.vy * 0.25);
          }
        } else {
          const platBottom = plat.y + plat.h;
          const prevTop = prevY - p.radius;
          const currTop = p.y - p.radius;

          if (p.vy <= 0 && prevTop >= platBottom - 12 && currTop <= platBottom) {
            if (!p.onGround) Audio.playLand();
            p.y = platBottom + p.radius;
            p.vy = 0;
            p.onGround = true;
            p.coyoteTimer = 0.1;
            completeTrickOnCleanLand();
            landed = true;

            if (!plat.scoredBy.has(p.index) && plat.number > 1) {
              plat.scoredBy.add(p.index);
              p.platformsPassed += 1;
              p.score += 1;
              if (Bus) {
                Bus.emit(Bus.EVENTS.PLATFORM_LANDED, {
                  playerIndex: p.index,
                  platformNumber: plat.number,
                  platformsPassed: p.platformsPassed,
                  score: p.score,
                  inverted: true,
                  floating: Boolean(plat.floating),
                  level: currentLevel
                });
              }
            }
            break;
          }

          // Modo invertido: bordinha sobe no teto; lateral bloqueia sem atravessar bloco inteiriço
          if (p.x + p.radius > plat.x && p.x - p.radius < plat.x + 20 &&
              p.y + p.radius > plat.y && p.y - p.radius < platBottom) {
            if (p.y - p.radius >= platBottom - 22 && p.vy <= 90) {
              if (!p.onGround) Audio.playLand();
              p.y = platBottom + p.radius;
              p.vy = 0;
              p.onGround = true;
              p.coyoteTimer = 0.1;
              completeTrickOnCleanLand();
              landed = true;
              if (!plat.scoredBy.has(p.index) && plat.number > 1) {
                plat.scoredBy.add(p.index);
                p.platformsPassed += 1;
                p.score += 1;
                if (Bus) {
                  Bus.emit(Bus.EVENTS.PLATFORM_LANDED, {
                    playerIndex: p.index,
                    platformNumber: plat.number,
                    platformsPassed: p.platformsPassed,
                    score: p.score,
                    inverted: true,
                    floating: Boolean(plat.floating),
                    level: currentLevel
                  });
                }
              }
            } else {
              p.x = Math.min(p.x, plat.x - p.radius * 0.74);
              if (p.vy > 0) p.vy *= 0.65;
              hitWall = true;
            }
            break;
          }
        }
      }

      if (!hitWall && p.x < homeX) {
        p.x = Math.min(homeX, p.x + (homeX - p.x) * Math.min(1, dt * 5) + 25 * dt);
      }
      if (p.x < -p.radius) {
        handlePlayerDamage(p, 'PRESO NA PAREDE!', true, 'abyss');
        continue;
      }

      if (!p.alive) continue;

      // Allow landing safely on the green pipe collar above an inverted cone
      if (!landed && !invertedMode) {
        const prevBottom = prevY + p.radius;
        const currBottom = p.y + p.radius;
        for (const cone of cones) {
          if (!cone.inverted) continue;
          const withinPipeX = p.x + p.radius * 0.55 > cone.x - 3 && p.x - p.radius * 0.55 < cone.x + cone.w + 3;
          if (withinPipeX && p.vy >= 0 && prevBottom <= cone.y + 10 && currBottom >= cone.y) {
            if (!p.onGround) Audio.playLand();
            p.y = cone.y - p.radius;
            p.vy = 0;
            p.onGround = true;
            p.coyoteTimer = 0.1;
            completeTrickOnCleanLand();
            landed = true;
            break;
          }
        }
      }

      if (!landed) {
        if (p.onGround) {
          p.onGround = false;
          p.coyoteTimer = 0.1;
        } else {
          p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
        }
      }

      // Check elemental obstacles / cones
      for (const cone of cones) {
        if (hitsCone(p, cone)) {
          let clOv = null;
          
          const activeR = getRealmByIdOrLevel(currentLevel, clOv);
          const obsMsg = activeR.id === 'ice'
            ? 'BATEU NA ESTALACTITE!'
            : (activeR.id === 'water' || activeR.id === 'storm'
              ? 'ATINGIDO PELA ÁGUA!'
              : (activeR.id === 'fire' ? 'QUEIMADO PELO FOGO!' : 'BATEU NO CONE!'));
          handlePlayerDamage(p, obsMsg, false, 'cone');
          break;
        }
      }

      if (!p.alive) continue;

      // Check coins (cumulative wallet!)
      for (const coin of coins) {
        if (coin.collected) continue;
        const dx = p.x - coin.x;
        const dy = p.y - coin.y;
        if (dx * dx + dy * dy < (p.radius + 14) * (p.radius + 14)) {
          coin.collected = true;
          p.score += 2;
          p.coinsCollected = (p.coinsCollected || 0) + 1;
          // Strictly Player 1 (Account Owner) updates permanent wallet & account missions
          if (p.index === 0) {
            runCoinsCollected += 1;
            saveData.coins = (saveData.coins || 0) + 1;
            persistSave();
            syncCoinsUI();
          }
          Audio.playCoin();
          spawnParticles(coin.x, coin.y, '#fbd000', 10);
          if (Bus) {
            Bus.emit(Bus.EVENTS.COIN_COLLECTED, {
              playerIndex: p.index,
              amount: 1,
              runCoinsCollected,
              walletCoins: saveData.coins,
              score: p.score,
              level: currentLevel,
              inverted: invertedMode
            });
          }
        }
      }

      // Wildlife Birds: Jump near friendly species -> +1pt & +0.5 coin; Jump above Eagle -> stomp for +3pts & +1 coin!
      for (const b of birds) {
        if (b.caught || b.dead) continue;
        const dx = b.x - p.x;
        const dy = b.y - p.y;
        const dist = Math.hypot(dx, dy);

        if (b.kind === 'eagle') {
          // Stomp Eagle cleanly from above: Eagle dies & falls, no damage to cat, +3 pts & +1 coin!
          const hitFromAbove = (dy * gravDir) >= 3 && (p.vy * gravDir) >= -90;
          if (dist < p.radius + 23 && hitFromAbove) {
            b.dead = true;
            b.dodgedByPlayer = true;
            b.fallVx = 36;
            b.fallVy = 95 * gravDir;
            b.deadSpin = 0.4;
            b.hitTimer = 0;

            p.vy = (p.holdingJump || p.charging) ? -gravDir * 420 : -gravDir * 120;
            p.onGround = false;
            p.coyoteTimer = 0.24;

            p.score += 3;
            creditWholeCoinsForPlayer(p, 1, 'eagle_stomp');
            if (CatAnim && p.rig) CatAnim.notifyDodge(p.rig);
            Audio.playPawCatch();
            spawnParticles(b.x, b.y, '#fbbf24', 10);
            spawnParticles(b.x, b.y, '#ffffff', 6);
            floatingPopups.push({
              x: b.x,
              y: b.y - 16,
              text: '+3 PTS • +1 🪙',
              sub: '🦅 Águia Derrotada!',
              life: 1.15,
              maxLife: 1.15
            });
            continue;
          }
          if (!b.dodgedByPlayer && dist < p.radius + 26 && (p.trick === 'mortal' || p.trick === 'spiral')) {
            b.dodgedByPlayer = true;
            p.score += 5;
            if (CatAnim && p.rig) CatAnim.notifyDodge(p.rig);
            Audio.playJump(0.85);
            spawnParticles(p.x, p.y, '#38bdf8', 10);
            floatingPopups.push({
              x: p.x,
              y: p.y - 22,
              text: '⚡ ESQUIVA! +5',
              sub: 'Desviou da Águia!',
              life: 1.05,
              maxLife: 1.05
            });
            continue;
          }
          if (!b.dodgedByPlayer && dist < p.radius + 17) {
            b.hitTimer = 0.30;
            handlePlayerDamage(p, 'ATACADO PELA ÁGUIA!', false, 'eagle');
            break;
          }
        } else if ((!p.onGround && dist <= p.radius + 46 && dx > -24) || dist <= p.radius + 20) {
          b.caught = true;
          p.pawSwipeTimer = 0.28;
          p.pawSwipeAimY = dy;
          if (CatAnim && p.rig) CatAnim.notifyBirdCatch(p.rig, dx, dy, gravDir);
          if (AnimalAnim) AnimalAnim.startBirdCatch(b, 0.5, 1);

          p.score += 1; // +1 ponto por pássaro
          let mintedCoins = 0;
          if (p.index === 0) {
            const nextHalf = Math.round((halfCoinCarry + 0.5) * 2) / 2;
            mintedCoins = Math.floor(nextHalf);
            saveHalfCoinCarry(nextHalf - mintedCoins);
            if (mintedCoins > 0) {
              creditWholeCoinsForPlayer(p, mintedCoins, 'bird_catch');
            }
          }
          Audio.playPawCatch();
          const fCol = (b.species && b.species.body) || '#fde047';
          spawnParticles(b.x, b.y, fCol, 10);
          spawnParticles(b.x, b.y, '#fbd000', 8);
          floatingPopups.push({
            x: b.x,
            y: b.y - 10,
            text: mintedCoins > 0 ? `+1 PT • +${mintedCoins} 🪙 (½+½)` : '+1 PT • +0,5 🪙',
            sub: (b.species && b.species.name) || 'Pássaro',
            life: 1.0,
            maxLife: 1.0
          });
        }
      }

      if (!p.alive) continue;

      // Ground Serpents: jump ON TOP to stomp/kill; touching head-on costs 1 life!
      for (let si = snakes.length - 1; si >= 0; si--) {
        const s = snakes[si];
        if (Math.abs(p.x - s.x) < p.radius + 14 &&
            p.y + p.radius > s.y - 14 &&
            p.y - p.radius < s.y + 4) {
          const isStomp = p.vy > 35 || (prevY + p.radius <= s.y - 5);
          if (isStomp) {
            snakes.splice(si, 1);
            p.vy = (p.holdingJump || p.charging) ? -380 : -110;
            p.onGround = false;
            p.coyoteTimer = 0.24;
            p.score += 2;
            if (p.index === 0) hudP1Score.textContent = p.score;
            else if (p.index === 1) hudP2Score.textContent = p.score;
            Audio.playCoin();
            spawnParticles(s.x, s.y - 6, '#4ade80', 12);
            floatingPopups.push({ x: s.x, y: s.y - 18, text: '🐍 +2', color: '#4ade80', life: 0.8 });
            break;
          }
          s.strikeTimer = 0.24;
          handlePlayerDamage(p, 'PICADO PELA SERPENTE!', false, 'snake');
          break;
        }
      }

      if (!p.alive) continue;

      // Check rare hearts (restore +1 life)
      for (const heart of hearts) {
        if (heart.collected) continue;
        const dx = p.x - heart.x;
        const dy = p.y - heart.y;
        if (dx * dx + dy * dy < (p.radius + 15) * (p.radius + 15)) {
          heart.collected = true;
          p.heartsCollected = (p.heartsCollected || 0) + 1;
          Audio.playLevelUp();
          spawnParticles(heart.x, heart.y, '#fb7185', 14);
          const restoredLife = p.lives < p.maxLives;
          if (restoredLife) {
            p.lives += 1;
            syncLivesHUD();
            showToast('❤️ +1 VIDA!', `${p.name} recuperou 1 vida (${p.lives}/${p.maxLives})`);
          } else {
            p.score += 5;
            showToast('❤️ VIDA CHEIA!', '+5 pontos bônus!');
          }
          if (Bus) {
            Bus.emit(Bus.EVENTS.HEART_COLLECTED, {
              playerIndex: p.index,
              restoredLife,
              livesAfter: p.lives,
              bonusScore: restoredLife ? 0 : 5,
              score: p.score,
              level: currentLevel
            });
          }
        }
      }

      // Fall into abyss (bottom in normal mode, top in inverted mode)
      if (!invertedMode) {
        if (p.y - p.radius > height + 30) {
          handlePlayerDamage(p, 'CAIU NO ABISMO!', true, 'abyss');
          continue;
        }
        if (p.y - p.radius < 0) {
          p.y = p.radius;
          p.vy = Math.max(0, p.vy * 0.2);
        }
      } else {
        if (p.y + p.radius < -30) {
          handlePlayerDamage(p, 'VOOU PARA O ESPAÇO!', true, 'abyss');
          continue;
        }
        if (p.y + p.radius > height) {
          p.y = height - p.radius;
          p.vy = Math.min(0, p.vy * 0.2);
        }
      }

      if (CatAnim && p.rig) {
        let groundDist = 999;
        if (!p.onGround) {
          for (let pi = 0; pi < platforms.length; pi++) {
            const pl = platforms[pi];
            if (pl.inverted !== invertedMode || p.x + 14 <= pl.x || p.x - 14 >= pl.x + pl.w) continue;
            const sy = getPlatSurfaceY(pl);
            const d = (sy - (p.y + gravDir * p.radius)) * gravDir;
            if (d >= 0 && d < groundDist) groundDist = d;
          }
        }
        const tAnim0 = performance.now();
        p.animSpeedScale = Math.max(0.75, Math.min(2.35, activeSpeed / 155));
        CatAnim.updatePlayerRig(p, dt, elapsedTime, {
          gravityDir: gravDir,
          groundDist,
          birds,
          snakes,
          speed: activeSpeed
        });
        
      }

      highestPlatformsPassed = Math.max(highestPlatformsPassed, p.platformsPassed);
    }

    // Update HUD scores & level (every 20 platforms passed)
    if (players[0]) hudP1Score.textContent = players[0].score;
    if (players[1]) hudP2Score.textContent = players[1].score;
    updateLevelProgress(highestPlatformsPassed);

    // Update particles
    for (const pt of particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 400 * dt;
      pt.life -= dt;
    }
    particles = particles.filter((pt) => pt.life > 0);
  }

  // Draw remaining air-sustain bar while holding jump in mid-air
  function drawChargeIndicator(p) {
    if (!p.holdingJump || p.onGround || !p.alive) return;

    const ratio = Math.max(0, 1 - p.holdAirTime / MAX_HOLD_AIR_TIME);
    const barW = 44;
    const barH = 7;
    const bx = p.x - barW / 2;
    const by = invertedMode ? p.y - p.radius - 18 : p.y + p.radius + 10;

    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(bx, by, barW * ratio, barH);
  }

  // Render Frame
  function render() {
    let envOverrides = null;
    
    drawBackground(ctx, width, height, scrollX, currentLevel, invertedMode, elapsedTime, envOverrides);

    if (gameState === 'story') {
      renderStoryScene();
    }

    if (gameState === 'menu') {
      renderMenuCat();
    }

    if (gameState === 'shop') {
      renderShopPreview();
    }

    if (gameState === 'playing' || gameState === 'gameover') {
      const climateOv = envOverrides ? envOverrides.climate : null;
      const quality = CatAnim ? CatAnim.getQuality() : 'high';
      for (const plat of platforms) {
        if (plat.x + plat.w < -40 || plat.x > width + 40) continue;
        drawPlatform(ctx, plat, currentLevel, elapsedTime, climateOv);
      }
      for (const cone of cones) {
        if (cone.x + cone.w < -40 || cone.x > width + 40) continue;
        drawCone(ctx, cone, currentLevel, elapsedTime, climateOv);
      }
      for (const s of snakes) {
        if (s.x < -70 || s.x > width + 90) continue;
        drawSnake(ctx, s, elapsedTime, quality);
      }
      for (const coin of coins) {
        if (coin.x < -40 || coin.x > width + 40) continue;
        drawCoin(ctx, coin, elapsedTime);
      }
      for (const heart of hearts) {
        if (heart.x < -40 || heart.x > width + 40) continue;
        drawHeart(ctx, heart, elapsedTime);
      }
      for (const b of birds) {
        if (b.x > -75 && b.x < width + 115) {
          drawWildlifeBird(ctx, b, elapsedTime, quality);
        }
        if (b.kind === 'eagle' && !b.caught && !b.dead && b.x > width - 10 && b.x < width + 220) {
          ctx.save();
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'right';
          ctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
          ctx.fillRect(width - 54, Math.max(58, Math.min(height - 70, b.y - 13)), 46, 24);
          ctx.fillStyle = '#fff';
          ctx.fillText('⚠️🦅', width - 14, Math.max(75, Math.min(height - 53, b.y + 4)));
          ctx.restore();
        }
      }
      if (AnimalAnim) {
        AnimalAnim.drawCaughtBirds(ctx, width, quality);
      }
      const gravDir = invertedMode ? -1 : 1;
      for (const p of players) {
        if (!p.alive && p.deathAnimTimer <= 0 && gameState !== 'gameover') continue;
        // Find platform directly beneath cat for realistic altitude-responsive shadow
        const under = platforms.find((pl) => p.x + 14 > pl.x && p.x - 14 < pl.x + pl.w && pl.inverted === invertedMode);
        const shadowPlatY = under ? getPlatSurfaceY(under) : null;
        p.renderQuality = quality;
        
        drawBird(ctx, p, p.skin, elapsedTime, mode === 'dual' ? `P${p.index + 1}` : null, gravDir, shadowPlatY);
        drawChargeIndicator(p);
      }
      for (const pt of particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;
      for (const pop of floatingPopups) {
        const a = Math.max(0, pop.life / pop.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.lineWidth = 3;
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = '#fde047';
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }
    }
  }

  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const rawDt = Math.max(0.001, (timestamp - lastTime) / 1000);
    const dt = Math.min(0.05, rawDt);
    lastTime = timestamp;

    

    update(dt);
    if (gameState === 'playing' && !paused) {
      updateMilestoneFireworks(dt);
      updateBrokenHearts(dt);
    }
    render();
    if (gameState === 'playing') {
      renderMilestoneFireworks();
      renderBrokenHearts();
    }

    

    requestAnimationFrame(loop);
  }

  let activeAuthTab = 'login';
  let rankingReturnScreen = 'menu';

  function setAuthFeedback(msg, type = 'error') {
    if (!authFeedback) return;
    if (!msg) {
      authFeedback.textContent = '';
      authFeedback.className = 'auth-feedback hidden';
      return;
    }
    authFeedback.textContent = msg;
    authFeedback.className = `auth-feedback ${type}`;
  }

  function setAuthTab(tab) {
    activeAuthTab = tab === 'register' ? 'register' : 'login';
    if (tabAuthLogin) tabAuthLogin.classList.toggle('active', activeAuthTab === 'login');
    if (tabAuthRegister) tabAuthRegister.classList.toggle('active', activeAuthTab === 'register');
    if (authNameGroup) authNameGroup.classList.toggle('hidden', activeAuthTab !== 'register');
    if (authPasswordInput) {
      authPasswordInput.setAttribute('autocomplete', activeAuthTab === 'register' ? 'new-password' : 'current-password');
    }
    if (btnAuthSubmit) {
      btnAuthSubmit.textContent = activeAuthTab === 'register' ? 'CRIAR CONTA ▶' : 'ENTRAR ▶';
    }
    setAuthFeedback('');
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  async function renderRanking() {
    if (!rankingListEl || !Auth) return;
    if (rankingSelfScore) {
      rankingSelfScore.textContent = `${saveData.bestScore} pts`;
    }
    rankingListEl.innerHTML = '<div style="text-align:center;padding:18px;font-weight:800;color:#64748b;">Carregando ranking...</div>';

    const res = await Auth.fetchRanking();
    const sess = Auth.getCurrentSession();
    const myEmail = sess && sess.email ? sess.email.toLowerCase() : '';
    const myName = (saveData.username || (sess && sess.name) || '').trim().toLowerCase();

    if (rankingModeBadge) {
      if (res.mode === 'online') {
        rankingModeBadge.textContent = '🌐 ONLINE GLOBAL';
        rankingModeBadge.style.borderColor = '#22c55e';
        rankingModeBadge.style.color = '#4ade80';
      } else {
        rankingModeBadge.textContent = '📱 RANKING LOCAL';
        rankingModeBadge.style.borderColor = '#38bdf8';
        rankingModeBadge.style.color = '#38bdf8';
      }
    }

    const list = Array.isArray(res.ranking) ? res.ranking : [];
    if (list.length === 0) {
      rankingListEl.innerHTML = '<div style="text-align:center;padding:22px;font-weight:800;color:#64748b;">Nenhum jogador pontuou ainda. Seja o Top 1! 🏆</div>';
      return;
    }

    rankingListEl.innerHTML = list.map((entry, idx) => {
      const pos = idx + 1;
      const medal = pos === 1 ? '🥇' : (pos === 2 ? '🥈' : (pos === 3 ? '🥉' : `#${pos}`));
      const topClass = pos <= 3 ? ` top-${pos}` : '';
      const entryEmail = (entry.email || '').toLowerCase();
      const isMe = Boolean(entry.isMe) ||
        (myEmail && entryEmail && entryEmail === myEmail) ||
        (!entryEmail && entry.isMe === undefined && myName && String(entry.name || '').trim().toLowerCase() === myName && Number(entry.bestScore) === Number(saveData.bestScore));
      const lvl = Math.max(1, Number(entry.level) || (1 + Math.floor((Number(entry.bestScore) || 0) / 20)));
      const realm = getRealmForLevel(lvl);
      const safeName = escapeHtml(entry.name || 'Jogador');
      const scoreVal = Math.max(0, Number(entry.bestScore) || 0);

      return `
        <div class="rank-row${topClass}${isMe ? ' is-me' : ''}">
          <div class="rank-pos">${medal}</div>
          <div class="rank-player">
            <span class="rank-name">${safeName}${isMe ? ' (Você)' : ''}</span>
            <span class="rank-meta">Nível ${lvl} • ${realm.badge}</span>
          </div>
          <div class="rank-score">${scoreVal} pts</div>
        </div>
      `;
    }).join('');
  }

  function openRankingScreen(fromScreen = 'menu') {
    Audio.unlock();
    rankingReturnScreen = fromScreen;
    showScreen('ranking');
    renderRanking();
  }

  function finishStory() {
    clearStoryTimers();
    Audio.unlock();
    markDeviceIntroStorySeen();
    const sess = Auth ? Auth.getCurrentSession() : null;
    if (sess && sess.email) {
      saveData.seenStory = true;
      persistSave(true);
      syncMenuUI();
      if (storyAutoStartGame) {
        startGame();
      } else {
        showScreen('menu');
      }
    } else {
      setAuthTab('login');
      showScreen('auth');
    }
  }

  // UI Event Listeners
  btnStoryNext.addEventListener('click', () => {
    advanceInteractiveStory(true);
  });

  if (btnStorySkip) {
    btnStorySkip.addEventListener('click', finishStory);
  }

  if (storyTextBoxEl) {
    storyTextBoxEl.addEventListener('click', () => advanceInteractiveStory(false));
  }

  if (storySceneEl) {
    storySceneEl.addEventListener('click', () => {
      triggerStoryCatAction(Math.random() < 0.5 ? 'mortal' : 'spiral');
    });
  }

  btnShowStory.addEventListener('click', () => {
    startStoryIntro({ autoStartGame: true });
  });

  if (btnAuthStory) {
    btnAuthStory.addEventListener('click', () => {
      startStoryIntro({ autoStartGame: false });
    });
  }

  if (tabAuthLogin) {
    tabAuthLogin.addEventListener('click', () => setAuthTab('login'));
  }
  if (tabAuthRegister) {
    tabAuthRegister.addEventListener('click', () => setAuthTab('register'));
  }

  if (authForm && Auth) {
    authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      Audio.unlock();
      const name = authNameInput ? authNameInput.value : '';
      const email = authEmailInput ? authEmailInput.value : '';
      const password = authPasswordInput ? authPasswordInput.value : '';

      if (btnAuthSubmit) {
        btnAuthSubmit.disabled = true;
        btnAuthSubmit.textContent = 'AGUARDE...';
      }
      setAuthFeedback('');

      let res;
      if (activeAuthTab === 'register') {
        res = await Auth.register(name, email, password, getDefaultSave());
      } else {
        res = await Auth.login(email, password);
      }

      if (btnAuthSubmit) {
        btnAuthSubmit.disabled = false;
        btnAuthSubmit.textContent = activeAuthTab === 'register' ? 'CRIAR CONTA ▶' : 'ENTRAR ▶';
      }

      if (!res || !res.ok) {
        Audio.playHit();
        setAuthFeedback((res && res.error) || 'Falha na autenticação.', 'error');
        return;
      }

      Audio.playLevelUp();
      applyAccountProfile(res.profile || getDefaultSave(), res.user ? res.user.name : name);
      if (authPasswordInput) authPasswordInput.value = '';
      setAuthFeedback('');

      // On first entry for this user (!seenStory): if visitor hasn't seen intro yet play it now, otherwise proceed straight to interactive menu!
      if (!saveData.seenStory) {
        if (hasSeenDeviceIntroStory()) {
          saveData.seenStory = true;
          persistSave(true);
          syncMenuUI();
          showScreen('menu');
          showToast(
            activeAuthTab === 'register' ? '✨ CONTA CRIADA!' : '🔑 BEM-VINDO!',
            `Logado como ${(res.user && res.user.name) || saveData.username}`
          );
        } else {
          startStoryIntro({ autoStartGame: true });
        }
      } else {
        showScreen('menu');
        showToast(
          activeAuthTab === 'register' ? '✨ CONTA CRIADA!' : '🔑 BEM-VINDO!',
          `Logado como ${(res.user && res.user.name) || saveData.username}`
        );
      }
    });
  }

  if (btnLogout && Auth) {
    btnLogout.addEventListener('click', async () => {
      Audio.unlock();
      await Auth.syncProfile(saveData).catch(() => {});
      Auth.logout();
      saveData = getDefaultSave();
      persistSave(false);
      setAuthTab('login');
      showScreen('auth');
      showToast('🚪 SESSÃO ENCERRADA', 'Entre com outra conta ou crie um novo cadastro.');
    });
  }

  if (btnOpenRanking) {
    btnOpenRanking.addEventListener('click', () => openRankingScreen('menu'));
  }
  if (btnGoRanking) {
    btnGoRanking.addEventListener('click', () => openRankingScreen('gameover'));
  }
  if (btnCloseRanking) {
    btnCloseRanking.addEventListener('click', () => {
      if (rankingReturnScreen === 'gameover') {
        showScreen('gameover');
      } else {
        syncMenuUI();
        showScreen('menu');
      }
    });
  }
  if (btnRefreshRanking) {
    btnRefreshRanking.addEventListener('click', () => {
      Audio.unlock();
      renderRanking();
    });
  }

  btnModeSingle.addEventListener('click', () => setMode('single'));
  btnModeDual.addEventListener('click', () => setMode('dual'));

  btnStartGame.addEventListener('click', () => {
    if (!saveData.seenStory) {
      startStoryIntro({ autoStartGame: true });
    } else {
      startGame();
    }
  });
  if (btnOpenShop) {
    btnOpenShop.addEventListener('click', () => {
      Audio.unlock();
      renderShop();
      showScreen('shop');
    });
  }
  if (btnCloseShop) {
    btnCloseShop.addEventListener('click', () => {
      clearShopTryOn();
      syncMenuUI();
      showScreen('menu');
    });
  }
  document.querySelectorAll('[data-shop-cat]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      activeShopCategory = tabBtn.getAttribute('data-shop-cat') || 'all';
      document.querySelectorAll('[data-shop-cat]').forEach((b) => {
        b.classList.toggle('active', b === tabBtn);
      });
      renderShop();
    });
  });

  btnRestart.addEventListener('click', startGame);
  btnBackMenu.addEventListener('click', () => {
    syncMenuUI();
    showScreen('menu');
  });
  btnPause.addEventListener('click', (e) => {
    e.currentTarget.blur();
    togglePause();
  });
  if (btnResume) {
    btnResume.addEventListener('click', () => {
      if (paused) togglePause();
    });
  }
  if (btnPauseRestart) {
    btnPauseRestart.addEventListener('click', () => {
      Audio.unlock();
      finalizeAbortedRun();
      startGame();
    });
  }
  if (btnPauseMenu) {
    btnPauseMenu.addEventListener('click', () => {
      finalizeAbortedRun();
      syncMenuUI();
      showScreen('menu');
    });
  }

  btnMute.addEventListener('click', (e) => { e.currentTarget.blur(); toggleMute(); });
  btnMenuMute.addEventListener('click', toggleMute);

  if (btnMusicToggle) {
    btnMusicToggle.addEventListener('click', () => {
      const cur = Audio.getSettings ? Audio.getSettings().musicEnabled : true;
      Audio.setMusicEnabled(!cur);
      Audio.unlock();
      syncAudioControlsUI();
    });
  }
  if (volMusicInput) {
    volMusicInput.addEventListener('input', (e) => {
      const v = Math.max(0, Math.min(100, Number(e.target.value) || 0)) / 100;
      Audio.setMusicVolume(v);
      Audio.unlock();
      syncAudioControlsUI();
    });
  }
  if (volSfxInput) {
    volSfxInput.addEventListener('input', (e) => {
      const v = Math.max(0, Math.min(100, Number(e.target.value) || 0)) / 100;
      Audio.setSfxVolume(v);
      Audio.unlock();
      syncAudioControlsUI();
    });
  }

  // On-screen Mortal & Spiral touch/mouse buttons (universal multi-touch + pointer capture fallback)
  function bindTrickButton(btn, trickType) {
    if (!btn) return;
    const activeTrickPointers = new Set();

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      Audio.unlock();
      if (gameState !== 'playing') return;
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      activeTrickPointers.add(e.pointerId);
      beginJump(0, trickType);
    }, { passive: false });

    const releaseTrick = (e) => {
      if (!activeTrickPointers.has(e.pointerId)) return;
      activeTrickPointers.delete(e.pointerId);
      endJumpHold(0);
    };

    btn.addEventListener('pointerup', releaseTrick);
    btn.addEventListener('pointercancel', releaseTrick);
    window.addEventListener('pointerup', releaseTrick);
    window.addEventListener('pointercancel', releaseTrick);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.currentTarget.blur();
    });
  }
  bindTrickButton(btnTrickMortal, 'mortal');
  bindTrickButton(btnTrickSpiral, 'spiral');

  // Interactive Trick Button Position Customizer (Any Height / Any Screen Coordinate)
  function updateDragEditorPositions() {
    if (!editingTrickPositions) return;
    const stageW = Math.max(300, (trickLayoutStage && trickLayoutStage.clientWidth) || width || window.innerWidth);
    const stageH = Math.max(340, (trickLayoutStage && trickLayoutStage.clientHeight) || height || window.innerHeight);
    positionButtonPct(dragBtnMortal, editingTrickPositions.mortal, stageW, stageH);
    positionButtonPct(dragBtnSpiral, editingTrickPositions.spiral, stageW, stageH);
    if (dragTagMortal) {
      dragTagMortal.textContent = `${Math.round(editingTrickPositions.mortal.xPct)}% • ${Math.round(editingTrickPositions.mortal.yPct)}%`;
    }
    if (dragTagSpiral) {
      dragTagSpiral.textContent = `${Math.round(editingTrickPositions.spiral.xPct)}% • ${Math.round(editingTrickPositions.spiral.yPct)}%`;
    }
  }

  function openTrickLayoutEditor() {
    Audio.unlock();
    const cur = getActiveTrickPositions();
    editingTrickPositions = {
      mortal: { ...cur.mortal },
      spiral: { ...cur.spiral }
    };
    showScreen('trickLayout');
    requestAnimationFrame(() => updateDragEditorPositions());
  }

  function bindDragHandle(handleEl, key) {
    if (!handleEl) return;
    let draggingId = null;

    handleEl.addEventListener('pointerdown', (e) => {
      if (gameState !== 'trickLayout' || !editingTrickPositions) return;
      e.preventDefault();
      e.stopPropagation();
      draggingId = e.pointerId;
      handleEl.classList.add('dragging');
      try { handleEl.setPointerCapture(e.pointerId); } catch (_) {}
    }, { passive: false });

    const onMove = (e) => {
      if (draggingId === null || e.pointerId !== draggingId || !editingTrickPositions) return;
      const stageW = Math.max(300, (trickLayoutStage && trickLayoutStage.clientWidth) || width || window.innerWidth);
      const stageH = Math.max(340, (trickLayoutStage && trickLayoutStage.clientHeight) || height || window.innerHeight);
      const halfW = Math.max(46, (handleEl.offsetWidth || 104) / 2) + 8;
      const halfH = Math.max(20, (handleEl.offsetHeight || 42) / 2) + 8;
      const minXPct = (halfW / stageW) * 100;
      const maxXPct = 100 - minXPct;
      const minYPct = (halfH / stageH) * 100;
      const maxYPct = 100 - minYPct;
      const rawXPct = (e.clientX / stageW) * 100;
      const rawYPct = (e.clientY / stageH) * 100;
      editingTrickPositions[key] = {
        xPct: Math.round(Math.max(minXPct, Math.min(maxXPct, rawXPct)) * 10) / 10,
        yPct: Math.round(Math.max(minYPct, Math.min(maxYPct, rawYPct)) * 10) / 10
      };
      updateDragEditorPositions();
    };

    const onEnd = (e) => {
      if (draggingId === null || e.pointerId !== draggingId) return;
      draggingId = null;
      handleEl.classList.remove('dragging');
    };

    handleEl.addEventListener('pointermove', onMove);
    window.addEventListener('pointermove', onMove);
    handleEl.addEventListener('pointerup', onEnd);
    handleEl.addEventListener('pointercancel', onEnd);
    window.addEventListener('pointerup', onEnd);
    handleEl.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bindDragHandle(dragBtnMortal, 'mortal');
  bindDragHandle(dragBtnSpiral, 'spiral');

  if (btnCustomizeTricks) {
    btnCustomizeTricks.addEventListener('click', openTrickLayoutEditor);
  }
  if (btnPresetRight) {
    btnPresetRight.addEventListener('click', () => {
      editingTrickPositions = getDefaultTrickPositions();
      updateDragEditorPositions();
    });
  }
  if (btnPresetSplit) {
    btnPresetSplit.addEventListener('click', () => {
      editingTrickPositions = {
        mortal: { xPct: 18, yPct: 82 },
        spiral: { xPct: 82, yPct: 82 }
      };
      updateDragEditorPositions();
    });
  }
  if (btnPresetStack) {
    btnPresetStack.addEventListener('click', () => {
      editingTrickPositions = {
        mortal: { xPct: 84, yPct: 68 },
        spiral: { xPct: 84, yPct: 84 }
      };
      updateDragEditorPositions();
    });
  }
  if (btnFlipTrickDock && trickLayoutDock) {
    btnFlipTrickDock.addEventListener('click', () => {
      trickLayoutDock.classList.toggle('dock-bottom');
    });
  }
  if (btnResetTrickLayout) {
    btnResetTrickLayout.addEventListener('click', () => {
      editingTrickPositions = getDefaultTrickPositions();
      updateDragEditorPositions();
      showToast('↺ PADRÃO RESTAURADO', 'Clique em SALVAR para confirmar.');
    });
  }
  if (btnCancelTrickLayout) {
    btnCancelTrickLayout.addEventListener('click', () => {
      editingTrickPositions = null;
      syncMenuUI();
      showScreen('menu');
    });
  }
  if (btnSaveTrickLayout) {
    btnSaveTrickLayout.addEventListener('click', () => {
      if (editingTrickPositions) {
        saveData.trickPositions = {
          mortal: { ...editingTrickPositions.mortal },
          spiral: { ...editingTrickPositions.spiral }
        };
        try { localStorage.setItem(getTrickLayoutLsKey(), JSON.stringify(saveData.trickPositions)); } catch (_) {}
        persistSave(true);
        applyTrickButtonPositions();
      }
      editingTrickPositions = null;
      syncMenuUI();
      showScreen('menu');
      showToast('🎛️ BOTÕES PERSONALIZADOS!', 'Posição de Mortal e Espiral salva na conta!');
    });
  }

  

  // Expose minimal controlled UI bridge for decoupled meta-progression modules (js/missions.js & js/meta-ui.js)
  window.GameApp = Object.freeze({
    COIN_SVG,
    showToast,
    openScreen: showScreen,
    getGameState: () => gameState,
    syncWalletUI: (prof) => {
      if (prof && prof !== saveData) {
        Object.assign(saveData, prof);
      }
      syncCoinsUI();
      if (gameState === 'menu') syncMenuUI();
    }
  });
  if (window.GameMetaUI) {
    window.GameMetaUI.init();
  }

  // Initialize: Story ALWAYS comes first on very first entry; then Login/Register -> interactive Menu -> gameplay
  syncMenuUI();
  setMode('single');
  const initialSession = Auth ? Auth.getCurrentSession() : null;
  if (initialSession && initialSession.email) {
    if (!saveData.seenStory && !hasSeenDeviceIntroStory()) {
      startStoryIntro({ autoStartGame: true });
    } else {
      if (!saveData.seenStory && hasSeenDeviceIntroStory()) {
        saveData.seenStory = true;
        persistSave(true);
      }
      showScreen('menu');
      persistSave(true);
    }
  } else if (!hasSeenDeviceIntroStory()) {
    startStoryIntro({ autoStartGame: false });
  } else {
    setAuthTab('login');
    showScreen('auth');
  }
  requestAnimationFrame(loop);
})();
