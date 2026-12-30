"use client";

import { useEffect } from "react";

/**
 * Scroll effects for the home page that work in every browser (Safari on iPad included):
 * blocks marked `home-reveal` come up as they enter the screen (a few at once arrive one after
 * the other), a progress line follows the reading and the header lifts once the page scrolls.
 * Without the script nothing is hidden.
 */
export function HomeEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const blocks = [...document.querySelectorAll<HTMLElement>(".home-reveal")];
    // Blocks already on screen when the page opens stay put: no flash before they animate.
    const onScreen = (el: HTMLElement) => el.getBoundingClientRect().top < window.innerHeight * 0.9;
    for (const el of blocks) if (onScreen(el)) el.classList.add("fx-in");
    root.classList.add("fx-js");

    let io: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          entries
            .filter((e) => e.isIntersecting)
            .forEach((e, k) => {
              const el = e.target as HTMLElement;
              el.style.transitionDelay = `${k * 110}ms`;
              el.classList.add("fx-in");
              io?.unobserve(el);
            });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
      );
      for (const el of blocks) if (!el.classList.contains("fx-in")) io.observe(el);
    } else {
      for (const el of blocks) el.classList.add("fx-in");
    }

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty("--fx-scroll", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
        root.toggleAttribute("data-scrolled", window.scrollY > 8);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      root.classList.remove("fx-js");
      root.removeAttribute("data-scrolled");
      root.style.removeProperty("--fx-scroll");
    };
  }, []);
  return <div aria-hidden="true" className="fx-progress" />;
}
