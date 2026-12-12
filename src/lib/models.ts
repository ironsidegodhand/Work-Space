import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
  clerkId: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true },
  name: { type: String, default: "" },
  role: { type: String, enum: ["TALENT", "CLIENT", "ADMIN"], default: "TALENT" },
  // Credits are granted only when an administrator approves a payment.
  credits: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

const jobSchema = new Schema({
  externalId: { type: String, unique: true, sparse: true },
  title: { type: String, required: true },
  company: { type: String, required: true },
  category: { type: String, required: true, index: true },
  skills: { type: [String], default: [] },
  budget: { type: String, required: true },
  type: { type: String, required: true },
  duration: { type: String, required: true },
  location: { type: String, required: true },
  image: { type: String, required: true },
  posted: { type: String, required: true },
  featured: { type: Boolean, default: false },
  description: { type: String, required: true },
  clientId: { type: String, default: null, index: true },
  status: { type: String, enum: ["OPEN", "CLOSED"], default: "OPEN", index: true },
}, { timestamps: true });

const applicationSchema = new Schema({
  jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
  applicantId: { type: String, required: true, index: true },
  proposal: { type: String, required: true },
  status: { type: String, enum: ["PENDING", "SHORTLISTED", "REJECTED", "ACCEPTED"], default: "PENDING" },
}, { timestamps: true });
applicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true });

const paymentSchema = new Schema({
  userId: { type: String, required: true, index: true },
  packageId: { type: String, required: true },
  network: { type: String, enum: ["BTC", "TRC20", "ERC20", "SOL"], required: true },
  transactionHash: { type: String, required: true, unique: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
}, { timestamps: true });

const ledgerSchema = new Schema({
  userId: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ["PURCHASE", "APPLICATION", "ADJUSTMENT"], required: true },
  referenceId: { type: String },
  note: { type: String },
}, { timestamps: true });

const talentProfileSchema = new Schema({
  clerkId: { type: String, unique: true, sparse: true, index: true },
  name: { type: String, required: true }, role: { type: String, required: true },
  location: { type: String, required: true }, rate: { type: String, required: true },
  image: { type: String, required: true }, skills: { type: [String], default: [] },
  available: { type: Boolean, default: true }, rating: { type: Number, default: 5 },
}, { timestamps: true });

export const User = mongoose.models.User || mongoose.model("User", userSchema);
export const Job = mongoose.models.Job || mongoose.model("Job", jobSchema);
export const Application = mongoose.models.Application || mongoose.model("Application", applicationSchema);
export const Payment = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
export const CreditLedger = mongoose.models.CreditLedger || mongoose.model("CreditLedger", ledgerSchema);
export const TalentProfile = mongoose.models.TalentProfile || mongoose.model("TalentProfile", talentProfileSchema);
