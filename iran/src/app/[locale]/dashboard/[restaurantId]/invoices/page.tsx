import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/dashboard/app-shell";
import { Card } from "@/components/ui/card";
import { requireRestaurant } from "@/server/auth/current";
import { db } from "@/server/db/client";
import { countInvoices, listInvoices } from "@/server/modules/invoices/service";
import { ListFilters } from "@/components/dashboard/list-filters";
import { ListPager, PAGE_SIZE, pageOf } from "@/components/ui/list-pager";
import { addDays, isDay } from "@/lib/days";
import { dayStart } from "@/lib/period";
import { jalaliDateTime } from "@/lib/jalali";
import { formatMoney } from "@/lib/money";

type Props = PageProps<"/[locale]/dashboard/[restaurantId]/invoices">;

export default function InvoicesPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-surface-2" />}>
      <Invoices params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Invoices({ params, searchParams }: Props) {
  const { restaurantId } = await params;
  const ctx = await requireRestaurant(restaurantId, "invoices.view", "invoices");
  const sp = await searchParams;
  const tz = ctx.restaurant.timezone;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const fromDay = isDay(sp.from) ? sp.from : "";
  const toDay = isDay(sp.to) ? sp.to : "";
  const page = pageOf(sp.page);
  const filter = {
    q,
    from: fromDay ? dayStart(fromDay, tz) : undefined,
    to: toDay ? dayStart(addDays(toDay, 1), tz) : undefined,
  };
  const [t, locale, list, total] = await Promise.all([
    getTranslations(),
    getLocale(),
    listInvoices(db, ctx, { ...filter, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    countInvoices(db, ctx, filter),
  ]);
  const base = `/dashboard/${ctx.restaurant.id}/invoices`;
  const filtered = Boolean(q || fromDay || toDay);
  return (
    <>
      <PageHeader title={t("invoice.list")} description={t("invoice.listSubtitle")} />
      {total > 0 || filtered ? (
        <ListFilters
          base={base}
          search={{ value: q, placeholder: t("invoice.search") }}
          from={fromDay}
          to={toDay}
        />
      ) : null}
      {list.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <h2 className="text-lg font-semibold">{t("invoice.empty")}</h2>
          <p className="mx-auto mt-1 max-w-sm text-fg-muted">{t("invoice.emptyBody")}</p>
        </Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="border-b border-border text-xs text-fg-muted">
              <tr>
                <th scope="col" className="px-4 py-3 text-start font-medium">
                  {t("invoice.number")}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-medium">
                  {t("invoice.date")}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-medium">
                  {t("invoice.buyer")}
                </th>
                <th scope="col" className="px-4 py-3 text-end font-medium">
                  {t("invoice.total")}
                </th>
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">{t("common.actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.map((i) => (
                <tr key={i.id}>
                  <td className="px-4 py-3 font-medium" dir="ltr">
                    <span className="block text-start">{i.number}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap" dir="ltr">
                    <span className="block text-start">
                      {jalaliDateTime(i.issuedAt, ctx.restaurant.timezone)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {i.buyerName ?? <span className="text-fg-muted">{t("invoice.finalConsumer")}</span>}
                    {i.tableLabel ? (
                      <span className="block text-xs text-fg-muted">
                        {t("invoice.table")} {i.tableLabel}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums">
                    {formatMoney(i.totalCents, i.currency, locale)}
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <a
                      href={`/invoice/${i.publicToken}`}
                      target="_blank"
                      rel="noopener"
                      aria-label={`${t("invoice.print")} ${i.number}`}
                      className="text-accent-text hover:underline"
                    >
                      {t("invoice.print")}
                    </a>
                    {" • "}
                    <a
                      href={`/api/v1/invoices/${i.publicToken}/pdf`}
                      aria-label={`PDF ${i.number}`}
                      className="text-accent-text hover:underline"
                    >
                      PDF
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <ListPager
        base={base}
        query={{ q: q || undefined, from: fromDay || undefined, to: toDay || undefined }}
        page={page}
        total={total}
      />
    </>
  );
}
