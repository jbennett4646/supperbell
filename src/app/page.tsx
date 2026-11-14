import { Wordmark } from "@/components/Logo";

// Placeholder until the marketing home page from design/home-page.html is
// built.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <Wordmark size={64} />
      <h1 className="font-slab text-5xl font-bold leading-tight tracking-[-0.02em]">
        Order from the line. Wait from the hayride.
      </h1>
      <p className="max-w-xl text-lg text-muted">
        Guests scan a sign, pick their food, and get a ring on their phone when
        it&apos;s ready.
      </p>
    </main>
  );
}
