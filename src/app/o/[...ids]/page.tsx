import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Wordmark } from "@/components/Logo";
import { formatPrice } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/server";
import { RefreshButton } from "./RefreshButton";

// Where a guest lands after ordering: /o/<order id>, or /o/<id>/<id> when one
// checkout made orders at two vendors.

type GuestOrder = {
  id: string;
  order_number: number;
  status: "placed" | "ready" | "picked_up" | "no_show" | "cancelled";
  guest_name: string;
  total_cents: number;
  vendor: { name: string; slug: string };
  event: { name: string; slug: string };
  items: { name: string; price_cents: number; quantity: number }[];
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function OrderPage({ params }: PageProps<"/o/[...ids]">) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 pb-10 pt-5">
      <Wordmark size={32} />
      <Suspense fallback={<p className="text-muted">Loading your order…</p>}>
        <Orders params={params} />
      </Suspense>
    </div>
  );
}

async function Orders({ params }: Pick<PageProps<"/o/[...ids]">, "params">) {
  const { ids } = await params;
  if (ids.length > 5 || !ids.every((id) => UUID.test(id))) notFound();

  const supabase = createPublicClient();
  const orders = (
    await Promise.all(
      ids.map(async (id) => {
        const { data, error } = await supabase.rpc("get_guest_order", { p_order_id: id });
        if (error) throw error;
        return data as GuestOrder | null;
      }),
    )
  ).filter((o): o is GuestOrder => o !== null);
  if (orders.length === 0) notFound();

  return (
    <>
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
      <RefreshButton />
      <p className="text-center text-[15px] text-muted">
        Keep this page open. Bookmark it to come back to it.
      </p>
      <Link
        href={`/e/${orders[0].event.slug}`}
        className="flex min-h-11 items-center justify-center font-semibold underline underline-offset-4"
      >
        Back to the menu
      </Link>
    </>
  );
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
          The kitchen has your order. Go enjoy the farm. We&apos;ll ring you
          when it&apos;s ready.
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
    <div className="flex flex-col gap-1.5 rounded-[22px] bg-barn p-5 text-cream">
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
