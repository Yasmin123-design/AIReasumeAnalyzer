import type { CVRepository } from "../../domain/repositories/CVRepository.js";
import type { JobRepository } from "../../domain/repositories/JobRepository.js";
import type { UserRepository } from "../../domain/repositories/UserRepository.js";
import type { DashboardStats } from "../dtos/DashboardStats.js";
import type { MatchingService } from "../../domain/services/MatchingService.js";

export class DashboardUseCases {
  constructor(
    private cvRepository: CVRepository,
    private jobRepository: JobRepository,
    private userRepository: UserRepository,
    private matchingService: MatchingService,
  ) {}

  async getDashboardStats(userId: string): Promise<DashboardStats> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new Error("User not found");

    const cvs = await this.cvRepository.findByUserId(userId);
    const savedJobsCount = user.savedJobs.length;

    const skillMap = new Map<string, number>();
    cvs.forEach((cv) => {
      cv.skills.forEach((skill) => {
        skillMap.set(skill, (skillMap.get(skill) || 0) + 1);
      });
    });

    const skillAnalysis = Array.from(skillMap.entries())
      .map(([skill, frequency]) => ({ skill, frequency }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 10);

    const jobs = await this.jobRepository.findAll();
    const recentMatches: DashboardStats["recentMatches"] = [];

    if (cvs.length > 0) {
      const topCV = cvs[0]!;
      const results = await this.matchingService.matchCVToJobs(
        topCV,
        jobs.slice(0, 5),
      );

      for (const res of results) {
        const job = jobs.find((j) => j.id === res.jobId);
        if (job) {
          recentMatches.push({
            jobTitle: job.title,
            company: job.company,
            score: res.score,
            matchDate: new Date(),
          });
        }
      }
    }

    return {
      totalCVs: cvs.length,
      totalSavedJobs: savedJobsCount,
      recentMatches,
      skillAnalysis,
    };
  }
}
