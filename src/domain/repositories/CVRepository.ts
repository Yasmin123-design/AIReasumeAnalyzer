import type { CV } from "../entities/CV.js";

export interface CVRepository {
  findById(id: string): Promise<CV | null>;
  findByUserId(userId: string): Promise<CV[]>;
  findAll(): Promise<CV[]>;
  save(cv: CV): Promise<CV>;
  update(id: string, cv: Partial<CV>): Promise<CV | null>;
  delete(id: string): Promise<void>;
}
