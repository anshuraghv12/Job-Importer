import mongoose, { Schema, Document } from "mongoose";

export interface IFailedJob {
  externalId: string;
  reason: string;
  error: string;
}

export interface IImportLog extends Document {
  importId: string;
  source: string;
  timestamp: Date;
  totalFetched: number;
  totalImported: number;
  newJobs: number;
  updatedJobs: number;
  failedJobs: number;
  failureDetails: IFailedJob[];
  status: "pending" | "in-progress" | "completed" | "failed";
  duration?: number; // in milliseconds
  error?: string;
}

const importLogSchema = new Schema<IImportLog>(
  {
    importId: { type: String, required: true, unique: true, index: true },
    source: { type: String, required: true, index: true },
    timestamp: { type: Date, default: Date.now, index: true },
    totalFetched: { type: Number, default: 0 },
    totalImported: { type: Number, default: 0 },
    newJobs: { type: Number, default: 0 },
    updatedJobs: { type: Number, default: 0 },
    failedJobs: { type: Number, default: 0 },
    failureDetails: [
      {
        externalId: String,
        reason: String,
        error: String,
      },
    ],
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "failed"],
      default: "pending",
      index: true,
    },
    duration: Number,
    error: String,
  },
  { timestamps: true }
);

export const ImportLog = mongoose.model<IImportLog>(
  "ImportLog",
  importLogSchema
);
