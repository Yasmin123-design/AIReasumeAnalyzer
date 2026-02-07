import { Router, type Response } from "express";
import { JobUseCases } from "../../application/use-cases/JobUseCases.js";
import { UserUseCases } from "../../application/use-cases/UserUseCases.js";
import { MongoJobRepository } from "../../infrastructure/database/repositories/MongoJobRepository.js";
import { MongoUserRepository } from "../../infrastructure/database/repositories/MongoUserRepository.js";
import {
  authMiddleware,
  type AuthRequest,
} from "../middleware/auth.middleware.js";

import { MongoCVRepository } from "../../infrastructure/database/repositories/MongoCVRepository.js";
import { EmailNotificationService } from "../../infrastructure/services/EmailNotificationService.js";
import { MatchingServiceImpl } from "../../infrastructure/services/MatchingServiceImpl.js";
import { RedisCacheService } from "../../infrastructure/services/RedisCacheService.js";

const router = Router();
const jobRepository = new MongoJobRepository();
const userRepository = new MongoUserRepository();
const cvRepository = new MongoCVRepository();
const notificationService = new EmailNotificationService();
const cacheService = new RedisCacheService();
const matchingService = new MatchingServiceImpl(
  process.env["OPENAI_API_KEY"] || "",
  cacheService,
);

const jobUseCases = new JobUseCases(
  jobRepository,
  cvRepository,
  userRepository,
  notificationService,
  matchingService
);
const userUseCases = new UserUseCases(userRepository, jobRepository);

router.use(authMiddleware as any);

router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const job = await jobUseCases.createJob(req.body);
    res.status(201).json(job);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const jobs = await jobUseCases.getAllJobs();
    res.json(jobs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/search", async (req: AuthRequest, res: Response) => {
  try {
    const { skills, location, level } = req.query;
    const filters: { skills?: string[]; location?: string; level?: string } = {};
    if (typeof skills === "string") filters.skills = skills.split(",");
    if (typeof location === "string") filters.location = location;
    if (typeof level === "string") filters.level = level;

    const jobs = await jobUseCases.searchJobs(filters);
    res.json(jobs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/saved", async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const jobs = await userUseCases.getSavedJobs(userId);
    res.json(jobs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const job = await jobUseCases.getJobById(req.params["id"] as string);
    if (!job) return res.status(404).json({ error: "Job not found" });
    res.json(job);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", async (req: AuthRequest, res: Response) => {
  try {
    await jobUseCases.deleteJob(req.params["id"] as string);
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const updatedJob = await jobUseCases.updateJob(
      req.params["id"] as string,
      req.body,
    );
    if (!updatedJob) return res.status(404).json({ error: "Job not found" });
    res.json(updatedJob);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/:id/save", async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    await userUseCases.saveJob(userId, req.params["id"] as string);
    res.json({ message: "Job saved successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id/save", async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    await userUseCases.unsaveJob(userId, req.params["id"] as string);
    res.json({ message: "Job unsaved successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
