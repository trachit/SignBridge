import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";

const response = (body: unknown, ok = true): Response => ({
  ok,
  status: ok ? 200 : 503,
  json: async () => body,
} as Response);

afterEach(() => vi.unstubAllGlobals());

describe("API service", () => {
  it("validates a model status response", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => response({
      loaded: false,
      state: "unavailable",
      model_type: null,
      supported_classes: [],
      message: "No trained model is installed.",
    })));
    await expect(api.modelStatus()).resolves.toMatchObject({ loaded: false, state: "unavailable" });
  });

  it("rejects response data that does not match the contract", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => response({ loaded: "yes" })));
    await expect(api.modelStatus()).rejects.toThrow(/unexpected response/i);
  });

  it("converts network failures into a useful connection error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("offline"); }));
    await expect(api.health()).rejects.toThrow(/cannot reach/i);
  });
});
