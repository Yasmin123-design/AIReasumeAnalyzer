import { Router, type Response } from "express";
import { ApplicationUseCases } from "../../application/use-cases/ApplicationUseCases.js";
import { MongoApplicationRepository } from "../../infrastructure/database/repositories/MongoApplicationRepository.js";
import {
  authMiddleware,
  type AuthRequest,
} from "../middleware/auth.middleware.js";

const router = Router();
const applicationRepository = new MongoApplicationRepository();
const applicationUseCases = new ApplicationUseCases(applicationRepository);

router.use(authMiddleware as any);

router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { jobId, cvId } = req.body;
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ error: "User unauthorized" });
    if (!jobId || !cvId) return res.status(400).json({ error: "jobId and cvId are required" });

    const application = await applicationUseCases.applyToJob(userId, jobId, cvId);
    res.status(201).json(application);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/me", async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "User unauthorized" });

    const applications = await applicationUseCases.getUserApplications(userId);
    res.json(applications);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
