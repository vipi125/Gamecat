/**
 * Multi-user Email/Password Authentication & Global/Local Ranking Service.
 * Automatically connects to /api/cloud/* (Netlify Functions + Netlify Blobs or dev-server.ps1)
 * and falls back seamlessly to localStorage multi-account DB when hosted purely static/offline.
 */
window.GameAuth = (() => {
  'use strict';

  const SESSION_KEY = 'super_flap_bros_session_v1';
  const LOCAL_DB_KEY = 'super_flap_bros_accounts_v1';

  // SHA-256 hash using Web Crypto (with pure-JS FNV/DJB fallback for non-HTTPS LAN testing)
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

  function loadLocalDB() {
    try {
      const raw = localStorage.getItem(LOCAL_DB_KEY);
      if (!raw) return { users: {} };
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed.users === 'object' ? parsed : { users: {} };
    } catch (_) {
      return { users: {} };
    }
  }

  function saveLocalDB(db) {
    try {
      localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    } catch (_) {}
  }

  function getCurrentSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const sess = JSON.parse(raw);
      return sess && sess.email ? sess : null;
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

  async function cloudFetch(path, payload = null, method = 'GET') {
    const controller = window.AbortController ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 3200) : null;
    try {
      const opts = {
        method,
        headers: { 'Content-Type': 'application/json' }
      };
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
    const initialProfile = {
      ...defaultProfile,
      username: check.cleanName,
      bestScore: Number(defaultProfile.bestScore) || 0,
      unlockedLevel: Number(defaultProfile.unlockedLevel) || 1
    };

    // Try Cloud API first (Netlify Function or local dev-server)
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
      // Mirror locally for instant offline resilience
      const db = loadLocalDB();
      db.users[check.cleanEmail] = {
        email: check.cleanEmail,
        name: user.name,
        passHash,
        profile: cloud.data.profile || initialProfile
      };
      saveLocalDB(db);
      saveSession({ email: check.cleanEmail, name: user.name, token: cloud.data.token || passHash });
      return { ok: true, mode: 'online', user, profile: cloud.data.profile || initialProfile };
    }

    // Local Multi-Account Fallback
    const db = loadLocalDB();
    if (db.users[check.cleanEmail]) {
      return { ok: false, error: 'Este e-mail já está cadastrado. Use a aba ENTRAR.' };
    }
    db.users[check.cleanEmail] = {
      email: check.cleanEmail,
      name: check.cleanName,
      passHash,
      profile: initialProfile
    };
    saveLocalDB(db);
    const user = { email: check.cleanEmail, name: check.cleanName };
    saveSession({ email: check.cleanEmail, name: check.cleanName, token: passHash });
    return { ok: true, mode: 'local', user, profile: initialProfile };
  }

  async function login(email, password) {
    const check = validateCredentials(email, password, false);
    if (!check.ok) return check;

    const passHash = await hashPassword(check.cleanEmail, password);

    // Try Cloud API first
    const cloud = await cloudFetch('login', {
      email: check.cleanEmail,
      passHash
    }, 'POST');

    if (!cloud.cloudUnavailable) {
      if (!cloud.ok || !cloud.data || !cloud.data.ok) {
        return { ok: false, error: (cloud.data && cloud.data.error) || 'E-mail ou senha incorretos.' };
      }
      const user = cloud.data.user;
      const db = loadLocalDB();
      db.users[check.cleanEmail] = {
        email: check.cleanEmail,
        name: user.name,
        passHash,
        profile: cloud.data.profile || {}
      };
      saveLocalDB(db);
      saveSession({ email: check.cleanEmail, name: user.name, token: cloud.data.token || passHash });
      return { ok: true, mode: 'online', user, profile: cloud.data.profile || {} };
    }

    // Local Fallback
    const db = loadLocalDB();
    const record = db.users[check.cleanEmail];
    if (!record || record.passHash !== passHash) {
      return { ok: false, error: 'E-mail ou senha incorretos (ou conta ainda não criada).' };
    }
    const user = { email: record.email, name: record.name };
    saveSession({ email: record.email, name: record.name, token: passHash });
    return { ok: true, mode: 'local', user, profile: record.profile || {} };
  }

  function logout() {
    saveSession(null);
  }

  function getLocalProfile(email) {
    if (!email) return null;
    const db = loadLocalDB();
    const rec = db.users[email.toLowerCase()];
    return rec ? rec.profile : null;
  }

  async function syncProfile(profile) {
    const sess = getCurrentSession();
    if (!sess || !sess.email) return;

    const cleanName = (profile.username || sess.name || 'Jogador').trim().slice(0, 14) || 'Jogador';
    sess.name = cleanName;
    saveSession(sess);

    // Save locally immediately
    const db = loadLocalDB();
    if (db.users[sess.email]) {
      db.users[sess.email].name = cleanName;
      db.users[sess.email].profile = { ...profile, username: cleanName };
      saveLocalDB(db);
    }

    // Sync asynchronously to Cloud API (Netlify / dev-server)
    await cloudFetch('sync', {
      email: sess.email,
      token: sess.token,
      name: cleanName,
      profile: { ...profile, username: cleanName }
    }, 'POST');
  }

  async function fetchRanking() {
    const sess = getCurrentSession();
    const myEmail = sess && sess.email ? sess.email.trim().toLowerCase() : '';
    const query = myEmail ? `ranking?me=${encodeURIComponent(myEmail)}` : 'ranking';
    const cloud = await cloudFetch(query, null, 'GET');
    if (!cloud.cloudUnavailable && cloud.ok && cloud.data && Array.isArray(cloud.data.ranking)) {
      return { ok: true, mode: 'online', ranking: cloud.data.ranking };
    }

    // Build ranking from local registered accounts
    const db = loadLocalDB();
    const list = Object.values(db.users).map((u) => ({
      name: (u.profile && u.profile.username) || u.name || 'Jogador',
      bestScore: Number((u.profile && u.profile.bestScore) || 0),
      level: 1 + Math.floor(Number((u.profile && u.profile.bestScore) || 0) / 20),
      isMe: Boolean(myEmail && u.email && u.email.toLowerCase() === myEmail)
    }));
    list.sort((a, b) => b.bestScore - a.bestScore || a.name.localeCompare(b.name));
    return { ok: true, mode: 'local', ranking: list.slice(0, 50) };
  }

  return {
    getCurrentSession,
    getLocalProfile,
    register,
    login,
    logout,
    syncProfile,
    fetchRanking
  };
})();
