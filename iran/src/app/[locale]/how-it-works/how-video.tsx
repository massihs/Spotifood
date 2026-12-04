"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** The product video and its chapters (a click jumps to the chapter and plays). */
export function HowVideo({
  src,
  poster,
  chapters,
  chaptersTitle,
  note,
}: {
  src: string;
  poster: string;
  chapters: { at: number; label: string }[];
  chaptersTitle: string;
  note: string | null;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(0);
  const current = chapters.findLastIndex((c) => now >= c.at);
  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_280px]">
      <div>
        <div className="overflow-hidden rounded-3xl bg-black shadow-[var(--shadow-float)] ring-1 ring-border">
          <video
            ref={ref}
            src={src}
            poster={poster}
            controls
            playsInline
            preload="metadata"
            className="aspect-video w-full"
            onTimeUpdate={(e) => setNow(Math.floor(e.currentTarget.currentTime))}
          />
        </div>
        {note ? <p className="mt-3 text-sm text-fg-muted">{note}</p> : null}
      </div>
      <nav aria-label={chaptersTitle} className="rounded-3xl border border-border bg-surface p-3">
        <p className="px-2 pt-1 pb-2 text-sm font-bold">{chaptersTitle}</p>
        <ol className="space-y-1">
          {chapters.map((c, i) => (
            <li key={c.at}>
              <button
                type="button"
                onClick={() => {
                  const v = ref.current;
                  if (!v) return;
                  v.currentTime = c.at;
                  void v.play();
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-2 py-2 text-start text-sm transition-colors hover:bg-surface-2",
                  i === current && "bg-accent-soft font-semibold text-accent-text",
                )}
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface-2 text-xs font-bold">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">{c.label}</span>
                <span className="latin-digits text-xs text-fg-subtle tabular-nums" dir="ltr">
                  {clock(c.at)}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
