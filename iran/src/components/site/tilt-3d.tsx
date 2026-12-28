"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A 3D stage: its content leans with the mouse (desktop) or with the phone's
 * tilt (Android phones, where no permission is needed), and stands up as it
 * scrolls into view (all screens). Children can sit at different depths with
 * `[transform:translateZ(..)]`. Pure CSS transforms, nothing when the visitor
 * asks for reduced motion.
 *
 * - `pointer`: the most it leans towards the mouse or with the phone, in degrees (0 = off).
 * - `scroll`: how far back it lies while below the middle of the screen (0 = off).
 * - `enter`: an initial lean `[x, y]` it settles out of once on screen.
 */
export function Tilt3D({
  children,
  className,
  innerClassName,
  pointer = 6,
  scroll = 0,
  enter,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  pointer?: number;
  scroll?: number;
  enter?: [number, number];
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = outer.current;
    const el = inner.current;
    if (!box || !el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      return;
    }
    const fine = pointer > 0 && matchMedia("(hover: hover) and (pointer: fine)").matches;
    let px = 0;
    let py = 0;
    let lie = 0;
    let visible = false;
    let frame = 0;

    const apply = () => {
      frame = 0;
      el.style.setProperty("--rx", `${(lie - py * pointer).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(px * pointer).toFixed(2)}deg`);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const measureScroll = () => {
      if (!scroll || !visible) return;
      const r = box.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // 0 at the middle of the screen, 1 once a full screen below it.
      const p = Math.min(1, Math.max(0, (r.top + r.height / 2 - vh / 2) / vh));
      lie = p * scroll;
      queue();
    };
    const onPointer = (e: PointerEvent) => {
      if (!visible) return;
      const r = box.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, window.innerWidth / 2);
      const ny = (e.clientY - (r.top + r.height / 2)) / Math.max(r.height, window.innerHeight / 2);
      px = Math.min(1, Math.max(-1, nx * 2));
      py = Math.min(1, Math.max(-1, ny * 2));
      queue();
    };
    // Phones: follow how the phone is held, relative to the first reading.
    let base: number | null = null;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (!visible || e.beta == null || e.gamma == null) return;
      base ??= e.beta;
      px = Math.min(1, Math.max(-1, e.gamma / 25));
      py = Math.min(1, Math.max(-1, (e.beta - base) / 25));
      queue();
    };
    // iOS asks for permission first: there the stage only follows the scroll.
    const gyro =
      pointer > 0 &&
      !fine &&
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof (DeviceOrientationEvent as unknown as { requestPermission?: unknown }).requestPermission !==
        "function";
    const onLeave = () => {
      px = 0;
      py = 0;
      queue();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible) measureScroll();
      if (visible) queue();
    });
    io.observe(box);
    if (scroll) {
      window.addEventListener("scroll", measureScroll, { passive: true });
      window.addEventListener("resize", measureScroll, { passive: true });
    }
    if (fine) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    if (gyro) window.addEventListener("deviceorientation", onTilt, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measureScroll);
      window.removeEventListener("resize", measureScroll);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, [pointer, scroll]);

  const start = enter ?? [scroll, 0];
  return (
    <div ref={outer} className={cn("tilt-3d", className)}>
      <div
        ref={inner}
        className={cn("tilt-3d-inner", innerClassName)}
        style={{ "--rx": `${start[0]}deg`, "--ry": `${start[1]}deg` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
