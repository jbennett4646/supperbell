"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

// Pinned to the bottom of the menu once something is in the cart.
export function CartBar({ eventSlug }: { eventSlug: string }) {
  const { count, totalCents } = useCart(eventSlug);
  if (count === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 border-t border-line bg-cream/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
      <Link
        href={`/e/${eventSlug}/checkout`}
        className="mx-auto flex min-h-14 max-w-xl items-center justify-between gap-4 rounded-full bg-barn px-6 text-lg font-semibold text-cream hover:text-cream"
      >
        <span>
          Review order · {count} {count === 1 ? "item" : "items"}
        </span>
        <span>{formatPrice(totalCents)}</span>
      </Link>
    </div>
  );
}
