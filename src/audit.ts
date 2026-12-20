interface AuditEvent {
  event: string;
  at: string;
  jobId?: string;
  detail?: Record<string, string | number | boolean>;
}

/** Metadata-only audit logging. Never pass prompts, lyrics, tokens, or media. */
export function audit(event: string, detail: Omit<AuditEvent, "event" | "at"> = {}): void {
  process.stderr.write(JSON.stringify({ event, at: new Date().toISOString(), ...detail }) + "\n");
}
