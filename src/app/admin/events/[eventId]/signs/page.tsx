import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FitScale } from "@/components/signs/FitScale";
import { PrintButton } from "@/components/signs/PrintButton";
import { SIGN_COMPONENTS, SIGNS, type SignKind } from "@/components/signs/Signs";
import { qrSvg } from "@/lib/qr";
import { isPrivateUrl, siteUrl } from "@/lib/site-url";
import { requireAdmin } from "@/lib/staff";

// Printable QR signs. One code for the whole event, plus one per vendor, in
// the four approved sign designs.

type Props = PageProps<"/admin/events/[eventId]/signs">;

export default function SignsPage(props: Props) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <Signs {...props} />
    </Suspense>
  );
}

async function Signs({ params, searchParams }: Props) {
  const { eventId } = await params;
  const query = await searchParams;
  const { supabase } = await requireAdmin(`/admin/events/${eventId}/signs`);
  const { data: event } = await supabase
    .from("events")
    .select("id, slug, name, vendors (id, slug, name, sort_order)")
    .eq("id", eventId)
    .order("sort_order", { referencedTable: "vendors" })
    .maybeSingle();
  if (!event) notFound();

  const kind: SignKind = (Object.keys(SIGNS) as SignKind[]).find((k) => k === query.size) ?? "counter";
  const vendor = event.vendors.find((v) => v.slug === query.for);
  const site = await siteUrl();
  const url = vendor ? `${site}/e/${event.slug}/${vendor.slug}` : `${site}/e/${event.slug}`;
  const [qr, downloadQr] = await Promise.all([
    qrSvg(url),
    qrSvg(url, { light: "#FFFFFF", margin: 4 }),
  ]);
  const sign = SIGNS[kind];
  const Sign = SIGN_COMPONENTS[kind];
  const href = (next: { for?: string; size?: string }) => {
    const params = new URLSearchParams();
    const target = "for" in next ? next.for : vendor?.slug;
    if (target) params.set("for", target);
    params.set("size", next.size ?? kind);
    return `/admin/events/${event.id}/signs?${params}`;
  };

  return (
    <>
      <div className="print:hidden">
        <Link href={`/admin/events/${event.id}`} className="font-semibold underline underline-offset-4">
          ← {event.name}
        </Link>
        <h1 className="mt-2 font-slab text-4xl font-bold leading-tight">QR signs</h1>
      </div>

      <div className="flex flex-col gap-5 print:hidden">
        <Choice label="Which code?">
          <Pill href={href({ for: undefined })} active={!vendor}>
            Whole event (every vendor)
          </Pill>
          {event.vendors.map((v) => (
            <Pill key={v.id} href={href({ for: v.slug })} active={vendor?.id === v.id}>
              {v.name}
            </Pill>
          ))}
        </Choice>
        <Choice label="Which sign?">
          {(Object.keys(SIGNS) as SignKind[]).map((k) => (
            <Pill key={k} href={href({ size: k })} active={k === kind}>
              {SIGNS[k].label} · {SIGNS[k].size}
            </Pill>
          ))}
        </Choice>

        <p className="text-muted">
          This code opens <strong className="break-all text-barn">{url}</strong>
        </p>
        {isPrivateUrl(url) && (
          <p role="alert" className="rounded-xl border-2 border-rust bg-warm px-4 py-3 font-semibold text-rust">
            This address only works on this computer or your Wi-Fi. Don&apos;t
            print signs for real until the app is online and SITE_URL is set
            (see the README).
          </p>
        )}
      </div>

      <div className={`mx-auto w-full ${kind === "banner" ? "" : "max-w-md"} print:max-w-none`}>
        <FitScale width={sign.width} height={sign.height} printScale={sign.printScale} page={kind}>
          <Sign qr={qr} name={vendor?.name ?? event.name} eventName={event.name} wholeEvent={!vendor} />
        </FitScale>
      </div>

      <div className="flex flex-col gap-3 print:hidden">
        <div className="flex flex-wrap gap-3">
          <PrintButton />
          <a
            href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(downloadQr)}`}
            download={`supper-bell-qr-${vendor?.slug ?? event.slug}.svg`}
            className="flex min-h-12 items-center rounded-full border-2 border-barn px-6 font-semibold"
          >
            Download just the QR code
          </a>
        </div>
        <p className="text-[15px] text-muted">
          The paper size is set for you. To send it to a print shop, pick
          &ldquo;Save as PDF&rdquo; in the print window. Scan the code with your
          phone before printing a big batch.
        </p>
      </div>
    </>
  );
}

function Choice({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold uppercase tracking-[0.08em] text-rust">{label}</span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Pill({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      replace
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 items-center rounded-full px-5 font-semibold ${
        active ? "bg-barn text-cream hover:text-cream" : "border-2 border-line bg-warm"
      }`}
    >
      {children}
    </Link>
  );
}
