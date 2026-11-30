export interface ModelStatus {
  loaded: boolean;
  state: "loaded" | "unavailable" | "error";
  model_type: string | null;
  supported_classes: string[];
  message: string;
}

export interface HealthResponse {
  status: "ok";
  version: string;
  model: ModelStatus;
  database: "ok" | "error";
}

export interface Prediction {
  status: "prediction" | "uncertain" | "no_hand" | "model_unavailable" | "processing_error";
  predicted_class?: string | null;
  confidence?: number | null;
  processing_ms: number;
  message: string;
}

export interface HistoryItem {
  id: number;
  text: string;
  predicted_class: string | null;
  confidence: number | null;
  processing_ms: number | null;
  created_at: string;
  sign_language?: SignLanguage;
}

export type SignLanguage = "ASL" | "JSL";

export interface RecognitionRequest {
  image: string;
  sign_language: SignLanguage;
}

export type HistoryCreate = Omit<HistoryItem, "id" | "created_at"> & {
  sign_language: SignLanguage;
};
