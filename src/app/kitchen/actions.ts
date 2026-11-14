"use server";

import { redirect } from "next/navigation";
import { createStaffClient } from "@/lib/supabase/server";

export async function signIn(email: string, password: string) {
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
  redirect("/kitchen");
}

export async function signOut() {
  const supabase = await createStaffClient();
  await supabase.auth.signOut();
  redirect("/kitchen/login");
}
