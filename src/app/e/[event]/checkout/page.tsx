import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Wordmark } from "@/components/Logo";
import { createPublicClient } from "@/lib/supabase/server";
import { CheckoutForm } from "./CheckoutForm";

export default function CheckoutPage({ params }: PageProps<"/e/[event]/checkout">) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 pb-10 pt-5">
      <Wordmark size={32} />
      <h1 className="font-slab text-3xl font-bold leading-tight">Your order</h1>
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Checkout params={params} />
      </Suspense>
    </div>
  );
}

async function Checkout({ params }: Pick<PageProps<"/e/[event]/checkout">, "params">) {
  const { event: slug } = await params;
  const { data: event } = await createPublicClient()
    .from("events")
    .select("id, slug")
    .eq("slug", slug)
    .maybeSingle();
  if (!event) notFound();
  return <CheckoutForm eventId={event.id} eventSlug={event.slug} />;
}
