import type { UserRepository } from "../../domain/repositories/UserRepository.js";
import type { JobRepository } from "../../domain/repositories/JobRepository.js";
import type { Job } from "../../domain/entities/Job.js";

export class UserUseCases {
  constructor(
    private userRepository: UserRepository,
    private jobRepository: JobRepository,
  ) {}

  async saveJob(userId: string, jobId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new Error("User not found");

    if (!user.savedJobs) user.savedJobs = [];

    if (!user.savedJobs.includes(jobId)) {
      user.savedJobs.push(jobId);
      await this.userRepository.update(userId, { savedJobs: user.savedJobs });
    }
  }

  async unsaveJob(userId: string, jobId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new Error("User not found");

    if (user.savedJobs) {
      user.savedJobs = user.savedJobs.filter((id) => id !== jobId);
      await this.userRepository.update(userId, { savedJobs: user.savedJobs });
    }
  }

  async getSavedJobs(userId: string): Promise<Job[]> {
    const user = await this.userRepository.findById(userId);
    if (!user || !user.savedJobs) return [];

    const jobs = await Promise.all(
      user.savedJobs.map((jobId) => this.jobRepository.findById(jobId)),
    );
    return jobs.filter((job): job is Job => job !== null);
  }
}
