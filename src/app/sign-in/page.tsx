import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function SignInPage() {
  return (
    <main className="grid min-h-[calc(100vh-72px)] place-items-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 shadow-soft">
        <div className="flex items-center gap-2 font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">
            <Sparkles size={17} />
          </span>
          <span className="display text-xl">Dream Crew Bookings</span>
        </div>

        <h1 className="display mt-10 text-3xl font-bold">Welcome back.</h1>
        <p className="mt-2 text-sm text-muted">
          Sign in to continue to your workspace.
        </p>

        <form className="mt-8 space-y-4">
          <input
            type="email"
            placeholder="Email address"
            className="w-full rounded-xl border border-line px-4 py-3 text-sm outline-none focus:border-brand"
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full rounded-xl border border-line px-4 py-3 text-sm outline-none focus:border-brand"
          />
          <button className="w-full rounded-xl bg-brand py-3 font-bold text-white">
            Sign in
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          New to Dream Crew Bookings?{" "}
          <Link href="/dashboard" className="font-bold text-brand">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
