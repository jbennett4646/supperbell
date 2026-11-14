"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

// `redirectTo` sends the browser to another page (used instead of a server
// redirect, which the catch below would mistake for a lost connection).
export type ActionResult = { error?: string; redirectTo?: string } | void;

// A form that runs a server action and then refreshes the page's data. Uses a
// plain submit handler (not a form action) so typed values stay put after an
// error.
export function ActionForm({
  action,
  children,
  className,
  saved,
  resetOnSuccess = false,
}: {
  action: (form: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  className?: string;
  saved?: string; // Shown after a successful save
  resetOnSuccess?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ error?: string; ok?: string } | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await action(data);
        if (result?.error) {
          setMessage({ error: result.error });
          return;
        }
        if (result?.redirectTo) {
          router.push(result.redirectTo);
          return;
        }
        if (resetOnSuccess) form.reset();
        if (saved) setMessage({ ok: saved });
        router.refresh();
      } catch {
        setMessage({ error: "Couldn't reach Supper Bell. Check your signal and try again." });
      }
    });
  }

  return (
    <form onSubmit={submit} className={className}>
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      {message?.error && (
        <p role="alert" className="font-semibold text-rust">
          {message.error}
        </p>
      )}
      {message?.ok && !pending && (
        <p role="status" className="font-semibold">
          {message.ok}
        </p>
      )}
    </form>
  );
}
