import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

type Kind = "sphere" | "ring" | "cube" | "pill";
type Shape = {
  k: Kind;
  /** Colour. */
  c: string;
  /** Size in px. */
  s: number;
  /** Position from the inline start / the top. */
  x: string;
  y: string;
  /** How far it follows the mouse (px at the screen's edge; negative = the other way). */
  d: number;
  /** Shown on phones too. */
  m?: boolean;
};

const ACCENT = "var(--color-accent)";
const TEAL = "var(--color-tone-teal)";
const VIOLET = "var(--color-tone-violet)";
const AMBER = "var(--color-tone-amber)";
const ROSE = "var(--color-tone-rose)";
const SKY = "var(--color-tone-sky)";
const WHITE = "#fff";

/** Arrangements: the shapes keep to the edges, away from the text. */
const SETS = {
  hero: [
    { k: "sphere", c: ACCENT, s: 54, x: "76%", y: "64%", d: 22, m: true },
    { k: "ring", c: VIOLET, s: 96, x: "88%", y: "5%", d: -14 },
    { k: "cube", c: TEAL, s: 38, x: "86%", y: "2%", d: 28, m: true },
    { k: "pill", c: AMBER, s: 74, x: "48%", y: "78%", d: -20 },
  ],
  page: [
    { k: "sphere", c: ACCENT, s: 46, x: "70%", y: "58%", d: 20 },
    { k: "ring", c: VIOLET, s: 80, x: "56%", y: "12%", d: -14 },
    { k: "cube", c: TEAL, s: 32, x: "88%", y: "8%", d: 26, m: true },
    { k: "pill", c: AMBER, s: 60, x: "-1%", y: "72%", d: -18 },
  ],
  section: [
    { k: "sphere", c: VIOLET, s: 40, x: "93%", y: "6%", d: 18 },
    { k: "cube", c: AMBER, s: 30, x: "2%", y: "93%", d: -22 },
    { k: "ring", c: TEAL, s: 70, x: "88%", y: "78%", d: 14 },
  ],
  side: [
    { k: "pill", c: ROSE, s: 58, x: "94%", y: "10%", d: 16 },
    { k: "sphere", c: SKY, s: 34, x: "3%", y: "94%", d: -20 },
    { k: "cube", c: ACCENT, s: 28, x: "90%", y: "86%", d: 22 },
  ],
  cta: [
    { k: "sphere", c: WHITE, s: 44, x: "58%", y: "12%", d: 18, m: true },
    { k: "ring", c: WHITE, s: 84, x: "44%", y: "64%", d: -16 },
    { k: "cube", c: AMBER, s: 30, x: "90%", y: "10%", d: 24 },
  ],
  footer: [
    { k: "sphere", c: ACCENT, s: 30, x: "96%", y: "20%", d: 14 },
    { k: "ring", c: VIOLET, s: 64, x: "2%", y: "52%", d: -12 },
  ],
} satisfies Record<string, Shape[]>;

/**
 * Floating 3D objects (glossy spheres, rings, turning cubes, capsules) for the public pages.
 * Pure CSS; they drift gently and follow the mouse a little (`--mx`/`--my`, set by Hover3D).
 * Put inside a `relative isolate` parent: they sit behind its content.
 */
export function Shapes3D({ set, className }: { set: keyof typeof SETS; className?: string }) {
  const shapes: Shape[] = SETS[set];
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
    >
      {shapes.map((sh, i) => (
        <span
          key={i}
          className={cn("s3d", !sh.m && "max-sm:hidden")}
          style={
            {
              "--c": sh.c,
              "--s": `${sh.s}px`,
              "--d": sh.d,
              insetInlineStart: sh.x,
              top: sh.y,
              animationDelay: `${-i * 1.7}s`,
            } as CSSProperties
          }
        >
          {sh.k === "cube" ? (
            <span className="s3d-cube">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          ) : (
            <span className={`s3d-${sh.k}`} />
          )}
        </span>
      ))}
    </div>
  );
}
