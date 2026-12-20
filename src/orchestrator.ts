import type { CreateMusicInput, CreateVideoInput, ProviderJob, SondoProvider } from "./types.js";
import { audit } from "./audit.js";

export class SondoOrchestrator {
  constructor(private readonly provider: SondoProvider) {}
  async createMusic(input: CreateMusicInput): Promise<ProviderJob> {
    audit("sondo.music.requested");
    const job = await this.provider.createMusic(input);
    audit("sondo.music.accepted", { jobId: job.id });
    return job;
  }
  async createVideo(input: CreateVideoInput): Promise<ProviderJob> {
    audit("sondo.video.requested");
    const job = await this.provider.createVideo(input);
    audit("sondo.video.accepted", { jobId: job.id });
    return job;
  }
}
