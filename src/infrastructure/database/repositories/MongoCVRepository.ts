import type { CVRepository } from "../../../domain/repositories/CVRepository.js";
import type { CV } from "../../../domain/entities/CV.js";
import { CVModel, type CVDocument } from "../models/CVModel.js";
import { toCVDomain } from "../../../mappers/CVMapper.js";

export class MongoCVRepository implements CVRepository {
  async findById(id: string): Promise<CV | null> {
    const doc = await CVModel.findById(id);
    return doc ? toCVDomain(doc) : null;
  }

  async findByUserId(userId: string): Promise<CV[]> {
    const docs = await CVModel.find({ userId });
    return docs.map((doc) => toCVDomain(doc));
  }

  async findAll(): Promise<CV[]> {
    const docs = await CVModel.find();
    return docs.map((doc) => toCVDomain(doc));
  }

  async save(cv: CV): Promise<CV> {
    const newDoc = new CVModel(cv);
    const saved = await newDoc.save();
    return toCVDomain(saved);
  }

  async update(id: string, cv: Partial<CV>): Promise<CV | null> {
    const updated = await CVModel.findByIdAndUpdate(id, cv, { new: true });
    return updated ? toCVDomain(updated) : null;
  }

  async delete(id: string): Promise<void> {
    await CVModel.findByIdAndDelete(id);
  }
}
