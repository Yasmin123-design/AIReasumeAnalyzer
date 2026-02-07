import type { ApplicationRepository } from "../../../domain/repositories/ApplicationRepository.js";
import type { Application } from "../../../domain/entities/Application.js";
import { ApplicationModel } from "../models/ApplicationModel.js";
import { toApplicationDomain } from "../../../mappers/ApplicationMapper.js";

export class MongoApplicationRepository implements ApplicationRepository {
  async save(application: Application): Promise<Application> {
    const model = new ApplicationModel(application);
    const saved = await model.save();
    return toApplicationDomain(saved);
  }

  async findByUserId(userId: string): Promise<Application[]> {
    const docs = await ApplicationModel.find({ userId });
    return docs.map((doc) => toApplicationDomain(doc));
  }

  async findById(id: string): Promise<Application | null> {
    const doc = await ApplicationModel.findById(id);
    return doc ? toApplicationDomain(doc) : null;
  }

  async findAll(): Promise<Application[]> {
    const docs = await ApplicationModel.find();
    return docs.map((doc) => toApplicationDomain(doc));
  }

  async update(id: string, application: Partial<Application>): Promise<Application | null> {
    const updated = await ApplicationModel.findByIdAndUpdate(id, application, { new: true });
    return updated ? toApplicationDomain(updated) : null;
  }

  async delete(id: string): Promise<void> {
    await ApplicationModel.findByIdAndDelete(id);
  }
}
