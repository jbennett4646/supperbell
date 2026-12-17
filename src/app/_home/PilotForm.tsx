"use client";

import { ActionForm } from "@/components/ActionForm";
import { requestPilot } from "./actions";

const input =
  "min-h-12 rounded-xl border border-[#B8AE92] bg-warm px-3.5 text-[17px] focus:border-barn focus:outline-2 focus:outline-barn";

export function PilotForm() {
  return (
    <ActionForm
      action={requestPilot}
      saved="Thanks! We'll be in touch soon."
      resetOnSuccess
      className="flex min-w-0 flex-[1_1_420px] flex-col gap-4 rounded-3xl bg-cream p-8 text-barn"
    >
      <label className="flex flex-col gap-1.5 text-base font-semibold">
        Your name
        <input name="name" required maxLength={120} autoComplete="name" className={input} />
      </label>
      <label className="flex flex-col gap-1.5 text-base font-semibold">
        Farm or event
        <input name="organization" required maxLength={200} autoComplete="organization" className={input} />
      </label>
      <label className="flex flex-col gap-1.5 text-base font-semibold">
        Email
        <input name="email" type="email" required maxLength={254} autoComplete="email" className={input} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button
        type="submit"
        className="mt-1.5 min-h-13 rounded-full bg-barn text-lg font-semibold text-cream disabled:opacity-60"
      >
        Request a pilot
      </button>
    </ActionForm>
  );
}
