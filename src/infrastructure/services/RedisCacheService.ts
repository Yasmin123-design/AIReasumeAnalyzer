import { createClient } from "redis";
import type { CacheService } from "../../domain/services/CacheService.js";

export class RedisCacheService implements CacheService {
  private client;
  private isConnected = false;

  constructor() {
    this.client = createClient({
      url: process.env["REDIS_URL"] || "redis://localhost:6379",
    });

    this.client.on("error", (err) => {
      console.error("Redis Client Error:", err);
      this.isConnected = false;
    });

    this.client.on("connect", () => {
      console.log("✅ Redis connected successfully");
      this.isConnected = true;
    });

    this.connect();
  }

  private async connect() {
    try {
      await this.client.connect();
    } catch (error: any) {
      console.error("❌ Failed to connect to Redis:", error.message);
      console.log("⚠️ Continuing without cache...");
    }
  }

  async get(key: string): Promise<string | null> {
    if (!this.isConnected) return null;

    try {
      return await this.client.get(key);
    } catch (error: any) {
      console.error("Redis GET error:", error.message);
      return null;
    }
  }

  async set(
    key: string,
    value: string,
    ttlSeconds: number = 86400,
  ): Promise<void> {
    if (!this.isConnected) return;

    try {
      await this.client.setEx(key, ttlSeconds, value);
    } catch (error: any) {
      console.error("Redis SET error:", error.message);
    }
  }

  async delete(key: string): Promise<void> {
    if (!this.isConnected) return;

    try {
      await this.client.del(key);
    } catch (error: any) {
      console.error("Redis DELETE error:", error.message);
    }
  }

  async disconnect() {
    if (this.isConnected) {
      await this.client.disconnect();
    }
  }
}
