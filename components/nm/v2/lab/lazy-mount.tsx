"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/*
 * Mounts children only while the frame is close to the viewport. Browsers cap
 * live WebGL contexts (~16), so every heavy surface in the explore gallery
 * goes through this: it unmounts on the way out and never keeps more than
 * MAX_LIVE frames alive at once (the oldest one is released first).
 */

const MAX_LIVE = 3;
const live: (() => void)[] = [];

export function LazyMount({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const release = () => setActive(false);
    const forget = () => {
      const index = live.indexOf(release);
      if (index >= 0) live.splice(index, 1);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        forget();
        if (entry.isIntersecting) {
          setActive(true);
          live.push(release);
          while (live.length > MAX_LIVE) live.shift()?.();
        } else {
          setActive(false);
        }
      },
      { rootMargin: "25% 0px 25% 0px" },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      forget();
    };
  }, []);

  return (
    <div ref={host} className={className}>
      {active ? children : null}
    </div>
  );
}
