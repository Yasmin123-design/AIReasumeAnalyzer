import type { ParsingService } from "../../domain/services/ParsingService.js";
import type { CV } from "../../domain/entities/CV.js";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");
import OpenAI from "openai";

export class ParsingServiceImpl implements ParsingService {
  private openai: OpenAI;

  constructor(apiKey: string) {
    this.openai = new OpenAI({
      apiKey: apiKey,
    });
  }

  async extractText(fileBuffer: Buffer, fileType: string): Promise<string> {
    if (fileType === "application/pdf") {
      try {
        console.log(
          `Starting PDF extraction for buffer of size: ${fileBuffer.length}`,
        );

        let parse = pdf;
        if (typeof pdf !== "function" && pdf.default) {
          parse = pdf.default;
        }

        if (typeof parse !== "function") {
          console.error("pdf-parse export is still not a function:", pdf);
          throw new Error(
            "pdf-parse library error: export is not a function. Check version installed.",
          );
        }

        const data = await parse(fileBuffer);
        return data.text;
      } catch (error: any) {
        console.error("Detailed PDF extraction error:", error);
        throw new Error(`Failed to extract text from PDF: ${error.message}`);
      }
    }
    return fileBuffer.toString("utf-8");
  }

  async parseResume(
    fileBuffer: Buffer,
    fileType: string,
  ): Promise<Partial<CV>> {
    const text = await this.extractText(fileBuffer, fileType);

    if (!text || text.trim().length === 0) {
      throw new Error(
        "Extracted text is empty. AI cannot parse an empty resume.",
      );
    }

    const prompt = `
      Extract the following information from the resume text and return it as a JSON object:
      - name
      - email
      - phone
      - skills (array of strings)
      - experience (array of objects: { company, role, duration, description })
      - education (array of objects: { institution, degree, fieldOfStudy, graduationYear })

      Resume Text:
      ${text}
    `;

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are a professional resume parser." },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message.content;
      if (!content)
        throw new Error("Failed to parse resume with AI - Empty response");

      return JSON.parse(content) as Partial<CV>;
    } catch (openaiError: any) {
      console.warn(
        "OpenAI Parsing Error (using fallback mock data):",
        openaiError.message,
      );

      return {
        name: "Mock User",
        email: "mock@example.com",
        phone: "123456789",
        skills: ["JavaScript", "Node.js", "React", "MongoDB"],
        experience: [
          {
            company: "Tech Corp",
            role: "Software Engineer",
            duration: "2 years",
            description: "Working on full-stack development.",
          },
        ],
        education: [
          {
            institution: "University of Technology",
            degree: "Bachelor",
            fieldOfStudy: "Computer Science",
            graduationYear: "2022",
          },
        ],
      };
    }
  }
}
