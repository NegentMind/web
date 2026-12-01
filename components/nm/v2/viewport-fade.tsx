"use client";

import { useEffect, useRef } from "react";

/** Fallback strip height before the element reports one (matches the CSS). */
const FALLBACK_HEIGHT = 96;
/** Coalesce the mobile URL-bar resize storm into one observer rebuild. */
const RESIZE_SETTLE = 150;

/**
 * Shallow optical edge only; never an interactive or semantic overlay.
 * The strip stays hidden while the home hero still covers its zone, and
 * again once the document's own end — the footer card — reaches it: the
 * blur must never sit on top of either surface. Interior pages (no
 * .nm2-hero) keep it visible until the footer arrives. This is a visual
 * concern, not a motion one, so reduced/paused motion changes only the
 * transition speed, not the rule.
 */
export function ViewportFade() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const hero = document.querySelector<HTMLElement>(".nm2-hero");
    const footer = document.querySelector<HTMLElement>(".nm2-footer");
    if (!hero && !footer) return;
    // Keep only the fade's own bottom strip as the observer root: shrink the
    // root's top edge down to the strip, so "intersecting" means the watched
    // surface actually overlaps the fade zone — not merely still on screen.
    // Hero coverage and document end are independent reasons to hide; both
    // feed the same data-hidden flag.
    const covered = new Map<Element, boolean>();
    let observer: IntersectionObserver | null = null;
    let settle = 0;

    // `rootMargin` is immutable, so a viewport change means a new observer.
    // The measured viewport is re-read here: on mobile the URL bar changes it
    // while scrolling, and a stale margin misplaces the zone by its height.
    // `visualViewport` is the strip the user can actually see; `innerHeight`
    // is the fallback when it is unavailable.
    const mount = () => {
      observer?.disconnect();
      const height = Math.ceil(element.getBoundingClientRect().height || FALLBACK_HEIGHT);
      const viewport = Math.ceil(window.visualViewport?.height ?? window.innerHeight);
      const topMargin = Math.max(0, viewport - height);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            covered.set(entry.target, entry.isIntersecting);
          }
          const hidden =
            (hero !== null && covered.get(hero) === true) ||
            (footer !== null && covered.get(footer) === true);
          element.dataset.hidden = hidden ? "true" : "false";
        },
        { rootMargin: `-${topMargin}px 0px 0px 0px`, threshold: 0 },
      );
      if (hero) observer.observe(hero);
      if (footer) observer.observe(footer);
    };

    const schedule = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        settle = 0;
        mount();
      }, RESIZE_SETTLE);
    };

    const viewport = window.visualViewport;
    mount();
    window.addEventListener("resize", schedule, { passive: true });
    viewport?.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("resize", schedule);
      viewport?.removeEventListener("resize", schedule);
      observer?.disconnect();
      delete element.dataset.hidden;
    };
  }, []);

  return (
    <div ref={root} className="nm2-viewport-fade" aria-hidden="true">
      <span className="nm2-viewport-fade__layer" />
      <span className="nm2-viewport-fade__layer" />
      <span className="nm2-viewport-fade__layer" />
      <span className="nm2-viewport-fade__layer" />
      <span className="nm2-viewport-fade__layer" />
    </div>
  );
}
