import type { CV } from "../domain/entities/CV.js";
import type { CVDocument } from "../infrastructure/database/models/CVModel.js";

export function toCVDomain(doc: CVDocument): CV {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    name: doc.name,
    email: doc.email,
    phone: doc.phone || "",
    skills: doc.skills,
    experience: doc.experience as any,
    education: doc.education as any,
    rawText: doc.rawText || "",
    fileUrl: doc.fileUrl,
    parsedAt: doc.parsedAt || new Date(),
    status: doc.status as any,
  };
}
