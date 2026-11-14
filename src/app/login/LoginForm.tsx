"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { signIn } from "./actions";

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/kitchen";
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // A plain submit handler so the email stays filled in after a wrong password.
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      try {
        const result = await signIn(
          String(form.get("email") ?? ""),
          String(form.get("password") ?? ""),
          next,
        );
        if (result.error) setError(result.error);
        else if (result.redirectTo) router.push(result.redirectTo);
      } catch {
        setError("Couldn't reach Supper Bell. Check your signal and try again.");
      }
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="username"
          className="min-h-12 rounded-xl border-2 border-line bg-warm px-4 text-lg focus:border-barn focus:outline-none"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">Password</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="min-h-12 rounded-xl border-2 border-line bg-warm px-4 text-lg focus:border-barn focus:outline-none"
        />
      </label>
      {error && (
        <p role="alert" className="rounded-xl border-2 border-rust bg-warm px-4 py-3 font-semibold text-rust">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="min-h-14 rounded-full bg-barn px-6 text-lg font-semibold text-cream disabled:opacity-70"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
