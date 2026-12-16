import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { ChatPanel } from "@/components/chat-panel";

export default async function ChatPage() {
  const user = await getAuthenticatedUser().catch(() => null);
  if (!user) redirect("/sign-in?redirect_url=/dashboard/chat");
  return <main className="container py-10"><div className="mb-8"><div className="text-sm font-bold uppercase tracking-[.18em] text-brand">DIRECT SUPPORT</div><h1 className="display mt-3 text-4xl font-bold">Chat with the admin team.</h1><p className="mt-2 text-muted">Ask questions, share updates, and keep everything in one place.</p></div><ChatPanel /></main>;
}
