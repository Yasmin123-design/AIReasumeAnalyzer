import puppeteer from "puppeteer";
import type { ScrapingService } from "../../domain/services/ScrapingService.js";

export class PuppeteerLinkedInScraper implements ScrapingService {
  async scrapeLinkedInProfile(url: string): Promise<string> {
    console.log(`Starting real LinkedIn scraping for: ${url}`);

    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    try {
      const page = await browser.newPage();

      await page.setUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      );

      await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

      await page
        .waitForSelector("main", { timeout: 10000 })
        .catch(() =>
          console.log("Main selector not found, proceeding with body"),
        );

      const profileData = await page.evaluate(() => {
        const mainContent = document.querySelector("main") || document.body;
        return mainContent.innerText;
      });

      if (!profileData || profileData.trim().length < 100) {
        throw new Error(
          "Failed to extract meaningful content from LinkedIn profile. The profile might be private or protected by a CAPTCHA.",
        );
      }

      return profileData;
    } catch (error: any) {
      console.error("Puppeteer Scraping Error:", error.message);
      throw new Error(`LinkedIn Scraping Failed: ${error.message}`);
    } finally {
      await browser.close();
    }
  }
}
