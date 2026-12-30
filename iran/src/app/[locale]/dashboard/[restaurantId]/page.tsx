import {
  ConciergeBell,
  Shirt,
  AlertTriangle,
  ArrowRight,
  Bike,
  BellRing,
  Calculator,
  CalendarClock,
  ChartColumn,
  Check,
  ChevronLeft,
  CheckCheck,
  ChefHat,
  ChevronRight,
  Clock,
  Flame,
  LayoutGrid,
  ListChecks,
  QrCode,
  ReceiptText,
  Store,
  TrendingDown,
  TrendingUp,
  UtensilsCrossed,
  Wallet,
  Smartphone,
} from "@/components/icons";
import { PhoneSettings } from "@/components/dashboard/phone-settings";
import { Suspense, type CSSProperties, type ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/dashboard/app-shell";
import { hotelToday } from "@/server/modules/hotel/requests";
import { HotelOverview } from "@/components/hotel/hotel-overview";
import { HourlyChart } from "@/components/dashboard/hourly-chart";
import { ChartTip, tipEdge } from "@/components/ui/chart-tip";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { OnlinePause } from "@/components/dashboard/online-pause";
import { QuickAvailability } from "@/components/dashboard/quick-availability";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Link, redirect } from "@/i18n/navigation";
import { homeScreen, screenAllowed, screenPath } from "@/lib/screens";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";
import { requireRestaurant } from "@/server/auth/current";
import { db } from "@/server/db/client";
import {
  getOverviewLive,
  getSetupOverview,
  getTodayPulse,
  getTodayStats,
} from "@/server/modules/dashboard/service";
import { countToDispatch } from "@/server/modules/delivery/service";
import { countLowStock } from "@/server/modules/inventory/service";
import { onlineServiceStatus } from "@/server/modules/online/service";
import { countNewOrders } from "@/server/modules/orders/service";
import { can } from "@/server/tenancy";
import { getDisabledModules } from "@/server/modules/restaurants/settings";
import type { ModuleKey } from "@/lib/modules";

export default function OverviewPage({ params }: PageProps<"/[locale]/dashboard/[restaurantId]">) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
      }
    >
      <Overview params={params} />
    </Suspense>
  );
}

/** Same chip colours as the order cards. */
const STATUS_CHIP: Record<string, string> = {
  pending_payment: "bg-surface-2 text-fg-muted",
  received: "bg-accent-soft text-accent-text",
  accepted: "bg-warning-soft text-fg",
  preparing: "bg-warning-soft text-fg",
  ready: "bg-success-soft text-success",
};

const minutesSince = (d: Date, now: Date) => Math.max(0, Math.floor((now.getTime() - d.getTime()) / 60_000));

/** "12 min", "3 h", "2 d" in the locale's narrow units: an order forgotten overnight stays readable. */
function waited(min: number, locale: string) {
  const [n, unit] =
    min < 60
      ? [min, "minute"]
      : min < 1440
        ? [Math.floor(min / 60), "hour"]
        : [Math.floor(min / 1440), "day"];
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "narrow" }).format(n);
}

async function Overview({ params }: { params: PageProps<"/[locale]/dashboard/[restaurantId]">["params"] }) {
  const { restaurantId } = await params;
  const ctx = await requireRestaurant(restaurantId);
  // Each job lands on its own screen: the kitchen and bar on their tickets, the till on the
  // orders to accept, waiters on the floor.
  // (the screens the owner opened to them; the first one is their home).
  if (!screenAllowed(ctx.screens, "overview")) {
    const home = homeScreen(ctx.screens, ctx.restaurant.kind);
    if (home)
      redirect({ href: `/dashboard/${ctx.restaurant.id}${screenPath(home)}`, locale: await getLocale() });
    const t = await getTranslations("team.screens");
    return <p className="py-16 text-center text-fg-muted">{t("noScreen")}</p>;
  }
  const [
    t,
    tStatus,
    tRes,
    locale,
    overview,
    today,
    live,
    lowStock,
    newOrders,
    disabled,
    pulse,
    online,
    toDispatch,
  ] = await Promise.all([
    getTranslations("dashboard"),
    getTranslations("orderStatus"),
    getTranslations("reservations.status"),
    getLocale(),
    getSetupOverview(db, ctx),
    getTodayStats(db, ctx),
    getOverviewLive(db, ctx),
    countLowStock(db, ctx),
    countNewOrders(db, ctx),
    getDisabledModules(db, ctx),
    getTodayPulse(db, ctx),
    onlineServiceStatus(db, ctx),
    countToDispatch(db, ctx),
  ]);
  const hotel = ctx.restaurant.kind === "hotel" && can(ctx, "orders.view") ? await hotelToday(db, ctx) : null;
  const tz = ctx.restaurant.timezone;
  const money = (c: number) => formatMoney(c, ctx.restaurant.currency, locale);
  const base = `/dashboard/${ctx.restaurant.id}`;
  const on = (m: ModuleKey) => !disabled.includes(m);
  const now = today.asOf;
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: tz });
  const currentHour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: tz }).format(now),
  );

  const steps = [
    { key: "profile", done: overview.profileComplete, href: `${base}/settings#profile` },
    { key: "logo", done: overview.hasLogo, href: `${base}/settings#profile` },
    // An empty menu starts from the spreadsheet import: the fastest way in.
    {
      key: "menu",
      done: overview.products > 0,
      href: overview.products > 0 ? `${base}/menu` : `${base}/menu/import`,
    },
    { key: "tables", done: overview.tables > 0, href: `${base}/tables` },
    { key: "payments", done: overview.paymentsReady, href: `${base}/settings#payments` },
    { key: "firstOrder", done: overview.hasOrders, href: `${base}/tables` },
  ] as const;
  const doneCount = steps.filter((s) => s.done).length;

  // Last 7 days, oldest first, zero-filled.
  const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(d);
  const centsOn = (key: string) => today.revenueByDay.find((r) => r.day === key)?.cents ?? 0;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getTime() - (6 - i) * 86_400_000);
    const key = dayKey(d);
    return {
      key,
      label: new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: tz }).format(d),
      cents: centsOn(key),
    };
  });
  const max = Math.max(1, ...days.map((d) => d.cents));
  const weekTotal = days.reduce((n, d) => n + d.cents, 0);
  // Against the same weekday last week at the same time of day: never a morning against a whole day.
  const pct = (now: number, then: number) =>
    then > 0 && now > 0 ? Math.round(((now - then) / then) * 100) : null;
  const revenueDelta = pct(today.revenueTodayCents, pulse.lastWeekSoFar.revenueCents);
  const ordersDelta = pct(today.ordersToday, pulse.lastWeekSoFar.orders);
  const revenueVsYesterday = pct(today.revenueTodayCents, pulse.yesterdaySoFar.revenueCents);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: tz }).format(now);
  const dateLabel = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: tz,
  }).format(now);

  // A hotel books rooms elsewhere: table bookings stay in its restaurant pages, off its home.
  const showReservations = !hotel && on("reservations") && can(ctx, "orders.view");
  const canOrders = can(ctx, "orders.view");
  const todo = [
    hotel &&
      hotel.open > 0 && {
        href: `${base}/requests`,
        label: t("hotel.alertOpen", { n: hotel.open }),
        hint: t("attention.requestsHint"),
        Icon: ConciergeBell,
        tone: "bg-danger-soft text-danger",
      },
    canOrders &&
      newOrders > 0 && {
        href: `${base}/orders?view=new`,
        label: t("alerts.newOrders", { n: newOrders }),
        hint: t("attention.newOrdersHint"),
        Icon: BellRing,
        tone: "bg-danger-soft text-danger",
      },
    canOrders &&
      pulse.steps.ready > 0 && {
        href: `${base}/orders?view=ready`,
        label: t("attention.ready", { n: pulse.steps.ready }),
        hint: t("attention.readyHint"),
        Icon: CheckCheck,
        tone: "bg-success-soft text-success",
      },
    on("delivery") &&
      toDispatch > 0 && {
        href: `${base}/delivery`,
        label: t("attention.dispatch", { n: toDispatch }),
        hint: t("attention.dispatchHint"),
        Icon: Bike,
        tone: "bg-surface-2 text-fg-muted",
      },
    showReservations &&
      live.pendingBookings > 0 && {
        href: `${base}/reservations`,
        label: t("alerts.pendingBookings", { n: live.pendingBookings }),
        hint: t("attention.bookingsHint"),
        Icon: CalendarClock,
        tone: "bg-surface-2 text-fg-muted",
      },
    on("inventory") &&
      lowStock > 0 && {
        href: `${base}/inventory`,
        label: t("alerts.lowStock", { n: lowStock }),
        hint: t("attention.lowStockHint"),
        Icon: AlertTriangle,
        tone: "bg-warning-soft text-warning",
      },
    live.unpaidCents > 0 && {
      href: `${base}/orders`,
      label: t("alerts.unpaid", { amount: money(live.unpaidCents) }),
      hint: t("attention.unpaidHint"),
      Icon: Wallet,
      tone: "bg-surface-2 text-fg",
    },
    doneCount < steps.length &&
      can(ctx, "restaurant.manage") && {
        href: "#setup",
        label: t("attention.setup", { n: steps.length - doneCount }),
        hint: t("attention.setupHint"),
        Icon: ListChecks,
        tone: "bg-surface-2 text-fg-muted",
      },
  ].filter((x) => !!x);

  const quick = [
    hotel && {
      href: `${base}/requests`,
      label: t("hotel.requests"),
      Icon: ConciergeBell,
    },
    hotel &&
      can(ctx, "members.manage") && {
        href: `${base}/requests?tab=services`,
        label: t("hotel.services"),
        Icon: Shirt,
      },
    // Already the page's main button, except for a hotel (whose main button is the requests).
    hotel &&
      on("pos") &&
      can(ctx, "orders.create") && {
        href: `${base}/pos`,
        label: t("quickActions.pos"),
        Icon: Calculator,
      },
    on("kitchen") &&
      canOrders && {
        href: `${base}/kitchen`,
        label: t("quickActions.kitchen"),
        Icon: ChefHat,
      },
    !hotel &&
      on("floor") &&
      can(ctx, "tables.view") && {
        href: `${base}/floor`,
        label: t("quickActions.floor"),
        Icon: LayoutGrid,
      },
    showReservations && {
      href: `${base}/reservations`,
      label: t("quickActions.reservations"),
      Icon: CalendarClock,
    },
    can(ctx, "menu.view") && {
      href: `${base}/menu`,
      label: t("quickActions.menu"),
      Icon: UtensilsCrossed,
    },
    can(ctx, "tables.view") && {
      href: `${base}/tables`,
      label: t("quickActions.qr"),
      Icon: QrCode,
    },
    can(ctx, "accounting.manage") && {
      href: `${base}/reports`,
      label: t("quickActions.reports"),
      Icon: ChartColumn,
    },
  ].filter((x) => !!x);

  const seeAll = (href: string) => (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-sm font-semibold text-accent-text hover:underline"
    >
      {t("seeAll")}
      <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden="true" />
    </Link>
  );
  const channelMeta = {
    dine_in: { bar: "bg-accent" },
    takeaway: { bar: "bg-tone-teal" },
    delivery: { bar: "bg-tone-indigo" },
  } as const;
  const channelTotal = pulse.channels.reduce((n, c) => n + c.cents, 0);

  return (
    <>
      <PageHeader
        title={t("welcome", { name: ctx.user.fullName.split(" ")[0] ?? "" })}
        description={<span className="first-letter:uppercase">{dateLabel}</span>}
        actions={
          <>
            {!hotel && online.enabled ? (
              <OnlinePause
                key={online.pausedUntil?.toISOString() ?? "open"}
                restaurantId={ctx.restaurant.id}
                pausedUntil={online.pausedUntil?.toISOString() ?? null}
                canPause={can(ctx, "orders.update_status")}
                timeZone={tz}
              />
            ) : null}
            {hotel ? (
              <Link href={`${base}/requests`} className={buttonClasses("primary")}>
                <ConciergeBell className="size-4" aria-hidden="true" />
                {t("hotel.requests")}
              </Link>
            ) : on("pos") && can(ctx, "orders.create") ? (
              <Link href={`${base}/pos`} className={buttonClasses("primary")}>
                <Calculator className="size-4" aria-hidden="true" />
                {t("quickActions.pos")}
              </Link>
            ) : null}
          </>
        }
      />

      {/* Owners and admins: an unconfirmed mobile means a forgotten password cannot be recovered. */}
      {!ctx.user.phoneVerifiedAt && (ctx.role === "owner" || ctx.role === "admin") ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-warning/30 bg-warning-soft px-4 py-3">
          <Smartphone className="size-5 shrink-0 text-warning" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-sm">{t("verifyPhone")}</p>
          <PhoneSettings phone={ctx.user.phone ?? null} verified={false} />
        </div>
      ) : null}

      {/* Shortcuts: one row, scrolls on phones */}
      <nav
        aria-label={t("quick")}
        className="-mx-4 mb-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {!hotel && overview.products > 0 && (can(ctx, "menu.manage") || can(ctx, "orders.update_status")) ? (
          <QuickAvailability restaurantId={ctx.restaurant.id} variant="chip" />
        ) : null}
        {quick.map(({ href, label, Icon }, i) => (
          <Link
            key={href}
            href={href}
            style={{ "--tile": QUICK_TINTS[i % QUICK_TINTS.length] } as CSSProperties}
            className="quick-chip inline-flex h-11 shrink-0 items-center gap-2.5 rounded-xl bg-surface ps-1.5 pe-4 text-sm font-semibold whitespace-nowrap"
          >
            <span className="quick-ico grid size-8 place-items-center rounded-lg" aria-hidden="true">
              <Icon className="size-[18px]" weight="fill" />
            </span>
            {label}
          </Link>
        ))}
      </nav>

      <div className="grid gap-4 lg:grid-cols-3">
        {hotel ? (
          <div className="lg:col-span-2">
            <HotelOverview ctx={ctx} today={hotel} money={money} asOf={now} />
          </div>
        ) : (
          /* Today: revenue, its trend at this time of day, and the day's rhythm hour by hour */
          <Card className="dash-glow p-5 sm:p-6 lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-fg-muted">{t("revenueToday")}</p>
                <p className="mt-1.5 text-3xl font-bold tracking-tight tabular-nums sm:text-[2.5rem] sm:leading-tight">
                  {money(today.revenueTodayCents)}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Trend delta={revenueVsYesterday} label={t("vsYesterday")} />
                  <Trend delta={revenueDelta} label={t("vsSameTime", { day: weekday })} />
                </div>
              </div>
              <dl className="grid grid-cols-3 gap-x-5 gap-y-1 sm:gap-x-8">
                <Mini label={t("ordersToday")} delta={ordersDelta}>
                  {today.ordersToday}
                </Mini>
                <Mini label={t("averageTicket")}>{money(today.averageTicketCents)}</Mini>
                <Mini label={t("openTables")}>
                  {today.openTables}
                  <span className="text-sm font-medium text-fg-subtle"> / {overview.tables}</span>
                </Mini>
              </dl>
            </div>
            <div className="mt-6">
              <HourlyChart
                today={pulse.hourly.today}
                lastWeek={pulse.hourly.lastWeek}
                currentHour={currentHour}
                locale={locale}
                money={money}
                todayLabel={t("chart.today")}
                lastWeekLabel={t("chart.lastWeek", { day: weekday })}
                summary={t("chart.summary", { day: weekday })}
                emptyLabel={t("chart.empty")}
              />
            </div>
          </Card>
        )}

        {/* What needs someone now */}
        <Card className="order-first flex flex-col lg:order-none">
          <CardHeader title={t("attention.title")} />
          {todo.length ? (
            <ul className="divide-y divide-border">
              {todo.map(({ href, label, hint, Icon, tone }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-2"
                  >
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", tone)}>
                      <Icon className="size-[18px]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{label}</span>
                      <span className="block truncate text-xs text-fg-muted">{hint}</span>
                    </span>
                    <ChevronRight
                      className="size-4 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-10 text-center">
              <span className="grid size-11 place-items-center rounded-full bg-success-soft text-success">
                <Check className="size-5" weight="bold" aria-hidden="true" />
              </span>
              <p className="font-semibold">{t("attention.clear")}</p>
              <p className="text-sm text-fg-muted">{t("attention.clearHint")}</p>
            </div>
          )}
        </Card>
      </div>

      {!hotel ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {/* Where today's sales come from */}
          <Card className="flex flex-col">
            <CardHeader title={t("channels.title")} />
            {pulse.channels.length ? (
              <div className="space-y-4 p-5">
                <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-surface-2">
                  {pulse.channels.map((c) => (
                    <span
                      key={c.channel}
                      className={channelMeta[c.channel].bar}
                      style={{ width: `${channelTotal ? (c.cents / channelTotal) * 100 : 0}%` }}
                    />
                  ))}
                </div>
                <ul className="space-y-3">
                  {pulse.channels.map((c) => {
                    const M = channelMeta[c.channel];
                    return (
                      <li key={c.channel} className="flex items-center gap-3">
                        <span className={cn("size-2.5 shrink-0 rounded-full", M.bar)} aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">{t(`channels.${c.channel}`)}</span>
                          <span className="block text-xs text-fg-muted">{t("ordersN", { n: c.orders })}</span>
                        </span>
                        <span className="text-end">
                          <span className="block text-sm font-bold tabular-nums">{money(c.cents)}</span>
                          <span className="block text-xs text-fg-subtle tabular-nums">
                            {new Intl.NumberFormat(locale, { style: "percent" }).format(
                              channelTotal ? c.cents / channelTotal : 0,
                            )}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <Empty icon={<Store />} text={t("channels.empty")} />
            )}
          </Card>

          {/* The kitchen right now */}
          {canOrders ? (
            <Card className="flex flex-col">
              <CardHeader
                title={t("pipeline.title")}
                action={on("kitchen") ? seeAll(`${base}/kitchen`) : undefined}
              />
              <div className="grid flex-1 grid-cols-2 gap-2 p-5">
                {(
                  [
                    ["received", pulse.steps.received, "new", "bg-danger-soft text-danger"],
                    ["queue", pulse.steps.queue, "progress", "bg-accent-soft text-accent-text"],
                    ["preparing", pulse.steps.preparing, "progress", "bg-warning-soft text-warning"],
                    ["ready", pulse.steps.ready, "ready", "bg-success-soft text-success"],
                  ] as const
                ).map(([key, n, view, tone]) => (
                  <Link
                    key={key}
                    href={`${base}/orders?view=${view}`}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-3 text-center transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-16px_rgb(0_0_0/0.35)]",
                      n ? tone : "bg-surface-2 text-fg-muted",
                    )}
                  >
                    <span className="text-3xl font-bold tabular-nums">{n}</span>
                    <span className="text-xs font-semibold">{t(`pipeline.${key}`)}</span>
                  </Link>
                ))}
              </div>
            </Card>
          ) : null}

          {/* The week */}
          <Card className="flex flex-col md:col-span-2 xl:col-span-1">
            <CardHeader
              title={t("last7")}
              action={
                <span className="text-sm font-semibold text-fg-muted tabular-nums">{money(weekTotal)}</span>
              }
            />
            <div className="flex flex-1 items-end gap-2 p-5">
              {days.map((d, i) => (
                <div
                  key={d.key}
                  tabIndex={0}
                  className="group relative flex h-36 flex-1 flex-col items-center justify-end gap-1.5 outline-none"
                >
                  <ChartTip edge={tipEdge(i, days.length)}>
                    <span className="block text-bg/70">{d.label}</span>
                    <span className="block text-sm font-bold tabular-nums">{money(d.cents)}</span>
                  </ChartTip>
                  <div
                    className={cn(
                      "w-full origin-bottom animate-[bar-grow_0.6s_cubic-bezier(0.2,0.7,0.2,1)_both] rounded-t-[5px] rounded-b-[2px] transition-colors",
                      i === 6
                        ? "chart-bar chart-bar-hot"
                        : d.cents
                          ? "chart-bar opacity-45 group-hover:opacity-80"
                          : "bg-fg/10",
                    )}
                    style={{
                      height: `${Math.max(4, (d.cents / max) * 100)}%`,
                      animationDelay: `${i * 40}ms`,
                    }}
                  />
                  <span className={cn("text-xs", i === 6 ? "font-bold" : "text-fg-muted")}>{d.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      {doneCount < steps.length ? (
        <Card id="setup" className="mt-4 scroll-mt-24">
          <CardHeader
            title={t("setupTitle")}
            description={t("setupSubtitle")}
            action={
              <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-fg-muted tabular-nums">
                {doneCount}/{steps.length}
              </span>
            }
          />
          {/* Done steps are only counted: the card shows what is left, as buttons. */}
          <div className="px-5 pt-4">
            <div
              className="h-2.5 overflow-hidden rounded-full bg-surface-2"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={steps.length}
              aria-valuenow={doneCount}
              aria-label={t("setupTitle")}
            >
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-tone-amber),var(--color-accent))] shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] transition-[width]"
                style={{ width: `${Math.round((doneCount / steps.length) * 100)}%` }}
              />
            </div>
          </div>
          <ol className="flex flex-wrap gap-2 p-4">
            {steps.map((s, i) =>
              s.done ? null : (
                <li key={s.key}>
                  <Link
                    href={s.href}
                    className="setup-step inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold"
                  >
                    <span
                      className="grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold text-white"
                      aria-hidden="true"
                    >
                      {i + 1}
                    </span>
                    {t(`setup.${s.key}`)}
                    <ChevronLeft className="size-4 text-fg-subtle ltr:rotate-180" aria-hidden="true" />
                  </Link>
                </li>
              ),
            )}
          </ol>
        </Card>
      ) : null}

      <Suspense fallback={null}>
        <KpiCard ctx={ctx} canManage={can(ctx, "restaurant.manage")} />
      </Suspense>

      <div className={cn("mt-4 grid gap-4", showReservations ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
        {/* Live orders, oldest first: what the team should look at next */}
        {can(ctx, "orders.view") ? (
          <Card className="flex flex-col">
            <CardHeader title={t("liveOrders")} action={seeAll(`${base}/orders`)} />
            {live.active.length ? (
              <ul className="divide-y divide-border">
                {live.active.map((o) => {
                  const min = minutesSince(o.placedAt, now);
                  const late = o.status !== "ready" && min >= 20;
                  const warn = o.status !== "ready" && min >= 10;
                  return (
                    <li key={o.id}>
                      <Link
                        href={`${base}/orders`}
                        className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-2"
                      >
                        <span
                          className={cn(
                            "grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-surface-2 px-1 font-semibold text-fg tabular-nums",
                            (o.tableLabel?.length ?? 0) > 3 ? "text-[10px] break-all" : "text-sm",
                          )}
                          aria-hidden="true"
                        >
                          {o.tableLabel ?? "—"}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <bdi dir="ltr" className="font-bold tabular-nums">
                              #{o.number}
                            </bdi>
                            <span
                              className={cn(
                                "rounded-md px-2 py-0.5 text-xs font-semibold",
                                STATUS_CHIP[o.status],
                              )}
                            >
                              {tStatus(o.status)}
                            </span>
                          </span>
                          <span className="block text-xs text-fg-muted tabular-nums">
                            {money(o.totalCents)}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums",
                            late
                              ? "bg-danger text-white"
                              : warn
                                ? "bg-warning-soft text-warning"
                                : "bg-surface-2 text-fg-muted",
                          )}
                        >
                          <Clock className="size-3" aria-hidden="true" />
                          {waited(min, locale)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Empty icon={<ReceiptText />} text={t("noLiveOrders")} />
            )}
          </Card>
        ) : null}

        {showReservations ? (
          <Card className="flex flex-col">
            <CardHeader title={t("nextBookings")} action={seeAll(`${base}/reservations`)} />
            {live.bookings.length ? (
              <ul className="divide-y divide-border">
                {live.bookings.map((b) => (
                  <li key={b.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="w-14 shrink-0 text-sm font-bold tabular-nums">
                      <bdi dir="ltr">{time.format(b.startsAt)}</bdi>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{b.name}</span>
                      <span className="block text-xs text-fg-muted">{t("partyN", { n: b.partySize })}</span>
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold",
                        b.status === "pending"
                          ? "bg-warning-soft text-warning"
                          : "bg-surface-2 text-fg-muted",
                      )}
                    >
                      {tRes(b.status)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty icon={<CalendarClock />} text={t("noBookingsToday")} />
            )}
          </Card>
        ) : null}

        <Card className="flex flex-col">
          <CardHeader
            title={t("topProducts")}
            action={can(ctx, "accounting.manage") ? seeAll(`${base}/reports?tab=products`) : undefined}
          />
          {live.top.length ? (
            <ol className="space-y-3 p-5">
              {live.top.map((p, i) => (
                <li key={p.name} className="flex items-center gap-3">
                  <span className="w-5 shrink-0 text-center text-sm font-semibold text-fg-subtle tabular-nums">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{p.name}</span>
                      <span className="shrink-0 text-xs text-fg-muted tabular-nums">
                        {t("soldN", { n: p.quantity })}
                      </span>
                    </span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <span
                        className={cn("block h-full rounded-full", i === 0 ? "bg-accent" : "bg-fg/20")}
                        style={{ width: `${(p.quantity / live.top[0]!.quantity) * 100}%` }}
                      />
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <Empty icon={<Flame />} text={t("noSales")} />
          )}
        </Card>
      </div>
    </>
  );
}

/** "+12 % vs Monday at this time": nothing before the first sale, nothing without a reference. */
function Trend({ delta, label }: { delta: number | null; label: string }) {
  if (delta === null) return null;
  const up = delta >= 0;
  return (
    <p
      className={cn(
        "mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        up ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
      )}
    >
      {up ? (
        <TrendingUp className="size-3.5" aria-hidden="true" />
      ) : (
        <TrendingDown className="size-3.5" aria-hidden="true" />
      )}
      <bdi dir="ltr" className="tabular-nums">
        {delta > 0 ? "+" : ""}
        {delta}%
      </bdi>
      <span className="font-medium opacity-85">{label}</span>
    </p>
  );
}

function Mini({ label, delta, children }: { label: string; delta?: number | null; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-xs text-fg-muted">{label}</dt>
      <dd className="mt-0.5 flex items-baseline gap-1.5">
        <span className="truncate text-lg font-semibold tabular-nums sm:text-xl">{children}</span>
        {delta != null ? (
          <bdi
            dir="ltr"
            className={cn("text-xs font-bold tabular-nums", delta >= 0 ? "text-success" : "text-danger")}
          >
            {delta > 0 ? "+" : ""}
            {delta}%
          </bdi>
        ) : null}
      </dd>
    </div>
  );
}

function Empty({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-10 text-center text-sm text-fg-muted">
      <span className="grid size-10 place-items-center rounded-full bg-surface-2 text-fg-subtle [&_svg]:size-5">
        {icon}
      </span>
      {text}
    </div>
  );
}

/** The shortcut chips on the overview, each in its own colour. */
const QUICK_TINTS = [
  "var(--color-tone-sky)",
  "var(--color-tone-violet)",
  "var(--color-tone-teal)",
  "var(--color-tone-amber)",
  "var(--color-tone-rose)",
  "var(--color-tone-indigo)",
  "var(--color-tone-emerald)",
  "var(--color-accent)",
];
