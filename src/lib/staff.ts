import "server-only";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createStaffClient } from "@/lib/supabase/server";

// The signed-in staff member, or a trip to the sign-in page.
export async function requireStaff() {
  // Checking a login reads the clock (to see if it has expired), so this
  // must never be pre-rendered ahead of a real request.
  await connection();
  const supabase = await createStaffClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/kitchen/login");
  return { supabase, userId };
}

// Vendors this person can run a kitchen screen for. Admins can run any.
export async function getKitchenVendors() {
  const { supabase, userId } = await requireStaff();
  const { data: isAdmin } = await supabase.rpc("is_admin");

  let query = supabase
    .from("vendors")
    .select("id, name, is_paused, sort_order, events (name, starts_on)")
    .order("sort_order");

  if (!isAdmin) {
    const { data: rows, error } = await supabase
      .from("kitchen_staff")
      .select("vendor_id")
      .eq("user_id", userId);
    if (error) throw error;
    query = query.in("id", rows.map((r) => r.vendor_id));
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}
