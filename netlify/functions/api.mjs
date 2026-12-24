import { getStore } from '@netlify/blobs';
import crypto from 'node:crypto';

const STORE_NAME = 'super-flap-bros-db';
const INTERNAL_SECRET_KEY = '__sys:session_secret_v1';
const SESSION_TTL_SEC = 14 * 24 * 60 * 60; // 14 days
const PBKDF2_ITERATIONS = 100000;
const PBKDF2_KEYLEN = 32;
const PBKDF2_DIGEST = 'sha256';
const MAX_PLAUSIBLE_SCORE = 100000;
const MAX_RUN_DURATION_SEC = 14400; // 4 hours
const DAY_MS = 86400000;
const WEEK_MS = 7 * DAY_MS;
const OFFLINE_TICKET_TTL_MS = 7 * DAY_MS;
const OFFLINE_CYCLE_GRACE_MS = 48 * 3600 * 1000; // Offline runs w/ signed ticket may credit up to 48h prior cycle (>= ticket.iat)
const OFFLINE_MAX_RUNS_PER_TICKET = 25;
const OFFLINE_MAX_DUR_PER_TICKET_SEC = 14400;
const MISSION_CLAIM_GRACE_DAYS = 14;
const CLAIMED_KEY_RETENTION_DAYS = 45;
const RECENT_OP_RETRY_CAP = 120;
const OP_DIGEST_HISTORY_CAP = 2500;

let cachedFallbackSecret = null;

// Authoritative server-side catalog (prevents arbitrary item/price spoofing)
const SHOP_CATALOG = Object.freeze({
  cap_classic:     { slot: 'head', price: 0 },
  bandana_ninja:   { slot: 'head', price: 120 },
  hat_explorer:    { slot: 'head', price: 600 },
  cap_pirate:      { slot: 'head', price: 1200 },
  helm_viking:     { slot: 'head', price: 3800 },
  hat_wizard:      { slot: 'head', price: 4200 },
  hood_assassin:   { slot: 'head', price: 5200 },
  crown_royal:     { slot: 'head', price: 13500 },
  helm_samurai:    { slot: 'head', price: 14500 },
  halo_celestial:  { slot: 'head', price: 18000 },
  monocle_gentle:  { slot: 'face', price: 260 },
  glasses_aviator: { slot: 'face', price: 450 },
  goggles_pilot:   { slot: 'face', price: 1400 },
  visor_cyber:     { slot: 'face', price: 4800 },
  mask_kitsune:    { slot: 'face', price: 9800 },
  boots_leather:   { slot: 'feet', price: 150 },
  boots_winged:    { slot: 'feet', price: 950 },
  sneakers_turbo:  { slot: 'feet', price: 1800 },
  boots_crystal:   { slot: 'feet', price: 3000 },
  boots_space:     { slot: 'feet', price: 5400 },
  boots_gold:      { slot: 'feet', price: 7500 },
  scarf_wind:      { slot: 'back', price: 180 },
  cape_forest:     { slot: 'back', price: 770 },
  quiver_hunter:   { slot: 'back', price: 1650 },
  cape_royal:      { slot: 'back', price: 4500 },
  cape_cosmic:     { slot: 'back', price: 11000 },
  jetpack_turbo:   { slot: 'back', price: 16500 },
  wings_olympus:   { slot: 'back', price: 24000 },
  wings_dragon:    { slot: 'back', price: 28000 },
  collar_bell:     { slot: 'neck', price: 80 },
  tie_detective:   { slot: 'neck', price: 220 },
  lei_aloha:       { slot: 'neck', price: 850 },
  amulet_elements: { slot: 'neck', price: 2200 },
  suit_astronaut:  { slot: 'neck', price: 6400 },
  armor_paladin:   { slot: 'neck', price: 9200 }
});

const SKIN_CATALOG = Object.freeze({
  mario:      { reqLevel: 1 },
  luigi:      { reqLevel: 2 },
  fire:       { reqLevel: 3 },
  star:       { reqLevel: 4 },
  bowser:     { reqLevel: 5 },
  cyber:      { reqLevel: 6 },
  sonic:      { reqLevel: 7 },
  link:       { reqLevel: 8 },
  frost:      { reqLevel: 9 },
  royal_gold: { reqLevel: 10 }
});
const MAX_SKIN_LEVEL = Object.keys(SKIN_CATALOG).length;

// Authoritative Daily & Weekly Mission Catalog (must match js/missions.js for deterministic PRNG verification)
const DAILY_MISSIONS_CATALOG = Object.freeze([
  { id: 'd_coins_20',  period: 'daily', tier: 'easy',   category: 'coins',     target: 20, xpReward: 30, coinReward: 25 },
  { id: 'd_plats_30',  period: 'daily', tier: 'easy',   category: 'platforms', target: 30, xpReward: 30, coinReward: 25 },
  { id: 'd_runs_3',    period: 'daily', tier: 'easy',   category: 'runs',      target: 3,  xpReward: 30, coinReward: 25 },
  { id: 'd_mortal_4',  period: 'daily', tier: 'easy',   category: 'mortal',    target: 4,  xpReward: 30, coinReward: 25 },
  { id: 'd_spiral_5',  period: 'daily', tier: 'medium', category: 'spiral',    target: 5,  xpReward: 45, coinReward: 40 },
  { id: 'd_lvl3_1',    period: 'daily', tier: 'medium', category: 'level',     target: 1,  xpReward: 45, coinReward: 40 },
  { id: 'd_score_70',  period: 'daily', tier: 'medium', category: 'score',     target: 70, xpReward: 45, coinReward: 40 },
  { id: 'd_coins_50',  period: 'daily', tier: 'medium', category: 'coins',     target: 50, xpReward: 45, coinReward: 40 },
  { id: 'd_inv_1',     period: 'daily', tier: 'hard',   category: 'inverted',  target: 1,  xpReward: 65, coinReward: 60 },
  { id: 'd_water_1',   period: 'daily', tier: 'hard',   category: 'realm',     target: 1,  xpReward: 65, coinReward: 60 },
  { id: 'd_plats_90',  period: 'daily', tier: 'hard',   category: 'platforms', target: 90, xpReward: 65, coinReward: 60 },
  { id: 'd_hearts_1',  period: 'daily', tier: 'hard',   category: 'hearts',    target: 1,  xpReward: 65, coinReward: 60 }
]);

const WEEKLY_MISSIONS_CATALOG = Object.freeze([
  { id: 'w_runs_15',   period: 'weekly', tier: 'easy',   category: 'runs',      target: 15,  xpReward: 120, coinReward: 100 },
  { id: 'w_coins_250', period: 'weekly', tier: 'easy',   category: 'coins',     target: 250, xpReward: 120, coinReward: 100 },
  { id: 'w_mortal_35', period: 'weekly', tier: 'easy',   category: 'mortal',    target: 35,  xpReward: 120, coinReward: 100 },
  { id: 'w_plats_450', period: 'weekly', tier: 'medium', category: 'platforms', target: 450, xpReward: 160, coinReward: 150 },
  { id: 'w_spiral_40', period: 'weekly', tier: 'medium', category: 'spiral',    target: 40,  xpReward: 160, coinReward: 150 },
  { id: 'w_lvl3_5',    period: 'weekly', tier: 'medium', category: 'level',     target: 5,   xpReward: 160, coinReward: 150 },
  { id: 'w_inv_5',     period: 'weekly', tier: 'hard',   category: 'inverted',  target: 5,   xpReward: 220, coinReward: 250 },
  { id: 'w_fire_2',    period: 'weekly', tier: 'hard',   category: 'realm',     target: 2,   xpReward: 220, coinReward: 250 },
  { id: 'w_hearts_3',  period: 'weekly', tier: 'hard',   category: 'hearts',    target: 3,   xpReward: 220, coinReward: 250 }
]);

const MISSION_MAP = new Map(
  [...DAILY_MISSIONS_CATALOG, ...WEEKLY_MISSIONS_CATALOG].map((m) => [m.id, m])
);

function getXpRequiredForStep(level) {
  const L = Math.max(1, Math.floor(Number(level) || 1));
  const raw = 60 + 22 * (L - 1) + 1.35 * Math.pow(L - 1, 1.6);
  return Math.round(raw / 10) * 10;
}

function getAccountLevelFromXp(totalXpInput) {
  let remaining = Math.max(0, Math.floor(Number(totalXpInput) || 0));
  let level = 1;
  let req = getXpRequiredForStep(1);
  while (remaining >= req && level < 10000) {
    remaining -= req;
    level += 1;
    req = getXpRequiredForStep(level);
  }
  return level;
}

function calculateServerRunXp(op) {
  const plats = Math.max(0, Math.floor(Number(op.platformsPassed) || 0));
  const coins = Math.max(0, Math.floor(Number(op.coinsCollected) || 0));
  const mortals = Math.max(0, Math.floor(Number(op.mortals) || 0));
  const spirals = Math.max(0, Math.floor(Number(op.spirals) || 0));
  const inv = Math.max(0, Math.floor(Number(op.invertedSurvived) || 0));
  const endReason = String(op.endReason || 'normal');
  // Completion bonus applies strictly to runs finished normally with >= 5 platforms (never abandoned/interrupted)
  const completionXp = (endReason === 'normal' && plats >= 5) ? 10 : 0;
  const platformsXp = Math.floor(plats / 10) * 5;
  const coinsXp = Math.floor(coins / 10) * 5;
  const tricksXp = Math.min(10, Math.floor((mortals + spirals) / 5) * 5);
  const invertedXp = Math.min(45, inv * 15);
  return completionXp + platformsXp + coinsXp + tricksXp + invertedXp;
}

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

function formatUtcDateStr(utcMs) {
  const d = new Date(utcMs);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getDailyCycleInfo(utcMs) {
  const d = new Date(utcMs);
  const startMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return {
    cycleId: `daily_${formatUtcDateStr(utcMs)}`,
    startMs,
    endMs: startMs + DAY_MS - 1
  };
}

function getWeeklyCycleInfo(utcMs) {
  const d = new Date(utcMs);
  const dow = d.getUTCDay();
  const diffToMon = dow === 0 ? 6 : dow - 1;
  const todayStart = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const startMs = todayStart - diffToMon * DAY_MS;
  return {
    cycleId: `weekly_${formatUtcDateStr(startMs)}`,
    startMs,
    endMs: startMs + WEEK_MS - 1
  };
}

function parseCycleWindow(cycleId) {
  const m = /^(daily|weekly)_(\d{4})-(\d{2})-(\d{2})$/.exec(String(cycleId || ''));
  if (!m) return null;
  const period = m[1];
  const yyyy = Number(m[2]);
  const mm = Number(m[3]);
  const dd = Number(m[4]);
  const startMs = Date.UTC(yyyy, mm - 1, dd);
  if (!Number.isFinite(startMs) || yyyy < 2024 || formatUtcDateStr(startMs) !== `${m[2]}-${m[3]}-${m[4]}`) {
    return null;
  }
  if (period === 'weekly' && new Date(startMs).getUTCDay() !== 1) {
    return null;
  }
  return {
    cycleId: `${period}_${m[2]}-${m[3]}-${m[4]}`,
    period,
    startMs,
    endMs: startMs + (period === 'weekly' ? WEEK_MS : DAY_MS) - 1
  };
}

function getDeterministicMissionsForCycle(cycleId) {
  const isWeekly = String(cycleId).startsWith('weekly_');
  const catalog = isWeekly ? WEEKLY_MISSIONS_CATALOG : DAILY_MISSIONS_CATALOG;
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

function buildAuthoritativeBucket(cycleId, existingBucket, claimedSet) {
  const defs = getDeterministicMissionsForCycle(cycleId);
  const byId = new Map(
    (existingBucket && existingBucket.cycleId === cycleId && Array.isArray(existingBucket.items))
      ? existingBucket.items.map((it) => [it && it.id, it])
      : []
  );
  return {
    cycleId,
    items: defs.map((def) => {
      const claimKey = `${cycleId}:${def.id}`;
      const prev = byId.get(def.id);
      const isClaimed = claimedSet.has(claimKey);
      const rawProg = isClaimed ? def.target : Math.min(def.target, safeNonNegInt(prev && prev.progress, 0));
      const isDone = isClaimed || rawProg >= def.target;
      return {
        id: def.id,
        progress: isDone ? def.target : rawProg,
        target: def.target,
        completed: isDone,
        claimed: isClaimed
      };
    })
  };
}

function archiveCompletedBucketToPending(oldBucket, period, pendingMap, claimedSet, minValidEndMs, nowMs) {
  if (!oldBucket || typeof oldBucket !== 'object' || !oldBucket.cycleId || !Array.isArray(oldBucket.items)) {
    return;
  }
  const win = parseCycleWindow(oldBucket.cycleId);
  if (!win || win.period !== period || win.endMs < minValidEndMs) {
    return;
  }
  const activeDefs = getDeterministicMissionsForCycle(oldBucket.cycleId);
  const activeMap = new Map(activeDefs.map((d) => [d.id, d]));
  for (const it of oldBucket.items) {
    if (!it || !it.id) continue;
    const def = activeMap.get(it.id);
    if (!def) continue;
    const claimKey = `${oldBucket.cycleId}:${def.id}`;
    if (claimedSet.has(claimKey) || pendingMap.has(claimKey)) continue;
    const prog = safeNonNegInt(it.progress, 0);
    if (prog >= def.target && Boolean(it.completed)) {
      pendingMap.set(claimKey, {
        claimKey,
        cycleId: oldBucket.cycleId,
        period: def.period,
        missionId: def.id,
        xpReward: def.xpReward,
        coinReward: def.coinReward,
        completedAtMs: safeNonNegInt(it.completedAtMs, nowMs)
      });
    }
  }
}

/**
 * Controlled Server Mission Ledger Normalization & One-Time Pre-2.1 Migration.
 * Never trusts client-supplied progress, rewards, or unbacked legacy items.
 */
function normalizeServerMissionsLedger(rawMissions, nowMs, accountCreatedAtMs, existingStats = {}) {
  const m = isPlainObject(rawMissions) ? rawMissions : {};
  const isLegacyPreLedger = Number(m.ledgerVersion) !== 2;
  const createdDayFloorMs = getDailyCycleInfo(accountCreatedAtMs || nowMs).startMs;
  const claimMinEndMs = Math.max(createdDayFloorMs, nowMs - MISSION_CLAIM_GRACE_DAYS * DAY_MS);
  const claimedRetainMinEndMs = nowMs - CLAIMED_KEY_RETENTION_DAYS * DAY_MS;

  const claimedKeys = [];
  const claimedSet = new Set();
  if (Array.isArray(m.claimedKeys)) {
    for (const k of m.claimedKeys) {
      if (typeof k !== 'string' || !k.includes(':')) continue;
      const cid = k.slice(0, k.indexOf(':'));
      const win = parseCycleWindow(cid);
      if (win && win.endMs >= claimedRetainMinEndMs && !claimedSet.has(k)) {
        claimedSet.add(k);
        claimedKeys.push(k);
      }
    }
  }

  const dailyInfo = getDailyCycleInfo(nowMs);
  const weeklyInfo = getWeeklyCycleInfo(nowMs);
  const pendingMap = new Map();

  // Only preserve pre-existing server pendingClaims if ledgerVersion === 2 AND valid cycle + catalog match
  if (!isLegacyPreLedger && Array.isArray(m.pendingClaims)) {
    for (const pc of m.pendingClaims) {
      if (!pc || typeof pc.claimKey !== 'string' || claimedSet.has(pc.claimKey)) continue;
      const win = parseCycleWindow(pc.cycleId);
      const def = MISSION_MAP.get(pc.missionId);
      if (!win || !def || win.endMs < claimMinEndMs) continue;
      const active = getDeterministicMissionsForCycle(win.cycleId);
      if (!active.some((d) => d.id === def.id)) continue;
      if (`${win.cycleId}:${def.id}` !== pc.claimKey) continue;
      // Only pending if not the current active cycle
      if (win.cycleId === dailyInfo.cycleId || win.cycleId === weeklyInfo.cycleId) continue;
      pendingMap.set(pc.claimKey, {
        claimKey: pc.claimKey,
        cycleId: win.cycleId,
        period: def.period,
        missionId: def.id,
        xpReward: def.xpReward,
        coinReward: def.coinReward,
        completedAtMs: safeNonNegInt(pc.completedAtMs, win.endMs)
      });
    }
  }

  // Archive any completed-unclaimed missions from previous server ledger buckets on UTC rollover
  if (!isLegacyPreLedger) {
    if (m.daily && m.daily.cycleId && m.daily.cycleId !== dailyInfo.cycleId) {
      archiveCompletedBucketToPending(m.daily, 'daily', pendingMap, claimedSet, claimMinEndMs, nowMs);
    }
    if (m.weekly && m.weekly.cycleId && m.weekly.cycleId !== weeklyInfo.cycleId) {
      archiveCompletedBucketToPending(m.weekly, 'weekly', pendingMap, claimedSet, claimMinEndMs, nowMs);
    }
  }

  // Controlled legacy migration for active cycle: cap any pre-2.1 mission progress by proven lifetime stats
  const runsPlayed = safeNonNegInt(existingStats.runsPlayed, 0);
  const sanitizeBucketSource = (srcBucket, targetCycleId) => {
    if (!srcBucket || srcBucket.cycleId !== targetCycleId || !Array.isArray(srcBucket.items)) return null;
    if (!isLegacyPreLedger) return srcBucket;
    if (runsPlayed <= 0) return null; // No backed runs -> do not invent retroactive mission proof
    return {
      cycleId: targetCycleId,
      items: srcBucket.items.map((it) => {
        const def = it && MISSION_MAP.get(it.id);
        if (!def) return it;
        let maxBacked = def.target;
        if (def.category === 'coins') maxBacked = safeNonNegInt(existingStats.totalCoins, 0);
        else if (def.category === 'platforms') maxBacked = safeNonNegInt(existingStats.totalPlatforms, 0);
        else if (def.category === 'mortal') maxBacked = safeNonNegInt(existingStats.totalMortal, 0);
        else if (def.category === 'spiral') maxBacked = safeNonNegInt(existingStats.totalSpiral, 0);
        else if (def.category === 'inverted') maxBacked = safeNonNegInt(existingStats.totalInvertedSurvived, 0);
        else if (def.category === 'runs') maxBacked = runsPlayed;
        else if (def.category === 'hearts') maxBacked = 0; // Not tracked in pre-2.1 stats
        const capped = Math.min(def.target, maxBacked, safeNonNegInt(it.progress, 0));
        return { id: def.id, progress: capped, completed: capped >= def.target, claimed: false };
      })
    };
  };

  // Preserve recent offline active cycle buckets within 48h grace for late offline ticket reconciliation
  const recentOfflineCycles = {};
  if (!isLegacyPreLedger && isPlainObject(m.recentOfflineCycles)) {
    const offlineFloor = nowMs - OFFLINE_CYCLE_GRACE_MS - DAY_MS;
    for (const [cid, bucket] of Object.entries(m.recentOfflineCycles)) {
      const win = parseCycleWindow(cid);
      if (win && win.endMs >= offlineFloor && cid !== dailyInfo.cycleId && cid !== weeklyInfo.cycleId && win.startMs >= createdDayFloorMs) {
        recentOfflineCycles[cid] = buildAuthoritativeBucket(cid, bucket, claimedSet);
      }
    }
  }

  return {
    ledgerVersion: 2,
    daily: buildAuthoritativeBucket(dailyInfo.cycleId, sanitizeBucketSource(m.daily, dailyInfo.cycleId), claimedSet),
    weekly: buildAuthoritativeBucket(weeklyInfo.cycleId, sanitizeBucketSource(m.weekly, weeklyInfo.cycleId), claimedSet),
    pendingClaims: Array.from(pendingMap.values()).slice(-60),
    claimedKeys: claimedKeys.slice(-600),
    recentOfflineCycles,
    lastServerUtcMs: nowMs
  };
}

function applyRunToBucket(bucket, op) {
  if (!bucket || !Array.isArray(bucket.items)) return;
  const isNormalValidRun = op.endReason === 'normal' && op.platformsPassed >= 5;
  for (const it of bucket.items) {
    if (it.claimed || it.completed) continue;
    const def = MISSION_MAP.get(it.id);
    if (!def) continue;
    let nextProg = it.progress;
    if (def.category === 'coins') nextProg += op.coinsCollected;
    else if (def.category === 'platforms') nextProg += op.platformsPassed;
    else if (def.category === 'runs' && isNormalValidRun) nextProg += 1;
    else if (def.category === 'mortal') nextProg += op.mortals;
    else if (def.category === 'spiral') nextProg += op.spirals;
    else if (def.category === 'hearts') nextProg += op.heartsCollected;
    else if (def.category === 'inverted') nextProg += op.invertedSurvived;
    else if (def.category === 'score') nextProg = Math.max(nextProg, op.score);
    else if (def.category === 'level' && op.platformsPassed >= 40) nextProg += 1;
    else if (def.category === 'realm') {
      if (def.id === 'd_water_1' && op.platformsPassed >= 60) nextProg += 1;
      else if (def.id === 'w_fire_2' && op.platformsPassed >= 120) nextProg += 1;
    }
    it.progress = Math.min(def.target, Math.max(0, Math.floor(nextProg)));
    if (it.progress >= def.target) {
      it.progress = def.target;
      it.completed = true;
    }
  }
}

function applyRunToServerMissionsLedger(ledger, op, nowMs, accountCreatedAtMs, verifiedTicket = null) {
  let effectiveTs = nowMs;
  if (verifiedTicket && (nowMs - verifiedTicket.iat) <= OFFLINE_CYCLE_GRACE_MS) {
    const clientTs = Number(op.timestamp);
    if (Number.isFinite(clientTs) && clientTs >= verifiedTicket.iat - 60000 && clientTs <= nowMs + 60000) {
      effectiveTs = Math.min(nowMs, Math.max(verifiedTicket.iat, Math.floor(clientTs)));
    }
  }

  const dailyTarget = getDailyCycleInfo(effectiveTs).cycleId;
  const weeklyTarget = getWeeklyCycleInfo(effectiveTs).cycleId;
  const claimedSet = new Set(ledger.claimedKeys || []);
  const createdDayFloorMs = getDailyCycleInfo(accountCreatedAtMs || nowMs).startMs;
  const claimMinEndMs = Math.max(createdDayFloorMs, nowMs - MISSION_CLAIM_GRACE_DAYS * DAY_MS);

  if (dailyTarget === ledger.daily.cycleId) {
    applyRunToBucket(ledger.daily, op);
  } else {
    const dWin = parseCycleWindow(dailyTarget);
    if (dWin && dWin.endMs >= claimMinEndMs && dWin.startMs >= createdDayFloorMs) {
      const histBucket = ledger.recentOfflineCycles[dailyTarget] || buildAuthoritativeBucket(dailyTarget, null, claimedSet);
      applyRunToBucket(histBucket, op);
      ledger.recentOfflineCycles[dailyTarget] = histBucket;
      const pendingMap = new Map((ledger.pendingClaims || []).map((p) => [p.claimKey, p]));
      archiveCompletedBucketToPending(histBucket, 'daily', pendingMap, claimedSet, claimMinEndMs, nowMs);
      ledger.pendingClaims = Array.from(pendingMap.values()).slice(-60);
    }
  }

  if (weeklyTarget === ledger.weekly.cycleId) {
    applyRunToBucket(ledger.weekly, op);
  } else {
    const wWin = parseCycleWindow(weeklyTarget);
    if (wWin && wWin.endMs >= claimMinEndMs && wWin.startMs >= createdDayFloorMs) {
      const histBucket = ledger.recentOfflineCycles[weeklyTarget] || buildAuthoritativeBucket(weeklyTarget, null, claimedSet);
      applyRunToBucket(histBucket, op);
      ledger.recentOfflineCycles[weeklyTarget] = histBucket;
      const pendingMap = new Map((ledger.pendingClaims || []).map((p) => [p.claimKey, p]));
      archiveCompletedBucketToPending(histBucket, 'weekly', pendingMap, claimedSet, claimMinEndMs, nowMs);
      ledger.pendingClaims = Array.from(pendingMap.values()).slice(-60);
    }
  }
}

function validateMissionClaimOp(op, serverNowMs, accountCreatedAtMs) {
  if (!isPlainObject(op) || typeof op.opId !== 'string' || op.opId.length < 4 || op.opId.length > 96) {
    return { ok: false, status: 422, code: 'INVALID_MISSION_CYCLE', error: 'Identificador de resgate inválido.' };
  }
  const cycleId = String(op.cycleId || '');
  const missionId = String(op.missionId || '');
  const claimKey = String(op.claimKey || '');
  if (claimKey !== `${cycleId}:${missionId}`) {
    return { ok: false, status: 422, code: 'INVALID_MISSION_CYCLE', error: 'Chave de missão inconsistente.' };
  }
  const def = MISSION_MAP.get(missionId);
  if (!def) {
    return { ok: false, status: 422, code: 'MISSION_NOT_IN_CYCLE', error: 'Missão inexistente no catálogo oficial.' };
  }
  const win = parseCycleWindow(cycleId);
  if (!win || win.period !== def.period) {
    return { ok: false, status: 422, code: 'INVALID_MISSION_CYCLE', error: 'Ciclo UTC inválido ou incompatível.' };
  }
  // Reject future UTC dates AND retroactive historical claims before account creation or grace window
  if (win.startMs > serverNowMs + 5 * 60 * 1000) {
    return { ok: false, status: 422, code: 'INVALID_MISSION_CYCLE', error: 'Ciclo de missão futuro rejeitado pelo relógio do servidor.' };
  }
  const createdDayFloorMs = getDailyCycleInfo(accountCreatedAtMs || serverNowMs).startMs;
  if (win.endMs < createdDayFloorMs || win.endMs < serverNowMs - MISSION_CLAIM_GRACE_DAYS * DAY_MS) {
    return { ok: false, status: 422, code: 'INVALID_MISSION_CYCLE', error: 'Ciclo expirado ou anterior à criação da conta.' };
  }
  const activeInCycle = getDeterministicMissionsForCycle(cycleId);
  if (!activeInCycle.some((item) => item.id === missionId)) {
    return { ok: false, status: 422, code: 'MISSION_NOT_IN_CYCLE', error: 'Esta missão não pertence ao ciclo UTC informado.' };
  }
  return {
    ok: true,
    clean: {
      opId: op.opId,
      claimKey,
      cycleId,
      missionId,
      xpReward: def.xpReward,
      coinReward: def.coinReward
    }
  };
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

function respond(statusCode, payload) {
  const enriched = isPlainObject(payload)
    ? { ...payload, serverNowMs: Date.now() }
    : payload;
  return new Response(JSON.stringify(enriched), {
    status: statusCode,
    headers: JSON_HEADERS
  });
}

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function safeNonNegInt(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.floor(n);
}

function safeNonNegFloat(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.round(n * 100) / 100;
}

function sleepJitter(attempt) {
  const ms = 25 + Math.floor(Math.random() * 65 * attempt);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function base64UrlEncode(bufOrStr) {
  const buf = Buffer.isBuffer(bufOrStr) ? bufOrStr : Buffer.from(String(bufOrStr), 'utf8');
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecodeToString(b64url) {
  const norm = String(b64url).replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 === 0 ? '' : '='.repeat(4 - (norm.length % 4));
  return Buffer.from(norm + pad, 'base64').toString('utf8');
}

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function getSessionSecret(store) {
  const envSecret = process.env.SUPER_FLAP_SESSION_SECRET;
  if (typeof envSecret === 'string' && envSecret.trim().length >= 16) {
    return envSecret.trim();
  }
  if (cachedFallbackSecret) return cachedFallbackSecret;

  // Private server-only secret provisioned once in Netlify Blobs if env var isn't set yet
  const existing = await store.get(INTERNAL_SECRET_KEY, { type: 'json' });
  if (existing && typeof existing.secret === 'string' && existing.secret.length >= 32) {
    cachedFallbackSecret = existing.secret;
    return cachedFallbackSecret;
  }

  const generated = crypto.randomBytes(32).toString('hex');
  const writeRes = await store.setJSON(
    INTERNAL_SECRET_KEY,
    { secret: generated, createdAt: Date.now() },
    { onlyIfNew: true }
  );

  if (writeRes && writeRes.modified) {
    cachedFallbackSecret = generated;
    return cachedFallbackSecret;
  }

  const reread = await store.get(INTERNAL_SECRET_KEY, { type: 'json' });
  if (reread && typeof reread.secret === 'string') {
    cachedFallbackSecret = reread.secret;
    return cachedFallbackSecret;
  }
  throw new Error('Não foi possível inicializar o segredo de sessão.');
}

function issueSessionToken(secret, email, tokenVersion = 1, ttlSec = SESSION_TTL_SEC) {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    sub: email,
    tv: tokenVersion,
    iat: nowSec,
    exp: nowSec + ttlSec,
    jti: crypto.randomBytes(8).toString('hex')
  };
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `sfb1.${payloadB64}`;
  const sigB64 = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(signingInput).digest()
  );
  return {
    token: `${signingInput}.${sigB64}`,
    expiresAt: payload.exp * 1000
  };
}

function verifySessionToken(secret, rawToken, expectedEmail, userRecord) {
  if (typeof rawToken !== 'string' || !rawToken.startsWith('sfb1.')) {
    return { ok: false, code: 'INVALID_TOKEN', error: 'Sessão inválida ou desatualizada. Faça login novamente.' };
  }
  const parts = rawToken.split('.');
  if (parts.length !== 3) {
    return { ok: false, code: 'INVALID_TOKEN', error: 'Formato de token inválido.' };
  }
  const [prefix, payloadB64, sigB64] = parts;
  const signingInput = `${prefix}.${payloadB64}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(signingInput).digest()
  );

  if (!timingSafeEqualStr(sigB64, expectedSig)) {
    return { ok: false, code: 'INVALID_SIGNATURE', error: 'Assinatura de sessão inválida.' };
  }

  let payload;
  try {
    payload = JSON.parse(base64UrlDecodeToString(payloadB64));
  } catch (_) {
    return { ok: false, code: 'INVALID_TOKEN', error: 'Payload de sessão inválido.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload || typeof payload.exp !== 'number' || nowSec >= payload.exp) {
    return { ok: false, code: 'TOKEN_EXPIRED', error: 'Sua sessão expirou. Entre novamente para sincronizar.' };
  }
  if (payload.sub !== expectedEmail) {
    return { ok: false, code: 'TOKEN_MISMATCH', error: 'Sessão não autorizada para esta conta.' };
  }
  const currentTv = (userRecord && Number(userRecord.tokenVersion)) || 1;
  if (Number(payload.tv) !== currentTv) {
    return { ok: false, code: 'TOKEN_REVOKED', error: 'Sessão revogada. Faça login novamente.' };
  }
  return { ok: true, payload };
}

function issueOfflineTicket(secret, email, ticketSeq = 1, nowMs = Date.now()) {
  const payload = {
    sub: email,
    jti: crypto.randomBytes(8).toString('hex'),
    seq: Math.max(1, Math.floor(Number(ticketSeq) || 1)),
    iat: Math.floor(nowMs),
    exp: Math.floor(nowMs + OFFLINE_TICKET_TTL_MS),
    maxRuns: OFFLINE_MAX_RUNS_PER_TICKET,
    maxDurSec: OFFLINE_MAX_DUR_PER_TICKET_SEC
  };
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `sfb_tkt1.${payloadB64}`;
  const sigB64 = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(signingInput).digest()
  );
  return `${signingInput}.${sigB64}`;
}

function verifyOfflineTicket(secret, rawTicket, expectedEmail, nowMs = Date.now()) {
  if (typeof rawTicket !== 'string' || !rawTicket.startsWith('sfb_tkt1.')) {
    return { ok: false, code: 'INVALID_OFFLINE_TICKET', error: 'Ticket de sessão offline inválido.' };
  }
  const parts = rawTicket.split('.');
  if (parts.length !== 3) {
    return { ok: false, code: 'INVALID_OFFLINE_TICKET', error: 'Formato de ticket offline inválido.' };
  }
  const signingInput = `${parts[0]}.${parts[1]}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(signingInput).digest()
  );
  if (!timingSafeEqualStr(parts[2], expectedSig)) {
    return { ok: false, code: 'INVALID_OFFLINE_TICKET', error: 'Assinatura de ticket offline inválida.' };
  }
  let payload;
  try {
    payload = JSON.parse(base64UrlDecodeToString(parts[1]));
  } catch (_) {
    return { ok: false, code: 'INVALID_OFFLINE_TICKET', error: 'Payload de ticket offline inválido.' };
  }
  if (!payload || payload.sub !== expectedEmail || typeof payload.jti !== 'string') {
    return { ok: false, code: 'INVALID_OFFLINE_TICKET', error: 'Ticket não pertence a esta conta.' };
  }
  if (nowMs >= Number(payload.exp)) {
    return { ok: false, code: 'EXPIRED_OFFLINE_TICKET', error: 'Janela de ticket offline expirada. Conecte-se para renovar.' };
  }
  return { ok: true, payload };
}

function computeOpDigest(opId) {
  return crypto.createHash('sha256').update(String(opId)).digest('hex').slice(0, 16);
}

function extractRequestToken(req, body) {
  const authHeader = req.headers.get('authorization') || '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  return body && typeof body.token === 'string' ? body.token.trim() : '';
}

function createPasswordKdf(clientPassHash) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .pbkdf2Sync(clientPassHash, Buffer.from(salt, 'hex'), PBKDF2_ITERATIONS, PBKDF2_KEYLEN, PBKDF2_DIGEST)
    .toString('hex');
  return {
    alg: 'pbkdf2-sha256',
    iter: PBKDF2_ITERATIONS,
    salt,
    hash
  };
}

function verifyUserPassword(clientPassHash, userRecord) {
  if (typeof clientPassHash !== 'string' || !/^[a-f0-9]{16,128}$/i.test(clientPassHash)) {
    return { valid: false, needsUpgrade: false };
  }
  const normalizedInput = clientPassHash.toLowerCase();

  if (userRecord && isPlainObject(userRecord.passwordKdf) && userRecord.passwordKdf.alg === 'pbkdf2-sha256') {
    const { salt, iter, hash } = userRecord.passwordKdf;
    const iterations = Math.max(10000, Math.min(300000, Number(iter) || PBKDF2_ITERATIONS));
    const derived = crypto
      .pbkdf2Sync(normalizedInput, Buffer.from(String(salt), 'hex'), iterations, PBKDF2_KEYLEN, PBKDF2_DIGEST)
      .toString('hex');
    return {
      valid: timingSafeEqualStr(derived, String(hash).toLowerCase()),
      needsUpgrade: false
    };
  }

  // Retroactive compatibility for v1 accounts storing raw client passHash
  if (userRecord && typeof userRecord.passHash === 'string' && userRecord.passHash.length > 0) {
    const match = timingSafeEqualStr(normalizedInput, userRecord.passHash.toLowerCase());
    return { valid: match, needsUpgrade: match };
  }

  return { valid: false, needsUpgrade: false };
}

function sanitizeServerTrickPositions(raw) {
  if (!isPlainObject(raw)) return null;
  const m = isPlainObject(raw.mortal) ? raw.mortal : null;
  const s = isPlainObject(raw.spiral) ? raw.spiral : null;
  if (!m || !s) return null;
  const mx = Number(m.xPct), my = Number(m.yPct);
  const sx = Number(s.xPct), sy = Number(s.yPct);
  if (!Number.isFinite(mx) || !Number.isFinite(my) || !Number.isFinite(sx) || !Number.isFinite(sy)) {
    return null;
  }
  const clampPct = (v) => Math.round(Math.max(4, Math.min(96, v)) * 10) / 10;
  return {
    mortal: { xPct: clampPct(mx), yPct: clampPct(my) },
    spiral: { xPct: clampPct(sx), yPct: clampPct(sy) }
  };
}

function normalizeServerProfile(raw, fallbackName = 'Jogador') {
  const p = isPlainObject(raw) ? raw : {};
  const isV1 = !p.schemaVersion || Number(p.schemaVersion) < 2;
  const coins = safeNonNegInt(p.coins, 0);
  const bestScore = Math.min(MAX_PLAUSIBLE_SCORE, safeNonNegInt(p.bestScore, 0));
  const unlockedLevel = Math.max(1, Math.min(MAX_SKIN_LEVEL, safeNonNegInt(p.unlockedLevel, 1)));

  const ownedSet = new Set(['cap_classic']);
  if (Array.isArray(p.ownedItems)) {
    for (const id of p.ownedItems) {
      if (typeof id === 'string' && Object.prototype.hasOwnProperty.call(SHOP_CATALOG, id)) {
        ownedSet.add(id);
      }
    }
  }
  const ownedItems = Array.from(ownedSet);

  const rawEq = isPlainObject(p.equippedItems) ? p.equippedItems : {};
  const hasExplicitHead = Object.prototype.hasOwnProperty.call(rawEq, 'head');
  const equippedItems = { head: hasExplicitHead ? null : 'cap_classic', face: null, feet: null, back: null, neck: null };
  for (const slot of ['head', 'face', 'feet', 'back', 'neck']) {
    const itemId = rawEq[slot];
    if (itemId === null) {
      equippedItems[slot] = null;
    } else if (typeof itemId === 'string' && ownedSet.has(itemId) && SHOP_CATALOG[itemId]?.slot === slot) {
      equippedItems[slot] = itemId;
    }
  }
  if (!equippedItems.face && rawEq.neck === 'glasses_aviator' && ownedSet.has('glasses_aviator')) {
    equippedItems.face = 'glasses_aviator';
  }

  let selectedSkinId = typeof p.selectedSkinId === 'string' && SKIN_CATALOG[p.selectedSkinId]
    ? p.selectedSkinId
    : 'mario';
  if (SKIN_CATALOG[selectedSkinId].reqLevel > unlockedLevel) {
    selectedSkinId = 'mario';
  }

  const cleanName = String(p.username || fallbackName || 'Jogador').trim().slice(0, 14) || 'Jogador';
  const rawStats = isPlainObject(p.stats) ? p.stats : {};
  const cleanXp = safeNonNegInt(p.xp, 0);
  const nowMs = Date.now();
  const safeStats = {
    totalCoins: safeNonNegInt(rawStats.totalCoins, isV1 ? coins : 0),
    totalPlatforms: safeNonNegInt(rawStats.totalPlatforms, 0),
    totalMortal: safeNonNegInt(rawStats.totalMortal, 0),
    totalSpiral: safeNonNegInt(rawStats.totalSpiral, 0),
    totalHearts: safeNonNegInt(rawStats.totalHearts, 0),
    totalInvertedSurvived: safeNonNegInt(rawStats.totalInvertedSurvived, 0),
    runsPlayed: safeNonNegInt(rawStats.runsPlayed, 0),
    totalPlayTime: safeNonNegFloat(rawStats.totalPlayTime, 0)
  };
  const createdAtHint = safeNonNegInt(p.createdAtHint, nowMs);

  return {
    schemaVersion: 2,
    username: cleanName,
    p2Username: typeof p.p2Username === 'string' && p.p2Username.trim() ? p.p2Username.trim().slice(0, 14) : 'Luigi',
    bestScore,
    bestPlayer: typeof p.bestPlayer === 'string' && p.bestPlayer.trim() ? p.bestPlayer.trim().slice(0, 14) : (bestScore > 0 ? cleanName : '---'),
    unlockedLevel,
    selectedSkinId,
    coins,
    ownedItems,
    equippedItems,
    seenStory: Boolean(p.seenStory),
    muted: Boolean(p.muted),
    trickPositions: sanitizeServerTrickPositions(p.trickPositions),
    xp: cleanXp,
    accountLevel: getAccountLevelFromXp(cleanXp),
    stats: safeStats,
    missions: normalizeServerMissionsLedger(p.missions, nowMs, createdAtHint, safeStats),
    achievements: Array.isArray(p.achievements) ? p.achievements.filter((a) => typeof a === 'string').slice(0, 200) : [],
    selectedTitle: typeof p.selectedTitle === 'string' && p.selectedTitle.trim() ? p.selectedTitle.trim().slice(0, 32) : 'Viajante',
    charactersOwned: Array.isArray(p.charactersOwned)
      ? Array.from(new Set(['tabby_hero', ...p.charactersOwned.filter((c) => typeof c === 'string')]))
      : ['tabby_hero'],
    season: isPlainObject(p.season) ? p.season : {},
    streak: isPlainObject(p.streak) ? p.streak : {},
    updatedAt: nowMs
  };
}

function validateRunSummaryOp(op) {
  if (!isPlainObject(op) || typeof op.opId !== 'string' || op.opId.length < 4 || op.opId.length > 96) {
    return { ok: false, error: 'Identificador de partida inválido.' };
  }
  const durationSec = Number(op.durationSec);
  const platformsPassed = Number(op.platformsPassed);
  const coinsCollected = Number(op.coinsCollected);
  const score = Number(op.score);
  const mortals = Number(op.mortals || 0);
  const spirals = Number(op.spirals || 0);
  const heartsCollected = Number(op.heartsCollected || 0);
  const invertedSurvived = Number(op.invertedSurvived || 0);
  const rawEndReason = String(op.endReason || (op.interrupted ? 'interrupted' : 'normal'));
  const endReason = (rawEndReason === 'abandoned' || rawEndReason === 'interrupted') ? rawEndReason : 'normal';

  if (!Number.isFinite(durationSec) || durationSec < 0.1 || durationSec > MAX_RUN_DURATION_SEC) {
    return { ok: false, error: 'Duração da partida fora dos limites válidos.' };
  }
  for (const v of [platformsPassed, coinsCollected, score, mortals, spirals, heartsCollected, invertedSurvived]) {
    if (!Number.isFinite(v) || v < 0 || !Number.isInteger(Math.floor(v))) {
      return { ok: false, error: 'Valores numéricos inválidos no resumo da partida.' };
    }
  }
  if (score > MAX_PLAUSIBLE_SCORE) {
    return { ok: false, error: 'Pontuação excede o limite máximo plausível.' };
  }

  // Physics-based plausibility bounds derived from game.js engine constants
  const maxPossiblePlatforms = Math.ceil(durationSec * 2.5) + 5;
  if (platformsPassed > maxPossiblePlatforms) {
    return { ok: false, error: 'Quantidade de plataformas incompatível com a duração da partida.' };
  }

  const maxCoinsByPlats = Math.ceil(platformsPassed * 2.5) + 24;
  const maxCoinsByTime = Math.ceil(durationSec * 4.5) + 16;
  if (coinsCollected > maxCoinsByPlats || coinsCollected > maxCoinsByTime) {
    return { ok: false, error: 'Moedas coletadas incompatíveis com a duração/plataformas da partida.' };
  }

  // Rare hearts spawn only from platform 16 onward with cooldown 12 (~10+ passed); strict cap blocks spoofing
  const maxPossibleHearts = platformsPassed >= 10 ? (Math.floor(platformsPassed / 12) + 2) : 0;
  if (heartsCollected > maxPossibleHearts) {
    return { ok: false, error: 'Corações coletados incompatíveis com a extensão da partida.' };
  }

  const maxHeartBonus = Math.floor(platformsPassed / 12) * 5 + 10;
  const maxPossibleScore = platformsPassed + coinsCollected * 2 + maxHeartBonus;
  if (score > maxPossibleScore) {
    return { ok: false, error: 'Pontuação matematicamente incompatível com plataformas e moedas da partida.' };
  }

  if (mortals + spirals > Math.ceil(durationSec * 2.5) + 4) {
    return { ok: false, error: 'Contagem de acrobacias incompatível com o tempo de voo.' };
  }
  if (invertedSurvived > Math.floor(durationSec / 18) + 1) {
    return { ok: false, error: 'Contagem de modos invertidos incompatível com a duração.' };
  }

  return {
    ok: true,
    clean: {
      opId: op.opId,
      endReason,
      durationSec: Math.round(durationSec * 100) / 100,
      platformsPassed: Math.floor(platformsPassed),
      coinsCollected: Math.floor(coinsCollected),
      score: Math.floor(score),
      mortals: Math.floor(mortals),
      spirals: Math.floor(spirals),
      heartsCollected: Math.floor(heartsCollected),
      invertedSurvived: Math.floor(invertedSurvived),
      timestamp: safeNonNegInt(op.timestamp, 0),
      ticket: typeof op.ticket === 'string' ? op.ticket : null
    }
  };
}

/**
 * Optimistic Concurrency Control (CAS) update for the global leaderboard using Netlify Blobs ETag.
 */
async function updateLeaderboardAtomic(store, email, name, bestScore) {
  const cleanScore = Math.floor(Number(bestScore) || 0);
  if (!Number.isFinite(cleanScore) || cleanScore < 0 || cleanScore > MAX_PLAUSIBLE_SCORE) {
    return;
  }
  const cleanName = String(name || 'Jogador').trim().slice(0, 14) || 'Jogador';

  for (let attempt = 1; attempt <= 6; attempt++) {
    const entry = await store.getWithMetadata('leaderboard', { type: 'json' });
    let board = entry && Array.isArray(entry.data) ? [...entry.data] : [];

    // Filter out any corrupted or invalid historical entries
    board = board.filter(
      (it) => it && typeof it.email === 'string' && Number.isFinite(Number(it.bestScore)) &&
              Number(it.bestScore) >= 0 && Number(it.bestScore) <= MAX_PLAUSIBLE_SCORE
    );

    const idx = board.findIndex((it) => it.email === email);
    if (idx >= 0) {
      const mergedBest = Math.max(Math.floor(Number(board[idx].bestScore) || 0), cleanScore);
      board[idx] = {
        email,
        name: cleanName,
        bestScore: mergedBest,
        level: 1 + Math.floor(mergedBest / 20)
      };
    } else {
      board.push({
        email,
        name: cleanName,
        bestScore: cleanScore,
        level: 1 + Math.floor(cleanScore / 20)
      });
    }

    board.sort((a, b) => b.bestScore - a.bestScore || String(a.name).localeCompare(String(b.name)));
    board = board.slice(0, 100);

    const writeOpts = entry ? { onlyIfMatch: entry.etag } : { onlyIfNew: true };
    const res = await store.setJSON('leaderboard', board, writeOpts);
    if (res && res.modified) {
      return board.slice(0, 50);
    }
    await sleepJitter(attempt);
  }
  throw new Error('Alta concorrência ao atualizar o ranking; tente novamente.');
}

export default async (req) => {
  try {
    const url = new URL(req.url);
    const action = url.pathname.split('/').filter(Boolean).pop();
    const store = getStore({ name: STORE_NAME, consistency: 'strong' });

    if (req.method === 'GET' && action === 'ranking') {
      const meEmail = String(url.searchParams.get('me') || '').trim().toLowerCase();
      let board = await store.get('leaderboard', { type: 'json' });
      if (!Array.isArray(board)) board = [];

      const safeList = board
        .filter((it) => it && Number.isFinite(Number(it.bestScore)) && Number(it.bestScore) >= 0 && Number(it.bestScore) <= MAX_PLAUSIBLE_SCORE)
        .slice(0, 50)
        .map((item) => ({
          name: String(item.name || 'Jogador').slice(0, 14),
          bestScore: Math.floor(Number(item.bestScore) || 0),
          level: Math.max(1, Math.floor(Number(item.level) || 1)),
          isMe: Boolean(meEmail && item.email && String(item.email).toLowerCase() === meEmail)
        }));
      return respond(200, { ok: true, ranking: safeList });
    }

    if (req.method !== 'POST') {
      return respond(405, { ok: false, error: 'Método não permitido.' });
    }

    let body;
    try {
      body = await req.json();
    } catch (_) {
      return respond(400, { ok: false, error: 'JSON inválido.' });
    }
    if (!isPlainObject(body)) {
      return respond(400, { ok: false, error: 'Corpo da requisição inválido.' });
    }

    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 90) {
      return respond(400, { ok: false, error: 'E-mail inválido.' });
    }

    const userKey = `user:${email}`;
    const secret = await getSessionSecret(store);

    // 1. REGISTER
    if (action === 'register') {
      const existing = await store.get(userKey, { type: 'json' });
      if (existing && existing.email && (existing.passwordKdf || existing.passHash)) {
        return respond(409, { ok: false, error: 'Este e-mail já possui conta. Faça login na aba ENTRAR.' });
      }
      const name = String(body.name || 'Jogador').trim().slice(0, 14);
      if (name.length < 2) {
        return respond(400, { ok: false, error: 'Escolha um apelido com pelo menos 2 letras.' });
      }
      const clientPassHash = String(body.passHash || '').trim().toLowerCase();
      if (!/^[a-f0-9]{16,128}$/.test(clientPassHash)) {
        return respond(400, { ok: false, error: 'Credencial de senha inválida.' });
      }

      // Brand-new account always starts with clean initial balances (blocks registration-time score/coin spoofing)
      const regNowMs = Date.now();
      const freshProfile = normalizeServerProfile({
        username: name,
        seenStory: Boolean(body.profile && body.profile.seenStory),
        muted: Boolean(body.profile && body.profile.muted),
        coins: 0,
        bestScore: 0,
        unlockedLevel: 1,
        ownedItems: ['cap_classic'],
        equippedItems: { head: 'cap_classic', face: null, feet: null, back: null, neck: null },
        createdAtHint: regNowMs
      }, name);

      const record = {
        email,
        name,
        passwordKdf: createPasswordKdf(clientPassHash),
        tokenVersion: 1,
        createdAt: regNowMs,
        ticketSeq: 1,
        opWatermarkMs: regNowMs,
        minActiveTicketSeq: 1,
        processedOpIds: [],
        opDigests: [],
        ticketUsage: {},
        rateLimit: { windowStartMs: regNowMs, count: 1 },
        profile: freshProfile
      };

      const createRes = await store.setJSON(userKey, record, { onlyIfNew: true });
      if (!createRes || !createRes.modified) {
        return respond(409, { ok: false, error: 'Este e-mail já possui conta. Faça login na aba ENTRAR.' });
      }

      await updateLeaderboardAtomic(store, email, name, 0);
      const session = issueSessionToken(secret, email, record.tokenVersion);
      const offlineTicket = issueOfflineTicket(secret, email, record.ticketSeq, regNowMs);

      return respond(200, {
        ok: true,
        token: session.token,
        expiresAt: session.expiresAt,
        offlineTicket,
        user: { email, name },
        profile: record.profile
      });
    }

    // 2. LOGIN (with transparent v1 -> PBKDF2 + Profile v2 + Ledger v2 upgrade & CAS retry)
    if (action === 'login') {
      const clientPassHash = String(body.passHash || '').trim().toLowerCase();
      let finalRecord = null;

      for (let attempt = 1; attempt <= 4; attempt++) {
        const entry = await store.getWithMetadata(userKey, { type: 'json' });
        const existing = entry ? entry.data : null;

        const pwCheck = verifyUserPassword(clientPassHash, existing);
        if (!existing || !pwCheck.valid) {
          return respond(401, { ok: false, error: 'E-mail ou senha incorretos.' });
        }

        const loginNowMs = Date.now();
        const inferredCreatedAt = safeNonNegInt(
          existing.createdAt,
          safeNonNegInt(existing.rateLimit && existing.rateLimit.windowStartMs, safeNonNegInt(existing.profile && existing.profile.updatedAt, loginNowMs))
        );
        const migratedProfile = normalizeServerProfile(
          { ...(existing.profile || {}), createdAtHint: inferredCreatedAt },
          existing.name
        );
        const needsLedgerUpgrade = !existing.profile ||
          existing.profile.schemaVersion !== 2 ||
          !existing.profile.missions ||
          Number(existing.profile.missions.ledgerVersion) !== 2 ||
          !existing.createdAt ||
          !existing.ticketSeq;

        if (pwCheck.needsUpgrade || needsLedgerUpgrade || !existing.tokenVersion) {
          const upgradedRecord = {
            ...existing,
            passwordKdf: pwCheck.needsUpgrade ? createPasswordKdf(clientPassHash) : existing.passwordKdf,
            tokenVersion: Number(existing.tokenVersion) || 1,
            createdAt: inferredCreatedAt,
            ticketSeq: Math.max(1, safeNonNegInt(existing.ticketSeq, 1)),
            opWatermarkMs: safeNonNegInt(existing.opWatermarkMs, inferredCreatedAt),
            minActiveTicketSeq: Math.max(1, safeNonNegInt(existing.minActiveTicketSeq, 1)),
            processedOpIds: Array.isArray(existing.processedOpIds) ? existing.processedOpIds : [],
            opDigests: Array.isArray(existing.opDigests) ? existing.opDigests : [],
            ticketUsage: isPlainObject(existing.ticketUsage) ? existing.ticketUsage : {},
            profile: migratedProfile
          };
          delete upgradedRecord.passHash;
          const res = await store.setJSON(userKey, upgradedRecord, { onlyIfMatch: entry.etag });
          if (res && res.modified) {
            finalRecord = upgradedRecord;
            break;
          }
          await sleepJitter(attempt);
          continue;
        }

        finalRecord = {
          ...existing,
          createdAt: inferredCreatedAt,
          ticketSeq: Math.max(1, safeNonNegInt(existing.ticketSeq, 1)),
          profile: migratedProfile
        };
        break;
      }

      if (!finalRecord) {
        return respond(503, { ok: false, error: 'Concorrência ao entrar na conta. Tente novamente.' });
      }

      if (finalRecord.profile && finalRecord.profile.bestScore > 0) {
        try {
          await updateLeaderboardAtomic(store, finalRecord.email, finalRecord.name, finalRecord.profile.bestScore);
        } catch (e) {}
      }

      const session = issueSessionToken(secret, finalRecord.email, finalRecord.tokenVersion || 1);
      const offlineTicket = issueOfflineTicket(secret, finalRecord.email, finalRecord.ticketSeq || 1, Date.now());
      return respond(200, {
        ok: true,
        token: session.token,
        expiresAt: session.expiresAt,
        offlineTicket,
        user: { email: finalRecord.email, name: finalRecord.name },
        profile: finalRecord.profile
      });
    }

    // 3. REVOKE SESSION TOKENS
    if (action === 'revoke') {
      for (let attempt = 1; attempt <= 4; attempt++) {
        const entry = await store.getWithMetadata(userKey, { type: 'json' });
        if (!entry || !entry.data) {
          return respond(401, { ok: false, error: 'Conta não encontrada.' });
        }
        const rawToken = extractRequestToken(req, body);
        const tokenCheck = verifySessionToken(secret, rawToken, email, entry.data);
        if (!tokenCheck.ok) {
          return respond(401, { ok: false, code: tokenCheck.code, error: tokenCheck.error });
        }
        const updated = {
          ...entry.data,
          tokenVersion: ((Number(entry.data.tokenVersion) || 1) + 1)
        };
        const res = await store.setJSON(userKey, updated, { onlyIfMatch: entry.etag });
        if (res && res.modified) {
          return respond(200, { ok: true, revoked: true });
        }
        await sleepJitter(attempt);
      }
      return respond(503, { ok: false, error: 'Não foi possível revogar a sessão no momento.' });
    }

    // 4. SYNC (Authenticated, Rate-Limited, Server Authoritative Mission Ledger, Durable Idempotency & CAS Protected)
    if (action === 'sync') {
      const rawToken = extractRequestToken(req, body);
      const ops = Array.isArray(body.ops) ? body.ops : [];
      if (ops.length > 25) {
        return respond(400, { ok: false, error: 'Lote de operações excede o limite permitido.' });
      }
      for (const rawOp of ops) {
        if (!isPlainObject(rawOp) || typeof rawOp.type !== 'string') {
          return respond(400, { ok: false, error: 'Operação de sincronização malformada.' });
        }
      }

      for (let attempt = 1; attempt <= 6; attempt++) {
        const entry = await store.getWithMetadata(userKey, { type: 'json' });
        const existing = entry ? entry.data : null;
        if (!existing) {
          return respond(401, { ok: false, code: 'ACCOUNT_NOT_FOUND', error: 'Conta não encontrada.' });
        }

        const authCheck = verifySessionToken(secret, rawToken, email, existing);
        if (!authCheck.ok) {
          return respond(401, { ok: false, code: authCheck.code, error: authCheck.error });
        }

        // Per-account rate limit (max 30 sync requests per 60 seconds)
        const nowMs = Date.now();
        const rl = isPlainObject(existing.rateLimit) ? existing.rateLimit : { windowStartMs: nowMs, count: 0 };
        const inSameWindow = (nowMs - (Number(rl.windowStartMs) || 0)) < 60000;
        const nextCount = inSameWindow ? (Number(rl.count) || 0) + 1 : 1;
        if (nextCount > 30) {
          return respond(429, { ok: false, code: 'RATE_LIMITED', error: 'Muitas sincronizações seguidas. Aguarde alguns segundos.' });
        }

        const wasLegacyV1Profile = !existing.profile || !existing.profile.schemaVersion;
        const userCreatedAt = safeNonNegInt(
          existing.createdAt,
          safeNonNegInt(existing.rateLimit && existing.rateLimit.windowStartMs, safeNonNegInt(existing.profile && existing.profile.updatedAt, nowMs))
        );
        const currentProf = normalizeServerProfile(
          { ...(existing.profile || {}), createdAtHint: userCreatedAt },
          existing.name
        );
        const incomingProf = isPlainObject(body.profile) ? body.profile : {};

        // Durable idempotency structures
        const recentList = Array.isArray(existing.processedOpIds) ? [...existing.processedOpIds] : [];
        const recentSet = new Set(recentList);
        const digestList = Array.isArray(existing.opDigests) ? [...existing.opDigests] : [];
        const digestSet = new Set(digestList);
        let opWatermarkMs = safeNonNegInt(existing.opWatermarkMs, userCreatedAt);
        let ticketSeq = Math.max(1, safeNonNegInt(existing.ticketSeq, 1));
        let minActiveTicketSeq = Math.max(1, safeNonNegInt(existing.minActiveTicketSeq, 1));
        const ticketUsage = isPlainObject(existing.ticketUsage) ? JSON.parse(JSON.stringify(existing.ticketUsage)) : {};

        // Pre-validate every operation structurally and mathematically against authenticated account context
        const validatedOps = [];
        for (const op of ops) {
          if (op.type === 'RUN_SUMMARY') {
            const check = validateRunSummaryOp(op);
            if (!check.ok) {
              return respond(422, { ok: false, code: 'IMPLAUSIBLE_RUN', failedOpId: op.opId, error: check.error, profile: currentProf });
            }
            validatedOps.push({ type: 'RUN_SUMMARY', ...check.clean });
          } else if (op.type === 'SHOP_PURCHASE') {
            const itemId = String(op.itemId || '');
            const catalogItem = SHOP_CATALOG[itemId];
            if (!catalogItem || typeof op.opId !== 'string' || op.opId.length < 4 || op.opId.length > 96) {
              return respond(422, { ok: false, code: 'INVALID_ITEM', failedOpId: op.opId, error: 'Item de loja inválido.', profile: currentProf });
            }
            validatedOps.push({
              type: 'SHOP_PURCHASE',
              opId: op.opId,
              itemId,
              price: catalogItem.price
            });
          } else if (op.type === 'MISSION_CLAIM') {
            const check = validateMissionClaimOp(op, nowMs, userCreatedAt);
            if (!check.ok) {
              return respond(check.status || 422, { ok: false, code: check.code, failedOpId: op.opId, error: check.error, profile: currentProf });
            }
            validatedOps.push({ type: 'MISSION_CLAIM', ...check.clean });
          } else {
            return respond(400, { ok: false, code: 'UNKNOWN_OP', failedOpId: op.opId, error: 'Tipo de operação desconhecido.' });
          }
        }

        // Reject direct unverified tampering when no validated ops accompany an increase in coins/score/items/xp
        if (validatedOps.length === 0 && isPlainObject(body.profile)) {
          if (incomingProf.coins !== undefined) {
            const inCoins = Number(incomingProf.coins);
            if (!Number.isFinite(inCoins) || inCoins < 0) {
              return respond(422, { ok: false, code: 'INVALID_COINS', error: 'Saldo de moedas inválido.', profile: currentProf });
            }
            const coinDiff = Math.floor(inCoins) - currentProf.coins;
            if (coinDiff > 0 && !(wasLegacyV1Profile && coinDiff <= 250)) {
              return respond(422, { ok: false, code: 'UNVERIFIED_COINS', error: 'Aumento de moedas sem resumo de partida válido foi bloqueado.', profile: currentProf });
            }
            if (wasLegacyV1Profile && coinDiff > 0 && coinDiff <= 250) {
              currentProf.coins += coinDiff;
              currentProf.stats.totalCoins = Math.max(currentProf.stats.totalCoins, currentProf.coins);
            }
          }

          if (incomingProf.bestScore !== undefined) {
            const inScore = Number(incomingProf.bestScore);
            if (!Number.isFinite(inScore) || inScore < 0 || inScore > MAX_PLAUSIBLE_SCORE) {
              return respond(422, { ok: false, code: 'INVALID_SCORE', error: 'Pontuação inválida.', profile: currentProf });
            }
            if (Math.floor(inScore) > currentProf.bestScore) {
              return respond(422, { ok: false, code: 'UNVERIFIED_SCORE', error: 'Recorde sem resumo de partida válido foi bloqueado.', profile: currentProf });
            }
          }

          if (Array.isArray(incomingProf.ownedItems)) {
            const curOwned = new Set(currentProf.ownedItems);
            for (const id of incomingProf.ownedItems) {
              if (id !== 'cap_classic' && !curOwned.has(id)) {
                return respond(422, { ok: false, code: 'UNVERIFIED_INVENTORY', error: 'Desbloqueio de item sem transação de compra válida foi bloqueado.', profile: currentProf });
              }
            }
          }

          if (incomingProf.xp !== undefined) {
            const inXp = Number(incomingProf.xp);
            if (!Number.isFinite(inXp) || inXp < 0 || Math.floor(inXp) > currentProf.xp) {
              return respond(422, { ok: false, code: 'UNVERIFIED_XP', error: 'Aumento de XP sem partida ou missão válida foi bloqueado.', profile: currentProf });
            }
          }
        }

        // Apply validated delta operations atomically against authoritative server ledger
        const ownedSet = new Set(currentProf.ownedItems);
        const claimedKeysSet = new Set(currentProf.missions.claimedKeys || []);
        const ackedOpIds = [];
        let hasNewRun = false;

        for (const op of validatedOps) {
          // 1. Recent retry idempotency: safe 200 OK no-op ACK if network dropped right after commit
          if (recentSet.has(op.opId)) {
            ackedOpIds.push(op.opId);
            continue;
          }

          // 2. Durable long-horizon anti-replay check (blocks old ops even after recentOpIds eviction!)
          const opDigest = computeOpDigest(op.opId);
          if (digestSet.has(opDigest)) {
            return respond(409, {
              ok: false,
              code: 'DUPLICATE_OPERATION',
              failedOpId: op.opId,
              error: 'Operação histórica já processada anteriormente (replay bloqueado).',
              profile: currentProf
            });
          }

          if (op.type === 'RUN_SUMMARY') {
            let verifiedTicket = null;
            if (op.ticket) {
              const tCheck = verifyOfflineTicket(secret, op.ticket, email, nowMs);
              if (!tCheck.ok) {
                return respond(422, { ok: false, code: tCheck.code, failedOpId: op.opId, error: tCheck.error, profile: currentProf });
              }
              verifiedTicket = tCheck.payload;
              if (verifiedTicket.seq < minActiveTicketSeq || verifiedTicket.iat < opWatermarkMs - DAY_MS) {
                return respond(409, {
                  ok: false,
                  code: 'DUPLICATE_OPERATION',
                  failedOpId: op.opId,
                  error: 'Ticket offline já encerrado em lote anterior.',
                  profile: currentProf
                });
              }
              const usage = ticketUsage[verifiedTicket.jti] || { runs: 0, dur: 0, seq: verifiedTicket.seq, ts: verifiedTicket.iat };
              if (usage.runs + 1 > verifiedTicket.maxRuns || usage.dur + op.durationSec > verifiedTicket.maxDurSec) {
                return respond(422, {
                  ok: false,
                  code: 'OFFLINE_LIMIT_EXCEEDED',
                  failedOpId: op.opId,
                  error: 'Limite máximo de partidas offline por ticket excedido. Conecte-se antes de novas partidas offline.',
                  profile: currentProf
                });
              }
              usage.runs += 1;
              usage.dur = Math.round((usage.dur + op.durationSec) * 100) / 100;
              ticketUsage[verifiedTicket.jti] = usage;
            }

            const runXp = calculateServerRunXp(op);
            currentProf.coins += op.coinsCollected;
            currentProf.xp += runXp;
            currentProf.accountLevel = getAccountLevelFromXp(currentProf.xp);
            currentProf.stats.totalCoins += op.coinsCollected;
            currentProf.stats.totalPlatforms += op.platformsPassed;
            currentProf.stats.totalMortal += op.mortals;
            currentProf.stats.totalSpiral += op.spirals;
            currentProf.stats.totalHearts = (currentProf.stats.totalHearts || 0) + op.heartsCollected;
            currentProf.stats.totalInvertedSurvived += op.invertedSurvived;
            if (op.endReason === 'normal' || op.platformsPassed > 0 || op.coinsCollected > 0) {
              currentProf.stats.runsPlayed += 1;
            }
            currentProf.stats.totalPlayTime = safeNonNegFloat(currentProf.stats.totalPlayTime + op.durationSec, 0);

            if (op.score > currentProf.bestScore) {
              currentProf.bestScore = op.score;
              currentProf.bestPlayer = String(body.name || incomingProf.username || existing.name || 'Jogador').trim().slice(0, 14);
            }
            const runLevel = 1 + Math.floor(op.platformsPassed / 20);
            currentProf.unlockedLevel = Math.max(currentProf.unlockedLevel, Math.min(MAX_SKIN_LEVEL, runLevel));

            // Update server authoritative mission ledger strictly from validated RUN_SUMMARY
            applyRunToServerMissionsLedger(currentProf.missions, op, nowMs, userCreatedAt, verifiedTicket);
            hasNewRun = true;

            recentSet.add(op.opId);
            recentList.push(op.opId);
            digestSet.add(opDigest);
            digestList.push(opDigest);
            ackedOpIds.push(op.opId);
          } else if (op.type === 'SHOP_PURCHASE') {
            if (!ownedSet.has(op.itemId)) {
              if (currentProf.coins < op.price) {
                return respond(422, { ok: false, code: 'INSUFFICIENT_FUNDS', failedOpId: op.opId, error: 'Saldo insuficiente no servidor para concluir a compra.', profile: currentProf });
              }
              currentProf.coins -= op.price;
              ownedSet.add(op.itemId);
            }
            recentSet.add(op.opId);
            recentList.push(op.opId);
            digestSet.add(opDigest);
            digestList.push(opDigest);
            ackedOpIds.push(op.opId);
          } else if (op.type === 'MISSION_CLAIM') {
            // Reject duplicate claimKeys (different opId or already paid) with 409 MISSION_ALREADY_CLAIMED
            if (claimedKeysSet.has(op.claimKey)) {
              return respond(409, {
                ok: false,
                code: 'MISSION_ALREADY_CLAIMED',
                failedOpId: op.opId,
                error: 'Esta recompensa de missão já foi resgatada anteriormente.',
                profile: currentProf
              });
            }

            // Require authoritative proof of completion on the server's mission ledger!
            const ms = currentProf.missions;
            let ledgerCompleted = false;
            let targetEntry = null;
            let pendingIdx = -1;

            if (ms.daily && ms.daily.cycleId === op.cycleId) {
              targetEntry = ms.daily.items.find((it) => it.id === op.missionId);
              ledgerCompleted = Boolean(targetEntry && targetEntry.completed && targetEntry.progress >= targetEntry.target && !targetEntry.claimed);
            } else if (ms.weekly && ms.weekly.cycleId === op.cycleId) {
              targetEntry = ms.weekly.items.find((it) => it.id === op.missionId);
              ledgerCompleted = Boolean(targetEntry && targetEntry.completed && targetEntry.progress >= targetEntry.target && !targetEntry.claimed);
            } else if (Array.isArray(ms.pendingClaims)) {
              pendingIdx = ms.pendingClaims.findIndex((pc) => pc && pc.claimKey === op.claimKey);
              ledgerCompleted = pendingIdx >= 0;
            }

            if (!ledgerCompleted) {
              return respond(422, {
                ok: false,
                code: 'MISSION_NOT_COMPLETED',
                failedOpId: op.opId,
                error: 'Missão ainda não concluída no histórico validado pelo servidor.',
                profile: currentProf
              });
            }

            if (targetEntry) {
              targetEntry.claimed = true;
            } else if (pendingIdx >= 0) {
              ms.pendingClaims.splice(pendingIdx, 1);
            }

            claimedKeysSet.add(op.claimKey);
            currentProf.missions.claimedKeys = Array.from(claimedKeysSet).slice(-600);
            // Always grant authoritative catalog rewards (never trust client xpReward / coinReward!)
            currentProf.xp += op.xpReward;
            currentProf.accountLevel = getAccountLevelFromXp(currentProf.xp);
            currentProf.coins += op.coinReward;
            currentProf.stats.totalCoins += op.coinReward;

            recentSet.add(op.opId);
            recentList.push(op.opId);
            digestSet.add(opDigest);
            digestList.push(opDigest);
            ackedOpIds.push(op.opId);
          }
        }
        currentProf.ownedItems = Array.from(ownedSet);
        currentProf.missions.claimedKeys = Array.from(claimedKeysSet).slice(-600);
        currentProf.missions.provisionalClaims = [];
        currentProf.missions.lastServerUtcMs = nowMs;

        // Rotate offline ticket epoch if runs were processed; bound retained history structures
        if (hasNewRun) {
          ticketSeq += 1;
        }
        const trimmedRecent = recentList.slice(-RECENT_OP_RETRY_CAP);
        let trimmedDigests = digestList;
        if (trimmedDigests.length > OP_DIGEST_HISTORY_CAP) {
          trimmedDigests = trimmedDigests.slice(-OP_DIGEST_HISTORY_CAP);
          opWatermarkMs = Math.max(opWatermarkMs, nowMs);
          minActiveTicketSeq = Math.max(minActiveTicketSeq, ticketSeq - 1);
        }

        // Trim ticketUsage map to recent 25 entries
        const usageKeys = Object.keys(ticketUsage);
        if (usageKeys.length > 25) {
          usageKeys.sort((a, b) => (ticketUsage[a].seq || 0) - (ticketUsage[b].seq || 0));
          for (const oldJti of usageKeys.slice(0, usageKeys.length - 25)) {
            delete ticketUsage[oldJti];
          }
        }

        // Apply safe user preferences (never missions/coins/xp/bestScore/ownedItems!)
        const nextName = String(body.name || incomingProf.username || existing.name || 'Jogador').trim().slice(0, 14) || 'Jogador';
        currentProf.username = nextName;
        if (typeof incomingProf.p2Username === 'string' && incomingProf.p2Username.trim()) {
          currentProf.p2Username = incomingProf.p2Username.trim().slice(0, 14);
        }
        if (incomingProf.seenStory) currentProf.seenStory = true;
        if (typeof incomingProf.muted === 'boolean') currentProf.muted = incomingProf.muted;
        if (Object.prototype.hasOwnProperty.call(incomingProf, 'trickPositions')) {
          currentProf.trickPositions = sanitizeServerTrickPositions(incomingProf.trickPositions);
        }

        if (typeof incomingProf.selectedSkinId === 'string' && SKIN_CATALOG[incomingProf.selectedSkinId]) {
          if (SKIN_CATALOG[incomingProf.selectedSkinId].reqLevel <= currentProf.unlockedLevel) {
            currentProf.selectedSkinId = incomingProf.selectedSkinId;
          }
        }

        if (isPlainObject(incomingProf.equippedItems)) {
          for (const slot of ['head', 'face', 'feet', 'back', 'neck']) {
            if (!Object.prototype.hasOwnProperty.call(incomingProf.equippedItems, slot)) continue;
            const candidate = incomingProf.equippedItems[slot];
            if (candidate === null) {
              currentProf.equippedItems[slot] = null;
            } else if (typeof candidate === 'string' && ownedSet.has(candidate) && SHOP_CATALOG[candidate]?.slot === slot) {
              currentProf.equippedItems[slot] = candidate;
            } else if (slot === 'neck' && candidate === 'glasses_aviator' && ownedSet.has('glasses_aviator')) {
              currentProf.equippedItems.face = 'glasses_aviator';
            } else {
              return respond(422, { ok: false, code: 'INVALID_EQUIP', error: 'Tentativa de equipar item não possuído ou inválido.', profile: currentProf });
            }
          }
        }

        currentProf.updatedAt = nowMs;

        const updatedRecord = {
          ...existing,
          name: nextName,
          createdAt: userCreatedAt,
          ticketSeq,
          opWatermarkMs,
          minActiveTicketSeq,
          processedOpIds: trimmedRecent,
          opDigests: trimmedDigests,
          ticketUsage,
          rateLimit: {
            windowStartMs: inSameWindow ? rl.windowStartMs : nowMs,
            count: nextCount
          },
          profile: currentProf
        };
        if (updatedRecord.passwordKdf) {
          delete updatedRecord.passHash;
        }

        const writeRes = await store.setJSON(userKey, updatedRecord, { onlyIfMatch: entry.etag });
        if (!writeRes || !writeRes.modified) {
          await sleepJitter(attempt);
          continue;
        }

        await updateLeaderboardAtomic(store, email, nextName, currentProf.bestScore);
        const freshTicket = issueOfflineTicket(secret, email, ticketSeq, nowMs);
        return respond(200, {
          ok: true,
          bestScore: currentProf.bestScore,
          ackedOpIds,
          offlineTicket: freshTicket,
          profile: currentProf
        });
      }

      return respond(503, { ok: false, error: 'Conflito temporário de gravação. Seus dados locais estão seguros e serão reenviados.' });
    }

    return respond(404, { ok: false, cloudUnavailable: true });
  } catch (err) {
    return respond(500, { ok: false, error: 'Erro interno no servidor.' });
  }
};

export const config = {
  path: '/api/cloud/*'
};
