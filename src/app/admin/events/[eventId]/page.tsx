import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { createVendor, updateEvent } from "@/app/admin/actions";
import { ActionForm } from "@/components/ActionForm";
import { Card } from "@/components/Card";
import { SubmitButton, TextArea, TextField } from "@/components/fields";
import { requireAdmin } from "@/lib/staff";

export default function EventAdminPage({ params }: PageProps<"/admin/events/[eventId]">) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <EventAdmin params={params} />
    </Suspense>
  );
}

async function EventAdmin({ params }: Pick<PageProps<"/admin/events/[eventId]">, "params">) {
  const { eventId } = await params;
  const { supabase } = await requireAdmin(`/admin/events/${eventId}`);
  const { data: event } = await supabase
    .from("events")
    .select(
      "id, slug, name, venue, starts_on, ends_on, vendors (id, slug, name, avg_prep_minutes, is_paused, sort_order, menu_items (count))",
    )
    .eq("id", eventId)
    .order("sort_order", { referencedTable: "vendors" })
    .maybeSingle();
  if (!event) notFound();

  return (
    <>
      <div>
        <Link href="/admin" className="font-semibold underline underline-offset-4">
          ← All events
        </Link>
        <h1 className="mt-2 font-slab text-4xl font-bold leading-tight">{event.name}</h1>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/admin/events/${event.id}/signs`}
          className="flex min-h-12 items-center rounded-full bg-barn px-6 font-semibold text-cream hover:text-cream"
        >
          Print QR signs
        </Link>
        <Link
          href={`/e/${event.slug}`}
          target="_blank"
          className="flex min-h-12 items-center rounded-full border-2 border-barn px-6 font-semibold"
        >
          Open the guest menu
        </Link>
      </div>

      <Card title="Vendors">
        {event.vendors.length === 0 ? (
          <p className="text-muted">No vendors yet. Add the first one below.</p>
        ) : (
          <ul className="flex flex-col">
            {event.vendors.map((vendor) => (
              <li key={vendor.id} className="border-t border-line first:border-t-0">
                <Link
                  href={`/admin/events/${event.id}/vendors/${vendor.id}`}
                  className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 py-3"
                >
                  <span className="text-lg font-semibold">{vendor.name}</span>
                  <span className="text-[15px] text-muted">
                    {vendor.menu_items[0]?.count ?? 0} items · {vendor.avg_prep_minutes} min prep
                    {vendor.is_paused && <strong className="text-rust"> · Paused</strong>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Add a vendor">
        <ActionForm action={createVendor.bind(null, event.id)} className="flex flex-col gap-4">
          <TextField label="Name" name="name" required maxLength={120} placeholder="The Cider House" />
          <TextArea label="Short description (optional)" name="description" maxLength={500} placeholder="Where to find the window, what they're known for" />
          <TextField
            label="Average prep time (minutes)"
            name="avg_prep_minutes"
            type="number"
            min={1}
            max={120}
            defaultValue={8}
            required
            hint="How long one order usually takes. Wait times are based on this."
          />
          <div>
            <SubmitButton>Add vendor</SubmitButton>
          </div>
        </ActionForm>
      </Card>

      <Card title="Event details">
        <ActionForm action={updateEvent.bind(null, event.id)} saved="Saved." className="flex flex-col gap-4">
          <TextField label="Event name" name="name" required maxLength={120} defaultValue={event.name} />
          <TextField label="Where" name="venue" maxLength={200} defaultValue={event.venue ?? ""} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Starts" name="starts_on" type="date" defaultValue={event.starts_on ?? ""} />
            <TextField label="Ends" name="ends_on" type="date" defaultValue={event.ends_on ?? ""} />
          </div>
          <p className="text-[15px] text-muted">
            Guest menu address: <strong>/e/{event.slug}</strong>. It doesn&apos;t
            change when you rename the event, so printed QR codes keep working.
          </p>
          <div>
            <SubmitButton>Save</SubmitButton>
          </div>
        </ActionForm>
      </Card>
    </>
  );
}
