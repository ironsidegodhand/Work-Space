import { NextResponse } from "next/server";
import { z } from "zod";

import { getCreditPaymentLimiter } from "@/lib/redis";

const paymentSchema = z.object({
  packageId: z.string(),
  network: z.enum(["TRC20", "ERC20", "SOL"]),
  transactionHash: z.string().min(8),
  amount: z.number().positive(),
});

export async function POST(request: Request) {
  const limiter = getCreditPaymentLimiter();

  if (limiter) {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const identifier = forwardedFor?.split(",")[0]?.trim() || "unknown-client";
    const { success, reset } = await limiter.limit(identifier);

    if (!success) {
      return NextResponse.json(
        { error: "Too many payment submissions. Try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil((reset - Date.now()) / 1000)),
          },
        },
      );
    }
  }

  const body = await request.json();
  const parsed = paymentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payment submission", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  return NextResponse.json(
    {
      data: {
        ...parsed.data,
        status: "PENDING",
        message: "Payment submitted for administrator review.",
      },
    },
    { status: 201 },
  );
}
