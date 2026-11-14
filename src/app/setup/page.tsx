import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ActionForm } from "@/components/ActionForm";
import { SubmitButton, TextField } from "@/components/fields";
import { Wordmark } from "@/components/Logo";
import { adminExists } from "@/lib/setup";
import { createFirstAdmin } from "./actions";

export const metadata: Metadata = { title: "Setup · Supper Bell" };

// One-time setup for a brand-new database: make the first admin login.
// Switches itself off once an admin exists.
export default function SetupPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10">
      <Wordmark size={40} />
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Setup />
      </Suspense>
    </main>
  );
}

async function Setup() {
  await connection();
  if (await adminExists()) {
    return (
      <>
        <h1 className="font-slab text-3xl font-bold">Setup is done</h1>
        <p className="text-muted">
          This site already has an admin. Other logins are added from the
          admin screens.
        </p>
        <Link href="/login?next=/admin" className="font-semibold underline underline-offset-4">
          Sign in
        </Link>
      </>
    );
  }

  return (
    <>
      <div>
        <h1 className="font-slab text-3xl font-bold">Welcome to Supper Bell</h1>
        <p className="mt-1 text-muted">
          Make the first admin login. You&apos;ll use it to set up events,
          vendors, menus and QR signs. This page only works once.
        </p>
      </div>
      <ActionForm action={createFirstAdmin} className="flex flex-col gap-4">
        <TextField label="Email" name="email" type="email" required autoComplete="username" />
        <TextField label="Password" name="password" type="password" required minLength={8} autoComplete="new-password" hint="At least 8 characters." />
        <TextField label="Password again" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
        <div>
          <SubmitButton>Create admin login</SubmitButton>
        </div>
      </ActionForm>
    </>
  );
}
