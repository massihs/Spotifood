import type { CSSProperties } from "react";

/**
 * One colour per category (menu categories, sidebar sections), in list order, so a long row of
 * chips reads at a glance. The first is the brand colour; the rest are the tilework tones.
 */
const TINTS = [
  "var(--accent)",
  "var(--tone-teal)",
  "var(--tone-violet)",
  "var(--tone-amber)",
  "var(--tone-sky)",
  "var(--tone-rose)",
  "var(--tone-emerald)",
  "var(--tone-fuchsia)",
  "var(--tone-lime)",
  "var(--tone-indigo)",
] as const;

export function categoryTint(index: number) {
  return TINTS[((index % TINTS.length) + TINTS.length) % TINTS.length]!;
}

/** `style` for an element using the `cat-chip` class (or reading `--cat`). */
export function catStyle(index: number) {
  return { "--cat": categoryTint(index) } as CSSProperties;
}
