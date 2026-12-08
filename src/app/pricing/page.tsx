import { Check } from "lucide-react";
import Link from "next/link";

import { Badge, Button } from "@/components/ui";

const packages = [
  { name: "Explore", price: "$100", credits: "100 credits" },
  { name: "Professional", price: "$250", credits: "275 credits" },
  { name: "Studio", price: "$500", credits: "600 credits" },
];

const packageFeatures = [
  "Never expire",
  "Use on any application",
  "Secure payment review",
];

export default function PricingPage() {
  return (
    <main className="container py-16">
      <div className="mx-auto max-w-2xl text-center">
        <Badge>PRICING THAT MAKES SENSE</Badge>
        <h1 className="display mt-5 text-5xl font-bold">
          Invest in your next opportunity.
        </h1>
        <p className="mt-4 text-lg text-muted">
          Simple application credits for freelancers. No subscriptions, no hidden fees.
        </p>
        <p className="mt-3 text-sm font-semibold text-brand">
          Minimum payment: $100
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-3">
        {packages.map((item, index) => {
          const isPopular = index === 1;

          return (
            <div
              key={item.name}
              className={`rounded-3xl border bg-white p-7 ${
                isPopular ? "border-brand shadow-soft" : "border-line"
              }`}
            >
              <div className="font-bold">{item.name}</div>
              <div className="display mt-6 text-4xl font-bold">{item.price}</div>
              <div className="mt-2 text-sm font-bold text-brand">{item.credits}</div>

              <div className="my-7 space-y-3 border-t border-line pt-6 text-sm text-muted">
                {packageFeatures.map((feature) => (
                  <div key={feature} className="flex gap-2">
                    <Check size={16} className="text-brand" />
                    {feature}
                  </div>
                ))}
              </div>

              <Link href="/sign-in" className="block">
                <Button
                  variant={isPopular ? "primary" : "secondary"}
                  className="w-full"
                >
                  Explore {item.name}
                </Button>
              </Link>
            </div>
          );
        })}
      </div>
    </main>
  );
}
