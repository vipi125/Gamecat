/**
 * Profile Schema v2, Idempotent v1->v2 Migration, Local Recovery,
 * Lifetime Telemetry Stats, Pending Delta Queue, and Field-by-Field Merge Engine.
 */
window.GameProfile = (() => {
  'use strict';

  const SCHEMA_VERSION = 2;
  const DEFAULT_STORAGE_KEY = 'super_flap_bros_prod_v1';
  const SYNC_QUEUE_PREFIX = 'super_flap_bros_sync_queue_v1';
  const SYNC_QUARANTINE_PREFIX = 'super_flap_bros_sync_quarantine_v1';
  const OFFLINE_TICKET_PREFIX = 'super_flap_bros_ticket_v1';
  const ACTIVE_RUN_PREFIX = 'super_flap_bros_active_run_v1';

  let activeStorageKey = DEFAULT_STORAGE_KEY;
  let activeProfile = null;
  let currentRun = null;
  let eventsBound = false;

  function getCatalogSets() {
    const tex = window.GameTextures || {};
    const skins = Array.isArray(tex.SKINS) ? tex.SKINS : [];
    const items = Array.isArray(tex.SHOP_ITEMS) ? tex.SHOP_ITEMS : [];
    const skinMap = new Map(skins.map((s) => [s.id, s]));
    const itemMap = new Map(items.map((it) => [it.id, it]));
    return { skinMap, itemMap, maxSkinLevel: Math.max(5, skins.length || 5) };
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

  function isPlainObject(obj) {
    return Boolean(obj) && typeof obj === 'object' && !Array.isArray(obj);
  }

  function uniqueStrings(arr, requiredFirst = []) {
    const set = new Set();
    for (const req of requiredFirst) {
      if (typeof req === 'string' && req) set.add(req);
    }
    if (Array.isArray(arr)) {
      for (const item of arr) {
        if (typeof item === 'string' && item.trim()) {
          set.add(item.trim());
        }
      }
    }
    return Array.from(set);
  }

  function generateOpId(prefix = 'op') {
    const rand = Math.random().toString(36).slice(2, 10);
    return `${prefix}_${Date.now().toString(36)}_${rand}`;
  }

  function getDefaultStats() {
    return {
      totalCoins: 0,
      totalPlatforms: 0,
      totalMortal: 0,
      totalSpiral: 0,
      totalHearts: 0,
      totalInvertedSurvived: 0,
      runsPlayed: 0,
      totalPlayTime: 0
    };
  }

  function getDefaultProfile() {
    return {
      schemaVersion: SCHEMA_VERSION,
      username: '',
      p2Username: 'Luigi',
      bestScore: 0,
      bestPlayer: '---',
      unlockedLevel: 1,
      selectedSkinId: 'mario',
      coins: 0,
      ownedItems: ['cap_classic'],
      equippedItems: { head: 'cap_classic', face: null, feet: null, back: null, neck: null },
      seenStory: false,
      muted: false,
      trickPositions: null,
      xp: 0,
      accountLevel: 1,
      stats: getDefaultStats(),
      missions: {},
      achievements: [],
      selectedTitle: 'Viajante',
      charactersOwned: ['tabby_hero'],
      season: {},
      streak: {},
      updatedAt: Date.now()
    };
  }

  function sanitizeOwnedItems(rawOwned) {
    const { itemMap } = getCatalogSets();
    const list = uniqueStrings(rawOwned, ['cap_classic']);
    if (itemMap.size === 0) return list;
    return list.filter((id) => id === 'cap_classic' || itemMap.has(id));
  }

  function sanitizeEquippedItems(rawEquipped, ownedItems) {
    const { itemMap } = getCatalogSets();
    const ownedSet = new Set(ownedItems);
    const eq = isPlainObject(rawEquipped) ? rawEquipped : {};
    const hasExplicitHead = Object.prototype.hasOwnProperty.call(eq, 'head');
    const result = { head: hasExplicitHead ? null : 'cap_classic', face: null, feet: null, back: null, neck: null };

    for (const slot of ['head', 'face', 'feet', 'back', 'neck']) {
      const candidate = eq[slot];
      if (candidate === null) {
        result[slot] = null;
        continue;
      }
      if (typeof candidate === 'string' && ownedSet.has(candidate)) {
        const meta = itemMap.get(candidate);
        if (!meta || meta.slot === slot) {
          result[slot] = candidate;
        }
      }
    }
    // Retrocompatibilidade: contas antigas com glasses_aviator salvo em neck migram automaticamente para face
    if (!result.face && eq.neck === 'glasses_aviator' && ownedSet.has('glasses_aviator')) {
      result.face = 'glasses_aviator';
      if (result.neck === 'glasses_aviator') result.neck = null;
    }
    return result;
  }

  function sanitizeTrickPositions(raw) {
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

  function sanitizeStats(rawStats, legacyCoinsFallback = 0, isMigratingFromV1 = false) {
    const def = getDefaultStats();
    if (!isPlainObject(rawStats)) {
      return {
        ...def,
        totalCoins: isMigratingFromV1 ? safeNonNegInt(legacyCoinsFallback, 0) : 0
      };
    }
    return {
      totalCoins: safeNonNegInt(rawStats.totalCoins, isMigratingFromV1 ? safeNonNegInt(legacyCoinsFallback, 0) : 0),
      totalPlatforms: safeNonNegInt(rawStats.totalPlatforms, 0),
      totalMortal: safeNonNegInt(rawStats.totalMortal, 0),
      totalSpiral: safeNonNegInt(rawStats.totalSpiral, 0),
      totalHearts: safeNonNegInt(rawStats.totalHearts, 0),
      totalInvertedSurvived: safeNonNegInt(rawStats.totalInvertedSurvived, 0),
      runsPlayed: safeNonNegInt(rawStats.runsPlayed, 0),
      totalPlayTime: safeNonNegFloat(rawStats.totalPlayTime, 0)
    };
  }

  /**
   * Idempotent v1 -> v2 migration and schema validator.
   * Preserves all valid fields (including extra custom keys), never zeroes coins/inventory/records,
   * and returns identical output when called multiple times on an already-migrated profile.
   */
  function migrateProfile(input, options = {}) {
    if (!isPlainObject(input)) {
      return getDefaultProfile();
    }

    const { skinMap } = getCatalogSets();
    const isV1 = !input.schemaVersion || Number(input.schemaVersion) < SCHEMA_VERSION;
    const coins = safeNonNegInt(input.coins, 0);
    const bestScore = safeNonNegInt(input.bestScore, 0);
    const unlockedLevel = Math.max(1, safeNonNegInt(input.unlockedLevel, 1));
    const ownedItems = sanitizeOwnedItems(input.ownedItems);
    const equippedItems = sanitizeEquippedItems(input.equippedItems, ownedItems);

    let selectedSkinId = typeof input.selectedSkinId === 'string' && input.selectedSkinId.trim()
      ? input.selectedSkinId.trim()
      : 'mario';
    if (skinMap.size > 0 && !skinMap.has(selectedSkinId)) {
      selectedSkinId = 'mario';
    }

    const username = typeof input.username === 'string'
      ? input.username.trim().slice(0, 14)
      : '';
    const p2Username = typeof input.p2Username === 'string' && input.p2Username.trim()
      ? input.p2Username.trim().slice(0, 14)
      : 'Luigi';
    const bestPlayer = typeof input.bestPlayer === 'string' && input.bestPlayer.trim()
      ? input.bestPlayer.trim().slice(0, 14)
      : (bestScore > 0 && username ? username : '---');

    const existingUpdatedAt = Number(input.updatedAt);
    const validUpdatedAt = Number.isFinite(existingUpdatedAt) && existingUpdatedAt > 946684800000
      ? Math.floor(existingUpdatedAt)
      : (options.now || Date.now());

    const xp = safeNonNegInt(input.xp, 0);
    const gm = window.GameMissions;
    const derivedLevel = (gm && typeof gm.getLevelProgress === 'function')
      ? gm.getLevelProgress(xp).level
      : Math.max(1, safeNonNegInt(input.accountLevel, 1));
    const normalizedMissions = (gm && typeof gm.normalizeMissionsState === 'function')
      ? gm.normalizeMissionsState(input.missions)
      : (isPlainObject(input.missions) ? { ...input.missions } : {});

    return {
      ...input,
      schemaVersion: SCHEMA_VERSION,
      username,
      p2Username,
      bestScore,
      bestPlayer,
      unlockedLevel,
      selectedSkinId,
      coins,
      ownedItems,
      equippedItems,
      seenStory: Boolean(input.seenStory),
      muted: Boolean(input.muted),
      trickPositions: sanitizeTrickPositions(input.trickPositions),
      xp,
      accountLevel: derivedLevel,
      stats: sanitizeStats(input.stats, coins, isV1),
      missions: normalizedMissions,
      achievements: uniqueStrings(input.achievements),
      selectedTitle: typeof input.selectedTitle === 'string' && input.selectedTitle.trim()
        ? input.selectedTitle.trim().slice(0, 32)
        : 'Viajante',
      charactersOwned: uniqueStrings(input.charactersOwned, ['tabby_hero']),
      season: isPlainObject(input.season) ? { ...input.season } : {},
      streak: isPlainObject(input.streak) ? { ...input.streak } : {},
      updatedAt: validUpdatedAt
    };
  }

  // Backup & Recovery Helpers
  function preserveV1RawBackup(key, rawString) {
    if (!rawString || typeof rawString !== 'string') return;
    const backupKey = `${key}_backup_v1`;
    try {
      if (!localStorage.getItem(backupKey)) {
        localStorage.setItem(backupKey, rawString);
      }
    } catch (_) {}
  }

  function writeLastGoodSnapshot(key, profileObj) {
    try {
      localStorage.setItem(`${key}_last_good_v2`, JSON.stringify(profileObj));
    } catch (_) {}
  }

  function safeParseStorageProfile(key) {
    let raw = null;
    try {
      raw = localStorage.getItem(key);
    } catch (_) {
      return null;
    }
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw);
      if (!isPlainObject(parsed)) throw new Error('Formato de perfil inválido');
      if (!parsed.schemaVersion || Number(parsed.schemaVersion) < SCHEMA_VERSION) {
        preserveV1RawBackup(key, raw);
      }
      return migrateProfile(parsed);
    } catch (err) {
      console.warn(`[GameProfile] Falha ao ler "${key}", acionando recuperação de backup:`, err);
      return recoverFromBackups(key);
    }
  }

  function recoverFromBackups(key) {
    const candidates = [`${key}_last_good_v2`, `${key}_backup_v1`];
    for (const bKey of candidates) {
      try {
        const raw = localStorage.getItem(bKey);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (isPlainObject(parsed)) {
          const recovered = migrateProfile(parsed);
          localStorage.setItem(key, JSON.stringify(recovered));
          return recovered;
        }
      } catch (_) {}
    }
    return null;
  }

  // Scoped Sync Queue & Interrupted-Run Checkpoint (per email or guest)
  function getScopeSuffix(email) {
    return email ? email.trim().toLowerCase() : '__guest__';
  }

  function getQueueKey(email) {
    return `${SYNC_QUEUE_PREFIX}:${getScopeSuffix(email)}`;
  }

  function getQuarantineKey(email) {
    return `${SYNC_QUARANTINE_PREFIX}:${getScopeSuffix(email)}`;
  }

  function getTicketKey(email) {
    return `${OFFLINE_TICKET_PREFIX}:${getScopeSuffix(email)}`;
  }

  function getActiveRunKey(email) {
    return `${ACTIVE_RUN_PREFIX}:${getScopeSuffix(email)}`;
  }

  function loadOfflineTicket(email) {
    if (!email) return null;
    try {
      return localStorage.getItem(getTicketKey(email)) || null;
    } catch (_) {
      return null;
    }
  }

  function saveOfflineTicket(email, ticket) {
    if (!email) return;
    try {
      if (!ticket || typeof ticket !== 'string') {
        localStorage.removeItem(getTicketKey(email));
      } else {
        localStorage.setItem(getTicketKey(email), ticket);
      }
    } catch (_) {}
  }

  function loadQuarantine(email) {
    try {
      const raw = localStorage.getItem(getQuarantineKey(email));
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function clearQuarantine(email) {
    try {
      localStorage.removeItem(getQuarantineKey(email));
    } catch (_) {}
  }

  function quarantineSyncOp(email, op, reasonMeta = {}) {
    if (!email || !isPlainObject(op) || !op.opId) return;
    const remaining = loadSyncQueue(email).filter((item) => item.opId !== op.opId);
    saveSyncQueue(email, remaining);

    const q = loadQuarantine(email);
    if (!q.some((entry) => entry && entry.op && entry.op.opId === op.opId)) {
      q.push({
        op,
        status: reasonMeta.status || 422,
        code: reasonMeta.code || 'REJECTED',
        error: reasonMeta.error || 'Operação rejeitada pelo servidor.',
        quarantinedAt: Date.now()
      });
    }
    try {
      localStorage.setItem(getQuarantineKey(email), JSON.stringify(q.slice(-50)));
    } catch (_) {}
  }

  function loadSyncQueue(email) {
    try {
      const raw = localStorage.getItem(getQueueKey(email));
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveSyncQueue(email, queue) {
    try {
      const trimmed = Array.isArray(queue) ? queue.slice(-80) : [];
      if (trimmed.length === 0) {
        localStorage.removeItem(getQueueKey(email));
      } else {
        localStorage.setItem(getQueueKey(email), JSON.stringify(trimmed));
      }
    } catch (_) {}
  }

  function enqueueSyncOp(op, emailOverride = null) {
    const auth = window.GameAuth;
    const sess = auth ? auth.getCurrentSession() : null;
    const email = emailOverride || (sess && sess.email) || null;
    if (!email || !isPlainObject(op) || !op.opId) return;

    const queue = loadSyncQueue(email);
    if (queue.some((item) => item.opId === op.opId)) return; // Idempotent deduplication
    if (op.type === 'RUN_SUMMARY' && !op.ticket) {
      const tkt = loadOfflineTicket(email);
      if (tkt) op.ticket = tkt;
    }
    queue.push(op);
    saveSyncQueue(email, queue);
  }

  function acknowledgeSyncedOps(email, ackedIds = []) {
    if (!email || !Array.isArray(ackedIds) || ackedIds.length === 0) return;
    const ackSet = new Set(ackedIds);
    const remaining = loadSyncQueue(email).filter((op) => !ackSet.has(op.opId));
    saveSyncQueue(email, remaining);
  }

  function saveActiveRunCheckpoint(runObj, email = null) {
    try {
      const key = getActiveRunKey(email);
      if (!runObj) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(runObj));
    } catch (_) {}
  }

  function recoverInterruptedRunIfAny(email, targetProfile = null) {
    if (!email) return;
    const key = getActiveRunKey(email);
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      localStorage.removeItem(key);
      const savedRun = JSON.parse(raw);
      if (!isPlainObject(savedRun) || !savedRun.opId) return;

      const coins = safeNonNegInt(savedRun.coinsCollected, 0);
      const plats = safeNonNegInt(savedRun.platformsPassed, 0);
      const mortals = safeNonNegInt(savedRun.mortals, 0);
      const spirals = safeNonNegInt(savedRun.spirals, 0);
      const hearts = safeNonNegInt(savedRun.heartsCollected, 0);
      const inv = safeNonNegInt(savedRun.invertedSurvived, 0);
      const playSec = safeNonNegFloat(savedRun.durationSec, 0);

      if (coins > 0 || plats > 0 || mortals > 0 || spirals > 0 || hearts > 0 || inv > 0) {
        // Ensure plausible minimum duration if tab closed right after collecting a coin
        const effectiveDuration = Math.max(playSec, Math.max(1.2, plats * 0.55, coins * 0.55));
        const profileToCredit = targetProfile || activeProfile;
        const gm = window.GameMissions;
        if (gm && typeof gm.calculateRunXp === 'function' && profileToCredit) {
          const xpInfo = gm.calculateRunXp({
            endReason: 'interrupted',
            platformsPassed: plats,
            coinsCollected: coins,
            mortals,
            spirals,
            invertedSurvived: inv
          });
          if (xpInfo.totalRunXp > 0) {
            profileToCredit.xp = safeNonNegInt(profileToCredit.xp, 0) + xpInfo.totalRunXp;
            profileToCredit.accountLevel = gm.getLevelProgress(profileToCredit.xp).level;
          }
        }
        const recOp = {
          type: 'RUN_SUMMARY',
          opId: savedRun.opId,
          endReason: 'interrupted',
          interrupted: true,
          durationSec: Math.round(effectiveDuration * 100) / 100,
          platformsPassed: plats,
          coinsCollected: coins,
          score: safeNonNegInt(savedRun.score, plats + coins * 2),
          mortals,
          spirals,
          heartsCollected: hearts,
          invertedSurvived: inv,
          timestamp: savedRun.updatedAt || Date.now(),
          ticket: savedRun.ticket || loadOfflineTicket(email) || null
        };
        
        enqueueSyncOp(recOp, email);
      }
    } catch (_) {}
  }

  function mergeMissionsObjects(localMissions, remoteMissions, options = {}) {
    const gm = window.GameMissions;
    if (!gm || typeof gm.normalizeMissionsState !== 'function') {
      return { ...(isPlainObject(remoteMissions) ? remoteMissions : {}), ...(isPlainObject(localMissions) ? localMissions : {}) };
    }
    const loc = gm.normalizeMissionsState(localMissions);
    const rem = gm.normalizeMissionsState(remoteMissions);
    const isAuthServer = Boolean(options.authoritativeServer);
    const pendingOps = Array.isArray(options.pendingOps) ? options.pendingOps : [];

    // When authoritativeServer === true, server claimedKeys is canonical (prevents client claim tampering & enables clean 422 rollback!)
    const claimedKeys = isAuthServer
      ? uniqueStrings(rem.claimedKeys || [])
      : uniqueStrings([...(rem.claimedKeys || []), ...(loc.claimedKeys || [])]);
    const claimedSet = new Set(claimedKeys);

    // Provisional claims remain marked ONLY while their MISSION_CLAIM op is still queued locally and unconfirmed
    const queuedClaimKeys = new Set(
      pendingOps.filter((op) => op && op.type === 'MISSION_CLAIM' && op.claimKey).map((op) => String(op.claimKey))
    );
    const provisionalClaims = isAuthServer
      ? uniqueStrings((loc.provisionalClaims || []).filter((ck) => queuedClaimKeys.has(ck) && !claimedSet.has(ck)))
      : uniqueStrings((loc.provisionalClaims || []).filter((ck) => !claimedSet.has(ck)));

    const pendingMap = new Map();
    if (isAuthServer) {
      for (const pc of (rem.pendingClaims || [])) {
        if (pc && pc.claimKey && !claimedSet.has(pc.claimKey)) pendingMap.set(pc.claimKey, pc);
      }
    } else {
      for (const pc of [...(rem.pendingClaims || []), ...(loc.pendingClaims || [])]) {
        if (pc && pc.claimKey && !claimedSet.has(pc.claimKey)) pendingMap.set(pc.claimKey, pc);
      }
    }

    const hasPendingRuns = pendingOps.some((op) => op && op.type === 'RUN_SUMMARY');
    const provisionalSet = new Set(provisionalClaims);

    const mergeBucket = (locB, remB) => {
      if (locB && remB && locB.cycleId === remB.cycleId) {
        const locById = new Map((locB.items || []).map((i) => [i.id, i]));
        const remById = new Map((remB.items || []).map((i) => [i.id, i]));
        const sourceItems = isAuthServer ? (remB.items || []) : (locB.items || []);
        return {
          cycleId: remB.cycleId,
          items: sourceItems.map((baseItem) => {
            const li = locById.get(baseItem.id) || baseItem;
            const ri = remById.get(baseItem.id) || baseItem;
            const ck = `${remB.cycleId}:${baseItem.id}`;
            const isClaimed = claimedSet.has(ck) || Boolean(ri && ri.claimed);
            const isProv = !isClaimed && provisionalSet.has(ck);
            // If syncing cleanly with no pending runs, authoritative server wins (fixes regression & blocks tampered cache!)
            const prog = isClaimed
              ? baseItem.target
              : (isAuthServer && !hasPendingRuns)
                ? Math.min(baseItem.target, ri.progress || 0)
                : Math.min(baseItem.target, Math.max(li.progress || 0, ri.progress || 0));
            const isDone = isClaimed || isProv || ((isAuthServer && !hasPendingRuns) ? Boolean(ri.completed) : Boolean(li.completed || ri.completed)) || prog >= baseItem.target;
            return {
              id: baseItem.id,
              progress: isDone ? baseItem.target : prog,
              target: baseItem.target,
              completed: isDone,
              claimed: isClaimed || isProv
            };
          })
        };
      }
      if (isAuthServer) return remB;
      return (loc.lastServerUtcMs >= rem.lastServerUtcMs) ? locB : remB;
    };

    return gm.normalizeMissionsState({
      daily: mergeBucket(loc.daily, rem.daily),
      weekly: mergeBucket(loc.weekly, rem.weekly),
      pendingClaims: Array.from(pendingMap.values()),
      claimedKeys,
      provisionalClaims,
      lastServerUtcMs: Math.max(Number(loc.lastServerUtcMs) || 0, Number(rem.lastServerUtcMs) || 0)
    });
  }

  /**
   * Controlled, field-by-field merge between Local and Remote profiles.
   * NEVER sums full coin wallets indiscriminately and NEVER trusts raw timestamps blindly to wipe progress.
   */
  function mergeProfiles(localInput, remoteInput, options = {}) {
    const local = migrateProfile(localInput);
    const remote = migrateProfile(remoteInput);
    const pendingOps = Array.isArray(options.pendingOps) ? options.pendingOps : [];
    const preferLocalPrefs = Boolean(options.preferLocalPrefs) || (local.updatedAt > remote.updatedAt);
    const gm = window.GameMissions;

    // 1. Monotonic High-Water Marks
    const bestScore = Math.max(local.bestScore, remote.bestScore);
    const bestPlayer = bestScore === remote.bestScore && remote.bestScore >= local.bestScore
      ? (remote.bestPlayer !== '---' ? remote.bestPlayer : local.bestPlayer)
      : (local.bestPlayer !== '---' ? local.bestPlayer : remote.bestPlayer);
    const unlockedLevel = Math.max(local.unlockedLevel, remote.unlockedLevel);
    const seenStory = Boolean(local.seenStory || remote.seenStory);

    // 2. Set Unions for permanent inventories & unlocks
    const ownedItems = sanitizeOwnedItems([...remote.ownedItems, ...local.ownedItems]);
    const charactersOwned = uniqueStrings([...remote.charactersOwned, ...local.charactersOwned], ['tabby_hero']);
    const achievements = uniqueStrings([...remote.achievements, ...local.achievements]);

    // 3. Explicit Coin Wallet & Permanent XP Resolution (no blind summation!)
    let pendingCoinDelta = 0;
    let pendingXpDelta = 0;
    const remoteOwnedSet = new Set(remote.ownedItems);
    const remoteClaimedSet = new Set(
      (remote.missions && Array.isArray(remote.missions.claimedKeys)) ? remote.missions.claimedKeys : []
    );

    for (const op of pendingOps) {
      if (op.type === 'RUN_SUMMARY') {
        pendingCoinDelta += safeNonNegInt(op.coinsCollected, 0);
        if (gm && typeof gm.calculateRunXp === 'function') {
          pendingXpDelta += gm.calculateRunXp(op).totalRunXp;
        }
      } else if (op.type === 'SHOP_PURCHASE' && !remoteOwnedSet.has(op.itemId)) {
        pendingCoinDelta -= safeNonNegInt(op.price, 0);
      } else if (op.type === 'MISSION_CLAIM' && !remoteClaimedSet.has(op.claimKey)) {
        pendingCoinDelta += safeNonNegInt(op.coinReward, 0);
        pendingXpDelta += safeNonNegInt(op.xpReward, 0);
      }
    }

    let coins;
    let xp;
    if (options.authoritativeServer) {
      coins = Math.max(0, remote.coins + pendingCoinDelta);
      xp = Math.max(0, remote.xp + pendingXpDelta);
    } else {
      const bothV1 = (!localInput || !localInput.schemaVersion) && (!remoteInput || !remoteInput.schemaVersion);
      if (bothV1) {
        coins = Math.max(local.coins, remote.coins);
      } else {
        coins = local.updatedAt >= remote.updatedAt ? local.coins : remote.coins;
      }
      xp = Math.max(local.xp, remote.xp);
    }

    const accountLevel = (gm && typeof gm.getLevelProgress === 'function')
      ? gm.getLevelProgress(xp).level
      : Math.max(local.accountLevel, remote.accountLevel);
    const mergedMissions = mergeMissionsObjects(local.missions, remote.missions, options);

    // 4. Lifetime Stats Resolution
    const stats = {
      totalCoins: Math.max(local.stats.totalCoins, remote.stats.totalCoins, coins),
      totalPlatforms: Math.max(local.stats.totalPlatforms, remote.stats.totalPlatforms),
      totalMortal: Math.max(local.stats.totalMortal, remote.stats.totalMortal),
      totalSpiral: Math.max(local.stats.totalSpiral, remote.stats.totalSpiral),
      totalHearts: Math.max(local.stats.totalHearts || 0, remote.stats.totalHearts || 0),
      totalInvertedSurvived: Math.max(local.stats.totalInvertedSurvived, remote.stats.totalInvertedSurvived),
      runsPlayed: Math.max(local.stats.runsPlayed, remote.stats.runsPlayed),
      totalPlayTime: Math.max(local.stats.totalPlayTime, remote.stats.totalPlayTime)
    };

    // 5. User Preferences (validated against merged ownership)
    const prefSource = preferLocalPrefs ? local : remote;
    const fallbackSource = preferLocalPrefs ? remote : local;
    const equippedItems = sanitizeEquippedItems(prefSource.equippedItems, ownedItems);
    const { skinMap } = getCatalogSets();
    let selectedSkinId = prefSource.selectedSkinId || fallbackSource.selectedSkinId || 'mario';
    const skinMeta = skinMap.get(selectedSkinId);
    if (skinMeta && skinMeta.reqLevel > unlockedLevel) {
      selectedSkinId = 'mario';
    }

    return migrateProfile({
      ...remote,
      ...prefSource,
      schemaVersion: SCHEMA_VERSION,
      username: prefSource.username || fallbackSource.username || '',
      p2Username: prefSource.p2Username || fallbackSource.p2Username || 'Luigi',
      bestScore,
      bestPlayer,
      unlockedLevel,
      selectedSkinId,
      coins,
      ownedItems,
      equippedItems,
      seenStory,
      muted: prefSource.muted,
      trickPositions: Object.prototype.hasOwnProperty.call(prefSource, 'trickPositions')
        ? sanitizeTrickPositions(prefSource.trickPositions)
        : sanitizeTrickPositions(fallbackSource.trickPositions),
      xp,
      accountLevel,
      stats,
      missions: mergedMissions,
      achievements,
      selectedTitle: prefSource.selectedTitle || fallbackSource.selectedTitle || 'Viajante',
      charactersOwned,
      season: { ...remote.season, ...prefSource.season },
      streak: { ...remote.streak, ...prefSource.streak },
      updatedAt: Math.max(local.updatedAt, remote.updatedAt, Date.now())
    });
  }

  /**
   * Atomically updates activeProfile, STORAGE_KEY, last-good shadow backup,
   * AND the active account's local database record so mid-run progress is never lost on tab close.
   */
  function saveLocal(profileInput, options = {}) {
    const auth = window.GameAuth;
    const sess = auth ? auth.getCurrentSession() : null;
    const email = (sess && sess.email) ? sess.email.toLowerCase() : null;

    const normalized = migrateProfile({
      ...profileInput,
      _ownerEmail: email || (profileInput && profileInput._ownerEmail) || null,
      updatedAt: options.preserveTimestamp && profileInput && profileInput.updatedAt
        ? profileInput.updatedAt
        : Date.now()
    });

    if (activeProfile && typeof activeProfile === 'object') {
      Object.assign(activeProfile, normalized);
    } else {
      activeProfile = normalized;
    }

    try {
      localStorage.setItem(activeStorageKey, JSON.stringify(activeProfile));
      writeLastGoodSnapshot(activeStorageKey, activeProfile);
    } catch (_) {}

    if (email && auth && typeof auth.saveLocalProfileImmediate === 'function') {
      auth.saveLocalProfileImmediate(email, activeProfile);
    }

    return activeProfile;
  }

  function recordShopPurchase(itemId, price) {
    if (!itemId) return;
    enqueueSyncOp({
      type: 'SHOP_PURCHASE',
      opId: generateOpId('buy'),
      itemId: String(itemId),
      price: safeNonNegInt(price, 0),
      timestamp: Date.now()
    });
  }

  function bindGameplayTelemetry() {
    const Bus = window.GameEvents;
    if (!Bus || eventsBound) return;
    eventsBound = true;
    const E = Bus.EVENTS;

    Bus.on(E.RUN_STARTED, () => {
      const auth = window.GameAuth;
      const sess = auth ? auth.getCurrentSession() : null;
      const email = sess && sess.email ? sess.email.toLowerCase() : null;

      if (activeProfile) {
        activeProfile.stats.runsPlayed = safeNonNegInt(activeProfile.stats.runsPlayed, 0) + 1;
        saveLocal(activeProfile);
      }

      currentRun = {
        opId: generateOpId('run'),
        email,
        durationSec: 0,
        platformsPassed: 0,
        coinsCollected: 0,
        score: 0,
        mortals: 0,
        spirals: 0,
        heartsCollected: 0,
        invertedSurvived: 0,
        devUsed: false,
        ticket: email ? loadOfflineTicket(email) : null,
        updatedAt: Date.now()
      };
      saveActiveRunCheckpoint(currentRun, email);
    });

    Bus.on(E.COIN_COLLECTED, (payload) => {
      if (payload && payload.playerIndex !== undefined && payload.playerIndex !== 0) return;
      const amt = Math.max(1, safeNonNegInt(payload && payload.amount, 1));
      if (activeProfile) {
        activeProfile.stats.totalCoins = safeNonNegInt(activeProfile.stats.totalCoins, 0) + amt;
        if (payload && Number.isFinite(Number(payload.walletCoins))) {
          activeProfile.coins = safeNonNegInt(payload.walletCoins, activeProfile.coins);
        }
        saveLocal(activeProfile);
      }
      if (currentRun) {
        currentRun.coinsCollected += amt;
        if (payload && Number.isFinite(Number(payload.score))) {
          currentRun.score = Math.max(currentRun.score, safeNonNegInt(payload.score, 0));
        }
        currentRun.updatedAt = Date.now();
        saveActiveRunCheckpoint(currentRun, currentRun.email);
      }
    });

    Bus.on(E.PLATFORM_LANDED, (payload) => {
      if (payload && payload.playerIndex !== undefined && payload.playerIndex !== 0) return;
      if (activeProfile) {
        activeProfile.stats.totalPlatforms = safeNonNegInt(activeProfile.stats.totalPlatforms, 0) + 1;
      }
      if (currentRun) {
        currentRun.platformsPassed += 1;
        if (payload && Number.isFinite(Number(payload.score))) {
          currentRun.score = Math.max(currentRun.score, safeNonNegInt(payload.score, 0));
        }
        currentRun.updatedAt = Date.now();
        saveActiveRunCheckpoint(currentRun, currentRun.email);
      }
    });

    Bus.on(E.MORTAL_PERFORMED, (payload) => {
      if (payload && payload.playerIndex !== undefined && payload.playerIndex !== 0) return;
      if (activeProfile) {
        activeProfile.stats.totalMortal = safeNonNegInt(activeProfile.stats.totalMortal, 0) + 1;
      }
      if (currentRun) {
        currentRun.mortals += 1;
        currentRun.updatedAt = Date.now();
      }
    });

    Bus.on(E.SPIRAL_PERFORMED, (payload) => {
      if (payload && payload.playerIndex !== undefined && payload.playerIndex !== 0) return;
      if (activeProfile) {
        activeProfile.stats.totalSpiral = safeNonNegInt(activeProfile.stats.totalSpiral, 0) + 1;
      }
      if (currentRun) {
        currentRun.spirals += 1;
        currentRun.updatedAt = Date.now();
      }
    });

    Bus.on(E.HEART_COLLECTED, (payload) => {
      if (payload && payload.playerIndex !== undefined && payload.playerIndex !== 0) return;
      if (activeProfile) {
        activeProfile.stats.totalHearts = safeNonNegInt(activeProfile.stats.totalHearts, 0) + 1;
        saveLocal(activeProfile);
      }
      if (currentRun) {
        currentRun.heartsCollected += 1;
        if (payload && Number.isFinite(Number(payload.score))) {
          currentRun.score = Math.max(currentRun.score, safeNonNegInt(payload.score, 0));
        }
        currentRun.updatedAt = Date.now();
        saveActiveRunCheckpoint(currentRun, currentRun.email);
      }
    });

    Bus.on(E.INVERTED_ENDED, (payload) => {
      if (payload && (payload.survived === false || payload.p1Alive === false)) return;
      if (activeProfile) {
        activeProfile.stats.totalInvertedSurvived = safeNonNegInt(activeProfile.stats.totalInvertedSurvived, 0) + 1;
        saveLocal(activeProfile);
      }
      if (currentRun) {
        currentRun.invertedSurvived += 1;
        currentRun.updatedAt = Date.now();
        saveActiveRunCheckpoint(currentRun, currentRun.email);
      }
    });

    Bus.on(E.RUN_ENDED, (payload) => {
      const dur = safeNonNegFloat(payload && payload.durationSec, currentRun ? currentRun.durationSec : 0);
      if (activeProfile) {
        activeProfile.stats.totalPlayTime = safeNonNegFloat(activeProfile.stats.totalPlayTime + dur, 0);
        saveLocal(activeProfile);
      }

      const auth = window.GameAuth;
      const sess = auth ? auth.getCurrentSession() : null;
      const email = (currentRun && currentRun.email) || (sess && sess.email ? sess.email.toLowerCase() : null);

      if (currentRun) {
        const endReason = (payload && (payload.endReason === 'abandoned' || payload.endReason === 'interrupted'))
          ? payload.endReason
          : 'normal';
        const p1Score = safeNonNegInt(payload && payload.p1Score !== undefined ? payload.p1Score : (payload && payload.topRunScore), currentRun.score);
        const plats = Math.max(
          currentRun.platformsPassed,
          safeNonNegInt(payload && payload.p1PlatformsPassed !== undefined ? payload.p1PlatformsPassed : (payload && payload.platformsPassed), 0)
        );
        const coins = Math.max(
          currentRun.coinsCollected,
          safeNonNegInt(payload && payload.p1CoinsCollected !== undefined ? payload.p1CoinsCollected : (payload && payload.coinsCollected), 0)
        );
        const hearts = Math.max(
          currentRun.heartsCollected,
          safeNonNegInt(payload && payload.p1HeartsCollected !== undefined ? payload.p1HeartsCollected : 0, 0)
        );

        const hasMeaningfulProgress = endReason === 'normal' || plats > 0 || coins > 0 || currentRun.mortals > 0 || currentRun.spirals > 0 || hearts > 0 || currentRun.invertedSurvived > 0;
        if (hasMeaningfulProgress) {
          const runOp = {
            type: 'RUN_SUMMARY',
            opId: currentRun.opId,
            endReason,
            durationSec: Math.max(0.2, dur),
            platformsPassed: plats,
            coinsCollected: coins,
            score: p1Score,
            mortals: currentRun.mortals,
            spirals: currentRun.spirals,
            heartsCollected: hearts,
            invertedSurvived: currentRun.invertedSurvived,
            timestamp: Date.now(),
            ticket: currentRun.ticket || (email ? loadOfflineTicket(email) : null) || null
          };
          
          enqueueSyncOp(runOp, email);
        }

        saveActiveRunCheckpoint(null, email);
        currentRun = null;
      }
    });
  }

  

  function updateActiveRunDuration(durationSec) {
    if (!currentRun) return;
    currentRun.durationSec = safeNonNegFloat(durationSec, currentRun.durationSec);
  }

  function init(options = {}) {
    if (options.storageKey) {
      activeStorageKey = options.storageKey;
    }
    bindGameplayTelemetry();
    if (window.GameMissions && typeof window.GameMissions.bindGameplayEvents === 'function') {
      window.GameMissions.bindGameplayEvents();
    }

    const auth = window.GameAuth;
    const sess = auth ? auth.getCurrentSession() : null;
    const email = sess && sess.email ? sess.email.toLowerCase() : null;

    const storageProf = safeParseStorageProfile(activeStorageKey);
    let accountProf = null;
    if (email && auth && typeof auth.getLocalProfile === 'function') {
      const rawAcc = auth.getLocalProfile(email);
      if (rawAcc) accountProf = migrateProfile(rawAcc);
    }

    let resolved;
    if (email && accountProf && storageProf) {
      // Rescue mid-run coins from legacy STORAGE_KEY if it belonged to this logged-in user
      const sameOwner = !storageProf._ownerEmail ||
        storageProf._ownerEmail === email ||
        (storageProf.username && accountProf.username && storageProf.username === accountProf.username);
      if (sameOwner) {
        resolved = mergeProfiles(storageProf, accountProf, {
          authoritativeServer: false,
          preferLocalPrefs: true
        });
      } else {
        resolved = accountProf;
      }
    } else if (email && accountProf) {
      resolved = accountProf;
    } else if (storageProf && (!email || !storageProf._ownerEmail || storageProf._ownerEmail === email)) {
      resolved = storageProf;
    } else {
      resolved = getDefaultProfile();
    }

    if (email && !resolved.username && sess.name) {
      resolved.username = String(sess.name).trim().slice(0, 14);
    }

    // Recover any interrupted active run AFTER resolved exists so offline startup XP updates immediately!
    if (email) {
      recoverInterruptedRunIfAny(email, resolved);
    }

    return saveLocal(resolved, { preserveTimestamp: true });
  }

  // Ensure active run checkpoint & local profile are flushed if user hides/closes tab mid-run
  if (typeof window !== 'undefined') {
    const handlePageExit = () => {
      if (activeProfile) {
        saveLocal(activeProfile, { preserveTimestamp: true });
      }
      if (currentRun) {
        saveActiveRunCheckpoint(currentRun, currentRun.email);
      }
    };
    window.addEventListener('pagehide', handlePageExit);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        handlePageExit();
      }
    });
  }

  let devExportObj = {};
  

  return Object.freeze({
    SCHEMA_VERSION,
    init,
    getDefaultProfile,
    getDefaultStats,
    migrateProfile,
    mergeProfiles,
    saveLocal,
    recordShopPurchase,
    updateActiveRunDuration,
    loadSyncQueue,
    enqueueSyncOp,
    acknowledgeSyncedOps,
    loadQuarantine,
    clearQuarantine,
    quarantineSyncOp,
    loadOfflineTicket,
    saveOfflineTicket,
    recoverInterruptedRunIfAny,
    ...devExportObj,
    getActiveProfile: () => activeProfile
  });
})();
