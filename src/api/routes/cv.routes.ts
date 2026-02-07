import { Router, type Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { CVUseCases } from "../../application/use-cases/CVUseCases.js";
import { MongoCVRepository } from "../../infrastructure/database/repositories/MongoCVRepository.js";
import { MongoJobRepository } from "../../infrastructure/database/repositories/MongoJobRepository.js";
import { ParsingServiceImpl } from "../../infrastructure/services/ParsingServiceImpl.js";
import { MatchingServiceImpl } from "../../infrastructure/services/MatchingServiceImpl.js";
import { RedisCacheService } from "../../infrastructure/services/RedisCacheService.js";
import {
  authMiddleware,
  type AuthRequest,
} from "../middleware/auth.middleware.js";

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

const cvRepository = new MongoCVRepository();
const jobRepository = new MongoJobRepository();

const apiKey = process.env["OPENAI_API_KEY"] || "";
if (!apiKey || apiKey === "your_openai_api_key_here") {
  console.warn("WARNING: OpenAI API Key is missing or using placeholder in cv.routes.ts");
}

const parsingService = new ParsingServiceImpl(apiKey);
const cacheService = new RedisCacheService();
const matchingService = new MatchingServiceImpl(apiKey, cacheService);

const cvUseCases = new CVUseCases(
  cvRepository,
  parsingService,
  matchingService,
  jobRepository,
);

router.use(authMiddleware as any);

router.post(
  "/upload",
  upload.single("cv"),
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No file uploaded" });

      const userId = req.user?.id;
      if (!userId)
        return res.status(401).json({ error: "User ID not found in token" });

      const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

      const fileBuffer = fs.readFileSync(req.file.path);

      const cv = await cvUseCases.uploadAndParseCV(
        userId,
        fileBuffer,
        req.file.mimetype,
        fileUrl,
      );

      res.status(201).json(cv);
    } catch (error: any) {
      console.error("Upload error:", error);
      res.status(500).json({ error: error.message });
    }
  },
);

router.get("/user/me", async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId)
      return res.status(401).json({ error: "User ID not found in token" });

    const cvs = await cvUseCases.getMyCVs(userId);
    res.json(cvs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const cv = await cvUseCases.getById(req.params["id"] as string);
    if (!cv) return res.status(404).json({ error: "CV not found" });
    res.json(cv);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id/matches", async (req: AuthRequest, res: Response) => {
  try {
    const matches = await cvUseCases.getMatches(req.params["id"] as string);
    res.json(matches);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post(
  "/:id/generate-cover-letter",
  async (req: AuthRequest, res: Response) => {
    try {
      const { jobId } = req.body;
      if (!jobId) return res.status(400).json({ error: "jobId is required" });

      const coverLetter = await cvUseCases.generateCoverLetter(
        req.params["id"] as string,
        jobId,
      );
      res.json({ coverLetter });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },
);

router.get("/:id/feedback/:jobId", async (req: AuthRequest, res: Response) => {
  try {
    const feedback = await cvUseCases.getCVFeedback(
      req.params["id"] as string,
      req.params["jobId"] as string,
    );
    res.json(feedback);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get(
  "/:id/interview-prep/:jobId",
  async (req: AuthRequest, res: Response) => {
    try {
      const questions = await cvUseCases.getInterviewQuestions(
        req.params["id"] as string,
        req.params["jobId"] as string,
      );
      res.json({ questions });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },
);

export default router;
