/* ==========================================================================
   Super Flap — Fase 3: Animação Reativa de Fauna e Captura Física de Pássaros
   Módulo leve (sem dependências, sem alocações contínuas no loop).
   ========================================================================== */

window.AnimalAnimation = (() => {
  'use strict';

  const MAX_CATCH_VISUALS = 8;
  const FEATHERS_PER_CATCH = 5;

  function clamp(v, minV, maxV) {
    return v < minV ? minV : (v > maxV ? maxV : v);
  }

  // Pool pré-alocado para evitar criação contínua de arrays/objetos a cada captura
  const catchPool = [];
  for (let i = 0; i < MAX_CATCH_VISUALS; i++) {
    const feathers = [];
    for (let f = 0; f < FEATHERS_PER_CATCH; f++) {
      feathers.push({ x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, len: 5 });
    }
    catchPool.push({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      timer: 0,
      duration: 0.28,
      species: null,
      coinValue: 2,
      feathers
    });
  }

  function clearCatchVisuals() {
    for (let i = 0; i < catchPool.length; i++) {
      catchPool[i].active = false;
    }
  }

  /**
   * Inicia reação visual breve de impacto físico quando a pata acerta um pássaro
   * (crédito de moedas/score já ocorreu instantaneamente no motor de jogo).
   */
  function startBirdCatch(bird, coinValue = 2, impactDirX = 1) {
    if (!bird) return;
    let slot = null;
    for (let i = 0; i < catchPool.length; i++) {
      if (!catchPool[i].active) {
        slot = catchPool[i];
        break;
      }
    }
    if (!slot) {
      // Reaproveita o registro mais avançado caso todos os slots estejam ocupados
      slot = catchPool[0];
      for (let i = 1; i < catchPool.length; i++) {
        if (catchPool[i].timer > slot.timer) slot = catchPool[i];
      }
    }

    slot.active = true;
    slot.x = bird.x;
    slot.y = bird.y;
    slot.vx = (impactDirX >= 0 ? 115 : -85);
    slot.vy = -145;
    slot.rot = 0;
    slot.timer = 0;
    slot.duration = 0.28;
    slot.species = bird.species || null;
    slot.coinValue = coinValue || 2;

    for (let f = 0; f < FEATHERS_PER_CATCH; f++) {
      const ang = (f / FEATHERS_PER_CATCH) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = 75 + (f % 3) * 32;
      const ft = slot.feathers[f];
      ft.x = bird.x;
      ft.y = bird.y;
      ft.vx = Math.cos(ang) * spd + 45;
      ft.vy = Math.sin(ang) * spd - 45;
      ft.rot = ang;
      ft.vr = (f % 2 === 0 ? 1 : -1) * (8 + f * 2);
      ft.len = 4.2 + (f % 3) * 1.1;
    }
  }

  /**
   * Atualiza estado visual dos pássaros capturados em transição para moedas
   * + parâmetros comportamentais suaves das aves e cobras ativas.
   */
  function updateAnimals(birds, snakes, players, activeSpeed, dt, time) {
    // 1. Pássaros já capturados animando conversão em moedas
    for (let i = 0; i < catchPool.length; i++) {
      const c = catchPool[i];
      if (!c.active) continue;
      c.timer += dt;
      if (c.timer >= c.duration) {
        c.active = false;
        continue;
      }
      c.x += (c.vx - activeSpeed * 0.45) * dt;
      c.vx *= Math.pow(0.08, dt);
      c.y += c.vy * dt;
      c.vy += 480 * dt;
      c.rot += 15 * dt;

      for (let f = 0; f < FEATHERS_PER_CATCH; f++) {
        const ft = c.feathers[f];
        ft.x += (ft.vx - activeSpeed * 0.35) * dt;
        ft.y += ft.vy * dt;
        ft.vy += 240 * dt;
        ft.vx *= Math.pow(0.2, dt);
        ft.rot += ft.vr * dt;
      }
    }

    // Encontrar referência de jogador vivo mais próximo por entidade
    const hasPlayers = Array.isArray(players) && players.length > 0;
    if (Array.isArray(birds)) {
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        if (!b || b.caught || b.dead) continue;

        let minDist = 9999;
        let targetDy = 0;
        let targetDx = 999;
        if (hasPlayers) {
          for (let pIdx = 0; pIdx < players.length; pIdx++) {
            const p = players[pIdx];
            if (!p || !p.alive) continue;
            const dx = b.x - p.x;
            const dy = p.y - b.y;
            const d = Math.hypot(dx, dy);
            if (d < minDist) {
              minDist = d;
              targetDx = dx;
              targetDy = dy;
            }
          }
        }

        if (b.kind === 'eagle') {
          // Águia predadora: voa alto em patrulha e decide quando mergulhar próximo ao gatinho
          const isDiving = b.swoopState === 'diving';
          const isPullup = b.swoopState === 'pullup';
          const diveVelSlope = b.swoopVy || 0;
          const nearApproach = isDiving || (targetDx > -24 && targetDx < 245 && minDist < 260) ? 1 : 0;
          let desiredPitch = 0;
          if (isDiving) {
            desiredPitch = clamp(-diveVelSlope * 0.0020, -0.45, 0.38);
          } else if (isPullup) {
            desiredPitch = -0.26;
          } else {
            const vertSlope = Math.cos(time * (b.waveHz || 1.7) + (b.phase || 0)) * (b.amp || 10);
            desiredPitch = clamp(-vertSlope * 0.008, -0.2, 0.2);
          }
          const curPitch = Number.isFinite(b.pitch) ? b.pitch : 0;
          b.pitch = curPitch + (desiredPitch - curPitch) * Math.min(1, dt * (isDiving ? 12 : 7));
          const curTalon = Number.isFinite(b.talonExtend) ? b.talonExtend : 0;
          b.talonExtend = curTalon + (nearApproach - curTalon) * Math.min(1, dt * 10);
          b.alert = nearApproach;
          if (b.hitTimer > 0) {
            b.hitTimer = Math.max(0, b.hitTimer - dt);
            b.pitch = -0.35 * (b.hitTimer / 0.30);
          }
        } else {
          // Pássaro amigável: inclinação natural no voo + leve sobressalto se gato se aproximar rápido
          const vertSlope = Math.cos(time * (b.waveHz || 2.5) + (b.phase || 0)) * (b.amp || 11);
          b.pitch = Math.max(-0.2, Math.min(0.2, -vertSlope * 0.009));
          const startle = (minDist < 125 && targetDx > -15) ? 1 : 0;
          const curStartle = Number.isFinite(b.startle) ? b.startle : 0;
          b.startle = curStartle + (startle - curStartle) * Math.min(1, dt * 10);
        }
      }
    }

    if (Array.isArray(snakes)) {
      for (let i = 0; i < snakes.length; i++) {
        const s = snakes[i];
        if (!s) continue;
        let nearThreat = 0;
        if (hasPlayers) {
          for (let pIdx = 0; pIdx < players.length; pIdx++) {
            const p = players[pIdx];
            if (!p || !p.alive) continue;
            const d = Math.hypot(s.x - p.x, s.y - p.y);
            if (d < 165) {
              nearThreat = Math.max(nearThreat, Math.min(1, (165 - d) / 110));
            }
          }
        }
        const curAlert = Number.isFinite(s.alert) ? s.alert : 0;
        s.alert = curAlert + (nearThreat - curAlert) * Math.min(1, dt * 8);
        if (s.strikeTimer > 0) {
          s.strikeTimer = Math.max(0, s.strikeTimer - dt);
        }
      }
    }
  }

  /**
   * Renderiza pássaros em animação rápida de contato + penas virando moeda dourada.
   */
  function drawCaughtBirds(ctx, viewportW, quality = 'high') {
    for (let i = 0; i < catchPool.length; i++) {
      const c = catchPool[i];
      if (!c.active) continue;
      if (c.x < -60 || c.x > viewportW + 80) continue;

      const prog = Math.min(1, c.timer / c.duration);
      const sp = c.species || { body: '#facc15', belly: '#fef9c3', wing: '#d97706' };

      // 1. Penas coloridas se soltando com o impacto da pata
      if (quality !== 'low') {
        const featherAlpha = Math.max(0, 1 - prog * 1.15);
        ctx.save();
        ctx.globalAlpha = featherAlpha;
        ctx.fillStyle = sp.body;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.lineWidth = 0.7;
        for (let f = 0; f < FEATHERS_PER_CATCH; f++) {
          const ft = c.feathers[f];
          ctx.save();
          ctx.translate(ft.x, ft.y);
          ctx.rotate(ft.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, ft.len, 1.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      // 2. Transição visual suave: silhueta girando pelo tapa -> explosão em moeda dourada brilhante
      ctx.save();
      ctx.translate(c.x, c.y);
      if (prog < 0.58) {
        const sc = 1 - prog * 0.45;
        ctx.rotate(c.rot);
        ctx.scale(sc, sc);
        ctx.globalAlpha = 1 - prog * 0.55;
        ctx.fillStyle = sp.body;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = sp.belly;
        ctx.beginPath();
        ctx.ellipse(-2, 1.5, 5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const coinT = (prog - 0.58) / 0.42;
        const coinScale = 0.7 + Math.sin(coinT * Math.PI) * 0.55;
        ctx.globalAlpha = Math.max(0, 1 - coinT * 0.8);
        ctx.scale(coinScale * Math.max(0.25, Math.abs(Math.cos(coinT * Math.PI * 2))), coinScale);
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, 0, 7.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  return {
    updateAnimals,
    startBirdCatch,
    clearCatchVisuals,
    drawCaughtBirds
  };
})();
