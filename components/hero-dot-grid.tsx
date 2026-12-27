'use client';

import { useEffect, useRef } from 'react';

// The homepage hero background: a faint dot grid that fades out at the edges, plus a second,
// brighter purple grid revealed in a circle around the cursor. Desktop only: the spotlight never
// turns on for touch screens or for people who prefer reduced motion. The dots never move.
const DOTS =
  'absolute inset-0 [background-size:24px_24px] [background-image:radial-gradient(rgba(0,0,0,0.13)_1.2px,transparent_1.3px)] dark:[background-image:radial-gradient(rgba(255,255,255,0.14)_1.2px,transparent_1.3px)]';

export function HeroDotGrid() {
  const wrap = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduced || !wrap.current || !spot.current) return;
    const area = wrap.current;
    const light = spot.current;
    let frame = 0;
    let x = 0;
    let y = 0;

    const paint = () => {
      frame = 0;
      const r = area.getBoundingClientRect();
      const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      light.style.setProperty('--mx', `${x - r.left}px`);
      light.style.setProperty('--my', `${y - r.top}px`);
      light.style.opacity = inside ? '1' : '0';
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      light.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={wrap}
      aria-hidden="true"
      className="absolute inset-x-0 top-0 h-[1100px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,#000_30%,transparent_85%)]"
    >
      <div className={DOTS} />
      <div
        ref={spot}
        className="absolute inset-0 opacity-0 transition-opacity duration-500 [background-size:24px_24px,100%_100%] [background-image:radial-gradient(var(--color-fd-primary)_1.6px,transparent_1.7px),radial-gradient(circle_220px_at_var(--mx,50%)_var(--my,50%),color-mix(in_oklab,var(--color-fd-primary)_10%,transparent),transparent)] [mask-image:radial-gradient(circle_220px_at_var(--mx,50%)_var(--my,50%),#000_20%,transparent)]"
      />
    </div>
  );
}
