import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { ChatPanel } from "@/components/chat-panel";

export default async function AdminChatPage() {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "ADMIN") redirect("/dashboard");
  return <main className="container py-10"><div className="mb-8"><div className="text-sm font-bold uppercase tracking-[.18em] text-brand">ADMIN INBOX</div><h1 className="display mt-3 text-4xl font-bold">User conversations.</h1><p className="mt-2 text-muted">Reply to users and keep support moving.</p></div><ChatPanel admin /></main>;
}
