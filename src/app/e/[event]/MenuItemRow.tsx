"use client";

import { QuantityStepper } from "@/components/QuantityStepper";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import type { MenuItem } from "@/lib/menu";

export function MenuItemRow({
  eventSlug,
  vendor,
  item,
  paused,
}: {
  eventSlug: string;
  vendor: { id: string; name: string };
  item: MenuItem;
  paused: boolean;
}) {
  const { lines, setQuantity } = useCart(eventSlug);
  const quantity = lines.find((l) => l.menuItemId === item.id)?.quantity ?? 0;
  const unavailable = paused || item.is_sold_out;

  return (
    <li className="flex items-center gap-4 border-t border-line py-4 first:border-t-0">
      <div className={`flex-1 min-w-0 ${item.is_sold_out ? "text-muted-light" : ""}`}>
        <p className="font-semibold leading-snug">{item.name}</p>
        {item.description && (
          <p className="mt-0.5 text-[15px] leading-snug text-muted">{item.description}</p>
        )}
        <p className="mt-1 font-medium">
          {item.is_sold_out ? (
            <span className="text-sm font-semibold uppercase tracking-[0.06em] text-rust">
              Sold out
            </span>
          ) : (
            formatPrice(item.price_cents)
          )}
        </p>
      </div>
      {!item.is_sold_out && (
        <QuantityStepper
          quantity={quantity}
          label={item.name}
          disabled={unavailable}
          onChange={(q) =>
            setQuantity(
              {
                menuItemId: item.id,
                vendorId: vendor.id,
                vendorName: vendor.name,
                name: item.name,
                priceCents: item.price_cents,
              },
              q,
            )
          }
        />
      )}
    </li>
  );
}
