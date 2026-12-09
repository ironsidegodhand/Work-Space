import { Activity, CircleDollarSign, CreditCard, Users, type LucideIcon } from "lucide-react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Application, Job, Payment, User } from "@/lib/models";

export default async function AdminPage() {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "ADMIN") redirect("/dashboard");
  await connectDB();
  const [users, jobs, applications, pendingPayments, approvedPayments] = await Promise.all([
    User.countDocuments(), Job.countDocuments({ status: "OPEN" }), Application.countDocuments(),
    Payment.find({ status: "PENDING" }).sort({ createdAt: -1 }).lean(), Payment.find({ status: "APPROVED" }, { amount: 1 }).lean(),
  ]);
  const revenue = approvedPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const stats: Array<[string, string | number, LucideIcon]> = [["Total users", users, Users], ["Credit sales", `$${revenue}`, CircleDollarSign], ["Pending payments", pendingPayments.length, CreditCard], ["Open jobs", jobs, Activity]];
  return <main className="container py-10"><div className="text-sm font-bold uppercase tracking-wider text-brand">ADMIN CONSOLE</div><h1 className="display mt-3 text-4xl font-bold">Platform overview.</h1><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([label, value, Icon]) => <div key={label} className="rounded-2xl border border-line bg-white p-5 shadow-soft"><Icon size={19} className="text-brand"/><div className="display mt-5 text-3xl font-bold">{value}</div><div className="mt-1 text-sm text-muted">{label}</div></div>)}</div><div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-soft"><div className="flex items-center justify-between"><h2 className="font-bold">Payment verification queue</h2><span className="text-sm text-muted">{applications} total applications</span></div><div className="mt-5 space-y-3">{pendingPayments.length ? pendingPayments.map((payment) => <div key={String(payment._id)} className="flex items-center justify-between rounded-xl bg-canvas p-4 text-sm"><span>{payment.network} · ${payment.amount} · {payment.transactionHash}</span><span className="rounded-full bg-amber/20 px-2.5 py-1 text-xs font-bold text-amber">Pending</span></div>) : <p className="text-sm text-muted">No pending payments.</p>}</div></div></main>;
}
