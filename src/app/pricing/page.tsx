import { Badge } from "@/components/ui";
import { PricingPaymentGate } from "@/components/pricing-payment-gate";

const packages = [
  { name: "Explore", price: "$100", amount: 100, credits: "100 credits" },
  { name: "Professional", price: "$250", amount: 250, credits: "275 credits" },
  { name: "Studio", price: "$500", amount: 500, credits: "600 credits" },
];

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ jobId?: string }> }) {
  const { jobId } = await searchParams;
  return <main className="container py-16"><div className="mx-auto max-w-2xl text-center"><Badge>PRICING THAT MAKES SENSE</Badge><h1 className="display mt-5 text-5xl font-bold">Invest in your next opportunity.</h1><p className="mt-4 text-lg text-muted">Simple application credits for freelancers. No subscriptions, no hidden fees.</p><p className="mt-3 text-sm font-semibold text-brand">Minimum payment: $100 · Bitcoin accepted</p></div><PricingPaymentGate plans={packages} jobId={jobId}/></main>;
}
