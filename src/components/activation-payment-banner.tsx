import Link from "next/link";
import { Copy, QrCode } from "lucide-react";

export const BITCOIN_ACTIVATION_ADDRESS = "bc1qfj5sg34ne0d7us60x3xcv6am2k3hl62k06vw2k";

export function ActivationPaymentBanner() {
  return <aside className="border-b border-brand/30 bg-[#173d35] text-white" aria-label="Full account activation payment">
    <div className="container flex flex-col gap-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:py-2.5">
      <div className="flex min-w-0 items-start gap-3">
        <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/20 text-brand"><QrCode size={18} /></div>
        <div className="min-w-0">
          <p className="text-sm font-bold">Full activation payment · $200</p>
          <p className="mt-0.5 text-xs leading-5 text-white/75">Pay BTC to unlock the complete freelance workspace.</p>
          <p className="mt-1 break-all font-mono text-[11px] leading-4 text-white/90">{BITCOIN_ACTIVATION_ADDRESS}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3 pl-12 sm:pl-0">
        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=bitcoin%3A${BITCOIN_ACTIVATION_ADDRESS}`} alt="QR code for the $200 Bitcoin activation payment" className="h-16 w-16 rounded-lg bg-white p-1" />
        <Link href="/pricing" className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brandDark"><Copy size={14} /> View payment</Link>
      </div>
    </div>
  </aside>;
}
