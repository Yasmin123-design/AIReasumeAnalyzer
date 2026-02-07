import type { JobRepository } from "../../domain/repositories/JobRepository.js";
import type { Job } from "../../domain/entities/Job.js";
import type { CVRepository } from "../../domain/repositories/CVRepository.js";
import type { UserRepository } from "../../domain/repositories/UserRepository.js";
import type { NotificationService } from "../../domain/services/NotificationService.js";
import type { MatchingService } from "../../domain/services/MatchingService.js";

export class JobUseCases {
  constructor(
    private jobRepository: JobRepository,
    private cvRepository: CVRepository,
    private userRepository: UserRepository,
    private notificationService: NotificationService,
    private matchingService: MatchingService,
  ) {}

  async createJob(jobData: Omit<Job, "id" | "createdAt">): Promise<Job> {
    const newJob: Job = {
      ...jobData,
      createdAt: new Date(),
    };
    const savedJob = await this.jobRepository.save(newJob);

    this.notifyMatchingUsers(savedJob).catch((err) =>
      console.error("Notification Error:", err),
    );

    return savedJob;
  }

  private async notifyMatchingUsers(job: Job) {
    const allCVs = await this.cvRepository.findAll();

    for (const cv of allCVs) {
      const match = await this.matchingService.matchCVToJob(cv, job);
      if (match.score > 75) {
        const user = await this.userRepository.findById(cv.userId);
        if (user) {
          await this.notificationService.sendMatchNotification(
            user.email,
            user.name,
            job.title,
            job.company,
            match.score,
          );
        }
      }
    }
  }

  async getAllJobs(): Promise<Job[]> {
    return await this.jobRepository.findAll();
  }

  async getJobById(id: string): Promise<Job | null> {
    return await this.jobRepository.findById(id);
  }

  async deleteJob(id: string): Promise<void> {
    await this.jobRepository.delete(id);
  }

  async updateJob(id: string, jobData: Partial<Job>): Promise<Job | null> {
    return await this.jobRepository.update(id, jobData);
  }

  async searchJobs(filters: {
    skills?: string[];
    location?: string;
    level?: string;
  }): Promise<Job[]> {
    return await this.jobRepository.search(filters);
  }
}
