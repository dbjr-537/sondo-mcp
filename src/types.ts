export type JobKind = "music" | "music_video";
export type JobStatus = "simulated" | "queued" | "processing" | "completed" | "failed" | "blocked";

export interface CreateMusicInput {
  prompt: string;
  lyrics?: string | undefined;
  title?: string | undefined;
  genre?: string | undefined;
  vocalGender?: "male" | "female" | "duet" | "instrumental" | "unspecified" | undefined;
  instrumental?: boolean | undefined;
  durationSeconds?: number | undefined;
  projectId?: string | undefined;
  idempotencyKey: string;
}

export interface CreateVideoInput {
  audioAssetId: string;
  prompt: string;
  title?: string | undefined;
  aspectRatio: "16:9" | "9:16" | "1:1";
  resolution: "sd" | "hd";
  mainCharacterImageId?: string | undefined;
  supportingCharacterImageId?: string | undefined;
  showLyrics?: boolean | undefined;
  templateId?: string | undefined;
  idempotencyKey: string;
}

export interface ProviderJob {
  id: string;
  provider: "sondo";
  kind: JobKind;
  status: JobStatus;
  simulated: boolean;
  createdAt: string;
  updatedAt: string;
  externalId?: string;
  resultUrl?: string;
  errorCode?: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface ProviderStatus {
  provider: "sondo";
  connected: boolean;
  mode: "mock" | "official";
  liveOperationsEnabled: boolean;
  adapterImplemented: boolean;
  note: string;
}

export interface SondoProvider {
  status(): Promise<ProviderStatus>;
  createMusic(input: CreateMusicInput): Promise<ProviderJob>;
  createVideo(input: CreateVideoInput): Promise<ProviderJob>;
  getJob(id: string): Promise<ProviderJob>;
}
