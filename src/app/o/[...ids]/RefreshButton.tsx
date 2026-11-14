"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={pending}
      className="min-h-12 rounded-full border-2 border-barn px-6 font-semibold"
    >
      {pending ? "Checking…" : "Check for updates"}
    </button>
  );
}
