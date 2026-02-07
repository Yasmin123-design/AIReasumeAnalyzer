import axios from "axios";
import type {
  LinkedInOAuthService,
  LinkedInProfile,
} from "../../domain/services/LinkedInOAuthService.js";

export class LinkedInOAuthServiceImpl implements LinkedInOAuthService {
  private clientId: string;
  private clientSecret: string;
  private redirectUri: string;

  constructor(clientId: string, clientSecret: string, redirectUri: string) {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.redirectUri = redirectUri;
  }

  getAuthorizationUrl(state: string): string {
    // Using only 'openid' scope which is always available
    // 'profile' and 'email' require "Sign In with LinkedIn using OpenID Connect" product to be enabled
    const scopes = ["openid", "profile", "email"];
    const params = new URLSearchParams({
      response_type: "code",
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      state: state,
      scope: scopes.join(" "),
    });

    return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  }

  async exchangeCodeForToken(code: string): Promise<string> {
    try {
      const response = await axios.post(
        "https://www.linkedin.com/oauth/v2/accessToken",
        null,
        {
          params: {
            grant_type: "authorization_code",
            code: code,
            client_id: this.clientId,
            client_secret: this.clientSecret,
            redirect_uri: this.redirectUri,
          },
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      return response.data.access_token;
    } catch (error: any) {
      console.error(
        "LinkedIn token exchange error:",
        error.response?.data || error.message,
      );
      throw new Error("Failed to exchange authorization code for access token");
    }
  }

  async getUserProfile(accessToken: string): Promise<LinkedInProfile> {
    try {
      const profileResponse = await axios.get(
        "https://api.linkedin.com/v2/userinfo",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const profile = profileResponse.data;

      console.log("PROFILE :" + profile);

      return {
        id: profile.sub,
        firstName: profile.given_name || "Unknown",
        lastName: profile.family_name || "",
        email: profile.email || "unknown@example.com",
        profilePicture: profile.picture,
        headline: profile.name,
      };
    } catch (error: any) {
      console.error(
        "LinkedIn profile fetch error:",
        error.response?.data || error.message,
      );
      throw new Error("Failed to fetch LinkedIn profile");
    }
  }
}
