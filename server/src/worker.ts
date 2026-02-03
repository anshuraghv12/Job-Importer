import "dotenv/config";
import { Worker } from "bullmq";
import connectDB from "./config/database";
import { connectRedis } from "./config/redis";
import { JobImportService } from "./services/JobImportService";

const workerOptions = {
  connection: {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
    password: process.env.REDIS_PASSWORD,
  },
  concurrency: parseInt(process.env.QUEUE_CONCURRENCY || "5", 10),
};

const worker = new Worker("job-import", processJobImportJob, workerOptions);

async function processJobImportJob(job: any) {
  console.log(`[Worker] Processing job: ${job.id}`);

  try {
    const jobData = job.data;

    // Import the job using the service
    const result = await JobImportService.upsertJob(jobData);

    if (result.error) {
      console.error(`[Worker] Job ${job.id} failed: ${result.error}`);
      throw new Error(result.error);
    }

    console.log(`[Worker] Job ${job.id} completed successfully`);
    return {
      success: true,
      isNew: result.isNew,
      updated: result.updated,
      externalId: result.externalId,
    };
  } catch (error) {
    console.error(`[Worker] Job ${job.id} error:`, error);
    throw error;
  }
}

// Event handlers
worker.on("completed", (job) => {
  console.log(`[Worker Event] Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`[Worker Event] Job ${job?.id} failed:`, err?.message);
});

worker.on("error", (err) => {
  console.error(`[Worker Error]`, err);
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("[Worker] SIGTERM received, closing worker...");
  await worker.close();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("[Worker] SIGINT received, closing worker...");
  await worker.close();
  process.exit(0);
});

// Initialize
async function start() {
  try {
    await connectDB();
    await connectRedis();
    console.log("[Worker] Started and listening for jobs");
  } catch (error) {
    console.error("[Worker] Startup error:", error);
    process.exit(1);
  }
}

start();
