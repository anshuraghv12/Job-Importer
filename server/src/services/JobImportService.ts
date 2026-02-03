import { Job, IJob } from "../models/Job";
import { ImportLog } from "../models/ImportLog";
import { v4 as uuidv4 } from "uuid";

export interface JobImportResult {
  externalId: string;
  isNew: boolean;
  updated: boolean;
  error?: string;
}

interface JobData {
  externalId: string;
  title: string;
  description: string;
  category?: string;
  jobType?: string;
  location?: string;
  company: string;
  salary?: string;
  postedDate?: Date;
  url?: string;
  source: string;
  externalHash: string;
}

export class JobImportService {
  static async upsertJob(jobData: JobData): Promise<JobImportResult> {
    try {
      const { externalId, source, externalHash, ...jobFields } = jobData;

      // Try to find existing job
      const existingJob = await Job.findOne({ externalId, source });

      if (existingJob) {
        // Check if content changed
        if (existingJob.externalHash !== externalHash) {
          // Update the job
          await Job.updateOne(
            { externalId, source },
            {
              ...jobFields,
              externalHash,
              lastUpdated: new Date(),
            }
          );
          return {
            externalId,
            isNew: false,
            updated: true,
          };
        }
        // No changes needed
        return {
          externalId,
          isNew: false,
          updated: false,
        };
      } else {
        // Create new job
        await Job.create({
          externalId,
          source,
          externalHash,
          ...jobFields,
          lastUpdated: new Date(),
        });
        return {
          externalId,
          isNew: true,
          updated: false,
        };
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return {
        externalId: jobData.externalId,
        isNew: false,
        updated: false,
        error: errorMessage,
      };
    }
  }

  static async bulkUpsertJobs(jobsData: JobData[]): Promise<{
    results: JobImportResult[];
    stats: {
      total: number;
      new: number;
      updated: number;
      failed: number;
    };
  }> {
    const results: JobImportResult[] = [];
    let newCount = 0;
    let updatedCount = 0;
    let failedCount = 0;

    for (const jobData of jobsData) {
      const result = await this.upsertJob(jobData);
      results.push(result);

      if (result.error) {
        failedCount++;
      } else if (result.isNew) {
        newCount++;
      } else if (result.updated) {
        updatedCount++;
      }
    }

    return {
      results,
      stats: {
        total: jobsData.length,
        new: newCount,
        updated: updatedCount,
        failed: failedCount,
      },
    };
  }

  static async createImportLog(
    source: string,
    stats: {
      totalFetched: number;
      totalImported: number;
      newJobs: number;
      updatedJobs: number;
      failedJobs: number;
      failureDetails: Array<{ externalId: string; reason: string; error: string }>;
    }
  ) {
    const importId = uuidv4();
    const importLog = await ImportLog.create({
      importId,
      source,
      timestamp: new Date(),
      totalFetched: stats.totalFetched,
      totalImported: stats.totalImported,
      newJobs: stats.newJobs,
      updatedJobs: stats.updatedJobs,
      failedJobs: stats.failedJobs,
      failureDetails: stats.failureDetails,
      status: "completed",
    });

    return importLog;
  }

  static async getImportHistory(
    page: number = 1,
    limit: number = 20,
    source?: string
  ) {
    const skip = (page - 1) * limit;
    const query = source ? { source } : {};

    const [logs, total] = await Promise.all([
      ImportLog.find(query).sort({ timestamp: -1 }).skip(skip).limit(limit),
      ImportLog.countDocuments(query),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async getJobStats() {
    const totalJobs = await Job.countDocuments();
    const jobsBySources = await Job.aggregate([
      {
        $group: {
          _id: "$source",
          count: { $sum: 1 },
        },
      },
    ]);

    return {
      total: totalJobs,
      bySource: jobsBySources.reduce(
        (acc, item) => {
          acc[item._id] = item.count;
          return acc;
        },
        {} as Record<string, number>
      ),
    };
  }
}
