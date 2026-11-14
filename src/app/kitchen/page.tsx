import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Wordmark } from "@/components/Logo";
import { getKitchenVendors, requireStaff } from "@/lib/staff";
import { SignOutButton } from "@/components/SignOutButton";

export const metadata: Metadata = { title: "Kitchen · Supper Bell" };

// Sends kitchen staff straight to their screen. People who can run more than
// one (admins, or someone covering two trucks) pick one here.
export default function KitchenHome() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-8">
      <Wordmark size={40} />
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <VendorPicker />
      </Suspense>
    </main>
  );
}

async function VendorPicker() {
  const vendors = await getKitchenVendors();
  const { supabase } = await requireStaff();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (vendors.length === 1 && !isAdmin) redirect(`/kitchen/${vendors[0].id}`);

  return (
    <>
      <h1 className="font-slab text-3xl font-bold">Which kitchen?</h1>
      {vendors.length === 0 ? (
        <p className="text-muted">
          This login isn&apos;t set up for a kitchen yet. Ask your organizer to
          add you.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {vendors.map((vendor) => (
            <li key={vendor.id}>
              <Link
                href={`/kitchen/${vendor.id}`}
                className="flex min-h-16 flex-col justify-center rounded-[22px] border border-line bg-warm px-5 py-3"
              >
                <span className="font-slab text-xl font-bold">{vendor.name}</span>
                <span className="text-muted">{vendor.events?.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-3">
        {isAdmin && (
          <Link href="/admin" className="flex min-h-11 items-center rounded-full border-2 border-barn px-5 font-semibold">
            Admin setup
          </Link>
        )}
        <SignOutButton />
      </div>
    </>
  );
}
