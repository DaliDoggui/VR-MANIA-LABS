"use client";

import { useEffect, useRef } from "react";
import { usePlatform } from "@/lib/platform-store";

/**
 * Ultra-lightweight (<0.3ms/frame) ambient constellation field inspired by Active Theory.
 * Automatically throttles particle count on mobile, caps DPR to 1.5, and halts on reduced motion or hidden tab.
 */
export function AmbientField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = usePlatform();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const isMobile = width < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = isMobile ? 16 : 36;
    const nodes = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: 1 + (idx % 3) * 0.45,
      hue: idx % 3 === 0 ? "0, 229, 255" : idx % 3 === 1 ? "117, 31, 255" : "0, 102, 255",
    }));

    const render = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const alphaScale = theme === "dark" ? 0.55 : 0.3;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -10) n.x = width + 10;
        if (n.x > width + 10) n.x = -10;
        if (n.y < -10) n.y = height + 10;
        if (n.y > height + 10) n.y = -10;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.hue}, ${alphaScale})`;
        ctx.fill();

        if (!isMobile) {
          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dx = n.x - m.x;
            const dy = n.y - m.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 15000) {
              const lineAlpha = (1 - distSq / 15000) * (theme === "dark" ? 0.1 : 0.08);
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.strokeStyle = `rgba(56, 189, 248, ${lineAlpha})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }
        }
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("resize", resize, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 h-full w-full opacity-80"
    />
  );
}
