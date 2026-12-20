import { randomUUID } from "node:crypto";
import type { CreateMusicInput, CreateVideoInput, ProviderJob, ProviderStatus, SondoProvider } from "../types.js";
import { InMemoryJobStore } from "../store.js";

export class SondoMockProvider implements SondoProvider {
  constructor(private readonly store: InMemoryJobStore) {}
  async status(): Promise<ProviderStatus> {
    return {
      provider: "sondo", connected: false, mode: "mock",
      liveOperationsEnabled: false, adapterImplemented: true,
      note: "Mock mode only. No Sondo account or live API is contacted."
    };
  }
  async createMusic(input: CreateMusicInput): Promise<ProviderJob> {
    const now = new Date().toISOString();
    return this.store.save({
      id: "mock_music_" + randomUUID(), provider: "sondo", kind: "music",
      status: "simulated", simulated: true, createdAt: now, updatedAt: now,
      message: "Simulated request recorded. No audio was generated and no Sondo service was contacted.",
      metadata: { title: input.title, genre: input.genre, instrumental: input.instrumental ?? false, durationSeconds: input.durationSeconds }
    }, input.idempotencyKey);
  }
  async createVideo(input: CreateVideoInput): Promise<ProviderJob> {
    const now = new Date().toISOString();
    return this.store.save({
      id: "mock_video_" + randomUUID(), provider: "sondo", kind: "music_video",
      status: "simulated", simulated: true, createdAt: now, updatedAt: now,
      message: "Simulated request recorded. No video was generated and no Sondo service was contacted.",
      metadata: { title: input.title, aspectRatio: input.aspectRatio, resolution: input.resolution, showLyrics: input.showLyrics ?? false }
    }, input.idempotencyKey);
  }
  async getJob(id: string): Promise<ProviderJob> {
    const job = this.store.get(id);
    if (!job) throw new Error("JOB_NOT_FOUND");
    return job;
  }
}
