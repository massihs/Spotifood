"use client";

import { useEffect } from "react";

/**
 * Mouse-over 3D for the public site: any element with `data-tilt` leans towards the pointer and
 * catches a soft light where the pointer is (styles in globals.css). One listener for the whole
 * page; nothing on touch screens or when the visitor asks for reduced motion.
 */
export function Hover3D() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const MAX = 7;
    let current: HTMLElement | null = null;
    let frame = 0;
    let last: PointerEvent | null = null;

    const reset = (el: HTMLElement) => {
      el.classList.remove("is-tilting");
      el.style.removeProperty("--tilt-x");
      el.style.removeProperty("--tilt-y");
    };
    const root = document.documentElement;
    const apply = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      // The floating 3D objects (Shapes3D) follow the mouse a little: -1…1 across the window.
      root.style.setProperty("--mx", ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
      root.style.setProperty("--my", ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (current && current !== el) reset(current);
      current = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      // Big blocks lean less than small cards.
      const max = Number(el.dataset.tilt) || (r.width > 700 ? MAX / 2.5 : MAX);
      el.style.setProperty("--tilt-x", `${((0.5 - y) * max).toFixed(2)}deg`);
      el.style.setProperty("--tilt-y", `${((x - 0.5) * max).toFixed(2)}deg`);
      el.style.setProperty("--glare-x", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--glare-y", `${(y * 100).toFixed(1)}%`);
      el.classList.add("is-tilting");
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      if (current) reset(current);
      current = null;
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (current) reset(current);
    };
  }, []);
  return null;
}
