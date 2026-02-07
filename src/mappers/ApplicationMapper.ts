import type { Application } from "../domain/entities/Application.js";
import type { ApplicationDocument } from "../infrastructure/database/models/ApplicationModel.js";

export function toApplicationDomain(doc: ApplicationDocument): Application {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    jobId: doc.jobId.toString(),
    cvId: doc.cvId.toString(),
    status: doc.status as any,
    appliedAt: doc.appliedAt,
  };
}
