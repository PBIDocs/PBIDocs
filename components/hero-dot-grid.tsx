'use client';

import { useEffect, useRef } from 'react';

// The homepage hero background: a dot grid on springs. Every dot is tied to its grid position by
// a spring. The cursor pushes nearby dots away (harder the faster it moves, with a little drag in
// the direction of travel), and they wobble back when it stops. A click sends a ripple out through
// the grid. Dots near the cursor turn purple. The loop sleeps whenever nothing is moving.
// Mouse only; with reduced motion it draws one still grid.

const GRID = 26;
const RADIUS = 160; // how far the cursor reaches
const PUSH = 0.9; // push away from the cursor
const DRAG = 0.06; // pull along the cursor's direction of travel
const STIFF = 0.06; // spring back to the grid position
const DAMP = 0.86; // velocity kept per frame (lower = settles faster)
const RIPPLE_SPEED = 9; // px per frame
const RIPPLE_LIFE = 70; // frames

/** Any CSS color (including oklch) as "r,g,b", by painting it on a 1x1 canvas. Cached. */
const rgbCache = new Map<string, string>();
function toRgb(color: string, fallback: string): string {
  const hit = rgbCache.get(color);
  if (hit) return hit;
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!c) return fallback;
  c.fillStyle = color;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  const out = `${r},${g},${b}`;
  rgbCache.set(color, out);
  return out;
}

export function HeroDotGrid({ height = 1100 }: { height?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const tint = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    const tintEl = tint.current;
    if (!cv || !host || !tintEl) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    // Per dot: offset from its grid position, and velocity.
    let ox = new Float32Array(0);
    let oy = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let raf = 0;
    let visible = true;
    const mouse = { x: -9999, y: -9999, px: -9999, py: -9999, speed: 0, on: false, glow: 0 };
    const ripples: { x: number; y: number; age: number }[] = [];

    const size = () => {
      const r = host.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cols = Math.ceil(W / GRID);
      rows = Math.ceil(H / GRID);
      const n = cols * rows;
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
    };

    const frame = () => {
      raf = 0;
      if (!visible || !W) return;

      // Cursor speed this frame, smoothed, so a quick flick pushes harder than a slow drift.
      const mvx = mouse.on && mouse.px > -9000 ? mouse.x - mouse.px : 0;
      const mvy = mouse.on && mouse.py > -9000 ? mouse.y - mouse.py : 0;
      mouse.px = mouse.x;
      mouse.py = mouse.y;
      mouse.speed += (Math.min(40, Math.hypot(mvx, mvy)) - mouse.speed) * 0.25;
      mouse.glow += ((mouse.on ? 1 : 0) - mouse.glow) * 0.1;
      const strength = PUSH * (0.6 + mouse.speed / 12);

      for (const rp of ripples) rp.age++;
      while (ripples.length && ripples[0].age > RIPPLE_LIFE) ripples.shift();

      const ink = toRgb(getComputedStyle(cv).color, '24,24,27');
      const purple = toRgb(getComputedStyle(tintEl).color, '139,92,246');
      const dark = document.documentElement.classList.contains('dark');
      const baseAlpha = dark ? 0.16 : 0.2;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = `rgba(${ink},${baseAlpha})`;
      ctx.beginPath();

      let energy = 0;
      const hot: [number, number, number, number][] = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const gx = c * GRID + GRID / 2;
          const gy = r * GRID + GRID / 2;
          let ax = -ox[i] * STIFF;
          let ay = -oy[i] * STIFF;
          let near = 0;

          if (mouse.on) {
            const dx = gx + ox[i] - mouse.x;
            const dy = gy + oy[i] - mouse.y;
            const d = Math.hypot(dx, dy);
            if (d < RADIUS) {
              near = 1 - d / RADIUS;
              const f = near * near * strength;
              if (d > 0.01) {
                ax += (dx / d) * f;
                ay += (dy / d) * f;
              }
              ax += mvx * DRAG * near;
              ay += mvy * DRAG * near;
            }
          }

          for (const rp of ripples) {
            const dx = gx - rp.x;
            const dy = gy - rp.y;
            const d = Math.hypot(dx, dy);
            const band = Math.abs(d - rp.age * RIPPLE_SPEED);
            if (band < 28 && d > 0.01) {
              const f = (1 - band / 28) * (1 - rp.age / RIPPLE_LIFE) * 2.2;
              ax += (dx / d) * f;
              ay += (dy / d) * f;
              near = Math.max(near, (1 - band / 28) * (1 - rp.age / RIPPLE_LIFE) * 0.8);
            }
          }

          vx[i] = (vx[i] + ax) * DAMP;
          vy[i] = (vy[i] + ay) * DAMP;
          ox[i] += vx[i];
          oy[i] += vy[i];
          energy += Math.abs(vx[i]) + Math.abs(vy[i]) + Math.abs(ox[i]) * 0.05 + Math.abs(oy[i]) * 0.05;

          const x = gx + ox[i];
          const y = gy + oy[i];
          const glowNear = near * mouse.glow;
          if (glowNear > 0.03 || near > 0.03) {
            hot.push([x, y, 1.2 + Math.max(glowNear, near) * 1.6, Math.max(glowNear, near)]);
          } else {
            ctx.moveTo(x + 1.2, y);
            ctx.arc(x, y, 1.2, 0, Math.PI * 2);
          }
        }
      }
      ctx.fill();

      for (const [x, y, rad, k] of hot) {
        ctx.fillStyle = `rgba(${ink},${baseAlpha})`;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${purple},${Math.min(0.95, 0.25 + k)})`;
        ctx.fill();
      }

      // Keep animating while the cursor is over the grid, a ripple is running, or dots are still
      // settling; otherwise sleep until the next pointer event.
      if (mouse.on || ripples.length || energy > 0.5 || mouse.glow > 0.02) raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // The canvas sits behind the hero content, so listen on the window and check whether the
    // pointer is over the canvas area.
    const local = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      return { x, y, inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const p = local(e);
      if (p.inside && !mouse.on) {
        mouse.px = p.x;
        mouse.py = p.y;
      }
      mouse.x = p.x;
      mouse.y = p.y;
      mouse.on = p.inside;
      kick();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const p = local(e);
      if (!p.inside) return;
      ripples.push({ x: p.x, y: p.y, age: 0 });
      if (ripples.length > 4) ripples.shift();
      kick();
    };
    const onLeave = () => {
      mouse.on = false;
      kick();
    };

    const ro = new ResizeObserver(() => {
      size();
      kick();
    });
    ro.observe(host);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) kick();
    });
    io.observe(host);
    if (!reduce) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    // Redraw once when the theme changes, so the dot colors follow it even while idle.
    const mo = new MutationObserver(kick);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    size();
    kick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,#000_30%,transparent_85%)]"
      style={{ height }}
    >
      <canvas ref={ref} className="absolute inset-0 size-full text-fd-foreground" />
      <span ref={tint} className="hidden text-fd-primary" />
    </div>
  );
}
