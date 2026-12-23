/**
 * Permanent Account XP, Unbounded Level Progression Curve,
 * Deterministic UTC Daily & Weekly Missions, Anti-Clock-Tamper Guard,
 * Real-Time Gameplay Event Tracking (Player 1 Isolated), and Idempotent Claim Engine.
 */
window.GameMissions = (() => {
  'use strict';

  const CLOCK_GUARD_KEY = 'super_flap_bros_clock_guard_v1';
  const DAY_MS = 86400000;
  const WEEK_MS = 7 * DAY_MS;

  // Monotonic server clock anchor (immune to local OS clock changes once synced)
  let serverAnchorUtcMs = null;
  let perfAnchorMs = 0;
  let eventsBound = false;
  let lastRunXpReport = null;

  // Per-run state strictly for Player 1 (Account Owner)
  let runTracker = {
    active: false,
    p1Alive: true,
    p1Platforms: 0,
    p1Coins: 0,
    p1Score: 0,
    p1Mortals: 0,
    p1Spirals: 0,
    p1InvertedSurvived: 0,
    latchedMilestones: new Set()
  };

  // Catalog of 12 Daily Missions (4 Simple, 4 Intermediate, 4 Hard)
  const DAILY_CATALOG = Object.freeze([
    // Simples (30 XP + 25 moedas)
    { id: 'd_coins_20',  period: 'daily', tier: 'easy',   tierLabel: 'Simples',       category: 'coins',     icon: '💰', title: 'Caçador de Ouro',        desc: 'Colete 20 moedas douradas hoje.',                       target: 20, xpReward: 30, coinReward: 25 },
    { id: 'd_plats_30',  period: 'daily', tier: 'easy',   tierLabel: 'Simples',       category: 'platforms', icon: '🏃', title: 'Passos Firmes',          desc: 'Pouse em 30 plataformas hoje.',                         target: 30, xpReward: 30, coinReward: 25 },
    { id: 'd_runs_3',    period: 'daily', tier: 'easy',   tierLabel: 'Simples',       category: 'runs',      icon: '🏁', title: 'Aquecimento Felino',     desc: 'Complete 3 partidas válidas (mín. 5 plataformas).',     target: 3,  xpReward: 30, coinReward: 25 },
    { id: 'd_mortal_4',  period: 'daily', tier: 'easy',   tierLabel: 'Simples',       category: 'mortal',    icon: '🤸', title: 'Salto Ninja',            desc: 'Realize 4 mortais completos no ar.',                    target: 4,  xpReward: 30, coinReward: 25 },

    // Intermediárias (45 XP + 40 moedas)
    { id: 'd_spiral_5',  period: 'daily', tier: 'medium', tierLabel: 'Intermediária', category: 'spiral',    icon: '🌀', title: 'Giro Ciclone',           desc: 'Realize 5 giros em espiral completos.',                 target: 5,  xpReward: 45, coinReward: 40 },
    { id: 'd_lvl3_1',    period: 'daily', tier: 'medium', tierLabel: 'Intermediária', category: 'level',     icon: '☁️', title: 'Ilhas Suspensas',        desc: 'Alcance o Nível 3 da corrida em uma partida.',          target: 1,  xpReward: 45, coinReward: 40 },
    { id: 'd_score_70',  period: 'daily', tier: 'medium', tierLabel: 'Intermediária', category: 'score',     icon: '⭐', title: 'Corrida de Destaque',    desc: 'Alcance 70 pontos em uma única partida.',               target: 70, xpReward: 45, coinReward: 40 },
    { id: 'd_coins_50',  period: 'daily', tier: 'medium', tierLabel: 'Intermediária', category: 'coins',     icon: '💎', title: 'Bolso Cheio',            desc: 'Colete 50 moedas douradas ao longo do dia.',            target: 50, xpReward: 45, coinReward: 40 },

    // Difíceis (65 XP + 60 moedas)
    { id: 'd_inv_1',     period: 'daily', tier: 'hard',   tierLabel: 'Difícil',       category: 'inverted',  icon: '🌌', title: 'Mestre Antigravidade',   desc: 'Sobreviva aos 20s da Gravidade Invertida.',             target: 1,  xpReward: 65, coinReward: 60 },
    { id: 'd_water_1',   period: 'daily', tier: 'hard',   tierLabel: 'Difícil',       category: 'realm',     icon: '💧', title: 'Além do Gelo',           desc: 'Alcance o Reino da Água (Nível 4 da corrida).',         target: 1,  xpReward: 65, coinReward: 60 },
    { id: 'd_plats_90',  period: 'daily', tier: 'hard',   tierLabel: 'Difícil',       category: 'platforms', icon: '🏆', title: 'Maratona Aérea',         desc: 'Pouse em 90 plataformas ao longo do dia.',              target: 90, xpReward: 65, coinReward: 60 },
    { id: 'd_hearts_1',  period: 'daily', tier: 'hard',   tierLabel: 'Difícil',       category: 'hearts',    icon: '❤️', title: 'Salto de Coragem',       desc: 'Colete 1 coração raro nas alturas.',                    target: 1,  xpReward: 65, coinReward: 60 }
  ]);

  // Catalog of 9 Weekly Missions (3 Simple, 3 Intermediate, 3 Hard)
  const WEEKLY_CATALOG = Object.freeze([
    // Simples (120 XP + 100 moedas)
    { id: 'w_runs_15',   period: 'weekly', tier: 'easy',   tierLabel: 'Semanal Simples',       category: 'runs',      icon: '🐾', title: 'Viajante Constante',   desc: 'Complete 15 partidas válidas na semana.',               target: 15,  xpReward: 120, coinReward: 100 },
    { id: 'w_coins_250', period: 'weekly', tier: 'easy',   tierLabel: 'Semanal Simples',       category: 'coins',     icon: '👑', title: 'Tesouro da Semana',    desc: 'Colete 250 moedas douradas durante a semana.',          target: 250, xpReward: 120, coinReward: 100 },
    { id: 'w_mortal_35', period: 'weekly', tier: 'easy',   tierLabel: 'Semanal Simples',       category: 'mortal',    icon: '🤸', title: 'Acrobata Real',        desc: 'Realize 35 mortais completos na semana.',               target: 35,  xpReward: 120, coinReward: 100 },

    // Intermediárias (160 XP + 150 moedas)
    { id: 'w_plats_450', period: 'weekly', tier: 'medium', tierLabel: 'Semanal Média',         category: 'platforms', icon: '🚀', title: 'Desbravador dos Céus', desc: 'Supere 450 plataformas ao longo da semana.',            target: 450, xpReward: 160, coinReward: 150 },
    { id: 'w_spiral_40', period: 'weekly', tier: 'medium', tierLabel: 'Semanal Média',         category: 'spiral',    icon: '🌀', title: 'Mestre da Espiral',    desc: 'Realize 40 giros em espiral completos na semana.',      target: 40,  xpReward: 160, coinReward: 150 },
    { id: 'w_lvl3_5',    period: 'weekly', tier: 'medium', tierLabel: 'Semanal Média',         category: 'level',     icon: '☁️', title: 'Explorador Flutuante', desc: 'Alcance o Nível 3 da corrida em 5 partidas.',           target: 5,   xpReward: 160, coinReward: 150 },

    // Difíceis (220 XP + 250 moedas)
    { id: 'w_inv_5',     period: 'weekly', tier: 'hard',   tierLabel: 'Semanal Difícil',       category: 'inverted',  icon: '🌌', title: 'Senhor da Gravidade',  desc: 'Sobreviva a 5 eventos de Gravidade Invertida.',         target: 5,   xpReward: 220, coinReward: 250 },
    { id: 'w_fire_2',    period: 'weekly', tier: 'hard',   tierLabel: 'Semanal Difícil',       category: 'realm',     icon: '🔥', title: 'Coração Vulcânico',    desc: 'Alcance o Reino do Fogo (Nível 7) em 2 partidas.',      target: 2,   xpReward: 220, coinReward: 250 },
    { id: 'w_hearts_3',  period: 'weekly', tier: 'hard',   tierLabel: 'Semanal Difícil',       category: 'hearts',    icon: '❤️', title: 'Nove Vidas',           desc: 'Colete 3 corações raros durante a semana.',             target: 3,   xpReward: 220, coinReward: 250 }
  ]);

  const ALL_MISSIONS_MAP = new Map(
    [...DAILY_CATALOG, ...WEEKLY_CATALOG].map((m) => [m.id, m])
  );

  // =========================================================================
  // 1. PERMANENT ACCOUNT XP CURVE & RUN XP FORMULA
  // =========================================================================

  /**
   * XP required to advance from account level L to L + 1.
   * Open-ended smooth polynomial rounded to nearest 10 (no artificial level cap).
   */
  function getXpRequiredForStep(level) {
    const L = Math.max(1, Math.floor(Number(level) || 1));
    const raw = 60 + 22 * (L - 1) + 1.35 * Math.pow(L - 1, 1.6);
    return Math.round(raw / 10) * 10;
  }

  /**
   * Deterministically computes accountLevel, current step XP, next step XP, and percentage
   * from total cumulative XP.
   */
  function getLevelProgress(totalXpInput) {
    const totalXp = Math.max(0, Math.floor(Number(totalXpInput) || 0));
    let level = 1;
    let remaining = totalXp;
    let required = getXpRequiredForStep(1);

    // Unbounded loop with safe guard up to level 10,000
    while (remaining >= required && level < 10000) {
      remaining -= required;
      level += 1;
      required = getXpRequiredForStep(level);
    }

    const percent = required > 0 ? Math.min(100, Math.floor((remaining / required) * 100)) : 100;
    return {
      level,
      totalXp,
      currentXp: remaining,
      requiredXp: required,
      percent
    };
  }

  function getCumulativeXpForLevel(targetLevel) {
    const target = Math.max(1, Math.floor(Number(targetLevel) || 1));
    let sum = 0;
    for (let l = 1; l < target; l++) {
      sum += getXpRequiredForStep(l);
    }
    return sum;
  }

  /**
   * Deterministic Run XP calculation (identical on client and backend).
   */
  function calculateRunXp(summary = {}) {
    const plats = Math.max(0, Math.floor(Number(summary.platformsPassed) || 0));
    const coins = Math.max(0, Math.floor(Number(summary.coinsCollected) || 0));
    const mortals = Math.max(0, Math.floor(Number(summary.mortals) || 0));
    const spirals = Math.max(0, Math.floor(Number(summary.spirals) || 0));
    const inv = Math.max(0, Math.floor(Number(summary.invertedSurvived) || 0));
    const endReason = String(summary.endReason || 'normal');

    // Anti-exploit: completion +10 XP only for normally finished runs with >= 5 platforms (never abandoned/interrupted)
    const completionXp = (endReason === 'normal' && plats >= 5) ? 10 : 0;
    const platformsXp = Math.floor(plats / 10) * 5;
    const coinsXp = Math.floor(coins / 10) * 5;
    const tricksXp = Math.min(10, Math.floor((mortals + spirals) / 5) * 5);
    const invertedXp = Math.min(45, inv * 15);
    const totalRunXp = completionXp + platformsXp + coinsXp + tricksXp + invertedXp;

    return {
      totalRunXp,
      breakdown: {
        completionXp,
        platformsXp,
        coinsXp,
        tricksXp,
        invertedXp
      }
    };
  }

  // =========================================================================
  // 2. TRUSTED UTC CLOCK & DETERMINISTIC MISSION ROTATION
  // =========================================================================

  function loadClockGuard() {
    try {
      const raw = localStorage.getItem(CLOCK_GUARD_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return obj && typeof obj === 'object' ? obj : null;
    } catch (_) {
      return null;
    }
  }

  function saveClockGuard(guardObj) {
    try {
      localStorage.setItem(CLOCK_GUARD_KEY, JSON.stringify(guardObj));
    } catch (_) {}
  }

  function syncServerClock(serverNowMs) {
    const sNow = Number(serverNowMs);
    if (!Number.isFinite(sNow) || sNow < 1700000000000) return;

    serverAnchorUtcMs = Math.floor(sNow);
    perfAnchorMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;

    const prev = loadClockGuard();
    const maxTrusted = Math.max(serverAnchorUtcMs, Number(prev && prev.maxTrustedUtcMs) || 0);
    saveClockGuard({
      lastServerUtcMs: serverAnchorUtcMs,
      lastLocalWallMs: Date.now(),
      maxTrustedUtcMs: maxTrusted
    });

    const P = window.GameProfile;
    const active = P && typeof P.getActiveProfile === 'function' ? P.getActiveProfile() : null;
    if (active && active.missions) {
      active.missions.lastServerUtcMs = serverAnchorUtcMs;
      ensureActiveCycles(active);
    }
  }

  function getTrustedUtcNowMs(profile = null) {
    // 1. Live server-anchored monotonic clock (completely immune to local OS date/time tampering)
    if (serverAnchorUtcMs !== null) {
      const perfNow = (typeof performance !== 'undefined' && performance.now) ? performance.now() : 0;
      const elapsed = Math.max(0, perfNow - perfAnchorMs);
      return Math.floor(serverAnchorUtcMs + elapsed);
    }

    // 2. Offline fallback: protect against backward rewinds and artificial multi-day forward jumps
    const localNow = Date.now();
    const guard = loadClockGuard();
    const profAnchor = Number(profile && profile.missions && profile.missions.lastServerUtcMs) || 0;
    const floorUtc = Math.max(Number(guard && guard.maxTrustedUtcMs) || 0, profAnchor);

    if (floorUtc > 0) {
      if (localNow < floorUtc) {
        return floorUtc; // Block backward clock rewind
      }
      // If local clock suddenly jumped > 36 hours ahead of last server sync without re-verifying online, freeze to floorUtc
      if (localNow - floorUtc > 36 * 3600 * 1000) {
        return floorUtc;
      }
    }
    return localNow;
  }

  function formatUtcDateStr(utcMs) {
    const d = new Date(utcMs);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function getDailyCycleInfo(utcMs) {
    const dateStr = formatUtcDateStr(utcMs);
    const d = new Date(utcMs);
    const startMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    const nextResetMs = startMs + DAY_MS;
    return {
      cycleId: `daily_${dateStr}`,
      startMs,
      nextResetMs,
      remainingMs: Math.max(0, nextResetMs - utcMs)
    };
  }

  function getWeeklyCycleInfo(utcMs) {
    const d = new Date(utcMs);
    const dayOfWeek = d.getUTCDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const todayStart = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    const mondayStartMs = todayStart - diffToMonday * DAY_MS;
    const monStr = formatUtcDateStr(mondayStartMs);
    const nextResetMs = mondayStartMs + WEEK_MS;
    return {
      cycleId: `weekly_${monStr}`,
      startMs: mondayStartMs,
      nextResetMs,
      remainingMs: Math.max(0, nextResetMs - utcMs)
    };
  }

  // Pure 32-bit FNV-1a + xorshift32 (bit-for-bit identical in JS and PowerShell/.NET)
  function hashCycleSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return (h || 1) >>> 0;
  }

  function nextXorShift32(seed) {
    let x = (seed || 1) >>> 0;
    x ^= (x << 13) >>> 0;
    x ^= (x >>> 17) >>> 0;
    x ^= (x << 5) >>> 0;
    return (x || 1) >>> 0;
  }

  function getDeterministicMissionsForCycle(cycleId) {
    const isWeekly = String(cycleId).startsWith('weekly_');
    const catalog = isWeekly ? WEEKLY_CATALOG : DAILY_CATALOG;
    const easyPool = catalog.filter((m) => m.tier === 'easy');
    const medPool = catalog.filter((m) => m.tier === 'medium');
    const hardPool = catalog.filter((m) => m.tier === 'hard');

    const s1 = nextXorShift32(hashCycleSeed(String(cycleId)));
    const pick1 = easyPool[s1 % easyPool.length];

    const medFiltered = medPool.filter((m) => m.category !== pick1.category);
    const s2 = nextXorShift32(s1);
    const pick2 = (medFiltered.length > 0 ? medFiltered : medPool)[s2 % (medFiltered.length || medPool.length)];

    const hardFiltered = hardPool.filter((m) => m.category !== pick1.category && m.category !== pick2.category);
    const s3 = nextXorShift32(s2);
    const pick3 = (hardFiltered.length > 0 ? hardFiltered : hardPool)[s3 % (hardFiltered.length || hardPool.length)];

    return [pick1, pick2, pick3];
  }

  // =========================================================================
  // 3. STATE MANAGEMENT, ARCHIVING UNCLAIMED REWARDS & CLAIMING
  // =========================================================================

  function buildFreshCycleState(cycleId, claimedSet) {
    const defs = getDeterministicMissionsForCycle(cycleId);
    return {
      cycleId,
      items: defs.map((def) => {
        const claimKey = `${cycleId}:${def.id}`;
        const alreadyClaimed = claimedSet.has(claimKey);
        return {
          id: def.id,
          progress: alreadyClaimed ? def.target : 0,
          target: def.target,
          completed: alreadyClaimed,
          claimed: alreadyClaimed
        };
      })
    };
  }

  function archiveUnclaimedFromOldCycle(oldBucket, period, pendingMap, claimedSet) {
    if (!oldBucket || typeof oldBucket !== 'object' || !oldBucket.cycleId || !Array.isArray(oldBucket.items)) {
      return;
    }
    for (const it of oldBucket.items) {
      if (!it || !it.id) continue;
      const def = ALL_MISSIONS_MAP.get(it.id);
      if (!def) continue;
      const claimKey = `${oldBucket.cycleId}:${it.id}`;
      const isDone = Boolean(it.completed) || Number(it.progress) >= def.target;
      if (isDone && !it.claimed && !claimedSet.has(claimKey) && !pendingMap.has(claimKey)) {
        pendingMap.set(claimKey, {
          claimKey,
          cycleId: oldBucket.cycleId,
          period,
          missionId: def.id,
          icon: def.icon,
          title: def.title,
          desc: def.desc,
          xpReward: def.xpReward,
          coinReward: def.coinReward
        });
      }
    }
  }

  function normalizeMissionsState(rawMissions, trustedNowMs = null) {
    const m = (rawMissions && typeof rawMissions === 'object' && !Array.isArray(rawMissions))
      ? rawMissions
      : {};

    const nowMs = trustedNowMs || getTrustedUtcNowMs({ missions: m });
    const dailyInfo = getDailyCycleInfo(nowMs);
    const weeklyInfo = getWeeklyCycleInfo(nowMs);

    const claimedKeys = Array.isArray(m.claimedKeys)
      ? Array.from(new Set(m.claimedKeys.filter((k) => typeof k === 'string' && k.includes(':'))))
      : [];
    const claimedSet = new Set(claimedKeys);

    const provisionalClaims = Array.isArray(m.provisionalClaims)
      ? Array.from(new Set(m.provisionalClaims.filter((k) => typeof k === 'string' && k.includes(':') && !claimedSet.has(k))))
      : [];
    const provisionalSet = new Set(provisionalClaims);

    const pendingMap = new Map();
    if (Array.isArray(m.pendingClaims)) {
      for (const pc of m.pendingClaims) {
        if (pc && typeof pc.claimKey === 'string' && !claimedSet.has(pc.claimKey) && !provisionalSet.has(pc.claimKey)) {
          const def = ALL_MISSIONS_MAP.get(pc.missionId);
          if (def) {
            pendingMap.set(pc.claimKey, {
              claimKey: pc.claimKey,
              cycleId: pc.cycleId,
              period: pc.period || def.period,
              missionId: def.id,
              icon: def.icon,
              title: def.title,
              desc: def.desc,
              xpReward: def.xpReward,
              coinReward: def.coinReward
            });
          }
        }
      }
    }

    let daily = m.daily;
    if (!daily || daily.cycleId !== dailyInfo.cycleId || !Array.isArray(daily.items)) {
      archiveUnclaimedFromOldCycle(daily, 'daily', pendingMap, new Set([...claimedSet, ...provisionalSet]));
      daily = buildFreshCycleState(dailyInfo.cycleId, claimedSet, provisionalSet);
    } else {
      daily = sanitizeExistingBucket(dailyInfo.cycleId, daily.items, claimedSet, provisionalSet);
    }

    let weekly = m.weekly;
    if (!weekly || weekly.cycleId !== weeklyInfo.cycleId || !Array.isArray(weekly.items)) {
      archiveUnclaimedFromOldCycle(weekly, 'weekly', pendingMap, new Set([...claimedSet, ...provisionalSet]));
      weekly = buildFreshCycleState(weeklyInfo.cycleId, claimedSet, provisionalSet);
    } else {
      weekly = sanitizeExistingBucket(weeklyInfo.cycleId, weekly.items, claimedSet, provisionalSet);
    }

    return {
      ledgerVersion: m.ledgerVersion === 2 ? 2 : 1,
      daily,
      weekly,
      pendingClaims: Array.from(pendingMap.values()).slice(-60),
      claimedKeys: Array.from(claimedSet).slice(-600),
      provisionalClaims: provisionalClaims.slice(-60),
      lastServerUtcMs: Math.max(Number(m.lastServerUtcMs) || 0, serverAnchorUtcMs || 0)
    };
  }

  function buildFreshCycleState(cycleId, claimedSet, provisionalSet = new Set()) {
    const defs = getDeterministicMissionsForCycle(cycleId);
    return {
      cycleId,
      items: defs.map((def) => {
        const claimKey = `${cycleId}:${def.id}`;
        const isClaimed = claimedSet.has(claimKey) || provisionalSet.has(claimKey);
        return {
          id: def.id,
          progress: isClaimed ? def.target : 0,
          target: def.target,
          completed: isClaimed,
          claimed: isClaimed
        };
      })
    };
  }

  function sanitizeExistingBucket(cycleId, rawItems, claimedSet, provisionalSet = new Set()) {
    const defs = getDeterministicMissionsForCycle(cycleId);
    const byId = new Map((Array.isArray(rawItems) ? rawItems : []).map((it) => [it && it.id, it]));
    return {
      cycleId,
      items: defs.map((def) => {
        const prev = byId.get(def.id);
        const claimKey = `${cycleId}:${def.id}`;
        const isConfirmed = claimedSet.has(claimKey);
        const isProv = provisionalSet.has(claimKey);
        const isClaimed = isConfirmed || isProv || Boolean(prev && prev.claimed);
        const prog = isClaimed
          ? def.target
          : Math.min(def.target, Math.max(0, Math.floor(Number(prev && prev.progress) || 0)));
        const isCompleted = isClaimed || Boolean(prev && prev.completed) || prog >= def.target;
        return {
          id: def.id,
          progress: isCompleted ? def.target : prog,
          target: def.target,
          completed: isCompleted,
          claimed: isClaimed
        };
      })
    };
  }

  function ensureActiveCycles(profile) {
    if (!profile) return null;
    const nowMs = getTrustedUtcNowMs(profile);
    profile.missions = normalizeMissionsState(profile.missions, nowMs);
    return profile.missions;
  }

  function getUnclaimedReadyCount(profile) {
    if (!profile) return 0;
    const ms = ensureActiveCycles(profile);
    let count = ms.pendingClaims.length;
    for (const it of ms.daily.items) {
      if (it.completed && !it.claimed) count += 1;
    }
    for (const it of ms.weekly.items) {
      if (it.completed && !it.claimed) count += 1;
    }
    return count;
  }

  function notifyToast(title, sub) {
    if (window.GameApp && typeof window.GameApp.showToast === 'function') {
      window.GameApp.showToast(title, sub);
    }
  }

  function refreshMetaUI() {
    if (window.GameMetaUI && typeof window.GameMetaUI.refresh === 'function') {
      window.GameMetaUI.refresh();
    }
  }

  /**
   * Idempotent player-initiated mission reward claim ("RESGATAR").
   * Persists locally BEFORE returning success and enqueues MISSION_CLAIM for server validation.
   */
  function claimMissionReward(claimKeyInput) {
    const P = window.GameProfile;
    const Auth = window.GameAuth;
    const Audio = window.GameAudio;
    const profile = P && typeof P.getActiveProfile === 'function' ? P.getActiveProfile() : null;
    if (!profile || typeof claimKeyInput !== 'string' || !claimKeyInput.includes(':')) {
      return { ok: false, error: 'Missão inválida.' };
    }

    ensureActiveCycles(profile);
    const ms = profile.missions;
    const provList = Array.isArray(ms.provisionalClaims) ? ms.provisionalClaims : [];
    if (ms.claimedKeys.includes(claimKeyInput) || provList.includes(claimKeyInput)) {
      return { ok: false, alreadyClaimed: true, error: 'Recompensa já foi resgatada.' };
    }

    const sepIdx = claimKeyInput.indexOf(':');
    const cycleId = claimKeyInput.slice(0, sepIdx);
    const missionId = claimKeyInput.slice(sepIdx + 1);
    const def = ALL_MISSIONS_MAP.get(missionId);
    if (!def) {
      return { ok: false, error: 'Definição da missão não encontrada.' };
    }

    // Locate in daily, weekly, or archived pendingClaims
    let targetEntry = null;
    let fromPendingIdx = -1;

    if (ms.daily.cycleId === cycleId) {
      targetEntry = ms.daily.items.find((it) => it.id === missionId);
    } else if (ms.weekly.cycleId === cycleId) {
      targetEntry = ms.weekly.items.find((it) => it.id === missionId);
    } else {
      fromPendingIdx = ms.pendingClaims.findIndex((pc) => pc.claimKey === claimKeyInput);
    }

    if (targetEntry) {
      if (!targetEntry.completed || targetEntry.progress < def.target) {
        return { ok: false, error: 'Conclua a missão antes de resgatar.' };
      }
      if (targetEntry.claimed) {
        return { ok: false, alreadyClaimed: true, error: 'Recompensa já foi resgatada.' };
      }
      targetEntry.claimed = true;
    } else if (fromPendingIdx >= 0) {
      ms.pendingClaims.splice(fromPendingIdx, 1);
    } else {
      return { ok: false, error: 'Esta missão não está concluída neste ciclo.' };
    }

    const sess = Auth ? Auth.getCurrentSession() : null;
    const isCloudSession = Boolean(sess && sess.mode === 'online' && !sess.authExpired);

    // Record provisional claim for cloud accounts until confirmed by server; local-only accounts mark confirmed locally
    if (isCloudSession) {
      if (!Array.isArray(ms.provisionalClaims)) ms.provisionalClaims = [];
      if (!ms.provisionalClaims.includes(claimKeyInput)) ms.provisionalClaims.push(claimKeyInput);
    } else {
      ms.claimedKeys.push(claimKeyInput);
    }

    const oldLevel = getLevelProgress(profile.xp).level;
    profile.xp = Math.max(0, Math.floor(Number(profile.xp) || 0)) + def.xpReward;
    const newProgress = getLevelProgress(profile.xp);
    profile.accountLevel = newProgress.level;

    if (def.coinReward > 0) {
      profile.coins = Math.max(0, Math.floor(Number(profile.coins) || 0)) + def.coinReward;
      if (profile.stats) {
        profile.stats.totalCoins = Math.max(0, Math.floor(Number(profile.stats.totalCoins) || 0)) + def.coinReward;
      }
    }

    // Persist locally first so closing tab immediately after never loses the queued claim
    P.saveLocal(profile);

    // Enqueue idempotent MISSION_CLAIM operation for server verification
    const safeOpId = `claim_${cycleId}_${missionId}`;
    P.enqueueSyncOp({
      type: 'MISSION_CLAIM',
      opId: safeOpId,
      claimKey: claimKeyInput,
      cycleId,
      period: def.period,
      missionId: def.id,
      timestamp: Date.now()
    });

    if (window.GameApp && typeof window.GameApp.syncWalletUI === 'function') {
      window.GameApp.syncWalletUI(profile);
    }

    const leveledUp = newProgress.level > oldLevel;
    if (Audio) {
      if (leveledUp) Audio.playLevelUp();
      else Audio.playCoin();
    }

    if (isCloudSession) {
      notifyToast(
        '⏳ RESGATE PROVISÓRIO',
        `+${def.xpReward} XP${def.coinReward > 0 ? ` • +${def.coinReward} {COIN}` : ''} — Confirmando com servidor...`
      );
    } else if (leveledUp) {
      notifyToast(
        `⭐ NÍVEL DE CONTA ${newProgress.level}!`,
        `+${def.xpReward} XP e +${def.coinReward} {COIN} resgatados!`
      );
    } else {
      notifyToast(
        '🎁 RECOMPENSA RESGATADA!',
        `+${def.xpReward} XP${def.coinReward > 0 ? ` • +${def.coinReward} {COIN}` : ''}`
      );
    }

    refreshMetaUI();

    if (Auth && sess && isCloudSession) {
      Auth.syncProfile(profile).then((res) => {
        if (res && res.ok && res.profile) {
          if (res.profile.missions && Array.isArray(res.profile.missions.claimedKeys) && res.profile.missions.claimedKeys.includes(claimKeyInput)) {
            notifyToast(
              leveledUp ? `⭐ NÍVEL ${res.profile.accountLevel} CONFIRMADO!` : '✅ RECOMPENSA CONFIRMADA!',
              `+${def.xpReward} XP${def.coinReward > 0 ? ` • +${def.coinReward} {COIN}` : ''} salvos na nuvem.`
            );
          }
          refreshMetaUI();
        } else if (res && res.reconciledFromServer) {
          const rej = Array.isArray(res.rejectedOps) ? res.rejectedOps.find((r) => r.op && r.op.opId === safeOpId) : null;
          if (rej && rej.code === 'MISSION_ALREADY_CLAIMED') {
            notifyToast('ℹ️ JÁ RESGATADA', 'Esta missão já havia sido confirmada em outra sessão.');
          } else if (rej) {
            notifyToast('⚠️ RESGATE NÃO CONFIRMADO', rej.error || 'Progresso insuficiente no histórico do servidor.');
          }
          refreshMetaUI();
        } else if (res && res.offline) {
          notifyToast('📱 MODO OFFLINE', 'Resgate provisório salvo — será validado ao reconectar.');
          refreshMetaUI();
        }
      }).catch(() => {});
    }

    return {
      ok: true,
      provisional: isCloudSession,
      xpReward: def.xpReward,
      coinReward: def.coinReward,
      leveledUp,
      oldLevel,
      newLevel: newProgress.level,
      progress: newProgress
    };
  }

  // =========================================================================
  // 4. REAL-TIME GAMEPLAY EVENT TRACKING (STRICTLY PLAYER 1 ISOLATED)
  // =========================================================================

  function advanceMissionProgress(profile, predicateFn, incrementBy = 1, absoluteValue = null) {
    ensureActiveCycles(profile);
    let anyChanged = false;
    const newlyCompleted = [];

    const processBucket = (bucket) => {
      for (const item of bucket.items) {
        if (item.completed || item.claimed) continue;
        const def = ALL_MISSIONS_MAP.get(item.id);
        if (!def || !predicateFn(def)) continue;

        const nextProg = absoluteValue !== null
          ? Math.min(def.target, Math.max(item.progress, Math.floor(absoluteValue)))
          : Math.min(def.target, item.progress + Math.max(1, Math.floor(incrementBy)));

        if (nextProg !== item.progress) {
          item.progress = nextProg;
          anyChanged = true;
          if (item.progress >= def.target) {
            item.completed = true;
            newlyCompleted.push(def);
          }
        }
      }
    };

    processBucket(profile.missions.daily);
    processBucket(profile.missions.weekly);

    if (anyChanged) {
      window.GameProfile.saveLocal(profile);
      for (const def of newlyCompleted) {
        notifyToast('🎯 MISSÃO CONCLUÍDA!', `${def.icon} ${def.title} — Clique em RESGATAR!`);
      }
      refreshMetaUI();
    }
  }

  function bindGameplayEvents() {
    const Bus = window.GameEvents;
    const P = window.GameProfile;
    if (!Bus || !P || eventsBound) return;
    eventsBound = true;
    const E = Bus.EVENTS;

    Bus.on(E.RUN_STARTED, () => {
      runTracker = {
        active: true,
        p1Alive: true,
        p1Platforms: 0,
        p1Coins: 0,
        p1Score: 0,
        p1Mortals: 0,
        p1Spirals: 0,
        p1InvertedSurvived: 0,
        latchedMilestones: new Set()
      };
      const prof = P.getActiveProfile();
      if (prof) ensureActiveCycles(prof);
    });

    Bus.on(E.PLAYER_DIED, (payload) => {
      if (payload && payload.playerIndex === 0) {
        runTracker.p1Alive = false;
      }
    });

    Bus.on(E.COIN_COLLECTED, (payload) => {
      // Strictly Player 1 (Account Owner) only — Player 2 actions never alter P1 missions
      if (payload && payload.playerIndex !== undefined && payload.playerIndex !== 0) return;
      const amt = Math.max(1, Math.floor(Number(payload && payload.amount) || 1));
      runTracker.p1Coins += amt;
      if (payload && Number.isFinite(Number(payload.score))) {
        runTracker.p1Score = Math.max(runTracker.p1Score, Math.floor(Number(payload.score)));
      }
      const prof = P.getActiveProfile();
      if (!prof) return;
      advanceMissionProgress(prof, (def) => def.category === 'coins', amt);
      if (runTracker.p1Score > 0) {
        advanceMissionProgress(prof, (def) => def.category === 'score', 0, runTracker.p1Score);
      }
    });

    Bus.on(E.PLATFORM_LANDED, (payload) => {
      if (payload && payload.playerIndex !== undefined && payload.playerIndex !== 0) return;
      runTracker.p1Platforms += 1;
      if (payload && Number.isFinite(Number(payload.score))) {
        runTracker.p1Score = Math.max(runTracker.p1Score, Math.floor(Number(payload.score)));
      }
      const p1RunLevel = 1 + Math.floor(runTracker.p1Platforms / 20);
      const prof = P.getActiveProfile();
      if (!prof) return;

      advanceMissionProgress(prof, (def) => def.category === 'platforms', 1);
      if (runTracker.p1Score > 0) {
        advanceMissionProgress(prof, (def) => def.category === 'score', 0, runTracker.p1Score);
      }

      // Per-run level & realm milestones derived strictly from P1's own platformsPassed!
      if (p1RunLevel >= 3 && !runTracker.latchedMilestones.has('lvl3')) {
        runTracker.latchedMilestones.add('lvl3');
        advanceMissionProgress(prof, (def) => def.id === 'd_lvl3_1' || def.id === 'w_lvl3_5', 1);
      }
      if (p1RunLevel >= 4 && !runTracker.latchedMilestones.has('water')) {
        runTracker.latchedMilestones.add('water');
        advanceMissionProgress(prof, (def) => def.id === 'd_water_1', 1);
      }
      if (p1RunLevel >= 7 && !runTracker.latchedMilestones.has('fire')) {
        runTracker.latchedMilestones.add('fire');
        advanceMissionProgress(prof, (def) => def.id === 'w_fire_2', 1);
      }
    });

    Bus.on(E.MORTAL_PERFORMED, (payload) => {
      if (payload && payload.playerIndex !== undefined && payload.playerIndex !== 0) return;
      runTracker.p1Mortals += 1;
      const prof = P.getActiveProfile();
      if (prof) advanceMissionProgress(prof, (def) => def.category === 'mortal', 1);
    });

    Bus.on(E.SPIRAL_PERFORMED, (payload) => {
      if (payload && payload.playerIndex !== undefined && payload.playerIndex !== 0) return;
      runTracker.p1Spirals += 1;
      const prof = P.getActiveProfile();
      if (prof) advanceMissionProgress(prof, (def) => def.category === 'spiral', 1);
    });

    Bus.on(E.HEART_COLLECTED, (payload) => {
      if (payload && payload.playerIndex !== undefined && payload.playerIndex !== 0) return;
      const prof = P.getActiveProfile();
      if (prof) advanceMissionProgress(prof, (def) => def.category === 'hearts', 1);
    });

    Bus.on(E.INVERTED_ENDED, (payload) => {
      if (!payload || payload.survived === false) return;
      if (payload.p1Alive === false || !runTracker.p1Alive) return;
      runTracker.p1InvertedSurvived += 1;
      const prof = P.getActiveProfile();
      if (prof) advanceMissionProgress(prof, (def) => def.category === 'inverted', 1);
    });

    Bus.on(E.RUN_ENDED, (payload) => {
      const prof = P.getActiveProfile();
      if (!prof) return;

      const p1Plats = Math.max(
        runTracker.p1Platforms,
        Math.floor(Number(payload && payload.p1PlatformsPassed !== undefined ? payload.p1PlatformsPassed : 0) || 0)
      );
      const p1Coins = Math.max(
        runTracker.p1Coins,
        Math.floor(Number(payload && payload.p1CoinsCollected !== undefined ? payload.p1CoinsCollected : 0) || 0)
      );
      const p1Score = Math.max(
        runTracker.p1Score,
        Math.floor(Number(payload && payload.p1Score) || 0)
      );

      const endReason = (payload && (payload.endReason === 'abandoned' || payload.endReason === 'interrupted'))
        ? payload.endReason
        : 'normal';

      if (p1Score > 0) {
        advanceMissionProgress(prof, (def) => def.category === 'score', 0, p1Score);
      }
      // Runs completed missions ("Aquecimento Felino" / "Viajante Constante") count ONLY normally finished runs!
      if (endReason === 'normal' && p1Plats >= 5) {
        advanceMissionProgress(prof, (def) => def.category === 'runs', 1);
      }

      // Grant permanent Run XP based strictly on P1's verified run actions
      const xpCalc = calculateRunXp({
        endReason,
        platformsPassed: p1Plats,
        coinsCollected: p1Coins,
        mortals: runTracker.p1Mortals,
        spirals: runTracker.p1Spirals,
        invertedSurvived: runTracker.p1InvertedSurvived
      });

      const oldProg = getLevelProgress(prof.xp);
      prof.xp = Math.max(0, Math.floor(Number(prof.xp) || 0)) + xpCalc.totalRunXp;
      const newProg = getLevelProgress(prof.xp);
      prof.accountLevel = newProg.level;
      P.saveLocal(prof);

      const leveledUp = newProg.level > oldProg.level;
      lastRunXpReport = {
        earnedXp: xpCalc.totalRunXp,
        breakdown: xpCalc.breakdown,
        leveledUp,
        oldLevel: oldProg.level,
        newLevel: newProg.level,
        progress: newProg
      };

      if (leveledUp) {
        if (window.GameAudio) window.GameAudio.playLevelUp();
        notifyToast(
          `⭐ NÍVEL DE CONTA ${newProg.level}!`,
          `Você ganhou +${xpCalc.totalRunXp} XP e subiu de nível permanente!`
        );
      }

      runTracker.active = false;
      refreshMetaUI();
    });
  }

  function getViewState(profileInput = null) {
    const P = window.GameProfile;
    const Auth = window.GameAuth;
    const prof = profileInput || (P && P.getActiveProfile());
    if (!prof) return null;

    const nowMs = getTrustedUtcNowMs(prof);
    ensureActiveCycles(prof);
    const dailyInfo = getDailyCycleInfo(nowMs);
    const weeklyInfo = getWeeklyCycleInfo(nowMs);
    const xpProg = getLevelProgress(prof.xp);

    const confirmedSet = new Set(Array.isArray(prof.missions.claimedKeys) ? prof.missions.claimedKeys : []);
    const provisionalSet = new Set(Array.isArray(prof.missions.provisionalClaims) ? prof.missions.provisionalClaims : []);
    const sess = Auth ? Auth.getCurrentSession() : null;
    const email = sess && sess.email ? sess.email.toLowerCase() : null;
    const pendingQueueCount = (email && P && typeof P.loadSyncQueue === 'function') ? P.loadSyncQueue(email).length : 0;
    const quarantineCount = (email && P && typeof P.loadQuarantine === 'function') ? P.loadQuarantine(email).length : 0;

    const decorateItems = (bucket) => bucket.items.map((it) => {
      const def = ALL_MISSIONS_MAP.get(it.id);
      const claimKey = `${bucket.cycleId}:${it.id}`;
      const isConfirmed = confirmedSet.has(claimKey);
      const isProvisional = !isConfirmed && provisionalSet.has(claimKey);
      return {
        ...def,
        ...it,
        claimKey,
        confirmed: isConfirmed,
        provisional: isProvisional,
        percent: def ? Math.min(100, Math.floor((it.progress / def.target) * 100)) : 0
      };
    });

    return {
      xpProgress: xpProg,
      readyCount: getUnclaimedReadyCount(prof),
      pendingClaims: [...prof.missions.pendingClaims],
      syncStatus: {
        mode: sess ? (sess.mode || 'local') : 'guest',
        authExpired: Boolean(sess && sess.authExpired),
        pendingQueueCount,
        provisionalCount: provisionalSet.size,
        quarantineCount
      },
      daily: {
        cycleId: prof.missions.daily.cycleId,
        remainingMs: dailyInfo.remainingMs,
        items: decorateItems(prof.missions.daily)
      },
      weekly: {
        cycleId: prof.missions.weekly.cycleId,
        remainingMs: weeklyInfo.remainingMs,
        items: decorateItems(prof.missions.weekly)
      },
      lastRunXpReport
    };
  }

  return Object.freeze({
    DAILY_CATALOG,
    WEEKLY_CATALOG,
    getXpRequiredForStep,
    getLevelProgress,
    getCumulativeXpForLevel,
    calculateRunXp,
    syncServerClock,
    getTrustedUtcNowMs,
    getDailyCycleInfo,
    getWeeklyCycleInfo,
    getDeterministicMissionsForCycle,
    normalizeMissionsState,
    ensureActiveCycles,
    getUnclaimedReadyCount,
    claimMissionReward,
    bindGameplayEvents,
    getViewState,
    getLastRunXpReport: () => lastRunXpReport
  });
})();
