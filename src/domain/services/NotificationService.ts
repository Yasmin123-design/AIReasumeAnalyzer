export interface NotificationService {
  sendMatchNotification(
    userEmail: string,
    userName: string,
    jobTitle: string,
    company: string,
    matchScore: number
  ): Promise<void>;
}
