import type { ApplicationRepository } from "../../domain/repositories/ApplicationRepository.js";
import type { Application } from "../../domain/entities/Application.js";

export class ApplicationUseCases {
  constructor(private applicationRepository: ApplicationRepository) {}

  async applyToJob(userId: string, jobId: string, cvId: string): Promise<Application> {
    const application: Application = {
      userId,
      jobId,
      cvId,
      status: 'applied',
      appliedAt: new Date(),
    };
    return await this.applicationRepository.save(application);
  }

  async getUserApplications(userId: string): Promise<Application[]> {
    return await this.applicationRepository.findByUserId(userId);
  }
}
