"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { notifyOrderReady } from "@/lib/notify";
import { createStaffClient } from "@/lib/supabase/server";

const STATUSES = ["placed", "ready", "picked_up", "no_show"] as const;
type Status = (typeof STATUSES)[number];

// The kitchen's status buttons. The database function checks the signed-in
// person works this vendor's kitchen. A real "placed -> ready" rings the guest.
export async function updateOrderStatus(
  orderId: string,
  status: Status,
): Promise<{ error?: string }> {
  if (!STATUSES.includes(status)) return { error: "invalid_status" };

  const supabase = await createStaffClient();
  const { data: previous, error } = await supabase.rpc("set_order_status", {
    p_order_id: String(orderId),
    p_status: status,
  });
  if (error) return { error: error.message };

  if (status === "ready" && previous === "placed") {
    const origin = (await headers()).get("origin") ?? "http://localhost:3000";
    // Send after replying, so the kitchen's tap isn't held up by push services.
    after(() => notifyOrderReady(String(orderId), origin));
  }
  return {};
}
