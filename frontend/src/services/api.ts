import type { HealthResponse, HistoryCreate, HistoryItem, ModelStatus, Prediction, RecognitionRequest, SignLanguage } from "../types/api";

const baseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");
type Guard<T> = (value: unknown) => value is T;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isModelStatus = (value: unknown): value is ModelStatus =>
  isObject(value) && typeof value.loaded === "boolean" &&
  ["loaded", "unavailable", "error"].includes(String(value.state)) &&
  (typeof value.model_type === "string" || value.model_type === null) &&
  Array.isArray(value.supported_classes) && value.supported_classes.every((item) => typeof item === "string") &&
  typeof value.message === "string";
const isHealth = (value: unknown): value is HealthResponse =>
  isObject(value) && value.status === "ok" && typeof value.version === "string" &&
  isModelStatus(value.model) && ["ok", "error"].includes(String(value.database));
const isPrediction = (value: unknown): value is Prediction =>
  isObject(value) && ["prediction", "uncertain", "no_hand", "model_unavailable", "processing_error"].includes(String(value.status)) &&
  typeof value.processing_ms === "number" && typeof value.message === "string" &&
  (value.predicted_class === undefined || typeof value.predicted_class === "string" || value.predicted_class === null) &&
  (value.confidence === undefined || typeof value.confidence === "number" || value.confidence === null);
const isHistoryItem = (value: unknown): value is HistoryItem =>
  isObject(value) && typeof value.id === "number" && typeof value.text === "string" &&
  typeof value.created_at === "string" &&
  (typeof value.predicted_class === "string" || value.predicted_class === null) &&
  (typeof value.confidence === "number" || value.confidence === null) &&
  (typeof value.processing_ms === "number" || value.processing_ms === null) &&
  (value.sign_language === undefined || value.sign_language === "ASL" || value.sign_language === "JSL");

async function request<T>(path: string, guard: Guard<T>, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      headers: { ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { detail?: string } | null;
      throw new Error(body?.detail || `Request failed (${response.status})`);
    }
    if (response.status === 204) return undefined as T;
    const body: unknown = await response.json();
    if (!guard(body)) throw new Error("The API returned an unexpected response.");
    return body;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw new Error("The API request timed out.");
    if (error instanceof TypeError) throw new Error("Cannot reach the SignBridge API.");
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

export const api = {
  health: () => request("/api/health", isHealth),
  modelStatus: () => request("/api/model/status", isModelStatus),
  predict: (image: string, signLanguage: SignLanguage = "ASL") => {
    const payload: RecognitionRequest = { image, sign_language: signLanguage };
    return request("/api/predict", isPrediction, { method: "POST", body: JSON.stringify(payload) });
  },
  history: () => request("/api/history", (value): value is HistoryItem[] => Array.isArray(value) && value.every(isHistoryItem)),
  saveHistory: (record: HistoryCreate) => request("/api/history", isHistoryItem, { method: "POST", body: JSON.stringify(record) }),
  clearHistory: () => request("/api/history", (value): value is undefined => value === undefined, { method: "DELETE" }),
};
