import {
  Activity,
  CircleDollarSign,
  CreditCard,
  Users,
} from "lucide-react";

const overviewStats = [
  ["Total users", "24,892", Users],
  ["Credit sales", "$18,420", CircleDollarSign],
  ["Pending payments", "12", CreditCard],
  ["Active jobs", "1,284", Activity],
] as const;

const pendingPayments = [
  "Nadia Okoro · USDT TRC20 · $100",
  "Milan Petrov · SOL · $250",
  "Grace Liu · USDT ERC20 · $100",
];

export default function AdminPage() {
  return (
    <main className="container py-10">
      <div className="text-sm font-bold uppercase tracking-wider text-brand">
        ADMIN CONSOLE
      </div>
      <h1 className="display mt-3 text-4xl font-bold">Platform overview.</h1>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {overviewStats.map(([label, value, Icon]) => (
          <div
            key={label}
            className="rounded-2xl border border-line bg-white p-5 shadow-soft"
          >
            <Icon size={19} className="text-brand" />
            <div className="display mt-5 text-3xl font-bold">{value}</div>
            <div className="mt-1 text-sm text-muted">{label}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_.7fr]">
        <div className="rounded-2xl border border-line bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Payment verification queue</h2>
            <span className="text-sm font-bold text-brand">View all</span>
          </div>
          <div className="mt-5 space-y-3">
            {pendingPayments.map((payment) => (
              <div
                key={payment}
                className="flex items-center justify-between rounded-xl bg-canvas p-4 text-sm"
              >
                <span>{payment}</span>
                <span className="rounded-full bg-amber/20 px-2.5 py-1 text-xs font-bold text-amber">
                  Pending
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-ink p-6 text-white">
          <div className="text-sm text-white/50">Credit revenue</div>
          <div className="display mt-3 text-4xl font-bold">$42.8k</div>
          <div className="mt-4 text-sm text-brand">
            +18.4% <span className="text-white/50">vs last month</span>
          </div>
          <div className="mt-8 flex h-20 items-end gap-2">
            {[30, 55, 42, 75, 60, 82, 70, 96].map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t bg-brand"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
