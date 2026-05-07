import type { Move, PokemonType } from '@/lib/types';

export type ProjectileShape = 'orb' | 'bolt' | 'wave' | 'cloud' | 'shards' | 'beam';
export type BurstShape = 'explosion' | 'shock' | 'splash' | 'shatter' | 'puff';

export interface TypeVFX {
  primary: string;
  secondary: string;
  projectile: ProjectileShape;
  burst: BurstShape;
  glowSize: number;
  speed: number;
  trail: boolean;
}

export interface MoveVFXOverride {
  primary?: string;
  secondary?: string;
  accent?: string;
  projectile?: ProjectileShape;
  burst?: BurstShape;
  speed?: number;
  bgFlash?: string;
}

export interface ResolvedVFX extends TypeVFX {
  accent?: string;
  bgFlash?: string;
  powerScale: number;
}

// Per-move overrides keyed by canonical name (matches data/pokemon.json move.name)
export const MOVE_OVERRIDES: Record<string, MoveVFXOverride> = {
  // Electric
  'thunderbolt':   { primary: '#fbbf24', secondary: '#fef9c3', accent: '#fff', projectile: 'bolt', bgFlash: '#fde68a' },
  'thunder':       { primary: '#facc15', secondary: '#fef08a', accent: '#fff', projectile: 'bolt', bgFlash: '#fffbeb' },
  'thunder-shock': { primary: '#fde047', secondary: '#fef9c3', projectile: 'bolt', burst: 'shock' },
  'thunder-wave':  { primary: '#fbbf24', secondary: '#fff', projectile: 'wave', burst: 'shock' },
  'thunder-punch': { primary: '#facc15', accent: '#dc2626', projectile: 'bolt', burst: 'shock' },

  // Fire
  'flamethrower':  { primary: '#ff4500', secondary: '#ffd700', accent: '#fff', projectile: 'beam', burst: 'explosion', bgFlash: '#ff6b1a' },
  'fire-blast':    { primary: '#dc2626', secondary: '#fbbf24', accent: '#fff', projectile: 'orb', burst: 'explosion', bgFlash: '#ef4444' },
  'ember':         { primary: '#fb923c', secondary: '#fde68a', projectile: 'orb', burst: 'puff' },
  'fire-punch':    { primary: '#ea580c', accent: '#fbbf24', projectile: 'orb', burst: 'explosion' },
  'fire-spin':     { primary: '#ff6b1a', secondary: '#fbbf24', projectile: 'cloud', burst: 'puff' },

  // Water
  'hydro-pump':    { primary: '#0369a1', secondary: '#bae6fd', accent: '#fff', projectile: 'beam', burst: 'splash', bgFlash: '#3b82f6' },
  'water-gun':     { primary: '#3b82f6', secondary: '#bfdbfe', projectile: 'wave', burst: 'splash' },
  'surf':          { primary: '#06b6d4', secondary: '#a5f3fc', accent: '#fff', projectile: 'wave', burst: 'splash', bgFlash: '#67e8f9' },
  'bubble-beam':   { primary: '#22d3ee', secondary: '#cffafe', projectile: 'orb', burst: 'splash' },
  'bubble':        { primary: '#67e8f9', secondary: '#ecfeff', projectile: 'orb', burst: 'puff' },

  // Grass
  'razor-leaf':    { primary: '#16a34a', secondary: '#86efac', accent: '#bbf7d0', projectile: 'shards', burst: 'shatter' },
  'solar-beam':    { primary: '#fef08a', secondary: '#22c55e', accent: '#fff', projectile: 'beam', burst: 'explosion', bgFlash: '#fef9c3' },
  'vine-whip':     { primary: '#16a34a', secondary: '#86efac', projectile: 'shards', burst: 'puff' },
  'leech-seed':    { primary: '#22c55e', secondary: '#bbf7d0', projectile: 'cloud', burst: 'puff' },

  // Ice
  'ice-beam':      { primary: '#7dd3fc', secondary: '#fff', accent: '#bae6fd', projectile: 'beam', burst: 'shatter', bgFlash: '#bfdbfe' },
  'blizzard':      { primary: '#dbeafe', secondary: '#fff', accent: '#7dd3fc', projectile: 'shards', burst: 'shatter', bgFlash: '#eff6ff' },
  'aurora-beam':   { primary: '#fbcfe8', secondary: '#bae6fd', accent: '#fef9c3', projectile: 'beam', burst: 'shock' },

  // Psychic
  'psychic':       { primary: '#ec4899', secondary: '#f9a8d4', accent: '#fff', projectile: 'orb', burst: 'shock', bgFlash: '#fbcfe8' },
  'confusion':     { primary: '#a855f7', secondary: '#d8b4fe', projectile: 'orb', burst: 'shock' },
  'hypnosis':      { primary: '#7c3aed', secondary: '#ddd6fe', projectile: 'cloud', burst: 'puff' },
  'dream-eater':   { primary: '#6b21a8', secondary: '#c4b5fd', projectile: 'cloud', burst: 'puff' },

  // Normal — signature
  'hyper-beam':    { primary: '#c084fc', secondary: '#fff', accent: '#ec4899', projectile: 'beam', burst: 'explosion', bgFlash: '#fff', speed: 1.4 },
  'tri-attack':    { primary: '#fbbf24', secondary: '#3b82f6', accent: '#dc2626', projectile: 'orb', burst: 'shock' },
  'swift':         { primary: '#facc15', secondary: '#fef9c3', projectile: 'shards', burst: 'shock' },

  // Ground
  'earthquake':    { primary: '#92400e', secondary: '#fde68a', accent: '#fff', projectile: 'wave', burst: 'puff', bgFlash: '#a16207', speed: 0.7 },
  'fissure':       { primary: '#78350f', secondary: '#fde68a', projectile: 'shards', burst: 'shatter' },
  'dig':           { primary: '#a16207', secondary: '#fef3c7', projectile: 'cloud', burst: 'puff' },

  // Rock
  'rock-throw':    { primary: '#92400e', secondary: '#fef3c7', projectile: 'shards', burst: 'shatter' },
  'rock-slide':    { primary: '#78350f', secondary: '#fef3c7', accent: '#fff', projectile: 'shards', burst: 'shatter' },

  // Poison
  'sludge':        { primary: '#86198f', secondary: '#d8b4fe', projectile: 'cloud', burst: 'puff' },
  'sludge-bomb':   { primary: '#7e22ce', secondary: '#a855f7', accent: '#fff', projectile: 'orb', burst: 'puff' },
  'toxic':         { primary: '#9333ea', secondary: '#c4b5fd', projectile: 'cloud', burst: 'puff' },
  'acid':          { primary: '#a855f7', secondary: '#d8b4fe', projectile: 'cloud', burst: 'splash' },

  // Ghost
  'shadow-ball':   { primary: '#581c87', secondary: '#a855f7', accent: '#fff', projectile: 'orb', burst: 'puff' },
  'lick':          { primary: '#c026d3', secondary: '#f0abfc', projectile: 'cloud', burst: 'puff' },

  // Dragon
  'dragon-rage':   { primary: '#6366f1', secondary: '#fbbf24', accent: '#fff', projectile: 'beam', burst: 'explosion', bgFlash: '#a78bfa' },
};

export const TYPE_VFX: Record<PokemonType, TypeVFX> = {
  fire:     { primary: '#ff6b1a', secondary: '#ffd24a', projectile: 'orb',    burst: 'explosion', glowSize: 30, speed: 1.0, trail: true },
  water:    { primary: '#3b82f6', secondary: '#bae6fd', projectile: 'wave',   burst: 'splash',    glowSize: 22, speed: 0.9, trail: true },
  electric: { primary: '#fbbf24', secondary: '#fef9c3', projectile: 'bolt',   burst: 'shock',     glowSize: 26, speed: 1.4, trail: false },
  grass:    { primary: '#22c55e', secondary: '#bbf7d0', projectile: 'orb',    burst: 'puff',      glowSize: 22, speed: 0.85, trail: true },
  ice:      { primary: '#7dd3fc', secondary: '#e0f7fa', projectile: 'shards', burst: 'shatter',   glowSize: 24, speed: 1.0, trail: false },
  fighting: { primary: '#dc2626', secondary: '#fca5a5', projectile: 'orb',    burst: 'explosion', glowSize: 24, speed: 1.1, trail: false },
  poison:   { primary: '#a855f7', secondary: '#d8b4fe', projectile: 'cloud',  burst: 'puff',      glowSize: 24, speed: 0.7, trail: true },
  ground:   { primary: '#b45309', secondary: '#fde68a', projectile: 'wave',   burst: 'puff',      glowSize: 22, speed: 0.85, trail: false },
  flying:   { primary: '#93c5fd', secondary: '#e0e7ff', projectile: 'beam',   burst: 'puff',      glowSize: 18, speed: 1.3, trail: false },
  psychic:  { primary: '#ec4899', secondary: '#fbcfe8', projectile: 'orb',    burst: 'shock',     glowSize: 26, speed: 1.0, trail: true },
  bug:      { primary: '#84cc16', secondary: '#bef264', projectile: 'cloud',  burst: 'puff',      glowSize: 20, speed: 0.9, trail: true },
  rock:     { primary: '#92400e', secondary: '#fde68a', projectile: 'shards', burst: 'shatter',   glowSize: 22, speed: 0.9, trail: false },
  ghost:    { primary: '#7c3aed', secondary: '#c4b5fd', projectile: 'cloud',  burst: 'puff',      glowSize: 24, speed: 0.8, trail: true },
  dragon:   { primary: '#6366f1', secondary: '#c7d2fe', projectile: 'beam',   burst: 'explosion', glowSize: 28, speed: 1.2, trail: true },
  dark:     { primary: '#374151', secondary: '#7e22ce', projectile: 'cloud',  burst: 'puff',      glowSize: 24, speed: 0.85, trail: true },
  steel:    { primary: '#94a3b8', secondary: '#e0e7ff', projectile: 'shards', burst: 'shatter',   glowSize: 22, speed: 1.0, trail: false },
  fairy:    { primary: '#f472b6', secondary: '#fce7f3', projectile: 'orb',    burst: 'shock',     glowSize: 24, speed: 1.0, trail: true },
  normal:   { primary: '#a8a878', secondary: '#fef9c3', projectile: 'orb',    burst: 'puff',      glowSize: 18, speed: 1.0, trail: false },
};

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  rotation?: number;
  rotationSpeed?: number;
  shape?: 'circle' | 'square' | 'shard' | 'spark';
}

const TWO_PI = Math.PI * 2;

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export function resolveMoveVFX(move: Move): ResolvedVFX {
  const base = TYPE_VFX[move.type];
  const override = MOVE_OVERRIDES[move.name] ?? {};
  const power = move.power ?? 50;
  const powerScale = Math.min(2.2, Math.max(0.55, power / 70));
  return {
    primary: override.primary ?? base.primary,
    secondary: override.secondary ?? base.secondary,
    projectile: override.projectile ?? base.projectile,
    burst: override.burst ?? base.burst,
    glowSize: base.glowSize,
    speed: override.speed ?? base.speed,
    trail: base.trail,
    accent: override.accent,
    bgFlash: override.bgFlash,
    powerScale,
  };
}

function withAlpha(color: string, alpha: number): string {
  if (color.startsWith('#')) {
    let hex = color.slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    if (hex.length === 8) hex = hex.slice(0, 6);
    if (hex.length === 6) {
      const a = Math.max(0, Math.min(255, Math.round(alpha * 255)))
        .toString(16)
        .padStart(2, '0');
      return '#' + hex + a;
    }
  }
  return color;
}

function pickColor(vfx: ResolvedVFX, mode: 'primary' | 'secondary' | 'mix'): string {
  if (mode === 'primary') return vfx.primary;
  if (mode === 'secondary') return vfx.secondary;
  if (vfx.accent) {
    const r = Math.random();
    if (r < 0.33) return vfx.primary;
    if (r < 0.66) return vfx.secondary;
    return vfx.accent;
  }
  return Math.random() < 0.5 ? vfx.primary : vfx.secondary;
}

export function spawnProjectile(
  out: Particle[],
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  vfx: ResolvedVFX,
  progress: number,
) {
  const t = progress;
  const cx = fromX + (toX - fromX) * t;
  const cy = fromY + (toY - fromY) * t - Math.sin(t * Math.PI) * 30;
  const dx = toX - fromX;
  const dy = toY - fromY;
  const len = Math.hypot(dx, dy) || 1;
  const dirX = dx / len;
  const dirY = dy / len;
  const k = vfx.powerScale;

  switch (vfx.projectile) {
    case 'orb': {
      const n = Math.round(3 * k);
      for (let i = 0; i < n; i++) {
        out.push({
          x: cx + rand(-3, 3),
          y: cy + rand(-3, 3),
          vx: rand(-30, 30),
          vy: rand(-30, 30),
          life: 0.4,
          maxLife: 0.4,
          size: rand(6, 12) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'circle',
        });
      }
      break;
    }
    case 'bolt': {
      const n = Math.round(7 * k);
      for (let i = 0; i < n; i++) {
        const off = rand(-25, 25) * k;
        out.push({
          x: cx + dirY * off,
          y: cy - dirX * off,
          vx: 0,
          vy: 0,
          life: 0.12,
          maxLife: 0.12,
          size: rand(2, 4) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'spark',
        });
      }
      break;
    }
    case 'wave': {
      const n = Math.round(4 * k);
      for (let i = 0; i < n; i++) {
        const angle = rand(0, TWO_PI);
        out.push({
          x: cx + Math.cos(angle) * 6,
          y: cy + Math.sin(angle) * 6,
          vx: Math.cos(angle) * 40,
          vy: Math.sin(angle) * 40 - 20,
          life: 0.5,
          maxLife: 0.5,
          size: rand(4, 8) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'circle',
        });
      }
      break;
    }
    case 'cloud': {
      const n = Math.round(5 * k);
      for (let i = 0; i < n; i++) {
        out.push({
          x: cx + rand(-15, 15),
          y: cy + rand(-15, 15),
          vx: rand(-20, 20),
          vy: rand(-30, -10),
          life: 0.6,
          maxLife: 0.6,
          size: rand(8, 16) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'circle',
        });
      }
      break;
    }
    case 'shards': {
      const n = Math.round(3 * k);
      for (let i = 0; i < n; i++) {
        out.push({
          x: cx,
          y: cy,
          vx: rand(-50, 50),
          vy: rand(-30, 30),
          life: 0.5,
          maxLife: 0.5,
          size: rand(5, 9) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'shard',
          rotation: rand(0, TWO_PI),
          rotationSpeed: rand(-8, 8),
        });
      }
      break;
    }
    case 'beam': {
      const n = Math.round(10 * k);
      for (let i = 0; i < n; i++) {
        out.push({
          x: cx + rand(-4, 4),
          y: cy + rand(-4, 4),
          vx: dirX * rand(20, 60),
          vy: dirY * rand(20, 60),
          life: 0.3,
          maxLife: 0.3,
          size: rand(3, 7) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'circle',
        });
      }
      break;
    }
  }
}

export function spawnBurst(out: Particle[], x: number, y: number, vfx: ResolvedVFX) {
  const k = vfx.powerScale;
  const count = Math.round(40 * k);
  switch (vfx.burst) {
    case 'explosion':
      for (let i = 0; i < count; i++) {
        const a = rand(0, TWO_PI);
        const sp = rand(120, 260) * k;
        out.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: rand(0.5, 0.85),
          maxLife: 0.85,
          size: rand(6, 14) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'circle',
        });
      }
      break;
    case 'shock':
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TWO_PI + rand(-0.1, 0.1);
        const sp = rand(200, 320) * k;
        out.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: rand(0.3, 0.6),
          maxLife: 0.6,
          size: rand(3, 6) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'spark',
        });
      }
      break;
    case 'splash':
      for (let i = 0; i < count; i++) {
        const a = rand(-Math.PI, 0);
        const sp = rand(140, 280) * k;
        out.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: rand(0.6, 1.0),
          maxLife: 1.0,
          size: rand(4, 9) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'circle',
        });
      }
      break;
    case 'shatter':
      for (let i = 0; i < count; i++) {
        const a = rand(0, TWO_PI);
        const sp = rand(150, 300) * k;
        out.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: rand(0.5, 0.9),
          maxLife: 0.9,
          size: rand(5, 11) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'shard',
          rotation: rand(0, TWO_PI),
          rotationSpeed: rand(-12, 12),
        });
      }
      break;
    case 'puff':
      for (let i = 0; i < count; i++) {
        const a = rand(0, TWO_PI);
        const sp = rand(60, 140) * k;
        out.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - rand(20, 50),
          life: rand(0.7, 1.1),
          maxLife: 1.1,
          size: rand(10, 20) * k,
          color: pickColor(vfx, 'mix'),
          shape: 'circle',
        });
      }
      break;
  }
}

export function spawnSelfAura(out: Particle[], x: number, y: number, vfx: ResolvedVFX) {
  const count = Math.round(20 * vfx.powerScale);
  for (let i = 0; i < count; i++) {
    const a = rand(0, TWO_PI);
    const r = rand(20, 45);
    out.push({
      x: x + Math.cos(a) * r,
      y: y + Math.sin(a) * r,
      vx: Math.cos(a) * 20,
      vy: Math.sin(a) * 20 - 30,
      life: rand(0.5, 0.9),
      maxLife: 0.9,
      size: rand(5, 10),
      color: pickColor(vfx, 'mix'),
      shape: 'circle',
    });
  }
}

export function updateParticle(p: Particle, dt: number, gravity: number = 200) {
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.vy += gravity * dt;
  p.vx *= 0.97;
  if (p.rotation != null && p.rotationSpeed != null) {
    p.rotation += p.rotationSpeed * dt;
  }
  p.life -= dt;
}

export function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  const alpha = Math.max(0, p.life / p.maxLife);
  const size = p.size * (0.6 + 0.4 * alpha);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(p.x, p.y);
  if (p.rotation) ctx.rotate(p.rotation);

  if (p.shape === 'shard') {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.6, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.6, 0);
    ctx.closePath();
    ctx.fill();
  } else if (p.shape === 'spark') {
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-size, 0);
    ctx.lineTo(size, 0);
    ctx.moveTo(0, -size);
    ctx.lineTo(0, size);
    ctx.stroke();
  } else if (p.shape === 'square') {
    ctx.fillStyle = p.color;
    ctx.fillRect(-size / 2, -size / 2, size, size);
  } else {
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
    grad.addColorStop(0, p.color);
    grad.addColorStop(1, withAlpha(p.color, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, TWO_PI);
    ctx.fill();
  }
  ctx.restore();
}
