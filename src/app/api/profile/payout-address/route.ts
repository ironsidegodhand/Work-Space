import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";

const btcAddress = /^(bc1[a-z0-9]{11,87}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/;
const schema = z.object({
  btcPayoutAddress: z.string().trim().min(1, "Enter a Bitcoin address.").max(120).regex(btcAddress, "Enter a valid Bitcoin mainnet address."),
});

export async function PUT(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!(await connectDB())) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Enter a valid Bitcoin address." }, { status: 400 });

  const user = await User.findOneAndUpdate(
    { clerkId: userId },
    { $set: { btcPayoutAddress: parsed.data.btcPayoutAddress } },
    { new: true, projection: { btcPayoutAddress: 1 } },
  ).lean() as { btcPayoutAddress?: string } | null;
  if (!user) return NextResponse.json({ error: "User profile not found." }, { status: 404 });

  return NextResponse.json({ btcPayoutAddress: user.btcPayoutAddress || "" });
}
