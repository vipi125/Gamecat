(() => {
  'use strict';

  const STORAGE_KEY = 'super_flap_bros_prod_v1';
  const GRAVITY = 1520;
  const INITIAL_JUMP_VY = 470;
  const HOLD_GRAVITY_MULT = 0.22;
  const MAX_HOLD_AIR_TIME = 0.44;
  const COIN_SVG = '<svg class="gold-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/><circle cx="12" cy="12" r="8" fill="#fde047" stroke="#d97706" stroke-width="1.2"/><rect x="10.3" y="6.8" width="3.4" height="10.4" rx="1.5" fill="#d97706"/><rect x="10.8" y="7.2" width="1.6" height="9.2" rx="0.8" fill="#fef9c3"/><circle cx="8" cy="7.8" r="1.4" fill="#ffffff" opacity="0.85"/></svg>';

  const { SKINS, SHOP_ITEMS, RARITY_INFO, getRealmForLevel, drawBackground, drawPlatform, drawCone, drawCoin, drawHeart, drawBird } = window.GameTextures;
  const Audio = window.GameAudio;
  const Auth = window.GameAuth;

  // DOM Elements
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const storyScreen = document.getElementById('story-screen');
  const authScreen = document.getElementById('auth-screen');
  const menuScreen = document.getElementById('menu-screen');
  const rankingScreen = document.getElementById('ranking-screen');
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
  const btnPauseMenu = document.getElementById('btn-pause-menu');
  const btnRestart = document.getElementById('btn-restart');
  const btnBackMenu = document.getElementById('btn-back-menu');
  const btnPause = document.getElementById('btn-pause');
  const btnMute = document.getElementById('btn-mute');
  const btnMenuMute = document.getElementById('btn-menu-mute');

  const btnModeSingle = document.getElementById('btn-mode-single');
  const btnModeDual = document.getElementById('btn-mode-dual');
  const inputsGrid = document.querySelector('.inputs-grid');
  const p2InputGroup = document.getElementById('p2-input-group');
  const usernameInput = document.getElementById('username-input');
  const p2UsernameInput = document.getElementById('p2-username-input');
  const skinListEl = document.getElementById('skin-list');

  const menuBestName = document.getElementById('menu-best-name');
  const menuBestScore = document.getElementById('menu-best-score');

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
  const hintP1Name = document.getElementById('hint-p1-name');
  const hintP2Name = document.getElementById('hint-p2-name');
  const btnTrickMortal = document.getElementById('btn-trick-mortal');
  const btnTrickSpiral = document.getElementById('btn-trick-spiral');

  const levelToast = document.getElementById('level-toast');
  const toastTitle = document.getElementById('toast-title');
  const toastSub = document.getElementById('toast-sub');

  const goBadge = document.getElementById('gameover-badge');
  const goReason = document.getElementById('gameover-reason');
  const goP1Label = document.getElementById('go-p1-label');
  const goP1Score = document.getElementById('go-p1-score');
  const goP2Row = document.getElementById('go-p2-row');
  const goP2Label = document.getElementById('go-p2-label');
  const goP2Score = document.getElementById('go-p2-score');
  const goBestScore = document.getElementById('go-best-score');
  const goNewRecord = document.getElementById('go-new-record');

  // Persistent Save State
  let saveData = loadSave();

  function getDefaultSave() {
    return {
      username: '',
      p2Username: 'Luigi',
      bestScore: 0,
      bestPlayer: '---',
      unlockedLevel: 1,
      selectedSkinId: 'mario',
      coins: 0,
      ownedItems: ['cap_classic'],
      equippedItems: { head: 'cap_classic', feet: null, back: null, neck: null },
      seenStory: false,
      muted: false
    };
  }

  function normalizeProfile(parsed = {}) {
    const defaults = getDefaultSave();
    return {
      ...defaults,
      ...parsed,
      coins: Math.max(0, Number(parsed.coins) || 0),
      bestScore: Math.max(0, Number(parsed.bestScore) || 0),
      unlockedLevel: Math.max(1, Number(parsed.unlockedLevel) || 1),
      ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : defaults.ownedItems,
      equippedItems: { ...defaults.equippedItems, ...(parsed.equippedItems || {}) }
    };
  }

  function loadSave() {
    if (Auth) {
      const sess = Auth.getCurrentSession();
      if (sess && sess.email) {
        const userProf = Auth.getLocalProfile(sess.email);
        if (userProf) {
          return normalizeProfile({ ...userProf, username: userProf.username || sess.name || '' });
        }
      }
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultSave();
      return normalizeProfile(JSON.parse(raw));
    } catch (_) {
      return getDefaultSave();
    }
  }

  function persistSave(syncCloud = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (_) {}
    if (syncCloud && Auth && Auth.getCurrentSession()) {
      Auth.syncProfile(saveData).catch(() => {});
    }
  }

  function applyAccountProfile(profile, fallbackName = '') {
    const keepMuted = saveData ? saveData.muted : false;
    saveData = normalizeProfile({
      ...profile,
      username: (profile && profile.username) || fallbackName || '',
      bestPlayer: (profile && profile.bestPlayer) || ((profile && Number(profile.bestScore) > 0) ? ((profile && profile.username) || fallbackName) : '---'),
      seenStory: Boolean(profile && profile.seenStory),
      muted: profile && typeof profile.muted === 'boolean' ? profile.muted : keepMuted
    });
    persistSave(false);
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
  let particles = [];
  let players = [];
  let lastTime = 0;
  let elapsedTime = 0;
  let runCoinsCollected = 0;
  let activeShopCategory = 'all';
  let toastTimer = null;
  const activePointers = new Map(); // pointerId -> playerIndex (0 or 1)

  // Resize & HiDPI Canvas setup
  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resizeCanvas);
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
  function syncMuteUI() {
    const icon = saveData.muted ? '🔇' : '🔊';
    btnMute.textContent = icon;
    btnMenuMute.textContent = icon;
    Audio.setMuted(saveData.muted);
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
        { text: 'Uma tempestade ancestral partiu o mundo em ilhas suspensas. Em meio aos raios, nosso valente ' },
        { text: 'gato rajado', hl: true },
        { text: ' foi separado de sua ' },
        { text: 'família', hl: true },
        { text: ' e de sua amada ' },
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
        { text: 'Além do horizonte existe a lendária ' },
        { text: 'Terra Firme', hl: true },
        { text: ' — o único refúgio seguro onde sua família o aguarda. Ele jurou cruzar os céus e juntar ' },
        { text: 'moedas douradas', hl: true },
        { text: ' até voltar para casa!' }
      ],
      choices: [
        { label: '🌅 "Rumo à Terra Firme!"', trick: 'mortal' },
        { label: '💛 "Espere por mim!"', trick: 'spiral' }
      ]
    },
    {
      chapter: 'ATO III DE IV • OS 4 ELEMENTOS',
      title: 'GELO, ÁGUA, FOGO E VENTO',
      speaker: '🎬 LEGENDA • DESAFIOS',
      mood: 'elements',
      segments: [
        { text: 'A cada ' },
        { text: '3 níveis', hl: true },
        { text: ', o chão se transforma em ' },
        { text: 'Gelo, Água, Fogo e Vento', hl: true },
        { text: ', com ilhas flutuantes, cones e zonas de ' },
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
        { text: 'Com ' },
        { text: '3 vidas', hl: true },
        { text: ', toque para pular e ' },
        { text: 'segure no ar', hl: true },
        { text: ' para planar mais longe. Use ' },
        { text: 'MORTAL (H)', hl: true },
        { text: ' e ' },
        { text: 'ESPIRAL (J)', hl: true },
        { text: ' — sua aventura começa agora!' }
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
      drawCone(storyCtx, { x: sw - 118, y: groundY - 34, w: 28, h: 34, inverted: false });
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
    if (btnStoryNext) {
      btnStoryNext.textContent = isLast
        ? (storyAutoStartGame ? 'COMEÇAR A JOGAR ▶' : 'CONCLUIR ▶')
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
    const realm = getRealmForLevel(lvl);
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

  function updateEquippedSummary() {
    if (!shopEquippedSummary) return;
    const eq = saveData.equippedItems || {};
    const names = ['head', 'feet', 'back', 'neck']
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

      card.innerHTML = `
        <div>
          <div class="shop-card-top">
            <span class="shop-item-icon">${item.icon}</span>
            <span class="rarity-tag ${item.rarity}">${rInfo.label}</span>
          </div>
          <div class="shop-item-name">${item.name}</div>
          <div class="shop-item-desc">${item.desc}</div>
        </div>
        <button type="button" class="shop-buy-btn ${btnClass}">${btnLabel}</button>
      `;

      const actionBtn = card.querySelector('button');
      actionBtn.addEventListener('click', () => {
        Audio.unlock();
        if (isEquipped) {
          saveData.equippedItems[item.slot] = null;
          persistSave(true);
          renderShop();
          return;
        }
        if (owned) {
          saveData.equippedItems[item.slot] = item.id;
          Audio.playLand();
          persistSave(true);
          renderShop();
          return;
        }
        if (saveData.coins >= item.price) {
          saveData.coins -= item.price;
          saveData.ownedItems.push(item.id);
          saveData.equippedItems[item.slot] = item.id;
          Audio.playCoin();
          persistSave(true);
          renderShop();
          showToast(`${item.icon} ITEM COMPRADO!`, `${item.name} equipado no gatinho!`);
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
      x: pw * 0.48,
      y: ph - 26 - 18,
      vy: 0,
      radius: 18,
      onGround: true,
      invulnTimer: 0,
      trick: null,
      trickAngle: 0,
      trail: [],
      equipped: saveData.equippedItems
    };
    const previewSkin = getSkinById(saveData.selectedSkinId);
    drawBird(shopPreviewCtx, previewBird, previewSkin, elapsedTime, null, 1, ph - 26);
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
  }

  function setMode(newMode) {
    mode = newMode;
    btnModeSingle.classList.toggle('active', mode === 'single');
    btnModeDual.classList.toggle('active', mode === 'dual');
    p2InputGroup.classList.toggle('hidden', mode === 'single');
    inputsGrid.classList.toggle('dual', mode === 'dual');
  }

  // Show screens
  function showScreen(screenName) {
    gameState = screenName;
    if (screenName !== 'playing') {
      paused = false;
      pauseStartTime = 0;
      pauseScreen.classList.add('hidden');
    }
    storyScreen.classList.toggle('hidden', screenName !== 'story');
    if (authScreen) authScreen.classList.toggle('hidden', screenName !== 'auth');
    menuScreen.classList.toggle('hidden', screenName !== 'menu');
    if (rankingScreen) rankingScreen.classList.toggle('hidden', screenName !== 'ranking');
    if (shopScreen) shopScreen.classList.toggle('hidden', screenName !== 'shop');
    gameoverScreen.classList.toggle('hidden', screenName !== 'gameover');
    hud.classList.toggle('hidden', screenName !== 'playing');
  }

  function togglePause() {
    if (gameState !== 'playing') return;
    paused = !paused;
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

    // No obstacles until platform 15
    if (isIntro) {
      if (Math.random() < 0.7) {
        const coinOffset = isInv ? 48 : -48;
        coins.push({
          x: last.x + last.w + gap * 0.5,
          y: (isInv ? Math.max(lastSurface, nextSurface) : Math.min(lastSurface, nextSurface)) + coinOffset,
          collected: false
        });
      }
      return;
    }

    // Place obstacles ONLY where the jump is easy and there is enough space to charge
    const heightDiff = Math.abs(nextSurface - lastSurface);
    const easyTransition = heightDiff <= 55;
    const invConeBoost = isInv ? Math.min(0.28, (invertedTier - 1) * 0.1) : 0;
    const coneChance = Math.min(0.85, 0.38 + (currentLevel - 1) * 0.06 + invConeBoost);
    const coneRoll = Math.random();
    let placedConeOnPlat = null;

    if (easyTransition && platW >= (isInv && invertedTier >= 2 ? 190 : 230) && coneRoll < coneChance * 0.72) {
      const coneH = 38 + Math.random() * 18;
      const coneW = 34;
      const coneX = nextX + platW * 0.64; // >= 147px runway before cone
      placedConeOnPlat = { x: coneX, w: coneW, h: coneH };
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
    } else if (!isInv && easyTransition && gap <= 115 && coneRoll < coneChance) {
      const coneH = 40 + Math.random() * 14;
      const coneW = 34;
      const gapMidX = last.x + last.w + gap * 0.5 - coneW / 2;
      const ceilingY = Math.min(lastSurface, nextSurface) - 115 - coneH;
      if (ceilingY >= 64) {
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
    } else if (Math.random() < 0.65) {
      const coinOffset = isInv ? 48 : -48;
      coins.push({
        x: last.x + last.w + gap * 0.5,
        y: (isInv ? Math.max(lastSurface, nextSurface) : Math.min(lastSurface, nextSurface)) + coinOffset,
        collected: false
      });
    }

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

  function createPlayer(index, name, skin) {
    const startPlat = platforms[0];
    const anchorX = mode === 'dual'
      ? Math.max(54, width * (index === 0 ? 0.24 : 0.15))
      : Math.max(56, width * (width < 480 ? 0.20 : 0.24));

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
      lives: 3,
      maxLives: 3,
      invulnTimer: 0,
      trail: [],
      equipped: index === 0
        ? { ...saveData.equippedItems }
        : { head: 'cap_classic', feet: null, back: null, neck: null },
      platformsPassed: 0,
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

    const p1Name = (usernameInput.value || '').trim() || 'Jogador 1';
    const p2Name = (p2UsernameInput.value || '').trim() || 'Jogador 2';
    saveData.username = p1Name;
    saveData.p2Username = p2Name;
    persistSave(true);

    scrollX = 0;
    currentLevel = 1;
    platformCount = 1;
    runCoinsCollected = 0;
    scrollSpeed = 155;
    invertedMode = false;
    invertedTimer = 0;
    invertedEndTime = 0;
    invertedTier = 0;
    lastInvertedTriggerLevel = 0;
    hudInverted.classList.add('hidden');
    platforms = [];
    cones = [];
    coins = [];
    hearts = [];
    heartCooldown = 0;
    particles = [];
    activePointers.clear();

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
    syncLivesHUD();

    showScreen('playing');
  }

  // Instant Jump + Hold-to-Sustain-Air-Time Controls
  function beginJump(playerIndex, trickType = null) {
    if (gameState !== 'playing') return;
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
      }
      Audio.playJump(0.5);
      spawnParticles(p.x, p.y + gravDir * p.radius, p.skin.trailColor, 6);
    } else if (trickType) {
      p.trick = trickType;
      p.trickAngle = 0;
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

  // Prevent iOS Safari context menu / double-tap zoom
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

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

    // Cat tricks: Space + H (Mortal) and Space + J (Spiral)
    if (e.code === 'KeyH' && (pressedKeys.has('Space') || (players[0] && !players[0].onGround))) {
      e.preventDefault();
      pressedKeys.add(e.code);
      triggerTrick(0, 'mortal');
      return;
    }
    if (e.code === 'KeyJ' && (pressedKeys.has('Space') || (players[0] && !players[0].onGround))) {
      e.preventDefault();
      pressedKeys.add(e.code);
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

    if (e.code === 'KeyH' || e.code === 'KeyJ') return;

    if (mode === 'single' && (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')) {
      endJumpHold(0);
    } else if (mode === 'dual') {
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'KeyA') {
        endJumpHold(0);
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

  function handlePlayerDamage(p, reason, forceRescue = false) {
    if (!p.alive) return;
    if (p.invulnTimer > 0 && !forceRescue) return;

    if (p.lives > 1) {
      p.lives -= 1;
      p.invulnTimer = 1.7;
      p.charging = false;
      p.trick = null;
      p.trickAngle = 0;
      Audio.playHit();
      spawnParticles(p.x, p.y, '#f43f5e', 14);
      syncLivesHUD();
      showToast('💔 -1 VIDA!', `Restam ${p.lives} ${p.lives === 1 ? 'vida' : 'vidas'}!`);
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
    p.charging = false;
    p.deathReason = reason;
    Audio.playHit();
    spawnParticles(p.x, p.y, '#ef4444', 18);

    // Check if all players are out
    if (players.every((pl) => !pl.alive)) {
      triggerGameOver();
    }
  }

  function triggerGameOver() {
    Audio.playGameOver();

    const p1 = players[0];
    const p2 = players[1];
    const topRunScore = p2 ? Math.max(p1.score, p2.score) : p1.score;
    const topRunName = p2 && p2.score > p1.score ? p2.name : p1.name;

    let isNewRecord = false;
    if (topRunScore > saveData.bestScore) {
      saveData.bestScore = topRunScore;
      saveData.bestPlayer = topRunName;
      isNewRecord = true;
    }
    persistSave(true);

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

  function updateLevelProgress(maxPlatformsPassed) {
    const newLvl = getLevelForPlatforms(maxPlatformsPassed);
    if (newLvl > currentLevel) {
      const prevRealm = getRealmForLevel(currentLevel);
      currentLevel = newLvl;
      const newRealm = getRealmForLevel(currentLevel);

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
      if (currentLevel > saveData.unlockedLevel) {
        saveData.unlockedLevel = Math.min(SKINS.length, currentLevel);
        saveData.selectedSkinId = newSkin.id;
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
    Audio.playLevelUp();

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
    platforms = [];

    const safeBottomY = Math.max(95, Math.min(height * 0.30, minPlayerY - 48));
    platformCount += 1;
    platforms.push(createPlatform(Math.max(10, anchorX - 90), safeBottomY, Math.max(340, width * 0.58), true));
    while (platforms[platforms.length - 1].x < width + 450) {
      spawnNextPlatform();
    }

    for (const p of players) {
      if (!p.alive) continue;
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
    Audio.playLevelUp();
    showToast(`✅ MODO NORMAL!`, `Você sobreviveu ao Invertido #${invertedTier}!`);

    const anchorX = players[0] ? players[0].x : width * 0.24;
    const maxPlayerY = players.reduce((maxY, p) => (p.alive ? Math.max(maxY, p.y) : maxY), height * 0.5);
    cones = cones.filter((c) => c.x + c.w < anchorX - 20);
    hearts = hearts.filter((h) => h.x < anchorX - 20);
    platforms = [];

    const safeTopY = Math.min(height - 75, Math.max(height * 0.68, maxPlayerY + 48));
    platformCount += 1;
    platforms.push(createPlatform(Math.max(10, anchorX - 90), safeTopY, Math.max(360, width * 0.62), false));
    while (platforms[platforms.length - 1].x < width + 450) {
      spawnNextPlatform();
    }

    for (const p of players) {
      if (!p.alive) continue;
      p.onGround = false;
      p.charging = false;
      p.vy = 180;
    }
  }

  // Main Update Step
  function update(dt) {
    elapsedTime += dt;

    if (gameState !== 'playing') {
      if (gameState === 'story') {
        updateStoryScene(dt);
      }
      // Gentle background scroll on menu
      scrollX += 45 * dt;
      return;
    }
    if (paused) {
      return;
    }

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

    // Move platforms, cones, coins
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

    // Prune offscreen & spawn ahead
    platforms = platforms.filter((p) => p.x + p.w > -120);
    cones = cones.filter((c) => c.x + c.w > -80);
    coins = coins.filter((c) => c.x > -60 && !c.collected);
    hearts = hearts.filter((h) => h.x > -60 && !h.collected);

    while (platforms.length > 0 && platforms[platforms.length - 1].x < width + 450) {
      spawnNextPlatform();
    }

    const gravDir = invertedMode ? -1 : 1;

    // Update players
    let highestPlatformsPassed = 0;

    for (const p of players) {
      if (!p.alive) continue;

      if (p.invulnTimer > 0) {
        p.invulnTimer = Math.max(0, p.invulnTimer - dt);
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
          if (Math.random() < 0.45) spawnParticles(p.x, p.y, '#fde047', 1);
        } else if (p.trick === 'spiral') {
          p.trickAngle += dt * Math.PI * 4.5;
          if (Math.random() < 0.45) spawnParticles(p.x, p.y, '#38bdf8', 1);
        }
      }

      // Platform ground & ledge check (supports normal and inverted ceiling platforms)
      let landed = false;
      for (const plat of platforms) {
        const withinX = p.x + p.radius * 0.65 > plat.x && p.x - p.radius * 0.65 < plat.x + plat.w;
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
            p.trick = null;
            p.trickAngle = 0;
            landed = true;

            if (!plat.scoredBy.has(p.index) && plat.number > 1) {
              plat.scoredBy.add(p.index);
              p.platformsPassed += 1;
              p.score += 1;
            }
            break;
          }

          if (p.invulnTimer <= 0 && p.x + p.radius > plat.x && p.x - p.radius < plat.x + 14 &&
              p.y + p.radius > plat.y + 12 && p.y - p.radius < plat.y + plat.h) {
            handlePlayerDamage(p, 'BATEU NA PLATAFORMA!', true);
            break;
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
            p.trick = null;
            p.trickAngle = 0;
            landed = true;

            if (!plat.scoredBy.has(p.index) && plat.number > 1) {
              plat.scoredBy.add(p.index);
              p.platformsPassed += 1;
              p.score += 1;
            }
            break;
          }

          if (p.invulnTimer <= 0 && p.x + p.radius > plat.x && p.x - p.radius < plat.x + 14 &&
              p.y + p.radius > plat.y && p.y - p.radius < platBottom - 18) {
            handlePlayerDamage(p, 'BATEU NA PLATAFORMA!', true);
            break;
          }
        }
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
            p.trick = null;
            p.trickAngle = 0;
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

      // Check cones
      for (const cone of cones) {
        if (hitsCone(p, cone)) {
          handlePlayerDamage(p, 'BATEU NO CONE!', false);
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
          runCoinsCollected += 1;
          saveData.coins = (saveData.coins || 0) + 1;
          persistSave();
          syncCoinsUI();
          Audio.playCoin();
          spawnParticles(coin.x, coin.y, '#fbd000', 10);
        }
      }

      // Check rare hearts (restore +1 life)
      for (const heart of hearts) {
        if (heart.collected) continue;
        const dx = p.x - heart.x;
        const dy = p.y - heart.y;
        if (dx * dx + dy * dy < (p.radius + 15) * (p.radius + 15)) {
          heart.collected = true;
          Audio.playLevelUp();
          spawnParticles(heart.x, heart.y, '#fb7185', 14);
          if (p.lives < p.maxLives) {
            p.lives += 1;
            syncLivesHUD();
            showToast('❤️ +1 VIDA!', `${p.name} recuperou 1 vida (${p.lives}/${p.maxLives})`);
          } else {
            p.score += 5;
            showToast('❤️ VIDA CHEIA!', '+5 pontos bônus!');
          }
        }
      }

      // Fall into abyss (bottom in normal mode, top in inverted mode)
      if (!invertedMode) {
        if (p.y - p.radius > height + 30) {
          handlePlayerDamage(p, 'CAIU NO ABISMO!', true);
          continue;
        }
        if (p.y - p.radius < 0) {
          p.y = p.radius;
          p.vy = Math.max(0, p.vy * 0.2);
        }
      } else {
        if (p.y + p.radius < -30) {
          handlePlayerDamage(p, 'VOOU PARA O ESPAÇO!', true);
          continue;
        }
        if (p.y + p.radius > height) {
          p.y = height - p.radius;
          p.vy = Math.min(0, p.vy * 0.2);
        }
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
    drawBackground(ctx, width, height, scrollX, currentLevel, invertedMode, elapsedTime);

    if (gameState === 'story') {
      renderStoryScene();
    }

    if (gameState === 'shop') {
      renderShopPreview();
    }

    if (gameState === 'playing' || gameState === 'gameover') {
      for (const plat of platforms) {
        drawPlatform(ctx, plat, currentLevel, elapsedTime);
      }
      for (const cone of cones) {
        drawCone(ctx, cone);
      }
      for (const coin of coins) {
        drawCoin(ctx, coin, elapsedTime);
      }
      for (const heart of hearts) {
        drawHeart(ctx, heart, elapsedTime);
      }
      const gravDir = invertedMode ? -1 : 1;
      for (const p of players) {
        if (!p.alive) continue;
        // Find platform directly beneath cat for realistic altitude-responsive shadow
        const under = platforms.find((pl) => p.x + 14 > pl.x && p.x - 14 < pl.x + pl.w && pl.inverted === invertedMode);
        const shadowPlatY = under ? getPlatSurfaceY(under) : null;
        drawBird(ctx, p, p.skin, elapsedTime, mode === 'dual' ? `P${p.index + 1}` : null, gravDir, shadowPlatY);
        drawChargeIndicator(p);
      }
      for (const pt of particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;
    }
  }

  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
    lastTime = timestamp;

    update(dt);
    render();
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

      // On first entry for this user (!seenStory), play the interactive subtitled story once, then start playing!
      if (!saveData.seenStory) {
        startStoryIntro({ autoStartGame: true });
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
  if (btnPauseMenu) {
    btnPauseMenu.addEventListener('click', () => {
      syncMenuUI();
      showScreen('menu');
    });
  }

  btnMute.addEventListener('click', (e) => { e.currentTarget.blur(); toggleMute(); });
  btnMenuMute.addEventListener('click', toggleMute);

  // On-screen Mortal & Spiral touch buttons (instant jump + hold-to-stay-airborne, or tap mid-air)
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
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.currentTarget.blur();
    });
  }
  bindTrickButton(btnTrickMortal, 'mortal');
  bindTrickButton(btnTrickSpiral, 'spiral');

  

  // Initialize: check logged-in session; play interactive story once on first entry, then straight to gameplay
  syncMenuUI();
  setMode('single');
  const initialSession = Auth ? Auth.getCurrentSession() : null;
  if (initialSession && initialSession.email) {
    if (!saveData.seenStory) {
      startStoryIntro({ autoStartGame: true });
    } else {
      showScreen('menu');
    }
  } else {
    setAuthTab('login');
    showScreen('auth');
  }
  requestAnimationFrame(loop);
})();
