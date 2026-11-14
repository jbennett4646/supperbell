"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBell } from "@/lib/bell";
import { formatPrice } from "@/lib/format";
import type { GuestOrder } from "@/lib/guest-order";
import { getGuestBrowserClient } from "@/lib/supabase/guest-browser";

const POLL_MS = 15_000; // Backup for when the live connection drops.

// The guest's order page, kept up to date: status, wait time, and the bell.
export function LiveOrders({ initial }: { initial: GuestOrder[] }) {
  const [orders, setOrders] = useState(initial);
  const lastStatus = useRef(new Map(initial.map((o) => [o.id, o.status])));
  const ids = initial.map((o) => o.id);
  const idsKey = ids.join(",");
  const vendorKey = [...new Set(initial.map((o) => o.vendor.id))].join(",");
  const bell = useBell(ids);
  const { ring } = bell;

  const refresh = useCallback(async () => {
    const supabase = getGuestBrowserClient();
    const results = await Promise.all(
      idsKey.split(",").map((id) => supabase.rpc("get_guest_order", { p_order_id: id })),
    );
    if (results.some((r) => r.error)) return; // Keep showing what we had.
    const next = results.map((r) => r.data as GuestOrder | null).filter((o) => o !== null);

    const nowReady = next.find(
      (o) => o.status === "ready" && lastStatus.current.get(o.id) === "placed",
    );
    next.forEach((o) => lastStatus.current.set(o.id, o.status));
    setOrders(next);
    if (nowReady) {
      ring();
      document.title = `Ding! #${nowReady.order_number} is up`;
    }
  }, [idsKey, ring]);

  // A ping from the database whenever anything changes at these vendors, plus
  // a slow poll and a check on reconnect for spotty signal.
  useEffect(() => {
    const supabase = getGuestBrowserClient();
    const channels = vendorKey.split(",").map((vendorId) =>
      supabase
        .channel(`vendor:${vendorId}`)
        .on("broadcast", { event: "orders_changed" }, () => refresh())
        .subscribe((status) => status === "SUBSCRIBED" && refresh()),
    );
    const poll = setInterval(refresh, POLL_MS);
    const onWake = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("online", refresh);
    return () => {
      channels.forEach((c) => supabase.removeChannel(c));
      clearInterval(poll);
      document.removeEventListener("visibilitychange", onWake);
      window.removeEventListener("online", refresh);
    };
  }, [vendorKey, refresh]);

  const waiting = orders.some((o) => o.status === "placed");

  return (
    <>
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
      {waiting && <BellPanel bell={bell} />}
      <Link
        href={`/e/${orders[0].event.slug}`}
        className="flex min-h-11 items-center justify-center font-semibold underline underline-offset-4"
      >
        Back to the menu
      </Link>
    </>
  );
}

function BellPanel({ bell }: { bell: ReturnType<typeof useBell> }) {
  const { soundOn, push, enable } = bell;
  const allSet = soundOn && push === "on";

  return (
    <section className="flex flex-col gap-3 rounded-[22px] border-2 border-brass bg-warm p-5">
      <h2 className="font-slab text-xl font-bold">
        {allSet ? "The bell is on" : "Get a ring when it's ready"}
      </h2>
      {!soundOn && (
        <>
          <p className="text-muted">
            We&apos;ll ring and buzz this phone when your food is ready.
          </p>
          <button
            type="button"
            onClick={enable}
            className="min-h-14 rounded-full bg-brass px-6 text-lg font-semibold text-barn"
          >
            Turn on the bell
          </button>
        </>
      )}
      {soundOn && <p className="font-semibold">Sound is on while this page is open.</p>}
      <PushNote state={push} soundOn={soundOn} />
    </section>
  );
}

function PushNote({ state, soundOn }: { state: string; soundOn: boolean }) {
  switch (state) {
    case "on":
      return <p className="text-muted">You&apos;ll also get a notification if you lock your phone.</p>;
    case "needs-install":
      return (
        <p className="text-muted">
          On iPhone, to get a ring with your phone locked: tap the Share button,
          then <strong>Add to Home Screen</strong>, and open Supper Bell from
          your home screen. Otherwise, keep this page open.
        </p>
      );
    case "denied":
      return (
        <p className="text-muted">
          Notifications are blocked for this site, so keep this page open to
          hear the bell.
        </p>
      );
    case "unsupported":
      return soundOn ? (
        <p className="text-muted">Keep this page open to hear the bell.</p>
      ) : null;
    default:
      return null;
  }
}

function OrderCard({ order }: { order: GuestOrder }) {
  return (
    <article className="flex flex-col gap-4 rounded-[28px] border border-line bg-warm p-5">
      <StatusBanner order={order} />

      <div className="flex flex-col gap-2.5">
        <p className="text-sm font-semibold uppercase tracking-[0.06em] text-muted-light">
          {order.vendor.name}
        </p>
        {order.items.map((item) => (
          <div key={item.name} className="flex justify-between gap-3">
            <span>
              {item.quantity} × {item.name}
            </span>
            <span>{formatPrice(item.price_cents * item.quantity)}</span>
          </div>
        ))}
        <div className="h-px bg-line" />
        <div className="flex justify-between gap-3 font-semibold">
          <span>Pay at pickup</span>
          <span>{formatPrice(order.total_cents)}</span>
        </div>
      </div>

      {(order.status === "placed" || order.status === "ready") && (
        <Progress ready={order.status === "ready"} />
      )}
    </article>
  );
}

function StatusBanner({ order }: { order: GuestOrder }) {
  const number = `#${order.order_number}`;
  switch (order.status) {
    case "ready":
      return (
        <Banner eyebrow="Ding! Your order's up" number={number}>
          Head to the window and pay when you pick up.
        </Banner>
      );
    case "placed":
      return (
        <Banner eyebrow={`Thanks, ${order.guest_name}`} number={number}>
          <span className="block text-xl font-semibold text-brass-light">
            About {order.wait_minutes} min
          </span>
          <span className="block">
            {order.orders_ahead === 0
              ? "You're next in line."
              : `${order.orders_ahead} ${order.orders_ahead === 1 ? "order" : "orders"} ahead of you.`}{" "}
            Go enjoy the farm. We&apos;ll ring you when it&apos;s ready.
          </span>
        </Banner>
      );
    case "picked_up":
      return (
        <Banner eyebrow="Picked up" number={number}>
          Enjoy your food!
        </Banner>
      );
    case "no_show":
      return (
        <Banner eyebrow="Not picked up" number={number}>
          The kitchen marked this order as not picked up. Stop by the window if
          that&apos;s a mistake.
        </Banner>
      );
    case "cancelled":
      return (
        <Banner eyebrow="Cancelled" number={number}>
          The kitchen couldn&apos;t fill this order. Stop by the window with
          any questions.
        </Banner>
      );
  }
}

function Banner({
  eyebrow,
  number,
  children,
}: {
  eyebrow: string;
  number: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5 rounded-[22px] bg-barn p-5 text-cream" aria-live="polite">
      <span className="text-sm font-semibold uppercase tracking-[0.08em] text-brass-light">
        {eyebrow}
      </span>
      <span className="font-slab text-5xl font-bold leading-none">{number}</span>
      <span>{children}</span>
    </div>
  );
}

// Ordered → Cooking → Ready. Orders go straight to the kitchen, so a placed
// order is already "Cooking".
function Progress({ ready }: { ready: boolean }) {
  return (
    <div className="flex flex-col gap-2" aria-label={ready ? "Ready" : "Cooking"}>
      <div className="flex justify-between text-sm text-muted-light">
        <span>Ordered</span>
        <span className={ready ? "" : "font-semibold text-barn"}>Cooking</span>
        <span className={ready ? "font-semibold text-barn" : ""}>Ready</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-line">
        <div className={`h-full bg-brass ${ready ? "w-full" : "w-1/2"}`} />
      </div>
    </div>
  );
}
