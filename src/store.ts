import type { ProviderJob } from "./types.js";

export class InMemoryJobStore {
  private readonly jobs = new Map<string, ProviderJob>();
  private readonly idempotency = new Map<string, string>();

  save(job: ProviderJob, idempotencyKey?: string): ProviderJob {
    if (idempotencyKey) {
      const key = "sondo:" + idempotencyKey;
      const existingId = this.idempotency.get(key);
      if (existingId) {
        const existing = this.jobs.get(existingId);
        if (existing) return existing;
      }
      this.idempotency.set(key, job.id);
    }
    this.jobs.set(job.id, job);
    return job;
  }

  get(id: string): ProviderJob | undefined { return this.jobs.get(id); }
  list(): ProviderJob[] { return [...this.jobs.values()]; }
}
