import Link from "next/link";
import { MessageCircle, Search, Sparkles, WalletCards } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { getAuthenticatedUser } from "@/lib/auth";
import { MobileNav } from "@/components/mobile-nav";

const links = [
  ["Find work", "/jobs"],
  ["Find talent", "/talent"],
  ["How it works", "/how-it-works"],
  ["Pricing", "/pricing"],
] as const;

export async function Navigation() {
  const user = await getAuthenticatedUser().catch(() => null);
  const navUser = user ? { clerkId: user.clerkId, email: user.email, name: user.name, role: user.role, credits: user.credits } : null;
  const visibleLinks = navUser?.credits ? links.filter(([, href]) => href !== "/pricing") : links;
  const workspaceHref = navUser?.role === "ADMIN" ? "/admin" : "/dashboard";
  const chatHref = navUser?.role === "ADMIN" ? "/admin/chat" : "/dashboard/chat";
  return <header className="sticky top-0 z-40 border-b border-white/10 bg-[#172d2a]/95 backdrop-blur-xl">
    <div className="container flex h-[72px] items-center gap-6">
      <Link href="/" className="group flex min-w-0 shrink-0 items-center gap-2.5" aria-label="Dream Crew Bookings home"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white shadow-sm transition-transform group-hover:-rotate-3"><Sparkles size={17}/></span><span className="display truncate text-[18px] font-bold tracking-tight sm:text-[20px]">Dream Crew Bookings</span></Link>
      <nav className="hidden flex-1 items-center justify-center gap-1 md:flex" aria-label="Main navigation">{visibleLinks.map(([label, href]) => <Link key={href} href={href} className="rounded-lg px-3.5 py-2 text-sm font-semibold text-muted hover:bg-canvas hover:text-ink">{label}</Link>)}</nav>
      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        <Link href="/jobs" className="hidden items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold text-muted hover:bg-canvas hover:text-ink lg:flex"><Search size={16}/> Search</Link>
        {navUser ? <><Link href={chatHref} className="grid h-10 w-10 place-items-center rounded-xl border border-line text-ink hover:border-brand hover:text-brand" aria-label="Open messages"><MessageCircle size={17}/></Link><Link href="/dashboard/credits" className="hidden h-10 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-semibold text-ink hover:border-brand hover:text-brand sm:flex"><WalletCards size={16}/> {navUser.credits}</Link><Link href={workspaceHref} className="hidden h-10 items-center rounded-xl bg-ink px-4 text-sm font-bold text-white hover:bg-brand sm:flex">Workspace</Link><UserButton/></> : <><Link href="/sign-in" className="hidden text-sm font-semibold text-ink hover:text-brand sm:block">Sign in</Link><Link href="/sign-up" className="hidden h-10 items-center rounded-xl bg-ink px-4 text-sm font-bold text-white hover:bg-brand sm:flex">Get started</Link></>}
        <MobileNav user={navUser}/>
      </div>
    </div>
  </header>;
}
