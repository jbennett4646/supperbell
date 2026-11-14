import type { Metadata } from "next";
import { Suspense } from "react";
import { Wordmark } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Staff sign in · Supper Bell" };

// One sign-in for kitchens and admins. Guests never need it.
export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10">
      <Wordmark size={40} />
      <div>
        <h1 className="font-slab text-3xl font-bold">Staff sign in</h1>
        <p className="mt-1 text-muted">
          For vendors and organizers. Guests don&apos;t need an account.
        </p>
      </div>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
