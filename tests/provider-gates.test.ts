import { afterEach, describe, expect, it } from "vitest";
import { evaluateOfficialGate } from "../src/config.js";

const original = { ...process.env };
afterEach(() => {
  for (const key of Object.keys(process.env)) if (!(key in original)) delete process.env[key];
  Object.assign(process.env, original);
});

describe("official Sondo API access gate", () => {
  it("is disabled by default", () => {
    delete process.env.SONDO_OFFICIAL_API_ENABLED;
    expect(evaluateOfficialGate().enabled).toBe(false);
    expect(evaluateOfficialGate().ready).toBe(false);
  });
  it("requires authorization configuration fields", () => {
    process.env.SONDO_OFFICIAL_API_ENABLED = "true";
    delete process.env.SONDO_API_BASE_URL;
    delete process.env.SONDO_API_KEY;
    delete process.env.SONDO_API_CONTRACT_VERSION;
    delete process.env.SONDO_API_CONTRACT_PATH;
    const result = evaluateOfficialGate();
    expect(result.ready).toBe(false);
    expect(result.missing.length).toBe(4);
  });
  it("rejects non-HTTPS API base URLs", () => {
    process.env.SONDO_OFFICIAL_API_ENABLED = "true";
    process.env.SONDO_API_BASE_URL = "http://api.example.test";
    process.env.SONDO_API_KEY = "test";
    process.env.SONDO_API_CONTRACT_VERSION = "v1";
    process.env.SONDO_API_CONTRACT_PATH = "/restricted/contract.json";
    expect(evaluateOfficialGate().ready).toBe(false);
  });
  it("does not treat configured values as a live adapter", () => {
    process.env.SONDO_OFFICIAL_API_ENABLED = "true";
    process.env.SONDO_API_BASE_URL = "https://api.example.test";
    process.env.SONDO_API_KEY = "test";
    process.env.SONDO_API_CONTRACT_VERSION = "v1";
    process.env.SONDO_API_CONTRACT_PATH = "/restricted/contract.json";
    expect(evaluateOfficialGate().ready).toBe(true);
    expect(evaluateOfficialGate().reason).toContain("adapter is not implemented");
  });
});
