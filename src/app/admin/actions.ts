"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { refresh } from "next/cache";
import type { ActionResult } from "@/components/ActionForm";
import { parsePrice } from "@/lib/money";
import { slugify } from "@/lib/slug";
import { requireAdmin } from "@/lib/staff";
import { createAdminClient } from "@/lib/supabase/admin";

// Everything the admin screens change. Each action checks the caller is an
// admin, and the database's access rules check again.

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const orNull = (value: string) => (value === "" ? null : value);

function failed(error: PostgrestError | null, fallback: string) {
  if (error) console.error("[admin]", error);
  return { error: fallback };
}

// Tries "name", then "name-2", "name-3"… until the web address is free.
async function withFreeSlug<R extends { error: PostgrestError | null }>(
  base: string,
  insert: (slug: string) => PromiseLike<R>,
): Promise<R> {
  let result = await insert(base);
  for (let i = 2; i <= 20 && result.error?.code === "23505"; i++) {
    result = await insert(`${base}-${i}`);
  }
  return result;
}

function readDates(
  form: FormData,
): { error: string } | { starts_on: string | null; ends_on: string | null } {
  const starts = orNull(text(form, "starts_on"));
  const ends = orNull(text(form, "ends_on"));
  if (starts && ends && ends < starts) return { error: "The end date is before the start date." };
  return { starts_on: starts, ends_on: ends };
}

function readPrepMinutes(form: FormData) {
  const minutes = Number(text(form, "avg_prep_minutes"));
  return Number.isInteger(minutes) && minutes >= 1 && minutes <= 120 ? minutes : null;
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

export async function createEvent(form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const name = text(form, "name");
  if (!name) return { error: "Give the event a name." };
  const dates = readDates(form);
  if ("error" in dates) return dates;

  const { data, error } = await withFreeSlug(slugify(name), (slug) =>
    supabase
      .from("events")
      .insert({ name, slug, venue: orNull(text(form, "venue")), ...dates })
      .select("id")
      .single(),
  );
  if (error || !data) return failed(error, "Couldn't create the event. Try again.");
  refresh(); // So "back" shows the new event in the list.
  return { redirectTo: `/admin/events/${data.id}` };
}

export async function updateEvent(eventId: string, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const name = text(form, "name");
  if (!name) return { error: "Give the event a name." };
  const dates = readDates(form);
  if ("error" in dates) return dates;

  const { error } = await supabase
    .from("events")
    .update({ name, venue: orNull(text(form, "venue")), ...dates })
    .eq("id", eventId);
  if (error) return failed(error, "Couldn't save. Try again.");
}

// ---------------------------------------------------------------------------
// Vendors
// ---------------------------------------------------------------------------

export async function createVendor(eventId: string, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const name = text(form, "name");
  if (!name) return { error: "Give the vendor a name." };
  const prep = readPrepMinutes(form);
  if (!prep) return { error: "Average prep time should be between 1 and 120 minutes." };

  const { data: last } = await supabase
    .from("vendors")
    .select("sort_order")
    .eq("event_id", eventId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  let base = slugify(name);
  if (base === "checkout") base = "checkout-stand"; // Taken by the checkout page.

  const { data, error } = await withFreeSlug(base, (slug) =>
    supabase
      .from("vendors")
      .insert({
        event_id: eventId,
        name,
        slug,
        description: orNull(text(form, "description")),
        avg_prep_minutes: prep,
        sort_order: (last?.sort_order ?? 0) + 1,
      })
      .select("id")
      .single(),
  );
  if (error || !data) return failed(error, "Couldn't add the vendor. Try again.");
  refresh(); // So "back" shows the new vendor in the list.
  return { redirectTo: `/admin/events/${eventId}/vendors/${data.id}` };
}

export async function updateVendor(vendorId: string, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const name = text(form, "name");
  if (!name) return { error: "Give the vendor a name." };
  const prep = readPrepMinutes(form);
  if (!prep) return { error: "Average prep time should be between 1 and 120 minutes." };

  const { error } = await supabase
    .from("vendors")
    .update({
      name,
      description: orNull(text(form, "description")),
      avg_prep_minutes: prep,
      is_paused: form.get("is_paused") === "on",
    })
    .eq("id", vendorId);
  if (error) return failed(error, "Couldn't save. Try again.");
}

// ---------------------------------------------------------------------------
// Menu items
// ---------------------------------------------------------------------------

function readItem(
  form: FormData,
): { error: string } | { name: string; price_cents: number; description: string | null } {
  const name = text(form, "name");
  if (!name) return { error: "Give the item a name." };
  const price = parsePrice(text(form, "price"));
  if (price === null) return { error: "Enter a price like 8 or 8.50." };
  return { name, price_cents: price, description: orNull(text(form, "description")) };
}

export async function createMenuItem(vendorId: string, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const item = readItem(form);
  if ("error" in item) return item;

  const { data: last } = await supabase
    .from("menu_items")
    .select("sort_order")
    .eq("vendor_id", vendorId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase
    .from("menu_items")
    .insert({ ...item, vendor_id: vendorId, sort_order: (last?.sort_order ?? 0) + 1 });
  if (error) return failed(error, "Couldn't add the item. Try again.");
}

export async function updateMenuItem(itemId: string, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const item = readItem(form);
  if ("error" in item) return item;
  const { error } = await supabase.from("menu_items").update(item).eq("id", itemId);
  if (error) return failed(error, "Couldn't save. Try again.");
}

export async function setSoldOut(itemId: string, soldOut: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("menu_items")
    .update({ is_sold_out: soldOut })
    .eq("id", itemId);
  if (error) return failed(error, "Couldn't change it. Try again.");
}

// Past orders keep the item's name and price, so deleting is safe.
export async function deleteMenuItem(itemId: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("menu_items").delete().eq("id", itemId);
  if (error) return failed(error, "Couldn't delete it. Try again.");
}

// ---------------------------------------------------------------------------
// Kitchen logins
// ---------------------------------------------------------------------------

export async function addKitchenLogin(vendorId: string, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter an email address." };

  // Creating accounts needs the secret key; the admin check above guards it.
  const admin = createAdminClient();
  let userId: string | undefined;
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (created.data.user) {
    userId = created.data.user.id;
  } else if (created.error?.code === "email_exists") {
    // Already has a login (say, for another vendor): just give it this kitchen
    // too. Their password stays as it was.
    userId = (await findUserByEmail(email))?.id;
  } else if (created.error?.code === "weak_password" || password.length < 8) {
    return { error: "Use a password of at least 8 characters." };
  } else {
    console.error("[admin] createUser", created.error);
    return { error: "Couldn't create the login. Try again." };
  }
  if (!userId) return { error: "Couldn't create the login. Try again." };

  const { error } = await supabase
    .from("kitchen_staff")
    .insert({ user_id: userId, vendor_id: vendorId });
  if (error?.code === "23505") return { error: "That login can already run this kitchen." };
  if (error) return failed(error, "Couldn't add the login. Try again.");
}

export async function removeKitchenLogin(vendorId: string, userId: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("kitchen_staff")
    .delete()
    .eq("vendor_id", vendorId)
    .eq("user_id", userId);
  if (error) return failed(error, "Couldn't remove it. Try again.");
}

async function findUserByEmail(email: string) {
  const admin = createAdminClient();
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) return undefined;
    const user = data.users.find((u) => u.email?.toLowerCase() === email);
    if (user) return user;
    if (data.users.length < 200) return undefined;
  }
}
