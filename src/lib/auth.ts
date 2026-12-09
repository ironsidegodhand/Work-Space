import { currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";

export async function getAuthenticatedUser() {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email = clerkUser.emailAddresses[0]?.emailAddress;
  if (!email) throw new Error("Your Clerk account needs an email address.");

  if (await connectDB()) {
    return User.findOneAndUpdate(
      { clerkId: clerkUser.id },
      {
        $set: {
          email,
          name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || email,
        },
        $setOnInsert: { credits: 42, role: "TALENT" },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean();
  }

  return { clerkId: clerkUser.id, email, name: email, credits: 42, role: "TALENT" };
}
