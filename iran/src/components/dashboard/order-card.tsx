"use client";

import { formatMoney } from "@/lib/money";
import { Amount } from "@/components/ui/amount";
import { useTranslations, useLocale } from "next-intl";
import { TimeAgo } from "@/components/ui/time-ago";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowRight,
  Ban,
  Bike,
  Check,
  Clock,
  MessageSquareText,
  Phone,
  ShoppingBag,
  Timer,
  Undo2,
  X,
} from "@/components/icons";
import { useTicks } from "@/lib/kds-ticks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CollectPaymentDialog } from "@/components/dashboard/payment-dialogs";
import { cn } from "@/lib/cn";
import { nextStatus, type OrderStatus } from "@/server/modules/orders/status";
import { updateOrderStatusAction } from "@/app/[locale]/dashboard/[restaurantId]/orders/actions";
import { advanceStationAction } from "@/app/[locale]/dashboard/[restaurantId]/kitchen/actions";
import { stationState, type StationState } from "@/lib/station-state";
import { STATION_TONE } from "@/components/kitchen/stations";
import { blockGuestAction } from "@/app/[locale]/dashboard/[restaurantId]/security-actions";

export type OrderCardData = {
  id: string;
  number: string;
  status: OrderStatus;
  paymentStatus: string;
  tableLabel: string | null;
  /** "room" for room service in a hotel. */
  placeKind?: string | null;
  totalCents: number;
  currency: string;
  note: string | null;
  placedAt: Date;
  /** When the till sent it to the kitchen (a fresh ticket is lit up for a minute and a half). */
  acceptedAt?: Date | null;
  /** When it was ready / served: the kitchen time is frozen at that moment. */
  readyAt?: Date | null;
  servedAt?: Date | null;
  customerPhone?: string | null;
  participantSeq: number | null;
  participantName: string | null;
  channel?: string;
  items: {
    id: string;
    categoryId?: string | null;
    /** Station the line was sent to (fixed when ordered). */
    stationId?: string | null;
    quantity: number;
    productName: string;
    options: { valueName: string }[];
    note: string | null;
    /** This line's station started it / finished it. */
    startedAt?: Date | string | null;
    readyAt?: Date | string | null;
  }[];
};

/** Each station's part of the order (chips), when it goes to several stations. */
export type StationProgress = { id: string; name: string; color: string; state: StationState }[];

/** Status → dot colour + soft chip background. */
const TONE: Record<OrderStatus, { dot: string; chip: string }> = {
  pending_payment: { dot: "bg-fg-subtle", chip: "bg-surface-2 text-fg-muted" },
  received: { dot: "bg-accent", chip: "bg-accent-soft text-accent-text" },
  accepted: { dot: "bg-warning", chip: "bg-warning-soft text-fg" },
  preparing: { dot: "bg-warning", chip: "bg-warning-soft text-fg" },
  ready: { dot: "bg-success", chip: "bg-success-soft text-success" },
  served: { dot: "bg-fg-subtle", chip: "bg-surface-2 text-fg-muted" },
  cancelled: { dot: "bg-danger", chip: "bg-danger-soft text-danger" },
};

/** How long a kitchen tap can be undone before it is sent. */
const UNDO_MS = 5000;

export function OrderCard({
  restaurantId,
  order: o,
  canUpdate,
  canCancel,
  timeZone,
  compact = false,
  collectMethods,
  station,
  progress,
}: {
  /** The station this screen shows (kitchen): its buttons move only that station's part. */
  station?: { id: string; name: string } | null;
  /** Where each station stands on this order (chips under the header). */
  progress?: StationProgress;
  restaurantId: string;
  order: OrderCardData;
  canUpdate: boolean;
  canCancel: boolean;
  timeZone: string;
  /** Payment methods the staff can collect with (orders page): unpaid orders get a "Collect" button. */
  collectMethods?: string[];
  /** Kitchen columns: the column already names the status, so drop the chip. */
  compact?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const next = nextStatus(o.status);
  const who = o.participantName ?? (o.participantSeq ? t("orders.client", { n: o.participantSeq }) : null);

  // A station's own part: the bar marks the drinks ready, the order waits for the kitchen.
  const ownState = station ? stationState(o.items) : null;
  const ownNext: "preparing" | "ready" | null =
    !station || !["received", "accepted", "preparing"].includes(o.status)
      ? null
      : ownState === "waiting"
        ? "preparing"
        : ownState === "preparing"
          ? "ready"
          : null;
  const advance = (to: "preparing" | "ready") =>
    startTransition(async () => {
      const res = await advanceStationAction(restaurantId, o.id, station!.id, to);
      if (res && !res.ok) {
        setError(t.has(`errorCodes.${res.error}`) ? t(`errorCodes.${res.error}`) : t("errorCodes.internal"));
        router.refresh();
      } else setError(null);
    });

  const move = (to: OrderStatus, reason?: string) =>
    startTransition(async () => {
      const res = await updateOrderStatusAction(restaurantId, o.id, to, reason);
      if (res && !res.ok) {
        setError(t.has(`errorCodes.${res.error}`) ? t(`errorCodes.${res.error}`) : t("errorCodes.internal"));
        if (res.error === "status_changed" || res.error === "invalid_transition") router.refresh();
      } else setError(null);
    });

  /**
   * The kitchen screen moves an order after a short grace period: a mistaken tap is undone with
   * one more tap, before anything reaches the other screens. If the card goes away meanwhile (the
   * board refreshed), the move is sent at once rather than lost.
   */
  const [queued, setQueued] = useState<{ to: OrderStatus; run: () => void } | null>(null);
  const queuedRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!queued) return;
    queuedRef.current = queued.run;
    const id = setTimeout(() => {
      queuedRef.current = null;
      queued.run();
      setQueued(null);
    }, UNDO_MS);
    return () => clearTimeout(id);
  }, [queued]);
  useEffect(
    () => () => {
      queuedRef.current?.();
    },
    [],
  );
  const later = (to: OrderStatus, run: () => void) => {
    if (!compact) return run();
    navigator.vibrate?.(15);
    setQueued({ to, run });
  };
  const undo = () => {
    queuedRef.current = null;
    setQueued(null);
  };

  const block = () => {
    if (!window.confirm(t("orders.blockConfirm", { number: o.number }))) return;
    const reason = window.prompt(t("orders.blockReason")) ?? "";
    startTransition(async () => {
      const res = await blockGuestAction(restaurantId, { orderId: o.id }, reason);
      if (res && !res.ok) {
        setError(t.has(`errorCodes.${res.error}`) ? t(`errorCodes.${res.error}`) : t("errorCodes.internal"));
      } else setError(null);
      router.refresh();
    });
  };

  const tone = TONE[o.status];
  const isNew = o.status === "received" || o.status === "pending_payment";
  const [now, setNow] = useState(() => Date.now());
  // The kitchen screen shows a running stopwatch (every second); other screens update each 30 s.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), compact ? 1000 : 30_000);
    return () => clearInterval(id);
  }, [compact]);
  // Waiting time while the order is still in the works: green, then orange after 10 min, red after 20.
  const active = ["received", "accepted", "preparing", "pending_payment"].includes(o.status);
  const finishedAt = o.readyAt ?? o.servedAt;
  const end = active || !finishedAt ? now : new Date(finishedAt).getTime();
  const elapsed = Math.max(0, end - new Date(o.placedAt).getTime());
  const minutes = Math.floor(elapsed / 60_000);
  const urgency = !active ? null : minutes >= 20 ? "late" : minutes >= 10 ? "warn" : "ok";
  const paid = o.paymentStatus === "paid";
  // The kitchen reads the card from a distance and does not care about money.
  const kitchen = compact;
  const { ticked, toggle } = useTicks();
  // Just reached this screen: lit up for a minute and a half so nobody misses it.
  const arrived = new Date(o.acceptedAt ?? o.placedAt).getTime();
  const fresh = kitchen && active && now - arrived < 90_000;
  const clock = (() => {
    const total = Math.floor(elapsed / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const sec = total % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    // Long waits in words of the language ("۱۲ ساعت", "۳ روز"), not a Latin "h".
    if (h >= 10) {
      const days = Math.floor(h / 24);
      return new Intl.NumberFormat(locale, {
        style: "unit",
        unit: days >= 2 ? "day" : "hour",
        unitDisplay: "long",
      }).format(days >= 2 ? days : h);
    }
    return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
  })();
  const timer = kitchen ? (
    active ? (
      <span
        className={cn(
          "kashi-btn inline-flex items-center gap-1.5 px-3 py-1 text-base font-extrabold whitespace-nowrap tabular-nums [--cut:5px]",
          urgency === "late"
            ? "animate-pulse bg-danger text-white"
            : urgency === "warn"
              ? "bg-warning text-white"
              : "bg-success text-white",
        )}
        title={t("kitchen.sincePlaced")}
      >
        <Timer className="size-4" aria-hidden="true" />
        <bdi dir="ltr" suppressHydrationWarning>
          {clock}
        </bdi>
      </span>
    ) : finishedAt && (o.status === "ready" || o.status === "served") ? (
      <span
        className="kashi-btn inline-flex items-center gap-1 bg-surface-2 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-fg-muted tabular-nums [--cut:5px]"
        title={t("kitchen.totalTime")}
      >
        <Timer className="size-3.5" aria-hidden="true" />
        {t("kitchen.readyIn")}{" "}
        <bdi dir="ltr" suppressHydrationWarning>
          {clock}
        </bdi>
      </span>
    ) : null
  ) : urgency && minutes < 100 ? (
    <span
      className={cn(
        "kashi-btn inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold whitespace-nowrap tabular-nums [--cut:5px]",
        urgency === "late"
          ? "bg-danger text-white"
          : urgency === "warn"
            ? "bg-warning-soft text-warning"
            : "bg-success-soft text-success",
      )}
    >
      <Clock className="size-3" aria-hidden="true" />
      {/* Minutes since the order: the server's and the browser's clocks may differ by one. */}
      <span suppressHydrationWarning>{t("kitchen.waiting", { min: minutes })}</span>
    </span>
  ) : (
    <span className="flex items-center gap-1 text-xs whitespace-nowrap text-fg-subtle">
      <Clock className="size-3" aria-hidden="true" />
      <TimeAgo date={o.placedAt} timeZone={timeZone} />
    </span>
  );

  return (
    <Card
      className={cn(
        "flex flex-col overflow-hidden rounded-3xl transition-[opacity,box-shadow] hover:shadow-[var(--shadow-float-sm)]",
        (isNew || fresh) && "border-accent ring-4 ring-accent/15",
        fresh && "animate-pop-in",
        pending && "opacity-60",
      )}
    >
      {urgency ? (
        <span
          aria-hidden="true"
          className={cn(
            "h-1 w-full",
            urgency === "late" ? "bg-danger" : urgency === "warn" ? "bg-warning" : "bg-success",
          )}
        />
      ) : null}
      <div className="flex items-start justify-between gap-3 p-4 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={cn(
              "grid shrink-0 place-items-center overflow-hidden rounded-2xl px-1 font-extrabold tabular-nums ring-1",
              o.tableLabel
                ? "bg-accent-soft text-accent-text ring-accent/10"
                : o.channel === "delivery"
                  ? "bg-tone-sky/12 text-tone-sky ring-tone-sky/15"
                  : "bg-tone-amber/15 text-tone-amber ring-tone-amber/20",
              kitchen ? "size-14" : "size-12",
              (o.tableLabel?.length ?? 0) > 3
                ? "text-[10px] leading-tight break-all"
                : kitchen
                  ? "text-2xl"
                  : "text-lg",
            )}
            aria-hidden="true"
          >
            {o.tableLabel ??
              (o.channel === "delivery" ? (
                <Bike className={kitchen ? "size-7" : "size-6"} />
              ) : (
                <ShoppingBag className={kitchen ? "size-7" : "size-6"} />
              ))}
          </span>
          <div className="min-w-0">
            <p className="text-lg leading-tight font-extrabold tracking-tight whitespace-nowrap tabular-nums">
              <bdi dir="ltr">#{o.number}</bdi>
            </p>
            <p className="truncate text-xs text-fg-muted">
              {[
                o.tableLabel
                  ? t(o.placeKind === "room" ? "orders.tableRoom" : "orders.table", { label: o.tableLabel })
                  : o.channel === "delivery" || o.channel === "takeaway"
                    ? t(`kitchen.channel.${o.channel}`)
                    : null,
                who,
              ]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {compact || ((isNew || fresh) && o.status === "received") ? null : (
            <span
              className={cn(
                "kashi-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold [--cut:5px]",
                tone.chip,
              )}
            >
              <span className={cn("size-1.5 rounded-full", tone.dot)} aria-hidden="true" />
              {t(`orderStatus.${o.status}`)}
            </span>
          )}
          {isNew || fresh ? (
            <span className="kashi-btn inline-flex items-center gap-1.5 bg-danger px-2.5 py-0.5 text-xs font-bold text-white [--cut:5px]">
              <span className="size-1.5 animate-ping rounded-full bg-white" aria-hidden="true" />
              {t("orders.new")}
            </span>
          ) : null}
          {kitchen ? null : timer}
        </div>
      </div>
      {kitchen && timer ? <div className="flex items-center gap-2 px-4 pb-3">{timer}</div> : null}
      {progress && progress.length > 1 && !["ready", "served", "cancelled"].includes(o.status) ? (
        <div className="flex flex-wrap gap-1.5 px-4 pb-3">
          {progress.map((p) => (
            <span
              key={p.id}
              className={cn(
                "kashi-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold [--cut:5px]",
                p.state === "ready"
                  ? "bg-success-soft text-success"
                  : p.state === "preparing"
                    ? "bg-warning-soft text-fg"
                    : "bg-surface-2 text-fg-muted",
              )}
            >
              <span className={cn("size-2 rounded-full", STATION_TONE[p.color]?.dot)} aria-hidden="true" />
              {p.name} • {t(`kitchen.stationState.${p.state}`)}
            </span>
          ))}
        </div>
      ) : null}
      <ul
        className={cn(
          "mx-4 divide-y divide-border rounded-2xl bg-surface-2/70",
          kitchen ? "text-base" : "text-sm",
        )}
      >
        {o.items.map((i) => {
          // The kitchen ticks each dish off as it is plated (a tap on the line).
          const done = kitchen && (ticked.has(i.id) || Boolean(i.readyAt));
          const Line = kitchen ? "button" : "div";
          return (
            <li key={i.id}>
              <Line
                {...(kitchen
                  ? {
                      type: "button" as const,
                      "aria-pressed": done,
                      title: t("kitchen.tickHint"),
                      onClick: () => !i.readyAt && toggle(i.id),
                    }
                  : {})}
                className={cn(
                  "flex w-full gap-3 px-3 text-start",
                  kitchen ? "py-3 transition-opacity active:bg-surface/60" : "py-2.5",
                  done && "opacity-45",
                )}
              >
                <span
                  className={cn(
                    "grid shrink-0 place-items-center rounded-lg bg-surface px-1 font-extrabold tabular-nums shadow-[var(--shadow-soft)]",
                    kitchen ? "h-8 min-w-8 text-base" : "h-6 min-w-6 text-xs",
                    i.quantity > 1 && "bg-fg text-bg",
                    done && "bg-success text-white",
                  )}
                >
                  {done ? <Check className="size-4" strokeWidth={3} aria-hidden="true" /> : i.quantity}
                </span>
                <span className={cn("min-w-0 flex-1", done && "line-through decoration-2")}>
                  <span className={kitchen ? "font-bold" : "font-semibold"}>{i.productName}</span>
                  {i.options.length ? (
                    <span className={cn("block text-fg-muted", kitchen ? "text-sm" : "text-xs")}>
                      {i.options.map((x) => x.valueName).join(" • ")}
                    </span>
                  ) : null}
                  {i.note ? (
                    <span
                      className={cn(
                        "mt-1 block w-fit rounded-md bg-warning-soft px-1.5 font-bold text-warning",
                        kitchen ? "text-sm" : "text-xs",
                      )}
                    >
                      ↳ {i.note}
                    </span>
                  ) : null}
                </span>
                {done && i.quantity > 1 ? (
                  <span className="self-center text-sm font-extrabold tabular-nums">×{i.quantity}</span>
                ) : null}
              </Line>
            </li>
          );
        })}
      </ul>
      {o.customerPhone && !kitchen ? (
        <a
          href={`tel:${o.customerPhone}`}
          dir="ltr"
          onClick={(e) => e.stopPropagation()}
          className="kashi-btn mx-4 mt-2 inline-flex w-fit items-center gap-1.5 bg-surface-2 px-3 py-1 text-xs font-medium text-fg-muted [--cut:5px]"
        >
          <Phone className="size-3.5" aria-hidden="true" />
          {o.customerPhone}
        </a>
      ) : null}
      {o.note ? (
        <p className="mx-4 mt-2 flex gap-2 rounded-2xl bg-warning-soft px-3 py-2 text-sm">
          <MessageSquareText className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            <span className="font-bold">{t("orders.note")} : </span>
            {o.note}
          </span>
        </p>
      ) : null}
      {!kitchen ? (
        // The bill on one line: the total, then "collect" for an unpaid order (or its paid state).
        <div className="mt-auto flex items-center justify-between gap-2 px-4 pt-3">
          <div className="flex min-w-0 items-baseline gap-2">
            <Amount
              text={formatMoney(o.totalCents, o.currency, locale)}
              className="text-lg font-extrabold tracking-tight"
            />
          </div>
          {!paid && o.status !== "cancelled" && collectMethods?.length && o.totalCents > 0 ? (
            <CollectPaymentDialog
              restaurantId={restaurantId}
              tableSessionId={null}
              participantId={null}
              orderId={o.id}
              amountCents={o.totalCents}
              currency={o.currency}
              methods={collectMethods}
              title={t("payments.collectOrder", { number: o.number })}
              variant="secondary"
              size="sm"
            />
          ) : (
            <span
              className={cn(
                "kashi-btn shrink-0 px-2.5 py-1 text-xs font-bold [--cut:5px]",
                paid ? "bg-success-soft text-success" : "bg-surface-2 text-fg-muted",
              )}
            >
              {paid ? t("orders.paid") : t("orders.unpaid")}
            </span>
          )}
        </div>
      ) : null}
      {queued ? (
        // Grace period: where the order is going, a shrinking bar, and "undo".
        <div className={cn("p-4 pt-3", kitchen && "mt-auto")}>
          <div className="kashi-btn relative flex h-12 items-center gap-3 overflow-hidden bg-fg ps-5 pe-1.5 text-bg">
            <span
              className="undo-bar absolute inset-y-0 start-0 bg-accent/35"
              style={{ animationDuration: `${UNDO_MS}ms` }}
              aria-hidden="true"
            />
            <span className="relative min-w-0 flex-1 truncate font-bold">
              {t("kitchen.movedTo", { status: t(`orderStatus.${queued.to}`) })}
            </span>
            <button
              type="button"
              onClick={undo}
              className="kashi-btn relative inline-flex h-9 shrink-0 items-center gap-1.5 bg-bg px-4 text-sm font-bold text-fg"
            >
              <Undo2 className="size-4" aria-hidden="true" />
              {t("kitchen.undo")}
            </button>
          </div>
        </div>
      ) : (
        <div className={cn("flex gap-2 p-4 pt-3", kitchen && "mt-auto")}>
          {canCancel && o.status !== "served" && o.status !== "cancelled" ? (
            <Button
              variant="secondary"
              size="md"
              disabled={pending}
              aria-label={t("orders.cancel")}
              title={t("orders.cancel")}
              className="shrink-0 px-3.5"
              onClick={() => {
                if (!window.confirm(t("orders.cancelConfirm", { number: o.number }))) return;
                const reason = window.prompt(t("orders.cancelReason")) ?? undefined;
                move("cancelled", reason || undefined);
              }}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          ) : null}
          {canCancel && !kitchen && o.participantSeq != null && isNew ? (
            <Button
              variant="secondary"
              size="md"
              disabled={pending}
              aria-label={t("orders.block")}
              title={t("orders.block")}
              className="shrink-0 px-3.5 text-danger"
              onClick={block}
            >
              <Ban className="size-4" aria-hidden="true" />
            </Button>
          ) : null}
          {canUpdate && station && ownState === "ready" && o.status !== "ready" && o.status !== "served" ? (
            <p className="flex flex-1 items-center justify-center rounded-2xl bg-success-soft px-3 text-sm font-bold text-success">
              {t("kitchen.partDone")}
            </p>
          ) : null}
          {canUpdate && ownNext ? (
            <Button
              size="lg"
              variant={ownNext === "ready" ? "accent" : "primary"}
              disabled={pending}
              className="min-w-0 flex-1"
              onClick={() => later(ownNext === "ready" ? "ready" : "preparing", () => advance(ownNext))}
            >
              <span className="truncate">
                {t(`kitchen.stationNext.${ownNext}`, { station: station!.name })}
              </span>
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
          ) : null}
          {canUpdate && next && !(station && ["received", "accepted", "preparing"].includes(o.status)) ? (
            <Button
              size={kitchen ? "lg" : "md"}
              variant={next === "ready" ? "accent" : "primary"}
              disabled={pending}
              className="flex-1"
              onClick={() => later(next, () => move(next))}
            >
              {t(`orders.next.${next}`)}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      )}
      {error ? (
        <p role="alert" className="px-4 pb-3 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </Card>
  );
}
