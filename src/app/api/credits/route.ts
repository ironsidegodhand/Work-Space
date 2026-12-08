import { NextResponse } from "next/server";
import { z } from "zod";

const paymentSchema = z.object({
  packageId: z.string(),
  network: z.enum(["TRC20", "ERC20", "SOL"]),
  transactionHash: z.string().min(8),
  amount: z.number().positive(),
});

export async function POST(request: Request) {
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
