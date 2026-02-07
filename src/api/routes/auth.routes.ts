import { Router, type Request, type Response } from "express";
import { AuthUseCases } from "../../application/use-cases/AuthUseCases.js";
import { MongoUserRepository } from "../../infrastructure/database/repositories/MongoUserRepository.js";
import {
  authMiddleware,
  type AuthRequest,
} from "../middleware/auth.middleware.js";

const router = Router();
const userRepository = new MongoUserRepository();
const authUseCases = new AuthUseCases(userRepository);

router.post("/register", async (req: Request, res: Response) => {
  try {
    const user = await authUseCases.register(req.body);
    res.status(201).json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const result = await authUseCases.login(email, password);
    res.json(result);
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
});

router.get(
  "/me",
  authMiddleware as any,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId)
        return res.status(401).json({ error: "User ID not found in token" });

      const user = await authUseCases.getProfile(userId);
      if (!user) return res.status(404).json({ error: "User not found" });
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },
);

router.post("/logout", (req: Request, res: Response) => {
  // In a JWT-only setup, client just discards the token.
  // We can return a success message or clear a cookie if it was used.
  res.json({ message: "Logged out successfully" });
});

export default router;
