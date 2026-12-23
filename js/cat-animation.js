/* ==========================================================================
   Super Flap — Fase 3: Sistema de Animação Procedural Avançada do Gato
   Antecipação, Transferência de Peso, Follow-Through, Molas e Contato Físico.
   Implementação leve sem alocações contínuas no loop de jogo.
   ========================================================================== */

window.CatAnimation = (() => {
  'use strict';

  const STATE_PRIORITY = {
    idle: 0,
    look: 1,
    lick: 1,
    ready: 1,
    collect: 2,
    jump_anticipation: 2,
    jump: 2,
    airborne: 2,
    fall: 2,
    landing: 2,
    mortal: 3,
    spiral: 3,
    recover: 4,
    damage: 5,
    gameover: 6
  };

  // Controle leve de qualidade adaptativa sem alocar arrays/objetos
  let avgFrameMs = 16.6;
  let badFpsAccumSec = 0;
  let goodFpsAccumSec = 0;
  let qualityLevel = 'high'; // 'high' | 'medium' | 'low'

  function updateQuality(dt, hidden = false) {
    if (hidden) return qualityLevel;
    const sampleMs = Math.min(80, Math.max(4, dt * 1000));
    avgFrameMs = avgFrameMs * 0.92 + sampleMs * 0.08;

    if (avgFrameMs > 28) {
      badFpsAccumSec += dt;
      goodFpsAccumSec = 0;
      if (badFpsAccumSec > 1.8) {
        qualityLevel = avgFrameMs > 38 ? 'low' : 'medium';
      }
    } else if (avgFrameMs < 20) {
      goodFpsAccumSec += dt;
      badFpsAccumSec = 0;
      if (goodFpsAccumSec > 3.0) {
        qualityLevel = 'high';
      }
    } else {
      badFpsAccumSec = Math.max(0, badFpsAccumSec - dt * 0.5);
    }
    return qualityLevel;
  }

  function getQuality() {
    return qualityLevel;
  }

  function stepSpring(pos, vel, target, stiffness, damping, dt) {
    const force = (target - pos) * stiffness - vel * damping;
    const nextVel = vel + force * dt;
    const nextPos = pos + nextVel * dt;
    return [nextPos, nextVel];
  }

  function clamp(v, minV, maxV) {
    return v < minV ? minV : (v > maxV ? maxV : v);
  }

  function smoothTowards(cur, target, speed, dt) {
    const t = Math.min(1, dt * speed);
    return cur + (target - cur) * t;
  }

  function easeOutCubic(t) {
    const u = 1 - Math.max(0, Math.min(1, t));
    return 1 - u * u * u;
  }

  /**
   * Cria rig pré-alocado por jogador (P1 / P2) para zero GC no loop principal.
   */
  function createRig() {
    return {
      state: 'idle',
      prevState: 'idle',
      stateTimer: 0,
      damageVariant: 'none', // 'snake' | 'eagle' | 'cone' | 'abyss'
      damageTimer: 0,
      recoverTimer: 0,
      landingTimer: 0,
      landingImpact: 0,
      jumpPulseTimer: 0,
      collectTimer: 0,
      collectTargetX: 20,
      collectTargetY: -6,
      wasOnGround: true,
      prevVy: 0,
      groundedNearGround: false,

      // Molas do tronco e centro de massa
      torsoY: 0,
      torsoYv: 0,
      torsoPitch: 0,
      torsoPitchV: 0,
      stretchX: 1,
      stretchY: 1,
      stretchYv: 0,
      rollBias: 0,

      // Molas da cabeça, olhar e orelhas (follow-through natural)
      headY: 0,
      headYv: 0,
      headPitch: 0,
      headPitchV: 0,
      lookX: 0,
      lookY: 0,
      targetLookX: 0,
      targetLookY: 0,
      earFlatten: 0,
      earFlattenV: 0,

      // Follow-through defasado da cauda e ciclo de marcha sincronizado à velocidade real
      tailLift: 0,
      tailLiftV: 0,
      tailTipLag: 0,
      tailTipLagV: 0,
      gaitPhase: 0,

      // Alvos IK suavizados (pré-alocados)
      bFootA: { x: -11, y: 18 },
      bFootB: { x: -7, y: 18 },
      fFootA: { x: 10, y: 18 },
      fFootB: { x: 7, y: 18 },

      // Contexto perceptual de ameaça / alvo
      nearBirdDist: 999,
      nearSnakeDist: 999,
      nearEagleDist: 999
    };
  }

  function resetRig(rig) {
    if (!rig) return;
    rig.state = 'ready';
    rig.prevState = 'ready';
    rig.stateTimer = 0;
    rig.damageVariant = 'none';
    rig.damageTimer = 0;
    rig.gaitPhase = 0;
    rig.recoverTimer = 0;
    rig.landingTimer = 0;
    rig.landingImpact = 0;
    rig.jumpPulseTimer = 0;
    rig.collectTimer = 0;
    rig.wasOnGround = true;
    rig.prevVy = 0;
    rig.torsoY = 0;
    rig.torsoYv = 0;
    rig.torsoPitch = 0;
    rig.torsoPitchV = 0;
    rig.stretchX = 1;
    rig.stretchY = 1;
    rig.stretchYv = 0;
    rig.rollBias = 0;
    rig.headY = 0;
    rig.headYv = 0;
    rig.headPitch = 0;
    rig.headPitchV = 0;
    rig.lookX = 0;
    rig.lookY = 0;
    rig.targetLookX = 0;
    rig.targetLookY = 0;
    rig.earFlatten = 0;
    rig.earFlattenV = 0;
    rig.tailLift = 0;
    rig.tailLiftV = 0;
    rig.tailTipLag = 0;
    rig.tailTipLagV = 0;
    rig.bFootA.x = -11; rig.bFootA.y = 18;
    rig.bFootB.x = -7;  rig.bFootB.y = 18;
    rig.fFootA.x = 10;  rig.fFootA.y = 18;
    rig.fFootB.x = 7;   rig.fFootB.y = 18;
  }

  function notifyJump(rig) {
    if (!rig) return;
    // Impulso visual imediato sem atrasar a saída física do chão
    rig.jumpPulseTimer = 0.085;
    rig.stretchYv = 3.2;
    rig.torsoYv = -70;
    rig.tailLiftV += 1.6;
  }

  function notifyBirdCatch(rig, birdDx, birdDy, gravityDir = 1) {
    if (!rig) return;
    rig.collectTimer = 0.30;
    // Converte deslocamento relativo ao eixo canônico local (compatível com gravidade normal e invertida)
    rig.collectTargetX = clamp(birdDx, 8, 29);
    rig.collectTargetY = clamp(birdDy * gravityDir, -20, 14);
    rig.torsoPitchV += 1.2;
    rig.stretchYv -= 1.0;
  }

  function notifyDodge(rig) {
    if (!rig) return;
    rig.recoverTimer = Math.max(rig.recoverTimer, 0.28);
    rig.torsoYv = -85;
    rig.torsoPitchV = -5.5;
    rig.stretchYv = 2.8;
    rig.tailLiftV += 2.2;
    rig.earFlatten = 0.65;
  }

  function notifyDamage(rig, variant = 'cone') {
    if (!rig) return;
    rig.damageVariant = variant;
    if (variant === 'snake') {
      // Susto e arqueamento defensivo rápido ao ser picado por cobra
      rig.damageTimer = 0.44;
      rig.torsoYv = -185;
      rig.torsoPitchV = -6.5;
      rig.headPitchV = -7.0;
      rig.earFlatten = 1.0;
      rig.stretchYv = -3.8;
    } else if (variant === 'eagle') {
      // Impacto aéreo assimétrico e desequilíbrio pelo mergulho da águia
      rig.damageTimer = 0.50;
      rig.torsoYv = 145;
      rig.torsoPitchV = 8.2;
      rig.rollBias = 0.65;
      rig.headPitchV = 5.5;
      rig.earFlatten = 0.95;
      rig.stretchYv = 3.4;
    } else if (variant === 'abyss') {
      rig.damageTimer = 0.42;
      rig.torsoYv = -120;
      rig.earFlatten = 0.8;
      rig.stretchYv = -2.6;
    } else {
      // Tropeço frontal no cone
      rig.damageTimer = 0.40;
      rig.torsoYv = -95;
      rig.torsoPitchV = -4.8;
      rig.headPitchV = 4.2;
      rig.earFlatten = 0.85;
      rig.stretchYv = 2.6;
    }
    rig.recoverTimer = 0.35;
  }

  function walkFootTarget(hipX, phase, strideX, liftY, footR) {
    // Passo felino real (sequência lateral): apoio longo no chão sincronizado à velocidade + balanço rápido à frente.
    const TWO_PI = Math.PI * 2;
    let u = (phase % TWO_PI) / TWO_PI;
    if (u < 0) u += 1;
    const duty = 0.56;
    if (u < duty) {
      const k = u / duty;
      return [hipX + strideX * (0.5 - k), footR];
    }
    const k = (u - duty) / (1 - duty);
    const e = k * k * (3 - 2 * k);
    return [hipX + strideX * (-0.5 + e), footR - Math.sin(k * Math.PI) * liftY];
  }

  function gallopFootTarget(hipX, phase, strideX, liftY, footR) {
    // Ciclo anatômico felino (Muybridge rotary gallop): fase de apoio firme no solo + balanço rápido à frente
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const inSwing = c > 0.12;
    const lift = inSwing ? Math.pow((c - 0.12) / 0.88, 1.12) * liftY : 0;
    const reachX = inSwing ? s * (strideX * 1.12) : s * strideX;
    return [hipX + reachX, footR - lift];
  }

  /**
   * Atualiza todas as molas, transições, antecipação e alvos IK para o jogador.
   */
  function updatePlayerRig(p, dt, time, context) {
    if (!p || !p.rig) return;
    const rig = p.rig;
    const gravDir = context && context.gravityDir === -1 ? -1 : 1;
    const r = p.radius || 18;
    const groundDist = context && Number.isFinite(context.groundDist) ? context.groundDist : 999;
    const speedPx = context && Number.isFinite(context.speed) ? context.speed : 155;
    const speedRatio = clamp(speedPx / 155, 0.75, 2.35);
    const strideFreq = 13.8 * Math.pow(speedRatio, 0.85);
    rig.gaitPhase = ((rig.gaitPhase || 0) + dt * strideFreq) % (Math.PI * 200);

    // 1. Detectar pouso real (transição ar -> solo) antes de atualizar estados
    if (!rig.wasOnGround && p.onGround) {
      const impactSpeed = Math.abs(rig.prevVy);
      const normImpact = clamp(impactSpeed / 560, 0.25, 1.25);
      rig.landingImpact = normImpact;
      rig.landingTimer = 0.24;
      // Absorção imediata e firme nas articulações + follow-through de cabeça e cauda
      rig.torsoY = clamp(2.5 + normImpact * 4.5, 0, 7.5);
      rig.torsoYv = 42 * normImpact;
      rig.stretchYv = -4.4 * normImpact;
      rig.headYv = 28 * normImpact;
      rig.headPitchV = 3.6 * normImpact;
      rig.tailLiftV = -2.4 * normImpact;
    }
    rig.wasOnGround = p.onGround;
    rig.prevVy = p.vy;

    // Contadores de timers de ações
    if (rig.damageTimer > 0) rig.damageTimer = Math.max(0, rig.damageTimer - dt);
    else if (rig.recoverTimer > 0) rig.recoverTimer = Math.max(0, rig.recoverTimer - dt);
    if (rig.landingTimer > 0) rig.landingTimer = Math.max(0, rig.landingTimer - dt);
    if (rig.jumpPulseTimer > 0) rig.jumpPulseTimer = Math.max(0, rig.jumpPulseTimer - dt);
    if (rig.collectTimer > 0) rig.collectTimer = Math.max(0, rig.collectTimer - dt);

    // 2. Avaliar percepção ambiental sem alocar memória
    const birds = context && context.birds;
    const snakes = context && context.snakes;
    let nearBird = null;
    let nearBirdDist = 175;
    let nearEagleDist = 230;
    let nearEagleDy = 0;
    let nearEagleDiving = false;
    let nearSnakeDist = 165;
    let nearSnakeDx = 0;

    if (birds && birds.length > 0) {
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        if (!b || b.caught) continue;
        const dx = b.x - p.x;
        const dy = (b.y - p.y) * gravDir;
        if (dx < -35 || dx > 240) continue;
        const d = Math.hypot(dx, dy);
        if (b.kind === 'eagle') {
          if (d < nearEagleDist) {
            nearEagleDist = d;
            nearEagleDy = dy;
            nearEagleDiving = b.swoopState === 'diving';
          }
        } else if (d < nearBirdDist) {
          nearBirdDist = d;
          nearBird = b;
        }
      }
    }
    if (snakes && snakes.length > 0) {
      for (let i = 0; i < snakes.length; i++) {
        const s = snakes[i];
        if (!s) continue;
        const dx = s.x - p.x;
        const dy = (s.y - p.y) * gravDir;
        if (dx < -30 || dx > 170) continue;
        const d = Math.hypot(dx, dy);
        if (d < nearSnakeDist) {
          nearSnakeDist = d;
          nearSnakeDx = dx;
        }
      }
    }
    rig.nearBirdDist = nearBirdDist;
    rig.nearSnakeDist = nearSnakeDist;
    rig.nearEagleDist = nearEagleDist;

    // Direção de olhar contextual (pássaro > águia > cobra > horizonte à frente)
    let wantLookX = 0.28;
    let wantLookY = 0;
    let wantEarFlat = 0;
    if (rig.damageTimer > 0) {
      wantLookX = -0.35;
      wantLookY = rig.damageVariant === 'snake' ? 0.6 : -0.5;
      wantEarFlat = 0.95;
    } else if (nearEagleDist < 210) {
      wantLookX = 0.55;
      wantLookY = clamp(nearEagleDy / 110, -0.95, 0.5);
      wantEarFlat = clamp((210 - nearEagleDist) / 170, 0.2, 0.72);
    } else if (nearSnakeDist < 155) {
      wantLookX = nearSnakeDx >= 0 ? 0.5 : -0.4;
      wantLookY = 0.68;
      wantEarFlat = clamp((155 - nearSnakeDist) / 140, 0.2, 0.68);
    } else if (nearBird) {
      wantLookX = clamp((nearBird.x - p.x) / 110, -0.3, 0.95);
      wantLookY = clamp(((nearBird.y - p.y) * gravDir) / 95, -0.85, 0.65);
    } else if (!p.onGround) {
      wantLookY = clamp((p.vy * gravDir) / 620, -0.65, 0.65);
    }
    rig.lookX = smoothTowards(rig.lookX, wantLookX, 11, dt);
    rig.lookY = smoothTowards(rig.lookY, wantLookY, 11, dt);

    // 3. Máquina de estados com hierarquia de prioridades explícita
    let nextState = 'idle';
    if (!p.alive) {
      nextState = 'gameover';
    } else if (rig.damageTimer > 0) {
      nextState = 'damage';
    } else if (rig.recoverTimer > 0) {
      nextState = 'recover';
    } else if (p.trick === 'mortal') {
      nextState = 'mortal';
    } else if (p.trick === 'spiral') {
      nextState = 'spiral';
    } else if (p.introState) {
      nextState = p.introState === 'grooming' ? 'lick' : 'ready';
    } else if (!p.onGround) {
      const localVy = p.vy * gravDir;
      if (rig.collectTimer > 0) {
        nextState = 'collect';
      } else if (rig.jumpPulseTimer > 0) {
        nextState = 'jump_anticipation';
      } else if (localVy < -85) {
        nextState = 'jump';
      } else if (localVy > 95) {
        nextState = 'fall';
      } else {
        nextState = 'airborne';
      }
    } else if (rig.landingTimer > 0) {
      nextState = 'landing';
    } else if (rig.collectTimer > 0) {
      nextState = 'collect';
    } else if (nearBird || nearSnakeDist < 145 || nearEagleDist < 185) {
      nextState = 'look';
    } else {
      nextState = 'idle';
    }

    if (nextState !== rig.state) {
      rig.prevState = rig.state;
      rig.state = nextState;
      rig.stateTimer = 0;
    } else {
      rig.stateTimer += dt;
    }

    // 4. Alvos físicos das molas para o estado atual (preservando transferência de peso e follow-through)
    const localVy = p.vy * gravDir;
    const isNearLanding = !p.onGround && localVy > 80 && groundDist < 58 && groundDist > 0;
    const preLandFactor = isNearLanding ? clamp(1 - (groundDist / 58), 0, 1) : 0;

    let wantTorsoY = 0;
    let wantPitch = 0;
    let wantStretchY = 1.0;
    let wantHeadY = 0;
    let wantHeadPitch = 0;
    let wantTailLift = 0;
    let stK = 220;
    let stC = 14;

    if (rig.state === 'damage') {
      if (rig.damageVariant === 'snake') {
        const sProg = clamp(rig.damageTimer / 0.44, 0, 1);
        wantTorsoY = -5.5 * sProg;
        wantPitch = -0.32 * sProg;
        wantHeadPitch = -0.25 * sProg;
        wantStretchY = 0.88;
        wantTailLift = -0.45;
      } else if (rig.damageVariant === 'eagle') {
        const eProg = clamp(rig.damageTimer / 0.50, 0, 1);
        wantTorsoY = 4.2 * eProg;
        wantPitch = 0.34 * eProg;
        wantHeadPitch = 0.28 * eProg;
        wantStretchY = 1.12;
        wantTailLift = 0.5;
      } else {
        wantTorsoY = -2.5;
        wantPitch = -0.22;
        wantStretchY = 0.92;
      }
      stK = 310;
      stC = 15;
    } else if (rig.state === 'landing') {
      const lRatio = clamp(rig.landingTimer / 0.24, 0, 1);
      const comp = easeOutCubic(lRatio) * rig.landingImpact;
      wantTorsoY = 2.8 * comp;
      wantPitch = 0.09 * comp;
      wantStretchY = 1 - 0.14 * comp;
      wantHeadY = 1.6 * comp;
      wantHeadPitch = 0.10 * comp;
      wantTailLift = -0.35 * comp;
      stK = 290;
      stC = 17;
    } else if (rig.state === 'jump_anticipation') {
      wantTorsoY = 2.2;
      wantPitch = -0.14;
      wantStretchY = 1.10;
      wantHeadY = -1.0;
      wantTailLift = 0.35;
      stK = 280;
      stC = 13;
    } else if (rig.state === 'collect') {
      // Inclina o tronco e ombro para estender a pata no exato alcance visual do pássaro
      const cRatio = Math.sin(Math.min(1, rig.collectTimer / 0.30) * Math.PI);
      wantTorsoY = -1.5 * cRatio;
      wantPitch = clamp(rig.collectTargetY * 0.015, -0.26, 0.26) * cRatio;
      wantStretchY = 1 + 0.06 * cRatio;
      wantHeadPitch = wantPitch * 0.7;
      wantTailLift = 0.25 * cRatio;
    } else if (!p.onGround) {
      const vNorm = clamp(localVy / 520, -1, 1);
      wantPitch = vNorm * 0.34;
      wantStretchY = vNorm < 0 ? 0.96 - preLandFactor * 0.04 : (1.02 - preLandFactor * 0.05);
      wantHeadPitch = -vNorm * 0.10; // Cabeça estabiliza olhando à frente (follow-through suave)
      wantTailLift = vNorm * 0.38;
    } else {
      // Galope rotatório felino real sincronizado com speedRatio (flexão e extensão vertebral dinâmica)
      const gPhase = rig.gaitPhase || 0;
      const spineWave = Math.cos(gPhase);
      const stridePulse = Math.sin(gPhase * 2);
      const sprintLean = clamp((speedRatio - 1) * 0.08, 0, 0.09);
      wantTorsoY = -0.6 + stridePulse * (0.72 + speedRatio * 0.28) + clamp((speedRatio - 1) * 0.9, 0, 1.2);
      wantPitch = sprintLean + spineWave * (0.052 + speedRatio * 0.018);
      wantStretchY = 0.98 - spineWave * clamp(0.032 + speedRatio * 0.018, 0.03, 0.062);
      wantHeadY = -spineWave * 0.55 * speedRatio;
      wantHeadPitch = -wantPitch * 0.72; // Estabilização vestíbulo-ocular real da cabeça ao correr!
      wantTailLift = Math.sin(gPhase - 0.65) * 0.26 * speedRatio;
      if (nearSnakeDist < 140) {
        // Postura sutil de alerta e preparo corporal ao enxergar serpente à frente
        wantTorsoY -= 1.8;
        wantPitch -= 0.06;
      } else if (nearEagleDist < 205 || nearEagleDiving) {
        // Abaixa o corpo de forma ágil para esquivar sob ou preparar salto contra mergulho da águia
        wantTorsoY += nearEagleDiving ? 3.0 : 1.6;
        wantPitch += nearEagleDiving ? 0.10 : 0.05;
        wantStretchY = nearEagleDiving ? 0.91 : 0.97;
      }
      if (nearBird) {
        wantHeadPitch = clamp(((nearBird.y - p.y) * gravDir) * 0.003, -0.22, 0.15);
      }
    }

    // Atualizar molas independentes
    [rig.torsoY, rig.torsoYv] = stepSpring(rig.torsoY, rig.torsoYv, wantTorsoY, stK, stC, dt);
    [rig.torsoPitch, rig.torsoPitchV] = stepSpring(rig.torsoPitch, rig.torsoPitchV, wantPitch, 210, 14, dt);
    [rig.stretchY, rig.stretchYv] = stepSpring(rig.stretchY, rig.stretchYv, wantStretchY, 240, 15, dt);
    rig.stretchX = 1 / clamp(rig.stretchY, 0.84, 1.18);

    // Follow-through da cabeça, orelhas e cauda (frequência um pouco menor para atraso orgânico)
    [rig.headY, rig.headYv] = stepSpring(rig.headY, rig.headYv, wantHeadY, 175, 13, dt);
    [rig.headPitch, rig.headPitchV] = stepSpring(rig.headPitch, rig.headPitchV, wantHeadPitch, 165, 12, dt);
    [rig.earFlatten, rig.earFlattenV] = stepSpring(rig.earFlatten, rig.earFlattenV, wantEarFlat, 190, 14, dt);
    [rig.tailLift, rig.tailLiftV] = stepSpring(rig.tailLift, rig.tailLiftV, wantTailLift, 145, 10.5, dt);
    [rig.tailTipLag, rig.tailTipLagV] = stepSpring(rig.tailTipLag, rig.tailTipLagV, rig.tailLift * 1.35 + rig.torsoPitch * 1.6, 115, 8.5, dt);
    rig.rollBias = smoothTowards(rig.rollBias, 0, 6.5, dt);

    // 5. Alvos IK suavizados das patas (antecipando pouso e contato com pássaros)
    let tBX = -11, tBY = r, tBX2 = -7, tBY2 = r;
    let tFX = 10,  tFY = r, tFX2 = 7,  tFY2 = r;
    let pawLerp = 18;

    if (rig.state === 'damage') {
      if (rig.damageVariant === 'snake') {
        tBX = -13; tBY = 12; tBX2 = -9; tBY2 = 13;
        tFX = 14;  tFY = 7;  tFX2 = 9;  tFY2 = 10;
      } else if (rig.damageVariant === 'eagle') {
        tBX = -17; tBY = 15; tBX2 = -13; tBY2 = 16;
        tFX = 15;  tFY = 15; tFX2 = 11;  tFY2 = 16;
      } else {
        tBX = -14; tBY = 14; tBX2 = -10; tBY2 = 15;
        tFX = 13;  tFY = 12; tFX2 = 10;  tFY2 = 14;
      }
      pawLerp = 26;
    } else if (p.onGround) {
      // Sequência assimétrica real de 4 tempos (Galope Rotatório de Muybridge: Posterior 1 -> Posterior 2 -> Anterior 1 -> Anterior 2)
      const run = rig.gaitPhase || (time * 14.0);
      const strideBoost = clamp(0.88 + speedRatio * 0.18, 0.9, 1.32);
      const liftBoost = clamp(0.90 + speedRatio * 0.16, 0.9, 1.28);
      const landPush = rig.landingTimer > 0 ? clamp(rig.landingTimer / 0.24, 0, 1) * rig.landingImpact * 3.2 : 0;
      [tBX2, tBY2] = gallopFootTarget(-10.5, run + 0.00, 8.2 * strideBoost, 5.4 * liftBoost, r); // Posterior traseira
      [tBX,  tBY]  = gallopFootTarget(-9.0,  run + 0.72, 8.8 * strideBoost, 5.8 * liftBoost, r); // Posterior líder à frente
      [tFX2, tFY2] = gallopFootTarget(8.5,   run + 2.38, 8.8 * strideBoost, 5.8 * liftBoost, r); // Anterior traseira
      [tFX,  tFY]  = gallopFootTarget(10.0,  run + 3.12, 9.6 * strideBoost, 6.2 * liftBoost, r); // Anterior líder mais avançada
      // Amortece elevação durante compressão de pouso para os pés acomodarem no piso
      if (landPush > 0.1) {
        tBY = Math.min(r, tBY + landPush);
        tBY2 = Math.min(r, tBY2 + landPush);
        tFY = Math.min(r, tFY + landPush);
        tFY2 = Math.min(r, tFY2 + landPush);
      }
      pawLerp = 22 * Math.max(1, speedRatio * 0.95);
    } else if (p.trick === 'mortal') {
      const spinProgress = Math.min(1, Math.abs(p.trickAngle) / (Math.PI * 2));
      const tuck = Math.sin(Math.min(1, spinProgress * 1.18) * Math.PI);
      const uncoil = Math.max(0, (spinProgress - 0.76) / 0.24);
      tBX = -12 + tuck * 7 - uncoil * 2; tBY = 16 - tuck * 6 + uncoil * 2;
      tBX2 = -9 + tuck * 5 - uncoil * 2; tBY2 = 16 - tuck * 6 + uncoil * 2;
      tFX = 11 - tuck * 6 + uncoil * 3;  tFY = 16 - tuck * 6 + uncoil * 2;
      tFX2 = 8 - tuck * 5 + uncoil * 2;  tFY2 = 16 - tuck * 6 + uncoil * 2;
      pawLerp = 30;
    } else if (p.trick === 'spiral') {
      const phi = p.trickAngle;
      const headPhi = phi + Math.sin(Math.min(1, Math.abs(phi) / (Math.PI * 2)) * Math.PI) * 0.65;
      const orbA = Math.sin(phi * 2) * 3.8;
      tBX = -16 + Math.cos(phi) * 2.5;     tBY = 11 + orbA;
      tBX2 = -13 - Math.cos(phi) * 2.5;    tBY2 = 12 - orbA;
      tFX = 16 - Math.cos(headPhi) * 2.5;  tFY = 10 - orbA;
      tFX2 = 13 + Math.cos(headPhi) * 2.5; tFY2 = 11 + orbA;
      pawLerp = 30;
    } else {
      const sway = Math.sin(time * 14) * 1.1;
      if (localVy < 0) {
        // Impulso: traseiras estendidas para trás (empurrão), dianteiras esticadas à frente como gato real saltando
        tBX = -20; tBY = 11 + sway;
        tBX2 = -17; tBY2 = 12.5 - sway;
        tFX = 19;  tFY = 8 - sway;
        tFX2 = 16;  tFY2 = 9.5 + sway;
      } else {
        // Queda + antecipação natural de aterrissagem quando se aproxima da plataforma
        const reachBoost = preLandFactor * 2.5;
        tBX = -11 - reachBoost; tBY = 16.5 + sway * 0.4 + reachBoost * 0.6;
        tBX2 = -7 - reachBoost; tBY2 = 16.5 - sway * 0.4 + reachBoost * 0.6;
        tFX = 11 + reachBoost;  tFY = 16.5 - sway * 0.4 + reachBoost * 0.6;
        tFX2 = 7 + reachBoost;  tFY2 = 16.5 + sway * 0.4 + reachBoost * 0.6;
      }
      // Antecipação sutil de preparação de ombro/pata ao ver pássaro próximo no ar
      if (nearBird && nearBirdDist < 95 && rig.collectTimer <= 0) {
        const prep = clamp((95 - nearBirdDist) / 70, 0, 1);
        tFX += 4 * prep;
        tFY -= 5 * prep;
      }
      pawLerp = 16;
    }

    // Contato físico direto ao coletar pássaro: estende fFootA exatamente ao ponto do pássaro!
    if (rig.collectTimer > 0 && !p.introState) {
      const swipeRatio = Math.sin(Math.min(1, rig.collectTimer / 0.28) * Math.PI);
      if (swipeRatio > 0.04) {
        tFX = 11 + (rig.collectTargetX - 11) * swipeRatio;
        tFY = 4 + (rig.collectTargetY - 4) * swipeRatio;
        pawLerp = 36;
      }
    }

    rig.bFootA.x = smoothTowards(rig.bFootA.x, tBX, pawLerp, dt);
    rig.bFootA.y = smoothTowards(rig.bFootA.y, tBY, pawLerp, dt);
    rig.bFootB.x = smoothTowards(rig.bFootB.x, tBX2, pawLerp, dt);
    rig.bFootB.y = smoothTowards(rig.bFootB.y, tBY2, pawLerp, dt);
    rig.fFootA.x = smoothTowards(rig.fFootA.x, tFX, pawLerp, dt);
    rig.fFootA.y = smoothTowards(rig.fFootA.y, tFY, pawLerp, dt);
    rig.fFootB.x = smoothTowards(rig.fFootB.x, tFX2, pawLerp, dt);
    rig.fFootB.y = smoothTowards(rig.fFootB.y, tFY2, pawLerp, dt);
  }

  /**
   * Coreografia procedural orgânica para o Menu Principal (Sem sequências robóticas rígidas):
   * Respira -> Olha ao redor -> Ergue pata -> 3..5 lambidas -> Abaixa pata -> Pausa -> Olha usuário ("VAMO LÁ!")
   */
  function updateMenuBehavior(menuCat, dt, onStateChange) {
    if (!menuCat) return;

    // Interações diretas do usuário (toque/carinho/mortal) têm prioridade máxima sobre ciclo automático
    if (menuCat.userHoldTimer > 0) {
      menuCat.userHoldTimer = Math.max(0, menuCat.userHoldTimer - dt);
      return;
    }

    menuCat.seqTimer = (menuCat.seqTimer || 0) - dt;
    if (menuCat.seqStep === 'lick') {
      menuCat.lickArmLift = smoothTowards(menuCat.lickArmLift || 0, 1, 9, dt);
      menuCat.pose = 'grooming';
      if (menuCat.seqTimer <= 0) {
        menuCat.seqStep = 'lowerPaw';
        menuCat.seqTimer = 0.45;
        menuCat.pose = 'idle';
        if (onStateChange) onStateChange('pause', false);
      }
    } else if (menuCat.seqStep === 'lowerPaw') {
      menuCat.lickArmLift = smoothTowards(menuCat.lickArmLift || 0, 0, 8, dt);
      menuCat.pose = 'idle';
      if (menuCat.seqTimer <= 0) {
        menuCat.seqStep = 'readyUser';
        menuCat.seqTimer = 2.6 + Math.random() * 1.1;
        menuCat.targetLookX = 0;
        menuCat.targetLookY = -0.08;
        menuCat.tailEnergy = 0.72;
        if (onStateChange) onStateChange('readyUser', true); // Exibe "VAMO LÁ!" elegante
      }
    } else if (menuCat.seqStep === 'readyUser') {
      menuCat.lickArmLift = smoothTowards(menuCat.lickArmLift || 0, 0, 10, dt);
      menuCat.pose = 'idle';
      if (menuCat.seqTimer <= 0) {
        menuCat.seqStep = 'idle';
        menuCat.seqTimer = 2.2 + Math.random() * 2.0;
        if (onStateChange) onStateChange('idle', false);
      }
    } else if (menuCat.seqStep === 'lookAround') {
      menuCat.lickArmLift = smoothTowards(menuCat.lickArmLift || 0, 0, 10, dt);
      menuCat.pose = 'idle';
      if (menuCat.seqTimer <= 0) {
        menuCat.seqStep = 'lick';
        menuCat.seqTimer = 2.3 + Math.random() * 1.4; // Varia quantidade natural de lambidas (3 a 5)
        menuCat.targetLookX = 0.12;
        menuCat.targetLookY = 0.32;
        if (onStateChange) onStateChange('lick', false);
      }
    } else {
      // idle natural com pequenas respirações e transição suave para olhar ao redor
      menuCat.lickArmLift = smoothTowards(menuCat.lickArmLift || 0, 0, 10, dt);
      menuCat.pose = 'idle';
      if (menuCat.seqTimer <= 0) {
        menuCat.seqStep = 'lookAround';
        menuCat.seqTimer = 1.4 + Math.random() * 1.1;
        menuCat.targetLookX = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.4);
        menuCat.targetLookY = (Math.random() - 0.5) * 0.45;
        if (onStateChange) onStateChange('lookAround', false);
      }
    }
  }

  return {
    STATE_PRIORITY,
    createRig,
    resetRig,
    notifyJump,
    notifyBirdCatch,
    notifyDodge,
    notifyDamage,
    updatePlayerRig,
    updateMenuBehavior,
    updateQuality,
    getQuality
  };
})();
