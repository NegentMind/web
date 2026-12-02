"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/*
 * Mounts children only while the frame is within about one viewport of the
 * screen. Browsers cap live WebGL contexts (~16), so every heavy surface in
 * the explore gallery goes through this and is unmounted on the way out.
 */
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
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin: "100% 0px 100% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={host} className={className}>
      {active ? children : null}
    </div>
  );
}
