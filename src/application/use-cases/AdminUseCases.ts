import type { UserRepository } from "../../domain/repositories/UserRepository.js";
import type { JobRepository } from "../../domain/repositories/JobRepository.js";
import type { CVRepository } from "../../domain/repositories/CVRepository.js";
import type { ApplicationRepository } from "../../domain/repositories/ApplicationRepository.js";
import type { User } from "../../domain/entities/User.js";
import type { Application } from "../../domain/entities/Application.js";
import type { UserResponse } from "../dtos/UserResponse.js";
import { toUserResponse } from "../../mappers/UserMapper.js";

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

export class AdminUseCases {
  constructor(
    private userRepository: UserRepository,
    private jobRepository: JobRepository,
    private cvRepository: CVRepository,
    private applicationRepository: ApplicationRepository,
  ) {}

  async getAllUsers(params: PaginationParams): Promise<PaginatedResult<UserResponse>> {
    const skip = (params.page - 1) * params.limit;
    const users = await this.userRepository.findAll();

    const total = users.length;
    const paginatedUsers = users.slice(skip, skip + params.limit);

    return {
      data: paginatedUsers.map(user => toUserResponse(user)),
      total,
      page: params.page,
      totalPages: Math.ceil(total / params.limit),
    };
  }

  async getUserById(userId: string): Promise<UserResponse | null> {
    const user = await this.userRepository.findById(userId);
    return user ? toUserResponse(user) : null;
  }

  async updateUser(
    userId: string,
    updates: Partial<User>,
  ): Promise<UserResponse | null> {
    const user = await this.userRepository.findById(userId);
    if (!user) return null;

    const allowedUpdates: Partial<User> = {};
    if (updates.name !== undefined) allowedUpdates.name = updates.name;
    if (updates.email !== undefined) allowedUpdates.email = updates.email;

    const updatedUser = await this.userRepository.update(userId, allowedUpdates);
    return updatedUser ? toUserResponse(updatedUser) : null;
  }

  async deleteUser(userId: string): Promise<void> {
    await this.userRepository.delete(userId);
  }

  async updateUserRole(
    userId: string,
    role: "user" | "admin",
  ): Promise<UserResponse | null> {
    const user = await this.userRepository.findById(userId);
    if (!user) return null;

    const updatedUser = await this.userRepository.update(userId, { role });
    return updatedUser ? toUserResponse(updatedUser) : null;
  }

  async getDashboardStats() {
    const users = await this.userRepository.findAll();
    const jobs = await this.jobRepository.findAll();
    const cvs = await this.cvRepository.findAll();
    const applications = await this.applicationRepository.findAll();

    const totalUsers = users.length;
    const totalAdmins = users.filter((u: User) => u.role === "admin").length;
    const totalJobs = jobs.length;
    const totalCVs = cvs.length;
    const totalApplications = applications.length;

    const applicationsByStatus = {
      applied: applications.filter((a: Application) => a.status === "applied")
        .length,
      interview: applications.filter(
        (a: Application) => a.status === "interview",
      ).length,
      rejected: applications.filter((a: Application) => a.status === "rejected")
        .length,
    };

    return {
      users: {
        total: totalUsers,
        admins: totalAdmins,
        regular: totalUsers - totalAdmins,
      },
      jobs: {
        total: totalJobs,
      },
      cvs: {
        total: totalCVs,
      },
      applications: {
        total: totalApplications,
        byStatus: applicationsByStatus,
      },
    };
  }

  async getAnalytics() {
    const jobs = await this.jobRepository.findAll();
    const cvs = await this.cvRepository.findAll();
    const applications = await this.applicationRepository.findAll();

    const skillsMap = new Map<string, number>();
    jobs.forEach((job) => {
      job.skillsRequired.forEach((skill) => {
        skillsMap.set(skill, (skillsMap.get(skill) || 0) + 1);
      });
    });

    const topSkills = Array.from(skillsMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([skill, count]) => ({ skill, count }));

    const experienceLevels = new Map<string, number>();
    jobs.forEach((job) => {
      const level = job.experienceLevel;
      experienceLevels.set(level, (experienceLevels.get(level) || 0) + 1);
    });

    const applicationRate =
      jobs.length > 0 ? (applications.length / jobs.length).toFixed(2) : "0";

    return {
      topSkills,
      experienceLevels: Object.fromEntries(experienceLevels),
      applicationRate: parseFloat(applicationRate),
      averageCVsPerUser:
        cvs.length > 0
          ? (cvs.length / (await this.userRepository.findAll()).length).toFixed(
              2,
            )
          : "0",
    };
  }

  async getRecentActivities(limit: number = 20) {
    const applications = await this.applicationRepository.findAll();
    const jobs = await this.jobRepository.findAll();
    const cvs = await this.cvRepository.findAll();

    const activities: Array<{
      type: string;
      description: string;
      timestamp: Date;
      id: string;
    }> = [];

    applications.forEach((app: Application) => {
      activities.push({
        type: "application",
        description: `New application submitted`,
        timestamp: app.appliedAt,
        id: app.id || "",
      });
    });

    jobs.forEach((job) => {
      activities.push({
        type: "job",
        description: `New job posted: ${job.title} at ${job.company}`,
        timestamp: job.createdAt,
        id: job.id || "",
      });
    });

    cvs.forEach((cv) => {
      activities.push({
        type: "cv",
        description: `New CV uploaded`,
        timestamp: cv.parsedAt || new Date(),
        id: cv.id || "",
      });
    });

    return activities
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async getAllJobs(params: PaginationParams) {
    const skip = (params.page - 1) * params.limit;
    const jobs = await this.jobRepository.findAll();

    const total = jobs.length;
    const paginatedJobs = jobs.slice(skip, skip + params.limit);

    return {
      data: paginatedJobs,
      total,
      page: params.page,
      totalPages: Math.ceil(total / params.limit),
    };
  }

  async deleteJob(jobId: string): Promise<void> {
    await this.jobRepository.delete(jobId);
  }

  async getJobStats() {
    const jobs = await this.jobRepository.findAll();
    const applications = await this.applicationRepository.findAll();

    const jobsWithApplicationCount = jobs.map((job) => {
      const applicationCount = applications.filter(
        (app: Application) => app.jobId === job.id,
      ).length;
      return {
        ...job,
        applicationCount,
      };
    });

    return {
      totalJobs: jobs.length,
      jobsWithMostApplications: jobsWithApplicationCount
        .sort((a, b) => b.applicationCount - a.applicationCount)
        .slice(0, 5),
    };
  }

  async getAllCVs(params: PaginationParams) {
    const skip = (params.page - 1) * params.limit;
    const cvs = await this.cvRepository.findAll();

    const total = cvs.length;
    const paginatedCVs = cvs.slice(skip, skip + params.limit);

    return {
      data: paginatedCVs,
      total,
      page: params.page,
      totalPages: Math.ceil(total / params.limit),
    };
  }

  async getCVById(cvId: string) {
    return await this.cvRepository.findById(cvId);
  }

  async deleteCV(cvId: string): Promise<void> {
    await this.cvRepository.delete(cvId);
  }

  async getAllApplications(params: PaginationParams) {
    const skip = (params.page - 1) * params.limit;
    const applications = await this.applicationRepository.findAll();

    const total = applications.length;
    const paginatedApplications = applications.slice(skip, skip + params.limit);

    return {
      data: paginatedApplications,
      total,
      page: params.page,
      totalPages: Math.ceil(total / params.limit),
    };
  }

  async getApplicationById(applicationId: string) {
    return await this.applicationRepository.findById(applicationId);
  }

  async updateApplicationStatus(
    applicationId: string,
    status: "applied" | "interview" | "rejected",
  ) {
    const application =
      await this.applicationRepository.findById(applicationId);
    if (!application) return null;

    return await this.applicationRepository.update(applicationId, { status });
  }

  async deleteApplication(applicationId: string): Promise<void> {
    await this.applicationRepository.delete(applicationId);
  }
}
