import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  addKitchenLogin,
  createMenuItem,
  deleteMenuItem,
  removeKitchenLogin,
  setSoldOut,
  updateMenuItem,
  updateVendor,
} from "@/app/admin/actions";
import { ActionButton } from "@/components/ActionButton";
import { ActionForm } from "@/components/ActionForm";
import { Card } from "@/components/Card";
import { Checkbox, SubmitButton, TextArea, TextField } from "@/components/fields";
import { centsToInput } from "@/lib/money";
import { siteUrl } from "@/lib/site-url";
import { requireAdmin } from "@/lib/staff";
import { createAdminClient } from "@/lib/supabase/admin";

type Params = PageProps<"/admin/events/[eventId]/vendors/[vendorId]">["params"];

export default function VendorAdminPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <VendorAdmin params={params} />
    </Suspense>
  );
}

async function VendorAdmin({ params }: { params: Params }) {
  const { eventId, vendorId } = await params;
  const { supabase } = await requireAdmin(`/admin/events/${eventId}/vendors/${vendorId}`);
  const { data: vendor } = await supabase
    .from("vendors")
    .select(
      "id, slug, name, description, avg_prep_minutes, is_paused, events (id, slug, name), menu_items (id, name, description, price_cents, is_sold_out, sort_order), kitchen_staff (user_id)",
    )
    .eq("id", vendorId)
    .eq("event_id", eventId)
    .order("sort_order", { referencedTable: "menu_items" })
    .maybeSingle();
  if (!vendor || !vendor.events) notFound();

  const logins = await kitchenLoginEmails(vendor.kitchen_staff.map((k) => k.user_id));
  const site = await siteUrl();

  return (
    <>
      <div>
        <Link href={`/admin/events/${eventId}`} className="font-semibold underline underline-offset-4">
          ← {vendor.events.name}
        </Link>
        <h1 className="mt-2 font-slab text-4xl font-bold leading-tight">{vendor.name}</h1>
        {vendor.is_paused && (
          <p className="mt-1 font-semibold text-rust">Paused: not taking orders.</p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/e/${vendor.events.slug}/${vendor.slug}`}
          target="_blank"
          className="flex min-h-12 items-center rounded-full border-2 border-barn px-6 font-semibold"
        >
          Open this vendor&apos;s menu
        </Link>
        <Link
          href={`/kitchen/${vendor.id}`}
          className="flex min-h-12 items-center rounded-full border-2 border-barn px-6 font-semibold"
        >
          Open the kitchen screen
        </Link>
      </div>

      <Card title="Menu">
        {vendor.menu_items.length === 0 && (
          <p className="text-muted">No items yet. Add the first one below.</p>
        )}
        <ul className="flex flex-col">
          {vendor.menu_items.map((item) => (
            <li key={item.id} className="flex flex-col gap-3 border-t border-line py-4 first:border-t-0 first:pt-0">
              <ActionForm action={updateMenuItem.bind(null, item.id)} saved="Saved." className="flex flex-col gap-3">
                <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
                  <TextField label="Item" name="name" required maxLength={120} defaultValue={item.name} />
                  <TextField label="Price ($)" name="price" required inputMode="decimal" defaultValue={centsToInput(item.price_cents)} />
                </div>
                <TextField label="Description (optional)" name="description" maxLength={500} defaultValue={item.description ?? ""} />
                <div className="flex flex-wrap items-start gap-3">
                  <SubmitButton variant="outline">Save</SubmitButton>
                  <ActionButton
                    action={setSoldOut.bind(null, item.id, !item.is_sold_out)}
                    variant={item.is_sold_out ? "solid" : "outline"}
                  >
                    {item.is_sold_out ? "Sold out · Back in stock" : "Mark sold out"}
                  </ActionButton>
                  <ActionButton action={deleteMenuItem.bind(null, item.id)} variant="danger" confirm="Delete this item?">
                    Delete
                  </ActionButton>
                </div>
              </ActionForm>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Add a menu item">
        <ActionForm action={createMenuItem.bind(null, vendor.id)} resetOnSuccess saved="Added." className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
            <TextField label="Item" name="name" required maxLength={120} placeholder="Apple cider donuts" />
            <TextField label="Price ($)" name="price" required inputMode="decimal" placeholder="8.00" />
          </div>
          <TextField label="Description (optional)" name="description" maxLength={500} />
          <div>
            <SubmitButton>Add item</SubmitButton>
          </div>
        </ActionForm>
      </Card>

      <Card title="Kitchen logins">
        <p className="-mt-2 text-muted">
          People who can run this kitchen&apos;s screen. They sign in at{" "}
          <strong>{site}/login</strong>.
        </p>
        {logins.length > 0 && (
          <ul className="flex flex-col">
            {logins.map((login) => (
              <li key={login.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3 first:border-t-0">
                <span className="font-semibold">{login.email}</span>
                <ActionButton
                  action={removeKitchenLogin.bind(null, vendor.id, login.id)}
                  variant="danger"
                  confirm="Remove access?"
                >
                  Remove
                </ActionButton>
              </li>
            ))}
          </ul>
        )}
        <ActionForm action={addKitchenLogin.bind(null, vendor.id)} resetOnSuccess saved="Login added. Share the email and password with them." className="flex flex-col gap-3 border-t border-line pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Email" name="email" type="email" required autoComplete="off" />
            <TextField
              label="Password"
              name="password"
              type="text"
              minLength={8}
              autoComplete="new-password"
              hint="At least 8 characters. Leave blank if this email already has a login."
            />
          </div>
          <div>
            <SubmitButton variant="outline">Add login</SubmitButton>
          </div>
        </ActionForm>
      </Card>

      <Card title="Vendor details">
        <ActionForm action={updateVendor.bind(null, vendor.id)} saved="Saved." className="flex flex-col gap-4">
          <TextField label="Name" name="name" required maxLength={120} defaultValue={vendor.name} />
          <TextArea label="Short description" name="description" maxLength={500} defaultValue={vendor.description ?? ""} />
          <TextField
            label="Average prep time (minutes)"
            name="avg_prep_minutes"
            type="number"
            min={1}
            max={120}
            required
            defaultValue={vendor.avg_prep_minutes}
            hint="Wait time = (orders ahead + 1) × this."
          />
          <Checkbox label="Paused (not taking orders)" name="is_paused" defaultChecked={vendor.is_paused} />
          <p className="text-[15px] text-muted">
            Menu address: <strong>/e/{vendor.events.slug}/{vendor.slug}</strong>. It
            doesn&apos;t change when you rename the vendor.
          </p>
          <div>
            <SubmitButton>Save</SubmitButton>
          </div>
        </ActionForm>
      </Card>
    </>
  );
}

// Login emails live in Supabase Auth, which only the secret key can read. The
// page is already admin-only.
async function kitchenLoginEmails(userIds: string[]) {
  if (userIds.length === 0) return [];
  const admin = createAdminClient();
  const users = await Promise.all(userIds.map((id) => admin.auth.admin.getUserById(id)));
  return users
    .map((u) => u.data.user)
    .filter((u) => u !== null)
    .map((u) => ({ id: u.id, email: u.email ?? "(no email)" }))
    .sort((a, b) => a.email.localeCompare(b.email));
}
