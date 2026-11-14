import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/Logo";
import { SignOutButton } from "@/components/SignOutButton";

export const metadata: Metadata = { title: "Admin · Supper Bell" };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pb-16 pt-5 print:max-w-none print:p-0">
      <header className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/admin" className="flex items-center gap-3">
          <Wordmark size={36} />
          <span className="text-sm font-semibold uppercase tracking-[0.08em] text-rust">Admin</span>
        </Link>
        <nav className="flex items-center gap-2 text-[15px]">
          <Link href="/kitchen" className="min-h-11 content-center px-2 font-semibold underline underline-offset-4">
            Kitchen screens
          </Link>
          <SignOutButton />
        </nav>
      </header>
      {children}
    </div>
  );
}
