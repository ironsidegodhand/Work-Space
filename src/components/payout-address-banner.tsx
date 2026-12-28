import { getAuthenticatedUser } from "@/lib/auth";
import { PayoutAddressComplete, PayoutAddressForm } from "@/components/payout-address-form";

export async function PayoutAddressBanner() {
  const user = await getAuthenticatedUser().catch(() => null);
  if (!user || user.role === "ADMIN") return null;
  if (user.btcPayoutAddress) return <PayoutAddressComplete />;
  if (user.credits <= 0) return null;
  return <PayoutAddressForm />;
}
