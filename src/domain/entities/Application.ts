export interface Application {
  id?: string;
  userId: string;
  jobId: string;
  cvId: string;
  status: 'applied' | 'interview' | 'rejected';
  appliedAt: Date;
}
