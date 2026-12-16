"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock3, LoaderCircle, PauseCircle } from "lucide-react";

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return hours ? `${hours}h ${String(minutes).padStart(2, "0")}m` : `${minutes}m ${String(remainingSeconds).padStart(2, "0")}s`;
}

export function ActivityTracker() {
  const sessionId = useRef("");
  const startedAt = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [state, setState] = useState<"starting" | "active" | "paused" | "error">("starting");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let disposed = false;
    const send = async (action: "START" | "HEARTBEAT" | "STOP") => {
      const response = await fetch("/api/activity", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, sessionId: sessionId.current || undefined }), keepalive: action === "STOP" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Activity update failed");
      return result.data;
    };
    send("START").then((data) => {
      if (disposed) return;
      sessionId.current = data._id;
      startedAt.current = new Date(data.startedAt).getTime();
      setState("active");
    }).catch(() => { if (!disposed) { setState("error"); setMessage("Time tracking is temporarily unavailable. Please refresh and try again."); } });

    const heartbeat = () => {
      if (!sessionId.current || document.visibilityState !== "visible") return;
      send("HEARTBEAT").then((data) => { if (!disposed) { startedAt.current = new Date(data.startedAt).getTime(); setState("active"); } }).catch(() => undefined);
    };
    const heartbeatTimer = window.setInterval(heartbeat, 30000);
    const clock = window.setInterval(() => { if (!disposed && startedAt.current && document.visibilityState === "visible") setElapsed(Math.max(0, Math.floor((Date.now() - startedAt.current) / 1000))); }, 1000);
    const onVisibility = () => { if (document.visibilityState === "visible") heartbeat(); else if (!disposed) setState("paused"); };
    const onPageExit = () => { if (sessionId.current) navigator.sendBeacon("/api/activity", new Blob([JSON.stringify({ action: "STOP", sessionId: sessionId.current })], { type: "application/json" })); };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageExit);
    return () => { disposed = true; window.clearInterval(heartbeatTimer); window.clearInterval(clock); document.removeEventListener("visibilitychange", onVisibility); window.removeEventListener("pagehide", onPageExit); if (sessionId.current) send("STOP").catch(() => undefined); };
  }, []);

  return <section aria-label="Activity tracker" className="relative overflow-hidden rounded-[28px] bg-ink p-6 text-white shadow-soft sm:p-8">
    <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand/20 blur-3xl" />
    <div className="relative grid gap-8 lg:grid-cols-[1fr_280px] lg:items-center">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-mint"><span className={`h-2 w-2 rounded-full ${state === "active" ? "animate-pulse bg-brand" : "bg-white/40"}`} /> Live activity</span>
          <span className="text-xs text-white/45">Updates automatically every 30 seconds</span>
        </div>
        <div className="mt-8 flex items-end gap-4"><div className="display text-6xl font-bold tracking-tight sm:text-7xl">{formatDuration(elapsed)}</div><span className="mb-2 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white/60">Today</span></div>
        <p aria-live="polite" className="mt-4 max-w-lg text-sm leading-6 text-white/65">{state === "active" ? "Your focused time is being recorded while this page is open." : state === "paused" ? "Tracking is paused while this page is not visible." : state === "starting" ? "Starting your activity session…" : message}</p>
        <div className="mt-8"><div className="mb-2 flex justify-between text-xs text-white/50"><span>Daily focus goal</span><span>{Math.min(100, Math.round((elapsed / 14400) * 100))}%</span></div><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: (Math.min(100, (elapsed / 14400) * 100) + "%") }} /></div></div>
      </div>
      <div className="relative rounded-2xl border border-white/10 bg-white/[.06] p-5"><div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-[.16em] text-white/45">Session status</span>{state === "active" ? <CheckCircle2 className="text-brand" size={20}/> : state === "starting" ? <LoaderCircle className="animate-spin text-mint" size={20}/> : <PauseCircle className="text-white/45" size={20}/>}</div><div className="mt-6 text-lg font-semibold">{state === "active" ? "Tracking in progress" : state === "paused" ? "Temporarily paused" : state === "starting" ? "Preparing tracker" : "Needs attention"}</div><p className="mt-2 text-xs leading-5 text-white/50">Keep this workspace open during focused work. Leaving the page ends the session safely.</p><div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-white/50"><Clock3 size={14} className="text-mint"/> Focus session · 4 hour goal</div></div>
    </div>
  </section>;
}
