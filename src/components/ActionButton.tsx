"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { ActionResult } from "./ActionForm";

// A one-tap button that runs a server action. With `confirm`, the first tap
// asks "Are you sure?" and only the second one acts.
export function ActionButton({
  action,
  children,
  confirm,
  variant = "outline",
}: {
  action: () => Promise<ActionResult>;
  children: React.ReactNode;
  confirm?: string;
  variant?: "solid" | "outline" | "danger";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function run() {
    if (confirm && !asking) {
      setAsking(true);
      return;
    }
    setAsking(false);
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result?.error) setError(result.error);
        else router.refresh();
      } catch {
        setError("Couldn't reach Supper Bell. Try again.");
      }
    });
  }

  const styles = {
    solid: "bg-barn text-cream",
    outline: "border-2 border-barn text-barn",
    danger: "border-2 border-rust text-rust",
  }[asking ? "danger" : variant];

  return (
    <span className="inline-flex flex-col gap-1">
      <span className="inline-flex gap-2">
        <button
          type="button"
          onClick={run}
          disabled={pending}
          className={`min-h-11 whitespace-nowrap rounded-full px-5 font-semibold disabled:opacity-60 ${styles}`}
        >
          {asking ? confirm : children}
        </button>
        {asking && (
          <button
            type="button"
            onClick={() => setAsking(false)}
            className="min-h-11 px-2 font-semibold underline underline-offset-4"
          >
            Cancel
          </button>
        )}
      </span>
      {error && <span className="text-sm font-semibold text-rust">{error}</span>}
    </span>
  );
}
