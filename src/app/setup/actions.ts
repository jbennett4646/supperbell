"use server";

import type { ActionResult } from "@/components/ActionForm";
import { adminExists } from "@/lib/setup";
import { createAdminClient } from "@/lib/supabase/admin";

// Creates the very first admin login on a new database. Refuses once any
// admin exists, so after that the page is useless to anyone else.
export async function createFirstAdmin(form: FormData): Promise<ActionResult> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter an email address." };
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  if (password !== String(form.get("confirm") ?? "")) return { error: "The two passwords don't match." };

  const admin = createAdminClient();
  if (await adminExists()) return { error: "Setup is already done. Sign in instead." };

  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) {
    console.error("[setup] createUser", error);
    return { error: "Couldn't create the login. Try again." };
  }
  const { error: adminError } = await admin.from("admins").insert({ user_id: data.user.id });
  if (adminError) {
    console.error("[setup] admins insert", adminError);
    return { error: "Couldn't finish setup. Try again." };
  }
  return { redirectTo: "/login?next=/admin" };
}
