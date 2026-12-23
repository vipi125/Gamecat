/**
 * Modular Meta-Progression UI Controller (Account Level, XP Bar, Daily & Weekly Missions).
 * Keeps UI rendering decoupled from the core physics/gameplay loop in js/game.js.
 */
window.GameMetaUI = (() => {
  'use strict';

  const DEFAULT_COIN_SVG = '<svg class="gold-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/><circle cx="12" cy="12" r="8" fill="#fde047" stroke="#d97706" stroke-width="1.2"/><rect x="10.3" y="6.8" width="3.4" height="10.4" rx="1.5" fill="#d97706"/><rect x="10.8" y="7.2" width="1.6" height="9.2" rx="0.8" fill="#fef9c3"/><circle cx="8" cy="7.8" r="1.4" fill="#ffffff" opacity="0.85"/></svg>';

  let initialized = false;
  let activeTab = 'daily'; // 'daily' | 'weekly'
  let returnScreen = 'menu';
  let countdownTimer = null;

  // Cached DOM references
  let els = {};

  function getCoinSvg() {
    return (window.GameApp && window.GameApp.COIN_SVG) || DEFAULT_COIN_SVG;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  function formatNumber(n) {
    return Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('pt-BR');
  }

  function formatCountdown(ms, isWeekly) {
    const totalSec = Math.max(0, Math.floor(Number(ms || 0) / 1000));
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (v) => String(v).padStart(2, '0');

    if (isWeekly || days > 0) {
      return `${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
    }
    return `${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
  }

  function cacheElements() {
    els = {
      menuXpCard: document.getElementById('menu-xp-card'),
      menuAccLevel: document.getElementById('menu-acc-level'),
      menuAccXpText: document.getElementById('menu-acc-xp-text'),
      menuAccXpFill: document.getElementById('menu-acc-xp-fill'),
      btnOpenMissions: document.getElementById('btn-open-missions'),
      menuMissionsBadge: document.getElementById('menu-missions-badge'),

      goRunXp: document.getElementById('go-run-xp'),
      btnGoMissions: document.getElementById('btn-go-missions'),
      goMissionsBadge: document.getElementById('go-missions-badge'),

      missionsScreen: document.getElementById('missions-screen'),
      btnCloseMissions: document.getElementById('btn-close-missions'),
      missionsCoins: document.getElementById('missions-coins'),
      missionsAccLevel: document.getElementById('missions-acc-level'),
      missionsTotalXp: document.getElementById('missions-total-xp'),
      missionsXpFill: document.getElementById('missions-xp-fill'),
      missionsStepXp: document.getElementById('missions-step-xp'),
      missionsStepPct: document.getElementById('missions-step-pct'),

      missionsPendingBox: document.getElementById('missions-pending-box'),
      missionsPendingList: document.getElementById('missions-pending-list'),

      tabDaily: document.getElementById('tab-missions-daily'),
      tabWeekly: document.getElementById('tab-missions-weekly'),
      badgeTabDaily: document.getElementById('badge-tab-daily'),
      badgeTabWeekly: document.getElementById('badge-tab-weekly'),

      missionsCycleLabel: document.getElementById('missions-cycle-label'),
      missionsResetTimer: document.getElementById('missions-reset-timer'),
      missionsSyncStatus: document.getElementById('missions-sync-status'),
      missionsList: document.getElementById('missions-list')
    };
  }

  function setBadge(el, count) {
    if (!el) return;
    const n = Math.max(0, Math.floor(Number(count) || 0));
    el.textContent = String(n);
    el.classList.toggle('hidden', n <= 0);
  }

  function openMissionsScreen(fromScreen = 'menu') {
    if (window.GameAudio) window.GameAudio.unlock();
    returnScreen = fromScreen === 'gameover' ? 'gameover' : 'menu';
    refresh();
    if (window.GameApp && typeof window.GameApp.openScreen === 'function') {
      window.GameApp.openScreen('missions');
    }
  }

  function closeMissionsScreen() {
    if (window.GameAudio) window.GameAudio.unlock();
    if (window.GameApp && typeof window.GameApp.openScreen === 'function') {
      window.GameApp.openScreen(returnScreen);
    }
  }

  function setTab(tab) {
    activeTab = tab === 'weekly' ? 'weekly' : 'daily';
    if (els.tabDaily) {
      els.tabDaily.classList.toggle('active', activeTab === 'daily');
      els.tabDaily.setAttribute('aria-selected', activeTab === 'daily' ? 'true' : 'false');
    }
    if (els.tabWeekly) {
      els.tabWeekly.classList.toggle('active', activeTab === 'weekly');
      els.tabWeekly.setAttribute('aria-selected', activeTab === 'weekly' ? 'true' : 'false');
    }
    renderMissionsScreen();
  }

  function updateCountdownOnly() {
    const GM = window.GameMissions;
    const P = window.GameProfile;
    if (!GM || !els.missionsResetTimer) return;
    const prof = P && P.getActiveProfile ? P.getActiveProfile() : null;
    const nowMs = GM.getTrustedUtcNowMs(prof);
    const isWeekly = activeTab === 'weekly';
    const info = isWeekly ? GM.getWeeklyCycleInfo(nowMs) : GM.getDailyCycleInfo(nowMs);

    // If a UTC midnight/Monday boundary just crossed while screen is open, re-render fresh cycle
    if (prof && prof.missions) {
      const currentBucket = isWeekly ? prof.missions.weekly : prof.missions.daily;
      if (currentBucket && currentBucket.cycleId !== info.cycleId) {
        renderMissionsScreen();
        return;
      }
    }

    if (els.missionsCycleLabel) {
      els.missionsCycleLabel.textContent = isWeekly
        ? '📅 Rotação Semanal (Seg 00:00 UTC)'
        : '☀️ Rotação Diária (00:00 UTC)';
    }
    els.missionsResetTimer.textContent = `⏳ ${formatCountdown(info.remainingMs, isWeekly)}`;
  }

  function renderPendingClaims(pendingClaims) {
    if (!els.missionsPendingBox || !els.missionsPendingList) return;
    if (!Array.isArray(pendingClaims) || pendingClaims.length === 0) {
      els.missionsPendingBox.classList.add('hidden');
      els.missionsPendingList.innerHTML = '';
      return;
    }

    const coinSvg = getCoinSvg();
    els.missionsPendingBox.classList.remove('hidden');
    els.missionsPendingList.innerHTML = pendingClaims.map((pc) => `
      <div class="mission-pending-row">
        <div class="mission-pending-info">
          <strong>${escapeHtml(pc.icon || '🎁')} ${escapeHtml(pc.title)}</strong>
          <span>+${formatNumber(pc.xpReward)} XP • +${formatNumber(pc.coinReward)} ${coinSvg}</span>
        </div>
        <button type="button" class="mission-claim-btn" data-claim-key="${escapeHtml(pc.claimKey)}">
          🎁 RESGATAR
        </button>
      </div>
    `).join('');
  }

  function renderMissionCards(items) {
    if (!els.missionsList) return;
    if (!Array.isArray(items) || items.length === 0) {
      els.missionsList.innerHTML = '<div class="missions-empty">Nenhuma missão ativa neste ciclo.</div>';
      return;
    }

    const coinSvg = getCoinSvg();
    els.missionsList.innerHTML = items.map((item) => {
      const isProv = Boolean(item.provisional);
      const isConf = Boolean(item.confirmed) || (Boolean(item.claimed) && !isProv);
      const stateClass = isConf
        ? 'claimed'
        : (isProv
          ? 'provisional'
          : (item.completed ? 'completed' : 'in-progress'));

      const statusBadgeHtml = isConf
        ? '<span class="mission-status-pill claimed">✓ RESGATADA</span>'
        : (isProv
          ? '<span class="mission-status-pill provisional">⏳ PROVISÓRIO</span>'
          : (item.completed
            ? '<span class="mission-status-pill completed">✨ CONCLUÍDA</span>'
            : '<span class="mission-status-pill active">EM ANDAMENTO</span>'));

      const actionHtml = isConf
        ? '<div class="mission-done-stamp">✓ Recompensa confirmada</div>'
        : (isProv
          ? '<div class="mission-prov-stamp">⏳ Aguardando confirmação da nuvem</div>'
          : (item.completed
            ? `<button type="button" class="mission-claim-btn" data-claim-key="${escapeHtml(item.claimKey)}">🎁 RESGATAR</button>`
            : `<div class="mission-progress-hint">Faltam ${formatNumber(Math.max(0, item.target - item.progress))}</div>`));

      return `
        <article class="mission-card ${stateClass} tier-${escapeHtml(item.tier || 'easy')}">
          <div class="mission-card-header">
            <div class="mission-title-wrap">
              <span class="mission-icon" aria-hidden="true">${escapeHtml(item.icon || '🎯')}</span>
              <div>
                <div class="mission-title">${escapeHtml(item.title)}</div>
                <span class="mission-tier-tag ${escapeHtml(item.tier || 'easy')}">${escapeHtml(item.tierLabel || 'Missão')}</span>
              </div>
            </div>
            ${statusBadgeHtml}
          </div>

          <p class="mission-desc">${escapeHtml(item.desc)}</p>

          <div class="mission-prog-row">
            <div class="mission-prog-track" role="progressbar" aria-valuenow="${item.progress}" aria-valuemin="0" aria-valuemax="${item.target}">
              <div class="mission-prog-fill" style="width:${item.percent}%;"></div>
            </div>
            <span class="mission-prog-numbers">${formatNumber(item.progress)} / ${formatNumber(item.target)} (${item.percent}%)</span>
          </div>

          <div class="mission-card-footer">
            <div class="mission-rewards">
              <span class="reward-pill xp-pill">⭐ +${formatNumber(item.xpReward)} XP</span>
              ${item.coinReward > 0 ? `<span class="reward-pill coin-pill">${coinSvg} +${formatNumber(item.coinReward)}</span>` : ''}
            </div>
            ${actionHtml}
          </div>
        </article>
      `;
    }).join('');
  }

  function renderMissionsScreen() {
    const GM = window.GameMissions;
    const P = window.GameProfile;
    if (!GM || !P) return;

    const prof = P.getActiveProfile();
    const view = GM.getViewState(prof);
    if (!view) return;

    const xp = view.xpProgress;
    if (els.missionsCoins && prof) {
      els.missionsCoins.textContent = formatNumber(prof.coins);
    }
    if (els.missionsAccLevel) {
      els.missionsAccLevel.textContent = `NÍVEL ${xp.level}`;
    }
    if (els.missionsTotalXp) {
      els.missionsTotalXp.textContent = `${formatNumber(xp.totalXp)} XP acumulados`;
    }
    if (els.missionsXpFill) {
      els.missionsXpFill.style.width = `${xp.percent}%`;
    }
    if (els.missionsStepXp) {
      els.missionsStepXp.textContent = `${formatNumber(xp.currentXp)} / ${formatNumber(xp.requiredXp)} XP para o Nível ${xp.level + 1}`;
    }
    if (els.missionsStepPct) {
      els.missionsStepPct.textContent = `${xp.percent}%`;
    }

    const dailyReady = view.daily.items.filter((i) => i.completed && !i.claimed).length;
    const weeklyReady = view.weekly.items.filter((i) => i.completed && !i.claimed).length;
    setBadge(els.badgeTabDaily, dailyReady);
    setBadge(els.badgeTabWeekly, weeklyReady);

    if (els.missionsSyncStatus && view.syncStatus) {
      const st = view.syncStatus;
      let statusCls = 'missions-sync-status synced';
      let statusTxt = '🌐 Progresso confirmado e sincronizado com a nuvem';
      if (st.authExpired) {
        statusCls = 'missions-sync-status warning';
        statusTxt = '🔑 Sessão expirada — faça login novamente para validar seus ganhos offline';
      } else if (st.pendingQueueCount > 0 || st.provisionalCount > 0) {
        statusCls = 'missions-sync-status provisional';
        statusTxt = `⏳ ${st.pendingQueueCount} ação(ões) aguardando confirmação do servidor (provisório)`;
      } else if (st.mode === 'local') {
        statusCls = 'missions-sync-status local';
        statusTxt = '📱 Conta local/offline (sem validação competitiva na nuvem)';
      } else if (st.quarantineCount > 0) {
        statusCls = 'missions-sync-status warning';
        statusTxt = `⚠️ ${st.quarantineCount} registro(s) inconsistente(s) isolado(s) pela auditoria do servidor`;
      }
      els.missionsSyncStatus.className = statusCls;
      els.missionsSyncStatus.textContent = statusTxt;
    }

    renderPendingClaims(view.pendingClaims);
    const activeBucket = activeTab === 'weekly' ? view.weekly : view.daily;
    renderMissionCards(activeBucket.items);
    updateCountdownOnly();
  }

  function refresh() {
    if (!initialized) cacheElements();
    const GM = window.GameMissions;
    const P = window.GameProfile;
    if (!GM || !P) return;

    const prof = P.getActiveProfile();
    const view = GM.getViewState(prof);
    if (!view) return;

    const xp = view.xpProgress;

    // 1. Compact Menu Progression Card & Badges
    if (els.menuAccLevel) {
      els.menuAccLevel.textContent = String(xp.level);
    }
    if (els.menuAccXpText) {
      els.menuAccXpText.textContent = `${formatNumber(xp.currentXp)} / ${formatNumber(xp.requiredXp)} XP (${xp.percent}%)`;
    }
    if (els.menuAccXpFill) {
      els.menuAccXpFill.style.width = `${xp.percent}%`;
    }

    setBadge(els.menuMissionsBadge, view.readyCount);
    setBadge(els.goMissionsBadge, view.readyCount);

    // 2. Game Over Earned XP Row
    if (els.goRunXp) {
      const rep = view.lastRunXpReport;
      const earned = rep ? rep.earnedXp : 0;
      if (rep && rep.leveledUp) {
        els.goRunXp.textContent = `+${formatNumber(earned)} XP (⬆️ NÍVEL ${xp.level}!)`;
      } else {
        els.goRunXp.textContent = `+${formatNumber(earned)} XP (Nív. ${xp.level} • ${xp.percent}%)`;
      }
    }

    // 3. Full Missions Overlay if currently visible
    if (els.missionsScreen && !els.missionsScreen.classList.contains('hidden')) {
      renderMissionsScreen();
    }
  }

  function onScreenChange(screenName) {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
    if (screenName === 'missions') {
      renderMissionsScreen();
      countdownTimer = setInterval(updateCountdownOnly, 1000);
    } else if (screenName === 'menu' || screenName === 'gameover') {
      refresh();
    }
  }

  function handleClaimDelegation(e) {
    const btn = e.target.closest('[data-claim-key]');
    if (!btn || btn.disabled) return;
    e.preventDefault();
    if (window.GameAudio) window.GameAudio.unlock();
    const claimKey = btn.getAttribute('data-claim-key');
    if (!claimKey || !window.GameMissions) return;

    btn.disabled = true;
    const res = window.GameMissions.claimMissionReward(claimKey);
    if (!res || !res.ok) {
      if (window.GameApp && typeof window.GameApp.showToast === 'function' && res && res.error) {
        window.GameApp.showToast('⚠️ AVISO', res.error);
      }
      renderMissionsScreen();
    }
  }

  function init() {
    if (initialized) {
      refresh();
      return;
    }
    cacheElements();
    initialized = true;

    if (els.btnOpenMissions) {
      els.btnOpenMissions.addEventListener('click', () => openMissionsScreen('menu'));
    }
    if (els.menuXpCard) {
      els.menuXpCard.addEventListener('click', () => openMissionsScreen('menu'));
      els.menuXpCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openMissionsScreen('menu');
        }
      });
    }
    if (els.btnGoMissions) {
      els.btnGoMissions.addEventListener('click', () => openMissionsScreen('gameover'));
    }
    if (els.btnCloseMissions) {
      els.btnCloseMissions.addEventListener('click', closeMissionsScreen);
    }
    if (els.tabDaily) {
      els.tabDaily.addEventListener('click', () => setTab('daily'));
    }
    if (els.tabWeekly) {
      els.tabWeekly.addEventListener('click', () => setTab('weekly'));
    }
    if (els.missionsList) {
      els.missionsList.addEventListener('click', handleClaimDelegation);
    }
    if (els.missionsPendingList) {
      els.missionsPendingList.addEventListener('click', handleClaimDelegation);
    }

    refresh();
  }

  return Object.freeze({
    init,
    refresh,
    openMissionsScreen,
    onScreenChange
  });
})();
