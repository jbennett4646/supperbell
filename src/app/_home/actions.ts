"use server";

import type { ActionResult } from "@/components/ActionForm";
import { createAdminClient } from "@/lib/supabase/admin";

// Saves a "Request a pilot" form from the home page. Admins read them in
// the Supabase table editor (table: pilot_requests).
export async function requestPilot(form: FormData): Promise<ActionResult> {
  const name = String(form.get("name") ?? "").trim();
  const organization = String(form.get("organization") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  // Bots fill every field, including this hidden one.
  if (String(form.get("website") ?? "")) return;
  if (!name || name.length > 120) return { error: "Enter your name." };
  if (!organization || organization.length > 200) return { error: "Enter your farm or event." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return { error: "Enter an email address." };

  const { error } = await createAdminClient()
    .from("pilot_requests")
    .insert({ name, organization, email });
  if (error) {
    console.error("[pilot] insert", error);
    return { error: "Couldn't send that. Try again." };
  }
}
