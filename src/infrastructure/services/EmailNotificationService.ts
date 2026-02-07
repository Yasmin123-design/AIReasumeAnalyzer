import type { NotificationService } from "../../domain/services/NotificationService.js";
import nodemailer from "nodemailer";

export class EmailNotificationService implements NotificationService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env["EMAIL_USER"],
        pass: process.env["EMAIL_PASSWORD"],
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  async sendMatchNotification(
    userEmail: string,
    userName: string,
    jobTitle: string,
    company: string,
    matchScore: number,
  ): Promise<void> {
    try {
      const mailOptions = {
        from: `"AI Resume Analyzer" <${process.env["EMAIL_USER"]}>`,
        to: userEmail,
        subject: `🎯 High Match Found: ${jobTitle} at ${company}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #0077b5;">Great News, ${userName}! 🎉</h2>
            <p>We found a job that matches your profile with a <strong>${matchScore}%</strong> compatibility score!</p>
            
            <div style="background-color: #f3f6f8; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #0077b5;">${jobTitle}</h3>
              <p style="font-size: 16px; color: #666;">
                <strong>Company:</strong> ${company}<br>
                <strong>Match Score:</strong> ${matchScore}%
              </p>
            </div>
            
            <p>This position aligns well with your skills and experience. We recommend applying soon!</p>
            
            <a href="http://localhost:3000/jobs" 
              style="display: inline-block; background-color: #0077b5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin-top: 10px;">
              View Job Details
            </a>
            
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
            <p style="font-size: 12px; color: #999;">
              You received this email because you have an active profile on AI Resume Analyzer.
            </p>
          </div>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Email sent successfully to ${userEmail}`);
    } catch (error: any) {
      console.error("❌ Email sending failed:", error.message);
    }
  }
}
