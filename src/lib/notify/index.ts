import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Notifier, ReadyOrder } from "./types";
import { WebPushNotifier } from "./web-push";

// Every way we reach guests. To add SMS later, write a class that implements
// Notifier (see types.ts) and add it here.
const notifiers: Notifier[] = [new WebPushNotifier()];

export async function notifyOrderReady(orderId: string, siteUrl: string) {
  const supabase = createAdminClient();
  const { data: order, error } = await supabase
    .from("orders")
    .select("id, order_number, guest_name, phone, vendors (name)")
    .eq("id", orderId)
    .single();
  if (error || !order) {
    console.error("[notify] couldn't load order", orderId, error);
    return;
  }

  const ready: ReadyOrder = {
    id: order.id,
    orderNumber: order.order_number,
    vendorName: order.vendors?.name ?? "the window",
    guestName: order.guest_name,
    phone: order.phone,
    statusUrl: new URL(`/o/${order.id}`, siteUrl).toString(),
  };

  await Promise.all(
    notifiers.map((n) =>
      n.orderReady(ready).catch((err) => console.error(`[notify] ${n.name} failed`, err)),
    ),
  );
}
