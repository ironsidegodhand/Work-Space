import Link from "next/link";
import { ArrowLeft, Copy, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui";
import { CreditPaymentForm } from "@/components/credit-payment-form";
import { getAuthenticatedUser } from "@/lib/auth";
import { CreditLedger, Payment } from "@/lib/models";
import { connectDB } from "@/lib/db";

const packages = [
  ["Starter", "$25", "25 credits", "For trying something new", "starter"],
  ["Momentum", "$100", "100 credits", "Best for active search", "momentum"],
  ["Professional", "$250", "275 credits", "Includes 25 bonus credits", "professional"],
  ["Studio", "$500", "600 credits", "Includes 100 bonus credits", "studio"],
] as const;

export default async function Credits() {
  const user = await getAuthenticatedUser();
  if (!user) return null;
  await connectDB();
  const [ledger, payments] = await Promise.all([
    CreditLedger.find({ userId: user.clerkId }).sort({ createdAt: -1 }).lean(),
    Payment.find({ userId: user.clerkId }).sort({ createdAt: -1 }).lean(),
  ]);
  const used = Math.abs(ledger.filter((entry) => entry.amount < 0).reduce((sum, entry) => sum + entry.amount, 0));
  return <main className="container max-w-5xl py-12">
    <Link href="/dashboard" className="flex items-center gap-2 text-sm font-semibold text-muted"><ArrowLeft size={16}/> Back to dashboard</Link>
    <div className="mt-8 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      <div className="rounded-3xl bg-ink p-8 text-white"><Badge className="bg-white/10 text-mint">YOUR CREDIT WALLET</Badge><div className="display mt-8 text-6xl font-bold">{user.credits}</div><div className="mt-2 text-white/60">available credits</div><div className="mt-10 border-t border-white/10 pt-5 text-sm text-white/60">Credits used <span className="float-right text-white">{used}</span></div></div>
      <div><h1 className="display text-4xl font-bold">Unlock your next opportunity.</h1><p className="mt-3 text-muted">Get application credits and start connecting with clients looking for your skills.</p><div className="mt-7 grid gap-4 sm:grid-cols-2">{packages.map(([name, price, credits, copy, packageId], i) => <div key={name} className={`rounded-2xl border bg-white p-5 ${i === 1 ? "border-brand ring-2 ring-brand/10" : "border-line"}`}><div className="flex items-center justify-between"><div className="font-bold">{name}</div>{i === 1 && <Badge>POPULAR</Badge>}</div><div className="display mt-5 text-3xl font-bold">{price}</div><div className="mt-1 font-semibold text-brand">{credits}</div><div className="mt-2 text-xs text-muted">{copy}</div><CreditPaymentForm packageId={packageId} credits="Purchase credits" /></div>)}</div></div>
    </div>
    <div className="mt-8 rounded-2xl border border-line bg-white p-6"><div className="flex items-center gap-3"><ShieldCheck className="text-brand"/><div><div className="font-bold">Manual crypto verification</div><div className="text-sm text-muted">Pay securely with USDT or SOL. Credits are added only after an administrator verifies your transaction.</div></div></div><div className="mt-6 grid gap-3 md:grid-cols-3">{["USDT · TRC20", "USDT · ERC20", "SOL · Solana"].map((x) => <button key={x} className="flex items-center justify-between rounded-xl border border-line px-4 py-3 text-sm font-semibold hover:border-brand">{x}<Copy size={15} className="text-muted"/></button>)}</div></div>
    <section className="mt-8 rounded-2xl border border-line bg-white p-6"><h2 className="font-bold">Payment history</h2><div className="mt-4 space-y-3">{payments.length ? payments.map((payment) => <div key={String(payment._id)} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-canvas p-4 text-sm"><div><div className="font-semibold">${payment.amount} · {payment.packageId}</div><div className="mt-1 text-xs text-muted">{payment.network} · {payment.transactionHash}</div></div><div className={`rounded-full px-3 py-1 text-xs font-bold ${payment.status === "APPROVED" ? "bg-mint text-brand" : payment.status === "REJECTED" ? "bg-red-100 text-red-700" : "bg-amber/20 text-amber"}`}>{payment.status === "PENDING" ? "PROCESSING" : payment.status}</div></div>) : <p className="text-sm text-muted">No payments yet.</p>}</div></section>
  </main>;
}
