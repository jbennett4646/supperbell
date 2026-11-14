"use server";

import { redirect } from "next/navigation";
import { createStaffClient } from "@/lib/supabase/server";

export async function signIn(email: string, password: string, next = "/kitchen") {
  const supabase = await createStaffClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(email).trim(),
    password: String(password),
  });
  if (error) {
    return {
      error:
        error.status === 429
          ? "Too many tries. Wait a minute and try again."
          : "That email and password don't match. Ask your organizer if you're stuck.",
    };
  }
  // Only ever send people somewhere on this site. The browser does the
  // navigating (see ActionForm for why).
  const target = String(next);
  return { redirectTo: target.startsWith("/") && !target.startsWith("//") ? target : "/kitchen" };
}

export async function signOut() {
  const supabase = await createStaffClient();
  await supabase.auth.signOut();
  redirect("/login");
}
