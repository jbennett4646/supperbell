import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getEventMenu } from "@/lib/menu";
import { MenuSkeleton, MenuView } from "./MenuView";

// Every vendor's menu. This is where the event-wide QR code points.
export default function EventPage({ params }: PageProps<"/e/[event]">) {
  return (
    <Suspense fallback={<MenuSkeleton />}>
      <EventMenu params={params} />
    </Suspense>
  );
}

async function EventMenu({ params }: Pick<PageProps<"/e/[event]">, "params">) {
  const { event: slug } = await params;
  const event = await getEventMenu(slug);
  if (!event) notFound();
  return <MenuView event={event} vendors={event.vendors} showAllLink={false} />;
}
