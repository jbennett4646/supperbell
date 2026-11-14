// What get_guest_order returns. Shared by the server page and the live client.
export type GuestOrder = {
  id: string;
  order_number: number;
  status: "placed" | "ready" | "picked_up" | "no_show" | "cancelled";
  guest_name: string;
  total_cents: number;
  orders_ahead: number;
  wait_minutes: number | null;
  vendor: { id: string; name: string; slug: string };
  event: { name: string; slug: string };
  items: { name: string; price_cents: number; quantity: number }[];
};
