import { Router, Request, Response } from "express";
import { JobFetcherService } from "../services/JobFetcherService";
import { QueueService } from "../services/QueueService";
import { JobImportService } from "../services/JobImportService";
import { ImportLog } from "../models/ImportLog";

const router = Router();

interface SSEClient {
  res: Response;
  jobId: string;
}

const sseClients: Map<string, Response> = new Map();

/**
 * POST /api/import/start - Start import process
 * Fetches jobs from external APIs and queues them
 */
router.post("/import/start", async (req: Request, res: Response) => {
  try {
    const startTime = Date.now();
    const sources = req.body.sources || ["jobicy", "higheredjobs"];

    // Create import log entry
    const importId = require("uuid").v4();
    const importLog = await ImportLog.create({
      importId,
      source: sources.join(","),
      status: "in-progress",
      totalFetched: 0,
      totalImported: 0,
      newJobs: 0,
      updatedJobs: 0,
      failedJobs: 0,
      failureDetails: [],
    });

    res.json({
      success: true,
      importId,
      message: "Import process started",
    });

    // Process asynchronously
    (async () => {
      try {
        let totalFetched = 0;
        let totalQueued = 0;
        const failureDetails: Array<{
          externalId: string;
          reason: string;
          error: string;
        }> = [];

        // Fetch jobs from APIs
        const results = await JobFetcherService.fetchAllJobs();

        for (const result of results) {
          if (!sources.includes(result.source)) continue;

          for (const job of result.jobs) {
            try {
              totalFetched++;
              await QueueService.addJobToQueue(job);
              totalQueued++;
            } catch (error) {
              const errorMsg = error instanceof Error ? error.message : "Unknown error";
              failureDetails.push({
                externalId: job.externalId,
                reason: "Queue failed",
                error: errorMsg,
              });
            }
          }

          // Broadcast progress via SSE
          broadcastToClients({
            type: "progress",
            importId,
            status: "queuing",
            totalFetched: result.jobs.length,
            source: result.source,
          });
        }

        // Update import log
        const duration = Date.now() - startTime;
        await ImportLog.updateOne(
          { importId },
          {
            status: "completed",
            totalFetched,
            totalImported: totalQueued,
            duration,
            failureDetails,
          }
        );

        // Broadcast completion
        broadcastToClients({
          type: "complete",
          importId,
          status: "completed",
          totalFetched,
          totalQueued,
          duration,
        });
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : "Unknown error";
        await ImportLog.updateOne(
          { importId },
          {
            status: "failed",
            error: errorMsg,
          }
        );

        broadcastToClients({
          type: "error",
          importId,
          error: errorMsg,
        });
      }
    })();
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMsg });
  }
});

/**
 * GET /api/import/history - Get import history with pagination
 */
router.get("/import/history", async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const source = req.query.source as string;

    const result = await JobImportService.getImportHistory(page, limit, source);

    res.json(result);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMsg });
  }
});

/**
 * GET /api/import/stats - Get import statistics
 */
router.get("/import/stats", async (req: Request, res: Response) => {
  try {
    const jobStats = await JobImportService.getJobStats();
    const queueStats = await QueueService.getQueueStats();

    res.json({
      jobs: jobStats,
      queue: queueStats,
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMsg });
  }
});

/**
 * GET /api/import/sse - Server-Sent Events endpoint for real-time updates
 */
router.get("/import/sse", (req: Request, res: Response) => {
  const clientId = require("uuid").v4();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // Send initial connection message
  res.write(`data: ${JSON.stringify({ type: "connected", clientId })}\n\n`);

  sseClients.set(clientId, res);

  // Handle client disconnect
  req.on("close", () => {
    sseClients.delete(clientId);
    res.end();
  });
});

/**
 * GET /api/import/log/:importId - Get specific import log details
 */
router.get("/import/log/:importId", async (req: Request, res: Response) => {
  try {
    const importLog = await ImportLog.findOne({ importId: req.params.importId });

    if (!importLog) {
      return res.status(404).json({ error: "Import log not found" });
    }

    res.json(importLog);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMsg });
  }
});

// Helper function to broadcast to all SSE clients
function broadcastToClients(data: any) {
  sseClients.forEach((res) => {
    try {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    } catch (error) {
      console.error("Error sending SSE message:", error);
    }
  });
}

export default router;
