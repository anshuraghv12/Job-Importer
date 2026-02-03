import { Router, Request, Response } from "express";
import { Job } from "../models/Job";

const router = Router();

/**
 * GET /api/jobs - List all jobs with pagination and filtering
 */
router.get("/jobs", async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const source = req.query.source as string;
    const category = req.query.category as string;
    const searchTerm = req.query.search as string;

    const skip = (page - 1) * limit;

    // Build query
    const query: any = {};
    if (source) query.source = source;
    if (category) query.category = category;
    if (searchTerm) {
      query.$or = [
        { title: { $regex: searchTerm, $options: "i" } },
        { company: { $regex: searchTerm, $options: "i" } },
        { description: { $regex: searchTerm, $options: "i" } },
      ];
    }

    const [jobs, total] = await Promise.all([
      Job.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Job.countDocuments(query),
    ]);

    res.json({
      jobs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMsg });
  }
});

/**
 * GET /api/jobs/:id - Get job details
 */
router.get("/jobs/:id", async (req: Request, res: Response) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }

    res.json(job);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMsg });
  }
});

/**
 * GET /api/jobs/stats/categories - Get category statistics
 */
router.get("/jobs/stats/categories", async (req: Request, res: Response) => {
  try {
    const categories = await Job.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json(categories);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMsg });
  }
});

/**
 * GET /api/jobs/stats/sources - Get source statistics
 */
router.get("/jobs/stats/sources", async (req: Request, res: Response) => {
  try {
    const sources = await Job.aggregate([
      {
        $group: {
          _id: "$source",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json(sources);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMsg });
  }
});

export default router;
