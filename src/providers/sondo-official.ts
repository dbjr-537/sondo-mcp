import type { CreateMusicInput, CreateVideoInput, ProviderJob, ProviderStatus, SondoProvider } from "../types.js";
import { assertOfficialSondoConfigured, evaluateOfficialGate } from "../config.js";

/** Safe placeholder: makes no HTTP requests and contains no guessed API paths. */
export class SondoOfficialProvider implements SondoProvider {
  async status(): Promise<ProviderStatus> {
    const gate = evaluateOfficialGate();
    return {
      provider: "sondo", connected: false, mode: "official",
      liveOperationsEnabled: false, adapterImplemented: false,
      note: gate.reason + " The official adapter is not implemented; live operations remain blocked."
    };
  }
  async createMusic(_input: CreateMusicInput): Promise<ProviderJob> {
    assertOfficialSondoConfigured();
    throw new Error("SONDO_ADAPTER_NOT_IMPLEMENTED: a contract-tested adapter is required before live operations.");
  }
  async createVideo(_input: CreateVideoInput): Promise<ProviderJob> {
    assertOfficialSondoConfigured();
    throw new Error("SONDO_ADAPTER_NOT_IMPLEMENTED: a contract-tested adapter is required before live operations.");
  }
  async getJob(_id: string): Promise<ProviderJob> {
    assertOfficialSondoConfigured();
    throw new Error("SONDO_ADAPTER_NOT_IMPLEMENTED: a contract-tested adapter is required before live operations.");
  }
}
