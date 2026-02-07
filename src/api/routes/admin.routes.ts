import { Router, type Response } from "express";
import { AdminUseCases } from "../../application/use-cases/AdminUseCases.js";
import { MongoUserRepository } from "../../infrastructure/database/repositories/MongoUserRepository.js";
import { MongoJobRepository } from "../../infrastructure/database/repositories/MongoJobRepository.js";
import { MongoCVRepository } from "../../infrastructure/database/repositories/MongoCVRepository.js";
import { MongoApplicationRepository } from "../../infrastructure/database/repositories/MongoApplicationRepository.js";
import {
  authMiddleware,
  type AuthRequest,
} from "../middleware/auth.middleware.js";
import { adminMiddleware } from "../middleware/admin.middleware.js";

const router = Router();

const userRepository = new MongoUserRepository();
const jobRepository = new MongoJobRepository();
const cvRepository = new MongoCVRepository();
const applicationRepository = new MongoApplicationRepository();

const adminUseCases = new AdminUseCases(
  userRepository,
  jobRepository,
  cvRepository,
  applicationRepository,
);

router.use(authMiddleware as any);
router.use(adminMiddleware as any);

router.get("/users", async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query["page"] as string) || 1;
    const limit = parseInt(req.query["limit"] as string) || 10;

    const result = await adminUseCases.getAllUsers({ page, limit });
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/users/:id", async (req: AuthRequest, res: Response) => {
  try {
    const user = await adminUseCases.getUserById(req.params["id"] as string);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/users/:id", async (req: AuthRequest, res: Response) => {
  try {
    const user = await adminUseCases.updateUser(
      req.params["id"] as string,
      req.body,
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/users/:id", async (req: AuthRequest, res: Response) => {
  try {
    await adminUseCases.deleteUser(req.params["id"] as string);
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/users/:id/role", async (req: AuthRequest, res: Response) => {
  try {
    const { role } = req.body;
    if (!role || !["user", "admin"].includes(role)) {
      return res
        .status(400)
        .json({ error: "Invalid role. Must be 'user' or 'admin'" });
    }

    const user = await adminUseCases.updateUserRole(
      req.params["id"] as string,
      role,
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/jobs", async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query["page"] as string) || 1;
    const limit = parseInt(req.query["limit"] as string) || 10;

    const result = await adminUseCases.getAllJobs({ page, limit });
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/jobs/:id", async (req: AuthRequest, res: Response) => {
  try {
    await adminUseCases.deleteJob(req.params["id"] as string);
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/jobs/stats", async (req: AuthRequest, res: Response) => {
  try {
    const stats = await adminUseCases.getJobStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/cvs", async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query["page"] as string) || 1;
    const limit = parseInt(req.query["limit"] as string) || 10;

    const result = await adminUseCases.getAllCVs({ page, limit });
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/cvs/:id", async (req: AuthRequest, res: Response) => {
  try {
    const cv = await adminUseCases.getCVById(req.params["id"] as string);
    if (!cv) return res.status(404).json({ error: "CV not found" });
    res.json(cv);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/cvs/:id", async (req: AuthRequest, res: Response) => {
  try {
    await adminUseCases.deleteCV(req.params["id"] as string);
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/applications", async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query["page"] as string) || 1;
    const limit = parseInt(req.query["limit"] as string) || 10;

    const result = await adminUseCases.getAllApplications({ page, limit });
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/applications/:id", async (req: AuthRequest, res: Response) => {
  try {
    const application = await adminUseCases.getApplicationById(
      req.params["id"] as string,
    );
    if (!application)
      return res.status(404).json({ error: "Application not found" });
    res.json(application);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put(
  "/applications/:id/status",
  async (req: AuthRequest, res: Response) => {
    try {
      const { status } = req.body;
      if (!status || !["applied", "interview", "rejected"].includes(status)) {
        return res.status(400).json({
          error:
            "Invalid status. Must be 'applied', 'interview', or 'rejected'",
        });
      }

      const application = await adminUseCases.updateApplicationStatus(
        req.params["id"] as string,
        status,
      );
      if (!application)
        return res.status(404).json({ error: "Application not found" });
      res.json(application);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  },
);

router.delete("/applications/:id", async (req: AuthRequest, res: Response) => {
  try {
    await adminUseCases.deleteApplication(req.params["id"] as string);
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/dashboard/stats", async (req: AuthRequest, res: Response) => {
  try {
    const stats = await adminUseCases.getDashboardStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/dashboard/analytics", async (req: AuthRequest, res: Response) => {
  try {
    const analytics = await adminUseCases.getAnalytics();
    res.json(analytics);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get(
  "/dashboard/recent-activities",
  async (req: AuthRequest, res: Response) => {
    try {
      const limit = parseInt(req.query["limit"] as string) || 20;
      const activities = await adminUseCases.getRecentActivities(limit);
      res.json(activities);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },
);

export default router;
