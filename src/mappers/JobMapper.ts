import type { Job } from "../domain/entities/Job.js";
import type { JobDocument } from "../infrastructure/database/models/JobModel.js";

export function toJobDomain(doc: JobDocument): Job {
  return {
    id: doc._id.toString(),
    title: doc.title,
    company: doc.company,
    description: doc.description,
    requirements: doc.requirements,
    skillsRequired: doc.skillsRequired,
    location: doc.location,
    experienceLevel: doc.experienceLevel,
    minYearsExperience: doc.minYearsExperience,
    salaryRange: doc.salaryRange || { min: 0, max: 0 },
    createdAt: doc.createdAt,
  };
}
