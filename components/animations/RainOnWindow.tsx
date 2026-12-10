"use client";

import { useEffect, useRef } from "react";
import { isLowPower, usePageHidden, useReducedMotion } from "./hooks";

/** Decorative. Fills its positioned parent. */
export type RainOnWindowProps = { className?: string };

type Bead = { x: number; y: number; r: number };
type Slider = { x: number; y: number; r: number; speed: number; wobble: number; trail: number };

/** Small seeded generator, so the glass looks the same after every resize. */
function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** One droplet on dark glass: a faint body, a lighter lower rim and a tiny highlight. */
function drawDrop(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, alpha: number) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(190, 200, 240, 0.16)";
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(225, 230, 255, 0.32)";
  ctx.lineWidth = Math.max(0.6, r * 0.18);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.86, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.4, Math.max(0.5, r * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function RainOnWindow({ className }: RainOnWindowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const hidden = usePageHidden();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const low = isLowPower();
    const dpr = Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5);
    const frameMs = low ? 1000 / 30 : 1000 / 50;
    // Beads are drawn once into this layer; only the sliding drops are redrawn each frame.
    const still = document.createElement("canvas");
    const stillCtx = still.getContext("2d");
    let width = 0;
    let height = 0;
    let sliders: Slider[] = [];
    const rand = random(20251210);

    const newSlider = (startAnywhere: boolean): Slider => ({
      x: rand() * width,
      y: startAnywhere ? rand() * height : -10 - rand() * height * 0.3,
      r: 2.2 + rand() * 2.6,
      speed: 10 + rand() * 22, // px per second: slow, as water on glass is
      wobble: rand() * Math.PI * 2,
      trail: 30 + rand() * 70,
    });

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      for (const c of [canvas, still]) {
        c.width = Math.round(width * dpr);
        c.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Density scales with area, capped low on low-power devices.
      const area = (width * height) / 10000;
      const beadCount = Math.min(low ? 70 : 160, Math.round(area * (low ? 1.2 : 2)));
      const sliderCount = Math.min(low ? 6 : 14, Math.max(3, Math.round(area / (low ? 9 : 5))));
      const beadRand = random(7);
      const beads: Bead[] = Array.from({ length: beadCount }, () => ({
        x: beadRand() * width,
        y: beadRand() * height,
        r: 0.8 + beadRand() ** 2 * 2.6,
      }));
      if (stillCtx) {
        stillCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        stillCtx.clearRect(0, 0, width, height);
        for (const b of beads) drawDrop(stillCtx, b.x, b.y, b.r, 0.85);
      }
      sliders = Array.from({ length: sliderCount }, () => newSlider(true));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(still, 0, 0, width, height);
      for (const s of sliders) {
        // The wet trail a sliding drop leaves behind.
        const top = Math.max(0, s.y - s.trail);
        const gradient = ctx.createLinearGradient(0, top, 0, s.y);
        gradient.addColorStop(0, "rgba(200, 210, 245, 0)");
        gradient.addColorStop(1, "rgba(200, 210, 245, 0.16)");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = s.r * 0.9;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.x - Math.sin(s.wobble) * 1.5, top);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        drawDrop(ctx, s.x, s.y, s.r, 1);
      }
    };

    layout();
    draw();
    const observer = new ResizeObserver(() => {
      layout();
      draw();
    });
    observer.observe(canvas);

    if (reduced || hidden) return () => observer.disconnect();

    let raf = 0;
    let last = performance.now();
    let lastDraw = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - lastDraw < frameMs) return;
      lastDraw = now;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      for (let i = 0; i < sliders.length; i++) {
        const s = sliders[i];
        s.wobble += dt * 0.8;
        // Drops on glass hesitate and then slide: the speed rises and falls smoothly.
        s.y += s.speed * dt * (0.55 + 0.45 * Math.sin(s.wobble));
        s.x += Math.cos(s.wobble * 1.3) * dt * 1.2;
        if (s.y - s.trail > height) sliders[i] = newSlider(false);
      }
      draw();
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [reduced, hidden]);

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}>
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
