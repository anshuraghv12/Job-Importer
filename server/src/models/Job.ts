import mongoose, { Schema, Document } from "mongoose";

export interface IJob extends Document {
  externalId: string;
  title: string;
  description: string;
  category: string;
  jobType: string;
  location?: string;
  company: string;
  salary?: string;
  postedDate?: Date;
  url?: string;
  source: string; // jobicy, higheredjobs, etc.
  externalHash: string; // For detecting changes
  lastUpdated: Date;
  createdAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    externalId: { type: String, required: true, index: true },
    title: { type: String, required: true, index: true },
    description: { type: String, required: true },
    category: { type: String, index: true },
    jobType: { type: String },
    location: String,
    company: { type: String, index: true },
    salary: String,
    postedDate: Date,
    url: String,
    source: { type: String, required: true, index: true },
    externalHash: { type: String, required: true, index: true },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Compound unique index for external ID and source
jobSchema.index({ externalId: 1, source: 1 }, { unique: true });

export const Job = mongoose.model<IJob>("Job", jobSchema);
