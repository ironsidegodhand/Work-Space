import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  FileText,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Plus,
  Search,
  Settings,
  Sparkles,
  UserRound,
  WalletCards,
} from "lucide-react";
import { Application } from "@/lib/models";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";
import { listJobs } from "@/lib/repository";
import { PayoutAddressBanner } from "@/components/payout-address-banner";

const sidebarItems = [
  ["Overview", "/dashboard", LayoutDashboard],
  ["Find work", "/jobs", BriefcaseBusiness],
  ["Applications", "/dashboard/contracts", FileText],
  ["Messages", "/dashboard/chat", MessageCircle],
  ["Activity", "/dashboard/activity", BarChart3],
  ["Credits", "/dashboard/credits", WalletCards],
] as const;

function formatBudget(budget: string) {
  return budget.replace("–", " - ");
}

export default async function Dashboard() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/sign-in?redirect_url=/dashboard");
  await connectDB();
  const [applications, jobs] = await Promise.all([Application.countDocuments({ applicantId: user.clerkId }), listJobs()]);
  const firstName = user.name?.split(" ")[0] || "there";
  const recommendedJobs = jobs.slice(0, 6);
  const metrics = [
    ["Available credits", String(user.credits), WalletCards, "Ready to use"],
    ["Active applications", String(applications), FileText, "Across your proposals"],
    ["Profile views", "0", UserRound, "Keep building visibility"],
    ["Response rate", "0%", Clock3, "No responses yet"],
  ] as const;

  return <main className="dashboard-shell min-h-[calc(100vh-72px)] bg-[#f4f6f7] text-[#17201e]">
    <div className="mx-auto flex max-w-[1440px] gap-0 px-0 lg:px-5 xl:px-8">
      <aside className="hidden w-[220px] shrink-0 border-r border-[#e5e9e8] bg-[#f8faf9] px-4 py-6 lg:block">
        <div className="flex items-center gap-2 px-3 text-sm font-extrabold tracking-tight"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#27b992] text-white"><Sparkles size={16}/></span> My workspace</div>
        <nav className="mt-8 space-y-1" aria-label="Dashboard navigation">{sidebarItems.map(([label, href, Icon], index) => <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${index === 0 ? "bg-white text-[#168c72] shadow-[0_2px_10px_rgba(24,55,48,.06)]" : "text-[#6d7977] hover:bg-white hover:text-[#17201e]"}`}><Icon size={16}/>{label}</Link>)}</nav>
        <div className="mt-10 border-t border-[#e5e9e8] pt-5"><p className="px-3 text-[11px] font-bold uppercase tracking-[.14em] text-[#98a29f]">Workspace</p><Link href="/dashboard/contracts" className="mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#6d7977] hover:bg-white"><CalendarDays size={16}/> Contracts</Link><Link href="/dashboard/activity" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#6d7977] hover:bg-white"><Settings size={16}/> Settings</Link></div>
        {user.credits <= 0 && <Link href="/pricing" className="mt-16 block rounded-2xl bg-[#2379e8] p-4 text-white shadow-[0_12px_24px_rgba(35,121,232,.18)]"><CircleDollarSign size={20}/><p className="mt-4 text-sm font-bold">Activate your account</p><p className="mt-1 text-xs leading-5 text-white/75">Unlock the full workspace for $200.</p><span className="mt-3 inline-flex items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#2379e8]">View payment <ArrowRight size={13}/></span></Link>}
      </aside>

      <section className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <div className="flex items-center gap-3 lg:hidden"><button className="grid h-10 w-10 place-items-center rounded-xl border border-[#e1e7e5] bg-white" aria-label="Open dashboard menu"><Menu size={18}/></button><span className="text-sm font-extrabold">My workspace</span></div>
        <header className="mt-4 flex flex-col gap-4 border-b border-[#e2e8e5] pb-5 md:flex-row md:items-center md:justify-between lg:mt-0"><label className="flex min-w-0 max-w-xl flex-1 items-center gap-3 rounded-xl border border-[#e1e7e5] bg-white px-4 py-2.5 text-sm text-[#9aa5a2] shadow-[0_2px_8px_rgba(24,55,48,.03)]"><Search size={17}/><input aria-label="Search workspace" placeholder="Search jobs, projects, messages..." className="min-w-0 flex-1 border-0 bg-transparent text-sm text-[#17201e] outline-none placeholder:text-[#9aa5a2]"/></label><div className="flex items-center justify-between gap-3 md:justify-end"><span className="hidden text-sm text-[#6d7977] sm:block">{new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span><Link href="/dashboard/chat" className="grid h-10 w-10 place-items-center rounded-xl border border-[#e1e7e5] bg-white text-[#6d7977] hover:text-[#168c72]" aria-label="Open messages"><MessageCircle size={17}/></Link><button className="grid h-10 w-10 place-items-center rounded-xl border border-[#e1e7e5] bg-white text-[#6d7977]" aria-label="Notifications"><Bell size={17}/></button><Link href="/dashboard/activity" className="grid h-10 w-10 place-items-center rounded-full bg-[#d8f4ec] text-sm font-bold text-[#168c72]" aria-label="Open profile">{firstName.slice(0, 1).toUpperCase()}</Link></div></header>

        <section role="alert" className="mt-6 flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900 shadow-[0_5px_18px_rgba(185,28,28,.08)] sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-100 text-red-600"><AlertTriangle size={19}/></span><div><h2 className="text-sm font-extrabold">Couldn’t add wallet successfully</h2><p className="mt-1 text-sm leading-5 text-red-700">We couldn’t add your wallet successfully. Please try again or contact an admin for help.</p></div></div><div className="flex shrink-0 flex-wrap items-center gap-3 pl-[52px] sm:pl-0"><Link href="/dashboard/credits" className="rounded-lg bg-red-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-red-700">Add to wallet</Link><Link href="/dashboard/chat" className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 underline decoration-red-300 underline-offset-4 hover:text-red-900"><MessageCircle size={14}/> Chat with admin</Link></div></section>

        <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-semibold text-[#168c72]">Good morning, {firstName}!</p><h1 className="mt-2 text-3xl font-extrabold tracking-[-.045em] text-[#17201e] sm:text-4xl">Here’s your workspace.</h1><p className="mt-2 text-sm text-[#76827f]">Stay focused and keep your next opportunity moving.</p><div className="mt-6"><PayoutAddressBanner /></div></div><Link href="/jobs" className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#2379e8] px-4 py-3 text-sm font-bold text-white shadow-[0_8px_18px_rgba(35,121,232,.16)] hover:bg-[#1768d5]"><Plus size={16}/> Find a new opportunity</Link></div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(([label, value, Icon, detail]) => <div key={label} className="rounded-2xl border border-[#e5e9e8] bg-white p-4 shadow-[0_3px_12px_rgba(24,55,48,.035)]"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-[#76827f]">{label}</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#eef8f5] text-[#168c72]"><Icon size={16}/></span></div><div className="mt-4 text-2xl font-extrabold tracking-[-.04em] text-[#17201e]">{value}</div><div className="mt-1 text-xs text-[#9aa5a2]">{detail}</div></div>)}</div>

        <div className="mt-7 grid gap-4 xl:grid-cols-[1.3fr_.7fr]"><section className="rounded-2xl border border-[#e5e9e8] bg-white p-5 shadow-[0_3px_12px_rgba(24,55,48,.035)]"><div className="flex items-center justify-between"><div><h2 className="text-base font-extrabold">Activity overview</h2><p className="mt-1 text-xs text-[#8b9693]">Your tracked activity this week</p></div><Link href="/dashboard/activity" className="text-xs font-bold text-[#168c72]">View activity</Link></div><div className="mt-7 flex h-36 items-end gap-2 sm:gap-4">{[42, 64, 38, 76, 56, 88, 48].map((height, index) => <div key={index} className="flex flex-1 flex-col items-center gap-2"><div className="flex h-full w-full items-end"><div className={`w-full rounded-t-lg ${index === 5 ? "bg-[#2379e8]" : "bg-[#b8dcf8]"}`} style={{ height: `${height}%` }}/></div><span className="text-[10px] text-[#9aa5a2]">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}</span></div>)}</div></section><section className="rounded-2xl border border-[#e5e9e8] bg-white p-5 shadow-[0_3px_12px_rgba(24,55,48,.035)]"><div className="flex items-center justify-between"><div><h2 className="text-base font-extrabold">Quick summary</h2><p className="mt-1 text-xs text-[#8b9693]">Your current momentum</p></div><BarChart3 size={18} className="text-[#168c72]"/></div><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-[#eff9f5] p-4"><CheckCircle2 size={18} className="text-[#27b992]"/><div className="mt-3 text-xl font-extrabold">{applications}</div><div className="mt-1 text-xs text-[#76827f]">Applications</div></div><div className="rounded-xl bg-[#eef5ff] p-4"><BriefcaseBusiness size={18} className="text-[#2379e8]"/><div className="mt-3 text-xl font-extrabold">{jobs.length}</div><div className="mt-1 text-xs text-[#76827f]">Open jobs</div></div></div><Link href="/dashboard/chat" className="mt-4 flex items-center justify-between rounded-xl border border-[#e5e9e8] px-3 py-2.5 text-xs font-bold text-[#586663] hover:border-[#27b992]"><span className="flex items-center gap-2"><MessageCircle size={15}/> Go to messages</span><ChevronRight size={15}/></Link></section></div>

        <section className="mt-7 rounded-2xl border border-[#e5e9e8] bg-white p-5 shadow-[0_3px_12px_rgba(24,55,48,.035)]"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-extrabold">Recommended opportunities</h2><p className="mt-1 text-xs text-[#8b9693]">Projects that match the marketplace you’re exploring</p></div><Link href="/jobs" className="inline-flex items-center gap-1 text-xs font-bold text-[#168c72]">Browse all <ArrowRight size={14}/></Link></div><div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{recommendedJobs.map((job) => <Link key={job.id} href={`/jobs/${job.id}`} className="group rounded-xl border border-[#e8eceb] p-4 transition hover:-translate-y-0.5 hover:border-[#9adcca] hover:shadow-[0_8px_20px_rgba(24,55,48,.06)]"><div className="flex items-start justify-between gap-3"><span className="rounded-full bg-[#eff9f5] px-2 py-1 text-[10px] font-bold text-[#168c72]">{job.category}</span><ArrowRight size={15} className="text-[#a4afac] transition group-hover:translate-x-1 group-hover:text-[#168c72]"/></div><h3 className="mt-3 line-clamp-2 text-sm font-bold leading-5">{job.title}</h3><p className="mt-2 text-xs text-[#8b9693]">{job.company} · {formatBudget(job.budget)}</p><div className="mt-4 flex items-center justify-between border-t border-[#eef1f0] pt-3 text-[11px] text-[#8b9693]"><span>{job.type}</span><span>{job.posted}</span></div></Link>)}</div></section>
      </section>
    </div>
  </main>;
}
