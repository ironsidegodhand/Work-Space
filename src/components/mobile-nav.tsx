"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { AuthenticatedUser } from "@/lib/auth";

const links = [
  ["Find work", "/jobs"],
  ["Find talent", "/talent"],
  ["How it works", "/how-it-works"],
  ["Pricing", "/pricing"],
] as const;

export function MobileNav({ user }: { user: AuthenticatedUser | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const dashboardLink = user?.role === "ADMIN" ? "/admin" : "/dashboard";
  const chatLink = user?.role === "ADMIN" ? "/admin/chat" : "/dashboard/chat";
  const visibleLinks = user?.credits ? links.filter(([, href]) => href !== "/pricing") : links;
  const privateLinks = user ? [["Workspace", dashboardLink], ["Messages", chatLink], ["Activity", "/dashboard/activity"], ["Contracts", "/dashboard/contracts"], ["Credits", "/dashboard/credits"]] as const : [];

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.removeEventListener("keydown", closeOnEscape); document.body.style.overflow = ""; };
  }, [open]);

  return <div className="relative md:hidden">
    <button type="button" onClick={() => setOpen((value) => !value)} className="grid h-10 w-10 place-items-center rounded-xl border border-line text-ink hover:border-brand hover:text-brand" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open}>{open ? <X size={19}/> : <Menu size={19}/>}</button>
    {open && <><button type="button" className="fixed inset-0 top-[72px] z-[-1] cursor-default bg-ink/30 md:hidden" onClick={() => setOpen(false)} aria-label="Close navigation overlay"/><div className="absolute right-0 top-[52px] z-50 max-h-[calc(100dvh-84px)] w-[min(360px,calc(100vw-24px))] overflow-y-auto rounded-2xl border border-white/10 bg-[#172d2a] p-3 shadow-soft"><nav className="flex flex-col gap-1" aria-label="Mobile navigation">{visibleLinks.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`rounded-xl px-3 py-3 text-sm font-semibold ${pathname === href ? "bg-mint text-brand" : "text-ink hover:bg-white/5"}`}>{label}</Link>)}{user ? <><div className="my-2 border-t border-white/10"/>{privateLinks.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`rounded-xl px-3 py-3 text-sm font-semibold ${pathname === href ? "bg-mint text-brand" : "text-ink hover:bg-white/5"}`}>{label}</Link>)}<div className="mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-3"><div className="min-w-0"><div className="truncate text-sm font-semibold text-ink">{user.name || user.email}</div><div className="mt-1 text-xs text-muted">{user.role.toLowerCase()} account</div></div><UserButton/></div></> : <div className="mt-3 grid grid-cols-2 gap-2"><Link href="/sign-in" onClick={() => setOpen(false)} className="rounded-xl border border-white/10 px-3 py-3 text-center text-sm font-semibold text-ink">Sign in</Link><Link href="/sign-up" onClick={() => setOpen(false)} className="rounded-xl bg-brand px-3 py-3 text-center text-sm font-semibold text-white">Get started</Link></div>}</nav></div></>}
  </div>;
}
