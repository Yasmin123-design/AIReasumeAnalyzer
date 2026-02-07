import type { CVRepository } from "../../domain/repositories/CVRepository.js";
import type {
  LinkedInOAuthService,
  LinkedInProfile,
} from "../../domain/services/LinkedInOAuthService.js";
import type { CV } from "../../domain/entities/CV.js";

export class LinkedInUseCases {
  constructor(
    private cvRepository: CVRepository,
    private linkedInOAuthService: LinkedInOAuthService,
  ) {}

  async importFromLinkedIn(userId: string, accessToken: string): Promise<CV> {
    const profile: LinkedInProfile =
      await this.linkedInOAuthService.getUserProfile(accessToken);

    console.log("PROFILE :" + profile);

    const newCV: CV = {
      userId,
      name: `${profile.firstName} ${profile.lastName}`.trim(),
      email: profile.email,
      phone: "Not provided",
      skills: profile.headline ? [profile.headline] : [],
      experience: [],
      education: [],
      rawText: JSON.stringify(profile, null, 2),
      fileUrl: `https://www.linkedin.com/in/${profile.id}`,
      status: "parsed",
      parsedAt: new Date(),
    };

    return await this.cvRepository.save(newCV);
  }

  getAuthorizationUrl(state: string): string {
    return this.linkedInOAuthService.getAuthorizationUrl(state);
  }

  async handleCallback(code: string): Promise<string> {
    return await this.linkedInOAuthService.exchangeCodeForToken(code);
  }
}
