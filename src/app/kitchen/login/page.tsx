import type { Metadata } from "next";
import { Wordmark } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Kitchen sign in · Supper Bell" };

export default function KitchenLoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10">
      <Wordmark size={40} />
      <div>
        <h1 className="font-slab text-3xl font-bold">Kitchen sign in</h1>
        <p className="mt-1 text-muted">
          For vendors and organizers. Guests don&apos;t need an account.
        </p>
      </div>
      <LoginForm />
    </main>
  );
}
