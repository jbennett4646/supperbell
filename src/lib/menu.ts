import "server-only";
import { createPublicClient } from "@/lib/supabase/server";

// One event with every vendor and menu item, in display order. Not cached:
// sold-out and paused switches need to show up right away.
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
  return data;
}

export type EventMenu = NonNullable<Awaited<ReturnType<typeof getEventMenu>>>;
export type VendorMenu = EventMenu["vendors"][number];
export type MenuItem = VendorMenu["menu_items"][number];
