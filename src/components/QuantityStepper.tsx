"use client";

import { MAX_QUANTITY } from "@/lib/cart";

// Big − / + buttons for busy thumbs outdoors. Shows a plain "Add" button
// until the item is in the cart.
export function QuantityStepper({
  quantity,
  onChange,
  label,
  disabled = false,
}: {
  quantity: number;
  onChange: (quantity: number) => void;
  label: string;
  disabled?: boolean;
}) {
  if (quantity === 0) {
    return (
      <button
        type="button"
        onClick={() => onChange(1)}
        disabled={disabled}
        aria-label={`Add ${label}`}
        className="min-h-11 min-w-20 rounded-full bg-barn px-5 font-semibold text-cream disabled:bg-line disabled:text-muted-light"
      >
        Add
      </button>
    );
  }
  return (
    <div className="flex items-center gap-1 rounded-full border-2 border-barn bg-warm">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        aria-label={`One less ${label}`}
        className="size-11 rounded-full text-2xl font-semibold leading-none"
      >
        −
      </button>
      <span className="min-w-6 text-center text-lg font-semibold" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={disabled || quantity >= MAX_QUANTITY}
        aria-label={`One more ${label}`}
        className="size-11 rounded-full text-2xl font-semibold leading-none disabled:text-line"
      >
        +
      </button>
    </div>
  );
}
