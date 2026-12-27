"use client";

import { useEffect, useRef } from "react";

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: "cyan" | "violet" | "silver";
  alpha: number;
}

/**
 * Silky 60 FPS zero-lag animated background:
 * 1) GPU-composited drifting Obsidian + Electric Blue + Violet aurora pools
 * 2) Subtle floating titanium/cyan constellation particles with gentle pointer parallax
 * Automatically respects prefers-reduced-motion and pauses when tab is hidden.
 */
export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let hidden = false;
    const pointer = { x: -9999, y: -9999 };
    const particles: StarParticle[] = [];

    const seedParticles = () => {
      particles.length = 0;
      const count = width < 768 ? 28 : 54;
      const hues: ("cyan" | "violet" | "silver")[] = ["cyan", "violet", "silver", "silver"];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.22 - 0.05,
          r: 0.9 + Math.random() * 1.6,
          hue: hues[i % hues.length],
          alpha: 0.22 + Math.random() * 0.45,
        });
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onVisibility = () => {
      hidden = document.hidden;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    const drawFrame = () => {
      if (!hidden) {
        ctx.clearRect(0, 0, width, height);

        const linkDist = width < 768 ? 95 : 135;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!reduced) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -12) p.x = width + 12;
            if (p.x > width + 12) p.x = -12;
            if (p.y < -12) p.y = height + 12;
            if (p.y > height + 12) p.y = -12;
          }

          // Subtle fiber links to nearby particles
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const dist = Math.hypot(dx, dy);
            if (dist < linkDist) {
              const lineAlpha = (1 - dist / linkDist) * 0.14;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle =
                p.hue === "violet"
                  ? `rgba(139, 92, 246, ${lineAlpha})`
                  : `rgba(56, 189, 248, ${lineAlpha})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }

          // Gentle highlight near pointer
          const pDist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          const boost = pDist < 170 ? (1 - pDist / 170) * 0.45 : 0;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r + boost * 1.1, 0, Math.PI * 2);
          ctx.fillStyle =
            p.hue === "cyan"
              ? `rgba(0, 229, 255, ${Math.min(0.92, p.alpha + boost)})`
              : p.hue === "violet"
              ? `rgba(167, 139, 250, ${Math.min(0.92, p.alpha + boost)})`
              : `rgba(226, 232, 240, ${Math.min(0.75, p.alpha * 0.8 + boost)})`;
          ctx.fill();
        }
      }

      if (!reduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Drifting GPU-composited Electric Blue + Violet + Cyan Aurora Pools */}
      <div className="obs-aurora-orb obs-aurora-orb-1" />
      <div className="obs-aurora-orb obs-aurora-orb-2" />
      <div className="obs-aurora-orb obs-aurora-orb-3" />

      {/* Subtle 60 FPS Constellation & Micro-Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full opacity-80"
      />
    </div>
  );
}
