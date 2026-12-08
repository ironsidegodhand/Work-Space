export type Job = {
  id: string;
  title: string;
  company: string;
  category: string;
  skills: string[];
  budget: string;
  type: string;
  duration: string;
  location: string;
  image: string;
  posted: string;
  featured?: boolean;
  description: string;
};

const images = [
  "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=900&q=80",
];

const featuredJobs: Job[] = [
  {
    id: "j1",
    title: "Senior Product Designer for a climate fintech app",
    company: "Verdant Labs",
    category: "UI/UX Design",
    skills: ["Figma", "Product Design", "Prototyping"],
    budget: "$4,000–$6,000",
    type: "Fixed price",
    duration: "2–3 months",
    location: "Worldwide",
    image: images[0],
    posted: "2h ago",
    featured: true,
    description: "We are looking for a thoughtful product designer to shape the next generation of tools for climate-conscious businesses.",
  },
  {
    id: "j2",
    title: "Build a fast, accessible Next.js marketing site",
    company: "Signal House",
    category: "Web Development",
    skills: ["Next.js", "TypeScript", "Tailwind"],
    budget: "$3,500–$5,000",
    type: "Fixed price",
    duration: "1–2 months",
    location: "Americas / Europe",
    image: images[1],
    posted: "5h ago",
    featured: true,
    description: "We need a senior frontend engineer to turn our brand system into a polished marketing site with a CMS.",
  },
  {
    id: "j3",
    title: "Lifecycle email strategy and implementation",
    company: "Pebble Commerce",
    category: "Digital Marketing",
    skills: ["Lifecycle Marketing", "Klaviyo", "Copywriting"],
    budget: "$1,500–$2,500",
    type: "Fixed price",
    duration: "1 month",
    location: "Worldwide",
    image: images[2],
    posted: "1d ago",
    description: "Own our welcome, post-purchase and win-back journeys from strategy through launch.",
  },
  {
    id: "j4",
    title: "React Native mobile engineer for a wellness app",
    company: "Kinwell",
    category: "Mobile Development",
    skills: ["React Native", "Expo", "iOS"],
    budget: "$50–$75/hr",
    type: "Hourly",
    duration: "3–6 months",
    location: "Worldwide",
    image: images[1],
    posted: "1d ago",
    description: "Join a small product team building calm, delightful mobile experiences for everyday wellness.",
  },
  {
    id: "j5",
    title: "Brand identity for an independent coffee roaster",
    company: "Morrow Coffee",
    category: "Branding",
    skills: ["Brand Strategy", "Illustration", "Packaging"],
    budget: "$2,000–$3,000",
    type: "Fixed price",
    duration: "2–4 weeks",
    location: "United States",
    image: images[0],
    posted: "2d ago",
    description: "Create a warm, distinctive identity system that feels at home on shelves and in digital spaces.",
  },
  {
    id: "j6",
    title: "SEO content lead for a B2B analytics company",
    company: "Metricwise",
    category: "SEO",
    skills: ["SEO", "Content Strategy", "SaaS"],
    budget: "$35–$55/hr",
    type: "Hourly",
    duration: "1–3 months",
    location: "Worldwide",
    image: images[2],
    posted: "3d ago",
    description: "Build a research-backed editorial engine that helps operations leaders make better decisions.",
  },
];

const catalog = [
  ["Web Development", "Shopify storefront optimization", "React, Shopify"],
  ["Software Engineering", "API integration engineer for a growing SaaS", "Node.js, REST APIs"],
  ["AI & Machine Learning", "Prototype a customer support classification model", "Python, OpenAI"],
  ["Graphic Design", "Social campaign graphics for a new product launch", "Illustrator, Photoshop"],
  ["Content Writing", "Long-form editorial writer for a technology newsletter", "Writing, Research"],
  ["Video Editing", "Edit a founder story into short-form social clips", "Premiere Pro, Motion"],
  ["Virtual Assistance", "Operations assistant for a distributed team", "Notion, Operations"],
  ["Cybersecurity", "Security review for a consumer web application", "OWASP, Auditing"],
  ["Cloud Engineering", "Improve observability across AWS services", "AWS, Terraform"],
  ["Accounting", "Monthly bookkeeping for a creative studio", "QuickBooks, Xero"],
] as const;

const companies = ["Northwind", "Luma", "Cedar & Co.", "Brightline", "Common Ground"];

const generatedJobs: Job[] = Array.from({ length: 60 }, (_, index) => {
  const [category, title, skillText] = catalog[index % catalog.length];
  const company = companies[index % companies.length];

  return {
    id: `seed-${index + 1}`,
    title: `${title} — ${company}`,
    company,
    category,
    skills: skillText.split(", "),
    budget: index % 3 === 0 ? "$1,500–$3,000" : index % 3 === 1 ? "$35–$65/hr" : "$3,000–$5,500",
    type: index % 3 === 1 ? "Hourly" : "Fixed price",
    duration: index % 2 === 0 ? "1–2 months" : "2–4 weeks",
    location: index % 4 === 0 ? "United States" : "Worldwide",
    image: images[index % images.length],
    posted: `${index + 1}d ago`,
    description: `We are looking for an experienced collaborator to help ${title.toLowerCase()}. You will partner with a thoughtful team, bring strong craft, and leave the work better than you found it.`,
  };
});

export const jobs = [...featuredJobs, ...generatedJobs];

export const categories = [
  { name: "Development & IT", count: "1,284", icon: "⌘" },
  { name: "Design & Creative", count: "892", icon: "✦" },
  { name: "Sales & Marketing", count: "641", icon: "↗" },
  { name: "Writing & Translation", count: "477", icon: "Aa" },
  { name: "Finance & Accounting", count: "238", icon: "$" },
  { name: "Customer Support", count: "190", icon: "◌" },
];

export const stats = [
  { value: "24k+", label: "independent professionals" },
  { value: "8.6k", label: "projects delivered" },
  { value: "96%", label: "client satisfaction" },
];
