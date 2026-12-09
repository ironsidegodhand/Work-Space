import { currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";

export type AuthenticatedUser = {
  clerkId: string;
  email: string;
  name: string;
  role: "TALENT" | "CLIENT" | "ADMIN";
  credits: number;
};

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
        },
        $setOnInsert: {
          credits: 42,
          role: process.env.ADMIN_CLERK_USER_ID === clerkUser.id ? "ADMIN" : "TALENT",
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean() as unknown as AuthenticatedUser;
  return user;
}
