export interface DashboardStats {
  totalCVs: number;
  totalSavedJobs: number;
  recentMatches: {
    jobTitle: string;
    company: string;
    score: number;
    matchDate: Date;
  }[];
  skillAnalysis: {
    skill: string;
    frequency: number;
  }[];
}
