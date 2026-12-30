import { getTranslations } from "next-intl/server";
import { Search } from "@/components/icons";
import { DateInput } from "@/components/ui/date-input";
import { Link } from "@/i18n/navigation";

/**
 * Search box and date range above a dashboard list, as a plain GET form so the filters live in
 * the address (shareable, back button) and work before the page's script loads.
 */
export async function ListFilters({
  base,
  search,
  from,
  to,
  hidden = {},
}: {
  base: string;
  search?: { value: string; placeholder: string };
  from: string;
  to: string;
  hidden?: Record<string, string | undefined>;
}) {
  const t = await getTranslations("common.range");
  const active = Boolean(search?.value || from || to);
  const keep = Object.entries(hidden).filter(([, v]) => v);
  const reset = keep.length ? `${base}?${new URLSearchParams(keep as [string, string][])}` : base;
  return (
    <form action={base} className="mb-4 flex flex-wrap items-end gap-2">
      {keep.map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {search ? (
        <label className="relative min-w-56 flex-[2_1_16rem]">
          <span className="sr-only">{search.placeholder}</span>
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
            aria-hidden="true"
          />
          <input
            name="q"
            defaultValue={search.value}
            placeholder={search.placeholder}
            className="h-11 w-full rounded-xl border border-border-strong bg-surface ps-9 pe-3 text-sm"
          />
        </label>
      ) : null}
      <label className="flex min-w-52 flex-1 flex-col gap-1 text-xs font-medium text-fg-muted">
        {t("from")}
        <DateInput
          name="from"
          defaultValue={from || undefined}
          max={to || undefined}
          aria-label={t("from")}
        />
      </label>
      <label className="flex min-w-52 flex-1 flex-col gap-1 text-xs font-medium text-fg-muted">
        {t("to")}
        <DateInput name="to" defaultValue={to || undefined} min={from || undefined} aria-label={t("to")} />
      </label>
      <button
        type="submit"
        className="kashi-btn h-11 bg-fg px-5 text-sm font-semibold text-bg transition hover:opacity-90"
      >
        {t("apply")}
      </button>
      {active ? (
        <Link
          href={reset}
          className="kashi-btn inline-flex h-11 items-center bg-surface px-4 text-sm font-medium text-fg-muted ring-1 ring-border hover:text-fg"
        >
          {t("reset")}
        </Link>
      ) : null}
    </form>
  );
}
