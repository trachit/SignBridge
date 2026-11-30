import { afterEach, describe, expect, it } from "vitest";
import { readSignLanguage, saveSignLanguage } from "./signLanguage";

afterEach(() => window.localStorage.clear());

describe("sign language preference", () => {
  it("defaults to ASL", () => {
    expect(readSignLanguage()).toBe("ASL");
  });

  it("persists and restores JSL", () => {
    saveSignLanguage("JSL");
    expect(readSignLanguage()).toBe("JSL");
  });
});
