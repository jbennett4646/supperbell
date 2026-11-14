import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

// Whether the database has any admin yet. Until it does, /setup lets someone
// create the first one.
export async function adminExists() {
  const { count, error } = await createAdminClient()
    .from("admins")
    .select("user_id", { count: "exact", head: true });
  if (error) throw error;
  return (count ?? 0) > 0;
}
