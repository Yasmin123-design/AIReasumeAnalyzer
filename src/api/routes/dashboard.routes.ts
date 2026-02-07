import { Router, type Response } from 'express';
import { DashboardUseCases } from '../../application/use-cases/DashboardUseCases.js';
import { MongoCVRepository } from '../../infrastructure/database/repositories/MongoCVRepository.js';
import { MongoJobRepository } from '../../infrastructure/database/repositories/MongoJobRepository.js';
import { MongoUserRepository } from '../../infrastructure/database/repositories/MongoUserRepository.js';
import { MatchingServiceImpl } from '../../infrastructure/services/MatchingServiceImpl.js';
import { RedisCacheService } from '../../infrastructure/services/RedisCacheService.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.middleware.js';

const router = Router();

const cvRepository = new MongoCVRepository();
const jobRepository = new MongoJobRepository();
const userRepository = new MongoUserRepository();
const cacheService = new RedisCacheService();
const matchingService = new MatchingServiceImpl(process.env['OPENAI_API_KEY'] || '', cacheService);

const dashboardUseCases = new DashboardUseCases(
  cvRepository,
  jobRepository,
  userRepository,
  matchingService
);

router.use(authMiddleware as any);

router.get('/stats', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const stats = await dashboardUseCases.getDashboardStats(userId);
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
