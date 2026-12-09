"use client";

import React, { useEffect, useRef, useState } from "react";
import Image, { ImageProps } from "next/image";

interface LazyImageProps extends ImageProps {
  /** How far outside the viewport to start loading (default: 300px). */
  rootMargin?: string;
}

/**
 * Next/Image that only starts downloading once its container approaches the
 * viewport. Native `loading="lazy"` uses a very generous distance threshold,
 * so below-the-fold imagery still competes with the first paint on mobile.
 * The wrapper keeps the exact same layout box as a `fill` image would use.
 */
export function LazyImage({ rootMargin = "300px", alt, ...props }: LazyImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref} className="absolute inset-0">
      {visible ? <Image {...props} alt={alt} /> : null}
    </div>
  );
}
