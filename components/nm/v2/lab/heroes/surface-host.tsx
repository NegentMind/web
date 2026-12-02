"use client";

import { useEffect, useRef } from "react";
import { useSiteMotion } from "@/components/nm/v2/motion-provider";
import { readBrandColors, type BrandColors } from "@/components/nm/v2/lab/heroes/use-brand-colors";

/*
 * Shared lifecycle for the hand-written heroes (Canvas 2D, three.js, ogl).
 * It owns the host element, the resize observer, the pointer wiring on the
 * hero frame, the rAF loop and every teardown, and it honours the site motion
 * policy (reduced motion / footer pause) plus tab visibility: when the loop
 * is not allowed to run it draws one settled still frame.
 */

export type Surface = {
  resize: (width: number, height: number, dpr: number) => void;
  /** Time in seconds, dt in seconds. */
  frame: (time: number, dt: number) => void;
  /** One settled frame, no motion. */
  still: () => void;
  pointer?: (x: number, y: number, inside: boolean) => void;
  press?: (x: number, y: number, down: boolean) => void;
  dispose: () => void;
};

export type SurfaceContext = {
  host: HTMLDivElement;
  colors: BrandColors;
  words: readonly string[];
};

export type SurfaceFactory = (context: SurfaceContext) => Surface | Promise<Surface>;

export function SurfaceHost({
  create,
  words = [],
}: {
  create: SurfaceFactory;
  words?: readonly string[];
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const { canAnimate } = useSiteMotion();
  const animateRef = useRef(canAnimate);
  const wakeRef = useRef<(() => void) | null>(null);
  const wordsKey = words.join("|");

  useEffect(() => {
    animateRef.current = canAnimate;
    wakeRef.current?.();
  }, [canAnimate]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let surface: Surface | null = null;
    let raf = 0;
    let last = 0;
    let width = 0;
    let height = 0;
    const colors = readBrandColors(host);
    const frameElement = host.closest("[data-hero-frame]") ?? host.parentElement ?? host;
    const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

    const running = () => animateRef.current && !document.hidden;

    const tick = (now: number) => {
      raf = 0;
      if (disposed || !surface) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      surface.frame(now / 1000, dt);
      if (running()) raf = requestAnimationFrame(tick);
      else last = 0;
    };

    const wake = () => {
      if (disposed || !surface) return;
      if (running()) {
        if (!raf) raf = requestAnimationFrame(tick);
      } else {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        surface.still();
      }
    };
    wakeRef.current = wake;

    const local = (event: PointerEvent): [number, number] => {
      const rect = host.getBoundingClientRect();
      return [event.clientX - rect.left, event.clientY - rect.top];
    };
    const onMove = (event: PointerEvent) => {
      if (animateRef.current) surface?.pointer?.(...local(event), true);
    };
    const onLeave = (event: PointerEvent) => surface?.pointer?.(...local(event), false);
    const onDown = (event: PointerEvent) => {
      if (animateRef.current) surface?.press?.(...local(event), true);
    };
    const onUp = (event: PointerEvent) => surface?.press?.(...local(event), false);
    frameElement.addEventListener("pointermove", onMove as EventListener);
    frameElement.addEventListener("pointerleave", onLeave as EventListener);
    frameElement.addEventListener("pointerdown", onDown as EventListener);
    frameElement.addEventListener("pointerup", onUp as EventListener);
    frameElement.addEventListener("pointercancel", onUp as EventListener);
    document.addEventListener("visibilitychange", wake);

    const observer = new ResizeObserver(([entry]) => {
      width = Math.max(1, Math.round(entry.contentRect.width));
      height = Math.max(1, Math.round(entry.contentRect.height));
      if (!surface) return;
      surface.resize(width, height, dpr());
      if (!running()) surface.still();
    });
    observer.observe(host);

    Promise.resolve(create({ host, colors, words: wordsKey ? wordsKey.split("|") : [] })).then(
      (created) => {
        if (disposed) {
          created.dispose();
          return;
        }
        surface = created;
        if (width && height) surface.resize(width, height, dpr());
        wake();
      },
    );

    return () => {
      disposed = true;
      wakeRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      frameElement.removeEventListener("pointermove", onMove as EventListener);
      frameElement.removeEventListener("pointerleave", onLeave as EventListener);
      frameElement.removeEventListener("pointerdown", onDown as EventListener);
      frameElement.removeEventListener("pointerup", onUp as EventListener);
      frameElement.removeEventListener("pointercancel", onUp as EventListener);
      document.removeEventListener("visibilitychange", wake);
      surface?.dispose();
      surface = null;
    };
  }, [create, wordsKey]);

  return <div ref={hostRef} className="xp-surface" aria-hidden="true" />;
}
