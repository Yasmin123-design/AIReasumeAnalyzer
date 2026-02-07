import type { CVRepository } from "../../domain/repositories/CVRepository.js";
import type { JobRepository } from "../../domain/repositories/JobRepository.js";
import type { ParsingService } from "../../domain/services/ParsingService.js";
import type { MatchingService } from "../../domain/services/MatchingService.js";
import type { CV } from "../../domain/entities/CV.js";
import type { MatchingResult } from "../../domain/entities/Job.js";

export class CVUseCases {
  constructor(
    private cvRepository: CVRepository,
    private parsingService: ParsingService,
    private matchingService: MatchingService,
    private jobRepository: JobRepository,
  ) {}

  async uploadAndParseCV(
    userId: string,
    fileBuffer: Buffer,
    fileType: string,
    fileUrl: string,
  ): Promise<CV> {
    const rawText = await this.parsingService.extractText(fileBuffer, fileType);
    const parsedData = await this.parsingService.parseResume(
      fileBuffer,
      fileType,
    );

    const newCV: CV = {
      userId,
      name: parsedData.name || "Unknown",
      email: parsedData.email || "Unknown",
      phone: parsedData.phone || "UnKnown",
      skills: parsedData.skills || [],
      experience: parsedData.experience || [],
      education: parsedData.education || [],
      rawText,
      fileUrl,
      status: "parsed",
      parsedAt: new Date(),
    };

    return await this.cvRepository.save(newCV);
  }

  async getMyCVs(userId: string): Promise<CV[]> {
    return await this.cvRepository.findByUserId(userId);
  }

  async getMatches(cvId: string): Promise<MatchingResult[]> {
    const cv = await this.cvRepository.findById(cvId);
    if (!cv) throw new Error("CV not found");

    const jobs = await this.jobRepository.findAll();
    return await this.matchingService.matchCVToJobs(cv, jobs);
  }

  async generateCoverLetter(cvId: string, jobId: string): Promise<string> {
    const cv = await this.cvRepository.findById(cvId);
    if (!cv) throw new Error("CV not found");

    const job = await this.jobRepository.findById(jobId);
    if (!job) throw new Error("Job not found");

    return await this.matchingService.generateCoverLetter(cv, job);
  }

  async getCVFeedback(
    cvId: string,
    jobId: string,
  ): Promise<{ tips: string[]; keywords: string[] }> {
    const cv = await this.cvRepository.findById(cvId);
    if (!cv) throw new Error("CV not found");

    const job = await this.jobRepository.findById(jobId);
    if (!job) throw new Error("Job not found");

    return await this.matchingService.getCVFeedback(cv, job);
  }

  async getInterviewQuestions(cvId: string, jobId: string): Promise<string[]> {
    const cv = await this.cvRepository.findById(cvId);
    if (!cv) throw new Error("CV not found");

    const job = await this.jobRepository.findById(jobId);
    if (!job) throw new Error("Job not found");

    return await this.matchingService.getInterviewQuestions(cv, job);
  }

  async getById(id: string): Promise<CV | null> {
    return await this.cvRepository.findById(id);
  }
}
