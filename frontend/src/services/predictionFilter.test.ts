import { describe, expect, it } from "vitest";
import { PredictionFilter } from "./predictionFilter";
import type { Prediction } from "../types/api";

const sample = (status: Prediction["status"], label?: string): Prediction => ({
  status,
  predicted_class: label ?? null,
  confidence: label ? 0.9 : null,
  processing_ms: 12,
  message: "sample",
});

describe("PredictionFilter", () => {
  it("requires repeated matching predictions before showing a letter", () => {
    const filter = new PredictionFilter(3);
    expect(filter.observe(sample("prediction", "A")).status).toBe("uncertain");
    expect(filter.observe(sample("prediction", "A")).status).toBe("uncertain");
    expect(filter.observe(sample("prediction", "A")).status).toBe("prediction");
  });

  it("suppresses repeats until hand removal and accepts a stable changed letter", () => {
    const filter = new PredictionFilter(1, 2);
    expect(filter.observe(sample("prediction", "A")).status).toBe("prediction");
    filter.confirm("A");
    expect(filter.observe(sample("prediction", "A")).status).toBe("uncertain");
    filter.observe(sample("no_hand"));
    filter.observe(sample("no_hand"));
    expect(filter.observe(sample("prediction", "A")).status).toBe("prediction");
  });
});
