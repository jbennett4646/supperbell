import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Wordmark } from "@/components/Logo";
import type { GuestOrder } from "@/lib/guest-order";
import { createPublicClient } from "@/lib/supabase/server";
import { LiveOrders } from "./LiveOrders";

// Where a guest lands after ordering: /o/<order id>, or /o/<id>/<id> when one
// checkout made orders at two vendors.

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

  return <LiveOrders initial={orders} />;
}
