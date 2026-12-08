/** Idempotent seed entrypoint. Connect this script to MongoDB once credentials are configured. */
import { jobs } from "../src/lib/data";
console.log(`Prepared ${jobs.length} demo jobs. Production seed should upsert by stable slug.`);
