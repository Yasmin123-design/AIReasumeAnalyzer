import type { CV } from "../entities/CV.js";
import type { Job, MatchingResult } from "../entities/Job.js";

export interface MatchingService {
  matchCVToJob(cv: CV, job: Job): Promise<MatchingResult>;
  matchCVToJobs(cv: CV, jobs: Job[]): Promise<MatchingResult[]>;
  generateCoverLetter(cv: CV, job: Job): Promise<string>;
  getCVFeedback(
    cv: CV,
    job: Job,
  ): Promise<{ tips: string[]; keywords: string[] }>;
  getInterviewQuestions(cv: CV, job: Job): Promise<string[]>;
}
