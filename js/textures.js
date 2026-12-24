/**
 * Mario-inspired procedural textures, backgrounds, obstacles, and unlockable skins.
 */
window.GameTextures = (() => {
  const SKINS = [
    {
      id: 'mario',
      name: 'Mario',
      reqLevel: 1,
      reqScore: 0,
      emoji: 'M',
      capColor: '#e52521',
      capBadge: 'M',
      bodyColor: '#df7b26',
      stripeColor: '#923d0d',
      bellyColor: '#fff8f0',
      wingColor: '#c46218',
      eyeColor: '#f59e0b',
      trailColor: 'rgba(249, 115, 22, 0.55)'
    },
    {
      id: 'luigi',
      name: 'Luigi',
      reqLevel: 2,
      reqScore: 20,
      emoji: '💚',
      capColor: '#43b047',
      capBadge: 'L',
      bodyColor: '#d97724',
      stripeColor: '#7c2d12',
      bellyColor: '#f0fdf4',
      wingColor: '#b45309',
      eyeColor: '#84cc16',
      trailColor: 'rgba(134, 239, 172, 0.65)'
    },
    {
      id: 'fire',
      name: 'Fogo',
      reqLevel: 3,
      reqScore: 40,
      emoji: '🔥',
      capColor: '#ffffff',
      capBadge: '★',
      bodyColor: '#ea580c',
      stripeColor: '#7f1d1d',
      bellyColor: '#fffbeb',
      wingColor: '#c2410c',
      eyeColor: '#facc15',
      trailColor: 'rgba(249, 115, 22, 0.75)'
    },
    {
      id: 'star',
      name: 'Estrela',
      reqLevel: 4,
      reqScore: 60,
      emoji: '⭐',
      capColor: '#fde047',
      capBadge: '✦',
      bodyColor: '#f59e0b',
      stripeColor: '#b45309',
      bellyColor: '#fefce8',
      wingColor: '#d97706',
      eyeColor: '#38bdf8',
      trailColor: 'rgba(253, 224, 71, 0.85)'
    },
    {
      id: 'bowser',
      name: 'Sombra',
      reqLevel: 5,
      reqScore: 80,
      emoji: '👑',
      capColor: '#581c87',
      capBadge: '♛',
      bodyColor: '#6b21a8',
      stripeColor: '#3b0764',
      bellyColor: '#f3e8ff',
      wingColor: '#4c1d95',
      eyeColor: '#f43f5e',
      trailColor: 'rgba(192, 132, 252, 0.75)'
    },
    {
      id: 'cyber',
      name: 'Cyber',
      reqLevel: 6,
      reqScore: 100,
      emoji: '🤖',
      capColor: '#06b6d4',
      capBadge: 'C',
      bodyColor: '#334155',
      stripeColor: '#0f172a',
      bellyColor: '#e0f2fe',
      wingColor: '#1e293b',
      eyeColor: '#22d3ee',
      trailColor: 'rgba(34, 211, 238, 0.78)'
    },
    {
      id: 'sonic',
      name: 'Relâmpago',
      reqLevel: 7,
      reqScore: 120,
      emoji: '⚡',
      capColor: '#2563eb',
      capBadge: '⚡',
      bodyColor: '#1d4ed8',
      stripeColor: '#1e3a8a',
      bellyColor: '#fef3c7',
      wingColor: '#1e40af',
      eyeColor: '#22c55e',
      trailColor: 'rgba(59, 130, 246, 0.80)'
    },
    {
      id: 'link',
      name: 'Guardião',
      reqLevel: 8,
      reqScore: 140,
      emoji: '🗡️',
      capColor: '#15803d',
      capBadge: '▲',
      bodyColor: '#ca8a04',
      stripeColor: '#713f12',
      bellyColor: '#fef9c3',
      wingColor: '#a16207',
      eyeColor: '#0ea5e9',
      trailColor: 'rgba(34, 197, 94, 0.75)'
    },
    {
      id: 'frost',
      name: 'Glacial',
      reqLevel: 9,
      reqScore: 160,
      emoji: '❄️',
      capColor: '#7dd3fc',
      capBadge: '❄',
      bodyColor: '#cbd5e1',
      stripeColor: '#475569',
      bellyColor: '#ffffff',
      wingColor: '#64748b',
      eyeColor: '#38bdf8',
      trailColor: 'rgba(186, 230, 253, 0.84)'
    },
    {
      id: 'royal_gold',
      name: 'Faraó',
      reqLevel: 10,
      reqScore: 180,
      emoji: '🌞',
      capColor: '#facc15',
      capBadge: '☀',
      bodyColor: '#eab308',
      stripeColor: '#78350f',
      bellyColor: '#fffbeb',
      wingColor: '#a16207',
      eyeColor: '#f43f5e',
      trailColor: 'rgba(253, 224, 71, 0.86)'
    }
  ];

  const RARITY_INFO = {
    comum: { label: 'Comum', order: 1 },
    raro: { label: 'Raro', order: 2 },
    epico: { label: 'Épico', order: 3 },
    lendario: { label: 'Lendário', order: 4 },
    mitico: { label: 'Mítico', order: 5 }
  };

  // Multi-slot non-overlapping wardrobe inspired by games & real-world attire
  const SHOP_ITEMS = [
    // HEAD (Cabeça / Chapéus / Elmos / Capuzes)
    { id: 'cap_classic', slot: 'head', name: 'Boné Clássico', rarity: 'comum', price: 0, icon: '🎩', desc: 'O boné original da aventura.' },
    { id: 'bandana_ninja', slot: 'head', name: 'Bandana Sombria', rarity: 'comum', price: 120, icon: '⚡', desc: 'Faixa ninja com placa metálica.' },
    { id: 'hat_explorer', slot: 'head', name: 'Chapéu Explorador', rarity: 'raro', price: 600, icon: '🤠', desc: 'Para desbravar rumo à Terra Firme.' },
    { id: 'cap_pirate', slot: 'head', name: 'Chapéu Pirata', rarity: 'raro', price: 1200, icon: '🏴‍☠️', desc: 'Tricórnio corsário dos sete mares.' },
    { id: 'helm_viking', slot: 'head', name: 'Elmo Viking', rarity: 'epico', price: 3800, icon: '⚔️', desc: 'Elmo forjado com chifres de marfim.' },
    { id: 'hat_wizard', slot: 'head', name: 'Chapéu Arcano', rarity: 'epico', price: 4200, icon: '🧙', desc: 'Pontudo azul-marinho com estrelas.' },
    { id: 'hood_assassin', slot: 'head', name: 'Capuz de Sombra', rarity: 'epico', price: 5200, icon: '🗡️', desc: 'Capuz clássico dos mestres ágeis.' },
    { id: 'crown_royal', slot: 'head', name: 'Coroa de Diamantes', rarity: 'lendario', price: 13500, icon: '👑', desc: 'Ouro maciço cravejado de rubis.' },
    { id: 'helm_samurai', slot: 'head', name: 'Kabuto Samurai', rarity: 'lendario', price: 14500, icon: '⛩️', desc: 'Armadura feudal com meia-lua dourada.' },
    { id: 'halo_celestial', slot: 'head', name: 'Auréola Celestial', rarity: 'mitico', price: 18000, icon: '😇', desc: 'Brilho divino suspenso sobre as orelhas.' },

    // FACE (Óculos, Visores & Máscaras — combina livremente com chapéus e adornos!)
    { id: 'monocle_gentle', slot: 'face', name: 'Monóculo Inglês', rarity: 'comum', price: 260, icon: '🔍', desc: 'Elegância clássica com aro dourado.' },
    { id: 'glasses_aviator', slot: 'face', name: 'Óculos Aviador', rarity: 'raro', price: 450, icon: '🕶️', desc: 'Lentes escuras com aro de ouro.' },
    { id: 'goggles_pilot', slot: 'face', name: 'Óculos Steampunk', rarity: 'raro', price: 1400, icon: '⚙️', desc: 'Lentes de bronze de piloto e aventureiro.' },
    { id: 'visor_cyber', slot: 'face', name: 'Visor Cibernético', rarity: 'epico', price: 4800, icon: '🤖', desc: 'Scanner neon azul estilo futurista.' },
    { id: 'mask_kitsune', slot: 'face', name: 'Máscara Shinobi', rarity: 'lendario', price: 9800, icon: '🎭', desc: 'Meia-máscara tática sem cobrir os olhos.' },

    // FEET (Botas & Tênis)
    { id: 'boots_leather', slot: 'feet', name: 'Botas de Couro', rarity: 'comum', price: 150, icon: '🥾', desc: 'Botas macias com fivela dourada.' },
    { id: 'boots_winged', slot: 'feet', name: 'Botas Aladas', rarity: 'raro', price: 950, icon: '🕊️', desc: 'Botas rubras com asinhas velozes.' },
    { id: 'sneakers_turbo', slot: 'feet', name: 'Tênis Turbo', rarity: 'raro', price: 1800, icon: '👟', desc: 'Tênis vermelho de velocista dos games.' },
    { id: 'boots_crystal', slot: 'feet', name: 'Botas Glaciais', rarity: 'epico', price: 3000, icon: '❄️', desc: 'Forjadas em cristal puro do gelo.' },
    { id: 'boots_space', slot: 'feet', name: 'Botas Espaciais', rarity: 'epico', price: 5400, icon: '🚀', desc: 'Botas pressurizadas da estação lunar.' },
    { id: 'boots_gold', slot: 'feet', name: 'Botas Imperiais', rarity: 'lendario', price: 7500, icon: '✨', desc: 'Grevas reluzentes da realeza.' },

    // BACK (Capas, Mochilas & Asas)
    { id: 'scarf_wind', slot: 'back', name: 'Cachecol do Vento', rarity: 'comum', price: 180, icon: '💨', desc: 'Fitas longas azul-celeste ao vento.' },
    { id: 'cape_forest', slot: 'back', name: 'Capa do Guardião', rarity: 'raro', price: 770, icon: '🍃', desc: 'Manto verde-esmeralda de viajante.' },
    { id: 'quiver_hunter', slot: 'back', name: 'Aljava de Arqueiro', rarity: 'raro', price: 1650, icon: '🏹', desc: 'Aljava de couro com flechas na costa.' },
    { id: 'cape_royal', slot: 'back', name: 'Capa Real Carmesim', rarity: 'epico', price: 4500, icon: '🚩', desc: 'Veludo imperial com arminho branco.' },
    { id: 'cape_cosmic', slot: 'back', name: 'Capa da Galáxia', rarity: 'lendario', price: 11000, icon: '🌌', desc: 'Tecido estelar com brilho cósmico.' },
    { id: 'jetpack_turbo', slot: 'back', name: 'Mochila a Jato', rarity: 'lendario', price: 16500, icon: '🚀', desc: 'Propulsor espacial com chama de plasma.' },
    { id: 'wings_olympus', slot: 'back', name: 'Asas do Olimpo', rarity: 'mitico', price: 24000, icon: '🌟', desc: 'Asas douradas sagradas em movimento.' },
    { id: 'wings_dragon', slot: 'back', name: 'Asas de Dragão', rarity: 'mitico', price: 28000, icon: '🐉', desc: 'Asas dracônicas lendárias de rubi.' },

    // NECK / BODY (Pescoço & Tronco — combina livremente com Rosto, Cabeça, Costas e Botas!)
    { id: 'collar_bell', slot: 'neck', name: 'Coleira com Guizo', rarity: 'comum', price: 80, icon: '🔔', desc: 'Coleira vermelha com guizo dourado.' },
    { id: 'tie_detective', slot: 'neck', name: 'Gravata Clássica', rarity: 'comum', price: 220, icon: '👔', desc: 'Gravata vermelha de agente secreto.' },
    { id: 'lei_aloha', slot: 'neck', name: 'Colar Havaiano', rarity: 'raro', price: 850, icon: '🌺', desc: 'Guirlanda alegre de flores tropicais.' },
    { id: 'amulet_elements', slot: 'neck', name: 'Amuleto Elemental', rarity: 'epico', price: 2200, icon: '💎', desc: 'Cristal místico dos 4 elementos.' },
    { id: 'suit_astronaut', slot: 'neck', name: 'Traje Espacial', rarity: 'epico', price: 6400, icon: '🎖️', desc: 'Colete branco lunar com painel LED.' },
    { id: 'armor_paladin', slot: 'neck', name: 'Armadura Real', rarity: 'lendario', price: 9200, icon: '🛡️', desc: 'Peitoral esculpido em prata e ouro.' }
  ];

  const REALMS = [
    {
      id: 'ice',
      name: 'Gelo',
      badge: '❄️ GELO',
      pillBg: 'linear-gradient(135deg, #0284c7, #38bdf8)',
      pillBorder: '#e0f2fe',
      ambientTint: 'rgba(186, 230, 253, 0.14)'
    },
    {
      id: 'water',
      name: 'Água',
      badge: '💧 ÁGUA',
      pillBg: 'linear-gradient(135deg, #1d4ed8, #06b6d4)',
      pillBorder: '#cffafe',
      ambientTint: 'rgba(103, 232, 249, 0.14)'
    },
    {
      id: 'fire',
      name: 'Fogo',
      badge: '🔥 FOGO',
      pillBg: 'linear-gradient(135deg, #b91c1c, #f97316)',
      pillBorder: '#fed7aa',
      ambientTint: 'rgba(251, 146, 60, 0.14)'
    },
    {
      id: 'wind',
      name: 'Vento',
      badge: '🌪️ VENTO',
      pillBg: 'linear-gradient(135deg, #0f766e, #34d399)',
      pillBorder: '#d1fae5',
      ambientTint: 'rgba(167, 243, 208, 0.12)'
    }
  ];

  function getRealmForLevel(level) {
    const idx = Math.floor((Math.max(1, level) - 1) / 3) % REALMS.length;
    return REALMS[idx];
  }

  function getRealmByIdOrLevel(level, climateOverride = null) {
    if (climateOverride && climateOverride !== 'auto') {
      if (climateOverride === 'storm') {
        return {
          ...REALMS[1],
          id: 'storm',
          name: 'Tempestade',
          badge: '⛈️ TEMPESTADE',
          ambientTint: 'rgba(51, 65, 85, 0.22)'
        };
      }
      const match = REALMS.find((r) => r.id === climateOverride);
      if (match) return match;
    }
    return getRealmForLevel(level);
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function lerpColor(hexA, hexB, t) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return `rgb(${r}, ${g}, ${bl})`;
  }

  function getCatPalette(skin) {
    const s = skin || SKINS[0];
    const body = s.bodyColor || '#ea580c';
    const wing = s.wingColor || '#c2410c';
    const belly = s.bellyColor || '#fff7ed';
    return {
      bodyHi: lerpColor(body, '#ffffff', 0.22),
      bodyMid: body,
      bodyShade: wing,
      bodyDeep: lerpColor(wing, '#0f172a', 0.26),
      belly: belly,
      bellyShade: lerpColor(belly, '#cbd5e1', 0.28),
      stripe: s.stripeColor || '#7c2d12',
      eye: s.eyeColor || '#f59e0b',
      outline: 'rgba(42, 22, 10, 0.78)'
    };
  }

  function drawFelinePaw(ctx, px, py, rx, ry, fillTop, fillBot, outline, facingSign = 1, showClaws = false, showPad = false) {
    const pGrad = ctx.createLinearGradient(px, py - ry, px, py + ry);
    pGrad.addColorStop(0, fillTop);
    pGrad.addColorStop(1, fillBot);
    const tipX = px + facingSign * rx;
    const heelX = px - facingSign * rx * 0.72;

    ctx.beginPath();
    ctx.moveTo(heelX, py + ry * 0.65);
    ctx.quadraticCurveTo(px - facingSign * rx * 0.2, py - ry * 1.15, tipX, py - ry * 0.15);
    // Scalloped 3-toe digitigrade feline paw contour
    ctx.quadraticCurveTo(tipX + facingSign * 0.9, py + ry * 0.68, tipX - facingSign * rx * 0.35, py + ry * 0.85);
    ctx.quadraticCurveTo(px + facingSign * rx * 0.1, py + ry * 1.05, px - facingSign * rx * 0.15, py + ry * 0.82);
    ctx.quadraticCurveTo(heelX, py + ry * 0.92, heelX, py + ry * 0.65);
    ctx.closePath();
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = outline;
    ctx.stroke();

    // Subtle feline toe separation lines
    ctx.strokeStyle = 'rgba(42, 22, 10, 0.28)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(px + facingSign * rx * 0.35, py + ry * 0.15);
    ctx.lineTo(px + facingSign * rx * 0.42, py + ry * 0.82);
    ctx.moveTo(px - facingSign * rx * 0.05, py + ry * 0.25);
    ctx.lineTo(px - facingSign * rx * 0.05, py + ry * 0.82);
    ctx.stroke();

    if (showPad) {
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.arc(px + facingSign * 0.2, py + 0.1, Math.min(rx, ry) * 0.56, 0, Math.PI * 2);
      ctx.fill();
    }

    if (showClaws) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.lineWidth = 0.95;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tipX - facingSign * 0.3, py - ry * 0.28);
      ctx.lineTo(tipX + facingSign * 2.8, py - ry * 0.45);
      ctx.moveTo(tipX - facingSign * 0.1, py + ry * 0.35);
      ctx.lineTo(tipX + facingSign * 3.0, py + ry * 0.38);
      ctx.stroke();
    }
  }

  const SKY_KEYFRAMES = [
    // 0: Dia Ensolarado
    {
      top: '#3b82f6', mid: '#7dd3fc', horizon: '#e0f2fe',
      farHill: '#6c9be0', hillTop: '#43b047', hillBot: '#257029',
      cloudTop: '#ffffff', cloudBot: '#bae6fd', mist: '#ffffff', night: 0
    },
    // 1: Entardecer (Pôr do Sol)
    {
      top: '#6d28d9', mid: '#f97316', horizon: '#fde047',
      farHill: '#9a5a7a', hillTop: '#658534', hillBot: '#364a1a',
      cloudTop: '#ffedd5', cloudBot: '#fda4af', mist: '#fdba74', night: 0.22
    },
    // 2: Noite Estrelada (com Lua)
    {
      top: '#090d24', mid: '#172554', horizon: '#312e81',
      farHill: '#1e2759', hillTop: '#164e3f', hillBot: '#0a2921',
      cloudTop: '#94a3b8', cloudBot: '#334155', mist: '#312e81', night: 1
    },
    // 3: Amanhecer -> Nascer do Sol suave rumo ao Dia
    {
      top: '#315496', mid: '#f9a8d4', horizon: '#fef08a',
      farHill: '#7a7db8', hillTop: '#3a9b47', hillBot: '#1d5e27',
      cloudTop: '#fff1f2', cloudBot: '#cbd5e1', mist: '#fde68a', night: 0.05
    }
  ];

  function sampleSkyCycle(phase) {
    const n = SKY_KEYFRAMES.length;
    const wrapped = ((phase % n) + n) % n;
    const idxA = Math.floor(wrapped);
    const idxB = (idxA + 1) % n;
    const frac = wrapped - idxA;
    // Smoothstep easing for ultra-fluid transitions
    const t = frac * frac * (3 - 2 * frac);
    const A = SKY_KEYFRAMES[idxA];
    const B = SKY_KEYFRAMES[idxB];
    return {
      top: lerpColor(A.top, B.top, t),
      mid: lerpColor(A.mid, B.mid, t),
      horizon: lerpColor(A.horizon, B.horizon, t),
      farHill: lerpColor(A.farHill, B.farHill, t),
      hillTop: lerpColor(A.hillTop, B.hillTop, t),
      hillBot: lerpColor(A.hillBot, B.hillBot, t),
      cloudTop: lerpColor(A.cloudTop, B.cloudTop, t),
      cloudBot: lerpColor(A.cloudBot, B.cloudBot, t),
      mist: lerpColor(A.mist, B.mist, t),
      night: A.night + (B.night - A.night) * t,
      cyclePos: wrapped
    };
  }

  let smoothSkyPhase = 0;
  let lastBgTime = 0;
  let stormBlend = 0;
  let prevClimateOverride = null;

  function resetSkyPhase(phase = 0) {
    smoothSkyPhase = Number.isFinite(Number(phase)) ? Number(phase) : 0;
    lastBgTime = 0;
    stormBlend = 0;
    prevClimateOverride = null;
  }

  function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function lerpCssColor(rgbA, hexOrRgbB, t) {
    const parseRgb = (c) => {
      if (typeof c === 'string' && c.startsWith('rgb')) {
        const m = c.match(/\d+/g);
        if (m && m.length >= 3) return [Number(m[0]), Number(m[1]), Number(m[2])];
      }
      return hexToRgb(c);
    };
    const a = parseRgb(rgbA);
    const b = parseRgb(hexOrRgbB);
    const cl = Math.max(0, Math.min(1, t));
    const r = Math.round(a[0] + (b[0] - a[0]) * cl);
    const g = Math.round(a[1] + (b[1] - a[1]) * cl);
    const bl = Math.round(a[2] + (b[2] - a[2]) * cl);
    return `rgb(${r}, ${g}, ${bl})`;
  }

  function drawStormOvercastBank(ctx, w, h, scrollX, time, blend, nightVal) {
    if (blend <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, blend * 0.98);
    const isNight = nightVal >= 0.48;
    const skyDarkTop = isNight ? '#020617' : '#1e293b';
    const skyDarkMid = isNight ? '#0f172a' : '#334155';
    const cloudHi = isNight ? '#334155' : '#64748b';
    const cloudMid = isNight ? '#1e293b' : '#475569';
    const cloudBase = isNight ? '#090d16' : '#1e293b';

    // Seamless overcast storm veil covering upper sky + Sun/Moon/Stars band
    const deckGrad = ctx.createLinearGradient(0, 0, 0, h * 0.56);
    deckGrad.addColorStop(0, skyDarkTop);
    deckGrad.addColorStop(0.52, skyDarkMid);
    deckGrad.addColorStop(1, 'rgba(30, 41, 59, 0)');
    ctx.fillStyle = deckGrad;
    ctx.fillRect(0, 0, w, h * 0.56);

    // Organic multi-cluster volumetric storm clouds (no isolated repeating oval artifacts)
    const drawStormCluster = (cx, cy, sc, topCol, botCol, alpha) => {
      ctx.save();
      ctx.globalAlpha = Math.min(1, blend * alpha);
      const cGrad = ctx.createLinearGradient(cx, cy - 34 * sc, cx, cy + 28 * sc);
      cGrad.addColorStop(0, topCol);
      cGrad.addColorStop(1, botCol);
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.arc(cx - 46 * sc, cy + 6 * sc, 28 * sc, 0, Math.PI * 2);
      ctx.arc(cx - 14 * sc, cy - 10 * sc, 36 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 26 * sc, cy - 6 * sc, 33 * sc, 0, Math.PI * 2);
      ctx.arc(cx + 58 * sc, cy + 8 * sc, 26 * sc, 0, Math.PI * 2);
      ctx.rect(cx - 48 * sc, cy + 4 * sc, 108 * sc, 24 * sc);
      ctx.fill();
      ctx.restore();
    };

    const drift1 = scrollX * 0.08 + time * 11;
    const span1 = 210;
    const off1 = ((drift1 % span1) + span1) % span1;
    for (let i = -1; i <= Math.ceil(w / span1) + 2; i++) {
      const cx = i * span1 - off1 + 30;
      const cy = h * 0.14 + Math.sin(i * 2.1 + 0.5) * 14 + (1 - blend) * -32;
      const sc = 1.18 + (Math.abs(i * 7) % 3) * 0.16;
      drawStormCluster(cx, cy, sc, cloudHi, cloudMid, 0.88);
    }

    const drift2 = scrollX * 0.14 + time * 19;
    const span2 = 240;
    const off2 = ((drift2 % span2) + span2) % span2;
    for (let i = -1; i <= Math.ceil(w / span2) + 2; i++) {
      const cx = i * span2 - off2 + 95;
      const cy = h * 0.25 + Math.cos(i * 1.7) * 16 + (1 - blend) * -28;
      const sc = 1.05 + (Math.abs(i * 5) % 3) * 0.14;
      drawStormCluster(cx, cy, sc, cloudMid, cloudBase, 0.94);
    }
    ctx.restore();
  }

  function drawBackground(ctx, w, h, scrollX, level, invertedMode = false, time = 0, envOverrides = null) {
    // Coherent calm day/sunset/night/dawn timing (~128s cycle: Day/Night hold steadily, dusk/dawn blend gradually)
    const dtFrame = lastBgTime > 0 && time >= lastBgTime
      ? Math.min(0.1, Math.max(0.001, time - lastBgTime))
      : 0.016;
    lastBgTime = time;

    const skyOverride = envOverrides && envOverrides.skyPhase !== undefined && envOverrides.skyPhase !== null && envOverrides.skyPhase !== 'auto'
      ? Number(envOverrides.skyPhase)
      : null;
    const climateOverride = envOverrides && envOverrides.climate && envOverrides.climate !== 'auto'
      ? envOverrides.climate
      : null;
    const realm = getRealmByIdOrLevel(level, climateOverride);

    if (skyOverride !== null && Number.isFinite(skyOverride)) {
      const wrappedCur = ((smoothSkyPhase % 4) + 4) % 4;
      let diff = skyOverride - wrappedCur;
      if (diff > 2) diff -= 4;
      if (diff < -2) diff += 4;
      smoothSkyPhase += diff * Math.min(1, dtFrame * 2.4);
    } else if (invertedMode) {
      const wrappedCur = ((smoothSkyPhase % 4) + 4) % 4;
      const forwardToNight = ((2.0 - wrappedCur) + 4) % 4;
      if (forwardToNight > 0.01 && forwardToNight < 3.6) {
        smoothSkyPhase += Math.min(forwardToNight, dtFrame * 0.72);
      }
    } else {
      // Smooth continuous plateau speed (~176s full orbit): holds established Day (0) & Night (2) calmly (~44s each),
      // while blending imperceptibly through Sunset (1) & Dawn (3) (~44s each transition window)
      const wrappedCur = ((smoothSkyPhase % 4) + 4) % 4;
      const holdMask = 0.5 + 0.5 * Math.cos(wrappedCur * Math.PI);
      const plateauWeight = Math.pow(holdMask, 2.4);
      const skyRate = 0.042 + (0.0085 - 0.042) * plateauWeight;
      smoothSkyPhase += dtFrame * skyRate;
    }

    // Smooth storm overcast blend: tranquil natural roll-in/clear-out (~9s) or crisp manual DEV test (~2s)
    const cycleMod = ((time % 220) + 220) % 220;
    const naturalStormActive = !climateOverride && !invertedMode && time > 105 && cycleMod >= 110 && cycleMod <= 136;
    const targetStorm = (climateOverride === 'storm' || naturalStormActive) ? 1 : 0;
    const isManualStormToggle = climateOverride === 'storm' || prevClimateOverride === 'storm';
    const stormEaseSpeed = isManualStormToggle ? 0.95 : 0.24;
    stormBlend += (targetStorm - stormBlend) * Math.min(1, dtFrame * stormEaseSpeed);
    prevClimateOverride = climateOverride;

    const skyRaw = sampleSkyCycle(smoothSkyPhase);
    const stormTopHex = skyRaw.night >= 0.45 ? '#020617' : '#334155';
    const stormMidHex = skyRaw.night >= 0.45 ? '#0f172a' : '#475569';
    const stormHorizHex = skyRaw.night >= 0.45 ? '#1e293b' : '#64748b';
    const sky = stormBlend > 0.01
      ? {
          ...skyRaw,
          top: lerpCssColor(skyRaw.top, stormTopHex, stormBlend * 0.85),
          mid: lerpCssColor(skyRaw.mid, stormMidHex, stormBlend * 0.85),
          horizon: lerpCssColor(skyRaw.horizon, stormHorizHex, stormBlend * 0.82),
          cloudTop: lerpCssColor(skyRaw.cloudTop, skyRaw.night >= 0.45 ? '#475569' : '#64748b', stormBlend * 0.9),
          cloudBot: lerpCssColor(skyRaw.cloudBot, skyRaw.night >= 0.45 ? '#0f172a' : '#334155', stormBlend * 0.92),
          mist: lerpCssColor(skyRaw.mist, stormHorizHex, stormBlend * 0.78)
        }
      : skyRaw;
    const celestialClearFactor = Math.max(0.02, 1 - stormBlend * 0.98);

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, sky.top);
    grad.addColorStop(0.58, sky.mid);
    grad.addColorStop(1, sky.horizon);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Astronomical Sun (Left at Amanhecer/3 -> High at Dia/0 -> Right at Entardecer/1) & Moon (Noite/2)
    const orbitAngle = (sky.cyclePos / 4) * Math.PI * 2;
    const sunArc = Math.cos(orbitAngle);   // +1 noon, 0 sunset/dawn, -1 midnight
    const moonArc = -sunArc;               // +1 midnight, 0 sunset/dawn, -1 noon

    // Sun glow & disc (clearly separates Left Sunrise at Amanhecer vs Right Sunset at Entardecer)
    const sunAlpha = smoothstep(-0.36, 0.28, sunArc) * celestialClearFactor;
    if (sunAlpha > 0.01) {
      const sunX = w * (0.50 + Math.sin(orbitAngle) * 0.34);
      const sunY = h * (0.48 - sunArc * 0.31);
      ctx.save();
      ctx.globalAlpha = sunAlpha;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.min(w, h) * 0.24);
      sunGlow.addColorStop(0, 'rgba(255, 252, 224, 1)');
      sunGlow.addColorStop(0.35, 'rgba(254, 240, 138, 0.52)');
      sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, Math.min(w, h) * 0.24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Moon (rises after sunset, peaks at night, sets cleanly before Amanhecer peaks at 3.0)
    const moonAlpha = smoothstep(0.18, 0.72, moonArc) * celestialClearFactor;
    if (moonAlpha > 0.01) {
      const moonX = w * (0.50 - Math.sin(orbitAngle) * 0.34);
      const moonY = h * (0.48 - moonArc * 0.31);
      ctx.save();
      ctx.globalAlpha = moonAlpha;

      // Soft lunar halo
      const moonGlow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, Math.min(w, h) * 0.22);
      moonGlow.addColorStop(0, 'rgba(226, 232, 240, 0.65)');
      moonGlow.addColorStop(0.4, 'rgba(148, 163, 184, 0.22)');
      moonGlow.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, Math.min(w, h) * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Full moon disc + subtle craters
      const moonDisc = ctx.createRadialGradient(moonX - 6, moonY - 6, 4, moonX, moonY, 22);
      moonDisc.addColorStop(0, '#ffffff');
      moonDisc.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = moonDisc;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 21, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(100, 116, 139, 0.28)';
      ctx.beginPath();
      ctx.arc(moonX - 6, moonY - 4, 4.5, 0, Math.PI * 2);
      ctx.arc(moonX + 7, moonY + 5, 3.5, 0, Math.PI * 2);
      ctx.arc(moonX + 3, moonY - 9, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Twinkling stars fading in smoothly at night (hidden under storm overcast)
    if (sky.night > 0.15 && stormBlend < 0.92) {
      ctx.save();
      for (let i = 0; i < 32; i++) {
        const twinkle = 0.55 + 0.45 * Math.sin(time * 2.5 + i * 1.7);
        ctx.globalAlpha = Math.min(1, (sky.night - 0.15) * 1.15) * twinkle * celestialClearFactor;
        ctx.fillStyle = '#ffffff';
        const sx = ((i * 97 - scrollX * 0.015) % w + w) % w;
        const sy = (i * 53) % (h * 0.58);
        ctx.fillRect(sx, sy, (i % 3 === 0 ? 3 : 2), (i % 3 === 0 ? 3 : 2));
      }
      ctx.restore();
    }

    // Dark storm cloud bank directly over Sun/Moon when storm is active
    drawStormOvercastBank(ctx, w, h, scrollX, time, stormBlend, sky.night);

    // Layer 1: Far alpine peaks with soft atmospheric snow-cap rim (calm 0.025x parallax)
    const farSpan = 420;
    const farOffset = -(scrollX * 0.025) % farSpan;
    ctx.save();
    ctx.globalAlpha = 0.58;
    for (let x = farOffset - farSpan; x < w + farSpan; x += farSpan) {
      const mGrad = ctx.createLinearGradient(x, h - 210, x, h);
      mGrad.addColorStop(0, sky.farHill);
      mGrad.addColorStop(1, sky.horizon);
      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x + 95, h - 165);
      ctx.lineTo(x + 175, h - 92);
      ctx.lineTo(x + 295, h - 198);
      ctx.lineTo(x + farSpan, h);
      ctx.closePath();
      ctx.fill();

      // Subtle sunlit snow/ridge rim along peak crests
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.beginPath();
      ctx.moveTo(x + 95, h - 165);
      ctx.lineTo(x + 68, h - 122);
      ctx.lineTo(x + 96, h - 134);
      ctx.lineTo(x + 115, h - 126);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x + 295, h - 198);
      ctx.lineTo(x + 262, h - 148);
      ctx.lineTo(x + 296, h - 162);
      ctx.lineTo(x + 322, h - 150);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Layer 2: Midground shaded rolling hills + evergreen forest silhouettes (calm 0.065x parallax)
    const hillSpan = 340;
    const hillOffset = -(scrollX * 0.065) % hillSpan;
    for (let x = hillOffset - hillSpan; x < w + hillSpan; x += hillSpan) {
      const hGrad1 = ctx.createLinearGradient(x, h - 115, x + 180, h);
      hGrad1.addColorStop(0, sky.hillTop);
      hGrad1.addColorStop(1, sky.hillBot);
      ctx.fillStyle = hGrad1;
      ctx.beginPath();
      ctx.arc(x + 95, h + 10, 108, Math.PI, 0);
      ctx.fill();

      const hGrad2 = ctx.createLinearGradient(x + 150, h - 90, x + 310, h);
      hGrad2.addColorStop(0, sky.hillTop);
      hGrad2.addColorStop(1, sky.hillBot);
      ctx.fillStyle = hGrad2;
      ctx.beginPath();
      ctx.arc(x + 235, h + 10, 84, Math.PI, 0);
      ctx.fill();

      // Subtle distant pine tree silhouettes on hill crests for depth
      ctx.fillStyle = sky.hillBot;
      const trees = [[x + 56, h - 88, 13], [x + 96, h - 98, 16], [x + 132, h - 84, 12], [x + 232, h - 72, 14]];
      for (const [tx, ty, th] of trees) {
        ctx.beginPath();
        ctx.moveTo(tx, ty - th);
        ctx.lineTo(tx - th * 0.42, ty + 4);
        ctx.lineTo(tx + th * 0.42, ty + 4);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Volumetric 3-tone clouds tinted by Day/Sunset/Night cycle & darkened smoothly during storm
    const cloudSpan = 280;
    const cloudScroll = scrollX * 0.11;
    const firstCloudIdx = Math.floor(cloudScroll / cloudSpan) - 1;
    const lastCloudIdx = Math.ceil((cloudScroll + w) / cloudSpan) + 1;
    for (let i = firstCloudIdx; i <= lastCloudIdx; i++) {
      const cx = i * cloudSpan - cloudScroll + 60;
      const cy = 58 + (((i % 3) + 3) % 3) * 32;
      drawCloud(ctx, cx, cy, sky.cloudTop, sky.cloudBot, stormBlend);
    }

    // Subtle elemental atmosphere particles (Ice snow, Water droplets, Fire embers, Wind streaks, Storm rain)
    ctx.save();
    if (!invertedMode || climateOverride) {
      if (realm.id === 'storm' || stormBlend > 0.18) {
        const rainStrength = realm.id === 'storm' ? 1 : stormBlend;
        const lightning = Math.sin(time * 7.3) > 0.94 ? 0.28 * rainStrength : 0;
        if (lightning > 0.01) {
          ctx.fillStyle = `rgba(224, 242, 254, ${lightning})`;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.strokeStyle = `rgba(186, 230, 253, ${0.55 * rainStrength})`;
        ctx.lineWidth = 1.4;
        const drops = Math.round(34 * rainStrength);
        for (let i = 0; i < drops; i++) {
          const rx = ((i * 89 - scrollX * 0.35 - time * 240) % (w + 60) + (w + 60)) % (w + 60) - 30;
          const ry = ((i * 53 + time * (320 + (i % 4) * 35)) % (h + 40)) - 20;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 10, ry + 18);
          ctx.stroke();
        }
      } else if (realm.id === 'ice') {
        ctx.fillStyle = 'rgba(240, 249, 255, 0.72)';
        for (let i = 0; i < 20; i++) {
          const fx = ((i * 113 - scrollX * 0.18 - time * 18) % w + w) % w;
          const fy = ((i * 71 + time * (22 + (i % 4) * 6)) % h + h) % h;
          ctx.beginPath();
          ctx.arc(fx, fy, 1.5 + (i % 3) * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (realm.id === 'water') {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 14; i++) {
          const bx = ((i * 131 - scrollX * 0.14) % w + w) % w;
          const by = ((h - ((i * 67 + time * (16 + (i % 3) * 5)) % h)) + h) % h;
          ctx.beginPath();
          ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (realm.id === 'fire') {
        for (let i = 0; i < 18; i++) {
          const ex = ((i * 127 - scrollX * 0.22) % w + w) % w;
          const ey = ((h - ((i * 59 + time * (28 + (i % 4) * 7)) % h)) + h) % h;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.75)' : 'rgba(253, 224, 71, 0.7)';
          ctx.beginPath();
          ctx.arc(ex, ey, 1.4 + (i % 2) * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (realm.id === 'wind') {
        ctx.strokeStyle = 'rgba(240, 253, 250, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        for (let i = 0; i < 10; i++) {
          const wx = ((i * 173 - scrollX * 0.35 - time * 110) % (w + 80) + (w + 80)) % (w + 80) - 40;
          const wy = 90 + (i * 61) % Math.max(120, h - 180);
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.quadraticCurveTo(wx + 24, wy - 5, wx + 48, wy);
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // Atmospheric horizon mist tinted gently by realm & time of day
    ctx.save();
    ctx.globalAlpha = 0.28;
    const mistGrad = ctx.createLinearGradient(0, h * 0.70, 0, h);
    mistGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    mistGrad.addColorStop(1, sky.mist);
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, h * 0.70, w, h * 0.30);
    ctx.restore();
  }

  function drawCloud(ctx, x, y, topColor = '#ffffff', botColor = '#bdd4f2', stormRatio = 0) {
    // Soft underside shadow
    ctx.fillStyle = botColor;
    ctx.beginPath();
    ctx.arc(x + 2, y + 5, 16, 0, Math.PI * 2);
    ctx.arc(x + 20, y - 1, 20, 0, Math.PI * 2);
    ctx.arc(x + 40, y + 5, 16, 0, Math.PI * 2);
    ctx.rect(x + 2, y + 5, 38, 14);
    ctx.fill();

    // Main cloud volume
    ctx.fillStyle = topColor;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.arc(x + 18, y - 6, 20, 0, Math.PI * 2);
    ctx.arc(x + 38, y, 16, 0, Math.PI * 2);
    ctx.rect(x, y, 38, 16);
    ctx.fill();

    // Bright upper sunlit rim highlight fades cleanly under storm clouds
    const rimAlpha = Math.max(0.05, 0.35 * (1 - stormRatio));
    ctx.fillStyle = `rgba(255, 255, 255, ${rimAlpha})`;
    ctx.beginPath();
    ctx.arc(x + 15, y - 10, 12, Math.PI * 1.05, Math.PI * 1.9);
    ctx.fill();
  }

  function drawPlatform(ctx, p, level = 1, time = 0, climateOverride = null) {
    const { x, y, w, h, inverted, floating } = p;
    const realm = getRealmByIdOrLevel(level, climateOverride);
    const brickSize = 24;
    const bobY = floating ? Math.sin(time * 2.4 + x * 0.015) * 2.5 : 0;
    const py = y + bobY;
    const startBrickY = inverted ? py : py + 12;
    const capY = inverted ? py + h - 14 : py;

    // Realistic 3D depth drop shadow (soft floating shadow underneath when floating!)
    if (floating) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(x + 6, py + 8, w, h, 8)
        : ctx.rect(x + 6, py + 8, w, h);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
      ctx.fillRect(x + 7, py + 7, w, h);
    }

    // Base body gradient per elemental realm (changes every 3 levels: Gelo, Água, Fogo, Vento)
    const bodyGrad = ctx.createLinearGradient(x, startBrickY, x, startBrickY + h);
    if (inverted) {
      bodyGrad.addColorStop(0, '#3b0764');
      bodyGrad.addColorStop(1, '#7e22ce');
    } else if (realm.id === 'ice') {
      bodyGrad.addColorStop(0, '#38bdf8');
      bodyGrad.addColorStop(0.4, '#0284c7');
      bodyGrad.addColorStop(1, '#0c4a6e');
    } else if (realm.id === 'water') {
      bodyGrad.addColorStop(0, '#0e7490');
      bodyGrad.addColorStop(0.45, '#155e75');
      bodyGrad.addColorStop(1, '#082f49');
    } else if (realm.id === 'fire') {
      bodyGrad.addColorStop(0, '#44403c');
      bodyGrad.addColorStop(0.45, '#292524');
      bodyGrad.addColorStop(1, '#1c1917');
    } else {
      // Wind: carved sky-temple stone/jade
      bodyGrad.addColorStop(0, '#e2e8f0');
      bodyGrad.addColorStop(0.45, '#94a3b8');
      bodyGrad.addColorStop(1, '#475569');
    }
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x, startBrickY, w, h - 12);

    // Elemental body micro-texture details
    if (inverted || realm.id === 'wind') {
      ctx.strokeStyle = inverted ? 'rgba(30, 10, 60, 0.55)' : 'rgba(51, 65, 85, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let row = 0; row * brickSize < h - 12; row++) {
        const ry = startBrickY + row * brickSize;
        ctx.moveTo(x, ry);
        ctx.lineTo(x + w, ry);
        const offset = (row % 2) * (brickSize / 2);
        for (let col = offset; col < w; col += brickSize) {
          ctx.moveTo(x + col, ry);
          ctx.lineTo(x + col, Math.min(ry + brickSize, startBrickY + h - 12));
        }
      }
      ctx.stroke();
    } else if (realm.id === 'ice') {
      // Crystalline diagonal glacier facets & frost shimmer
      ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
      for (let fx = x + 10; fx < x + w - 18; fx += 34) {
        ctx.beginPath();
        ctx.moveTo(fx, startBrickY + 4);
        ctx.lineTo(fx + 14, startBrickY + 4);
        ctx.lineTo(fx + 2, startBrickY + Math.min(54, h - 18));
        ctx.lineTo(fx - 8, startBrickY + Math.min(54, h - 18));
        ctx.closePath();
        ctx.fill();
      }
    } else if (realm.id === 'water') {
      // Shimmering underwater caustics light ribbons
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.32)';
      ctx.lineWidth = 2;
      for (let cy = startBrickY + 14; cy < startBrickY + Math.min(90, h - 16); cy += 22) {
        ctx.beginPath();
        for (let cx = x + 6; cx < x + w - 6; cx += 18) {
          const wave = Math.sin(time * 3.2 + cx * 0.06 + cy) * 3;
          ctx.moveTo(cx, cy + wave);
          ctx.lineTo(cx + 10, cy - wave);
        }
        ctx.stroke();
      }
    } else if (realm.id === 'fire') {
      // Glowing molten magma veins pulsing inside dark basalt
      const magmaPulse = 0.65 + 0.35 * Math.sin(time * 4.2 + x * 0.02);
      ctx.strokeStyle = `rgba(249, 115, 22, ${magmaPulse})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let mx = x + 16; mx < x + w - 16; mx += 42) {
        ctx.moveTo(mx, startBrickY + 4);
        ctx.lineTo(mx - 6, startBrickY + 26);
        ctx.lineTo(mx + 8, startBrickY + 52);
        ctx.lineTo(mx + 2, Math.min(startBrickY + 82, startBrickY + h - 16));
      }
      ctx.stroke();
      ctx.strokeStyle = `rgba(254, 240, 138, ${magmaPulse * 0.75})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Ambient occlusion shadow directly beneath the top cap
    if (!inverted) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
      ctx.fillRect(x, py + 14, w, 7);
    }

    // Subtle 3D underside rim bevel on floating islands (Level 3+)
    if (floating) {
      const underY = inverted ? py : py + h - 6;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(x + 3, underY, w - 6, 6);
    }

    // Elemental Top Surface Cap (Gelo / Água / Fogo / Vento / Invertido)
    const capGrad = ctx.createLinearGradient(x, capY, x, capY + 14);
    let borderCol = '#144416';
    if (inverted) {
      capGrad.addColorStop(0, '#0d9488');
      capGrad.addColorStop(1, '#5eead4');
      borderCol = '#115e59';
    } else if (realm.id === 'ice') {
      capGrad.addColorStop(0, '#ffffff');
      capGrad.addColorStop(0.55, '#bae6fd');
      capGrad.addColorStop(1, '#38bdf8');
      borderCol = '#0369a1';
    } else if (realm.id === 'water') {
      capGrad.addColorStop(0, '#a5f3fc');
      capGrad.addColorStop(0.45, '#06b6d4');
      capGrad.addColorStop(1, '#0284c7');
      borderCol = '#0e7490';
    } else if (realm.id === 'fire') {
      capGrad.addColorStop(0, '#fef08a');
      capGrad.addColorStop(0.45, '#f97316');
      capGrad.addColorStop(1, '#b91c1c');
      borderCol = '#7f1d1d';
    } else {
      // Wind: glowing cloud-jade temple rim
      capGrad.addColorStop(0, '#f0fdf4');
      capGrad.addColorStop(0.5, '#6ee7b7');
      capGrad.addColorStop(1, '#0d9488');
      borderCol = '#0f766e';
    }
    ctx.fillStyle = capGrad;
    ctx.fillRect(x - 2, capY, w + 4, 14);

    // Animated elemental edge accents on top surface
    if (!inverted) {
      if (realm.id === 'ice') {
        // Hanging crystal icicles below snow lip
        ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
        for (let ix = x + 8; ix < x + w - 10; ix += 24) {
          const icH = 6 + ((ix % 3) * 3);
          ctx.beginPath();
          ctx.moveTo(ix, capY + 14);
          ctx.lineTo(ix + 7, capY + 14);
          ctx.lineTo(ix + 3.5, capY + 14 + icH);
          ctx.closePath();
          ctx.fill();
        }
      } else if (realm.id === 'water') {
        // Shimmering animated wave crests along top
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let wx = x; wx <= x + w; wx += 14) {
          const wy = capY + 2 + Math.sin(time * 5 + wx * 0.08) * 1.8;
          if (wx === x) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      } else if (realm.id === 'fire') {
        // Flickering hot lava glow along the upper rim
        ctx.fillStyle = 'rgba(254, 249, 195, 0.65)';
        for (let fx = x + 6; fx < x + w - 12; fx += 20) {
          const fw = 8 + Math.sin(time * 6 + fx) * 3;
          ctx.fillRect(fx, capY + 1, fw, 3);
        }
      } else if (realm.id === 'wind') {
        // Flowing golden-white air wisps along the top ledge
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let ax = x + 6; ax < x + w - 16; ax += 28) {
          const shift = Math.sin(time * 5 + ax * 0.05) * 2;
          ctx.moveTo(ax, capY + 3 + shift);
          ctx.quadraticCurveTo(ax + 10, capY - 2 + shift, ax + 20, capY + 3 + shift);
        }
        ctx.stroke();
      }
    }

    // Crisp rim & block border
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x - 2, capY, w + 4, 14);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.strokeRect(x, startBrickY, w, h - 14);
  }

  function drawCone(ctx, cone, level = 1, time = 0, climateOverride = null) {
    const { x, y, w, h, inverted } = cone;
    const realm = getRealmByIdOrLevel(level, climateOverride);
    const kind = realm ? realm.id : 'wind';

    // Ground contact shadow under upright obstacle
    if (!inverted) {
      ctx.fillStyle = kind === 'fire' ? 'rgba(180, 40, 0, 0.30)' : 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2 + 4, y + h + 1, w * 0.52, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    if (inverted) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(1, -1);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }

    const baseH = Math.min(16, h * 0.25);
    const topX = x + w / 2;
    const topY = y;
    const botY = y + h - baseH;
    const cx = topX;

    if (kind === 'ice') {
      // Base glacial cap / snow shelf (always visually clear & safe to stand on when overhead)
      const iceBase = ctx.createLinearGradient(x - 3, 0, x + w + 3, 0);
      iceBase.addColorStop(0, '#0369a1');
      iceBase.addColorStop(0.32, '#bae6fd');
      iceBase.addColorStop(0.68, '#38bdf8');
      iceBase.addColorStop(1, '#075985');
      ctx.fillStyle = iceBase;
      ctx.fillRect(x - 3, botY, w + 6, baseH);
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(x - 3, botY + baseH - 4, w + 6, 4);
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x - 3, botY, w + 6, baseH);

      // Sharp crystalline stalactite / ice spike (central crystal + flanking crystal shards)
      const drawCrystal = (pTopX, pTopY, pLeftX, pRightX, pBotY, lightCol, midCol, darkCol) => {
        const midX = pTopX - (pRightX - pLeftX) * 0.08;
        // Left sunlit crystal facet
        ctx.beginPath();
        ctx.moveTo(pTopX, pTopY);
        ctx.lineTo(midX, pBotY);
        ctx.lineTo(pLeftX, pBotY);
        ctx.closePath();
        ctx.fillStyle = lightCol;
        ctx.fill();
        // Right shaded facet
        ctx.beginPath();
        ctx.moveTo(pTopX, pTopY);
        ctx.lineTo(pRightX, pBotY);
        ctx.lineTo(midX, pBotY);
        ctx.closePath();
        ctx.fillStyle = darkCol;
        ctx.fill();
        // Translucent specular ridge line
        ctx.strokeStyle = midCol;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(pTopX, pTopY + 1);
        ctx.lineTo(midX, pBotY);
        ctx.stroke();
        // Crystal outer contour
        ctx.strokeStyle = '#0c4a6e';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(pTopX, pTopY);
        ctx.lineTo(pRightX, pBotY);
        ctx.lineTo(pLeftX, pBotY);
        ctx.closePath();
        ctx.stroke();
      };

      drawCrystal(cx - w * 0.28, topY + (botY - topY) * 0.42, x + 1, cx - 2, botY, '#e0f2fe', '#ffffff', '#0284c7');
      drawCrystal(cx + w * 0.28, topY + (botY - topY) * 0.48, cx + 2, x + w - 1, botY, '#bae6fd', '#e0f2fe', '#0369a1');
      drawCrystal(topX, topY, x + 4, x + w - 4, botY, '#f0f9ff', '#ffffff', '#0284c7');

      ctx.restore();
      return;
    }

    if (kind === 'water' || kind === 'storm') {
      // Aqua reef stone nozzle/ledge base
      const rockGrad = ctx.createLinearGradient(x - 3, 0, x + w + 3, 0);
      rockGrad.addColorStop(0, '#0f766e');
      rockGrad.addColorStop(0.35, '#2dd4bf');
      rockGrad.addColorStop(0.75, '#0d9488');
      rockGrad.addColorStop(1, '#115e59');
      ctx.fillStyle = rockGrad;
      ctx.fillRect(x - 3, botY, w + 6, baseH);
      ctx.strokeStyle = '#134e4a';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x - 3, botY, w + 6, baseH);

      // Tapered cascading water stream / falling water curtain (points opposite of gravity when overhead!)
      const sway = Math.sin(time * 8 + x * 0.05) * 2.2;
      const waterGrad = ctx.createLinearGradient(x, botY, topX, topY);
      waterGrad.addColorStop(0, '#0284c7');
      waterGrad.addColorStop(0.5, '#38bdf8');
      waterGrad.addColorStop(1, '#e0f2fe');

      ctx.beginPath();
      ctx.moveTo(topX + sway * 0.6, topY);
      ctx.quadraticCurveTo(x + w - 1, topY + (botY - topY) * 0.52, x + w - 2, botY);
      ctx.lineTo(x + 2, botY);
      ctx.quadraticCurveTo(x + 1, topY + (botY - topY) * 0.52, topX + sway * 0.6, topY);
      ctx.closePath();
      ctx.fillStyle = waterGrad;
      ctx.fill();
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Animated flowing water ribbons & spray droplets
      ctx.save();
      ctx.clip();
      const flowShift = ((time * 52) % 14);
      ctx.strokeStyle = 'rgba(240, 249, 255, 0.78)';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      for (let f = -1; f <= 1; f++) {
        const fx = topX + f * 4.5;
        for (let seg = -14; seg < (botY - topY) + 14; seg += 14) {
          const sy = botY - seg - flowShift;
          ctx.beginPath();
          ctx.moveTo(fx + Math.sin(sy * 0.15 + time * 7) * 1.4, sy);
          ctx.lineTo(fx + Math.cos(sy * 0.15 + time * 7) * 1.2, sy - 7);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Whitewater foam collar & splashes
      ctx.fillStyle = 'rgba(240, 249, 255, 0.9)';
      for (let d = 0; d < 4; d++) {
        const dx = x + 4 + ((w - 8) * d) / 3 + Math.sin(time * 9 + d * 2) * 1.5;
        const dy = botY - 2 - (d % 2) * 3;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (kind === 'fire') {
      // Cracked volcanic obsidian vent base
      const rockGrad = ctx.createLinearGradient(x - 3, 0, x + w + 3, 0);
      rockGrad.addColorStop(0, '#1c1917');
      rockGrad.addColorStop(0.35, '#57534e');
      rockGrad.addColorStop(0.72, '#292524');
      rockGrad.addColorStop(1, '#0c0a09');
      ctx.fillStyle = rockGrad;
      ctx.fillRect(x - 3, botY, w + 6, baseH);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + 4, botY + 3);
      ctx.lineTo(x + 11, botY + baseH * 0.65);
      ctx.lineTo(x + 18, botY + baseH * 0.45);
      ctx.lineTo(x + w - 6, botY + baseH - 3);
      ctx.stroke();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x - 3, botY, w + 6, baseH);

      // Blazing multi-layered flickering fire jet (outer crimson -> orange -> white-hot core)
      const flicker = Math.sin(time * 16 + x * 0.09) * 2.8;
      const flicker2 = Math.cos(time * 21 + x * 0.11) * 2.0;

      const drawFlameLayer = (tipX, tipY, spreadW, colA, colB) => {
        const fGrad = ctx.createLinearGradient(cx, botY, tipX, tipY);
        fGrad.addColorStop(0, colA);
        fGrad.addColorStop(1, colB);
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.moveTo(cx - spreadW, botY);
        ctx.bezierCurveTo(cx - spreadW * 1.15, (botY + tipY) * 0.55, cx - spreadW * 0.35 + flicker2, tipY + (botY - tipY) * 0.25, tipX, tipY);
        ctx.bezierCurveTo(cx + spreadW * 0.35 + flicker2, tipY + (botY - tipY) * 0.25, cx + spreadW * 1.15, (botY + tipY) * 0.55, cx + spreadW, botY);
        ctx.closePath();
        ctx.fill();
      };

      drawFlameLayer(topX + flicker, topY, w * 0.46, '#991b1b', '#ef4444');
      drawFlameLayer(topX - flicker * 0.6, topY + (botY - topY) * 0.16, w * 0.33, '#ea580c', '#facc15');
      drawFlameLayer(topX + flicker2 * 0.4, topY + (botY - topY) * 0.38, w * 0.18, '#fef08a', '#ffffff');

      // Floating hot embers
      ctx.fillStyle = '#fde047';
      for (let e = 0; e < 3; e++) {
        const ey = topY + 4 + ((e * 11 - time * 28) % Math.max(12, botY - topY) + Math.max(12, botY - topY)) % Math.max(12, botY - topY);
        const ex = cx + Math.sin(time * 9 + e * 2.1 + x) * 6;
        ctx.beginPath();
        ctx.arc(ex, ey, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    // Wind / Classic Mario Kingdom: Base pipe collar + 3D orange-white cone
    const pipeGrad = ctx.createLinearGradient(x - 3, 0, x + w + 3, 0);
    pipeGrad.addColorStop(0, '#166534');
    pipeGrad.addColorStop(0.28, '#86efac');
    pipeGrad.addColorStop(0.65, '#22c55e');
    pipeGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = pipeGrad;
    ctx.fillRect(x - 3, botY, w + 6, baseH);
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x - 3, botY, w + 6, baseH);

    // 3D conical hazard body
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(x + w - 2, botY);
    ctx.lineTo(x + 2, botY);
    ctx.closePath();

    const coneGrad = ctx.createLinearGradient(x, 0, x + w, 0);
    coneGrad.addColorStop(0, '#fb923c');
    coneGrad.addColorStop(0.32, '#fdba74');
    coneGrad.addColorStop(0.68, '#ea580c');
    coneGrad.addColorStop(1, '#9a3412');
    ctx.fillStyle = coneGrad;
    ctx.fill();

    // Clip reflective white stripes + subtle shadow inside cone
    ctx.save();
    ctx.clip();
    const stripeGrad = ctx.createLinearGradient(x, 0, x + w, 0);
    stripeGrad.addColorStop(0, '#e2e8f0');
    stripeGrad.addColorStop(0.35, '#ffffff');
    stripeGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = stripeGrad;
    const stripeH = (botY - topY) * 0.18;
    ctx.fillRect(x, topY + (botY - topY) * 0.28, w, stripeH);
    ctx.fillRect(x, topY + (botY - topY) * 0.62, w, stripeH);
    ctx.restore();

    // Outline
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(x + w - 2, botY);
    ctx.lineTo(x + 2, botY);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(58, 31, 13, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  function drawCoin(ctx, coin, time) {
    if (coin.collected) return;
    const pulse = Math.abs(Math.sin(time * 5 + coin.x * 0.05));
    const rx = Math.max(4, 11 * pulse);
    const ry = 13;

    ctx.save();
    ctx.translate(coin.x, coin.y);
    const coinGrad = ctx.createRadialGradient(-rx * 0.3, -4, 1, 0, 0, ry);
    coinGrad.addColorStop(0, '#fef9c3');
    coinGrad.addColorStop(0.45, '#fbd000');
    coinGrad.addColorStop(1, '#b45309');
    ctx.fillStyle = coinGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#78350f';
    ctx.stroke();

    if (rx > 6) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.fillRect(-1.5, -6, 2.6, 12);
    }
    ctx.restore();
  }

  function drawHeart(ctx, heart, time) {
    if (heart.collected) return;
    const bob = Math.sin(time * 5 + heart.x * 0.04) * 4;
    const scale = 1 + Math.sin(time * 6) * 0.08;
    const hx = heart.x;
    const hy = heart.y + bob;

    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(scale, scale);

    // Golden glow aura
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(251, 113, 133, 0.28)';
    ctx.fill();

    // Heart shape
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-14, -2, -12, -13, -5, -13);
    ctx.bezierCurveTo(-1, -13, 0, -9, 0, -8);
    ctx.bezierCurveTo(0, -9, 1, -13, 5, -13);
    ctx.bezierCurveTo(12, -13, 14, -2, 0, 8);
    ctx.closePath();
    ctx.fillStyle = '#f43f5e';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#881337';
    ctx.stroke();

    // Shine highlight
    ctx.fillStyle = '#ffe4e6';
    ctx.beginPath();
    ctx.arc(-4.5, -7, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawTaperedLimb(ctx, x1, y1, x2, y2, r1, r2, fillStyle, strokeStyle) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx));
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx));
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = strokeStyle;
    ctx.stroke();
  }

  function drawCatLegIK(ctx, hipX, hipY, targetX, targetY, len1, len2, bendDir, fill, stripeColor, showClaws = false, bootId = null, bellyColor = '#ffffff') {
    // 2-bone analytical IK for realistic feline limb anatomy:
    // bendDir === -1: Hind leg (muscular haunch thigh -> angled feline hock -> slender tarsus -> paw)
    // bendDir === 1: Front leg (athletic shoulder/forearm -> flexed wrist -> compact paw)
    const dx = targetX - hipX;
    const dy = targetY - hipY;
    const maxReach = (len1 + len2) * 0.96;
    const dist = Math.max(2, Math.min(maxReach, Math.hypot(dx, dy)));
    const baseAngle = Math.atan2(dy, dx);
    const cosA = Math.max(-1, Math.min(1, (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist)));
    const angleA = baseAngle + bendDir * Math.acos(cosA);

    const kx = hipX + Math.cos(angleA) * len1;
    const ky = hipY + Math.sin(angleA) * len1;
    const px = hipX + (dx / (Math.hypot(dx, dy) || 1)) * dist;
    const py = hipY + (dy / (Math.hypot(dx, dy) || 1)) * dist;

    const isHind = bendDir < 0;
    const outline = 'rgba(42, 22, 10, 0.55)';
    // Upper femur/scapula & lower tibia/forearm anatomical tapering
    drawTaperedLimb(ctx, hipX, hipY, kx, ky, isHind ? 4.8 : 3.9, isHind ? 2.5 : 2.3, fill, outline);
    drawTaperedLimb(ctx, kx, ky, px, py, isHind ? 2.35 : 2.2, isHind ? 1.55 : 1.5, fill, outline);

    // Subtle fluffy fur tuft on back of hind haunch / elbow
    const tuftX = isHind ? (hipX * 0.58 + kx * 0.42 - 1.2) : (kx - 0.6);
    const tuftY = isHind ? (hipY * 0.58 + ky * 0.42) : ky;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(tuftX + 1.2, tuftY - 2.0);
    ctx.lineTo(tuftX - 2.6, tuftY + 0.2);
    ctx.lineTo(tuftX + 1.0, tuftY + 2.1);
    ctx.closePath();
    ctx.fill();

    // Two subtle tabby bands on upper leg matching front & side feline coat
    const sx = hipX * 0.52 + kx * 0.48;
    const sy = hipY * 0.52 + ky * 0.48;
    const sx2 = hipX * 0.28 + kx * 0.72;
    const sy2 = hipY * 0.28 + ky * 0.72;
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 1.45;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx - 2.1, sy - 0.9);
    ctx.lineTo(sx + 2.0, sy + 0.9);
    ctx.moveTo(sx2 - 1.6, sy2 - 0.7);
    ctx.lineTo(sx2 + 1.6, sy2 + 0.7);
    ctx.stroke();

    if (bootId) {
      // Draw equipped 3D cat boot / sneaker over ankle & paw
      const BOOT_PAL = {
        boots_leather:  { top: '#92400e', bot: '#451a03', trim: '#fbbf24' },
        boots_winged:   { top: '#ef4444', bot: '#991b1b', trim: '#fde047' },
        sneakers_turbo: { top: '#dc2626', bot: '#ffffff', trim: '#fde047' },
        boots_crystal:  { top: '#7dd3fc', bot: '#0284c7', trim: '#e0f2fe' },
        boots_space:    { top: '#f8fafc', bot: '#64748b', trim: '#38bdf8' },
        boots_gold:     { top: '#fef08a', bot: '#d97706', trim: '#ffffff' }
      };
      const st = BOOT_PAL[bootId] || BOOT_PAL.boots_leather;
      const mx = kx * 0.38 + px * 0.62;
      const my = ky * 0.38 + py * 0.62;
      drawTaperedLimb(ctx, mx, my, px, py, 2.4, 2.1, st.top, '#1e1b4b');

      const bGrad = ctx.createLinearGradient(px, py - 3, px, py + 3);
      bGrad.addColorStop(0, st.top);
      bGrad.addColorStop(1, st.bot);
      ctx.beginPath();
      ctx.ellipse(px + 2.1, py, 4.3, 2.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = bGrad;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#1e1b4b';
      ctx.stroke();

      ctx.fillStyle = st.trim;
      ctx.fillRect(mx - 2, my - 1, 4, 1.8);
      if (bootId === 'sneakers_turbo') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px - 1, py - 0.5, 5.5, 1.3);
      }

      if (bootId === 'boots_winged') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(px - 1, py - 1);
        ctx.lineTo(px - 6, py - 5);
        ctx.lineTo(px - 3, py + 0.5);
        ctx.closePath();
        ctx.fill();
      }
      return;
    }

    // White-sock realistic multi-toed digitigrade feline paw
    const sockBot = lerpColor(bellyColor || '#ffffff', '#cbd5e1', 0.25);
    drawFelinePaw(ctx, px + 1.8, py, 4.1, 2.4, '#ffffff', sockBot, 'rgba(42, 22, 10, 0.65)', 1, showClaws, false);
  }

  function drawBackAccessory(ctx, backId, skin, time) {
    const w1 = Math.sin(time * 18) * 4.5;
    const w2 = Math.cos(time * 22) * 5.5;

    if (!backId || backId === 'scarf_wind') {
      const col = backId === 'scarf_wind' ? '#38bdf8' : skin.capColor;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(5, -3);
      ctx.quadraticCurveTo(-10, -7 + w1, -25, -4 + w2);
      ctx.lineWidth = backId === 'scarf_wind' ? 4.8 : 4.0;
      ctx.strokeStyle = col;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(5, -1);
      ctx.quadraticCurveTo(-9, 1 + w2 * 0.7, -22, 3 + w1);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = col;
      ctx.stroke();
      return;
    }

    if (backId === 'quiver_hunter') {
      ctx.save();
      ctx.translate(-5, -5);
      ctx.rotate(-0.45);
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-3.2, -9, 6.4, 14);
      ctx.strokeRect(-3.2, -9, 6.4, 14);
      ctx.fillStyle = '#f8fafc';
      for (const ox of [-1.5, 0, 1.5]) {
        ctx.fillRect(ox - 0.8, -13, 1.6, 4);
      }
      ctx.restore();
      return;
    }

    if (backId === 'jetpack_turbo') {
      ctx.save();
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-13, -7, 8, 12);
      ctx.strokeRect(-13, -7, 8, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-13, -7, 8, 3);
      const jLen = 7 + Math.sin(time * 28) * 3;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-12.5, 5);
      ctx.lineTo(-9, 5 + jLen);
      ctx.lineTo(-5.5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    if (backId === 'wings_dragon') {
      const flap = Math.sin(time * 11) * 6.5;
      ctx.save();
      ctx.fillStyle = '#b91c1c';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(3, -4);
      ctx.lineTo(-22, -20 + flap);
      ctx.lineTo(-16, -9 + flap * 0.6);
      ctx.lineTo(-23, -3 + flap * 0.4);
      ctx.lineTo(-12, 1);
      ctx.lineTo(3, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (backId === 'wings_olympus') {
      // Majestic golden articulated wings flapping gently
      const flap = Math.sin(time * 12) * 6;
      ctx.save();
      const wGrad = ctx.createLinearGradient(0, -24, -22, 4);
      wGrad.addColorStop(0, '#fef9c3');
      wGrad.addColorStop(0.55, '#fbbf24');
      wGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = wGrad;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;

      ctx.beginPath();
      ctx.moveTo(4, -5);
      ctx.quadraticCurveTo(-8, -24 + flap, -24, -18 + flap);
      ctx.quadraticCurveTo(-17, -10 + flap * 0.6, -21, -7 + flap * 0.5);
      ctx.quadraticCurveTo(-12, -4 + flap * 0.3, -15, -1);
      ctx.quadraticCurveTo(-6, -2, 4, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Flowing 3D cloth cape (cape_forest, cape_royal, cape_cosmic)
    ctx.save();
    const capePal = {
      cape_forest: ['#22c55e', '#14532d', '#bbf7d0'],
      cape_royal:  ['#ef4444', '#7f1d1d', '#ffffff'],
      cape_cosmic: ['#6366f1', '#1e1b4b', '#fde047']
    }[backId] || ['#ef4444', '#7f1d1d', '#ffffff'];

    const cGrad = ctx.createLinearGradient(6, -6, -26, 8);
    cGrad.addColorStop(0, capePal[0]);
    cGrad.addColorStop(1, capePal[1]);
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.moveTo(7, -6);
    ctx.bezierCurveTo(-6, -11 + w1 * 0.6, -18, -10 + w2, -28, -2 + w2);
    ctx.lineTo(-24, 8 + w1 * 0.8);
    ctx.bezierCurveTo(-14, 4 + w1 * 0.4, -2, 2, 6, -1);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.stroke();

    if (backId === 'cape_royal') {
      // White ermine collar trim
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(5, -4, 4.5, 2.4, -0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (backId === 'cape_cosmic') {
      // Twinkling stars inside galaxy cape
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-12, -3 + w1 * 0.3, 2, 2);
      ctx.fillRect(-19, 1 + w2 * 0.4, 2.2, 2.2);
      ctx.fillRect(-8, 1 + w1 * 0.2, 1.6, 1.6);
    }
    ctx.restore();
  }

  function drawTorsoAccessory(ctx, neckId, time) {
    if (!neckId || neckId === 'glasses_aviator') return;

    if (neckId === 'tie_detective') {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(10, -2);
      ctx.lineTo(14.5, 4);
      ctx.lineTo(11.5, 7);
      ctx.lineTo(8.5, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return;
    }

    if (neckId === 'lei_aloha') {
      const cols = ['#f43f5e', '#facc15', '#38bdf8', '#22c55e', '#f472b6'];
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = cols[i];
        ctx.beginPath();
        ctx.arc(8.5 + Math.sin(i * 0.7) * 3.5, -4 + i * 2.2, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (neckId === 'suit_astronaut') {
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-2, -5.5);
      ctx.lineTo(11.5, -6);
      ctx.quadraticCurveTo(15.5, 0, 12.2, 6);
      ctx.quadraticCurveTo(5, 8.2, -3, 5.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(6, -1.5, 5, 3.2);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(11.5, -1, 1.8, 2);
      return;
    }

    if (neckId === 'collar_bell') {
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(8, -5.5);
      ctx.quadraticCurveTo(13, 0, 10, 5);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(12.8, 3.8, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (neckId === 'amulet_elements') {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, -5);
      ctx.quadraticCurveTo(13, 1, 10.5, 5);
      ctx.stroke();

      const pulse = 0.75 + 0.25 * Math.sin(time * 6);
      ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(13, 1.5);
      ctx.lineTo(15.5, 4);
      ctx.lineTo(13, 6.5);
      ctx.lineTo(10.5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (neckId === 'armor_paladin') {
      // Sculpted silver & gold royal chestplate
      const aGrad = ctx.createLinearGradient(-6, -6, 14, 8);
      aGrad.addColorStop(0, '#f8fafc');
      aGrad.addColorStop(0.55, '#cbd5e1');
      aGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = aGrad;
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2, -5.5);
      ctx.lineTo(11, -6.2);
      ctx.quadraticCurveTo(15.5, 0, 12.5, 6);
      ctx.quadraticCurveTo(5, 8.5, -3, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawHeadAccessory(ctx, headId, skin, time) {
    if (!headId) return;

    if (headId === 'cap_classic') {
      ctx.beginPath();
      ctx.arc(-1, -5, 9.5, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = skin.capColor;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#22140c';
      ctx.stroke();

      ctx.fillStyle = skin.capColor;
      ctx.fillRect(1, -6.5, 11, 3.2);
      ctx.strokeRect(1, -6.5, 11, 3.2);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(1, -9.5, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skin.capColor === '#ffffff' ? '#ef4444' : skin.capColor;
      ctx.font = 'bold 7px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(skin.capBadge, 1, -9);
      return;
    }

    if (headId === 'bandana_ninja') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-8.5, -7.2, 18, 3.6);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(2, -6.8, 6, 2.6);
      return;
    }

    if (headId === 'hat_explorer') {
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0.5, -5.5, 13.5, 2.6, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -6, 8, Math.PI, 0);
      ctx.fillStyle = '#b45309';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-7.5, -7.5, 15, 2);
      return;
    }

    if (headId === 'helm_viking') {
      const hGrad = ctx.createLinearGradient(-8, -14, 8, -4);
      hGrad.addColorStop(0, '#fef08a');
      hGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = hGrad;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, -5.2, 9.2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Curved ivory viking horns
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.moveTo(-7, -8);
      ctx.quadraticCurveTo(-15, -13, -12, -19);
      ctx.quadraticCurveTo(-9, -13, -4, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(6, -8);
      ctx.quadraticCurveTo(14, -13, 12, -19);
      ctx.quadraticCurveTo(8, -13, 3, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return;
    }

    if (headId === 'crown_royal') {
      const cGrad = ctx.createLinearGradient(-7, -16, 7, -6);
      cGrad.addColorStop(0, '#fef08a');
      cGrad.addColorStop(0.5, '#fbbf24');
      cGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = cGrad;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-6.5, -6.5);
      ctx.lineTo(-7.5, -14.5);
      ctx.lineTo(-3, -10.5);
      ctx.lineTo(0.5, -16.5);
      ctx.lineTo(4, -10.5);
      ctx.lineTo(8, -14.5);
      ctx.lineTo(7, -6.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ruby & diamond gems
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0.5, -9.2, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-3.8, -8.8, 1.1, 0, Math.PI * 2);
      ctx.arc(4.6, -8.8, 1.1, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (headId === 'halo_celestial') {
      const bob = Math.sin(time * 5) * 1.4;
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 8;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, -18.5 + bob, 9.5, 2.8, -0.06, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (headId === 'cap_pirate') {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-12, -5);
      ctx.quadraticCurveTo(0, -17, 13, -5);
      ctx.lineTo(10, -3.5);
      ctx.lineTo(-10, -3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(4, -8.5, 2.0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (headId === 'hat_wizard') {
      ctx.fillStyle = '#1d4ed8';
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, -5.5, 13.5, 2.6, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, -6);
      ctx.quadraticCurveTo(-5, -18, 2, -21);
      ctx.lineTo(8, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-6, -8.5, 12, 2);
      return;
    }

    if (headId === 'hood_assassin') {
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-10.5, 4);
      ctx.quadraticCurveTo(-11, -11, 2, -11.5);
      ctx.lineTo(12, -5.5);
      ctx.lineTo(4, -4);
      ctx.quadraticCurveTo(-6, -3, -8, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-9, 2, 4, 2.2);
      return;
    }

    if (headId === 'helm_samurai') {
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-1, -5.2, 9.8, Math.PI * 0.92, Math.PI * 0.08);
      ctx.lineTo(-12, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(4, -9);
      ctx.lineTo(11, -16);
      ctx.lineTo(6, -12);
      ctx.lineTo(1, -16.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawSpiralHelix(ctx, rollAngle, layer) {
    // 3D depth-sorted double-helix wind ribbons (back strand behind cat, front strand over cat)
    ctx.save();
    ctx.lineCap = 'round';
    const colors = ['rgba(56, 189, 248, 0.92)', 'rgba(253, 224, 71, 0.85)'];
    for (let strand = 0; strand < 2; strand++) {
      const phaseOffset = strand * Math.PI;
      ctx.strokeStyle = colors[strand];
      ctx.lineWidth = layer === 'front' ? 3.2 : 2.2;
      ctx.globalAlpha = layer === 'front' ? 0.92 : 0.42;

      for (let seg = 0; seg < 14; seg++) {
        const t0 = seg / 14;
        const t1 = (seg + 1) / 14;
        const a0 = rollAngle * 2.2 + phaseOffset - t0 * Math.PI * 2.6;
        const a1 = rollAngle * 2.2 + phaseOffset - t1 * Math.PI * 2.6;
        const zMid = Math.cos((a0 + a1) * 0.5); // >0 front, <=0 back
        if ((layer === 'front' && zMid <= 0) || (layer === 'back' && zMid > 0)) continue;

        const rad0 = 13 + (1 - t0) * 6;
        const rad1 = 13 + (1 - t1) * 6;
        const x0 = 16 - t0 * 54;
        const x1 = 16 - t1 * 54;
        const y0 = Math.sin(a0) * rad0;
        const y1 = Math.sin(a1) * rad1;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawFrontHeadAccessory(ctx, headId, skin, time) {
    if (!headId || headId === 'none') return;
    if (headId === 'cap_classic') {
      ctx.fillStyle = skin.capColor || '#ef4444';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, -5.5, 9.2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = skin.capVisor || '#b91c1c';
      ctx.beginPath();
      ctx.ellipse(0, -5.2, 10.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -9.2, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (headId === 'bandana_ninja') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-10, -7.2, 20, 3.6);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-4, -6.7, 8, 2.5);
    } else if (headId === 'hat_explorer') {
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, -6.2, 14.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, -6.5);
      ctx.lineTo(-5.5, -14);
      ctx.quadraticCurveTo(0, -16, 5.5, -14);
      ctx.lineTo(8, -6.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (headId === 'helm_viking') {
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, -5.5, 9.8, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.moveTo(-8.5, -9);
      ctx.quadraticCurveTo(-15, -13, -12, -19.5);
      ctx.quadraticCurveTo(-10, -13, -6, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(8.5, -9);
      ctx.quadraticCurveTo(15, -13, 12, -19.5);
      ctx.quadraticCurveTo(10, -13, 6, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (headId === 'crown_royal') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-7.5, -7);
      ctx.lineTo(-8.5, -14.5);
      ctx.lineTo(-3.5, -10.5);
      ctx.lineTo(0, -16);
      ctx.lineTo(3.5, -10.5);
      ctx.lineTo(8.5, -14.5);
      ctx.lineTo(7.5, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, -9.8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (headId === 'halo_celestial') {
      const glow = 0.78 + Math.sin(time * 5) * 0.2;
      ctx.save();
      ctx.strokeStyle = `rgba(253, 224, 71, ${glow})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, -17.5 + Math.sin(time * 3.5) * 0.8, 8.5, 2.6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (headId === 'cap_pirate') {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-13.5, -5.5);
      ctx.quadraticCurveTo(0, -16.5, 13.5, -5.5);
      ctx.lineTo(10.5, -3.5);
      ctx.lineTo(-10.5, -3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -8.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (headId === 'hat_wizard') {
      ctx.fillStyle = '#1d4ed8';
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, -5.8, 14, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8.5, -6);
      ctx.lineTo(0, -20.5);
      ctx.lineTo(8.5, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-6, -8.4, 12, 2);
    } else if (headId === 'hood_assassin') {
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.quadraticCurveTo(-11.5, -11, 0, -12.5);
      ctx.quadraticCurveTo(11.5, -11, 11, 2);
      ctx.lineTo(8.5, -5.5);
      ctx.lineTo(0, -4.0);
      ctx.lineTo(-8.5, -5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (headId === 'helm_samurai') {
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, -5.5, 10.5, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(-7, -17);
      ctx.lineTo(-2, -11);
      ctx.lineTo(7, -17);
      ctx.lineTo(2, -11);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawFaceAccessory(ctx, eq, viewType, time, eyeX1, eyeX2, eyeY) {
    const faceId = (eq && eq.face) || (eq && eq.neck === 'glasses_aviator' ? 'glasses_aviator' : null);
    if (!faceId) return;
    const isFront = viewType === 'front';

    if (faceId === 'glasses_aviator') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(eyeX1, eyeY, isFront ? 3.4 : 3.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(eyeX2, eyeY, isFront ? 3.4 : 3.1, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((eyeX1 + eyeX2) * 0.5 - 1.2, eyeY - 0.5);
      ctx.lineTo((eyeX1 + eyeX2) * 0.5 + 1.2, eyeY - 0.5);
      ctx.stroke();
    } else if (faceId === 'monocle_gentle') {
      const mx = isFront ? eyeX2 : eyeX2;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(mx, eyeY, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(mx + 2.8, eyeY + 1.2);
      ctx.quadraticCurveTo(mx + 4.5, eyeY + 5, mx + 2.2, eyeY + 8);
      ctx.stroke();
    } else if (faceId === 'goggles_pilot') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.6;
      for (const gx of [eyeX1, eyeX2]) {
        ctx.beginPath();
        ctx.ellipse(gx, eyeY, 3.4, 2.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(eyeX1 - 3, eyeY);
      ctx.lineTo(eyeX1 - 6.5, eyeY);
      ctx.moveTo((eyeX1 + eyeX2) * 0.5 - 1.2, eyeY);
      ctx.lineTo((eyeX1 + eyeX2) * 0.5 + 1.2, eyeY);
      ctx.stroke();
    } else if (faceId === 'visor_cyber') {
      const leftX = Math.min(eyeX1, eyeX2) - 3.6;
      const rightX = Math.max(eyeX1, eyeX2) + 3.6;
      ctx.fillStyle = 'rgba(6, 182, 212, 0.78)';
      ctx.strokeStyle = '#cffafe';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(leftX, eyeY - 2.6, rightX - leftX, 5.2, 2) : ctx.rect(leftX, eyeY - 2.6, rightX - leftX, 5.2);
      ctx.fill();
      ctx.stroke();
    } else if (faceId === 'mask_kitsune') {
      const centerX = (eyeX1 + eyeX2) * 0.5;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(centerX - 6.5, eyeY + 2.2);
      ctx.lineTo(centerX + 6.5, eyeY + 2.2);
      ctx.lineTo(centerX + 4.5, eyeY + 7.2);
      ctx.lineTo(centerX, eyeY + 8.5);
      ctx.lineTo(centerX - 4.5, eyeY + 7.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawFrontSittingCat(ctx, bird, skin, time, eq) {
    const r = bird.radius || 18;
    const pose = bird.menuPose || (bird.introState === 'grooming' ? 'grooming' : 'idle');
    const isGrooming = pose === 'grooming' || bird.introState === 'grooming';
    const isHappy = pose === 'happy';
    const isPlayful = pose === 'playful';
    const lickSpeed = 9.2;
    const lickWave = Math.sin(time * lickSpeed);
    const tailFreq = isHappy ? 13 : (isPlayful ? 10 : 3.2);
    const tailAmp = isHappy ? (6 + (bird.tailEnergy || 0) * 6) : (isPlayful ? 5 : 3.5);
    const breath = Math.sin(time * 3.8) * 0.55;
    const lookX = Math.max(-1, Math.min(1, Number(bird.lookX) || 0));
    const lookY = Math.max(-1, Math.min(1, Number(bird.lookY) || 0));
    const sx = Number.isFinite(bird.squashX) ? bird.squashX : 1;
    const sy = Number.isFinite(bird.squashY) ? bird.squashY : 1;

    ctx.save();
    if (bird.trick === 'mortal' && Number.isFinite(bird.trickAngle)) {
      ctx.rotate(bird.trickAngle);
    } else if (Number.isFinite(bird.tilt)) {
      ctx.rotate(bird.tilt);
    }
    ctx.scale(sx, sy);

    // Optional glow / wings / capes behind sitting cat
    if (skin.id === 'star') {
      ctx.beginPath();
      ctx.arc(0, 0, r + 8 + Math.sin(time * 10) * 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.30)';
      ctx.fill();
    }
    if (eq.back === 'wings_olympus' || eq.back === 'wings_dragon') {
      const isDragon = eq.back === 'wings_dragon';
      const wingFlap = Math.sin(time * (isHappy ? 10 : 4.5)) * 4;
      ctx.fillStyle = isDragon ? '#b91c1c' : '#f8fafc';
      ctx.strokeStyle = isDragon ? '#450a0a' : '#94a3b8';
      ctx.lineWidth = 1.1;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 6, 0);
        ctx.quadraticCurveTo(side * 22, -13 + wingFlap, side * 24, 2 + wingFlap);
        ctx.quadraticCurveTo(side * 14, 9, side * 6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (eq.back === 'jetpack_turbo') {
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.1;
      ctx.fillRect(-13.5, -2, 4, 12);
      ctx.strokeRect(-13.5, -2, 4, 12);
      ctx.fillRect(9.5, -2, 4, 12);
      ctx.strokeRect(9.5, -2, 4, 12);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-12.5, 10, 2, 4);
      ctx.fillRect(10.5, 10, 2, 4);
    } else if (eq.back === 'quiver_hunter') {
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.1;
      ctx.fillRect(-12.5, -4, 4.5, 11);
      ctx.strokeRect(-12.5, -4, 4.5, 11);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-12, -7, 3.5, 3);
    } else if (eq.back === 'cape_forest' || eq.back === 'cape_royal' || eq.back === 'cape_cosmic') {
      const capeCol = eq.back === 'cape_royal' ? '#b91c1c' : (eq.back === 'cape_cosmic' ? '#312e81' : '#15803d');
      ctx.fillStyle = capeCol;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.lineTo(-16, r - 1);
      ctx.quadraticCurveTo(0, r + 3, 16, r - 1);
      ctx.lineTo(10, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Curled ring-striped tail sweeping organically beside hip
    const tailWag = Math.sin(time * tailFreq) * tailAmp;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, r - 3.5);
    ctx.bezierCurveTo(22, r - 1, 25 + tailWag * 0.45, 7 + Math.abs(tailWag) * 0.25, 19 + tailWag, 1.5);
    ctx.lineWidth = 5.8;
    ctx.strokeStyle = 'rgba(58, 31, 13, 0.78)';
    ctx.stroke();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = skin.bellyColor;
    ctx.stroke();
    ctx.setLineDash([3.2, 2.8]);
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = skin.bodyColor;
    ctx.stroke();
    ctx.restore();

    // Tucked wide tabby hind feet beside sitting hips (show equipped boots!)
    const frontBootPal = {
      boots_leather:  { top: '#92400e', bot: '#451a03', trim: '#fbbf24' },
      boots_winged:   { top: '#ef4444', bot: '#991b1b', trim: '#fde047' },
      sneakers_turbo: { top: '#dc2626', bot: '#ffffff', trim: '#fde047' },
      boots_crystal:  { top: '#7dd3fc', bot: '#0284c7', trim: '#e0f2fe' },
      boots_space:    { top: '#f8fafc', bot: '#64748b', trim: '#38bdf8' },
      boots_gold:     { top: '#fef08a', bot: '#d97706', trim: '#ffffff' }
    };
    const activeFrontBoot = eq.feet ? (frontBootPal[eq.feet] || frontBootPal.boots_leather) : null;
    for (const side of [-1, 1]) {
      ctx.fillStyle = activeFrontBoot ? activeFrontBoot.top : skin.bellyColor;
      ctx.strokeStyle = activeFrontBoot ? '#1e1b4b' : 'rgba(58, 31, 13, 0.72)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.ellipse(side * 10.5, r - 2, 4.8, 2.9, side * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (eq.feet === 'boots_winged') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(side * 12.5, r - 2.5);
        ctx.lineTo(side * 17.5, r - 6.5);
        ctx.lineTo(side * 14.2, r - 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Plump sitting pear-shaped tabby torso facing viewer
    const torsoGrad = ctx.createLinearGradient(-12, -3, 12, r);
    torsoGrad.addColorStop(0, skin.bodyColor);
    torsoGrad.addColorStop(0.45, skin.bodyColor);
    torsoGrad.addColorStop(1, skin.wingColor);
    ctx.beginPath();
    ctx.moveTo(-8.5, -2.5);
    ctx.bezierCurveTo(-13.5, 4, -14.5, 13, -10.5, r - 1.5);
    ctx.quadraticCurveTo(0, r + 1.2, 10.5, r - 1.5);
    ctx.bezierCurveTo(14.5, 13, 13.5, 4, 8.5, -2.5);
    ctx.closePath();
    ctx.fillStyle = torsoGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(58, 31, 13, 0.75)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    const pal = getCatPalette(skin);

    // Flank tabby stripes visible around sides
    ctx.strokeStyle = pal.stripe;
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11.2, 4.5); ctx.lineTo(-7.2, 5.8);
    ctx.moveTo(-12.2, 9.2); ctx.lineTo(-7.8, 10.2);
    ctx.moveTo(11.2, 4.5); ctx.lineTo(7.2, 5.8);
    ctx.moveTo(12.2, 9.2); ctx.lineTo(7.8, 10.2);
    ctx.stroke();

    // Soft shoulder/hip fur feather tufts on torso silhouette
    ctx.fillStyle = pal.bodyMid;
    ctx.beginPath();
    ctx.moveTo(-12.5, 4); ctx.lineTo(-15.0, 5.8); ctx.lineTo(-12.8, 7.6);
    ctx.moveTo(12.5, 4); ctx.lineTo(15.0, 5.8); ctx.lineTo(12.8, 7.6);
    ctx.fill();

    // Lush creamy-white chest ruff & belly fur with feathered V-tufts
    const chestGrad = ctx.createLinearGradient(0, -3, 0, r);
    chestGrad.addColorStop(0, '#ffffff');
    chestGrad.addColorStop(1, pal.bellyShade);
    ctx.beginPath();
    ctx.moveTo(-6, -2.5);
    ctx.bezierCurveTo(-8.2, 4.8, -6.8, 12.6, -2.2, r - 2.6);
    ctx.lineTo(0, r - 0.6);
    ctx.lineTo(2.2, r - 2.6);
    ctx.bezierCurveTo(6.8, 12.6, 8.2, 4.8, 6, -2.5);
    ctx.closePath();
    ctx.fillStyle = chestGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(42, 22, 10, 0.16)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-3.2, 4.5); ctx.lineTo(0, 7.0); ctx.lineTo(3.2, 4.5);
    ctx.moveTo(-2.5, 8.2); ctx.lineTo(0, 10.4); ctx.lineTo(2.5, 8.2);
    ctx.stroke();

    // Optional neck/torso adornment centered on chest
    if (eq.neck === 'collar_bell' || eq.neck === 'amulet_elements') {
      ctx.strokeStyle = eq.neck === 'amulet_elements' ? '#38bdf8' : '#dc2626';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, -4.8, 7.2, 0.32 * Math.PI, 0.68 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = eq.neck === 'amulet_elements' ? '#38bdf8' : '#facc15';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(0, 3.2, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (eq.neck === 'tie_detective') {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-2, -1.5);
      ctx.lineTo(2, -1.5);
      ctx.lineTo(2.4, 8);
      ctx.lineTo(0, 10.8);
      ctx.lineTo(-2.4, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (eq.neck === 'lei_aloha') {
      const cols = ['#f43f5e', '#facc15', '#38bdf8', '#22c55e', '#f472b6'];
      for (let i = 0; i < 5; i++) {
        const ang = 0.25 * Math.PI + (i / 4) * 0.5 * Math.PI;
        ctx.fillStyle = cols[i];
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * 6.5, -2.5 + Math.sin(ang) * 6.5, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (eq.neck === 'armor_paladin' || eq.neck === 'suit_astronaut') {
      const isAstro = eq.neck === 'suit_astronaut';
      ctx.fillStyle = isAstro ? '#f8fafc' : '#cbd5e1';
      ctx.strokeStyle = isAstro ? '#475569' : '#334155';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-7.5, -2.5);
      ctx.lineTo(7.5, -2.5);
      ctx.lineTo(5.5, 10.5);
      ctx.lineTo(0, 12.5);
      ctx.lineTo(-5.5, 10.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (isAstro) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-3.5, 2, 7, 3.5);
      }
    } else if (eq.back === 'scarf_wind') {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-7.5, -3.5, 15, 3.8);
      ctx.beginPath();
      ctx.moveTo(4.5, -1);
      ctx.lineTo(13, 6 + Math.sin(time * 8) * 1.6);
      ctx.lineTo(9, 8.5 + Math.sin(time * 8) * 1.6);
      ctx.closePath();
      ctx.fill();
    }

    // Front left leg (grounded neatly) & right leg (planted, lifted to lick, or waving)
    const pawBot = r - 0.8;
    const drawSeatedFrontLeg = (hipX, footX, footY, showPad = false) => {
      ctx.strokeStyle = 'rgba(58, 31, 13, 0.78)';
      ctx.lineWidth = 5.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hipX, 2);
      ctx.quadraticCurveTo((hipX + footX) * 0.52, (2 + footY) * 0.5, footX, footY - 1.5);
      ctx.stroke();
      ctx.strokeStyle = skin.bodyColor;
      ctx.lineWidth = 3.9;
      ctx.stroke();
      if (activeFrontBoot) {
        ctx.fillStyle = activeFrontBoot.top;
        ctx.strokeStyle = '#1e1b4b';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.ellipse(footX, footY, 4.1, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = activeFrontBoot.trim;
        ctx.fillRect(footX - 2.3, footY - 3.6, 4.6, 1.5);
        if (eq.feet === 'boots_winged') {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(footX + (hipX >= 0 ? 3 : -3), footY - 1);
          ctx.lineTo(footX + (hipX >= 0 ? 7.5 : -7.5), footY - 4.5);
          ctx.lineTo(footX + (hipX >= 0 ? 4 : -4), footY + 0.8);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        drawFelinePaw(ctx, footX, footY, 3.8, 2.45, '#ffffff', pal.bellyShade, 'rgba(42, 22, 10, 0.72)', hipX >= 0 ? 1 : -1, false, showPad);
      }
    };

    drawSeatedFrontLeg(-4.6, -4.4, pawBot, false);
    const armLift = Number.isFinite(bird.lickArmLift) ? Math.max(0, Math.min(1, bird.lickArmLift)) : (isGrooming ? 1 : 0);
    if (armLift > 0.03) {
      const lickLiftX = 4.4 + ((3.2 + lickWave * 0.9) - 4.4) * armLift;
      const lickLiftY = pawBot + ((-2.0 + Math.cos(time * lickSpeed) * 1.4) - pawBot) * armLift;
      drawSeatedFrontLeg(5.2, lickLiftX, lickLiftY, armLift > 0.45);
    } else if (isPlayful || (bird.pawWave && bird.pawWave > 0.05)) {
      const wv = bird.pawWave || Math.abs(Math.sin(time * 9));
      drawSeatedFrontLeg(5.2, 9.2 + wv * 2.5, 4 - wv * 8.5, true);
    } else {
      drawSeatedFrontLeg(4.6, 4.4, pawBot, false);
    }

    // Front-Facing Sculpted Cat Head
    const hx = lookX * 2.2 + (isGrooming ? lickWave * 0.6 * armLift : 0);
    const hy = -9.5 + breath * 0.6 + lookY * 1.1 + (isGrooming ? Math.max(0, lickWave) * 1.4 * armLift : 0);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate((lookX * 0.06) + (isHappy ? Math.sin(time * 10) * 0.06 : 0) + (armLift * 0.08));

    // Pointed symmetrical tabby ears with playful twitch
    const earTwitch = Math.sin(time * 14) > 0.94 ? 0.14 : 0;
    for (const side of [-1, 1]) {
      ctx.save();
      if (side === 1) ctx.rotate(earTwitch);
      ctx.fillStyle = skin.bodyColor;
      ctx.strokeStyle = 'rgba(58, 31, 13, 0.78)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(side * 4, -7.2);
      ctx.lineTo(side * 10.8, -17.2);
      ctx.lineTo(side * 10.2, -3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.moveTo(side * 5.4, -7.8);
      ctx.lineTo(side * 9.5, -14.2);
      ctx.lineTo(side * 9.1, -5.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Contoured fluffy front feline skull & cheek tufts (identical fur palette across all views)
    const fHeadGrad = ctx.createRadialGradient(-2, -3.5, 2, 0, 0, 12.8);
    fHeadGrad.addColorStop(0, pal.bodyHi);
    fHeadGrad.addColorStop(0.58, pal.bodyMid);
    fHeadGrad.addColorStop(1, pal.bodyShade);
    ctx.beginPath();
    ctx.moveTo(0, -9.2);
    ctx.bezierCurveTo(7.5, -9.2, 11.4, -4.5, 11.2, 0.8);
    ctx.bezierCurveTo(11.0, 5.8, 6.2, 8.2, 0, 8.2);
    ctx.bezierCurveTo(-6.2, 8.2, -11.0, 5.8, -11.2, 0.8);
    ctx.bezierCurveTo(-11.4, -4.5, -7.5, -9.2, 0, -9.2);
    ctx.closePath();
    ctx.fillStyle = fHeadGrad;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Soft layered fluffy cheek tufts on left & right cheeks
    ctx.fillStyle = pal.bodyMid;
    ctx.beginPath();
    ctx.moveTo(-10.2, 0.2); ctx.lineTo(-13.6, 1.6); ctx.lineTo(-10.4, 3.0);
    ctx.lineTo(-13.0, 4.4); ctx.lineTo(-9.2, 5.2);
    ctx.moveTo(10.2, 0.2); ctx.lineTo(13.6, 1.6); ctx.lineTo(10.4, 3.0);
    ctx.lineTo(13.0, 4.4); ctx.lineTo(9.2, 5.2);
    ctx.fill();

    // Forehead tabby "M" & cheek stripes
    ctx.strokeStyle = skin.stripeColor;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-3.2, -7.6); ctx.lineTo(-1.8, -4.5);
    ctx.moveTo(0, -8.2); ctx.lineTo(0, -4.8);
    ctx.moveTo(3.2, -7.6); ctx.lineTo(1.8, -4.5);
    ctx.moveTo(-9.6, 0.2); ctx.lineTo(-6.2, 0.8);
    ctx.moveTo(-9.5, 2.5); ctx.lineTo(-6.4, 2.5);
    ctx.moveTo(9.6, 0.2); ctx.lineTo(6.2, 0.8);
    ctx.moveTo(9.5, 2.5); ctx.lineTo(6.4, 2.5);
    ctx.stroke();

    // White forehead diamond & plush muzzle pads
    ctx.fillStyle = skin.bellyColor || '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.quadraticCurveTo(3.8, -1.2, 6.4, 3.2);
    ctx.quadraticCurveTo(5.6, 7.6, 0, 7.7);
    ctx.quadraticCurveTo(-5.6, 7.6, -6.4, 3.2);
    ctx.quadraticCurveTo(-3.8, -1.2, 0, -3.5);
    ctx.closePath();
    ctx.fill();

    // Eyes: blinking / happy squint / attentive tracking vertical-slit feline eyes
    const blinking = (bird.blinkPhase && bird.blinkPhase > 0) || Math.sin(time * 1.45) > 0.975;
    if (isHappy || isGrooming || blinking) {
      ctx.strokeStyle = '#22140c';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(side * 4.5, -0.8, 2.4, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
      if (isHappy) {
        ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
        ctx.beginPath();
        ctx.ellipse(-7.2, 2.4, 2.2, 1.3, 0, 0, Math.PI * 2);
        ctx.ellipse(7.2, 2.4, 2.2, 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const eyeCol = skin.eyeColor || '#f59e0b';
      for (const side of [-1, 1]) {
        const ex = side * 4.5;
        const ey = -1.2;
        ctx.fillStyle = eyeCol;
        ctx.strokeStyle = 'rgba(58, 31, 13, 0.85)';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 2.8, 2.5, side * -0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.ellipse(ex + lookX * 0.9, ey + lookY * 0.65, 0.88, 1.85, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 0.75 + lookX * 0.4, ey - 0.85 + lookY * 0.3, 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Face accessories in front view (stack cleanly without replacing chest/neck items!)
    drawFaceAccessory(ctx, eq, 'front', time, -4.5, 4.5, -1.0);

    // Pink nose, "ω" smile & pink tongue licking raised paw
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.moveTo(-1.8, 1.5);
    ctx.lineTo(1.8, 1.5);
    ctx.lineTo(0, 3.6);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#3f2212';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, 3.6);
    ctx.quadraticCurveTo(-1.8, 5.4, -3.2, 4.3);
    ctx.moveTo(0, 3.6);
    ctx.quadraticCurveTo(1.8, 5.4, 3.2, 4.3);
    ctx.stroke();

    if (isGrooming) {
      const tongueOut = Math.max(0, Math.sin(time * lickSpeed));
      ctx.fillStyle = '#fb7185';
      ctx.strokeStyle = '#9f1239';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.ellipse(1.2, 5.4 + tongueOut * 2.2, 2.0, 2.3 + tongueOut * 1.1, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Whiskers fanning cleanly from cheeks
    ctx.strokeStyle = '#22140c';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-6, 2.4); ctx.lineTo(-14.5, 1.2);
    ctx.moveTo(-6, 3.8); ctx.lineTo(-14.5, 4.4);
    ctx.moveTo(6, 2.4); ctx.lineTo(14.5, 1.2);
    ctx.moveTo(6, 3.8); ctx.lineTo(14.5, 4.4);
    ctx.stroke();

    drawFrontHeadAccessory(ctx, eq.head, skin, time);
    ctx.restore(); // end front head

    if (bird.trick === 'spiral' && Number.isFinite(bird.trickAngle)) {
      drawSpiralHelix(ctx, bird.trickAngle * 2, 'front');
    }

    ctx.restore(); // end front cat transforms
  }

  /**
   * Unified Continuous 3D Anatomical Cat Turnaround (0.0 -> 1.0):
   * Preserves 100% single-cat identity (same fur palette, cheeks, ears, tabby markings & silhouette)
   * with natural anatomical lead-follow timing: head & eyes orient first, chest & shoulders pivot,
   * then hips, 4 IK paws & tail settle smoothly into the exact drawBird sprinter pose.
   */
  function drawTurningCat(ctx, bird, skin, time, eq, rawTurn) {
    const r = bird.radius || 18;
    const pal = getCatPalette(skin);
    const clamp01 = (v) => (v < 0 ? 0 : (v > 1 ? 1 : v));
    const smooth01 = (v) => { const t = clamp01(v); return t * t * (3 - 2 * t); };
    const mix = (a, b, t) => a + (b - a) * t;

    // Anatomical staggered lead-follow progression (zero sudden swaps!)
    const uH = smooth01(rawTurn / 0.65);          // Head turns & tracks first
    const uC = smooth01((rawTurn - 0.08) / 0.68); // Chest & shoulders follow
    const uP = smooth01((rawTurn - 0.18) / 0.82); // Pelvis, tail & stance settle by 1.0

    const crouchY = mix(0, 3.2, uP);
    const bodyTilt = mix(0, 0.14, uP);
    const scaleX = mix(1, 1.07, uP);
    const scaleY = mix(1, 0.95, uP);

    ctx.save();
    ctx.translate(0, crouchY);
    ctx.rotate(bodyTilt);
    ctx.scale(scaleX, scaleY);

    if (skin.id === 'star') {
      ctx.beginPath();
      ctx.arc(0, 0, r + 7 + Math.sin(time * 10) * 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.30)';
      ctx.fill();
    }

    // Back accessory behind torso shifts cleanly as shoulders pivot
    ctx.save();
    ctx.translate(mix(0, -1, uC), mix(0, 0, uC));
    drawBackAccessory(ctx, eq.back, skin, time);
    ctx.restore();

    // Articulated ringed tail glides smoothly around pelvis into behind-hip upright arc
    const tRootX = mix(10, -15, uP);
    const tRootY = mix(r - 3.5, 0, uP);
    const tCtrl1X = mix(22, -25, uP);
    const tCtrl1Y = mix(r - 1, -4, uP) - Math.sin(uP * Math.PI) * 5;
    const tCtrl2X = mix(24, -30, uP);
    const tCtrl2Y = mix(7, -14, uP) - Math.sin(uP * Math.PI) * 4;
    const tTipX = mix(19, -23, uP);
    const tTipY = mix(1.5, -19, uP) - Math.sin(uP * Math.PI) * 3;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tRootX, tRootY);
    ctx.bezierCurveTo(tCtrl1X, tCtrl1Y, tCtrl2X, tCtrl2Y, tTipX, tTipY);
    ctx.lineWidth = 5.9;
    ctx.strokeStyle = pal.outline;
    ctx.stroke();
    ctx.lineWidth = 4.1;
    ctx.strokeStyle = pal.belly;
    ctx.stroke();
    ctx.setLineDash([3.2, 2.8]);
    ctx.lineWidth = 4.1;
    ctx.strokeStyle = pal.bodyMid;
    ctx.stroke();
    ctx.restore();

    // Far-side legs transition smoothly from tucked sitting depth into planted far sprinter legs
    const legY = r - crouchY * 0.35;
    const fHindStepLift = Math.sin(clamp01((rawTurn - 0.15) / 0.55) * Math.PI) * 3.0;
    const fFrontStepLift = Math.sin(clamp01((rawTurn - 0.25) / 0.55) * Math.PI) * 3.4;
    const farHipX = mix(-4.5, -10, uP);
    const farHipY = mix(5.5, 5.5, uP);
    const farFootX = mix(-9.5, -10, uP);
    const farFootY = legY - fHindStepLift;
    const farShX = mix(4.2, 8, uC);
    const farShY = mix(3.2, 5.0, uC);
    const farPawX = mix(4.8, 9, uC);
    const farPawY = legY - fFrontStepLift;

    ctx.save();
    ctx.globalAlpha = mix(0.75, 0.92, uP);
    drawCatLegIK(ctx, farHipX, farHipY, farFootX, farFootY, 8.2, 8.0, -1, pal.bodyShade, pal.stripe, false, eq.feet, pal.belly);
    drawCatLegIK(ctx, farShX, farShY, farPawX, farPawY, 8.2, 8.0, 1, pal.bodyShade, pal.stripe, false, eq.feet, pal.belly);
    ctx.restore();

    // Continuous 8-point feline torso hull: morphs smoothly from pear sitting body to crouched sprinter body
    const torsoPts = [
      [mix(0, -3, uC),         mix(-2.8, -6.2, uC)],  // 0 withers
      [mix(8.5, 11.2, uC),     mix(-2.5, -7.0, uC)],  // 1 front shoulder
      [mix(13.2, 15.2, uC),    mix(5.2, -0.5, uC)],   // 2 chest front
      [mix(10.5, 12.8, uP),    mix(r - 1.5, 6.2, uP)],// 3 chest lower
      [mix(0, 1.5, uP),        mix(r + 1.1, 8.2, uP)],// 4 sternum/belly
      [mix(-10.5, -11.8, uP),  mix(r - 1.5, 6.8, uP)],// 5 lower hip
      [mix(-13.2, -16.0, uP),  mix(5.2, 1.0, uP)],    // 6 rump back
      [mix(-8.5, -12.5, uP),   mix(-2.5, -6.4, uP)]   // 7 mid-back
    ];
    const tGrad = ctx.createLinearGradient(-15, -9, 13, 13);
    tGrad.addColorStop(0, pal.bodyHi);
    tGrad.addColorStop(0.32, pal.bodyMid);
    tGrad.addColorStop(0.84, pal.bodyShade);
    tGrad.addColorStop(1, pal.bodyDeep);

    ctx.beginPath();
    const nT = torsoPts.length;
    const mid0x = (torsoPts[nT - 1][0] + torsoPts[0][0]) * 0.5;
    const mid0y = (torsoPts[nT - 1][1] + torsoPts[0][1]) * 0.5;
    ctx.moveTo(mid0x, mid0y);
    for (let i = 0; i < nT; i++) {
      const pCur = torsoPts[i];
      const pNxt = torsoPts[(i + 1) % nT];
      ctx.quadraticCurveTo(pCur[0], pCur[1], (pCur[0] + pNxt[0]) * 0.5, (pCur[1] + pNxt[1]) * 0.5);
    }
    ctx.closePath();
    ctx.fillStyle = tGrad;
    ctx.fill();
    ctx.lineWidth = 1.08;
    ctx.strokeStyle = pal.outline;
    ctx.stroke();

    // Sunlit dorsal rim light (consistent 3D highlight throughout turn)
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.36)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(torsoPts[7][0] + 1.5, torsoPts[7][1] + 1.2);
    ctx.quadraticCurveTo(torsoPts[0][0], torsoPts[0][1] + 0.8, torsoPts[1][0] - 1.5, torsoPts[1][1] + 1.2);
    ctx.stroke();

    // Flank tabby stripes shifting consistently across body
    ctx.strokeStyle = pal.stripe;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const sx = mix(-11 + i * 5.2, -11 + i * 6.0, uP);
      const sy = mix(4.2, -4.5, uP);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 2.4, sy + 3.0, sx + 0.5, sy + 6.8);
      ctx.stroke();
    }

    // Creamy white chest bib smoothly wrapping from front chest to side-profile chest
    const bibGrad = ctx.createLinearGradient(mix(0, 2, uC), -2, mix(0, 14, uC), 12);
    bibGrad.addColorStop(0, '#ffffff');
    bibGrad.addColorStop(1, pal.bellyShade);
    ctx.beginPath();
    ctx.moveTo(mix(-6.0, 12.2, uC), mix(-2.5, -4.5, uC));
    ctx.quadraticCurveTo(mix(-6.8, 15.6, uC), mix(8.0, 1.5, uC), mix(-2.0, 13.4, uC), mix(r - 2.4, 5.6, uP));
    ctx.quadraticCurveTo(mix(0, 6.2, uC), mix(r - 0.5, 9.2, uP), mix(2.2, -3.5, uP), mix(r - 2.4, 7.0, uP));
    ctx.quadraticCurveTo(mix(6.8, 8.2, uC), mix(8.0, 2.5, uC), mix(6.0, 12.2, uC), mix(-2.5, -4.5, uC));
    ctx.closePath();
    ctx.fillStyle = bibGrad;
    ctx.fill();

    // Neck/Torso accessory smoothly shifts forward toward sprinter chest
    ctx.save();
    ctx.translate(mix(0, 3.5, uC), mix(0, -1, uC));
    drawTorsoAccessory(ctx, eq.neck, time);
    ctx.restore();

    // Near-side legs step naturally into front/hind sprinter positions
    const nHindLift = Math.sin(clamp01((rawTurn - 0.42) / 0.55) * Math.PI) * 3.8;
    const nFrontLift = Math.sin(clamp01((rawTurn - 0.08) / 0.52) * Math.PI) * 4.2;
    const nHipX = mix(-4.5, -9, uP);
    const nHipY = mix(6.2, 6.0, uP);
    const nFootX = mix(-4.5, -14, uP);
    const nFootY = legY - nHindLift;
    const nShX = mix(4.6, 9, uC);
    const nShY = mix(3.8, 5.5, uC);
    const nPawX = mix(4.4, 12, uC);
    const nPawY = legY - nFrontLift;

    drawCatLegIK(ctx, nHipX, nHipY, nFootX, nFootY, 8.2, 8.0, -1, pal.bodyMid, pal.stripe, false, eq.feet, pal.belly);
    drawCatLegIK(ctx, nShX, nShY, nPawX, nPawY, 8.2, 8.0, 1, pal.bodyMid, pal.stripe, false, eq.feet, pal.belly);

    // Unified 3D Cranium turning smoothly from Front (0, -9.5) to Profile (12, -7.5)
    ctx.save();
    ctx.translate(mix(0, 12, uH), mix(-9.5, -7.5, uH));
    ctx.rotate(mix(0, 0.04, uH));

    // Pointed Ears smoothly rotate around crown
    const earTwitch = Math.sin(time * 12) > 0.94 ? 0.1 : 0;
    // Far/Right ear
    ctx.fillStyle = pal.bodyMid;
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(mix(4.0, 1.5, uH), mix(-7.2, -7.5, uH));
    ctx.lineTo(mix(10.8, 7.5, uH), mix(-17.2, -17.0, uH));
    ctx.lineTo(mix(10.2, 8.5, uH), mix(-3.5, -5.0, uH));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cranium perimeter (smooth 10-point interpolation from front cheeks to angular profile snout)
    const headPts = [
      [mix(0, -1.5, uH),       mix(-9.2, -8.3, uH)],  // 0 top crown
      [mix(6.8, 4.5, uH),      mix(-8.2, -7.4, uH)],  // 1 right brow
      [mix(10.5, 8.8, uH),     mix(-3.8, -3.8, uH)],  // 2 nose bridge
      [mix(11.3, 13.2, uH),    mix(0.8, -0.5, uH)],   // 3 upper snout
      [mix(10.2, 12.6, uH),    mix(4.8, 3.0, uH)],    // 4 lower muzzle
      [mix(5.4, 6.2, uH),      mix(7.6, 6.4, uH)],    // 5 right chin
      [mix(0, -1.2, uH),       mix(8.2, 6.2, uH)],    // 6 bottom jaw
      [mix(-5.6, -6.2, uH),    mix(7.6, 4.2, uH)],    // 7 left jaw
      [mix(-11.2, -8.4, uH),   mix(0.8, 1.2, uH)],    // 8 left cheek
      [mix(-9.6, -7.6, uH),    mix(-5.2, -4.6, uH)]   // 9 left temple
    ];
    const pHeadGrad = ctx.createRadialGradient(-2, -3.2, 2, 1, 0, 12.5);
    pHeadGrad.addColorStop(0, pal.bodyHi);
    pHeadGrad.addColorStop(0.56, pal.bodyMid);
    pHeadGrad.addColorStop(1, pal.bodyShade);

    ctx.beginPath();
    const nH = headPts.length;
    ctx.moveTo((headPts[nH - 1][0] + headPts[0][0]) * 0.5, (headPts[nH - 1][1] + headPts[0][1]) * 0.5);
    for (let i = 0; i < nH; i++) {
      const pCur = headPts[i];
      const pNxt = headPts[(i + 1) % nH];
      ctx.quadraticCurveTo(pCur[0], pCur[1], (pCur[0] + pNxt[0]) * 0.5, (pCur[1] + pNxt[1]) * 0.5);
    }
    ctx.closePath();
    ctx.fillStyle = pHeadGrad;
    ctx.fill();
    ctx.stroke();

    // Fluffy left/back cheek tufts matching front & profile fluff
    ctx.fillStyle = pal.bodyMid;
    ctx.beginPath();
    ctx.moveTo(mix(-10.2, -8.0, uH), mix(0.2, 1.0, uH));
    ctx.lineTo(mix(-13.6, -13.0, uH), mix(1.6, -0.8, uH));
    ctx.lineTo(mix(-10.0, -7.0, uH), mix(3.2, 4.0, uH));
    ctx.lineTo(mix(-12.8, -12.0, uH), mix(4.6, 5.0, uH));
    ctx.lineTo(mix(-8.8, -6.0, uH), mix(5.5, 6.0, uH));
    ctx.fill();

    // White forehead blaze & muzzle pad sliding seamlessly into profile muzzle
    ctx.fillStyle = pal.belly;
    ctx.beginPath();
    ctx.moveTo(mix(0, 3.5, uH), mix(-3.5, -6.5, uH));
    ctx.quadraticCurveTo(mix(4.2, 8.2, uH), mix(-1.2, -3.5, uH), mix(6.4, 12.8, uH), mix(3.2, 2.2, uH));
    ctx.quadraticCurveTo(mix(4.5, 11.2, uH), mix(7.6, 6.0, uH), mix(0, 5.5, uH), mix(7.7, 6.2, uH));
    ctx.quadraticCurveTo(mix(-5.6, 1.8, uH), mix(7.6, 4.5, uH), mix(-6.4, 2.8, uH), mix(3.2, 1.8, uH));
    ctx.quadraticCurveTo(mix(-3.8, 2.5, uH), mix(-1.2, -2.5, uH), mix(0, -3.5, uH), mix(-3.5, -6.5, uH));
    ctx.closePath();
    ctx.fill();

    // Near/Left ear (overlays smoothly above temple just like profile view)
    ctx.save();
    ctx.rotate(earTwitch);
    ctx.fillStyle = pal.bodyMid;
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(mix(-4.0, -6.0, uH), mix(-7.2, -4.5, uH));
    ctx.lineTo(mix(-10.8, -8.5, uH), mix(-17.2, -17.0, uH));
    ctx.lineTo(mix(-10.2, 1.0, uH), mix(-3.5, -7.5, uH));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f9a8d4';
    ctx.beginPath();
    ctx.moveTo(mix(-5.4, -5.0, uH), mix(-7.8, -6.5, uH));
    ctx.lineTo(mix(-9.5, -6.8, uH), mix(-14.2, -13.0, uH));
    ctx.lineTo(mix(-9.1, -0.2, uH), mix(-5.8, -7.8, uH));
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Smooth cheek & forehead tabby stripes
    ctx.strokeStyle = pal.stripe;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(mix(-9.2, -3.0, uH), mix(0.2, -2.0, uH)); ctx.lineTo(mix(-6.0, -7.0, uH), mix(0.8, -1.0, uH));
    ctx.moveTo(mix(-9.0, -3.0, uH), mix(2.4, 1.0, uH));  ctx.lineTo(mix(-6.2, -7.0, uH), mix(2.5, 2.0, uH));
    ctx.moveTo(mix(0, -1.0, uH), mix(-8.0, -5.5, uH));   ctx.lineTo(mix(0.2, 2.0, uH), mix(-4.8, -4.0, uH));
    ctx.stroke();

    // Both eyes glide smoothly along 3D brow into exact side-profile positions
    const exL = mix(-4.5, 2.2, uH);
    const exR = mix(4.5, 8.2, uH);
    const eyBoth = mix(-1.2, -1.6, uH);
    const eyeCol = pal.eye;
    const eyesCfg = [
      { x: exL, rx: mix(2.8, 3.1, uH), ry: mix(2.5, 2.5, uH), rot: mix(0.14, -0.1, uH) },
      { x: exR, rx: mix(2.8, 2.7, uH), ry: mix(2.5, 2.3, uH), rot: mix(-0.14, 0.1, uH) }
    ];
    for (const eCfg of eyesCfg) {
      ctx.fillStyle = eyeCol;
      ctx.strokeStyle = 'rgba(42, 22, 10, 0.85)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.ellipse(eCfg.x, eyBoth, eCfg.rx, eCfg.ry, eCfg.rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.ellipse(eCfg.x + mix(0.6, 0.3, uH), eyBoth + 0.1, 0.88, eCfg.ry * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(eCfg.x - 0.5, eyBoth - 0.7, 0.68, 0, Math.PI * 2);
      ctx.fill();
    }

    const faceView = uH < 0.32 ? 'front' : (uH < 0.72 ? 'quarter' : 'side');
    drawFaceAccessory(ctx, eq, faceView, time, exL + 0.2, exR + 0.2, eyBoth + 0.15);

    // Pink Nose & Whiskers gliding smoothly to snout
    const nxL = mix(-1.8, 4.5, uH);
    const nxR = mix(1.8, 7.8, uH);
    const nxT = mix(0, 6.1, uH);
    const nyT = mix(1.5, 2.0, uH);
    const nyB = mix(3.6, 4.4, uH);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.moveTo(nxL, nyT); ctx.lineTo(nxR, nyT); ctx.lineTo(nxT, nyB);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#22140c';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(mix(-6, 2, uH), mix(2.4, 2.8, uH)); ctx.lineTo(mix(-14.5, -4, uH), mix(1.2, 2.0, uH));
    ctx.moveTo(mix(-6, 2, uH), mix(3.8, 4.2, uH)); ctx.lineTo(mix(-14.5, -4, uH), mix(4.4, 5.0, uH));
    ctx.moveTo(mix(6, 9, uH), mix(2.4, 2.0, uH));  ctx.lineTo(mix(14.5, 15, uH), mix(1.2, 0.5, uH));
    ctx.moveTo(mix(6, 9, uH), mix(3.8, 3.8, uH));  ctx.lineTo(mix(14.5, 15, uH), mix(4.4, 4.8, uH));
    ctx.stroke();

    if (uH < 0.42) {
      drawFrontHeadAccessory(ctx, eq.head, skin, time);
    } else {
      drawHeadAccessory(ctx, eq.head, skin, time);
    }
    ctx.restore(); // end 3D cranium
    ctx.restore(); // end unified continuous turnaround
  }

  /**
   * True Continuous Seated 360° Cat Renderer (0 -> 2*PI):
   * Always keeps the cat in its cute upright sitting pose (never morphs into a running sprinter!),
   * smoothly orbiting ears, eyes, muzzle, chest bib, paws, tail & all accessories via sin(yaw)/cos(yaw)
   * with zero frame pops, zero pose jumps, and zero hat/cape clipping.
   */
  function drawCat360(ctx, bird, skin, time, eq, yawRad) {
    const r = bird.radius || 18;
    const pal = getCatPalette(skin);
    const sinY = Math.sin(yawRad);
    const cosY = Math.cos(yawRad);
    const isFrontSide = cosY >= -0.08;
    const frontVis = Math.max(0, Math.min(1, (cosY + 0.15) / 0.35));
    const backVis = Math.max(0, Math.min(1, (-cosY + 0.1) / 0.35));

    const breath = Math.sin(time * 2.5) * 0.45;
    const isGrooming = bird.menuPose === 'grooming';
    const isHappy = bird.menuPose === 'happy';
    const lookX = Number.isFinite(bird.lookX) ? bird.lookX : 0;
    const lookY = Number.isFinite(bird.lookY) ? bird.lookY : 0;

    ctx.save();
    if (bird.squashX !== undefined && bird.squashY !== undefined) {
      ctx.scale(bird.squashX, bird.squashY);
    }
    if (bird.tilt) {
      ctx.rotate(bird.tilt);
    }

    if (skin.id === 'star') {
      ctx.beginPath();
      ctx.arc(0, 0, r + 7 + Math.sin(time * 10) * 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.30)';
      ctx.fill();
    }

    const drawSeatedBackAcc = () => {
      if (!eq.back) return;
      ctx.save();
      if (eq.back === 'cape_forest' || eq.back === 'cape_royal' || eq.back === 'cape_cosmic') {
        const capeCol = eq.back === 'cape_royal' ? '#b91c1c' : (eq.back === 'cape_cosmic' ? '#312e81' : '#15803d');
        const wSpan = 9 + Math.abs(cosY) * 6;
        const shiftX = -sinY * 5.5;
        ctx.fillStyle = capeCol;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.58)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(shiftX - wSpan * 0.65, -2);
        ctx.lineTo(shiftX - wSpan, r - 1.2);
        ctx.quadraticCurveTo(shiftX, r + 2.8, shiftX + wSpan, r - 1.2);
        ctx.lineTo(shiftX + wSpan * 0.65, -2);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        if (eq.back === 'cape_royal') {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(shiftX - wSpan * 0.55, -2.5, wSpan * 1.1, 2.5);
        }
      } else if (eq.back === 'wings_olympus' || eq.back === 'wings_dragon') {
        const wCol = eq.back === 'wings_dragon' ? '#991b1b' : '#f8fafc';
        const wStr = eq.back === 'wings_dragon' ? '#450a0a' : '#94a3b8';
        const flap = Math.sin(time * 5.2) * 2.2;
        for (const side of [-1, 1]) {
          const sx = side * (4 + Math.abs(cosY) * 1.5) - sinY * 4.0;
          const reach = (18 * Math.abs(cosY) + 8) * side;
          ctx.fillStyle = wCol;
          ctx.strokeStyle = wStr;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.quadraticCurveTo(sx + reach * 0.85, -11 + flap, sx + reach, 4 + flap * 0.5);
          ctx.quadraticCurveTo(sx + reach * 0.55, 9, sx, 6);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
      } else if (eq.back === 'jetpack_turbo') {
        const jx = -sinY * 6.5;
        const spread = 5.5 * Math.abs(cosY) + 2.0;
        ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.1;
        ctx.fillRect(jx - spread - 2, -1, 5.2, 12); ctx.strokeRect(jx - spread - 2, -1, 5.2, 12);
        ctx.fillRect(jx + spread - 3.2, -1, 5.2, 12); ctx.strokeRect(jx + spread - 3.2, -1, 5.2, 12);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(jx - spread - 1, 11, 3.2, 3); ctx.fillRect(jx + spread - 2.2, 11, 3.2, 3);
      } else if (eq.back === 'quiver_hunter') {
        const qx = -sinY * 5.5 - cosY * 6;
        ctx.save();
        ctx.translate(qx, 1);
        ctx.rotate(0.24);
        ctx.fillStyle = '#92400e'; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.1;
        ctx.fillRect(-3, -4, 6, 12); ctx.strokeRect(-3, -4, 6, 12);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-2.2, -7.2, 2, 3.2); ctx.fillRect(0.4, -7.2, 2, 3.2);
        ctx.restore();
      } else if (eq.back === 'scarf_wind') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-7.5, -3.5, 15, 3.5);
        ctx.beginPath();
        ctx.moveTo(-sinY * 4, -1);
        ctx.lineTo(-sinY * 12 + 8, 7 + Math.sin(time * 8) * 1.5);
        ctx.lineTo(-sinY * 9 + 4, 9 + Math.sin(time * 8) * 1.5);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    };

    const drawSeatedTail = () => {
      const tailWag = Math.sin(time * 3.4) * 5.5;
      const rootX = cosY * 9 - sinY * 6;
      const tipX = cosY * 18 - sinY * 15 + tailWag * 0.7;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rootX, r - 3.5);
      ctx.bezierCurveTo(rootX + cosY * 10 - sinY * 6, r - 1, tipX + cosY * 4, 7, tipX, 1.5);
      ctx.lineWidth = 5.8;
      ctx.strokeStyle = pal.outline;
      ctx.stroke();
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = pal.belly;
      ctx.stroke();
      ctx.setLineDash([3.2, 2.8]);
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = pal.bodyMid;
      ctx.stroke();
      ctx.restore();
    };

    // Depth sort back accessory & tail: behind torso when facing front, over torso when facing back
    if (cosY >= 0) {
      drawSeatedBackAcc();
      drawSeatedTail();
    }

    const drawSeatedBoot = (bx, by, bootId, side, isFront) => {
      const bootPal = {
        boots_leather:  { top: '#92400e', bot: '#451a03', trim: '#fbbf24', sole: '#292524' },
        boots_winged:   { top: '#ef4444', bot: '#991b1b', trim: '#fde047', sole: '#450a0a' },
        sneakers_turbo: { top: '#dc2626', bot: '#ffffff', trim: '#fde047', sole: '#1e293b' },
        boots_crystal:  { top: '#7dd3fc', bot: '#0284c7', trim: '#e0f2fe', sole: '#0369a1' },
        boots_space:    { top: '#f8fafc', bot: '#64748b', trim: '#38bdf8', sole: '#334155' },
        boots_gold:     { top: '#fef08a', bot: '#d97706', trim: '#ffffff', sole: '#78350f' }
      };
      const st = bootPal[bootId] || bootPal.boots_leather;
      const bw = isFront ? 4.4 : 4.8;
      const bh = isFront ? 2.7 : 2.9;

      // Boot shaft / ankle cuff
      ctx.fillStyle = st.top;
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx - bw * 0.68, by - 5.2, bw * 1.36, 4.6, 1.5) : ctx.rect(bx - bw * 0.68, by - 5.2, bw * 1.36, 4.6);
      ctx.fill(); ctx.stroke();

      // Boot sole + toe box
      const bGrad = ctx.createLinearGradient(bx, by - bh, bx, by + bh);
      bGrad.addColorStop(0, st.top);
      bGrad.addColorStop(1, st.bot);
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.ellipse(bx + sinY * 1.0, by, bw, bh, side * 0.12 * cosY, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Sole rim
      ctx.strokeStyle = st.sole;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(bx - bw * 0.78 + sinY * 1.0, by + bh * 0.65);
      ctx.lineTo(bx + bw * 0.78 + sinY * 1.0, by + bh * 0.65);
      ctx.stroke();

      // Cuff trim
      ctx.fillStyle = st.trim;
      ctx.fillRect(bx - bw * 0.64, by - 4.8, bw * 1.28, 1.6);

      if (bootId === 'sneakers_turbo') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx - bw * 0.4 + sinY * 1.0, by - 0.6, bw * 0.9, 1.4);
      } else if (bootId === 'boots_winged') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(bx + side * 2.5, by - 2.0);
        ctx.lineTo(bx + side * 7.2, by - 5.8);
        ctx.lineTo(bx + side * 3.5, by + 0.2);
        ctx.closePath();
        ctx.fill();
      } else if (bootId === 'boots_crystal') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.beginPath();
        ctx.arc(bx - 1.0, by - 1.2, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    for (const side of [-1, 1]) {
      const hx = side * 10.2 * Math.max(0.45, Math.abs(cosY)) - sinY * 2.0;
      const hy = r - 2.0;
      if (eq.feet) {
        drawSeatedBoot(hx, hy, eq.feet, side, false);
      } else {
        drawFelinePaw(ctx, hx, hy, 4.2, 2.6, '#ffffff', pal.bellyShade, pal.outline, side, false, false);
      }
    }

    // Plump sitting pear-shaped tabby torso (always upright, never morphing into horizontal sprinter)
    const torsoGrad = ctx.createLinearGradient(-12, -3, 12, r);
    torsoGrad.addColorStop(0, pal.bodyHi);
    torsoGrad.addColorStop(0.45, pal.bodyMid);
    torsoGrad.addColorStop(1, pal.bodyShade);
    ctx.beginPath();
    ctx.moveTo(-8.5, -2.5);
    ctx.bezierCurveTo(-13.5, 4, -14.5, 13, -10.5, r - 1.5);
    ctx.quadraticCurveTo(0, r + 1.2, 10.5, r - 1.5);
    ctx.bezierCurveTo(14.5, 13, 13.5, 4, 8.5, -2.5);
    ctx.closePath();
    ctx.fillStyle = torsoGrad;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Tabby flank/back stripes wrapping smoothly with independent alpha (no pop!)
    ctx.strokeStyle = pal.stripe;
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    if (backVis > 0.01) {
      ctx.save();
      ctx.globalAlpha = backVis;
      ctx.beginPath();
      ctx.moveTo(-7, 2); ctx.lineTo(-2, 3.2);
      ctx.moveTo(7, 2);  ctx.lineTo(2, 3.2);
      ctx.moveTo(-8, 7.5); ctx.lineTo(-2.5, 8.2);
      ctx.moveTo(8, 7.5);  ctx.lineTo(2.5, 8.2);
      ctx.moveTo(0, 0); ctx.lineTo(0, 12);
      ctx.stroke();
      ctx.restore();
    }
    if (frontVis > 0.01) {
      ctx.save();
      ctx.globalAlpha = frontVis;
      ctx.beginPath();
      ctx.moveTo(-11.2, 4.5); ctx.lineTo(-7.2, 5.8);
      ctx.moveTo(11.2, 4.5); ctx.lineTo(7.2, 5.8);
      ctx.stroke();
      ctx.restore();
    }

    // Creamy-white chest ruff orbiting smoothly with sinY (fades on back view)
    if (frontVis > 0.02) {
      ctx.save();
      ctx.globalAlpha = frontVis;
      const chestX = sinY * 5.2;
      const chestW = 6.0 * (0.55 + 0.45 * Math.abs(cosY));
      const chestGrad = ctx.createLinearGradient(chestX, -3, chestX, r);
      chestGrad.addColorStop(0, '#ffffff');
      chestGrad.addColorStop(1, pal.bellyShade);
      ctx.beginPath();
      ctx.moveTo(chestX - chestW, -2.5);
      ctx.bezierCurveTo(chestX - chestW * 1.25, 4.8, chestX - chestW, 12.6, chestX - 2.0, r - 2.6);
      ctx.lineTo(chestX, r - 0.6);
      ctx.lineTo(chestX + 2.0, r - 2.6);
      ctx.bezierCurveTo(chestX + chestW, 12.6, chestX + chestW * 1.25, 4.8, chestX + chestW, -2.5);
      ctx.closePath();
      ctx.fillStyle = chestGrad;
      ctx.fill();
      ctx.restore();
    }

    // Neck/torso adornment orbiting smoothly on chest
    if (eq.neck && frontVis > 0.05) {
      ctx.save();
      ctx.globalAlpha = frontVis;
      ctx.translate(sinY * 5.0, 0);
      if (eq.neck === 'collar_bell' || eq.neck === 'amulet_elements') {
        ctx.strokeStyle = eq.neck === 'amulet_elements' ? '#38bdf8' : '#dc2626';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, -4.8, 7.2, 0.32 * Math.PI, 0.68 * Math.PI); ctx.stroke();
        ctx.fillStyle = eq.neck === 'amulet_elements' ? '#38bdf8' : '#facc15';
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(0, 3.2, 2.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (eq.neck === 'tie_detective') {
        ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(-2, -1.5); ctx.lineTo(2, -1.5); ctx.lineTo(2.4, 8); ctx.lineTo(0, 10.8); ctx.lineTo(-2.4, 8); ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (eq.neck === 'lei_aloha') {
        const cols = ['#f43f5e', '#facc15', '#38bdf8', '#22c55e', '#f472b6'];
        for (let i = 0; i < 5; i++) {
          const ang = 0.25 * Math.PI + (i / 4) * 0.5 * Math.PI;
          ctx.fillStyle = cols[i];
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * 6.5, -2.5 + Math.sin(ang) * 6.5, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (eq.neck === 'armor_paladin' || eq.neck === 'suit_astronaut') {
        const isAstro = eq.neck === 'suit_astronaut';
        ctx.fillStyle = isAstro ? '#f8fafc' : '#cbd5e1';
        ctx.strokeStyle = isAstro ? '#475569' : '#d97706';
        ctx.lineWidth = 1.25;
        ctx.beginPath(); ctx.moveTo(-7.5, -2.5); ctx.lineTo(7.5, -2.5); ctx.lineTo(5.5, 10.5); ctx.lineTo(0, 12.5); ctx.lineTo(-5.5, 10.5); ctx.closePath();
        ctx.fill(); ctx.stroke();
        if (isAstro) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(-3.5, 2, 7, 3.5);
        }
      }
      ctx.restore();
    }

    // Front paws planted neatly (only visible in front/side hemisphere)
    if (frontVis > 0.05) {
      ctx.save();
      ctx.globalAlpha = frontVis;
      const pawBot = r - 0.8;
      for (const side of [-1, 1]) {
        const fx = side * 4.5 * Math.max(0.35, Math.abs(cosY)) + sinY * 3.8;
        ctx.strokeStyle = pal.outline; ctx.lineWidth = 5.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(fx, 2); ctx.lineTo(fx, pawBot - 1.5); ctx.stroke();
        ctx.strokeStyle = pal.bodyMid; ctx.lineWidth = 3.7; ctx.stroke();
        if (eq.feet) {
          drawSeatedBoot(fx, pawBot, eq.feet, side, true);
        } else {
          drawFelinePaw(ctx, fx, pawBot, 3.7, 2.4, '#ffffff', pal.bellyShade, pal.outline, side, false, false);
        }
      }
      ctx.restore();
    }

    if (cosY < 0) {
      drawSeatedTail();
      drawSeatedBackAcc();
    }

    // Centered Seated Cat Head orbiting smoothly in 360°
    ctx.save();
    ctx.translate(lookX * 1.6 * frontVis, -9.5 + breath * 0.6 + lookY * 0.8 * frontVis);

    // Pointed ears orbiting smoothly on crown
    for (const side of [-1, 1]) {
      const exBase = side * 6.8 * cosY + sinY * (side * 2.5);
      const exTip = side * 10.6 * cosY + sinY * (side * 3.0);
      ctx.fillStyle = pal.bodyMid;
      ctx.strokeStyle = pal.outline;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(exBase - side * 2.5, -7.2);
      ctx.lineTo(exTip, -17.2);
      ctx.lineTo(exBase + side * 3.2, -3.5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (isFrontSide && frontVis > 0.25) {
        ctx.save();
        ctx.globalAlpha = frontVis;
        ctx.fillStyle = '#f9a8d4';
        ctx.beginPath();
        ctx.moveTo(exBase - side * 1.5, -7.8);
        ctx.lineTo(exTip * 0.88, -14.2);
        ctx.lineTo(exBase + side * 2.0, -5.8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Cranium sphere
    const fHeadGrad = ctx.createRadialGradient(-2, -3.5, 2, 0, 0, 12.6);
    fHeadGrad.addColorStop(0, pal.bodyHi);
    fHeadGrad.addColorStop(0.58, pal.bodyMid);
    fHeadGrad.addColorStop(1, pal.bodyShade);
    ctx.beginPath();
    ctx.moveTo(0, -9.2);
    ctx.bezierCurveTo(7.5, -9.2, 11.4, -4.5, 11.2, 0.8);
    ctx.bezierCurveTo(11.0, 5.8, 6.2, 8.2, 0, 8.2);
    ctx.bezierCurveTo(-6.2, 8.2, -11.0, 5.8, -11.2, 0.8);
    ctx.bezierCurveTo(-11.4, -4.5, -7.5, -9.2, 0, -9.2);
    ctx.closePath();
    ctx.fillStyle = fHeadGrad;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Cheek tufts
    ctx.fillStyle = pal.bodyMid;
    ctx.beginPath();
    ctx.moveTo(-10.2, 0.2); ctx.lineTo(-13.4, 1.6); ctx.lineTo(-10.2, 3.0);
    ctx.moveTo(10.2, 0.2); ctx.lineTo(13.4, 1.6); ctx.lineTo(10.2, 3.0);
    ctx.fill();

    // Back-of-head tabby stripes when facing away
    if (backVis > 0.05) {
      ctx.save();
      ctx.globalAlpha = backVis;
      ctx.strokeStyle = pal.stripe;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4, -5); ctx.lineTo(-1.5, -1);
      ctx.moveTo(0, -6);  ctx.lineTo(0, -0.5);
      ctx.moveTo(4, -5);  ctx.lineTo(1.5, -1);
      ctx.stroke();
      ctx.restore();
    }

    // Front facial features orbiting smoothly across front hemisphere (no abrupt cuts!)
    if (frontVis > 0.02) {
      ctx.save();
      ctx.globalAlpha = frontVis;
      const faceX = sinY * 6.8;
      const faceScaleX = Math.max(0.32, Math.abs(cosY) * 0.72 + 0.28);

      // Muzzle pad
      ctx.fillStyle = pal.belly;
      ctx.beginPath();
      ctx.ellipse(faceX, 3.2, 5.8 * faceScaleX, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      const exL = faceX - 4.4 * faceScaleX;
      const exR = faceX + 4.4 * faceScaleX;
      for (const ex of [exL, exR]) {
        ctx.fillStyle = pal.eye;
        ctx.strokeStyle = 'rgba(42, 22, 10, 0.85)';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.ellipse(ex, -1.2, 2.7 * faceScaleX, 2.4, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.ellipse(ex + sinY * 0.4, -1.2, 0.85 * faceScaleX, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 0.4, -2.0, 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      drawFaceAccessory(ctx, eq, Math.abs(sinY) > 0.5 ? 'quarter' : 'front', time, exL, exR, -1.0);

      // Nose & whiskers
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(faceX - 1.7 * faceScaleX, 1.5);
      ctx.lineTo(faceX + 1.7 * faceScaleX, 1.5);
      ctx.lineTo(faceX, 3.6);
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#22140c';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(faceX - 5 * faceScaleX, 2.4); ctx.lineTo(faceX - 13 * faceScaleX, 1.2);
      ctx.moveTo(faceX + 5 * faceScaleX, 2.4); ctx.lineTo(faceX + 13 * faceScaleX, 1.2);
      ctx.stroke();
      ctx.restore();
    }

    // Headwear smoothly centered & unclipped across all 360° (visor/badge orbit cleanly with sinY!)
    if (eq.head && eq.head !== 'none') {
      ctx.save();
      if (eq.head === 'cap_classic') {
        ctx.fillStyle = skin.capColor || '#ef4444';
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(0, -5.5, 9.2, Math.PI, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        const visorVis = Math.max(0, Math.min(1, (cosY + 0.4) / 0.35));
        if (visorVis > 0.01) {
          ctx.save();
          ctx.globalAlpha = visorVis;
          ctx.fillStyle = skin.capVisor || '#b91c1c';
          ctx.beginPath(); ctx.ellipse(sinY * 6.5, -5.2, 8.8 * Math.max(0.45, Math.abs(cosY)), 2.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        if (frontVis > 0.01) {
          ctx.save();
          ctx.globalAlpha = frontVis;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(sinY * 5.2, -9.2, 2.3, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      } else {
        drawFrontHeadAccessory(ctx, eq.head, skin, time);
      }
      ctx.restore();
    }

    ctx.restore(); // end head
    ctx.restore(); // end 360 seated transforms
  }

  function drawBird(ctx, bird, skin, time, label, gravityDir = 1, shadowPlatY = null) {
    // Blink during post-hit invulnerability
    if (bird.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
      return;
    }

    // Dynamic altitude-responsive ground contact shadow on platform below
    if (shadowPlatY !== null) {
      const dist = Math.max(0, (shadowPlatY - (bird.y + gravityDir * bird.radius)) * gravityDir);
      if (dist < 190) {
        const factor = Math.max(0.18, 1 - dist / 190);
        ctx.save();
        const shGrad = ctx.createRadialGradient(bird.x + 1, shadowPlatY + 1, 2, bird.x + 1, shadowPlatY + 1, 22 * factor);
        shGrad.addColorStop(0, `rgba(0, 0, 0, ${0.38 * factor})`);
        shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shGrad;
        ctx.beginPath();
        ctx.ellipse(bird.x + 1, shadowPlatY + 1, 22 * factor, 4.5 * factor, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Subtle ninja motion trail
    if (bird.trail && bird.trail.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i < bird.trail.length; i++) {
        const t0 = bird.trail[i - 1];
        const t1 = bird.trail[i];
        const frac = i / bird.trail.length;
        ctx.beginPath();
        ctx.moveTo(t0.x, t0.y);
        ctx.lineTo(t1.x, t1.y);
        ctx.lineWidth = 4 + frac * 10;
        ctx.strokeStyle = skin.trailColor;
        ctx.globalAlpha = frac * 0.16;
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(bird.x, bird.y);
    if (gravityDir === -1) {
      ctx.scale(1, -1);
    }

    const eqEarly = bird.equipped || { head: 'cap_classic', feet: null, back: null, neck: null };
    const turnVal = Math.max(0, Math.min(1, Number(bird.introTurn) || 0));
    if (bird.introState === 'menu' || bird.introState === 'grooming') {
      if (Number.isFinite(bird.yawAngle) && bird.introState === 'menu' && (Math.abs(bird.yawAngle % (Math.PI * 2)) > 0.002 || bird.force360)) {
        drawCat360(ctx, bird, skin, time, eqEarly, bird.yawAngle);
      } else {
        drawFrontSittingCat(ctx, bird, skin, time, eqEarly);
      }
      ctx.restore();

      if (label) {
        ctx.save();
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(bird.x - 16, bird.y - bird.radius - 26, 32, 15);
        ctx.fillStyle = '#fff';
        ctx.fillText(label, bird.x, bird.y - bird.radius - 15);
        ctx.restore();
      }
      return;
    }

    if (bird.introState === 'turning') {
      drawTurningCat(ctx, bird, skin, time, eqEarly, turnVal);
      ctx.restore();

      if (label) {
        ctx.save();
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(bird.x - 16, bird.y - bird.radius - 26, 32, 15);
        ctx.fillStyle = '#fff';
        ctx.fillText(label, bird.x, bird.y - bird.radius - 15);
        ctx.restore();
      }
      return;
    }

    const rig = (!bird.disablePhase3Rig && bird.rig && !bird.introState) ? bird.rig : null;
    const pal = getCatPalette(skin);
    const renderQuality = bird.renderQuality || 'high';
    const r = bird.radius; // 18px: paws sit at y = +r when grounded
    let bodyTilt = 0;
    let bodyStretchX = 1.02;
    let bodyStretchY = 1.0;
    let crouchY = 0;
    let rollAngle = 0;
    let headRoll = 0;
    let tuckExtraPitch = 0;

    // Foot IK targets relative to body center (smooth elliptical trajectories)
    let bFootA = { x: -11, y: r };
    let bFootB = { x: -7, y: r };
    let fFootA = { x: 10, y: r };
    let fFootB = { x: 7, y: r };

    function gallopFoot(hipX, phase, strideX, liftY) {
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      const inSwing = c > 0.12;
      const lift = inSwing ? Math.pow((c - 0.12) / 0.88, 1.12) * liftY : 0;
      const reachX = inSwing ? s * (strideX * 1.12) : s * strideX;
      return { x: hipX + reachX, y: r - lift };
    }
    const speedMult = Number.isFinite(bird.animSpeedScale) ? bird.animSpeedScale : 1;

    if (bird.introState === 'go' || bird.introState === 'turning') {
      // Coiled runner's sprint crouch right after smooth turn toward "VAMOS LÁ!"
      crouchY = 3.2;
      bodyTilt = 0.14;
      bodyStretchX = 1.07;
      bodyStretchY = 0.95;
      bFootA = { x: -14, y: r };
      bFootB = { x: -10, y: r };
      fFootA = { x: 12, y: r };
      fFootB = { x: 9, y: r };
    } else if (rig) {
      // Fase 3: Rig procedural com molas, transferência de peso, antecipação e follow-through
      if (bird.trick === 'mortal') {
        const spinProg = Math.min(1, Math.abs(bird.trickAngle) / (Math.PI * 2));
        const tuck = Math.sin(Math.min(1, spinProg * 1.18) * Math.PI);
        const uncoil = Math.max(0, (spinProg - 0.76) / 0.24);
        bodyTilt = bird.trickAngle + rig.rollBias;
        crouchY = rig.torsoY * 0.35;
        bodyStretchX = 1.03 - tuck * 0.14 + uncoil * 0.10;
        bodyStretchY = 0.98 + tuck * 0.14 - uncoil * 0.08;
        tuckExtraPitch = tuck * 0.38 - uncoil * 0.22;
      } else if (bird.trick === 'spiral') {
        // Real feline longitudinal corkscrew righting twist (anterior shoulders & head lead posterior hips)
        const phi = bird.trickAngle;
        const spinProg = Math.min(1, Math.abs(phi) / (Math.PI * 2));
        rollAngle = phi;
        headRoll = phi + Math.sin(spinProg * Math.PI) * 0.65;
        const pitch = Math.max(-0.22, Math.min(0.25, (bird.vy * gravityDir) / 900));
        bodyTilt = pitch + Math.sin(phi) * 0.24 + rig.rollBias;
        crouchY = -Math.sin(phi * 0.5) * 4.5;
        ctx.translate(Math.sin(phi) * 2.2, 0);
        bodyStretchX = 1.10 + Math.cos(phi) * 0.05;
        bodyStretchY = 0.92 + Math.abs(Math.sin(phi)) * 0.07;
        tuckExtraPitch = Math.sin(headRoll) * 0.16;
      } else if (!bird.alive) {
        // Reação contextual em Game Over: corpo abatido mantendo coerência visual
        crouchY = 5.2;
        bodyTilt = -0.18;
        bodyStretchX = 1.06;
        bodyStretchY = 0.92;
      } else {
        crouchY = rig.torsoY;
        bodyTilt = rig.torsoPitch + rig.rollBias;
        bodyStretchX = rig.stretchX;
        bodyStretchY = rig.stretchY;
      }
      bFootA = rig.bFootA;
      bFootB = rig.bFootB;
      fFootA = rig.fFootA;
      fFootB = rig.fFootB;
    } else if (bird.onGround) {
      // Muybridge 4-beat feline rotary gallop with extended vs collected spine wave
      const run = time * 13.8 * Math.pow(speedMult, 0.85);
      const stride = Math.sin(run * 2);
      const spineWave = Math.cos(run);
      const sb = Math.min(1.3, 0.9 + speedMult * 0.15);
      crouchY = -0.6 + stride * 0.72;
      bodyTilt = spineWave * 0.052;
      bodyStretchX = 1.04 + spineWave * 0.04;
      bodyStretchY = 0.98 - spineWave * 0.032;

      bFootB = gallopFoot(-10.5, run + 0.00, 8.2 * sb, 5.4);
      bFootA = gallopFoot(-9.0,  run + 0.72, 8.8 * sb, 5.8);
      fFootB = gallopFoot(8.5,   run + 2.38, 8.8 * sb, 5.8);
      fFootA = gallopFoot(10.0,  run + 3.12, 9.6 * sb, 6.2);
    } else if (bird.trick === 'mortal') {
      // Tucked ninja somersault (tight apex curl -> pre-landing four-paw reach)
      const spinProgress = Math.min(1, Math.abs(bird.trickAngle) / (Math.PI * 2));
      const tuck = Math.sin(Math.min(1, spinProgress * 1.18) * Math.PI);
      const uncoil = Math.max(0, (spinProgress - 0.76) / 0.24);
      bodyTilt = bird.trickAngle;
      bodyStretchX = 1.03 - tuck * 0.14 + uncoil * 0.10;
      bodyStretchY = 0.98 + tuck * 0.14 - uncoil * 0.08;
      tuckExtraPitch = tuck * 0.38 - uncoil * 0.22;
      bFootA = { x: -12 + tuck * 7 - uncoil * 2, y: 16 - tuck * 6 + uncoil * 2 };
      bFootB = { x: -9 + tuck * 5 - uncoil * 2, y: 16 - tuck * 6 + uncoil * 2 };
      fFootA = { x: 11 - tuck * 6 + uncoil * 3, y: 16 - tuck * 6 + uncoil * 2 };
      fFootB = { x: 8 - tuck * 5 + uncoil * 2, y: 16 - tuck * 6 + uncoil * 2 };
    } else if (bird.trick === 'spiral') {
      // Real feline longitudinal corkscrew righting twist
      const phi = bird.trickAngle;
      const spinProg = Math.min(1, Math.abs(phi) / (Math.PI * 2));
      rollAngle = phi;
      headRoll = phi + Math.sin(spinProg * Math.PI) * 0.65;
      const pitch = Math.max(-0.22, Math.min(0.25, (bird.vy * gravityDir) / 900));
      bodyTilt = pitch + Math.sin(phi) * 0.24;
      crouchY = -Math.sin(phi * 0.5) * 4.5;
      ctx.translate(Math.sin(phi) * 2.2, 0);
      bodyStretchX = 1.10 + Math.cos(phi) * 0.05;
      bodyStretchY = 0.92 + Math.abs(Math.sin(phi)) * 0.07;
      tuckExtraPitch = Math.sin(headRoll) * 0.16;

      const orbA = Math.sin(phi * 2) * 3.8;
      const orbB = -orbA;
      bFootA = { x: -16 + Math.cos(phi) * 2.5, y: 11 + orbA };
      bFootB = { x: -13 - Math.cos(phi) * 2.5, y: 12 + orbB };
      fFootA = { x: 16 - Math.cos(headRoll) * 2.5, y: 10 - orbA };
      fFootB = { x: 13 + Math.cos(headRoll) * 2.5, y: 11 - orbB };
    } else {
      // Fluid airborne leap & cat righting reflex
      const vNorm = Math.max(-1, Math.min(1, (bird.vy * gravityDir) / 520));
      bodyTilt = vNorm * 0.36;
      const sway = Math.sin(time * 14) * 1.2;
      // Impulso real: traseiras empurrando para trás, dianteiras esticadas à frente
      if (vNorm < 0) {
        bodyStretchX = 1.09;
        bodyStretchY = 0.94;
        bFootA = { x: -20, y: 11 + sway };
        bFootB = { x: -17, y: 12.5 - sway };
        fFootA = { x: 19, y: 8 - sway };
        fFootB = { x: 16, y: 9.5 + sway };
      } else {
        bodyStretchX = 1.01;
        bodyStretchY = 1.01;
        bFootA = { x: -10, y: 17 + sway * 0.5 };
        bFootB = { x: -7, y: 17 - sway * 0.5 };
        fFootA = { x: 10, y: 17 - sway * 0.5 };
        fFootB = { x: 7, y: 17 + sway * 0.5 };
      }
    }

    ctx.translate(0, crouchY);
    ctx.rotate(bodyTilt);
    ctx.scale(bodyStretchX, bodyStretchY);

    // Star aura for Star skin
    if (skin.id === 'star') {
      ctx.beginPath();
      ctx.arc(0, 0, r + 7 + Math.sin(time * 10) * 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.30)';
      ctx.fill();
    }

    // Back layer of 3D double-helix corkscrew ribbon (passes behind the cat)
    if (bird.trick === 'spiral') {
      drawSpiralHelix(ctx, rollAngle, 'back');
    }

    const legLen1 = 8.2;
    const legLen2 = 8.0;
    const showClaws = !bird.onGround;
    const rollSin = Math.sin(rollAngle);
    const headSin = Math.sin(headRoll);

    const farHipY = 5.5 - rollSin * 4.5;
    const nearHipY = 6.0 + rollSin * 4.5;
    const farShY = 5.0 - headSin * 4.5;
    const nearShY = 5.5 + headSin * 4.5;

    const eq = bird.equipped || { head: 'cap_classic', feet: null, back: null, neck: null };

    // Far-side legs (darkened slightly for true 3D depth separation)
    ctx.save();
    ctx.globalAlpha = 0.92;
    drawCatLegIK(ctx, -10, farHipY, bFootB.x, bFootB.y, legLen1, legLen2, -1, pal.bodyShade, pal.stripe, showClaws, eq.feet, pal.belly);
    drawCatLegIK(ctx, 8, farShY, fFootB.x, fFootB.y, legLen1, legLen2, 1, pal.bodyShade, pal.stripe, showClaws, eq.feet, pal.belly);
    ctx.restore();

    // Back Accessory (Ninja scarf, Capes, or Olympus Wings)
    drawBackAccessory(ctx, eq.back, skin, time);

    // Articulated S-curve bi-color ringed tabby tail with delayed follow-through synced to speed
    const tailFreq = (bird.onGround ? 10 : 18) * (0.78 + 0.28 * speedMult);
    const tailLagOffset = rig ? (rig.tailLift * 8) : 0;
    const tipLagOffset = rig ? (rig.tailTipLag * 10) : 0;
    const tailBaseWave = Math.sin(time * tailFreq) * 4.5 + rollSin * 6 + tailLagOffset;
    const tailTipWave = Math.cos(time * (tailFreq + 4)) * 6 - rollSin * 7 + tipLagOffset;
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.bezierCurveTo(-25, -4 + tailBaseWave, -30, -14 + tailTipWave, -23, -19 + tailTipWave);
    ctx.lineWidth = 6.0;
    ctx.strokeStyle = pal.outline;
    ctx.stroke();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = pal.belly;
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([3.2, 2.8]);
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = pal.bodyMid;
    ctx.stroke();
    ctx.restore();

    // Anatomical feline torso using unified skin palette (zero hardcoded orange!)
    const torsoGrad = ctx.createLinearGradient(-15, -10 + rollSin * 4, 12, 12);
    torsoGrad.addColorStop(0, pal.bodyHi);
    torsoGrad.addColorStop(0.30, pal.bodyMid);
    torsoGrad.addColorStop(0.84, pal.bodyShade);
    torsoGrad.addColorStop(1, pal.bodyDeep);
    ctx.beginPath();
    ctx.moveTo(-16, 1);
    ctx.bezierCurveTo(-16, -6, -9, -8, -3, -6);
    ctx.bezierCurveTo(2, -5, 6, -8, 11, -7);
    ctx.bezierCurveTo(15, -5, 16, 1, 13, 6);
    ctx.bezierCurveTo(7, 9, 0, 8, -5, 7);
    ctx.bezierCurveTo(-10, 7, -15, 6, -16, 1);
    ctx.closePath();
    ctx.fillStyle = torsoGrad;
    ctx.fill();
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = pal.outline;
    ctx.stroke();

    // Subtle sunlit dorsal rim light for crisp 3D volume
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.36)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-13, -4.5);
    ctx.bezierCurveTo(-8, -7, -2, -5.5, 9, -6.5);
    ctx.stroke();

    // Tabby stripes wrapping smoothly around torso during corkscrew twist
    const stripeShiftY = rollSin * 3.8;
    ctx.strokeStyle = pal.stripe;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.moveTo(-11, -5 + stripeShiftY); ctx.quadraticCurveTo(-8, 0 + stripeShiftY, -11, 5 + stripeShiftY * 0.4);
    ctx.moveTo(-5, -5.5 + stripeShiftY); ctx.quadraticCurveTo(-2, 0 + stripeShiftY, -5, 5 + stripeShiftY * 0.4);
    ctx.moveTo(1, -5.5 + stripeShiftY); ctx.quadraticCurveTo(4, 0 + stripeShiftY, 1, 4.5 + stripeShiftY * 0.4);
    ctx.moveTo(7, -5 + stripeShiftY); ctx.quadraticCurveTo(9, 0 + stripeShiftY, 6.5, 4 + stripeShiftY * 0.4);
    ctx.stroke();

    // Fluffy wind-fluttering dorsal/haunch/chest fur tufts ("peludinho")
    if (renderQuality !== 'low') {
      const airWind = bird.onGround ? 0 : Math.min(1, 0.45 + Math.abs(bird.vy || 0) / 600);
      const furFlutter = Math.sin(time * (28 + airWind * 18)) * (1.6 + airWind * 1.6);
      ctx.fillStyle = pal.bodyMid;
      ctx.beginPath();
      ctx.moveTo(-12, -5);
      ctx.lineTo(-16.5 - airWind * 2.5, -8 + furFlutter);
      ctx.lineTo(-8, -6.5);
      ctx.moveTo(-4, -5.5);
      ctx.lineTo(-8.5 - airWind * 2.5, -9 - furFlutter);
      ctx.lineTo(0, -5.5);
      ctx.moveTo(-14.5, 3.2);
      ctx.lineTo(-18.2 - airWind * 2, 4.6 + furFlutter * 0.6);
      ctx.lineTo(-13.5, 6.0);
      if (airWind > 0) {
        // Vento batendo: pelos do ventre e nuca penteados para trás durante o salto
        ctx.moveTo(2, 7.5);
        ctx.lineTo(-3 - airWind * 3, 9.5 + furFlutter * 0.5);
        ctx.lineTo(-1, 7.2);
        ctx.moveTo(6, -6.8);
        ctx.lineTo(1.5 - airWind * 2.5, -9.5 - furFlutter * 0.6);
        ctx.lineTo(4, -6.2);
      }
      ctx.fill();
    }

    // Creamy white chest bib & plush belly fur extending smoothly up throat (rotates visibly during spiral!)
    const bellyLift = Math.max(0, -rollSin) * 3.5;
    const chestGrad = ctx.createLinearGradient(0, -2, 14, 8);
    chestGrad.addColorStop(0, '#ffffff');
    chestGrad.addColorStop(1, pal.bellyShade);
    ctx.beginPath();
    ctx.moveTo(-7 - bellyLift * 0.8, 6.5 - bellyLift * 0.6);
    ctx.quadraticCurveTo(6, 9.8, 13.8, 5.5);
    ctx.quadraticCurveTo(16.4, 0, 12.5, -4.5);
    ctx.quadraticCurveTo(8, 2.2 - bellyLift * 0.4, -7 - bellyLift * 0.8, 6.5 - bellyLift * 0.6);
    ctx.closePath();
    ctx.fillStyle = chestGrad;
    ctx.fill();

    // Fine fluffy fur tufts on chest ruff & flanks
    ctx.strokeStyle = 'rgba(42, 22, 10, 0.22)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(6, 2); ctx.lineTo(10.5, 4.5);
    ctx.moveTo(3, 4); ctx.lineTo(7.5, 6.2);
    ctx.moveTo(11, -1); ctx.lineTo(15.2, 0.5);
    ctx.moveTo(-8, -1); ctx.lineTo(-11.5, 1.2);
    ctx.stroke();

    // Torso/Neck Adornments (Bell collar, Elemental Amulet, Royal Paladin Armor)
    drawTorsoAccessory(ctx, eq.neck, time);

    // Automatic paw swipe lunge when intercepting a friendly bird mid-air
    const legacySwipeRatio = (!rig && bird.pawSwipeTimer > 0) ? Math.sin(Math.min(1, bird.pawSwipeTimer / 0.28) * Math.PI) : 0;
    const activeSwipeRatio = rig ? (rig.collectTimer > 0 ? Math.sin(Math.min(1, rig.collectTimer / 0.28) * Math.PI) : 0) : legacySwipeRatio;
    if (!rig && legacySwipeRatio > 0 && !bird.introState) {
      const aimY = Math.max(-16, Math.min(8, Number(bird.pawSwipeAimY) || -6));
      fFootA = {
        x: 18 + legacySwipeRatio * 12,
        y: -2 - legacySwipeRatio * 10 + aimY * 0.45 * legacySwipeRatio
      };
    }

    // Near-side legs (IK with natural feline thigh/hock + scalloped paws + optional Boots)
    drawCatLegIK(ctx, -9, nearHipY, bFootA.x, bFootA.y, legLen1, legLen2, -1, pal.bodyMid, pal.stripe, showClaws || activeSwipeRatio > 0.1, eq.feet, pal.belly);
    drawCatLegIK(ctx, 9, nearShY, fFootA.x, fFootA.y, legLen1, legLen2, 1, pal.bodyMid, pal.stripe, showClaws || activeSwipeRatio > 0.1, eq.feet, pal.belly);

    if (activeSwipeRatio > 0.15 && !bird.introState) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(fFootA.x + 2, fFootA.y, 10.5, -0.95, 0.85);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(fFootA.x + 5, fFootA.y - 1, 13, -0.75, 0.65);
      ctx.stroke();
      ctx.restore();
    }

    // Sculpted Angular Feline Head with follow-through pitch, ear flattening, anterior twist & gaze tracking
    const hOffY = rig ? rig.headY : 0;
    const hPitch = (rig ? rig.headPitch : 0) + tuckExtraPitch;
    const earFlatAngle = rig ? (-rig.earFlatten * 0.48) : 0;
    const hLookX = rig ? rig.lookX : 0.25;
    const hLookY = rig ? rig.lookY : 0;
    ctx.save();
    ctx.translate(12, -7.5 + headSin * 2.2 + hOffY);
    ctx.rotate(headSin * 0.24 + hPitch);

    // Pointy Cat Ears (flatten backward cleanly on snake/eagle alert or impact)
    ctx.save();
    if (earFlatAngle !== 0) {
      ctx.translate(-1, -4);
      ctx.rotate(earFlatAngle);
      ctx.translate(1, 4);
    }
    ctx.fillStyle = pal.bodyMid;
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-6, -4.5);
    ctx.lineTo(-8.5, -17);
    ctx.lineTo(1, -7.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(1.5, -7.5);
    ctx.lineTo(7.5, -17);
    ctx.lineTo(8.5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner pink ear
    ctx.fillStyle = '#f9a8d4';
    ctx.beginPath();
    ctx.moveTo(-5, -6.5);
    ctx.lineTo(-6.8, -13);
    ctx.lineTo(-0.2, -7.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Angular sculpted feline head with skin-derived gradient (zero hardcoded orange!)
    const headGrad = ctx.createRadialGradient(-2, -3, 2, 1, 0, 12.2);
    headGrad.addColorStop(0, pal.bodyHi);
    headGrad.addColorStop(0.56, pal.bodyMid);
    headGrad.addColorStop(1, pal.bodyShade);
    ctx.beginPath();
    ctx.moveTo(-8, -3);
    ctx.quadraticCurveTo(-5, -9, 2, -8);
    ctx.lineTo(8.5, -4);
    ctx.quadraticCurveTo(13.5, -1, 13, 2.5);
    ctx.quadraticCurveTo(11.5, 6.2, 6, 6.5);
    ctx.quadraticCurveTo(-3, 7, -8.5, 2.5);
    ctx.closePath();
    ctx.fillStyle = headGrad;
    ctx.fill();
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = pal.outline;
    ctx.stroke();

    // Fluffy cheek fur tufts fluttering softly
    const cheekFlutter = Math.cos(time * 24) * 1.3;
    ctx.fillStyle = pal.bodyMid;
    ctx.beginPath();
    ctx.moveTo(-8, 0.8);
    ctx.lineTo(-13.4, -0.8 + cheekFlutter);
    ctx.lineTo(-7.2, 3.6);
    ctx.lineTo(-12.4, 5.0 - cheekFlutter);
    ctx.lineTo(-6, 6.1);
    ctx.fill();

    // White forehead blaze & full white muzzle/chin (bi-color tabby look)
    ctx.fillStyle = pal.belly;
    ctx.beginPath();
    ctx.moveTo(3.5, -6.5);
    ctx.lineTo(7.5, -3.5);
    ctx.quadraticCurveTo(13.2, -0.8, 12.8, 2.6);
    ctx.quadraticCurveTo(11.2, 6.0, 5.5, 6.2);
    ctx.quadraticCurveTo(1.5, 4.5, 3.5, -6.5);
    ctx.closePath();
    ctx.fill();

    // Tabby cheek & forehead stripes
    ctx.strokeStyle = pal.stripe;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-3, -2); ctx.lineTo(-7, -1);
    ctx.moveTo(-3, 1); ctx.lineTo(-7, 2);
    ctx.moveTo(-1, -5.5); ctx.lineTo(2, -4);
    ctx.stroke();

    // Golden-amber feline eyes (or relaxed closed-squint eyes + cute pink tongue while grooming!)
    if (bird.introState === 'grooming' || !bird.alive || (rig && rig.damageTimer > 0 && rig.damageVariant === 'eagle')) {
      ctx.strokeStyle = '#22140c';
      ctx.lineWidth = 1.7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(2.4, -1.0, 2.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8.2, -1.0, 2.2, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      if (bird.introState === 'grooming') {
        const tongueOut = Math.max(0, Math.sin(time * 9.5));
        ctx.fillStyle = '#fb7185';
        ctx.strokeStyle = '#9f1239';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(8.2 + tongueOut * 2.2, 4.8 + tongueOut * 1.4, 2.4, 1.5, 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      const eyeCol = skin.eyeColor || '#f59e0b';
      const pupilW = (rig && rig.damageTimer > 0 && rig.damageVariant === 'snake') ? 0.55 : 0.9;
      ctx.strokeStyle = 'rgba(58, 31, 13, 0.85)';
      ctx.lineWidth = 1.1;
      ctx.fillStyle = eyeCol;
      ctx.beginPath();
      ctx.ellipse(2.2, -1.6, 3.1, 2.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(8.2, -1.6, 2.7, 2.3, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Directional slit pupils tracking birds, snakes, or eagle predators
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.ellipse(2.3 + hLookX * 0.85, -1.5 + hLookY * 0.55, pupilW, 2.0, 0, 0, Math.PI * 2);
      ctx.ellipse(8.4 + hLookX * 0.75, -1.5 + hLookY * 0.5, pupilW * 0.9, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eye catchlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(1.5 + hLookX * 0.4, -2.2 + hLookY * 0.3, 0.7, 0, Math.PI * 2);
      ctx.arc(7.6 + hLookX * 0.4, -2.2 + hLookY * 0.3, 0.65, 0, Math.PI * 2);
      ctx.fill();
    }

    // Face accessories in side profile (stacks independently with neck/chest items!)
    drawFaceAccessory(ctx, eq, 'side', time, 2.3, 8.4, -1.4);

    // Pink Nose & Whiskers
    ctx.beginPath();
    ctx.moveTo(4.5, 2);
    ctx.lineTo(7.8, 2);
    ctx.lineTo(6.1, 4.4);
    ctx.closePath();
    ctx.fillStyle = '#f43f5e';
    ctx.fill();

    ctx.strokeStyle = '#22140c';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(9, 2); ctx.lineTo(15, 0.5 + cheekFlutter * 0.4);
    ctx.moveTo(9, 3.8); ctx.lineTo(15, 4.8 - cheekFlutter * 0.4);
    ctx.moveTo(2, 2.8); ctx.lineTo(-4, 2 + cheekFlutter * 0.5);
    ctx.moveTo(2, 4.2); ctx.lineTo(-4, 5 - cheekFlutter * 0.5);
    ctx.stroke();

    // Headwear (Classic Cap, Ninja Bandana, Explorer Hat, Viking Helm, Royal Crown, Celestial Halo)
    drawHeadAccessory(ctx, eq.head, skin, time);

    ctx.restore(); // end Head

    // Front layer of 3D double-helix corkscrew ribbon (passes in front of the cat!)
    if (bird.trick === 'spiral') {
      drawSpiralHelix(ctx, rollAngle, 'front');
    }

    ctx.restore(); // end Bird

    // Player tag in Dual Mode
    if (label) {
      ctx.save();
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(bird.x - 16, bird.y - bird.radius - 26, 32, 15);
      ctx.fillStyle = '#fff';
      ctx.fillText(label, bird.x, bird.y - bird.radius - 15);
      ctx.restore();
    }
  }

  // Diverse scenic & catchable bird species (+coins on auto paw swat) vs fierce attacking Eagle
  const BIRD_SPECIES = [
    { id: 'canary', name: 'Canário Dourado', coinValue: 2, body: '#facc15', belly: '#fef9c3', wing: '#d97706', crest: '#f59e0b', beak: '#ea580c', scale: 0.95, flapHz: 14 },
    { id: 'cardinal', name: 'Cardeal Rubi', coinValue: 3, body: '#ef4444', belly: '#fecaca', wing: '#991b1b', crest: '#dc2626', beak: '#f59e0b', scale: 1.0, flapHz: 13 },
    { id: 'bluejay', name: 'Gaio Azul', coinValue: 3, body: '#3b82f6', belly: '#f8fafc', wing: '#1e40af', crest: '#2563eb', beak: '#1e293b', scale: 1.02, flapHz: 12 },
    { id: 'hummingbird', name: 'Beija-Flor Esmeralda', coinValue: 4, body: '#10b981', belly: '#f43f5e', wing: '#047857', crest: '#34d399', beak: '#0f172a', scale: 0.88, flapHz: 24 },
    { id: 'orioles', name: 'Corrupião Real', coinValue: 5, body: '#f97316', belly: '#fde047', wing: '#1e293b', crest: '#111827', beak: '#cbd5e1', scale: 1.08, flapHz: 11.5 }
  ];

  function drawWildlifeBird(ctx, animal, time, quality = 'high') {
    if (!animal || animal.caught) return;
    const isEagle = animal.kind === 'eagle';
    const isDead = Boolean(animal.dead);
    const sp = animal.species || BIRD_SPECIES[0];
    const sc = isEagle ? 1.56 : ((sp.scale || 1.0) * 1.12);
    const wingPhase = time * (isEagle ? 9.8 : ((sp.flapHz || 13) + (animal.startle || 0) * 6)) + (animal.phase || 0);
    const flap = isDead ? -0.75 : (isEagle ? Math.max(-1, Math.min(1, Math.sin(wingPhase) + 0.28 * Math.sin(2 * wingPhase))) : Math.sin(wingPhase));
    const dynPitch = isDead
      ? (Number.isFinite(animal.deadSpin) ? animal.deadSpin : 1.2)
      : (Number.isFinite(animal.pitch) ? animal.pitch : (Math.sin(time * 4.5 + (animal.phase || 0)) * 0.05));

    ctx.save();
    ctx.translate(animal.x, animal.y);
    ctx.scale(sc, sc);
    if (animal.vx > 0 && !isDead) ctx.scale(-1, 1); // Face direction of flight (default faces left toward cat)
    ctx.rotate(dynPitch);

    if (isEagle && !isDead) {
      // Wind streaks trailing behind a diving Eagle predator so player reads swoop clearly
      if (animal.swoopState === 'diving') {
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(10, -8); ctx.lineTo(24, -14);
        ctx.moveTo(12, 2);  ctx.lineTo(27, -2);
        ctx.stroke();
      }
      // Fierce crimson/amber predator aura so player spots attacking Eagle immediately
      if (quality !== 'low') {
        const pulse = 0.22 + 0.12 * Math.sin(time * 10) + (animal.alert ? 0.12 : 0);
        const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 28);
        glow.addColorStop(0, `rgba(239, 68, 68, ${pulse})`);
        glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (!isEagle && quality !== 'low') {
      // Soft golden shimmer aura signaling friendly catchable coin-bird
      const shimmer = 0.16 + 0.08 * Math.sin(time * 6 + (animal.phase || 0));
      const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, 23);
      aura.addColorStop(0, `rgba(253, 224, 71, ${shimmer})`);
      aura.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.fill();
    }

    // 1. Far Sweeping Avian Wing rising high above shoulder for unmistakable bird silhouette
    const farTipY = -18.5 + flap * 12.5;
    ctx.fillStyle = isEagle ? '#451a03' : sp.wing;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-2.5, -2.5);
    ctx.quadraticCurveTo(3.5, farTipY - 4, 12.5, farTipY);
    ctx.lineTo(10.5, farTipY + 4.5);
    ctx.lineTo(12.2, farTipY + 7.2);
    ctx.quadraticCurveTo(5.5, -0.5, 1.5, -0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Stepped/Fanned Songbird & Eagle Tail Blades angled up from narrow rump (zero fish caudal triangle)
    const tailWag = flap * 1.4;
    ctx.save();
    ctx.translate(9.5, -1.8);
    ctx.rotate(-0.28 + tailWag * 0.04);
    const tailBlades = isEagle ? [-0.32, 0, 0.30] : [-0.24, -0.04, 0.16];
    const tailLen = isEagle ? 16 : 13.5;
    for (const ang of tailBlades) {
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = isEagle ? '#451a03' : sp.wing;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, -1.4);
      ctx.quadraticCurveTo(tailLen * 0.72, -2.8, tailLen, -0.5);
      ctx.quadraticCurveTo(tailLen * 0.72, 2.5, 0, 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 3. Tucked Avian Legs & Delicate Perch Claws (predator talons reach forward in Eagle swoop)
    ctx.strokeStyle = isEagle ? '#fbbf24' : '#475569';
    ctx.lineWidth = isEagle ? 1.5 : 1.05;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (isEagle) {
      const txExt = (animal.talonExtend || 0) * 5.2;
      ctx.moveTo(-1, 5.5); ctx.lineTo(-5.5 - txExt, 11.2);
      ctx.moveTo(2.5, 5.5); ctx.lineTo(-1 - txExt * 0.85, 11.8);
    } else {
      ctx.moveTo(2.5, 4.5); ctx.lineTo(6.5, 8.8); ctx.lineTo(10.2, 9.8);
    }
    ctx.stroke();

    // 4. Anatomical Teardrop Avian Body (plump breast tapering smoothly backward to narrow rump)
    const bGrad = ctx.createLinearGradient(-11, -10, 10, 8);
    if (isEagle) {
      bGrad.addColorStop(0, '#92400e');
      bGrad.addColorStop(0.6, '#78350f');
      bGrad.addColorStop(1, '#451a03');
    } else {
      bGrad.addColorStop(0, sp.body);
      bGrad.addColorStop(1, sp.wing);
    }
    ctx.fillStyle = bGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-7.2, -5.2);
    ctx.quadraticCurveTo(-1.5, -5.5, 4.5, -4.0);
    ctx.quadraticCurveTo(9.2, -3.0, 11.0, -1.6);
    ctx.quadraticCurveTo(7.5, 4.2, 0.5, 5.8);
    ctx.bezierCurveTo(-6.8, 6.8, -11.5, 3.0, -9.8, -1.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Contrasting rounded breast plumage
    ctx.fillStyle = isEagle ? '#b45309' : sp.belly;
    ctx.beginPath();
    ctx.ellipse(-4.6, 1.8, 5.4, 3.4, -0.32, 0, Math.PI * 2);
    ctx.fill();

    // 5. Distinct Elevated Bird Head & Sloped Neck (clearly breaks horizontal torpedo shapes)
    const hx = -9.6;
    const hy = -6.8;
    const headR = isEagle ? 5.2 : 4.7;
    ctx.fillStyle = isEagle ? '#fef3c7' : sp.body;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.arc(hx, hy, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!isEagle && (sp.id === 'cardinal' || sp.id === 'bluejay' || sp.id === 'orioles')) {
      ctx.fillStyle = sp.crest;
      ctx.beginPath();
      ctx.moveTo(hx - 1.0, hy - headR + 0.5);
      ctx.lineTo(hx + 4.8, hy - headR - 4.8);
      ctx.lineTo(hx + 3.2, hy - 1.8);
      ctx.closePath();
      ctx.fill();
    } else if (!isEagle && sp.id === 'bluejay') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx + 0.6, hy + 1.0, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Two-Part Sculpted Avian Beak emerging cleanly from raised head front
    if (isEagle) {
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(hx - headR + 0.8, hy - 2.0);
      ctx.quadraticCurveTo(hx - headR - 6.8, hy - 2.4, hx - headR - 5.8, hy + 2.8);
      ctx.lineTo(hx - headR - 3.6, hy + 0.8);
      ctx.lineTo(hx - headR + 0.8, hy + 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hx - 3.6, hy - 2.2);
      ctx.lineTo(hx + 0.5, hy - 1.4);
      ctx.stroke();
    } else {
      const beakLen = sp.id === 'hummingbird' ? 10.5 : 5.4;
      ctx.fillStyle = sp.beak;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(hx - headR + 0.8, hy - 1.6);
      ctx.lineTo(hx - headR - beakLen, hy - (sp.id === 'hummingbird' ? 0.6 : 0.1));
      ctx.lineTo(hx - headR + 0.8, hy + 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 7. Crisp Eye on raised head
    ctx.fillStyle = isEagle ? '#dc2626' : '#111827';
    ctx.beginPath();
    ctx.arc(hx - 1.4, hy - 0.8, isEagle ? 1.55 : 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(hx - 1.8, hy - 1.2, 0.52, 0, Math.PI * 2);
    ctx.fill();

    // 8. Near Sweeping Primary Wing with Scalloped Flight Feather Tips & Contrasting Wingbar
    const tipY = Math.max(-21, Math.min(16, flap < 0 ? -19 - Math.abs(flap) * 3 : 14 * flap - 1));
    ctx.fillStyle = isEagle ? '#b45309' : sp.body;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-3.8, -1.5);
    ctx.quadraticCurveTo(1.5, tipY * 0.82 - 3, 10.5, tipY);
    ctx.lineTo(8.5, tipY * 0.72 + 2.5);
    ctx.lineTo(10.0, tipY * 0.52 + 3.2);
    ctx.lineTo(6.5, tipY * 0.25 + 2.2);
    ctx.quadraticCurveTo(2.0, 2.2, -3.8, 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = isEagle ? '#fde68a' : sp.belly;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-1.2, -1.0);
    ctx.quadraticCurveTo(3.2, tipY * 0.38, 6.8, tipY * 0.45);
    ctx.stroke();

    ctx.restore();
  }

  function drawSnake(ctx, snake, time, quality = 'high') {
    if (!snake) return;
    const x = snake.x;
    const y = snake.y;
    const dir = snake.dir || -1;
    const isCoral = snake.variant === 'coral';
    const baseCol = isCoral ? '#dc2626' : '#15803d';
    const bandCol = isCoral ? '#111827' : '#84cc16';
    const bellyCol = '#fef08a';
    const alert = Math.max(0, Math.min(1, Number(snake.alert) || 0));
    const lunge = snake.strikeTimer > 0 ? Math.sin((snake.strikeTimer / 0.24) * Math.PI) * 7.5 : 0;

    ctx.save();
    ctx.translate(x, y);
    if (dir > 0) ctx.scale(-1, 1); // Default faces left (-X)

    // Soft cast shadow on platform surface
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(2, 1, 20, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Slithering traveling-wave S-body with reactive viper strike coil when cat approaches
    const freq = 9 + alert * 4.5;
    const w1 = Math.sin(time * freq + (snake.phase || 0)) * (3.5 + alert * 1.4);
    const w2 = Math.cos(time * freq + (snake.phase || 0)) * (3.5 + alert * 1.4);
    const headRaiseY = -9 - alert * 4.5;
    const headForwardX = -15 - lunge;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(19, -2 + w1 * 0.4);
    ctx.bezierCurveTo(10, -10 + w2, 3, 0 + w1, -6, -7 - alert * 2.5);
    ctx.quadraticCurveTo(-11 - lunge * 0.4, headRaiseY - 2, headForwardX, headRaiseY);

    ctx.lineWidth = 7.4;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.stroke();
    ctx.lineWidth = 5.6;
    ctx.strokeStyle = baseCol;
    ctx.stroke();

    if (quality !== 'low') {
      ctx.save();
      ctx.setLineDash([4.2, 4.2]);
      ctx.lineWidth = 5.4;
      ctx.strokeStyle = bandCol;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.setLineDash([1.6, 6.8]);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = bellyCol;
      ctx.stroke();
      ctx.restore();
    }

    // Raised viper head
    ctx.fillStyle = baseCol;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(headForwardX - 0.5, headRaiseY - 1, 6.2, 4.2, -0.15 - alert * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing golden serpent eye
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(headForwardX - 2, headRaiseY - 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.fillRect(headForwardX - 2.3, headRaiseY - 3, 0.7, 2);

    // Forked animated tongue flicking (speeds up noticeably in alert/strike pose)
    if (Math.sin(time * (11 + alert * 9) + (snake.phase || 0)) > (alert > 0.3 ? -0.1 : 0.15)) {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(headForwardX - 6, headRaiseY - 0.5);
      ctx.lineTo(headForwardX - 12, headRaiseY - 0.5);
      ctx.lineTo(headForwardX - 15, headRaiseY - 2.8);
      ctx.moveTo(headForwardX - 12, headRaiseY - 0.5);
      ctx.lineTo(headForwardX - 15, headRaiseY + 1.8);
      ctx.stroke();
    }

    ctx.restore();
  }

  return {
    SKINS,
    SHOP_ITEMS,
    RARITY_INFO,
    REALMS,
    BIRD_SPECIES,
    getRealmForLevel,
    getRealmByIdOrLevel,
    resetSkyPhase,
    drawBackground,
    drawPlatform,
    drawCone,
    drawCoin,
    drawHeart,
    drawWildlifeBird,
    drawSnake,
    drawBird
  };
})();
