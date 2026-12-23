import { getStore } from '@netlify/blobs';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

function respond(statusCode, payload) {
  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: JSON_HEADERS
  });
}

async function updateLeaderboard(store, email, name, bestScore) {
  let board = await store.get('leaderboard', { type: 'json' });
  if (!Array.isArray(board)) board = [];

  const cleanScore = Math.max(0, Number(bestScore) || 0);
  const cleanName = String(name || 'Jogador').trim().slice(0, 14) || 'Jogador';
  const existingIdx = board.findIndex((entry) => entry.email === email);

  if (existingIdx >= 0) {
    board[existingIdx].name = cleanName;
    board[existingIdx].bestScore = Math.max(Number(board[existingIdx].bestScore) || 0, cleanScore);
    board[existingIdx].level = 1 + Math.floor(board[existingIdx].bestScore / 20);
  } else {
    board.push({
      email,
      name: cleanName,
      bestScore: cleanScore,
      level: 1 + Math.floor(cleanScore / 20)
    });
  }

  board.sort((a, b) => b.bestScore - a.bestScore || a.name.localeCompare(b.name));
  board = board.slice(0, 100);
  await store.setJSON('leaderboard', board);
  return board.slice(0, 50);
}

export default async (req) => {
  try {
    const url = new URL(req.url);
    const action = url.pathname.split('/').filter(Boolean).pop();
    const store = getStore('super-flap-bros-db');

    if (req.method === 'GET' && action === 'ranking') {
      const meEmail = String(url.searchParams.get('me') || '').trim().toLowerCase();
      let board = await store.get('leaderboard', { type: 'json' });
      if (!Array.isArray(board)) board = [];
      const safeList = board.slice(0, 50).map((item) => ({
        name: item.name,
        bestScore: Number(item.bestScore) || 0,
        level: Number(item.level) || 1,
        isMe: Boolean(meEmail && item.email && String(item.email).toLowerCase() === meEmail)
      }));
      return respond(200, { ok: true, ranking: safeList });
    }

    if (req.method !== 'POST') {
      return respond(405, { ok: false, error: 'Método não permitido.' });
    }

    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return respond(400, { ok: false, error: 'E-mail inválido.' });
    }

    const userKey = `user:${email}`;

    if (action === 'register') {
      const existing = await store.get(userKey, { type: 'json' });
      if (existing) {
        return respond(409, { ok: false, error: 'Este e-mail já possui conta. Faça login na aba ENTRAR.' });
      }
      const name = String(body.name || 'Jogador').trim().slice(0, 14) || 'Jogador';
      const passHash = String(body.passHash || '');
      if (!passHash) {
        return respond(400, { ok: false, error: 'Senha inválida.' });
      }
      const profile = body.profile && typeof body.profile === 'object' ? body.profile : {};
      const record = {
        email,
        name,
        passHash,
        profile: { ...profile, username: name }
      };
      await store.setJSON(userKey, record);
      await updateLeaderboard(store, email, name, profile.bestScore || 0);
      return respond(200, {
        ok: true,
        token: passHash,
        user: { email, name },
        profile: record.profile
      });
    }

    if (action === 'login') {
      const existing = await store.get(userKey, { type: 'json' });
      const passHash = String(body.passHash || '');
      if (!existing || existing.passHash !== passHash) {
        return respond(401, { ok: false, error: 'E-mail ou senha incorretos.' });
      }
      return respond(200, {
        ok: true,
        token: existing.passHash,
        user: { email: existing.email, name: existing.name },
        profile: existing.profile || {}
      });
    }

    if (action === 'sync') {
      const existing = await store.get(userKey, { type: 'json' });
      const token = String(body.token || '');
      if (!existing || existing.passHash !== token) {
        return respond(401, { ok: false, error: 'Sessão inválida.' });
      }
      const name = String(body.name || existing.name || 'Jogador').trim().slice(0, 14) || 'Jogador';
      const incoming = body.profile && typeof body.profile === 'object' ? body.profile : {};
      const bestScore = Math.max(Number(existing.profile?.bestScore) || 0, Number(incoming.bestScore) || 0);
      existing.name = name;
      existing.profile = { ...existing.profile, ...incoming, username: name, bestScore };
      await store.setJSON(userKey, existing);
      await updateLeaderboard(store, email, name, bestScore);
      return respond(200, { ok: true, bestScore });
    }

    return respond(404, { ok: false, cloudUnavailable: true });
  } catch (err) {
    return respond(500, { ok: false, error: 'Erro interno no servidor.' });
  }
};

export const config = {
  path: '/api/cloud/*'
};
