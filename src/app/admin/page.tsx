import { Activity, CircleDollarSign, CreditCard, Users, type LucideIcon } from "lucide-react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Application, Job, Payment, User } from "@/lib/models";
import { AdminConsole } from "@/components/admin-console";

export default async function AdminPage() {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "ADMIN") redirect("/dashboard");
  await connectDB();
  const [users, jobs, applications, allPayments, applicationRows, userRows] = await Promise.all([
    User.countDocuments(), Job.countDocuments({ status: "OPEN" }), Application.countDocuments(),
    Payment.find().sort({ createdAt: -1 }).lean(),
    Application.find().populate("jobId", "title").sort({ createdAt: -1 }).lean(),
    User.find({}, { clerkId: 1, email: 1, name: 1 }).lean(),
  ]);
  const revenue = allPayments.filter((payment) => payment.status === "APPROVED").reduce((sum, payment) => sum + payment.amount, 0);
  const stats: Array<[string, string | number, LucideIcon]> = [["Total users", users, Users], ["Credit sales", `$${revenue}`, CircleDollarSign], ["Pending payments", allPayments.filter((payment) => payment.status === "PENDING").length, CreditCard], ["Open jobs", jobs, Activity]];
  const usersByClerkId = new Map(userRows.map((row) => [row.clerkId, row]));
  const adminPayments = allPayments.map((payment) => ({ _id: String(payment._id), status: payment.status, network: payment.network, amount: payment.amount, transactionHash: payment.transactionHash, packageId: payment.packageId, userId: payment.userId, createdAt: payment.createdAt, user: usersByClerkId.get(payment.userId) ? `${usersByClerkId.get(payment.userId)?.name || ""} · ${usersByClerkId.get(payment.userId)?.email || ""}` : "Unknown user" }));
  const adminApplications = applicationRows.map((application) => ({ ...application, _id: String(application._id), jobTitle: typeof application.jobId === "object" && application.jobId ? (application.jobId as { title?: string }).title : "Job" }));
  return <main className="container py-10"><div className="text-sm font-bold uppercase tracking-wider text-brand">ADMIN CONSOLE</div><h1 className="display mt-3 text-4xl font-bold">Platform overview.</h1><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([label, value, Icon]) => <div key={label} className="rounded-2xl border border-line bg-white p-5 shadow-soft"><Icon size={19} className="text-brand"/><div className="display mt-5 text-3xl font-bold">{value}</div><div className="mt-1 text-sm text-muted">{label}</div></div>)}</div><AdminConsole payments={adminPayments} applications={adminApplications as never[]} /></main>;
}
