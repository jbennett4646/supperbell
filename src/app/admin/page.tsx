import Link from "next/link";
import { Suspense } from "react";
import { ActionForm } from "@/components/ActionForm";
import { Card } from "@/components/Card";
import { SubmitButton, TextField } from "@/components/fields";
import { dateRange } from "@/lib/dates";
import { requireAdmin } from "@/lib/staff";
import { createEvent } from "./actions";

export default function AdminHome() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <Events />
    </Suspense>
  );
}

async function Events() {
  const { supabase } = await requireAdmin("/admin");
  const { data: events, error } = await supabase
    .from("events")
    .select("id, name, venue, starts_on, ends_on, vendors (count)")
    .order("starts_on", { ascending: false, nullsFirst: true });
  if (error) throw error;

  return (
    <>
      <h1 className="font-slab text-4xl font-bold">Events</h1>
      {events.length === 0 ? (
        <p className="text-muted">No events yet. Start with the form below.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                href={`/admin/events/${event.id}`}
                className="flex flex-col rounded-[22px] border border-line bg-warm px-5 py-4"
              >
                <span className="font-slab text-xl font-bold">{event.name}</span>
                <span className="text-muted">
                  {[event.venue, dateRange(event.starts_on, event.ends_on)].filter(Boolean).join(" · ")}
                </span>
                <span className="text-[15px] text-muted-light">
                  {event.vendors[0]?.count ?? 0} vendor{event.vendors[0]?.count === 1 ? "" : "s"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Card title="New event">
        <p className="-mt-2 text-muted">
          A festival weekend, or a farm&apos;s whole season. You&apos;ll add
          vendors next.
        </p>
        <ActionForm action={createEvent} className="flex flex-col gap-4">
          <TextField label="Event name" name="name" required maxLength={120} placeholder="Fall Festival at Mill Pond" />
          <TextField label="Where (optional)" name="venue" maxLength={200} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Starts (optional)" name="starts_on" type="date" />
            <TextField label="Ends (optional)" name="ends_on" type="date" />
          </div>
          <div>
            <SubmitButton>Create event</SubmitButton>
          </div>
        </ActionForm>
      </Card>
    </>
  );
}
