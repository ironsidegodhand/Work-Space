import { getAuthenticatedUser } from "@/lib/auth";
import { PayoutAddressForm } from "@/components/payout-address-form";

export async function PayoutAddressBanner() {
  const user = await getAuthenticatedUser().catch(() => null);
  if (!user || user.role === "ADMIN") return null;
  if (user.btcPayoutAddress || user.credits <= 0) return null;
  return <PayoutAddressForm />;
}
