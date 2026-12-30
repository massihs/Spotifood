import { getLocale, getTranslations } from "next-intl/server";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

/** Rows per page on the dashboard's long lists (customers, invoices, payments). */
export const PAGE_SIZE = 50;

/** `?page=` as a 1-based page number. */
export function pageOf(raw: unknown) {
  const n = Number(raw);
  return Number.isInteger(n) && n > 1 ? Math.min(n, 10_000) : 1;
}

/**
 * "51–100 of 297" with previous / next links that keep the other filters of the page.
 * `query` is the current search parameters without `page`.
 */
export async function ListPager({
  base,
  query,
  page,
  total,
  size = PAGE_SIZE,
}: {
  base: string;
  query: Record<string, string | undefined>;
  page: number;
  total: number;
  size?: number;
}) {
  if (total <= size && page === 1) return null;
  const [t, locale] = await Promise.all([getTranslations("common.pager"), getLocale()]);
  const num = (v: number) => new Intl.NumberFormat(locale).format(v);
  const last = Math.max(1, Math.ceil(total / size));
  const href = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) q.set(k, v);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return s ? `${base}?${s}` : base;
  };
  const from = Math.min(total, (page - 1) * size + 1);
  const to = Math.min(total, page * size);
  const btn =
    "kashi-btn inline-flex h-10 items-center gap-1.5 bg-surface px-4 text-sm font-semibold ring-1 ring-border transition hover:bg-surface-2";
  const off = "pointer-events-none opacity-40";
  return (
    <nav aria-label={t("label")} className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-fg-muted tabular-nums">
        {t("range", { from: num(from), to: num(to), total: num(total) })}
      </p>
      <div className="flex gap-2">
        <Link
          href={href(page - 1)}
          aria-disabled={page <= 1}
          tabIndex={page <= 1 ? -1 : undefined}
          className={cn(btn, page <= 1 && off)}
        >
          <ChevronRight className="size-4 ltr:rotate-180" aria-hidden="true" />
          {t("prev")}
        </Link>
        <Link
          href={href(page + 1)}
          aria-disabled={page >= last}
          tabIndex={page >= last ? -1 : undefined}
          className={cn(btn, page >= last && off)}
        >
          {t("next")}
          <ChevronLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}
