"use client";

import { useEffect, useRef } from "react";

/*
 * Orbit field — the spectral plate with a body.
 *
 * Three rings turn at different speeds, two nodes travel their own orbits,
 * and the whole plate tilts with the pointer (a few degrees, no more) and
 * drifts with the scroll. Transform-only: no layout, no repaint of the
 * gradients.
 *
 * All motion is CSS except the tilt, which is a pointer write into two custom
 * properties. The global reduced-motion contract stops the CSS; the tilt
 * checks the preference itself so a still plate stays still.
 */

export function OrbitField({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const plate = element.querySelector<HTMLElement>(".nm2-orbit-field__plate");
    if (!plate) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const tilt = (x: number, y: number) => {
      plate.style.setProperty("--tilt-x", `${x.toFixed(2)}deg`);
      plate.style.setProperty("--tilt-y", `${y.toFixed(2)}deg`);
    };

    const move = (event: PointerEvent) => {
      if (!fine.matches || still.matches || event.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        tilt(nx * 9, ny * -7);
      });
    };

    const leave = () => {
      cancelAnimationFrame(frame);
      tilt(0, 0);
    };

    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerleave", leave, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={host} className={`nm2-orbit-field ${className}`} aria-hidden="true">
      <div className="nm2-orbit-field__plate">
        <span className="nm2-orbit-field__ring nm2-orbit-field__ring--a" />
        <span className="nm2-orbit-field__ring nm2-orbit-field__ring--b" />
        <span className="nm2-orbit-field__ring nm2-orbit-field__ring--c" />
        <span className="nm2-orbit-field__ticks" />
        <span className="nm2-orbit-field__path nm2-orbit-field__path--a">
          <i className="nm2-orbit-field__node" />
        </span>
        <span className="nm2-orbit-field__path nm2-orbit-field__path--b">
          <i className="nm2-orbit-field__node nm2-orbit-field__node--small" />
        </span>
        <span className="nm2-orbit-field__core" />
      </div>
    </div>
  );
}
