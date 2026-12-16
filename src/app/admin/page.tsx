import { Activity, CircleDollarSign, Clock3, CreditCard, Users, type LucideIcon } from "lucide-react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ActivitySession, Application, Job, Payment, User } from "@/lib/models";
import { AdminConsole } from "@/components/admin-console";

export default async function AdminPage() {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "ADMIN") redirect("/dashboard");
  await connectDB();
  const [users, jobs, applications, allPayments, applicationRows, userRows, activityRows] = await Promise.all([
    User.countDocuments(), Job.countDocuments({ status: "OPEN" }), Application.countDocuments(),
    Payment.find().sort({ createdAt: -1 }).lean(),
    Application.find().populate("jobId", "title").sort({ createdAt: -1 }).lean(),
    User.find({}, { clerkId: 1, email: 1, name: 1 }).lean(),
    ActivitySession.aggregate([
      { $match: { startedAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: "$userId", totalSeconds: { $sum: "$activeSeconds" }, firstStartedAt: { $min: "$startedAt" }, lastSeenAt: { $max: "$lastSeenAt" }, activeSessions: { $sum: { $cond: [{ $eq: ["$status", "ACTIVE"] }, 1, 0] } } } },
      { $sort: { lastSeenAt: -1 } },
    ]),
  ]);
  const revenue = allPayments.filter((payment) => payment.status === "APPROVED").reduce((sum, payment) => sum + payment.amount, 0);
  const stats: Array<[string, string | number, LucideIcon]> = [["Total users", users, Users], ["Credit sales", `$${revenue}`, CircleDollarSign], ["Pending payments", allPayments.filter((payment) => payment.status === "PENDING").length, CreditCard], ["Open jobs", jobs, Activity]];
  const usersByClerkId = new Map(userRows.map((row) => [row.clerkId, row]));
  const adminPayments = allPayments.map((payment) => ({ _id: String(payment._id), status: payment.status, network: payment.network, amount: payment.amount, transactionHash: payment.transactionHash, packageId: payment.packageId, userId: payment.userId, createdAt: payment.createdAt, user: usersByClerkId.get(payment.userId) ? `${usersByClerkId.get(payment.userId)?.name || ""} · ${usersByClerkId.get(payment.userId)?.email || ""}` : "Unknown user" }));
  const adminApplications = applicationRows.map((application) => ({
    _id: String(application._id),
    applicantId: application.applicantId,
    proposal: application.proposal,
    status: application.status,
    jobTitle: typeof application.jobId === "object" && application.jobId ? String((application.jobId as { title?: string }).title || "Job") : "Job",
  }));
  const adminActivity = activityRows.map((row) => ({
    user: usersByClerkId.get(row._id),
    totalSeconds: Number(row.totalSeconds || 0),
    firstStartedAt: row.firstStartedAt ? new Date(row.firstStartedAt).toISOString() : null,
    lastSeenAt: row.lastSeenAt ? new Date(row.lastSeenAt).toISOString() : null,
    activeNow: Number(row.activeSessions || 0) > 0 && Date.now() - new Date(row.lastSeenAt).getTime() < 120000,
  }));
  const formatTime = (seconds: number) => `${Math.floor(seconds / 3600)}h ${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}m`;
  return <main className="container py-10"><div className="text-sm font-bold uppercase tracking-wider text-brand">ADMIN CONSOLE</div><h1 className="display mt-3 text-4xl font-bold">Platform overview.</h1><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([label, value, Icon]) => <div key={label} className="rounded-2xl border border-line bg-white p-5 shadow-soft"><Icon size={19} className="text-brand"/><div className="display mt-5 text-3xl font-bold">{value}</div><div className="mt-1 text-sm text-muted">{label}</div></div>)}</div><section className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-soft"><div className="flex items-start justify-between gap-4"><div><div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-brand"><Clock3 size={16}/> User activity</div><h2 className="display mt-2 text-2xl font-bold">Active timeframes</h2><p className="mt-1 text-sm text-muted">Tracked activity from the last 30 days. A user is active when their session checked in within the last two minutes.</p></div></div><div className="mt-6 overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead><tr className="border-b border-line text-xs uppercase tracking-wider text-muted"><th className="pb-3 pr-4">User</th><th className="pb-3 pr-4">Status</th><th className="pb-3 pr-4">Tracked time</th><th className="pb-3 pr-4">First session</th><th className="pb-3">Last active</th></tr></thead><tbody>{adminActivity.length ? adminActivity.map((row) => <tr key={row.user?.clerkId || row.lastSeenAt} className="border-b border-line last:border-0"><td className="py-4 pr-4"><div className="font-semibold">{row.user?.name || "Unknown user"}</div><div className="mt-1 text-xs text-muted">{row.user?.email || ""}</div></td><td className="py-4 pr-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${row.activeNow ? "bg-mint text-brand" : "bg-canvas text-muted"}`}>{row.activeNow ? "Active now" : "Offline"}</span></td><td className="py-4 pr-4 font-semibold">{formatTime(row.totalSeconds)}</td><td className="py-4 pr-4 text-muted">{row.firstStartedAt ? new Date(row.firstStartedAt).toLocaleString() : "—"}</td><td className="py-4 text-muted">{row.lastSeenAt ? new Date(row.lastSeenAt).toLocaleString() : "—"}</td></tr>) : <tr><td colSpan={5} className="py-10 text-center text-muted">No tracked user activity yet.</td></tr>}</tbody></table></div></section><AdminConsole payments={adminPayments} applications={adminApplications as never[]} /></main>;
}
