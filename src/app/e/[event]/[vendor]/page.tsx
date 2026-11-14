import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getEventMenu } from "@/lib/menu";
import { MenuSkeleton, MenuView } from "../MenuView";

// One vendor's menu. This is where a vendor's own QR code points.
export default function VendorPage({ params }: PageProps<"/e/[event]/[vendor]">) {
  return (
    <Suspense fallback={<MenuSkeleton />}>
      <VendorMenu params={params} />
    </Suspense>
  );
}

async function VendorMenu({
  params,
}: Pick<PageProps<"/e/[event]/[vendor]">, "params">) {
  const { event: eventSlug, vendor: vendorSlug } = await params;
  const event = await getEventMenu(eventSlug);
  const vendor = event?.vendors.find((v) => v.slug === vendorSlug);
  if (!event || !vendor) notFound();
  return (
    <MenuView event={event} vendors={[vendor]} showAllLink={event.vendors.length > 1} />
  );
}
