"use server";

import { normalizePhone } from "@/lib/phone";
import { createPublicClient } from "@/lib/supabase/server";

export type PlaceOrderInput = {
  eventId: string;
  guestName: string;
  phone: string;
  items: { menuItemId: string; quantity: number }[];
};

export type PlaceOrderResult = { orderIds: string[] } | { error: string };

// Anyone on the internet can call this, so it checks its input. The database
// function does the real checks (sold out, paused, open-order limit) in one
// transaction.
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const guestName = typeof input?.guestName === "string" ? input.guestName.trim() : "";
  if (!guestName) return { error: "Please enter your first name." };
  if (guestName.length > 40) return { error: "Please use a shorter name." };

  const phone = typeof input?.phone === "string" ? normalizePhone(input.phone) : null;
  if (!phone) return { error: "Please enter a 10-digit phone number." };

  const items = Array.isArray(input?.items) ? input.items : [];
  if (items.length === 0) return { error: "Your order is empty." };

  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc("place_orders", {
    p_event_id: String(input.eventId),
    p_guest_name: guestName,
    p_phone: phone,
    p_items: items.map((i) => ({
      menu_item_id: String(i?.menuItemId),
      quantity: Number(i?.quantity),
    })),
  });

  if (error) return { error: explain(error.message, error.details) };
  const orders = data as { id: string }[];
  return { orderIds: orders.map((o) => o.id) };
}

function explain(code: string, detail: string | null): string {
  switch (code) {
    case "invalid_name":
      return "Please enter your first name.";
    case "invalid_phone":
      return "Please enter a 10-digit phone number.";
    case "empty_cart":
      return "Your order is empty.";
    case "sold_out":
      return `${detail} just sold out. Remove it and try again.`;
    case "vendor_paused":
      return `${detail} has paused orders for a few minutes. Remove those items or try again soon.`;
    case "too_many_open_orders": {
      const open = Number(detail);
      return open > 0
        ? `This phone number already has ${open === 1 ? "an open order" : `${open} open orders`}. You can have up to 2 at a time, so pick up what's ready first.`
        : "You can order from up to 2 kitchens at a time. Remove one and order it after you pick up.";
    }
    case "event_not_found":
      return "This event isn't taking orders right now.";
    case "invalid_item":
      return "Something in your order isn't on the menu anymore. Go back to the menu and check your order.";
    default:
      return "Something went wrong sending your order. Please try again.";
  }
}
