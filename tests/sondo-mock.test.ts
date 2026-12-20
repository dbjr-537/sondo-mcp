import { describe, expect, it } from "vitest";
import { InMemoryJobStore } from "../src/store.js";
import { SondoMockProvider } from "../src/providers/sondo-mock.js";

describe("Sondo mock provider", () => {
  it("creates a simulated music job and no media", async () => {
    const provider = new SondoMockProvider(new InMemoryJobStore());
    const job = await provider.createMusic({ prompt: "instrumental test", idempotencyKey: "music-test-0001" });
    expect(job.provider).toBe("sondo");
    expect(job.kind).toBe("music");
    expect(job.status).toBe("simulated");
    expect(job.simulated).toBe(true);
    expect(job.message).toContain("No audio was generated");
  });
  it("returns the same job for a repeated idempotency key", async () => {
    const provider = new SondoMockProvider(new InMemoryJobStore());
    const input = { prompt: "same request", idempotencyKey: "same-request-0001" };
    const first = await provider.createMusic(input);
    const second = await provider.createMusic(input);
    expect(second.id).toBe(first.id);
  });
  it("creates a simulated video record only", async () => {
    const provider = new SondoMockProvider(new InMemoryJobStore());
    const job = await provider.createVideo({
      audioAssetId: "test-audio", prompt: "visual test", aspectRatio: "16:9",
      resolution: "hd", idempotencyKey: "video-test-0001"
    });
    expect(job.kind).toBe("music_video");
    expect(job.simulated).toBe(true);
    expect(job.message).toContain("No video was generated");
  });
});
