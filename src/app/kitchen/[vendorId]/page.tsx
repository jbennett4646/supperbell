import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getKitchenVendors } from "@/lib/staff";
import { KitchenBoard } from "./KitchenBoard";

export const metadata: Metadata = { title: "Kitchen · Supper Bell" };

export default function KitchenPage({ params }: PageProps<"/kitchen/[vendorId]">) {
  return (
    <Suspense fallback={<p className="px-4 py-8 text-muted">Loading orders…</p>}>
      <Kitchen params={params} />
    </Suspense>
  );
}

async function Kitchen({ params }: Pick<PageProps<"/kitchen/[vendorId]">, "params">) {
  const { vendorId } = await params;
  const vendors = await getKitchenVendors();
  const vendor = vendors.find((v) => v.id === vendorId);
  if (!vendor) notFound();
  return (
    <KitchenBoard
      vendor={{
        id: vendor.id,
        name: vendor.name,
        eventName: vendor.events?.name ?? "",
        isPaused: vendor.is_paused,
      }}
      canSwitch={vendors.length > 1}
    />
  );
}
