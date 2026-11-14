"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { QuantityStepper } from "@/components/QuantityStepper";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { placeOrder } from "./actions";

export function CheckoutForm({
  eventId,
  eventSlug,
}: {
  eventId: string;
  eventSlug: string;
}) {
  const router = useRouter();
  const { lines, setQuantity, clear, totalCents } = useCart(eventSlug);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Each vendor's items become a separate order for that vendor's kitchen.
  const byVendor = new Map<string, { name: string; lines: typeof lines }>();
  for (const line of lines) {
    const group = byVendor.get(line.vendorId) ?? { name: line.vendorName, lines: [] };
    group.lines.push(line);
    byVendor.set(line.vendorId, group);
  }
  const groups = [...byVendor.entries()];

  // A plain submit handler rather than a form action, because React clears a
  // form after its action runs and guests shouldn't retype after an error.
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      try {
        const result = await placeOrder({
          eventId,
          guestName: String(form.get("name") ?? ""),
          phone: String(form.get("phone") ?? ""),
          items: lines.map((l) => ({ menuItemId: l.menuItemId, quantity: l.quantity })),
        });
        if ("error" in result) {
          setError(result.error);
          return;
        }
        clear();
        router.push(`/o/${result.orderIds.join("/")}`);
      } catch {
        setError("Couldn't reach Supper Bell. Check your signal and try again.");
      }
    });
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-lg">Your order is empty.</p>
        <BackLink eventSlug={eventSlug} />
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {groups.map(([vendorId, group]) => (
        <section
          key={vendorId}
          className="rounded-[22px] border border-line bg-warm px-5 pb-2 pt-5"
        >
          <h2 className="font-slab text-xl font-bold">{group.name}</h2>
          <ul>
            {group.lines.map((line) => (
              <li
                key={line.menuItemId}
                className="flex items-center gap-4 border-t border-line py-3 first:border-t-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug">{line.name}</p>
                  <p className="text-muted">{formatPrice(line.priceCents * line.quantity)}</p>
                </div>
                <QuantityStepper
                  quantity={line.quantity}
                  label={line.name}
                  onChange={(q) => setQuantity(line, q)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {groups.length > 1 && (
        <p className="text-muted">
          This makes {groups.length} orders, one for each kitchen. You&apos;ll get
          a number for each and a ring as each one is ready.
        </p>
      )}

      <div className="flex items-center justify-between rounded-[22px] bg-barn px-5 py-4 text-cream">
        <span className="text-lg font-semibold">Pay at pickup</span>
        <span className="font-slab text-2xl font-bold">{formatPrice(totalCents)}</span>
      </div>
      <p className="-mt-2 text-[15px] text-muted">
        Nothing is charged now. Pay at the window the way the vendor already
        takes payment.
      </p>

      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">First name</span>
        <input
          name="name"
          required
          maxLength={40}
          autoComplete="given-name"
          className="min-h-12 rounded-xl border-2 border-line bg-warm px-4 text-lg focus:border-barn focus:outline-none"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">Phone number</span>
        <input
          name="phone"
          type="tel"
          required
          inputMode="tel"
          autoComplete="tel"
          placeholder="(404) 555-0123"
          className="min-h-12 rounded-xl border-2 border-line bg-warm px-4 text-lg focus:border-barn focus:outline-none"
        />
        <span className="text-[15px] text-muted">
          So the kitchen can find you if you miss the bell.
        </span>
      </label>

      {error && (
        <p role="alert" className="rounded-xl border-2 border-rust bg-warm px-4 py-3 font-semibold text-rust">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="min-h-14 rounded-full bg-barn px-6 text-lg font-semibold text-cream disabled:opacity-70"
      >
        {pending ? "Sending…" : "Send my order"}
      </button>

      <BackLink eventSlug={eventSlug} />
    </form>
  );
}

function BackLink({ eventSlug }: { eventSlug: string }) {
  return (
    <Link
      href={`/e/${eventSlug}`}
      className="flex min-h-11 items-center justify-center font-semibold underline underline-offset-4"
    >
      Back to the menu
    </Link>
  );
}
