import type { Prediction } from "../types/api";

/**
 * Require a stable label across several camera samples before presenting it.
 * Confirmation suppresses repeats of the same held pose until two consecutive
 * no-hand samples re-arm it; distinct stable labels remain immediately usable.
 */
export class PredictionFilter {
  private candidate: string | null = null;
  private streak = 0;
  private noHandStreak = 0;
  private confirmedLabel: string | null = null;

  constructor(private readonly stableSamples = 3, private readonly rearmSamples = 2) {}

  observe(result: Prediction): Prediction {
    if (result.status === "no_hand") {
      this.candidate = null;
      this.streak = 0;
      this.noHandStreak += 1;
      if (this.noHandStreak >= this.rearmSamples) this.confirmedLabel = null;
      return result;
    }
    this.noHandStreak = 0;
    if (result.status !== "prediction" || !result.predicted_class) {
      this.candidate = null;
      this.streak = 0;
      return result;
    }

    if (this.candidate === result.predicted_class) this.streak += 1;
    else {
      this.candidate = result.predicted_class;
      this.streak = 1;
    }
    if (this.streak < this.stableSamples) {
      return {
        ...result,
        status: "uncertain",
        predicted_class: null,
        message: `Hold the handshape steady (${this.streak}/${this.stableSamples} stable frames).`,
      };
    }
    if (this.confirmedLabel === result.predicted_class) {
      return { ...result, status: "uncertain", predicted_class: null, message: "Letter already added. Briefly remove your hand to enter it again." };
    }
    return result;
  }

  confirm(label: string): void {
    this.confirmedLabel = label;
  }

  reset(): void {
    this.candidate = null;
    this.streak = 0;
    this.noHandStreak = 0;
    this.confirmedLabel = null;
  }
}
