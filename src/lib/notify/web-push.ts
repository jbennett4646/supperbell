import "server-only";
import webpush from "web-push";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Notifier, ReadyOrder } from "./types";

// Sends to every phone that turned on the bell for this order. Works on
// Android and desktop browsers, and on iPhone once the page has been added to
// the home screen.
export class WebPushNotifier implements Notifier {
  name = "web-push";

  async orderReady(order: ReadyOrder) {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    if (!publicKey || !privateKey) {
      console.warn("[web-push] VAPID keys not set; skipping push");
      return;
    }

    const supabase = createAdminClient();
    const { data: subscriptions, error } = await supabase
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth")
      .eq("order_id", order.id);
    if (error) {
      console.error("[web-push] couldn't load subscriptions", error);
      return;
    }

    const payload = JSON.stringify({
      title: `Ding! Order #${order.orderNumber} is up`,
      body: `Head to ${order.vendorName} and pay when you pick up.`,
      url: order.statusUrl,
      tag: `order-${order.id}`,
    });

    await Promise.all(
      subscriptions.map(async (sub) => {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            payload,
            {
              vapidDetails: {
                subject: process.env.VAPID_SUBJECT ?? "mailto:admin@example.com",
                publicKey,
                privateKey,
              },
              TTL: 60 * 30, // Not worth delivering more than 30 minutes late.
              urgency: "high",
            },
          );
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            // The phone unsubscribed or the browser dropped it.
            await supabase.from("push_subscriptions").delete().eq("id", sub.id);
          } else {
            console.error(`[web-push] send failed for order #${order.orderNumber}`, err);
          }
        }
      }),
    );
  }
}
