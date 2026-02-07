export interface ScrapingService {
  scrapeLinkedInProfile(url: string): Promise<string>;
}
