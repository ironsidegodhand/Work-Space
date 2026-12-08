import { ArrowUpRight, Search, Star } from "lucide-react";

import { Badge } from "@/components/ui";

const talent = [
  {
    name: "Maya Chen",
    role: "Product Designer",
    location: "Singapore",
    rate: "$85/hr",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=500&q=80",
    skills: ["Product Design", "Figma"],
  },
  {
    name: "Jordan Ellis",
    role: "Full-stack Engineer",
    location: "Berlin, Germany",
    rate: "$95/hr",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80",
    skills: ["Next.js", "Node.js"],
  },
  {
    name: "Amara Okafor",
    role: "Brand Strategist",
    location: "Lagos, Nigeria",
    rate: "$70/hr",
    image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=500&q=80",
    skills: ["Branding", "Strategy"],
  },
];

export default function TalentPage() {
  return (
    <main className="container py-12">
      <Badge>THE DREAM CREW BOOKINGS NETWORK</Badge>
      <h1 className="display mt-5 text-4xl font-bold md:text-6xl">
        Meet your next
        <br />
        <span className="text-brand">great collaborator.</span>
      </h1>

      <div className="mt-8 flex max-w-xl items-center gap-3 rounded-2xl border border-line bg-white px-4 shadow-soft">
        <Search className="text-muted" size={18} />
        <input
          className="w-full py-4 outline-none"
          placeholder="Search by skill, role, or location"
        />
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {talent.map((person) => (
          <div
            key={person.name}
            className="rounded-2xl border border-line bg-white p-5 shadow-soft"
          >
            <div className="relative">
              <img
                src={person.image}
                alt={person.name}
                className="h-56 w-full rounded-xl object-cover"
              />
              <span className="absolute bottom-3 left-3 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-brand">
                Available now
              </span>
            </div>

            <div className="mt-5 flex items-start justify-between">
              <div>
                <h2 className="display text-xl font-bold">{person.name}</h2>
                <div className="mt-1 text-sm text-muted">
                  {person.role} · {person.location}
                </div>
              </div>
              <ArrowUpRight size={18} className="text-muted" />
            </div>

            <div className="mt-4 flex gap-2">
              {person.skills.map((skill) => (
                <Badge key={skill} className="bg-canvas text-muted">
                  {skill}
                </Badge>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-sm">
              <span className="flex items-center gap-1 text-muted">
                <Star size={14} fill="#f6b94a" className="text-amber" /> 5.0
              </span>
              <span className="font-bold">{person.rate}</span>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
