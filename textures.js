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
    }
  ];

  const RARITY_INFO = {
    comum: { label: 'Comum', order: 1 },
    raro: { label: 'Raro', order: 2 },
    epico: { label: 'Épico', order: 3 },
    lendario: { label: 'Lendário', order: 4 },
    mitico: { label: 'Mítico', order: 5 }
  };

  // Total sum of all items = 100,000 coins (~100 hours of normal gameplay at ~1,000 coins/hour)
  const SHOP_ITEMS = [
    // HEAD (Cabeça / Chapéus / Coroas) -> sum = 36,020
    { id: 'cap_classic', slot: 'head', name: 'Boné Clássico', rarity: 'comum', price: 0, icon: '🎩', desc: 'O boné original da aventura.' },
    { id: 'bandana_ninja', slot: 'head', name: 'Bandana Sombria', rarity: 'comum', price: 120, icon: '⚡', desc: 'Faixa ninja com placa metálica.' },
    { id: 'hat_explorer', slot: 'head', name: 'Chapéu Explorador', rarity: 'raro', price: 600, icon: '🤠', desc: 'Para desbravar rumo à Terra Firme.' },
    { id: 'helm_viking', slot: 'head', name: 'Elmo Viking', rarity: 'epico', price: 3800, icon: '⚔️', desc: 'Elmo forjado com chifres de marfim.' },
    { id: 'crown_royal', slot: 'head', name: 'Coroa de Diamantes', rarity: 'lendario', price: 13500, icon: '👑', desc: 'Ouro maciço cravejado de rubis.' },
    { id: 'halo_celestial', slot: 'head', name: 'Auréola Celestial', rarity: 'mitico', price: 18000, icon: '😇', desc: 'Brilho divino suspenso sobre as orelhas.' },

    // FEET (Botas) -> sum = 11,600
    { id: 'boots_leather', slot: 'feet', name: 'Botas de Couro', rarity: 'comum', price: 150, icon: '👟', desc: 'Botas macias com fivela dourada.' },
    { id: 'boots_winged', slot: 'feet', name: 'Botas Aladas', rarity: 'raro', price: 950, icon: '🕊️', desc: 'Botas rubras com asinhas velozes.' },
    { id: 'boots_crystal', slot: 'feet', name: 'Botas Glaciais', rarity: 'epico', price: 3000, icon: '❄️', desc: 'Forjadas em cristal puro do gelo.' },
    { id: 'boots_gold', slot: 'feet', name: 'Botas Imperiais', rarity: 'lendario', price: 7500, icon: '✨', desc: 'Grevas reluzentes da realeza.' },

    // BACK (Capas & Asas) -> sum = 40,450
    { id: 'scarf_wind', slot: 'back', name: 'Cachecol do Vento', rarity: 'comum', price: 180, icon: '💨', desc: 'Fitas longas azul-celeste ao vento.' },
    { id: 'cape_forest', slot: 'back', name: 'Capa do Guardião', rarity: 'raro', price: 770, icon: '🍃', desc: 'Manto verde-esmeralda de viajante.' },
    { id: 'cape_royal', slot: 'back', name: 'Capa Real Carmesim', rarity: 'epico', price: 4500, icon: '🚩', desc: 'Veludo imperial com arminho branco.' },
    { id: 'cape_cosmic', slot: 'back', name: 'Capa da Galáxia', rarity: 'lendario', price: 11000, icon: '🌌', desc: 'Tecido estelar com brilho cósmico.' },
    { id: 'wings_olympus', slot: 'back', name: 'Asas do Olimpo', rarity: 'mitico', price: 24000, icon: '🌟', desc: 'Asas douradas sagradas em movimento.' },

    // NECK / BODY (Adornos & Armaduras) -> sum = 11,930
    { id: 'collar_bell', slot: 'neck', name: 'Coleira com Guizo', rarity: 'comum', price: 80, icon: '🔔', desc: 'Coleira vermelha com guizo dourado.' },
    { id: 'glasses_aviator', slot: 'neck', name: 'Óculos Aviador', rarity: 'raro', price: 450, icon: '🕶️', desc: 'Lentes escuras com aro de ouro.' },
    { id: 'amulet_elements', slot: 'neck', name: 'Amuleto Elemental', rarity: 'epico', price: 2200, icon: '💎', desc: 'Cristal místico dos 4 elementos.' },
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

  const SKY_KEYFRAMES = [
    // 0: Dia Ensolarado
    {
      top: '#4a88f5', mid: '#8cb8ff', horizon: '#dbeafe',
      farHill: '#6c9be0', hillTop: '#43b047', hillBot: '#257029',
      cloudTop: '#ffffff', cloudBot: '#bdd4f2', mist: '#ffffff', night: 0
    },
    // 1: Entardecer (Pôr do Sol)
    {
      top: '#7c2d6e', mid: '#f97316', horizon: '#fde047',
      farHill: '#9a5a7a', hillTop: '#658534', hillBot: '#364a1a',
      cloudTop: '#ffedd5', cloudBot: '#d98a8c', mist: '#fdba74', night: 0.3
    },
    // 2: Noite Estrelada (com Lua)
    {
      top: '#090d24', mid: '#172554', horizon: '#312e81',
      farHill: '#1e2759', hillTop: '#164e3f', hillBot: '#0a2921',
      cloudTop: '#94a3b8', cloudBot: '#334155', mist: '#312e81', night: 1
    },
    // 3: Amanhecer -> volta para o Dia
    {
      top: '#3b5998', mid: '#f472b6', horizon: '#fef08a',
      farHill: '#7a7db8', hillTop: '#3a9b47', hillBot: '#1d5e27',
      cloudTop: '#fff1f2', cloudBot: '#cbd5e1', mist: '#fde68a', night: 0.25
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

  function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function drawBackground(ctx, w, h, scrollX, level, invertedMode = false, time = 0) {
    // Ultra-slow, silky-smooth interpolated cycle across phases/time
    const targetPhase = invertedMode
      ? Math.round(smoothSkyPhase / 4) * 4 + 2.0
      : ((level - 1) * 0.45 + time * 0.015);
    smoothSkyPhase += (targetPhase - smoothSkyPhase) * 0.008;

    const sky = sampleSkyCycle(smoothSkyPhase);

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, sky.top);
    grad.addColorStop(0.58, sky.mid);
    grad.addColorStop(1, sky.horizon);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Continuous orbital arc: wide, dreamy overlap between Sun and Moon
    const orbitAngle = (sky.cyclePos / 4) * Math.PI * 2;
    const sunArc = Math.cos(orbitAngle);   // +1 noon, 0 horizon, -1 midnight
    const moonArc = -Math.cos(orbitAngle); // +1 midnight, 0 horizon, -1 noon

    // Sun (rises & sets slowly with wide, gentle horizon fade)
    const sunAlpha = smoothstep(-0.45, 0.55, sunArc);
    if (sunAlpha > 0.01) {
      const sunX = w * (0.20 + Math.sin(orbitAngle) * 0.08);
      const sunY = h * (0.46 - sunArc * 0.30);
      ctx.save();
      ctx.globalAlpha = sunAlpha;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.min(w, h) * 0.22);
      sunGlow.addColorStop(0, 'rgba(255, 252, 220, 1)');
      sunGlow.addColorStop(0.35, 'rgba(254, 240, 138, 0.5)');
      sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, Math.min(w, h) * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Crisp glowing sun disc
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Moon (rises slowly as Sun sets, and sets slowly as Sun rises)
    const moonAlpha = smoothstep(-0.45, 0.55, moonArc);
    if (moonAlpha > 0.01) {
      const moonX = w * (0.78 - Math.sin(orbitAngle) * 0.08);
      const moonY = h * (0.46 - moonArc * 0.30);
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

    // Twinkling stars fading in smoothly at night
    if (sky.night > 0.15) {
      ctx.save();
      for (let i = 0; i < 32; i++) {
        const twinkle = 0.55 + 0.45 * Math.sin(time * 2.5 + i * 1.7);
        ctx.globalAlpha = Math.min(1, (sky.night - 0.15) * 1.15) * twinkle;
        ctx.fillStyle = '#ffffff';
        const sx = ((i * 97 - scrollX * 0.015) % w + w) % w;
        const sy = (i * 53) % (h * 0.58);
        ctx.fillRect(sx, sy, (i % 3 === 0 ? 3 : 2), (i % 3 === 0 ? 3 : 2));
      }
      ctx.restore();
    }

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

    // Volumetric 3-tone clouds tinted by Day/Sunset/Night cycle (gentle 0.11x drift)
    const cloudSpan = 280;
    const cloudScroll = scrollX * 0.11;
    const firstCloudIdx = Math.floor(cloudScroll / cloudSpan) - 1;
    const lastCloudIdx = Math.ceil((cloudScroll + w) / cloudSpan) + 1;
    for (let i = firstCloudIdx; i <= lastCloudIdx; i++) {
      const cx = i * cloudSpan - cloudScroll + 60;
      const cy = 58 + (((i % 3) + 3) % 3) * 32;
      drawCloud(ctx, cx, cy, sky.cloudTop, sky.cloudBot);
    }

    // Subtle elemental atmosphere particles (Ice snow, Water droplets, Fire embers, Wind streaks)
    const realm = getRealmForLevel(level);
    ctx.save();
    if (!invertedMode) {
      if (realm.id === 'ice') {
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

  function drawCloud(ctx, x, y, topColor = '#ffffff', botColor = '#bdd4f2') {
    // Soft underside shadow
    ctx.fillStyle = botColor;
    ctx.beginPath();
    ctx.arc(x + 2, y + 5, 16, 0, Math.PI * 2);
    ctx.arc(x + 20, y - 1, 20, 0, Math.PI * 2);
    ctx.arc(x + 40, y + 5, 16, 0, Math.PI * 2);
    ctx.rect(x + 2, y + 5, 38, 14);
    ctx.fill();

    // Main sunlit cloud volume
    ctx.fillStyle = topColor;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.arc(x + 18, y - 6, 20, 0, Math.PI * 2);
    ctx.arc(x + 38, y, 16, 0, Math.PI * 2);
    ctx.rect(x, y, 38, 16);
    ctx.fill();

    // Bright upper sunlit rim highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(x + 15, y - 10, 12, Math.PI * 1.05, Math.PI * 1.9);
    ctx.fill();
  }

  function drawPlatform(ctx, p, level = 1, time = 0) {
    const { x, y, w, h, inverted, floating } = p;
    const realm = getRealmForLevel(level);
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

  function drawCone(ctx, cone) {
    const { x, y, w, h, inverted } = cone;

    // Ground cast shadow under cone
    if (!inverted) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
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

    // Base pipe collar with 3D cylindrical gradient
    const baseH = Math.min(16, h * 0.25);
    const pipeGrad = ctx.createLinearGradient(x - 3, 0, x + w + 3, 0);
    pipeGrad.addColorStop(0, '#166534');
    pipeGrad.addColorStop(0.28, '#86efac');
    pipeGrad.addColorStop(0.65, '#22c55e');
    pipeGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = pipeGrad;
    ctx.fillRect(x - 3, y + h - baseH, w + 6, baseH);
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x - 3, y + h - baseH, w + 6, baseH);

    // 3D conical hazard body
    const topX = x + w / 2;
    const topY = y;
    const botY = y + h - baseH;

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

  function drawCatLegIK(ctx, hipX, hipY, targetX, targetY, len1, len2, bendDir, fill, stripeColor, showClaws = false, bootId = null) {
    // 2-bone analytical IK for fluid, natural feline joint motion (bendDir: +1 hind hock, -1 front elbow)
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

    drawTaperedLimb(ctx, hipX, hipY, kx, ky, 3.6, 2.2, fill, 'rgba(58, 31, 13, 0.5)');
    drawTaperedLimb(ctx, kx, ky, px, py, 2.1, 1.4, fill, 'rgba(58, 31, 13, 0.5)');

    // Subtle tabby stripe on upper leg
    const sx = (hipX + kx) * 0.5;
    const sy = (hipY + ky) * 0.5;
    ctx.strokeStyle = stripeColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx - 2, sy - 1);
    ctx.lineTo(sx + 2, sy + 1);
    ctx.stroke();

    if (bootId) {
      // Draw equipped 3D cat boot over ankle & paw
      const bootStyles = {
        boots_leather: { top: '#92400e', bot: '#451a03', trim: '#fbbf24' },
        boots_winged:  { top: '#ef4444', bot: '#991b1b', trim: '#fde047' },
        boots_crystal: { top: '#7dd3fc', bot: '#0284c7', trim: '#e0f2fe' },
        boots_gold:    { top: '#fef08a', bot: '#d97706', trim: '#ffffff' }
      };
      const st = bootStyles[bootId] || bootStyles.boots_leather;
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

      // Cuff trim / buckle
      ctx.fillStyle = st.trim;
      ctx.fillRect(mx - 2, my - 1, 4, 1.8);

      // Little white wing on winged boots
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

    // White-sock feline paw
    const pawGrad = ctx.createLinearGradient(px, py - 2.4, px, py + 2.4);
    pawGrad.addColorStop(0, '#ffffff');
    pawGrad.addColorStop(1, '#e7d8c9');
    ctx.beginPath();
    ctx.ellipse(px + 2, py, 3.9, 2.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = pawGrad;
    ctx.fill();
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = 'rgba(58, 31, 13, 0.6)';
    ctx.stroke();

    const clawLen = showClaws ? 3.2 : 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(px + 4.4, py - 0.9);
    ctx.lineTo(px + 4.4 + clawLen, py - 1.3);
    ctx.moveTo(px + 4.7, py + 0.5);
    ctx.lineTo(px + 4.7 + clawLen, py + 0.6);
    ctx.stroke();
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

    const r = bird.radius; // 18px: paws sit at y = +r when grounded
    let bodyTilt = 0;
    let bodyStretchX = 1.02;
    let bodyStretchY = 1.0;
    let crouchY = 0;
    let rollAngle = 0;

    // Foot IK targets relative to body center (smooth elliptical trajectories)
    let bFootA = { x: -11, y: r };
    let bFootB = { x: -7, y: r };
    let fFootA = { x: 10, y: r };
    let fFootB = { x: 7, y: r };

    function gallopFoot(hipX, phase, strideX, liftY) {
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      const lift = c > 0 ? Math.pow(c, 1.3) * liftY : 0;
      return { x: hipX + s * strideX, y: r - lift };
    }

    if (bird.onGround) {
      // Muybridge 4-beat feline gallop with smooth elliptical paw arcs
      const run = time * 16.5;
      const stride = Math.sin(run * 2);
      crouchY = -0.8 + stride * 0.6;
      bodyTilt = Math.cos(run) * 0.035;
      bodyStretchX = 1.03 + stride * 0.025;
      bodyStretchY = 0.99 - stride * 0.02;

      bFootA = gallopFoot(-10, run, 8.5, 5.5);
      bFootB = gallopFoot(-10, run + 0.65, 8.5, 5.5);
      fFootA = gallopFoot(9, run + Math.PI, 9.0, 6.0);
      fFootB = gallopFoot(9, run + Math.PI + 0.65, 9.0, 6.0);
    } else if (bird.trick === 'mortal') {
      // Tucked ninja somersault (paws tuck smoothly toward chest, then extend to land)
      const spinProgress = Math.min(1, Math.abs(bird.trickAngle) / (Math.PI * 2));
      const tuck = Math.sin(Math.min(1, spinProgress * 1.15) * Math.PI);
      bodyTilt = bird.trickAngle;
      bFootA = { x: -12 + tuck * 7, y: 16 - tuck * 6 };
      bFootB = { x: -9 + tuck * 5, y: 16 - tuck * 6 };
      fFootA = { x: 11 - tuck * 6, y: 16 - tuck * 6 };
      fFootB = { x: 8 - tuck * 5, y: 16 - tuck * 6 };
    } else if (bird.trick === 'spiral') {
      // Crystal-clear 3D corkscrew twist spin (expressive tilt, orbiting limbs & double-helix trail)
      rollAngle = bird.trickAngle * 1.45;
      const pitch = Math.max(-0.35, Math.min(0.4, (bird.vy * gravityDir) / 700));
      bodyTilt = pitch + Math.sin(rollAngle) * 0.36;
      crouchY = Math.cos(rollAngle) * 2.5;
      bodyStretchX = 1.12;
      bodyStretchY = 1.0;

      const orbA = Math.sin(rollAngle) * 6.0;
      const orbB = Math.sin(rollAngle + Math.PI) * 6.0;
      bFootA = { x: -16 + Math.cos(rollAngle) * 3, y: 10 + orbA };
      bFootB = { x: -14 - Math.cos(rollAngle) * 3, y: 10 + orbB };
      fFootA = { x: 15 - Math.cos(rollAngle) * 3, y: 9 - orbA };
      fFootB = { x: 13 + Math.cos(rollAngle) * 3, y: 10 - orbB };
    } else {
      // Fluid airborne leap & cat righting reflex
      const vNorm = Math.max(-1, Math.min(1, (bird.vy * gravityDir) / 520));
      bodyTilt = vNorm * 0.36;
      const sway = Math.sin(time * 14) * 1.2;
      if (vNorm < 0) {
        bodyStretchX = 1.07;
        bodyStretchY = 0.96;
        bFootA = { x: -17, y: 13 + sway };
        bFootB = { x: -14, y: 14 - sway };
        fFootA = { x: 16, y: 12 - sway };
        fFootB = { x: 13, y: 13 + sway };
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

    const farHipY = 5.5 - rollSin * 3.2;
    const nearHipY = 6.0 + rollSin * 3.2;

    const eq = bird.equipped || { head: 'cap_classic', feet: null, back: null, neck: null };

    // Far-side legs (darkened slightly for true 3D depth separation)
    ctx.save();
    ctx.globalAlpha = 0.92;
    drawCatLegIK(ctx, -10, farHipY, bFootB.x, bFootB.y, legLen1, legLen2, -1, skin.wingColor, skin.stripeColor, showClaws, eq.feet);
    drawCatLegIK(ctx, 8, farHipY - 0.5, fFootB.x, fFootB.y, legLen1, legLen2, 1, skin.wingColor, skin.stripeColor, showClaws, eq.feet);
    ctx.restore();

    // Back Accessory (Ninja scarf, Capes, or Olympus Wings)
    drawBackAccessory(ctx, eq.back, skin, time);

    // Articulated S-curve bi-color ringed tabby tail (orange & cream-white rings)
    const tailFreq = bird.onGround ? 10 : 18;
    const tailBaseWave = Math.sin(time * tailFreq) * 4.5 + rollSin * 4;
    const tailTipWave = Math.cos(time * (tailFreq + 4)) * 6 - rollSin * 5;
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.bezierCurveTo(-25, -4 + tailBaseWave, -30, -14 + tailTipWave, -23, -19 + tailTipWave);
    ctx.lineWidth = 5.8;
    ctx.strokeStyle = 'rgba(58, 31, 13, 0.75)';
    ctx.stroke();
    ctx.lineWidth = 4.0;
    ctx.strokeStyle = skin.bellyColor;
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([3.2, 2.8]);
    ctx.lineWidth = 4.0;
    ctx.strokeStyle = skin.bodyColor;
    ctx.stroke();
    ctx.restore();

    // Anatomical feline torso with 3D sunlit rim & soft underside shadow
    const torsoGrad = ctx.createLinearGradient(-15, -10 + rollSin * 3, 12, 12);
    torsoGrad.addColorStop(0, '#fbbf24');
    torsoGrad.addColorStop(0.28, skin.bodyColor);
    torsoGrad.addColorStop(0.82, skin.wingColor);
    torsoGrad.addColorStop(1, '#78350f');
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
    ctx.strokeStyle = 'rgba(58, 31, 13, 0.72)';
    ctx.stroke();

    // Subtle sunlit dorsal rim light for crisp 3D volume
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.42)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-13, -4.5);
    ctx.bezierCurveTo(-8, -7, -2, -5.5, 9, -6.5);
    ctx.stroke();

    // Tabby stripes wrapping smoothly around torso
    const stripeShiftY = rollSin * 3.2;
    ctx.strokeStyle = skin.stripeColor;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.moveTo(-11, -5 + stripeShiftY); ctx.quadraticCurveTo(-8, 0 + stripeShiftY, -11, 5 + stripeShiftY * 0.4);
    ctx.moveTo(-5, -5.5 + stripeShiftY); ctx.quadraticCurveTo(-2, 0 + stripeShiftY, -5, 5 + stripeShiftY * 0.4);
    ctx.moveTo(1, -5.5 + stripeShiftY); ctx.quadraticCurveTo(4, 0 + stripeShiftY, 1, 4.5 + stripeShiftY * 0.4);
    ctx.moveTo(7, -5 + stripeShiftY); ctx.quadraticCurveTo(9, 0 + stripeShiftY, 6.5, 4 + stripeShiftY * 0.4);
    ctx.stroke();

    // Wind-fluttering fur tufts along back/neck
    const furFlutter = Math.sin(time * 28) * 1.8;
    ctx.fillStyle = skin.bodyColor;
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(-16, -8 + furFlutter);
    ctx.lineTo(-8, -6.5);
    ctx.moveTo(-4, -5.5);
    ctx.lineTo(-8, -9 - furFlutter);
    ctx.lineTo(0, -5.5);
    ctx.fill();

    // Creamy white chest bib & belly fur extending up throat (bi-color tabby look)
    const chestGrad = ctx.createLinearGradient(0, -2, 14, 8);
    chestGrad.addColorStop(0, '#ffffff');
    chestGrad.addColorStop(1, '#e7d8c9');
    ctx.beginPath();
    ctx.moveTo(-4, 7);
    ctx.quadraticCurveTo(6, 9.5, 13.5, 5.5);
    ctx.quadraticCurveTo(16, 0, 12.5, -4.5);
    ctx.quadraticCurveTo(8, 2.5, -4, 7);
    ctx.closePath();
    ctx.fillStyle = chestGrad;
    ctx.fill();

    // Fine directional fur ridges on chest & flanks
    ctx.strokeStyle = 'rgba(146, 61, 13, 0.25)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(6, 2); ctx.lineTo(10, 4.5);
    ctx.moveTo(3, 4); ctx.lineTo(7, 6);
    ctx.moveTo(-8, -1); ctx.lineTo(-11, 1);
    ctx.stroke();

    // Torso/Neck Adornments (Bell collar, Elemental Amulet, Royal Paladin Armor)
    drawTorsoAccessory(ctx, eq.neck, time);

    // Near-side legs (IK with natural feline joint bend + optional Boots)
    drawCatLegIK(ctx, -9, nearHipY, bFootA.x, bFootA.y, legLen1, legLen2, -1, skin.bodyColor, skin.stripeColor, showClaws, eq.feet);
    drawCatLegIK(ctx, 9, nearHipY - 0.5, fFootA.x, fFootA.y, legLen1, legLen2, 1, skin.bodyColor, skin.stripeColor, showClaws, eq.feet);

    // Sculpted Angular Feline Head (continuous smooth tilt, no 90-deg flip snap)
    ctx.save();
    ctx.translate(12, -7.5 + rollSin * 1.4);
    ctx.rotate(rollSin * 0.16);

    // Pointy Cat Ears
    ctx.fillStyle = skin.bodyColor;
    ctx.strokeStyle = 'rgba(58, 31, 13, 0.72)';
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

    // Angular sculpted feline head with defined brow, muzzle & jawline (not a round ball!)
    const headGrad = ctx.createRadialGradient(-2, -3, 2, 1, 0, 12);
    headGrad.addColorStop(0, '#f59e42');
    headGrad.addColorStop(0.55, skin.bodyColor);
    headGrad.addColorStop(1, skin.wingColor);
    ctx.beginPath();
    ctx.moveTo(-8, -3);                        // Back of skull
    ctx.quadraticCurveTo(-5, -9, 2, -8);       // Flat feline forehead/brow
    ctx.lineTo(8.5, -4);                       // Bridge of nose
    ctx.quadraticCurveTo(13.5, -1, 13, 2.5);   // Defined muzzle/snout tip
    ctx.quadraticCurveTo(11.5, 6.2, 6, 6.5);   // Chin & lower jaw
    ctx.quadraticCurveTo(-3, 7, -8.5, 2.5);    // Cheek & jaw angle
    ctx.closePath();
    ctx.fillStyle = headGrad;
    ctx.fill();
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = 'rgba(58, 31, 13, 0.72)';
    ctx.stroke();

    // Cheek fur tufts fluttering in the wind
    const cheekFlutter = Math.cos(time * 24) * 1.4;
    ctx.fillStyle = skin.bodyColor;
    ctx.beginPath();
    ctx.moveTo(-8, 1);
    ctx.lineTo(-13, -1 + cheekFlutter);
    ctx.lineTo(-7, 4);
    ctx.lineTo(-12, 5 - cheekFlutter);
    ctx.lineTo(-6, 6);
    ctx.fill();

    // White forehead blaze & full white muzzle/chin (bi-color tabby look)
    ctx.fillStyle = skin.bellyColor;
    ctx.beginPath();
    ctx.moveTo(3.5, -6.5);
    ctx.lineTo(7.5, -3.5);
    ctx.quadraticCurveTo(13.2, -0.8, 12.8, 2.6);
    ctx.quadraticCurveTo(11.2, 6.0, 5.5, 6.2);
    ctx.quadraticCurveTo(1.5, 4.5, 3.5, -6.5);
    ctx.closePath();
    ctx.fill();

    // Tabby cheek & forehead stripes
    ctx.strokeStyle = skin.stripeColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-3, -2); ctx.lineTo(-7, -1);
    ctx.moveTo(-3, 1); ctx.lineTo(-7, 2);
    ctx.moveTo(-1, -5.5); ctx.lineTo(2, -4);
    ctx.stroke();

    // Golden-amber feline eyes with radial depth & vertical slit pupils
    const eyeCol = skin.eyeColor || '#f59e0b';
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

    // Vertical slit pupils
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(2.3, -1.5, 0.9, 2.0, 0, 0, Math.PI * 2);
    ctx.ellipse(8.4, -1.5, 0.8, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye catchlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(1.5, -2.2, 0.7, 0, Math.PI * 2);
    ctx.arc(7.6, -2.2, 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Aviator Sunglasses (if equipped in neck/adornment slot)
    if (eq.neck === 'glasses_aviator') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(2.3, -1.4, 3.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(8.4, -1.4, 3.1, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(5.6, -1.8);
      ctx.lineTo(6.5, -1.8);
      ctx.stroke();
    }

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

  return {
    SKINS,
    SHOP_ITEMS,
    RARITY_INFO,
    REALMS,
    getRealmForLevel,
    drawBackground,
    drawPlatform,
    drawCone,
    drawCoin,
    drawHeart,
    drawBird
  };
})();
