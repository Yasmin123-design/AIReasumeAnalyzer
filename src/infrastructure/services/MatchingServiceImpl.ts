import type { MatchingService } from "../../domain/services/MatchingService.js";
import type { CV } from "../../domain/entities/CV.js";
import type { Job, MatchingResult } from "../../domain/entities/Job.js";
import type { CacheService } from "../../domain/services/CacheService.js";
import OpenAI from "openai";

export class MatchingServiceImpl implements MatchingService {
  private openai: OpenAI;
  private cacheService: CacheService | undefined;

  constructor(apiKey: string, cacheService?: CacheService) {
    this.openai = new OpenAI({
      apiKey: apiKey,
    });
    this.cacheService = cacheService;
  }

  private generateCacheKey(cvId: string, jobId: string): string {
    return `match:${cvId}:${jobId}`;
  }

  async matchCVToJob(cv: CV, job: Job): Promise<MatchingResult> {
    const cacheKey = this.generateCacheKey(cv.id || "", job.id || "");

    if (this.cacheService) {
      const cached = await this.cacheService.get(cacheKey);
      if (cached) {
        console.log(`✅ Cache HIT for ${cacheKey}`);
        return JSON.parse(cached);
      }
      console.log(`❌ Cache MISS for ${cacheKey}`);
    }

    const prompt = `
      Compare the following CV and Job Description. Provide a matching score (0-100) and specific match details.
      
      CV Data:
      ${JSON.stringify(cv)}

      Job Data:
      ${JSON.stringify(job)}

      Return the result as a JSON object with:
      - score (number)
      - matchDetails: { skillsMatch (number 0-100), experienceMatch (number 0-100), locationMatch (boolean) }
    `;

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are an expert HR matching system." },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message.content;
      if (!content) throw new Error("Failed to match CV to Job with AI");

      const parsed = JSON.parse(content);

      const result: MatchingResult = {
        jobId: job.id || "",
        cvId: cv.id || "",
        score: parsed.score,
        matchDetails: parsed.matchDetails,
      };

      if (this.cacheService) {
        await this.cacheService.set(cacheKey, JSON.stringify(result), 86400);
        console.log(`💾 Cached result for ${cacheKey}`);
      }

      return result;
    } catch (error: any) {
      console.warn(
        "OpenAI Matching Error (using fallback mock data):",
        error.message,
      );
      return {
        jobId: job.id || "",
        cvId: cv.id || "",
        score: 85,
        matchDetails: {
          skillsMatch: 80,
          experienceMatch: 70,
          locationMatch: true,
        },
      };
    }
  }

  async matchCVToJobs(cv: CV, jobs: Job[]): Promise<MatchingResult[]> {
    const results = await Promise.all(
      jobs.map((job) => this.matchCVToJob(cv, job)),
    );
    return results;
  }

  async generateCoverLetter(cv: CV, job: Job): Promise<string> {
    const prompt = `
      Write a professional and compelling cover letter for the following candidate applying for this job.
      
      Candidate CV:
      ${JSON.stringify({ name: cv.name, skills: cv.skills, experience: cv.experience })}

      Job Description:
      ${JSON.stringify({ title: job.title, company: job.company, description: job.description })}

      The letter should be tailored to the job requirements and highlight the candidate's relevant experience.
      Return only the text of the cover letter.
    `;

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "You are a professional career coach and expert copywriter.",
          },
          { role: "user", content: prompt },
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) throw new Error("Failed to generate cover letter with AI");

      return content;
    } catch (error: any) {
      console.warn(
        "OpenAI Cover Letter Error (using fallback):",
        error.message,
      );
      return `Dear Hiring Manager at ${job.company},

I am writing to express my enthusiastic interest in the ${job.title} position. With my background in ${cv.skills.slice(0, 3).join(", ")}, I am confident that I can contribute effectively to your team.

My experience at ${cv.experience[0]?.company || "my previous roles"} has prepared me well for the challenges of this position. I am impressed by ${job.company}'s reputation and would welcome the opportunity to discuss how my skills align with your needs.

Thank you for your time and consideration.

Best regards,
${cv.name}`;
    }
  }

  async getCVFeedback(
    cv: CV,
    job: Job,
  ): Promise<{ tips: string[]; keywords: string[] }> {
    const prompt = `
      Analyze the following CV against the Job Description. 
      Identify missing keywords and provide 3-5 actionable tips to improve the CV for this specific role.
      
      CV: ${JSON.stringify({ skills: cv.skills, experience: cv.experience })}
      Job: ${JSON.stringify({ title: job.title, skillsRequired: job.skillsRequired, description: job.description })}

      Return the result as a JSON object with:
      - tips (array of strings)
      - keywords (array of strings of missing important skills/keywords)
    `;

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert HR consultant providing CV feedback.",
          },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message.content;
      if (!content) throw new Error("Failed to get CV feedback with AI");

      return JSON.parse(content);
    } catch (error: any) {
      console.warn("OpenAI Feedback Error (using fallback):", error.message);
      return {
        tips: [
          "Highlight your experience with specific tools mentioned in the job description.",
          "Quantify your achievements (e.g., 'improved efficiency by 20%').",
          "Tailor your professional summary to match the company's industry.",
        ],
        keywords: job.skillsRequired.filter((s) => !cv.skills.includes(s)),
      };
    }
  }

  async getInterviewQuestions(cv: CV, job: Job): Promise<string[]> {
    const prompt = `
      Based on the following CV and Job Description, generate 5-7 professional interview questions.
      Include a mix of technical questions based on the candidate's skills and behavioral questions tailored to the job role.
      
      CV: ${JSON.stringify({ skills: cv.skills, experience: cv.experience })}
      Job: ${JSON.stringify({ title: job.title, description: job.description })}

      Return the result as a JSON object with:
      - questions (array of strings)
    `;

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert interviewer and HR manager.",
          },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message.content;
      if (!content)
        throw new Error("Failed to generate interview questions with AI");

      const parsed = JSON.parse(content);
      return parsed.questions;
    } catch (error: any) {
      console.warn(
        "OpenAI Interview Prep Error (using fallback):",
        error.message,
      );
      return [
        `Can you describe your experience with ${cv.skills.slice(0, 2).join(" and ")} in the context of a ${job.title} role?`,
        "What was the most challenging project you worked on, and how did you handle it?",
        `How do your skills align with the requirements of ${job.company}?`,
        "Tell me about a time you had to learn a new technology quickly.",
        "Where do you see yourself in 5 years in terms of professional growth?",
      ];
    }
  }
}
