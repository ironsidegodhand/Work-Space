import "dotenv/config";
import mongoose from "mongoose";
import { jobs } from "../src/lib/data";
import { Job, TalentProfile } from "../src/lib/models";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required to seed jobs.");

const talent = [
  { name: "Maya Chen", role: "Product Designer", location: "Singapore", rate: "$85/hr", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=500&q=80", skills: ["Product Design", "Figma"] },
  { name: "Jordan Ellis", role: "Full-stack Engineer", location: "Berlin, Germany", rate: "$95/hr", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80", skills: ["Next.js", "Node.js"] },
  { name: "Amara Okafor", role: "Brand Strategist", location: "Sydney, Australia", rate: "$70/hr", image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=500&q=80", skills: ["Branding", "Strategy"] },
];

async function main() {
  await mongoose.connect(uri);
  await Promise.all(jobs.map((job) => Job.updateOne(
    { externalId: job.id },
    { $set: { ...job, externalId: job.id, status: "OPEN" } },
    { upsert: true },
  )));
  await Promise.all(talent.map((profile) => TalentProfile.updateOne(
    { name: profile.name }, { $set: profile }, { upsert: true },
  )));
  console.log(`Seeded ${jobs.length} jobs and ${talent.length} talent profiles.`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
