import type { Application } from "../entities/Application.js";

export interface ApplicationRepository {
  save(application: Application): Promise<Application>;
  findByUserId(userId: string): Promise<Application[]>;
  findById(id: string): Promise<Application | null>;
  findAll(): Promise<Application[]>;
  update(id: string, application: Partial<Application>): Promise<Application | null>;
  delete(id: string): Promise<void>;
}
