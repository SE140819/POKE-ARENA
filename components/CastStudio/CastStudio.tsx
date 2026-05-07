'use client';

import { useEffect, useRef, useState } from 'react';
import type { Move, Pokemon } from '@/lib/types';
import {
  resolveMoveVFX,
  spawnBurst,
  spawnProjectile,
  spawnSelfAura,
  updateParticle,
  drawParticle,
  type Particle,
  type ResolvedVFX,
} from './vfx';
import styles from './CastStudio.module.css';

const CANVAS_W = 720;
const CANVAS_H = 360;
const CASTER_X = 180;
const TARGET_X = 540;
const FLOOR_Y = 280;
const SPRITE_SIZE = 96;

type Phase = 'wind-up' | 'projectile' | 'burst' | 'impact' | 'cooldown';

interface CastingState {
  move: Move;
  phase: Phase;
  phaseStart: number;
  vfx: ResolvedVFX;
  isPhysical: boolean;
  isStatus: boolean;
}

interface AnimState {
  particles: Particle[];
  casting: CastingState | null;
  hp: number;
  maxHp: number;
  damage: { value: number; tStart: number } | null;
  casterFlash: number;
  casterOffsetX: number;
  targetShake: number;
  targetFlash: number;
  bgFlash: { color: string; alpha: number };
}

function gen5FrontSpriteUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${id}.gif`;
}

function gen5BackSpriteUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/back/${id}.gif`;
}

interface Props {
  caster: Pokemon;
  moves: Move[];
  target: Pokemon;
}

export function CastStudio({ caster, moves, target }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const casterElRef = useRef<HTMLImageElement | null>(null);
  const targetElRef = useRef<HTMLImageElement | null>(null);

  const animRef = useRef<AnimState>({
    particles: [],
    casting: null,
    hp: target.stats.hp,
    maxHp: target.stats.hp,
    damage: null,
    casterFlash: 0,
    casterOffsetX: 0,
    targetShake: 0,
    targetFlash: 0,
    bgFlash: { color: '#fff', alpha: 0 },
  });

  const [isCasting, setIsCasting] = useState(false);
  const [hp, setHp] = useState(target.stats.hp);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();

    function step(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = animRef.current;

      ctx!.fillStyle = '#0a0e1a';
      ctx!.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const floorGrad = ctx!.createLinearGradient(0, CANVAS_H * 0.55, 0, CANVAS_H);
      floorGrad.addColorStop(0, '#1f2937');
      floorGrad.addColorStop(1, '#0a0e1a');
      ctx!.fillStyle = floorGrad;
      ctx!.fillRect(0, CANVAS_H * 0.55, CANVAS_W, CANVAS_H * 0.45);

      ctx!.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx!.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const y = CANVAS_H * 0.55 + i * 14;
        ctx!.beginPath();
        ctx!.moveTo(0, y);
        ctx!.lineTo(CANVAS_W, y);
        ctx!.stroke();
      }

      s.casterFlash = 0;
      s.casterOffsetX = 0;
      s.targetShake = 0;
      s.targetFlash = 0;
      if (s.bgFlash.alpha > 0) s.bgFlash.alpha = Math.max(0, s.bgFlash.alpha - dt * 3.5);

      if (s.casting) {
        const elapsed = (now - s.casting.phaseStart) / 1000;
        const vfx = s.casting.vfx;

        if (s.casting.phase === 'wind-up') {
          s.casterOffsetX = Math.sin(elapsed * 32) * 5;
          s.casterFlash = Math.max(0, 0.7 - elapsed * 3.5);
          if (s.casting.isStatus) {
            spawnSelfAura(s.particles, CASTER_X, FLOOR_Y - SPRITE_SIZE * 0.5, vfx);
          }
          if (elapsed >= 0.22) {
            s.casting.phase = 'projectile';
            s.casting.phaseStart = now;
          }
        } else if (s.casting.phase === 'projectile') {
          if (s.casting.isStatus) {
            spawnSelfAura(s.particles, TARGET_X, FLOOR_Y - SPRITE_SIZE * 0.5, vfx);
            s.casting.phase = 'burst';
            s.casting.phaseStart = now;
          } else if (s.casting.isPhysical) {
            const dur = 0.28;
            const t = Math.min(1, elapsed / dur);
            s.casterOffsetX = (TARGET_X - CASTER_X - 110) * t;
            if (t >= 1) {
              spawnBurst(s.particles, TARGET_X, FLOOR_Y - SPRITE_SIZE * 0.5, vfx);
              if (vfx.bgFlash) s.bgFlash = { color: vfx.bgFlash, alpha: 0.55 };
              s.casting.phase = 'burst';
              s.casting.phaseStart = now;
            }
          } else {
            const dur = 0.32 / vfx.speed;
            const t = Math.min(1, elapsed / dur);
            spawnProjectile(
              s.particles,
              CASTER_X + 25,
              FLOOR_Y - SPRITE_SIZE * 0.55,
              TARGET_X,
              FLOOR_Y - SPRITE_SIZE * 0.55,
              vfx,
              t,
            );
            if (t >= 1) {
              spawnBurst(s.particles, TARGET_X, FLOOR_Y - SPRITE_SIZE * 0.5, vfx);
              if (vfx.bgFlash) s.bgFlash = { color: vfx.bgFlash, alpha: 0.55 };
              s.casting.phase = 'burst';
              s.casting.phaseStart = now;
            }
          }
        } else if (s.casting.phase === 'burst') {
          if (s.casting.isPhysical) {
            const back = Math.min(1, elapsed / 0.18);
            s.casterOffsetX = (TARGET_X - CASTER_X - 110) * (1 - back);
          }
          if (elapsed >= 0.18) {
            const power = s.casting.move.power ?? (s.casting.isStatus ? 0 : 50);
            const acc = s.casting.move.accuracy ?? 100;
            const hit = Math.random() * 100 < acc;
            const dmg = power === 0 ? 0 : (hit ? Math.max(1, Math.floor(power * 0.45 + Math.random() * 10)) : 0);
            s.hp = Math.max(0, s.hp - dmg);
            s.damage = { value: dmg, tStart: now };
            setHp(s.hp);
            s.casting.phase = 'impact';
            s.casting.phaseStart = now;
          }
        } else if (s.casting.phase === 'impact') {
          if (!s.casting.isStatus) {
            s.targetShake = Math.sin(elapsed * 55) * 7 * Math.max(0, 1 - elapsed * 3.5);
            s.targetFlash = Math.max(0, 0.85 - elapsed * 4.5);
          }
          if (elapsed >= 0.32) {
            s.casting.phase = 'cooldown';
            s.casting.phaseStart = now;
          }
        } else if (s.casting.phase === 'cooldown') {
          if (elapsed >= 0.3) {
            s.casting = null;
            setIsCasting(false);
          }
        }
      }

      const ps = s.particles;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        updateParticle(p, dt, 220);
        if (p.life <= 0) ps.splice(i, 1);
      }
      for (const p of ps) drawParticle(ctx!, p);

      if (s.bgFlash.alpha > 0) {
        ctx!.save();
        ctx!.globalAlpha = s.bgFlash.alpha;
        ctx!.globalCompositeOperation = 'screen';
        ctx!.fillStyle = s.bgFlash.color;
        ctx!.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx!.restore();
      }

      if (s.damage) {
        const e = (now - s.damage.tStart) / 1000;
        if (e < 1.0) {
          ctx!.save();
          ctx!.font = 'bold 30px system-ui, sans-serif';
          ctx!.textAlign = 'center';
          ctx!.fillStyle = s.damage.value === 0 ? '#9ca3af' : '#ef4444';
          ctx!.globalAlpha = 1 - e;
          ctx!.shadowColor = '#000';
          ctx!.shadowBlur = 4;
          const text = s.damage.value === 0 ? 'MISS' : `-${s.damage.value}`;
          ctx!.fillText(text, TARGET_X, FLOOR_Y - SPRITE_SIZE - 16 - e * 36);
          ctx!.restore();
        } else {
          s.damage = null;
        }
      }

      const hpPct = s.hp / s.maxHp;
      const barX = TARGET_X - 80;
      const barY = 24;
      const barW = 160;
      const barH = 12;
      ctx!.fillStyle = 'rgba(0,0,0,0.6)';
      ctx!.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);
      ctx!.fillStyle = '#374151';
      ctx!.fillRect(barX, barY, barW, barH);
      ctx!.fillStyle = hpPct > 0.5 ? '#22c55e' : hpPct > 0.2 ? '#f59e0b' : '#ef4444';
      ctx!.fillRect(barX, barY, barW * hpPct, barH);
      ctx!.fillStyle = '#fff';
      ctx!.font = 'bold 11px system-ui, sans-serif';
      ctx!.textAlign = 'center';
      ctx!.fillText(`${s.hp} / ${s.maxHp}`, TARGET_X, barY + 9);

      ctx!.fillStyle = '#9ca3af';
      ctx!.font = 'bold 11px system-ui, sans-serif';
      ctx!.textAlign = 'left';
      ctx!.fillText(caster.name.toUpperCase(), CASTER_X - 50, FLOOR_Y - SPRITE_SIZE - 10);
      ctx!.textAlign = 'right';
      ctx!.fillText(target.name.toUpperCase(), TARGET_X + 90, 14);

      const casterEl = casterElRef.current;
      if (casterEl) {
        casterEl.style.transform = `translate(${s.casterOffsetX}px, 0)`;
        casterEl.style.filter =
          s.casterFlash > 0
            ? `brightness(${1 + s.casterFlash * 2}) drop-shadow(0 0 ${24 * s.casterFlash}px #fff)`
            : 'none';
      }

      const targetEl = targetElRef.current;
      if (targetEl) {
        targetEl.style.transform = `translate(${s.targetShake}px, 0)`;
        targetEl.style.opacity = s.hp === 0 ? '0.35' : '1';
        targetEl.style.filter =
          s.targetFlash > 0
            ? `brightness(0.5) drop-shadow(0 0 ${30 * s.targetFlash}px #ef4444) sepia(1) hue-rotate(310deg) saturate(8)`
            : 'none';
      }

      raf = requestAnimationFrame(step);
    }

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [caster.name, target.name, target.stats.hp]);

  function castMove(move: Move) {
    if (animRef.current.casting || animRef.current.hp === 0) return;
    const vfx = resolveMoveVFX(move);
    animRef.current.casting = {
      move,
      phase: 'wind-up',
      phaseStart: performance.now(),
      vfx,
      isPhysical: move.damageClass === 'physical',
      isStatus: move.damageClass === 'status',
    };
    setIsCasting(true);
  }

  function reset() {
    animRef.current.hp = target.stats.hp;
    animRef.current.particles = [];
    animRef.current.casting = null;
    animRef.current.damage = null;
    setHp(target.stats.hp);
    setIsCasting(false);
  }

  return (
    <div className={styles.studio}>
      <div className={styles.stage}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className={styles.canvas}
        />
        <img
          ref={casterElRef}
          src={gen5BackSpriteUrl(caster.id)}
          alt={caster.name}
          className={styles.casterSprite}
          style={{
            left: `${(CASTER_X - SPRITE_SIZE / 2) / CANVAS_W * 100}%`,
            top: `${(FLOOR_Y - SPRITE_SIZE) / CANVAS_H * 100}%`,
            width: `${SPRITE_SIZE / CANVAS_W * 100}%`,
          }}
          onError={(e) => {
            // Fall back to front sprite if back sprite is missing for this Pokemon.
            const img = e.currentTarget;
            if (!img.dataset.fallback) {
              img.dataset.fallback = 'true';
              img.src = gen5FrontSpriteUrl(caster.id);
            }
          }}
        />
        <img
          ref={targetElRef}
          src={gen5FrontSpriteUrl(target.id)}
          alt={target.name}
          className={styles.targetSprite}
          style={{
            left: `${(TARGET_X - SPRITE_SIZE / 2) / CANVAS_W * 100}%`,
            top: `${(FLOOR_Y - SPRITE_SIZE) / CANVAS_H * 100}%`,
            width: `${SPRITE_SIZE / CANVAS_W * 100}%`,
          }}
        />
      </div>

      <div className={styles.controls}>
        <h3 className={styles.controlsTitle}>
          Chọn chiêu của <span className={styles.casterName}>{caster.name}</span>
        </h3>
        <div className={styles.moves}>
          {moves.map((m) => (
            <button
              key={m.name}
              className={`type-${m.type} ${styles.moveBtn}`}
              onClick={() => castMove(m)}
              disabled={isCasting || hp === 0}
              title={`${m.damageClass} · ${m.accuracy ?? '—'}% acc`}
            >
              <span className={styles.moveName}>{m.name.replace(/-/g, ' ')}</span>
              <span className={styles.movePower}>
                <span>P {m.power ?? '—'}</span>
                <span className={styles.moveType}>{m.type}</span>
              </span>
            </button>
          ))}
        </div>
        {hp === 0 && (
          <button className={styles.resetBtn} onClick={reset}>
            ↻ Hồi sinh đối thủ
          </button>
        )}
      </div>
    </div>
  );
}
