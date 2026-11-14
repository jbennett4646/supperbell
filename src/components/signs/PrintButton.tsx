"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="min-h-12 rounded-full bg-barn px-6 font-semibold text-cream"
    >
      Print or save as PDF
    </button>
  );
}
