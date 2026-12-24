/**
 * Multi-user Email/Password Authentication, Signed Session Management,
 * Resilient Delta Sync Queue, and Global/Local Ranking Service.
 */
window.GameAuth = (() => {
  'use strict';

  const SESSION_KEY = 'super_flap_bros_session_v1';
  const LOCAL_DB_KEY = 'super_flap_bros_accounts_v1';
  let syncInFlight = null;

  // Standard FIPS 180-4 pure-JS SHA-256 fallback (ensures identical 64-hex hash even on plain HTTP LAN)
  function sha256PureJs(asciiStr) {
    const utf8 = unescape(encodeURIComponent(asciiStr));
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const l = utf8.length * 8;
    const words = [];
    for (let i = 0; i < utf8.length; i++) {
      words[i >> 2] |= (utf8.charCodeAt(i) & 0xff) << (24 - (i % 4) * 8);
    }
    words[l >> 5] |= 0x80 << (24 - (l % 32));
    words[(((l + 64) >> 9) << 4) + 15] = l;

    const W = new Array(64);
    const rotr = (n, x) => (x >>> n) | (x << (32 - n));

    for (let i = 0; i < words.length; i += 16) {
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        if (t < 16) {
          W[t] = words[i + t] | 0;
        } else {
          const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
          const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
          W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
        }
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[t] + W[t]) | 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) | 0;

        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
  }

  // Legacy 16-hex FNV hash reader (used ONLY to upgrade pre-Phase-1 local non-HTTPS accounts seamlessly)
  function legacyFnvHash(email, password) {
    const salted = `sfb_v1:${email.trim().toLowerCase()}:${password}`;
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < salted.length; i++) {
      const ch = salted.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }

  async function hashPassword(email, password) {
    const salted = `sfb_v1:${email.trim().toLowerCase()}:${password}`;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const buf = new TextEncoder().encode(salted);
        const digest = await window.crypto.subtle.digest('SHA-256', buf);
        return Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      } catch (_) {}
    }
    return sha256PureJs(salted);
  }

  function generateLocalSessionToken() {
    const bytes = new Uint8Array(24);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    return `local1.${hex}`;
  }

  function loadLocalDB() {
    try {
      const raw = localStorage.getItem(LOCAL_DB_KEY);
      if (!raw) return { users: {} };
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed.users === 'object' ? parsed : { users: {} };
    } catch (_) {
      try {
        const backupRaw = localStorage.getItem(`${LOCAL_DB_KEY}_backup`);
        if (backupRaw) {
          const parsedBak = JSON.parse(backupRaw);
          if (parsedBak && typeof parsedBak.users === 'object') return parsedBak;
        }
      } catch (_) {}
      return { users: {} };
    }
  }

  function saveLocalDB(db) {
    try {
      const serialized = JSON.stringify(db);
      localStorage.setItem(LOCAL_DB_KEY, serialized);
      localStorage.setItem(`${LOCAL_DB_KEY}_backup`, serialized);
    } catch (_) {}
  }

  function getCurrentSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const sess = JSON.parse(raw);
      if (!sess || !sess.email) return null;
      return sess;
    } catch (_) {
      return null;
    }
  }

  function saveSession(sess) {
    try {
      if (!sess) localStorage.removeItem(SESSION_KEY);
      else localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    } catch (_) {}
  }

  function normalizeWithProfileModule(prof) {
    const P = window.GameProfile;
    return P && typeof P.migrateProfile === 'function' ? P.migrateProfile(prof) : (prof || {});
  }

  /**
   * Immediately persists the profile inside the user's local account record
   * so mid-run coin pickups and unlocks survive unexpected tab closures.
   */
  function saveLocalProfileImmediate(email, profile) {
    if (!email || !profile) return;
    const cleanEmail = email.trim().toLowerCase();
    const db = loadLocalDB();
    const cleanProf = normalizeWithProfileModule(profile);
    const cleanName = (cleanProf.username || (db.users[cleanEmail] && db.users[cleanEmail].name) || 'Jogador')
      .trim().slice(0, 14) || 'Jogador';

    if (!db.users[cleanEmail]) {
      db.users[cleanEmail] = {
        email: cleanEmail,
        name: cleanName,
        profile: cleanProf
      };
    } else {
      db.users[cleanEmail].name = cleanName;
      db.users[cleanEmail].profile = cleanProf;
    }
    saveLocalDB(db);
  }

  async function cloudFetch(path, payload = null, method = 'GET', extraHeaders = {}) {
    const controller = window.AbortController ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 3800) : null;
    try {
      const headers = { 'Content-Type': 'application/json', ...extraHeaders };
      const opts = { method, headers };
      if (controller) opts.signal = controller.signal;
      if (payload !== null) opts.body = JSON.stringify(payload);

      const res = await fetch(`/api/cloud/${path}`, opts);
      if (timer) clearTimeout(timer);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        return { cloudUnavailable: true };
      }
      const data = await res.json();
      if (res.status === 404 && data && data.cloudUnavailable) {
        return { cloudUnavailable: true };
      }
      if (data && Number.isFinite(Number(data.serverNowMs)) && window.GameMissions && typeof window.GameMissions.syncServerClock === 'function') {
        window.GameMissions.syncServerClock(Number(data.serverNowMs));
      }
      return { status: res.status, ok: res.ok, data };
    } catch (_) {
      if (timer) clearTimeout(timer);
      return { cloudUnavailable: true };
    }
  }

  function validateCredentials(email, password, requireName = false, name = '') {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim();
    if (requireName && cleanName.length < 2) {
      return { ok: false, error: 'Escolha um apelido com pelo menos 2 letras.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Digite um endereço de e-mail válido.' };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'A senha precisa ter pelo menos 6 caracteres.' };
    }
    return { ok: true, cleanEmail, cleanName };
  }

  async function register(name, email, password, defaultProfile = {}) {
    const check = validateCredentials(email, password, true, name);
    if (!check.ok) return check;

    const passHash = await hashPassword(check.cleanEmail, password);
    const initialProfile = normalizeWithProfileModule({
      ...defaultProfile,
      username: check.cleanName,
      coins: 0,
      bestScore: 0,
      unlockedLevel: 1
    });

    const cloud = await cloudFetch('register', {
      name: check.cleanName,
      email: check.cleanEmail,
      passHash,
      profile: initialProfile
    }, 'POST');

    if (!cloud.cloudUnavailable) {
      if (!cloud.ok || !cloud.data || !cloud.data.ok) {
        return { ok: false, error: (cloud.data && cloud.data.error) || 'Não foi possível criar a conta.' };
      }
      const user = cloud.data.user;
      const serverProfile = normalizeWithProfileModule(cloud.data.profile || initialProfile);
      const P = window.GameProfile;
      if (cloud.data.offlineTicket && P && typeof P.saveOfflineTicket === 'function') {
        P.saveOfflineTicket(check.cleanEmail, cloud.data.offlineTicket);
      }

      const db = loadLocalDB();
      db.users[check.cleanEmail] = {
        email: check.cleanEmail,
        name: user.name,
        localVerifier: sha256PureJs(`local_v2:${check.cleanEmail}:${passHash}`),
        profile: serverProfile
      };
      saveLocalDB(db);
      saveSession({
        email: check.cleanEmail,
        name: user.name,
        token: cloud.data.token,
        expiresAt: cloud.data.expiresAt || (Date.now() + 14 * 86400000),
        mode: 'online',
        authExpired: false
      });
      return { ok: true, mode: 'online', user, profile: serverProfile };
    }

    // Local Offline Multi-Account Fallback (never uses passHash as session token)
    const db = loadLocalDB();
    if (db.users[check.cleanEmail] && db.users[check.cleanEmail].localVerifier) {
      return { ok: false, error: 'Este e-mail já está cadastrado. Use a aba ENTRAR.' };
    }
    db.users[check.cleanEmail] = {
      email: check.cleanEmail,
      name: check.cleanName,
      localVerifier: sha256PureJs(`local_v2:${check.cleanEmail}:${passHash}`),
      profile: initialProfile
    };
    saveLocalDB(db);
    const user = { email: check.cleanEmail, name: check.cleanName };
    saveSession({
      email: check.cleanEmail,
      name: check.cleanName,
      token: generateLocalSessionToken(),
      expiresAt: Date.now() + 30 * 86400000,
      mode: 'local',
      authExpired: false
    });
    return { ok: true, mode: 'local', user, profile: initialProfile };
  }

  async function login(email, password) {
    const check = validateCredentials(email, password, false);
    if (!check.ok) return check;

    const passHash = await hashPassword(check.cleanEmail, password);
    const P = window.GameProfile;

    if (P && typeof P.recoverInterruptedRunIfAny === 'function') {
      P.recoverInterruptedRunIfAny(check.cleanEmail);
    }

    const dbBefore = loadLocalDB();
    const localExisting = dbBefore.users[check.cleanEmail]
      ? normalizeWithProfileModule(dbBefore.users[check.cleanEmail].profile)
      : null;

    const cloud = await cloudFetch('login', {
      email: check.cleanEmail,
      passHash
    }, 'POST');

    if (!cloud.cloudUnavailable) {
      if (!cloud.ok || !cloud.data || !cloud.data.ok) {
        return { ok: false, error: (cloud.data && cloud.data.error) || 'E-mail ou senha incorretos.' };
      }
      const user = cloud.data.user;
      if (cloud.data.offlineTicket && P && typeof P.saveOfflineTicket === 'function') {
        P.saveOfflineTicket(check.cleanEmail, cloud.data.offlineTicket);
      }
      const remoteProfile = normalizeWithProfileModule(cloud.data.profile || {});
      const pendingOps = P && typeof P.loadSyncQueue === 'function' ? P.loadSyncQueue(check.cleanEmail) : [];

      // Controlled merge between any unsynced offline progress and remote server state
      const mergedProfile = (localExisting && P && typeof P.mergeProfiles === 'function')
        ? P.mergeProfiles(localExisting, remoteProfile, {
            authoritativeServer: true,
            pendingOps,
            preferLocalPrefs: pendingOps.length > 0
          })
        : remoteProfile;

      const db = loadLocalDB();
      db.users[check.cleanEmail] = {
        email: check.cleanEmail,
        name: user.name,
        localVerifier: sha256PureJs(`local_v2:${check.cleanEmail}:${passHash}`),
        profile: mergedProfile
      };
      delete db.users[check.cleanEmail].passHash;
      saveLocalDB(db);

      saveSession({
        email: check.cleanEmail,
        name: user.name,
        token: cloud.data.token,
        expiresAt: cloud.data.expiresAt || (Date.now() + 14 * 86400000),
        mode: 'online',
        authExpired: false
      });

      // Flush any offline queued operations immediately upon successful login
      if (pendingOps.length > 0) {
        const flushRes = await syncProfile(mergedProfile);
        if (flushRes && flushRes.ok && flushRes.profile) {
          return { ok: true, mode: 'online', user, profile: flushRes.profile };
        }
      }

      return { ok: true, mode: 'online', user, profile: mergedProfile };
    }

    // Local Offline Fallback (supports both new localVerifier and legacy v1 passHash / FNV)
    const db = loadLocalDB();
    const record = db.users[check.cleanEmail];
    if (!record) {
      return { ok: false, error: 'E-mail ou senha incorretos (ou conta ainda não criada).' };
    }

    const expectedV2 = sha256PureJs(`local_v2:${check.cleanEmail}:${passHash}`);
    let validLocal = false;
    if (record.localVerifier) {
      validLocal = record.localVerifier === expectedV2;
    } else if (record.passHash) {
      validLocal = (record.passHash === passHash) ||
        (record.passHash.length === 16 && record.passHash === legacyFnvHash(check.cleanEmail, password));
      if (validLocal) {
        record.localVerifier = expectedV2;
        delete record.passHash;
      }
    }

    if (!validLocal) {
      return { ok: false, error: 'E-mail ou senha incorretos.' };
    }

    record.profile = normalizeWithProfileModule(record.profile || {});
    saveLocalDB(db);

    const user = { email: record.email, name: record.name };
    saveSession({
      email: record.email,
      name: record.name,
      token: generateLocalSessionToken(),
      expiresAt: Date.now() + 30 * 86400000,
      mode: 'local',
      authExpired: false
    });
    return { ok: true, mode: 'local', user, profile: record.profile };
  }

  async function logout() {
    const sess = getCurrentSession();
    if (sess && sess.email && sess.token && String(sess.token).startsWith('sfb1.')) {
      cloudFetch('revoke', { email: sess.email }, 'POST', {
        Authorization: `Bearer ${sess.token}`
      }).catch(() => {});
    }
    saveSession(null);
  }

  function getLocalProfile(email) {
    if (!email) return null;
    const db = loadLocalDB();
    const rec = db.users[email.toLowerCase()];
    return rec && rec.profile ? normalizeWithProfileModule(rec.profile) : null;
  }

  async function syncProfile(profileInput, options = {}) {
    const sess = getCurrentSession();
    if (!sess || !sess.email) return { ok: false, skipped: true };

    const P = window.GameProfile;
    const cleanEmail = sess.email.toLowerCase();
    const profile = normalizeWithProfileModule(profileInput || getLocalProfile(cleanEmail) || {});
    const cleanName = (profile.username || sess.name || 'Jogador').trim().slice(0, 14) || 'Jogador';

    if (sess.name !== cleanName) {
      sess.name = cleanName;
      saveSession(sess);
    }

    // 1. Always save locally immediately so progress is safe even if network/token fails
    saveLocalProfileImmediate(cleanEmail, { ...profile, username: cleanName });

    // Local-only session token: skip cloud call unless user logs in online
    if (!sess.token || String(sess.token).startsWith('local1.')) {
      return { ok: true, mode: 'local', profile };
    }

    // Serialize overlapping sync calls so ops aren't sent concurrently from the same tab
    if (syncInFlight) {
      try { await syncInFlight; } catch (_) {}
    }

    const isDefinitiveHttpError = (st) => st === 400 || st === 403 || st === 409 || st === 422;

    const applyServerReconcile = (serverProfInput) => {
      const remainingOps = P && typeof P.loadSyncQueue === 'function' ? P.loadSyncQueue(cleanEmail) : [];
      const latestLocal = getLocalProfile(cleanEmail) || profile;
      const serverProfile = normalizeWithProfileModule(serverProfInput || latestLocal);
      const merged = (P && typeof P.mergeProfiles === 'function')
        ? P.mergeProfiles(latestLocal, serverProfile, {
            authoritativeServer: true,
            pendingOps: remainingOps,
            preferLocalPrefs: false
          })
        : serverProfile;

      saveLocalProfileImmediate(cleanEmail, merged);

      // Update live singleton only if this user is still actively logged in
      const liveSess = getCurrentSession();
      if (liveSess && liveSess.email && liveSess.email.toLowerCase() === cleanEmail) {
        if (P && typeof P.saveLocal === 'function') {
          P.saveLocal(merged, { preserveTimestamp: true });
        }
        if (window.GameApp && typeof window.GameApp.syncWalletUI === 'function') {
          window.GameApp.syncWalletUI(merged);
        }
        if (window.GameMetaUI && typeof window.GameMetaUI.refresh === 'function') {
          window.GameMetaUI.refresh();
        }
      }
      return { merged, remainingOps };
    };

    const runSync = async () => {
      const pendingOps = P && typeof P.loadSyncQueue === 'function' ? P.loadSyncQueue(cleanEmail) : [];
      const currentTicket = P && typeof P.loadOfflineTicket === 'function' ? P.loadOfflineTicket(cleanEmail) : null;
      const batch = pendingOps.slice(0, 25).map((op) => {
        if (op && op.type === 'RUN_SUMMARY' && !op.ticket && currentTicket) {
          return { ...op, ticket: currentTicket };
        }
        return op;
      });

      const batchHasDevOp = batch.some((op) => op && op.devUsed);
      const extraHeaders = {
        Authorization: `Bearer ${sess.token}`
      };
      if (options.devOverride || batchHasDevOp) {
        extraHeaders['X-Super-Flap-Dev-Tool'] = '1';
      }

      const sendBatch = (opsPayload, devFlag) => {
        const hdrs = { Authorization: `Bearer ${sess.token}` };
        if (devFlag) hdrs['X-Super-Flap-Dev-Tool'] = '1';
        return cloudFetch('sync', {
          email: cleanEmail,
          token: sess.token,
          name: cleanName,
          ops: opsPayload,
          profile: { ...profile, username: cleanName }
        }, 'POST', hdrs);
      };

      const cloud = await sendBatch(batch, Boolean(options.devOverride || batchHasDevOp));

      if (cloud.cloudUnavailable) {
        return { ok: false, offline: true, profile };
      }

      if (cloud.status === 401) {
        // NEVER delete local progress or pending queue on expired/legacy token!
        const currentSess = getCurrentSession();
        if (currentSess && currentSess.email === cleanEmail) {
          currentSess.authExpired = true;
          saveSession(currentSess);
        }
        return {
          ok: false,
          authExpired: true,
          code: cloud.data && cloud.data.code,
          error: (cloud.data && cloud.data.error) || 'Sessão expirada. Faça login novamente para sincronizar.'
        };
      }

      // Transient failures (5xx / 429 rate-limit): retain queue cleanly for automatic retry
      if (cloud.status >= 500 || cloud.status === 429) {
        return {
          ok: false,
          transient: true,
          status: cloud.status,
          code: cloud.data && cloud.data.code,
          error: (cloud.data && cloud.data.error) || 'Servidor temporariamente ocupado. Tentaremos novamente.'
        };
      }

      // Definitive rejections (400 / 403 / 409 / 422): never block valid ops in syncQueue!
      if (!cloud.ok && isDefinitiveHttpError(cloud.status)) {
        const rejectedOps = [];
        let latestServerProf = cloud.data && cloud.data.profile ? cloud.data.profile : null;

        if (batch.length > 1 && P && typeof P.quarantineSyncOp === 'function') {
          // Sequential 1-by-1 isolation preserves chronological dependency order while isolating poisoned op(s)
          for (const singleOp of batch) {
            const singleRes = await sendBatch([singleOp], Boolean(options.devOverride || (singleOp && singleOp.devUsed)));
            if (singleRes.cloudUnavailable || singleRes.status >= 500 || singleRes.status === 429 || singleRes.status === 401) {
              break;
            }
            if (singleRes.data && singleRes.data.offlineTicket && P && typeof P.saveOfflineTicket === 'function') {
              P.saveOfflineTicket(cleanEmail, singleRes.data.offlineTicket);
            }
            if (singleRes.ok && singleRes.data && singleRes.data.ok) {
              const ack1 = Array.isArray(singleRes.data.ackedOpIds) ? singleRes.data.ackedOpIds : [singleOp.opId];
              if (P && typeof P.acknowledgeSyncedOps === 'function') {
                P.acknowledgeSyncedOps(cleanEmail, ack1);
              }
              if (singleRes.data.profile) latestServerProf = singleRes.data.profile;
            } else if (isDefinitiveHttpError(singleRes.status)) {
              const errMeta = {
                status: singleRes.status,
                code: (singleRes.data && singleRes.data.code) || 'REJECTED',
                error: (singleRes.data && singleRes.data.error) || 'Operação rejeitada pelo servidor.'
              };
              P.quarantineSyncOp(cleanEmail, singleOp, errMeta);
              rejectedOps.push({ op: singleOp, ...errMeta });
              if (singleRes.data && singleRes.data.profile) latestServerProf = singleRes.data.profile;
            }
          }
        } else if (batch.length === 1 && P && typeof P.quarantineSyncOp === 'function') {
          const singleOp = batch[0];
          const errMeta = {
            status: cloud.status,
            code: (cloud.data && cloud.data.code) || 'REJECTED',
            error: (cloud.data && cloud.data.error) || 'Operação rejeitada pelo servidor.'
          };
          P.quarantineSyncOp(cleanEmail, singleOp, errMeta);
          rejectedOps.push({ op: singleOp, ...errMeta });
        }

        // Ensure we have authoritative server profile to reconcile any optimistic/provisional local UI state
        if (!latestServerProf) {
          const ping = await sendBatch([], false);
          if (ping && ping.data && ping.data.profile) {
            latestServerProf = ping.data.profile;
          }
          if (ping && ping.data && ping.data.offlineTicket && P && typeof P.saveOfflineTicket === 'function') {
            P.saveOfflineTicket(cleanEmail, ping.data.offlineTicket);
          }
        }

        const { merged } = applyServerReconcile(latestServerProf);
        const remainingAfterQuarantine = P && typeof P.loadSyncQueue === 'function' ? P.loadSyncQueue(cleanEmail) : [];
        if (remainingAfterQuarantine.length > 0 && rejectedOps.length > 0) {
          setTimeout(() => { syncProfile(merged).catch(() => {}); }, 350);
        }

        return {
          ok: false,
          reconciledFromServer: Boolean(latestServerProf),
          status: cloud.status,
          code: cloud.data && cloud.data.code,
          error: (cloud.data && cloud.data.error) || 'Uma ou mais operações foram reconciliadas pelo servidor.',
          rejectedOps,
          profile: merged
        };
      }

      if (!cloud.ok || !cloud.data || !cloud.data.ok) {
        return {
          ok: false,
          status: cloud.status,
          code: cloud.data && cloud.data.code,
          error: (cloud.data && cloud.data.error) || 'Falha ao sincronizar com o servidor.'
        };
      }

      if (cloud.data.offlineTicket && P && typeof P.saveOfflineTicket === 'function') {
        P.saveOfflineTicket(cleanEmail, cloud.data.offlineTicket);
      }

      // Acknowledge processed delta operations
      const acked = Array.isArray(cloud.data.ackedOpIds) ? cloud.data.ackedOpIds : [];
      if (P && typeof P.acknowledgeSyncedOps === 'function' && acked.length > 0) {
        P.acknowledgeSyncedOps(cleanEmail, acked);
      }

      const { merged, remainingOps } = applyServerReconcile(cloud.data.profile || profile);

      // If more than 25 queued offline ops existed, flush next batch
      if (remainingOps.length > 0 && acked.length > 0) {
        setTimeout(() => { syncProfile(merged).catch(() => {}); }, 350);
      }

      return { ok: true, mode: 'online', ackedOpIds: acked, profile: merged };
    };

    syncInFlight = runSync();
    try {
      return await syncInFlight;
    } finally {
      syncInFlight = null;
    }
  }

  async function fetchRanking() {
    const sess = getCurrentSession();
    const myEmail = sess && sess.email ? sess.email.trim().toLowerCase() : '';
    const query = myEmail ? `ranking?me=${encodeURIComponent(myEmail)}` : 'ranking';
    const cloud = await cloudFetch(query, null, 'GET');
    if (!cloud.cloudUnavailable && cloud.ok && cloud.data && Array.isArray(cloud.data.ranking)) {
      return { ok: true, mode: 'online', ranking: cloud.data.ranking };
    }

    const db = loadLocalDB();
    const list = Object.values(db.users).map((u) => {
      const bs = Math.max(0, Math.floor(Number((u.profile && u.profile.bestScore) || 0)));
      return {
        name: (u.profile && u.profile.username) || u.name || 'Jogador',
        bestScore: bs,
        level: 1 + Math.floor(bs / 20),
        isMe: Boolean(myEmail && u.email && u.email.toLowerCase() === myEmail)
      };
    });
    list.sort((a, b) => b.bestScore - a.bestScore || a.name.localeCompare(b.name));
    return { ok: true, mode: 'local', ranking: list.slice(0, 50) };
  }

  // Automatically flush queued offline operations when internet connectivity returns
  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      const sess = getCurrentSession();
      if (sess && sess.email && !sess.authExpired) {
        const localProf = getLocalProfile(sess.email);
        if (localProf) {
          syncProfile(localProf).catch(() => {});
        }
      }
    });
  }

  return {
    getCurrentSession,
    getLocalProfile,
    saveLocalProfileImmediate,
    register,
    login,
    logout,
    syncProfile,
    fetchRanking
  };
})();
