import Link from "next/link";
import { Menu, Search, Sparkles } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";

export async function Navigation() {
  const { userId } = await auth();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="container flex h-[72px] items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2 text-[21px] font-bold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">
            <Sparkles size={18} />
          </span>
          <span className="display">Dream Crew Bookings</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
          <Link href="/jobs" className="hover:text-brand">Find work</Link>
          <Link href="/talent" className="hover:text-brand">Find talent</Link>
          <Link href="/how-it-works" className="hover:text-brand">How it works</Link>
          <Link href="/pricing" className="hover:text-brand">Pricing</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/jobs" className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted hover:bg-canvas sm:flex">
            <Search size={16} /> Search
          </Link>
          {userId ? <><Link href="/dashboard" className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand">Workspace</Link><UserButton /></> : <><Link href="/sign-in" className="hidden text-sm font-semibold text-ink sm:block">Sign in</Link><Link href="/sign-up" className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand">Get started</Link></>}
          <Menu className="md:hidden" size={21} />
        </div>
      </div>
    </header>
  );
}
