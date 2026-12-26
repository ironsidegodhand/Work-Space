import { currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { CreditLedger, User } from "@/lib/models";

export type AuthenticatedUser = {
  clerkId: string;
  email: string;
  name: string;
  role: "TALENT" | "CLIENT" | "ADMIN";
  credits: number;
  btcPayoutAddress?: string;
};

export const ADMIN_CLERK_USER_ID = "user_3NEY5Ebn02gmme6C3T0DjkEnGlF";

export function isAdminUserId(clerkId: string, role?: string) {
  return role === "ADMIN" || clerkId === ADMIN_CLERK_USER_ID || clerkId === process.env.ADMIN_CLERK_USER_ID;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email = clerkUser.emailAddresses[0]?.emailAddress;
  if (!email) throw new Error("Your Clerk account needs an email address.");

  await connectDB();
  const user = await User.findOneAndUpdate(
      { clerkId: clerkUser.id },
      {
        $set: {
          email,
          name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || email,
          ...(isAdminUserId(clerkUser.id) ? { role: "ADMIN" } : {}),
        },
        $setOnInsert: {
          credits: 0,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean() as unknown as AuthenticatedUser;
  const [balance] = await CreditLedger.aggregate([
    { $match: { userId: clerkUser.id } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  const realCredits = Math.max(0, balance?.total ?? 0);
  if (user.credits !== realCredits) {
    user.credits = realCredits;
    await User.updateOne({ clerkId: clerkUser.id }, { $set: { credits: realCredits } });
  }
  return user;
}
