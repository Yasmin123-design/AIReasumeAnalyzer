import { Router, type Request, type Response } from "express";
import { LinkedInUseCases } from "../../application/use-cases/LinkedInUseCases.js";
import { MongoCVRepository } from "../../infrastructure/database/repositories/MongoCVRepository.js";
import { LinkedInOAuthServiceImpl } from "../../infrastructure/services/LinkedInOAuthServiceImpl.js";
import {
  authMiddleware,
  type AuthRequest,
} from "../middleware/auth.middleware.js";
import crypto from "crypto";

const router = Router();

const cvRepository = new MongoCVRepository();
const linkedInOAuthService = new LinkedInOAuthServiceImpl(
  process.env["LINKEDIN_CLIENT_ID"] || "",
  process.env["LINKEDIN_CLIENT_SECRET"] || "",
  process.env["LINKEDIN_REDIRECT_URI"] ||
    "http://localhost:5000/api/linkedin/callback",
);

const linkedInUseCases = new LinkedInUseCases(
  cvRepository,
  linkedInOAuthService,
);

const stateStore = new Map<string, { userId: string; timestamp: number }>();

router.get(
  "/auth",
  authMiddleware as any,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const state = crypto.randomBytes(16).toString("hex");
      stateStore.set(state, { userId, timestamp: Date.now() });

      for (const [key, value] of stateStore.entries()) {
        if (Date.now() - value.timestamp > 600000) {
          stateStore.delete(key);
        }
      }

      const authUrl = linkedInUseCases.getAuthorizationUrl(state);
      res.json({ authUrl });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },
);

router.get("/callback", async (req: Request, res: Response) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      return res.status(400).json({ error: "Missing code or state parameter" });
    }

    const stateData = stateStore.get(state as string);
    if (!stateData) {
      return res.status(400).json({ error: "Invalid or expired state" });
    }

    stateStore.delete(state as string);

    const accessToken = await linkedInUseCases.handleCallback(code as string);

    const cv = await linkedInUseCases.importFromLinkedIn(
      stateData.userId,
      accessToken,
    );

    res.redirect(
      `http://localhost:3000/dashboard?linkedin=success&cvId=${cv.id}`,
    );
  } catch (error: any) {
    console.error("LinkedIn callback error:", error.message);
    res.redirect(
      `http://localhost:3000/dashboard?linkedin=error&message=${encodeURIComponent(error.message)}`,
    );
  }
});

export default router;
