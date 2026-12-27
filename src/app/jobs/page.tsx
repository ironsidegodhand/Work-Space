"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";

import { JobCard } from "@/components/job-card";
import { Badge } from "@/components/ui";
import type { Job } from "@/lib/data";

type SearchMeta = {
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

type SearchResponse = {
  data: Job[];
  meta: SearchMeta;
  filters: { categories: string[]; types: string[]; experiences: string[] };
};

const emptyMeta: SearchMeta = { total: 0, page: 1, pageSize: 12, pageCount: 0, hasNextPage: false, hasPreviousPage: false };

export default function JobsPage() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [experience, setExperience] = useState("");
  const [page, setPage] = useState(1);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [meta, setMeta] = useState<SearchMeta>(emptyMeta);
  const [filters, setFilters] = useState<SearchResponse["filters"]>({ categories: [], types: [], experiences: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page), pageSize: "12" });
      if (query.trim()) params.set("q", query.trim());
      if (location.trim()) params.set("location", location.trim());
      if (category) params.set("category", category);
      if (type) params.set("type", type);
      if (experience) params.set("experience", experience);

      try {
        const response = await fetch(`/api/jobs?${params.toString()}`, { signal: controller.signal, cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not load jobs.");
        const data = result as SearchResponse;
        setJobs(data.data);
        setMeta(data.meta);
        setFilters(data.filters);
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === "AbortError") return;
        setJobs([]);
        setMeta(emptyMeta);
        setError(requestError instanceof Error ? requestError.message : "Could not load jobs.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [category, experience, location, page, query, type]);

  function clearFilters() {
    setQuery("");
    setLocation("");
    setCategory("");
    setType("");
    setExperience("");
    setPage(1);
  }

  const hasFilters = Boolean(query || location || category || type || experience);

  return <main className="container py-12">
    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div>
        <Badge>OPEN OPPORTUNITIES</Badge>
        <h1 className="display mt-4 text-4xl font-bold md:text-5xl">Find work that fits.</h1>
        <p className="mt-3 text-muted">Explore thoughtful projects from teams doing meaningful things.</p>
      </div>
      <div className="text-sm text-muted">Showing <span className="font-bold text-ink">{meta.total}</span> opportunities</div>
    </div>

    <div className="mt-10 rounded-2xl border border-line bg-white p-3 shadow-soft">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-xl bg-canvas px-4">
          <Search size={18} className="shrink-0 text-muted" />
          <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search jobs, skills, companies, or descriptions" className="w-full bg-transparent py-3 text-sm outline-none" />
        </div>
        <div className="flex flex-1 items-center gap-3 rounded-xl bg-canvas px-4 lg:max-w-xs">
          <input value={location} onChange={(event) => { setLocation(event.target.value); setPage(1); }} placeholder="Filter by location" className="w-full bg-transparent py-3 text-sm outline-none" />
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="rounded-xl border-0 bg-canvas px-4 py-3 text-sm outline-none"><option value="">All categories</option>{filters.categories.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <select value={type} onChange={(event) => { setType(event.target.value); setPage(1); }} className="rounded-xl border-0 bg-canvas px-4 py-3 text-sm outline-none"><option value="">All project types</option>{filters.types.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <select value={experience} onChange={(event) => { setExperience(event.target.value); setPage(1); }} className="rounded-xl border-0 bg-canvas px-4 py-3 text-sm outline-none"><option value="">All experience levels</option>{filters.experiences.map((item) => <option key={item} value={item}>{item}</option>)}</select>
      </div>
    </div>

    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-sm text-muted"><div className="flex items-center gap-2"><SlidersHorizontal size={16} className="text-brand" /> Search results update from the live job database.</div>{hasFilters && <button type="button" onClick={clearFilters} className="font-bold text-brand hover:text-brandDark">Clear filters</button>}</div>

    {error ? <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700" role="alert">{error}</div> : loading ? <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-64 animate-pulse rounded-2xl bg-canvas" />)}</div> : jobs.length ? <>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{jobs.map((job) => <JobCard key={job.id} job={job} />)}</div>
      <div className="mt-8 flex items-center justify-center gap-4 text-sm"><button type="button" disabled={!meta.hasPreviousPage} onClick={() => setPage((current) => current - 1)} className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft size={16}/> Previous</button><span className="text-muted">Page {meta.page} of {meta.pageCount}</span><button type="button" disabled={!meta.hasNextPage} onClick={() => setPage((current) => current + 1)} className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40">Next <ChevronRight size={16}/></button></div>
    </> : <div className="mt-8 rounded-2xl border border-dashed border-line p-12 text-center"><h2 className="font-bold">No matching jobs</h2><p className="mt-2 text-sm text-muted">Try a different keyword or remove one of your filters.</p>{hasFilters && <button type="button" onClick={clearFilters} className="mt-4 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white">Clear filters</button>}</div>}
  </main>;
}
