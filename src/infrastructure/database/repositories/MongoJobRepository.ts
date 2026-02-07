import type { JobRepository } from "../../../domain/repositories/JobRepository.js";
import type { Job } from "../../../domain/entities/Job.js";
import { JobModel, type JobDocument } from "../models/JobModel.js";
import { toJobDomain } from "../../../mappers/JobMapper.js";

export class MongoJobRepository implements JobRepository {
  async findById(id: string): Promise<Job | null> {
    const doc = await JobModel.findById(id);
    return doc ? toJobDomain(doc) : null;
  }

  async findAll(): Promise<Job[]> {
    const docs = await JobModel.find();
    return docs.map((doc) => toJobDomain(doc));
  }

  async save(job: Job): Promise<Job> {
    const newDoc = new JobModel(job);
    const saved = await newDoc.save();
    return toJobDomain(saved);
  }

  async update(id: string, job: Partial<Job>): Promise<Job | null> {
    const updated = await JobModel.findByIdAndUpdate(id, job, { new: true });
    return updated ? toJobDomain(updated) : null;
  }

  async delete(id: string): Promise<void> {
    await JobModel.findByIdAndDelete(id);
  }

  async search(filters: {
    skills?: string[];
    location?: string;
    level?: string;
  }): Promise<Job[]> {
    const query: any = {};

    if (filters.skills && filters.skills.length > 0) {
      query.skillsRequired = { $in: filters.skills };
    }

    if (filters.location) {
      query.location = { $regex: filters.location, $options: "i" };
    }

    if (filters.level) {
      query.experienceLevel = { $regex: filters.level, $options: "i" };
    }

    const docs = await JobModel.find(query);
    return docs.map((doc) => toJobDomain(doc));
  }
}
