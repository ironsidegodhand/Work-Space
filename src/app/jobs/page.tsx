"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";

import { JobCard } from "@/components/job-card";
import { Badge } from "@/components/ui";
import { marketplaceCategories, type Job } from "@/lib/data";

export default function JobsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [type, setType] = useState("All project types");
  const [experience, setExperience] = useState("All experience levels");
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    fetch("/api/jobs").then((response) => response.ok ? response.json() : null).then((result) => {
      if (result?.data) setJobs(result.data);
    }).catch(() => undefined);
  }, []);

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.toLowerCase();

    return jobs.filter((job) => {
      const searchableText = `${job.title} ${job.company} ${job.skills.join(" ")}`;
      const matchesQuery =
        !normalizedQuery || searchableText.toLowerCase().includes(normalizedQuery);
      const matchesCategory =
        category === "All categories" || job.category === category;
      const matchesType = type === "All project types" || job.type === type;
      const matchesExperience = experience === "All experience levels" || job.experienceLevel === experience;

      return matchesQuery && matchesCategory && matchesType && matchesExperience;
    });
  }, [category, experience, query, type, jobs]);

  const jobCategories = [...new Set(jobs.map((job) => job.category))];

  return (
    <main className="container py-12">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <Badge>OPEN OPPORTUNITIES</Badge>
          <h1 className="display mt-4 text-4xl font-bold md:text-5xl">
            Find work that fits.
          </h1>
          <p className="mt-3 text-muted">
            Explore thoughtful projects from teams doing meaningful things.
          </p>
        </div>

        <div className="text-sm text-muted">
          Showing <span className="font-bold text-ink">{filteredJobs.length}</span>{" "}
          opportunities
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 shadow-soft md:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-xl bg-canvas px-4">
          <Search size={18} className="text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search jobs, skills, or companies"
            className="w-full bg-transparent py-3 text-sm outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="rounded-xl border-0 bg-canvas px-4 py-3 text-sm outline-none"
        >
          <option>All categories</option>
          {marketplaceCategories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select value={type} onChange={(event) => setType(event.target.value)} className="rounded-xl border-0 bg-canvas px-4 py-3 text-sm outline-none"><option>All project types</option><option>Fixed price</option><option>Hourly</option><option>Ongoing</option></select>
        <select value={experience} onChange={(event) => setExperience(event.target.value)} className="rounded-xl border-0 bg-canvas px-4 py-3 text-sm outline-none"><option>All experience levels</option><option>Intermediate to expert</option><option>Expert</option></select>
      </div>

      <div className="mt-8 flex items-center gap-2 text-sm text-muted"><SlidersHorizontal size={16} className="text-brand" /> Browse by category, engagement type, budget, and experience level.</div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredJobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </main>
  );
}
