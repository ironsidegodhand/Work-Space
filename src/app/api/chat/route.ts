import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { ADMIN_CLERK_USER_ID, isAdminUserId } from "@/lib/auth";
import { ChatMessage, User } from "@/lib/models";
import { sendChatMessageEmail } from "@/lib/email";

const schema = z.object({ recipientId: z.string().min(1), text: z.string().trim().min(1, "Write a message.").max(4000) });

function serialize(message: Record<string, unknown>) {
  return { ...message, _id: String(message._id), createdAt: message.createdAt instanceof Date ? message.createdAt.toISOString() : message.createdAt, readAt: message.readAt instanceof Date ? message.readAt.toISOString() : message.readAt };
}

async function getAdminRecipient() {
  const admin = await User.findOne({ role: "ADMIN" }, { clerkId: 1, email: 1, name: 1 }).sort({ createdAt: 1 }).lean() as { clerkId?: string; email?: string; name?: string } | null;
  return { id: admin?.clerkId || process.env.ADMIN_CLERK_USER_ID || ADMIN_CLERK_USER_ID, email: admin?.email || process.env.ADMIN_NOTIFICATION_EMAIL, name: admin?.name || "Dream Crew admin" };
}

async function getAdminIds() {
  const admins = await User.find({ role: "ADMIN" }, { clerkId: 1 }).lean() as Array<{ clerkId?: string }>;
  return [...new Set([...admins.map((admin) => admin.clerkId).filter(Boolean) as string[], process.env.ADMIN_CLERK_USER_ID, ADMIN_CLERK_USER_ID].filter(Boolean))];
}

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  try {
    await connectDB();
    const viewer = await User.findOne({ clerkId: userId }, { role: 1 }).lean() as { role?: string } | null;
    const requestedUserId = new URL(request.url).searchParams.get("userId");
    if (isAdminUserId(userId, viewer?.role)) {
      const adminIds = await getAdminIds();
      if (requestedUserId) {
        const messages = await ChatMessage.find({ $or: [{ senderId: requestedUserId, recipientId: { $in: adminIds } }, { senderId: { $in: adminIds }, recipientId: requestedUserId }] }).sort({ createdAt: 1 }).lean();
        await ChatMessage.updateMany({ senderId: requestedUserId, recipientId: { $in: adminIds }, readAt: null }, { $set: { readAt: new Date() } });
        const person = await User.findOne({ clerkId: requestedUserId }, { clerkId: 1, name: 1, email: 1 }).lean();
        return NextResponse.json({ messages: messages.map((message) => serialize(message as Record<string, unknown>)), person });
      }
      const [messages, people] = await Promise.all([
        ChatMessage.find({ $or: [{ senderId: { $in: adminIds } }, { recipientId: { $in: adminIds } }] }).sort({ createdAt: -1 }).lean(),
        User.find({ clerkId: { $ne: userId }, role: { $ne: "ADMIN" } }, { clerkId: 1, name: 1, email: 1 }).sort({ name: 1, createdAt: -1 }).lean(),
      ]);
      const conversations = people.map((person) => {
        const latest = messages.find((message) => message.senderId === person.clerkId || message.recipientId === person.clerkId);
        return { person, latest: latest ? serialize(latest as Record<string, unknown>) : null, unread: messages.filter((message) => message.senderId === person.clerkId && message.recipientId === userId && !message.readAt).length };
      });
      return NextResponse.json({ conversations });
    }
    const [admin, adminIds] = await Promise.all([getAdminRecipient(), getAdminIds()]);
    const messages = await ChatMessage.find({ $or: [{ senderId: userId, recipientId: { $in: adminIds } }, { senderId: { $in: adminIds }, recipientId: userId }] }).sort({ createdAt: 1 }).lean();
    await ChatMessage.updateMany({ senderId: { $in: adminIds }, recipientId: userId, readAt: null }, { $set: { readAt: new Date() } });
    return NextResponse.json({ messages: messages.map((message) => serialize(message as Record<string, unknown>)), person: { clerkId: admin.id, name: admin.name, email: admin.email || "" } });
  } catch (error) {
    console.error("Chat fetch failed", error);
    return NextResponse.json({ error: "Could not load messages" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid message" }, { status: 400 });
  try {
    await connectDB();
    const senderRecord = await User.findOne({ clerkId: userId }, { name: 1, email: 1, role: 1 }).lean() as { name?: string; email?: string; role?: "TALENT" | "CLIENT" | "ADMIN" } | null;
    const sender = { name: senderRecord?.name || "Member", email: senderRecord?.email || "", role: senderRecord?.role || (isAdminUserId(userId) ? "ADMIN" : "TALENT") };
    const [admin, adminIds] = await Promise.all([getAdminRecipient(), getAdminIds()]);
    const recipientId = parsed.data.recipientId;
    const senderIsAdmin = isAdminUserId(userId, sender.role);
    if (!senderIsAdmin && !adminIds.includes(recipientId)) return NextResponse.json({ error: "You can only message the administrator." }, { status: 403 });
    if (senderIsAdmin && (!(await User.exists({ clerkId: recipientId })) || recipientId === userId)) return NextResponse.json({ error: "User not found" }, { status: 404 });
    const recipient = senderIsAdmin ? await User.findOne({ clerkId: recipientId }, { email: 1, name: 1 }).lean() as { email?: string; name?: string } : admin;
    const message = await ChatMessage.create({ senderId: userId, recipientId, senderName: sender.name, senderRole: sender.role, text: parsed.data.text });
    if (recipient?.email) {
      try { await sendChatMessageEmail({ to: recipient.email, recipientName: recipient.name || "there", senderName: sender.name, text: parsed.data.text, chatUrl: senderIsAdmin ? "/dashboard/chat" : "/admin/chat" }); } catch (error) { console.error("Chat notification email failed", error); }
    }
    return NextResponse.json({ data: serialize(message.toObject() as Record<string, unknown>) }, { status: 201 });
  } catch (error) {
    console.error("Chat send failed", error);
    return NextResponse.json({ error: "Could not send message" }, { status: 500 });
  }
}
