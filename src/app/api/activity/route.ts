import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { ADMIN_CLERK_USER_ID, isAdminUserId } from "@/lib/auth";
import { ActivitySession, User } from "@/lib/models";

const actionSchema = z.object({ action: z.enum(["START", "HEARTBEAT", "STOP"]), sessionId: z.string().optional() });
const activeWindowSeconds = 120;

function serialize(session: Record<string, unknown>) {
  return {
    ...session,
    _id: String(session._id),
    startedAt: session.startedAt instanceof Date ? session.startedAt.toISOString() : session.startedAt,
    lastSeenAt: session.lastSeenAt instanceof Date ? session.lastSeenAt.toISOString() : session.lastSeenAt,
    endedAt: session.endedAt instanceof Date ? session.endedAt.toISOString() : session.endedAt,
  };
}

function secondsSince(value: Date | string | undefined, now: number) {
  if (!value) return 0;
  return Math.min(activeWindowSeconds, Math.max(0, Math.floor((now - new Date(value).getTime()) / 1000)));
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Please sign in to view activity." }, { status: 401 });
  try {
    await connectDB();
    const sessions = await ActivitySession.find({ userId }).sort({ startedAt: -1 }).limit(30).lean();
    const now = Date.now();
    const totalSeconds = sessions.reduce((total, session) => total + session.activeSeconds + (session.status === "ACTIVE" ? secondsSince(session.lastSeenAt, now) : 0), 0);
    const current = sessions.find((session) => session.status === "ACTIVE" && secondsSince(session.lastSeenAt, now) < activeWindowSeconds);
    return NextResponse.json({ totalSeconds, current: current ? serialize(current as Record<string, unknown>) : null, sessions: sessions.map((session) => serialize(session as Record<string, unknown>)) });
  } catch (error) {
    console.error("Activity fetch failed", error);
    return NextResponse.json({ error: "We couldn't load your activity right now." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Please sign in to track activity." }, { status: 401 });
  const parsed = actionSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "That activity update was invalid." }, { status: 400 });
  try {
    await connectDB();
    const now = new Date();
    if (parsed.data.action === "START") {
      await ActivitySession.updateMany({ userId, status: "ACTIVE" }, { $set: { status: "COMPLETED", endedAt: now } });
      const session = await ActivitySession.create({ userId, startedAt: now, lastSeenAt: now, activeSeconds: 0, status: "ACTIVE" });
      return NextResponse.json({ data: serialize(session.toObject() as Record<string, unknown>) }, { status: 201 });
    }
    if (!parsed.data.sessionId) return NextResponse.json({ error: "Activity session not found." }, { status: 404 });
    const session = await ActivitySession.findOne({ _id: parsed.data.sessionId, userId, status: "ACTIVE" });
    if (!session) return NextResponse.json({ error: "Activity session has ended. Please reopen the activity page." }, { status: 404 });
    const increment = secondsSince(session.lastSeenAt, now.getTime());
    session.activeSeconds += increment;
    session.lastSeenAt = now;
    if (parsed.data.action === "STOP") { session.status = "COMPLETED"; session.endedAt = now; }
    await session.save();
    return NextResponse.json({ data: serialize(session.toObject() as Record<string, unknown>) });
  } catch (error) {
    console.error("Activity update failed", error);
    return NextResponse.json({ error: "We couldn't save your activity right now." }, { status: 500 });
  }
}

export async function PUT() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Please sign in to view activity." }, { status: 401 });
  try {
    await connectDB();
    const viewer = await User.findOne({ clerkId: userId }, { role: 1 }).lean() as { role?: string } | null;
    if (!isAdminUserId(userId, viewer?.role)) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const now = Date.now();
    const sessions = await ActivitySession.aggregate([
      { $match: { startedAt: { $gte: new Date(now - 30 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: "$userId", totalSeconds: { $sum: "$activeSeconds" }, firstStartedAt: { $min: "$startedAt" }, lastSeenAt: { $max: "$lastSeenAt" }, activeSessions: { $sum: { $cond: [{ $eq: ["$status", "ACTIVE"] }, 1, 0] } } } },
      { $sort: { lastSeenAt: -1 } },
    ]);
    const ids = sessions.map((session) => session._id);
    const users = await User.find({ clerkId: { $in: ids } }, { clerkId: 1, name: 1, email: 1, role: 1 }).lean();
    const userById = new Map(users.map((user) => [user.clerkId, user]));
    return NextResponse.json({ data: sessions.map((session) => ({ ...session, user: userById.get(session._id) || { clerkId: session._id, name: "Unknown user", email: "" }, activeNow: session.activeSessions > 0 && now - new Date(session.lastSeenAt).getTime() < activeWindowSeconds * 1000 })) });
  } catch (error) {
    console.error("Admin activity fetch failed", error);
    return NextResponse.json({ error: "We couldn't load user activity right now." }, { status: 500 });
  }
}
