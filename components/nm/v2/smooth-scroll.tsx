"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import { useSiteMotion } from "@/components/nm/v2/motion-provider";

/**
 * Lenis smooth scrolling for the marketing shell. Lives only while motion is
 * allowed: reduced motion or the footer pause switch destroys the instance and
 * restores native scroll. Anchor links are handled here (not Lenis' `anchors`
 * option, which never calls preventDefault) so the smooth pass and the hash
 * update behave like one navigation; `scrollTo` honors `scroll-margin-top`,
 * which is what gives the fixed header its clearance.
 */
export function SmoothScroll() {
  const { canAnimate } = useSiteMotion();

  useEffect(() => {
    if (!canAnimate) return;

    let lenis: Lenis | null = null;
    let raf = 0;
    let disposed = false;
    let removeGsapHook: (() => void) | undefined;
    let restoreScrollRestoration: (() => void) | undefined;

    const frame = (time: number) => {
      lenis?.raf(time);
      raf = requestAnimationFrame(frame);
    };

    // Shared "#id" resolution for anchor clicks and history traversal so
    // both paths agree on decoding and missing targets.
    const anchorTarget = (hash: string) => {
      let id = hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // Malformed escape sequences keep the raw id.
      }
      return document.getElementById(id);
    };

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented
        || event.button !== 0
        || event.metaKey
        || event.ctrlKey
        || event.shiftKey
        || event.altKey
      ) {
        return;
      }
      const origin = event.target;
      const anchor =
        origin instanceof Element
          ? origin.closest<HTMLAnchorElement>('a[href^="#"]')
          : null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const target = anchorTarget(href);
      if (!target || !lenis) return;
      event.preventDefault();
      lenis.scrollTo(target);
      window.history.pushState(null, "", href);
      // The skip link relies on focus moving to the anchor target; sections
      // without tabindex are not focus destinations.
      if (target.hasAttribute("tabindex")) {
        target.focus({ preventScroll: true });
      }
    };

    // Back/forward fires popstate but never restores the scroll Lenis owns;
    // jump to the entry's anchor (or the top) so the URL and the viewport
    // stay in sync like a native navigation. pushState does not fire
    // popstate, so our own anchor clicks cannot re-enter this path.
    const onPopState = () => {
      const hash = window.location.hash;
      if (!hash || hash === "#") {
        if (lenis) {
          lenis.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo(0, 0);
        }
        return;
      }
      const target = anchorTarget(hash);
      if (!target) return;
      if (lenis) {
        lenis.scrollTo(target, { immediate: true });
      } else {
        target.scrollIntoView();
      }
    };

    window.addEventListener("popstate", onPopState);

    void import("lenis")
      .then(({ default: Lenis }) => {
        if (disposed) return;
        lenis = new Lenis({ stopInertiaOnNavigate: true });
        // Manual restoration keeps the browser's own post-pop jump from racing
        // the Lenis pass (its saved position predates the smooth scroll and is
        // applied after popstate handlers). Only taken once Lenis actually
        // owns the scroll: if the chunk never loads, native restoration is
        // left untouched instead of being disabled for the whole session.
        const prevScrollRestoration = window.history.scrollRestoration;
        window.history.scrollRestoration = "manual";
        restoreScrollRestoration = () => {
          window.history.scrollRestoration = prevScrollRestoration;
        };
        document.addEventListener("click", onClick);

        // GSAP drives the raf loop when it is available so ScrollTrigger
        // stays in sync with the smoothed position; plain rAF otherwise.
        void Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
          .then(([{ gsap }, { ScrollTrigger }]) => {
            if (disposed || !lenis) return;
            gsap.registerPlugin(ScrollTrigger);
            const instance = lenis;
            const update = () => ScrollTrigger.update();
            const tick = (time: number) => instance.raf(time * 1000);
            instance.on("scroll", update);
            gsap.ticker.add(tick);
            gsap.ticker.lagSmoothing(0);
            removeGsapHook = () => {
              instance.off("scroll", update);
              gsap.ticker.remove(tick);
              gsap.ticker.lagSmoothing(500, 33);
            };
          })
          .catch(() => {
            if (!disposed && !raf) raf = requestAnimationFrame(frame);
          });
      })
      .catch((error: unknown) => {
        if (disposed) return;
        console.warn(
          "Orbital smooth scroll unavailable; native scrolling retained. Check the lenis dynamic chunk before reloading.",
          error,
        );
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPopState);
      restoreScrollRestoration?.();
      removeGsapHook?.();
      lenis?.destroy();
    };
  }, [canAnimate]);

  return null;
}
