"use client";

import { useEffect, useRef } from "react";
import { useSiteMotion } from "@/components/nm/v2/motion-provider";

/*
 * Lattice field — negentropy as an interaction.
 *
 * A dot field starts scattered and resolves into a grid on mount; the
 * pointer pushes dots aside and they ease home. The right-hand columns are
 * brighter and larger, the same gradient the Retícula mark uses, so the
 * surface and the symbol tell the same story.
 *
 * Canvas 2D, one rAF loop that parks itself when the field is settled and
 * the pointer is away. Reduced motion draws the resolved grid once and never
 * starts the loop.
 */

type Dot = {
  hx: number;
  hy: number;
  sx: number;
  sy: number;
  r: number;
  alpha: number;
  phase: number;
  ink: string | null;
};

const SPECTRUM = [
  "91, 173, 160",
  "70, 93, 207",
  "150, 92, 203",
  "220, 94, 137",
  "217, 164, 94",
  "183, 205, 215",
];

const SPACING = 26;
const RADIUS = 140;

export function LatticeField({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const { canAnimate } = useSiteMotion();

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const canvas = element.querySelector("canvas");
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let started = 0;
    let pointerX = -9999;
    let pointerY = -9999;

    const build = () => {
      const rect = element.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.max(6, Math.floor(width / SPACING));
      const rows = Math.max(6, Math.floor(height / SPACING));
      const originX = (width - (cols - 1) * SPACING) / 2;
      const originY = (height - (rows - 1) * SPACING) / 2;

      dots = [];
      for (let col = 0; col < cols; col += 1) {
        for (let row = 0; row < rows; row += 1) {
          const hx = originX + col * SPACING;
          const hy = originY + row * SPACING;
          const ratio = col / Math.max(1, cols - 1);
          dots.push({
            hx,
            hy,
            // Scatter is strongest on the left, so the field resolves
            // left-to-right like the mark does.
            sx: hx + (Math.random() - 0.5) * (170 * (1 - ratio) + 14),
            sy: hy + (Math.random() - 0.5) * (130 * (1 - ratio) + 12),
            r: 0.8 + ratio * 2.3,
            alpha: 0.1 + ratio * 0.78,
            phase: Math.random() * Math.PI * 2,
            // The resolved column carries the spectrum: order, then colour.
            ink: col === cols - 1 ? SPECTRUM[row % SPECTRUM.length] : null,
          });
        }
      }
    };

    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    const draw = (now: number) => {
      frame = 0;
      const progress = canAnimate ? easeOut(Math.min(1, (now - started) / 1700)) : 1;
      context.clearRect(0, 0, width, height);
      let moving = progress < 1;

      for (const dot of dots) {
        let x = dot.sx + (dot.hx - dot.sx) * progress;
        let y = dot.sy + (dot.hy - dot.sy) * progress;

        const dx = x - pointerX;
        const dy = y - pointerY;
        const distance = Math.hypot(dx, dy);
        if (distance < RADIUS) {
          const push = (1 - distance / RADIUS) ** 2 * 34;
          x += (dx / (distance || 1)) * push;
          y += (dy / (distance || 1)) * push;
          moving = true;
        }

        const pulse = 1 + Math.sin(now / 1400 + dot.phase) * 0.12 * (1 - progress);
        context.beginPath();
        context.arc(x, y, dot.r * pulse, 0, Math.PI * 2);
        context.fillStyle = dot.ink
          ? `rgba(${dot.ink}, ${Math.min(1, dot.alpha + 0.15)})`
          : `rgba(241, 243, 245, ${dot.alpha})`;
        context.fill();
      }

      if (moving) frame = requestAnimationFrame(draw);
    };

    const wake = () => {
      if (frame) return;
      frame = requestAnimationFrame(draw);
    };

    build();
    started = performance.now();
    frame = requestAnimationFrame(draw);

    const onResize = () => {
      build();
      started = performance.now() - 1700;
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      if (!canAnimate) return;
      const rect = element.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      wake();
    };

    const onLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      wake();
    };

    window.addEventListener("resize", onResize);
    element.addEventListener("pointermove", onMove, { passive: true });
    element.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
    };
  }, [canAnimate]);

  return (
    <div ref={host} className={`nm2-lattice-field ${className}`} aria-hidden="true">
      <canvas />
    </div>
  );
}
