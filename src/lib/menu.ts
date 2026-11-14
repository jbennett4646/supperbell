import "server-only";
import { createPublicClient } from "@/lib/supabase/server";

// One event with every vendor and menu item, in display order, plus the wait
// a new order would get at each vendor. Not cached: sold-out and paused
// switches need to show up right away.
export async function getEventMenu(eventSlug: string) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("events")
    .select(
      `id, slug, name, venue,
       vendors (id, slug, name, description, avg_prep_minutes, is_paused,
         menu_items (id, name, description, price_cents, is_sold_out))`,
    )
    .eq("slug", eventSlug)
    .order("sort_order", { referencedTable: "vendors" })
    .order("sort_order", { referencedTable: "vendors.menu_items" })
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const { data: waits, error: waitError } = await supabase.rpc("get_vendor_waits", {
    p_event_id: data.id,
  });
  if (waitError) throw waitError;
  const waitFor = new Map(waits.map((w) => [w.vendor_id, w.wait_minutes]));
  return {
    ...data,
    vendors: data.vendors.map((v) => ({ ...v, wait_minutes: waitFor.get(v.id) ?? null })),
  };
}

export type EventMenu = NonNullable<Awaited<ReturnType<typeof getEventMenu>>>;
export type VendorMenu = EventMenu["vendors"][number];
export type MenuItem = VendorMenu["menu_items"][number];
