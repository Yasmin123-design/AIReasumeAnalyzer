import type { ScrapingService } from '../../domain/services/ScrapingService.js';

export class MockLinkedInScraper implements ScrapingService {
  async scrapeLinkedInProfile(url: string): Promise<string> {
    // In a real scenario, use Puppeteer or an external API like Proxycurl
    // For now, we return a mock long string representing a profile
    console.log(`Scraping LinkedIn profile from: ${url}`);
    
    return `
      LinkedIn Profile: John Doe
      Headline: Senior Full Stack Developer at Tech Solutions
      Summary: Experienced developer with 8+ years in Node.js, React, and MongoDB.
      Experience:
      - Senior Developer at Tech Solutions (2020 - Present): Scaling microservices.
      - Junior Developer at StartUp Inc (2016 - 2020): Building UI components.
      Education:
      - BS in Computer Science, State University (2012 - 2016).
      Skills: JavaScript, TypeScript, Node.js, React, MongoDB, Docker, AWS.
    `;
  }
}
