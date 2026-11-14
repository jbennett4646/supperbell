"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { signOut } from "@/app/login/actions";
import { createStaffBrowserClient } from "@/lib/supabase/browser";
import { updateOrderStatus } from "./actions";

// The kitchen screen. Built for a tablet or phone propped up mid-rush: big
// buttons, oldest orders first, and every tap can be undone for a few seconds.

type Status = "placed" | "ready" | "picked_up" | "no_show";

type KitchenOrder = {
  id: string;
  order_number: number;
  guest_name: string;
  status: Status;
  created_at: string;
  ready_at: string | null;
  order_items: { id: string; name: string; quantity: number }[];
};

type Undo = { order: KitchenOrder; message: string };

const POLL_MS = 20_000; // Backup for when the live connection drops.
const UNDO_MS = 8_000;

const DONE_MESSAGE: Record<Status, string> = {
  placed: "moved back to cooking",
  ready: "marked ready",
  picked_up: "marked picked up",
  no_show: "marked no-show",
};

export function KitchenBoard({
  vendor,
  canSwitch,
}: {
  vendor: { id: string; name: string; eventName: string; isPaused: boolean };
  canSwitch: boolean;
}) {
  const [supabase] = useState(createStaffBrowserClient);
  const [orders, setOrders] = useState<KitchenOrder[] | null>(null);
  const [paused, setPaused] = useState(vendor.isPaused);
  const [live, setLive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const undoTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(async () => {
    const [ordersResult, vendorResult] = await Promise.all([
      supabase
        .from("orders")
        .select("id, order_number, guest_name, status, created_at, ready_at, order_items (id, name, quantity)")
        .eq("vendor_id", vendor.id)
        .in("status", ["placed", "ready"])
        .order("created_at"),
      supabase.from("vendors").select("is_paused").eq("id", vendor.id).single(),
    ]);
    if (ordersResult.error) {
      setError("Can't reach Supper Bell. Orders may be out of date.");
      return;
    }
    setError(null);
    setOrders(ordersResult.data as KitchenOrder[]);
    if (vendorResult.data) setPaused(vendorResult.data.is_paused);
    setNow(Date.now());
  }, [supabase, vendor.id]);

  // Live updates, with a slow poll and a reload on reconnect as backups for
  // spotty cell service.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    load();
    const channel = supabase
      .channel(`kitchen:${vendor.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders", filter: `vendor_id=eq.${vendor.id}` },
        () => load(),
      )
      .subscribe((status) => {
        setLive(status === "SUBSCRIBED");
        if (status === "SUBSCRIBED") load();
      });
    const poll = setInterval(load, POLL_MS);
    const tick = setInterval(() => setNow(Date.now()), 30_000);
    const onWake = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("online", load);
    return () => {
      supabase.removeChannel(channel);
      clearInterval(poll);
      clearInterval(tick);
      document.removeEventListener("visibilitychange", onWake);
      window.removeEventListener("online", load);
    };
  }, [supabase, vendor.id, load]);

  useKeepScreenOn();

  async function setStatus(order: KitchenOrder, status: Status, showUndo = true) {
    // Update the screen right away; the database confirms in the background.
    setOrders((current) =>
      (current ?? [])
        .filter((o) => o.id !== order.id)
        .concat(
          status === "placed" || status === "ready"
            ? [{ ...order, status, ready_at: status === "ready" ? new Date().toISOString() : null }]
            : [],
        )
        .sort((a, b) => a.created_at.localeCompare(b.created_at)),
    );
    clearTimeout(undoTimer.current);
    if (showUndo) {
      setUndo({ order, message: `#${order.order_number} ${DONE_MESSAGE[status]}` });
      undoTimer.current = setTimeout(() => setUndo(null), UNDO_MS);
    } else {
      setUndo(null);
    }

    let failed = false;
    try {
      failed = Boolean((await updateOrderStatus(order.id, status)).error);
    } catch {
      failed = true; // Lost signal mid-tap.
    }
    if (failed) {
      setError(`Couldn't update #${order.order_number}. Try again.`);
      load();
    }
  }

  async function togglePause() {
    const next = !paused;
    setPaused(next);
    const { error } = await supabase.rpc("set_vendor_paused", {
      p_vendor_id: vendor.id,
      p_paused: next,
    });
    if (error) {
      setPaused(!next);
      setError("Couldn't change the pause switch. Try again.");
    }
  }

  const cooking = orders?.filter((o) => o.status === "placed") ?? [];
  const waiting = orders?.filter((o) => o.status === "ready") ?? [];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 pb-28 pt-5">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h1 className="font-slab text-3xl font-bold leading-tight">{vendor.name}</h1>
          <p className="text-muted">{vendor.eventName}</p>
        </div>
        <div className="flex items-center gap-3 text-[15px]">
          <span className="flex items-center gap-1.5 font-semibold" aria-live="polite">
            <span className={`size-2.5 rounded-full ${live ? "bg-barn" : "bg-rust"}`} />
            {live ? "Live" : "Reconnecting…"}
          </span>
          {canSwitch && (
            <Link href="/kitchen" className="min-h-11 content-center px-1 font-semibold underline underline-offset-4">
              Switch
            </Link>
          )}
          <form action={signOut}>
            <button type="submit" className="min-h-11 px-1 font-semibold underline underline-offset-4">
              Sign out
            </button>
          </form>
        </div>
      </header>

      {paused ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-rust px-5 py-4 text-cream">
          <span className="text-lg font-semibold">Ordering is paused. Guests can&apos;t order.</span>
          <button
            type="button"
            onClick={togglePause}
            className="min-h-12 rounded-full bg-cream px-6 font-semibold text-barn"
          >
            Resume ordering
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={togglePause}
          className="min-h-12 self-start rounded-full border-2 border-barn px-6 font-semibold"
        >
          Pause ordering
        </button>
      )}

      {error && (
        <p role="alert" className="rounded-xl border-2 border-rust bg-warm px-4 py-3 font-semibold text-rust">
          {error}
        </p>
      )}

      {orders === null ? (
        <p className="text-muted">Loading orders…</p>
      ) : (
        <>
          <Section title="To cook" count={cooking.length}>
            {cooking.length === 0 ? (
              <p className="text-muted">No orders yet. New ones show up here on their own.</p>
            ) : (
              cooking.map((order) => (
                <OrderCard key={order.id} order={order} now={now}>
                  <BigButton onClick={() => setStatus(order, "ready")}>Ready</BigButton>
                </OrderCard>
              ))
            )}
          </Section>

          {waiting.length > 0 && (
            <Section title="Waiting for pickup" count={waiting.length}>
              {waiting.map((order) => (
                <OrderCard key={order.id} order={order} now={now} ready>
                  <BigButton onClick={() => setStatus(order, "picked_up")}>Picked up</BigButton>
                  <BigButton outline onClick={() => setStatus(order, "no_show")}>
                    No-show
                  </BigButton>
                </OrderCard>
              ))}
            </Section>
          )}
        </>
      )}

      {undo && (
        <div className="fixed inset-x-0 bottom-0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div
            role="status"
            className="mx-auto flex max-w-3xl items-center justify-between gap-4 rounded-full bg-barn py-2 pl-6 pr-2 text-cream"
          >
            <span className="font-semibold">{undo.message}</span>
            <button
              type="button"
              onClick={() => setStatus(undo.order, undo.order.status, false)}
              className="min-h-12 rounded-full bg-brass-light px-6 font-semibold text-barn"
            >
              Undo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-rust">
        {title} · {count}
      </h2>
      {children}
    </section>
  );
}

function OrderCard({
  order,
  now,
  ready = false,
  children,
}: {
  order: KitchenOrder;
  now: number;
  ready?: boolean;
  children: React.ReactNode;
}) {
  const since = ready && order.ready_at ? order.ready_at : order.created_at;
  return (
    <article
      className={`flex flex-col gap-4 rounded-[22px] border bg-warm p-5 sm:flex-row sm:items-center ${
        ready ? "border-brass border-l-8" : "border-line"
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-slab text-3xl font-bold">#{order.order_number}</span>
          <span className="text-xl font-semibold">{order.guest_name}</span>
          <span className="text-muted-light">
            {ready ? "ready " : ""}
            {minutesAgo(since, now)}
          </span>
        </p>
        <ul className="mt-2 text-lg">
          {order.order_items.map((item) => (
            <li key={item.id}>
              <span className="font-semibold">{item.quantity} ×</span> {item.name}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex gap-3">{children}</div>
    </article>
  );
}

function BigButton({
  outline = false,
  onClick,
  children,
}: {
  outline?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-14 flex-1 whitespace-nowrap rounded-full px-5 text-lg font-semibold sm:flex-none sm:px-7 ${
        outline ? "border-2 border-barn text-barn" : "bg-barn text-cream"
      }`}
    >
      {children}
    </button>
  );
}

function minutesAgo(iso: string, now: number) {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  return minutes < 1 ? "just now" : `${minutes} min`;
}

// Stops a kitchen tablet from going to sleep while this screen is open, where
// the browser supports it.
function useKeepScreenOn() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    const request = async () => {
      try {
        lock = await navigator.wakeLock?.request("screen");
      } catch {
        // Not allowed (low battery, unsupported). The screen just sleeps.
      }
    };
    request();
    const onVisible = () => document.visibilityState === "visible" && request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      lock?.release();
    };
  }, []);
}
