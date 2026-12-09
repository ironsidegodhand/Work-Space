import "dotenv/config";
import mongoose from "mongoose";
import { jobs } from "../src/lib/data";
import { Job } from "../src/lib/models";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required to seed jobs.");

async function main() {
  await mongoose.connect(uri);
  await Promise.all(jobs.map((job) => Job.updateOne(
    { externalId: job.id },
    { $set: { ...job, externalId: job.id, status: "OPEN" } },
    { upsert: true },
  )));
  console.log(`Seeded ${jobs.length} jobs.`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
