import Link from "next/link";
import { Wordmark } from "@/components/Logo";
import type { EventMenu } from "@/lib/menu";
import { CartBar } from "./CartBar";
import { MenuItemRow } from "./MenuItemRow";

// The guest menu. Shows every vendor at the event, or just one when a guest
// scanned that vendor's own QR code.
export function MenuView({
  event,
  vendors,
  showAllLink,
}: {
  event: EventMenu;
  vendors: EventMenu["vendors"];
  showAllLink: boolean;
}) {
  return (
    <div className="flex-1 pb-28">
      <header className="mx-auto flex max-w-xl flex-col gap-3 px-4 pb-2 pt-5">
        <Wordmark size={32} />
        <div>
          <h1 className="font-slab text-3xl font-bold leading-tight tracking-[-0.01em]">
            {event.name}
          </h1>
          {event.venue && <p className="text-muted">{event.venue}</p>}
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.08em] text-rust">
          Order here · Pay at pickup
        </p>
      </header>

      <main className="mx-auto flex max-w-xl flex-col gap-5 px-4 pt-3">
        {vendors.map((vendor) => (
          <section
            key={vendor.id}
            aria-labelledby={`vendor-${vendor.id}`}
            className="rounded-[22px] border border-line bg-warm px-5 pb-2 pt-5"
          >
            <h2
              id={`vendor-${vendor.id}`}
              className="font-slab text-2xl font-bold leading-tight"
            >
              {vendor.name}
            </h2>
            {vendor.description && (
              <p className="mt-1 text-[15px] text-muted">{vendor.description}</p>
            )}
            {!vendor.is_paused && vendor.wait_minutes !== null && (
              <p className="mt-2 font-semibold">About {vendor.wait_minutes} min wait right now</p>
            )}
            {vendor.is_paused && (
              <p className="mt-3 rounded-xl bg-barn px-4 py-3 font-semibold text-cream">
                Not taking orders for a few minutes. Check back soon.
              </p>
            )}
            <ul className="mt-2">
              {vendor.menu_items.map((item) => (
                <MenuItemRow
                  key={item.id}
                  eventSlug={event.slug}
                  vendor={{ id: vendor.id, name: vendor.name }}
                  item={item}
                  paused={vendor.is_paused}
                />
              ))}
            </ul>
          </section>
        ))}

        {showAllLink && (
          <Link
            href={`/e/${event.slug}`}
            className="flex min-h-11 items-center justify-center font-semibold underline underline-offset-4"
          >
            See every vendor at {event.name}
          </Link>
        )}
      </main>

      <CartBar eventSlug={event.slug} />
    </div>
  );
}

export function MenuSkeleton() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 pt-5">
      <Wordmark size={32} />
      <p className="mt-6 text-muted">Loading the menu…</p>
    </div>
  );
}
