"use client";

import { FormEvent, KeyboardEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, LoaderCircle, MessageCircle, Search, Send, UserRound, X } from "lucide-react";

type Person = { clerkId: string; name?: string; email?: string };
type Message = { _id: string; senderId: string; senderName: string; text: string; createdAt: string };
type Conversation = { person: Person; latest: Message | null; unread: number };

function friendlyError(error: unknown, action: "load" | "send") {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  if (message.includes("authentication") || message.includes("unauthorized") || message.includes("401")) return "Your session has expired. Please sign in again.";
  if (message.includes("administrator") || message.includes("user not found") || message.includes("403") || message.includes("404")) return "This conversation is no longer available. Please refresh and try again.";
  if (message.includes("network") || message.includes("fetch") || message.includes("failed to fetch")) return `We couldn't ${action === "send" ? "send your message" : "load your conversations"}. Check your connection and try again.`;
  return action === "send" ? "We couldn't send your message. Please try again." : "We couldn't load your messages. Please try again.";
}

function initials(person?: Person | null) {
  return (person?.name || person?.email || "DC").split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

export function ChatPanel({ admin = false }: { admin?: boolean }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [person, setPerson] = useState<Person | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [showConversations, setShowConversations] = useState(admin);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (id = selectedId) => {
    const response = await fetch(admin ? `/api/chat${id ? `?userId=${encodeURIComponent(id)}` : ""}` : "/api/chat", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    if (admin) {
      if (data.conversations) setConversations(data.conversations);
      if (id) { setMessages(data.messages || []); setPerson(data.person || null); }
      else if (!selectedId && data.conversations?.[0]) setSelectedId(data.conversations[0].person.clerkId);
    } else { setMessages(data.messages || []); setPerson(data.person || null); }
    setError("");
  }, [admin, selectedId]);

  useEffect(() => { setLoading(true); load().catch((e) => setError(friendlyError(e, "load"))).finally(() => setLoading(false)); }, [load]);
  useEffect(() => { const timer = window.setInterval(() => load().catch(() => undefined), 5000); return () => window.clearInterval(timer); }, [load]);

  const filteredConversations = useMemo(() => conversations.filter((conversation) => `${conversation.person.name || ""} ${conversation.person.email || ""}`.toLowerCase().includes(search.toLowerCase())), [conversations, search]);
  const choose = (id: string) => { setSelectedId(id); setMessages([]); setPerson(null); setShowConversations(false); setLoading(true); load(id).catch((e) => setError(friendlyError(e, "load"))).finally(() => setLoading(false)); };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const recipientId = admin ? selectedId : person?.clerkId;
    if (!text.trim() || !recipientId || sending) return;
    setSending(true); setError("");
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recipientId, text }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
      setMessages((current) => [...current, data.data]); setText("");
      if (admin) load().catch(() => undefined);
    } catch (e) { setError(friendlyError(e, "send")); }
    finally { setSending(false); }
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } };

  return <div className="grid min-h-[680px] gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
    {admin && <aside className={`${showConversations ? "block" : "hidden"} rounded-2xl border border-line bg-white p-3 shadow-soft lg:block`}>
      <div className="flex items-center justify-between px-3 py-2"><div><div className="text-xs font-bold uppercase tracking-[.18em] text-brand">Inbox</div><div className="mt-1 text-sm text-muted">{conversations.length} users</div></div><button type="button" onClick={() => setShowConversations(false)} className="rounded-lg p-2 text-muted hover:bg-canvas lg:hidden" aria-label="Close conversations"><X size={17}/></button></div>
      <label className="mt-3 flex items-center gap-2 rounded-xl bg-canvas px-3 py-2.5"><Search size={16} className="text-muted"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search users" className="min-w-0 flex-1 bg-transparent text-sm outline-none"/></label>
      <div className="mt-3 max-h-[530px] space-y-1 overflow-y-auto">{filteredConversations.length ? filteredConversations.map((conversation) => <button key={conversation.person.clerkId} onClick={() => choose(conversation.person.clerkId)} className={`w-full rounded-xl p-3 text-left transition ${selectedId === conversation.person.clerkId ? "bg-mint" : "hover:bg-canvas"}`}><div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white">{initials(conversation.person)}</span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-bold">{conversation.person.name || conversation.person.email || conversation.person.clerkId}</span>{conversation.unread > 0 && <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">{conversation.unread}</span>}</span><span className="mt-1 block truncate text-xs text-muted">{conversation.latest?.text || "Start a conversation"}</span></span></div></button>) : <div className="px-3 py-10 text-center text-sm text-muted"><UserRound className="mx-auto mb-2 text-brand" size={20}/>{search ? "No users match your search." : "No users found."}</div>}</div>
    </aside>}
    <section className={`${admin && showConversations ? "hidden lg:flex" : "flex"} min-h-[680px] min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft`}>
      <header className="flex items-center gap-3 border-b border-line px-4 py-4 sm:px-6"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mint font-bold text-brand">{initials(person)}</div><div className="min-w-0 flex-1"><div className="truncate font-bold">{person?.name || (admin ? "Choose a user" : "Dream Crew admin")}</div><div className="mt-0.5 truncate text-xs text-muted">{admin ? person?.email || "Select a conversation to reply" : "Typically replies within one business day"}</div></div>{admin && <button type="button" onClick={() => setShowConversations(true)} className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-bold text-ink hover:border-brand lg:hidden"><MessageCircle size={15}/> Users <ChevronDown size={14}/></button>}</header>
      <div className="flex-1 space-y-5 overflow-y-auto bg-canvas/40 p-4 sm:p-6">{loading ? <div className="space-y-4"><div className="h-16 w-2/3 animate-pulse rounded-2xl bg-canvas"/><div className="ml-auto h-20 w-2/3 animate-pulse rounded-2xl bg-mint"/><div className="h-14 w-1/2 animate-pulse rounded-2xl bg-canvas"/></div> : messages.length ? messages.map((message) => { const mine = message.senderId !== person?.clerkId; return <div key={message._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}><div className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[72%] ${mine ? "rounded-br-md bg-brand text-white" : "rounded-bl-md border border-line bg-white text-ink"}`}><div className={`mb-1 flex items-center gap-2 text-[11px] font-bold ${mine ? "text-white/70" : "text-muted"}`}><span>{mine ? "You" : message.senderName}</span><span className="font-normal">{new Date(message.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>{mine && <Check size={13}/>}</div><div className="whitespace-pre-wrap text-sm leading-6">{message.text}</div></div></div>; }) : <div className="grid h-full min-h-[360px] place-items-center text-center"><div className="max-w-sm"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-mint text-brand"><MessageCircle size={24}/></div><h2 className="mt-4 font-bold">{admin && !selectedId ? "Choose a user to begin" : "Start the conversation"}</h2><p className="mt-2 text-sm leading-6 text-muted">{admin && !selectedId ? "Select someone from your inbox and send a thoughtful first message." : "Ask a question or share an update. Your conversation will stay here."}</p></div></div>}</div>
      {error && <div role="alert" className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 sm:mx-6"><span>{error}</span><button type="button" onClick={() => { setError(""); setLoading(true); load().catch((e) => setError(friendlyError(e, "load"))).finally(() => setLoading(false)); }} className="shrink-0 font-bold underline">Retry</button></div>}
      <form onSubmit={submit} className="border-t border-line bg-white p-3 sm:p-4"><div className="flex items-end gap-2 rounded-2xl border border-line bg-canvas p-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/10"><textarea value={text} onChange={(event) => setText(event.target.value)} onKeyDown={handleKeyDown} disabled={admin && !selectedId} placeholder={admin && !selectedId ? "Select a user first" : "Write a message…"} rows={2} className="min-h-12 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm leading-6 outline-none"/><button disabled={sending || !text.trim() || (admin && !selectedId)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-white transition hover:bg-brandDark disabled:cursor-not-allowed disabled:opacity-50" aria-label="Send message">{sending ? <LoaderCircle size={18} className="animate-spin"/> : <Send size={17}/>}</button></div><div className="px-2 pt-2 text-[11px] text-muted">Press Enter to send · Shift + Enter for a new line</div></form>
    </section>
  </div>;
}
