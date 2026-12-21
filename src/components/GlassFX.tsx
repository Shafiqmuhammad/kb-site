"use client";

import { useEffect } from "react";

const GLASS = ".glass, .phase, .area, .cform, .stats";

/**
 * Pointer effects for glass surfaces:
 * - a soft spotlight that follows the cursor (CSS vars --mx / --my)
 * - a gentle 3D tilt on elements marked [data-tilt]
 * Skipped on touch devices and when the visitor prefers reduced motion.
 */
export function GlassFX() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine) return;

    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const target = e.target as Element | null;
        const el = target?.closest<HTMLElement>(GLASS);
        if (el) {
          const r = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${e.clientX - r.left}px`);
          el.style.setProperty("--my", `${e.clientY - r.top}px`);
        }
        document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((t) => {
          const card = t.dataset.tilt === "card";
          const pad = card ? 0 : 80;
          const r = t.getBoundingClientRect();
          const inside = e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
          if (!inside) {
            if (t.style.getPropertyValue("--ry") !== "0deg") {
              t.style.setProperty("--rx", "0deg");
              t.style.setProperty("--ry", "0deg");
            }
            return;
          }
          const px = (e.clientX - (r.left + r.width / 2)) / r.width;
          const py = (e.clientY - (r.top + r.height / 2)) / r.height;
          const ky = card ? 9 : 10;
          const kx = card ? 7 : 8;
          t.style.setProperty("--ry", `${(px * ky).toFixed(2)}deg`);
          t.style.setProperty("--rx", `${(-py * kx).toFixed(2)}deg`);
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
