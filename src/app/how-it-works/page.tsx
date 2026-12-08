import { Badge, SectionTitle } from "@/components/ui";

const steps = [
  [
    "01",
    "Create your profile",
    "Share what you do, what you care about, and the kind of work you want to make.",
  ],
  [
    "02",
    "Find your fit",
    "Browse real projects from teams who value expertise and thoughtful collaboration.",
  ],
  [
    "03",
    "Make it happen",
    "Work with clarity, get paid fairly, and keep building a career on your terms.",
  ],
] as const;

export default function HowItWorksPage() {
  return (
    <main className="container py-20">
      <Badge>HOW DREAM CREW BOOKINGS WORKS</Badge>
      <h1 className="display mt-5 max-w-3xl text-5xl font-bold">
        A clearer path from possibility to progress.
      </h1>

      <div className="mt-16 grid gap-5 md:grid-cols-3">
        {steps.map(([number, title, description]) => (
          <div
            key={number}
            className="rounded-2xl border border-line bg-white p-7 shadow-soft"
          >
            <div className="text-sm font-bold text-brand">{number}</div>
            <h2 className="display mt-12 text-2xl font-bold">{title}</h2>
            <p className="mt-4 leading-7 text-muted">{description}</p>
          </div>
        ))}
      </div>

      <div className="mt-20">
        <SectionTitle
          eyebrow="A DIFFERENT KIND OF MARKETPLACE"
          title="Human-first, from the first hello."
          copy="We believe the best work happens when talented people have the context, trust, and room to do their best thinking."
        />
      </div>
    </main>
  );
}
