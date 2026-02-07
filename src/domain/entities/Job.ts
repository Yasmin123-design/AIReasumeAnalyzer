export interface Job {
  id?: string;
  title: string;
  company: string;
  description: string;
  requirements: string[];
  skillsRequired: string[];
  location: string;
  experienceLevel: string;
  minYearsExperience: number;
  salaryRange?: { min: number; max: number };
  createdAt: Date;
}

export interface MatchingResult {
  jobId: string;
  cvId: string;
  score: number;
  matchDetails: {
    skillsMatch: number;
    experienceMatch: number;
    locationMatch: boolean;
  };
}
