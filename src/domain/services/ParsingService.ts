import type { CV } from "../entities/CV.js";

export interface ParsingService {
  parseResume(fileBuffer: Buffer, fileType: string): Promise<Partial<CV>>;
  extractText(fileBuffer: Buffer, fileType: string): Promise<string>;
}
