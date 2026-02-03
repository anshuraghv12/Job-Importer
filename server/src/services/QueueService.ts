import { Queue, Worker, QueueOptions } from "bullmq";
import redisClient from "../config/redis";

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

const queueOptions: QueueOptions = {
  connection: {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
    password: process.env.REDIS_PASSWORD,
  },
};

export class QueueService {
  private static jobQueue: Queue | null = null;

  static getJobQueue(): Queue {
    if (!this.jobQueue) {
      this.jobQueue = new Queue("job-import", queueOptions);
    }
    return this.jobQueue;
  }

  static async addJobToQueue(jobData: JobData, priority?: number) {
    const queue = this.getJobQueue();
    return queue.add(
      "import-job",
      jobData,
      {
        priority: priority || 1,
        attempts: parseInt(process.env.MAX_RETRIES || "3", 10),
        backoff: {
          type: "exponential",
          delay: parseInt(process.env.RETRY_BACKOFF_INITIAL || "1000", 10),
        },
        removeOnComplete: true,
        removeOnFail: false,
      }
    );
  }

  static async addBatchToQueue(
    jobsData: JobData[],
    batchId: string
  ) {
    const queue = this.getJobQueue();
    const jobs = jobsData.map((jobData) => ({
      name: "import-job",
      data: { ...jobData, batchId },
    }));

    return queue.addBulk(jobs);
  }

  static async getQueueStats() {
    const queue = this.getJobQueue();
    const [counts, failedCount] = await Promise.all([
      queue.getCountsPerStatus(),
      queue.getFailedCount(),
    ]);

    return {
      waiting: counts.waiting || 0,
      active: counts.active || 0,
      completed: counts.completed || 0,
      failed: counts.failed || 0,
      delayed: counts.delayed || 0,
      paused: counts.paused || 0,
    };
  }

  static async clearQueue() {
    const queue = this.getJobQueue();
    await queue.drain();
  }

  static async closeQueue() {
    if (this.jobQueue) {
      await this.jobQueue.close();
      this.jobQueue = null;
    }
  }
}
