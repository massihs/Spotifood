import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Kind = "tomato" | "basil" | "chili" | "lemon" | "bean" | "olive";
type Shape = {
  k: Kind;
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

/** Arrangements: the ingredients keep to the edges, away from the text. */
const SETS = {
  hero: [
    { k: "basil", s: 86, x: "86%", y: "4%", d: -14, m: true },
    { k: "tomato", s: 64, x: "92%", y: "16%", d: 26 },
    { k: "chili", s: 78, x: "48%", y: "80%", d: -20 },
    { k: "lemon", s: 52, x: "76%", y: "70%", d: 22, m: true },
  ],
  page: [
    { k: "tomato", s: 52, x: "70%", y: "58%", d: 20 },
    { k: "basil", s: 72, x: "56%", y: "10%", d: -14 },
    { k: "olive", s: 34, x: "88%", y: "8%", d: 26, m: true },
    { k: "chili", s: 62, x: "-1%", y: "70%", d: -18 },
  ],
  section: [
    { k: "lemon", s: 48, x: "93%", y: "6%", d: 18 },
    { k: "bean", s: 34, x: "2%", y: "92%", d: -22 },
    { k: "basil", s: 64, x: "88%", y: "78%", d: 14 },
  ],
  side: [
    { k: "chili", s: 62, x: "94%", y: "8%", d: 16 },
    { k: "tomato", s: 42, x: "3%", y: "92%", d: -20 },
    { k: "olive", s: 30, x: "90%", y: "86%", d: 22 },
  ],
  cta: [
    { k: "tomato", s: 50, x: "58%", y: "10%", d: 18, m: true },
    { k: "basil", s: 76, x: "44%", y: "62%", d: -16 },
    { k: "lemon", s: 40, x: "90%", y: "10%", d: 24 },
  ],
  footer: [
    { k: "bean", s: 30, x: "96%", y: "20%", d: 14 },
    { k: "basil", s: 56, x: "2%", y: "50%", d: -12 },
  ],
} satisfies Record<string, Shape[]>;

/** Small drawings with their own light and shade, so they read as objects, not icons. */
function Art({ k, id }: { k: Kind; id: string }): ReactNode {
  const g = (n: string) => `${id}-${n}`;
  const u = (n: string) => `url(#${g(n)})`;
  switch (k) {
    case "tomato":
      return (
        <svg viewBox="0 0 100 100">
          <defs>
            <radialGradient id={g("a")} cx="38%" cy="32%" r="70%">
              <stop offset="0" stopColor="#ff8a6a" />
              <stop offset="0.6" stopColor="#e8352a" />
              <stop offset="1" stopColor="#a3161a" />
            </radialGradient>
            <radialGradient id={g("b")} cx="45%" cy="40%" r="65%">
              <stop offset="0" stopColor="#ff7a62" />
              <stop offset="1" stopColor="#e2402f" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="46" fill={u("a")} />
          <circle cx="50" cy="50" r="38" fill={u("b")} />
          {[0, 72, 144, 216, 288].map((r) => (
            <g key={r} transform={`rotate(${r} 50 50)`}>
              <ellipse cx="50" cy="27" rx="10" ry="12" fill="#ffb59c" />
              <ellipse cx="47" cy="25" rx="1.8" ry="2.6" fill="#ffe28a" />
              <ellipse cx="53" cy="29" rx="1.8" ry="2.6" fill="#ffe28a" />
            </g>
          ))}
          <circle cx="50" cy="50" r="8" fill="#ff9a80" />
          <path
            d="M22 36a32 32 0 0 1 22-16"
            stroke="#fff"
            strokeOpacity=".5"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case "basil":
      return (
        <svg viewBox="0 0 100 100">
          <defs>
            <linearGradient id={g("a")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#9be07f" />
              <stop offset="0.55" stopColor="#3fa34d" />
              <stop offset="1" stopColor="#1f6e32" />
            </linearGradient>
          </defs>
          <path d="M12 88C10 52 34 14 88 10c2 44-28 78-76 78Z" fill={u("a")} />
          <path
            d="M14 86C34 62 56 38 84 14"
            stroke="#d9f5c8"
            strokeOpacity=".8"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
          />
          {[
            "M30 68c-6-8-8-16-6-24",
            "M44 54c-4-10-4-18 0-26",
            "M58 40c-2-8 0-14 4-20",
            "M34 64c10 0 20-2 28-8",
            "M50 48c8 0 16-4 22-10",
          ].map((d) => (
            <path
              key={d}
              d={d}
              stroke="#d9f5c8"
              strokeOpacity=".45"
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
          ))}
          <path
            d="M28 30c10-10 24-15 38-16"
            stroke="#fff"
            strokeOpacity=".45"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case "chili":
      return (
        <svg viewBox="0 0 100 100">
          <defs>
            <linearGradient id={g("a")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ff6b4f" />
              <stop offset="0.6" stopColor="#d7261e" />
              <stop offset="1" stopColor="#8f1014" />
            </linearGradient>
          </defs>
          <path
            d="M70 24c10 4 14 14 8 28C68 76 40 90 12 92c18-10 34-24 42-44 4-12 6-22 16-24Z"
            fill={u("a")}
          />
          <path
            d="M66 32c-4 16-12 32-30 46"
            stroke="#fff"
            strokeOpacity=".45"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M64 26c2-6 8-10 16-8 4-6 6-10 6-14"
            stroke="#3f8f3a"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path d="M60 28c6-6 16-6 22 0" stroke="#4fa64a" strokeWidth="7" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "lemon":
      return (
        <svg viewBox="0 0 100 100">
          <defs>
            <radialGradient id={g("a")} cx="40%" cy="35%" r="70%">
              <stop offset="0" stopColor="#fff3a0" />
              <stop offset="0.7" stopColor="#f6c81e" />
              <stop offset="1" stopColor="#c99208" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="46" fill={u("a")} />
          <circle cx="50" cy="50" r="40" fill="#fffbe0" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
            <path
              key={r}
              transform={`rotate(${r} 50 50)`}
              d="M50 50 L44 15 A36 36 0 0 1 56 15 Z"
              fill="#ffe259"
              stroke="#fffbe0"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          ))}
          <circle cx="50" cy="50" r="4" fill="#fffbe0" />
          <path
            d="M20 38a32 32 0 0 1 20-20"
            stroke="#fff"
            strokeOpacity=".7"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case "bean":
      return (
        <svg viewBox="0 0 100 100">
          <defs>
            <radialGradient id={g("a")} cx="38%" cy="30%" r="75%">
              <stop offset="0" stopColor="#a8714a" />
              <stop offset="0.6" stopColor="#6b3e22" />
              <stop offset="1" stopColor="#3a1f10" />
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="50" rx="32" ry="44" fill={u("a")} transform="rotate(-24 50 50)" />
          <path
            d="M60 12c-14 16 2 30-8 46s-18 22-14 32"
            stroke="#2a150a"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M34 26c4-6 10-10 16-11"
            stroke="#fff"
            strokeOpacity=".35"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case "olive":
      return (
        <svg viewBox="0 0 100 100">
          <defs>
            <radialGradient id={g("a")} cx="36%" cy="30%" r="75%">
              <stop offset="0" stopColor="#8e9a4a" />
              <stop offset="0.6" stopColor="#4d5a1f" />
              <stop offset="1" stopColor="#273010" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="44" fill={u("a")} />
          <circle cx="50" cy="50" r="16" fill="#c9433a" />
          <circle cx="50" cy="50" r="9" fill="#e86a52" />
          <path
            d="M20 40a32 32 0 0 1 18-20"
            stroke="#fff"
            strokeOpacity=".5"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
  }
}

/**
 * Floating ingredients (tomato and lemon slices, basil, chili, coffee bean, olive) for the
 * public pages. They drift gently and follow the mouse a little (`--mx`/`--my`, set by Hover3D).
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
          className={cn("s3d", `s3d-${sh.k}`, !sh.m && "max-sm:hidden")}
          style={
            {
              "--s": `${sh.s}px`,
              "--d": sh.d,
              insetInlineStart: sh.x,
              top: sh.y,
              animationDelay: `${-i * 1.7}s`,
            } as CSSProperties
          }
        >
          <span className="s3d-art" style={{ animationDelay: `${-i * 2.3}s` }}>
            <Art k={sh.k} id={`s3d-${set}-${i}`} />
          </span>
        </span>
      ))}
    </div>
  );
}
