import type { Job } from "../entities/Job.js";

export interface JobRepository {
  findById(id: string): Promise<Job | null>;
  findAll(): Promise<Job[]>;
  save(job: Job): Promise<Job>;
  update(id: string, job: Partial<Job>): Promise<Job | null>;
  delete(id: string): Promise<void>;
  search(filters: {
    skills?: string[];
    location?: string;
    level?: string;
  }): Promise<Job[]>;
}
