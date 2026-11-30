import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDownToLine, Camera, Check, CircleHelp, Copy, LoaderCircle, RotateCcw, Square, Trash2, Video, Wifi, WifiOff } from "lucide-react";
import { api } from "../services/api";
import type { HistoryItem, ModelStatus, Prediction, SignLanguage } from "../types/api";
import { useCamera } from "../hooks/useCamera";
import { PredictionFilter } from "../services/predictionFilter";
import { readSignLanguage, saveSignLanguage, signLanguageConfig } from "../services/signLanguage";
import { LanguageSelection } from "../components/LanguageSelection";

export function Studio() {
  const camera = useCamera();
  const [signLanguage, setSignLanguage] = useState<SignLanguage>(readSignLanguage);
  const [model, setModel] = useState<ModelStatus | null>(null);
  const [connected, setConnected] = useState<boolean | null>(null);
  const [apiError, setApiError] = useState("");
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [recognizing, setRecognizing] = useState(false);
  const [text, setText] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyError, setHistoryError] = useState("");
  const requestActive = useRef(false);
  const predictionFilter = useRef(new PredictionFilter());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const refresh = useCallback(async () => {
    try {
      const [health, records] = await Promise.all([api.health(), api.history()]);
      setConnected(true);
      setModel(health.model);
      setHistory(records);
      setApiError("");
    } catch (error) {
      setConnected(false);
      setApiError(error instanceof Error ? error.message : "API unavailable.");
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  useEffect(() => {
    if (signLanguage !== "ASL" || camera.state !== "active" || !model?.loaded) return;
    const run = async () => {
      const video = camera.videoRef.current;
      if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || requestActive.current) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      requestActive.current = true;
      setRecognizing(true);
      try {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext("2d");
        if (!context) return;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL("image/jpeg", 0.78);
        setPrediction(predictionFilter.current.observe(await api.predict(data, "ASL")));
      } catch (error) {
        setPrediction({ status: "processing_error", processing_ms: 0, message: error instanceof Error ? error.message : "Recognition request failed." });
      } finally {
        requestActive.current = false;
        setRecognizing(false);
      }
    };
    const timer = window.setInterval(() => { void run(); }, 1400);
    void run();
    return () => window.clearInterval(timer);
  }, [camera.state, camera.videoRef, model?.loaded, signLanguage]);

  const changeSignLanguage = (language: SignLanguage) => {
    if (language === signLanguage) return;
    setSignLanguage(language);
    saveSignLanguage(language);
    setPrediction(null);
    setRecognizing(false);
    predictionFilter.current.reset();
  };

  const confirmLetter = async () => {
    if (signLanguage !== "ASL" || prediction?.status !== "prediction" || !prediction.predicted_class) return;
    predictionFilter.current.confirm(prediction.predicted_class);
    const nextText = text + prediction.predicted_class;
    setText(nextText);
    textRef.current?.focus();
    try {
      const item = await api.saveHistory({
        text: nextText,
        predicted_class: prediction.predicted_class,
        confidence: prediction.confidence ?? null,
        processing_ms: prediction.processing_ms,
        sign_language: "ASL",
      });
      setHistory((items) => [item, ...items]);
      setHistoryError("");
    } catch (error) {
      setHistoryError(error instanceof Error ? error.message : "Could not save history.");
    }
  };

  const undo = () => setText((value) => value.slice(0, -1));
  const clear = async () => {
    setText("");
    try { await api.clearHistory(); setHistory([]); setHistoryError(""); }
    catch (error) { setHistoryError(error instanceof Error ? error.message : "Could not clear history."); }
  };
  const copy = async () => {
    if (!text) return;
    try { await navigator.clipboard.writeText(text); setHistoryError("Text copied to clipboard."); }
    catch { setHistoryError("Clipboard access is unavailable. Select the text and copy it manually."); }
  };
  const selectHistory = (item: HistoryItem) => setText(item.text);

  const statusText = signLanguage === "JSL"
    ? "JSL model unavailable"
    : !connected
      ? "API disconnected"
      : model?.loaded
        ? "ASL recognition ready"
        : "ASL model unavailable";
  const statusClass = signLanguage === "JSL" || !connected ? "status-neutral" : model?.loaded ? "status-good" : "status-neutral";

  return <section className="studio-page page-width">
    <div className="studio-heading">
      <div><div className="eyebrow">SIGNBRIDGE / WORKSPACE</div><h1>Translation <em>studio</em></h1><p>Use a separate recognition workflow for ASL or JSL.</p></div>
      <span className={`status-pill ${statusClass}`}><span />{statusText}</span>
    </div>
    <LanguageSelection
      value={signLanguage}
      aslAvailable={model?.loaded ?? false}
      backendConnected={connected === true}
      onChange={changeSignLanguage}
    />
    {signLanguage === "JSL" && <div className="notice notice-warn"><CircleHelp size={19} /><div><strong>Japanese Sign Language model not available</strong><p>JSL is a separate language and is not yet supported by the recognition backend. The camera preview remains available, but no JSL predictions or fabricated results are sent.</p></div></div>}
    {signLanguage === "ASL" && !model?.loaded && connected && <div className="notice notice-warn"><CircleHelp size={19} /><div><strong>{model?.state === "error" ? "ASL recognition model failed to load" : "ASL recognition model not installed"}</strong><p>{model?.state === "error" ? model.message : "The camera preview and text composer are available, but no predictions can be made until a trained ASL model is installed."} See <a href="/docs">training instructions</a>.</p></div></div>}
    {!connected && <div className="notice notice-error"><WifiOff size={19} /><div><strong>Backend connection unavailable</strong><p>{apiError || "Start the FastAPI server and refresh status."}</p></div><button className="button button-small" onClick={() => void refresh()}>Retry connection</button></div>}

    <div className="studio-grid">
      <section className="panel camera-panel" aria-label="Camera and recognition">
        <div className="panel-header"><div><span className="panel-kicker">01 / INPUT</span><h2>Camera view</h2></div><span className={`live-indicator ${camera.state === "active" ? "is-live" : ""}`}><span />{camera.state === "active" ? "CAMERA ON" : "CAMERA OFF"}</span></div>
        <div className="camera-frame">
          <video ref={camera.videoRef} className={camera.state === "active" ? "camera-video visible" : "camera-video"} muted playsInline aria-label="Live camera preview" />
          {camera.state !== "active" && <div className="camera-placeholder"><div className="camera-placeholder-icon"><Camera size={25} /></div><strong>{camera.state === "requesting" ? "Waiting for camera permission…" : "Your camera stays off until you choose."}</strong><span>{camera.state === "error" ? camera.error : "Enable your camera to preview handshapes. Video is not stored."}</span></div>}
          {recognizing && <div className="processing-tag"><LoaderCircle size={14} className="spin" /> Processing frame</div>}
        </div>
        <canvas ref={canvasRef} className="sr-only" aria-hidden="true" />
        <div className="camera-controls">
          {camera.state === "active" ? <button className="button button-secondary" onClick={camera.stop}><Square size={15} /> Stop camera</button> : <button className="button button-primary" onClick={() => void camera.start()} disabled={camera.state === "requesting"}>{camera.state === "requesting" ? <LoaderCircle size={16} className="spin" /> : <Video size={16} />} {camera.state === "requesting" ? "Connecting…" : "Enable camera"}</button>}
          {camera.devices.length > 1 && <label className="device-select"><span className="sr-only">Choose camera</span><select aria-label="Choose camera" value={camera.deviceId} onChange={(event) => { camera.setDeviceId(event.target.value); if (camera.state === "active") window.setTimeout(() => void camera.start(), 0); }}>{camera.devices.map((device, index) => <option key={device.deviceId} value={device.deviceId}>{device.label || `Camera ${index + 1}`}</option>)}</select></label>}
          <span className="capture-note"><Wifi size={14} /> {signLanguage === "ASL" && camera.state === "active" && model?.loaded ? "ASL still frame every 1.4 seconds" : signLanguage === "JSL" ? "JSL frames not sent" : "No frames sent"}</span>
        </div>
        <div className="camera-privacy"><ShieldIcon /> Camera access is local to this session. Frames are not saved.</div>
      </section>

      <section className="panel prediction-panel" aria-label="Recognition result">
        <div className="panel-header"><div><span className="panel-kicker">02 / RECOGNITION</span><h2>{signLanguage === "ASL" ? "Letter suggestion" : "JSL recognition"}</h2></div><span className="micro-label">{signLanguage === "JSL" ? "MODEL UNAVAILABLE" : model?.loaded ? "ASL STATIC ALPHABET" : "WAITING FOR ASL MODEL"}</span></div>
        <div className="prediction-display" aria-live="polite" aria-atomic="true">
          <span className="prediction-overline">{signLanguage === "JSL" ? "JAPANESE SIGN LANGUAGE" : recognizing ? "ANALYZING ASL FRAME" : prediction?.status === "prediction" ? "SUGGESTED ASL LETTER" : "NO LETTER CONFIRMED"}</span>
          <div className="prediction-letter">{signLanguage === "ASL" && prediction?.status === "prediction" ? prediction.predicted_class : <span>—</span>}</div>
          <p>{signLanguage === "JSL" ? "JSL recognition is not implemented yet. ASL predictions are not reused for JSL." : prediction?.message || (model?.loaded ? "Show one hand clearly in view to begin." : "A trained ASL classifier is required for recognition.")}</p>
          {prediction?.confidence != null && <div className="confidence-row"><span>Model score</span><div className="confidence-track"><span style={{ width: `${Math.round(prediction.confidence * 100)}%` }} /></div><strong>{Math.round(prediction.confidence * 100)}%</strong></div>}
          {prediction && <div className="latency">{prediction.processing_ms.toFixed(0)} ms processing · model score is not a guarantee of accuracy</div>}
        </div>
        <button className="button button-primary confirm-button" onClick={() => void confirmLetter()} disabled={signLanguage !== "ASL" || prediction?.status !== "prediction"}><Check size={17} /> {signLanguage === "ASL" ? "Add letter to text" : "JSL model unavailable"}</button>
        <p className="confirm-hint">{signLanguage === "ASL" ? "ASL predictions are suggestions. Review each letter before adding it." : "ASL and JSL use separate recognition systems."}</p>
      </section>
    </div>

    <div className="studio-bottom-grid">
      <section className="panel composition-panel">
        <div className="panel-header"><div><span className="panel-kicker">03 / COMPOSE</span><h2>Your text</h2></div><span className="char-count">{text.length} / 2000</span></div>
        <label className="sr-only" htmlFor="translation-text">Composed text</label>
        <textarea id="translation-text" ref={textRef} value={text} lang={signLanguageConfig[signLanguage].locale} maxLength={2000} onChange={(event) => setText(event.target.value)} placeholder={signLanguage === "JSL" ? "日本語のテキストを入力・編集できます。" : "Confirmed ASL letters will appear here. You can also type or edit text."} />
        <div className="compose-actions"><div><button className="icon-button" onClick={undo} disabled={!text} aria-label="Undo last character"><RotateCcw size={16} /></button><button className="icon-button" onClick={() => void copy()} disabled={!text} aria-label="Copy text"><Copy size={16} /></button><button className="icon-button danger-icon" onClick={() => void clear()} disabled={!text && !history.length} aria-label="Clear text and history"><Trash2 size={16} /></button></div><span>{historyError || "Text is only saved to local history when a letter is confirmed."}</span></div>
      </section>
      <section className="panel history-panel">
        <div className="panel-header"><div><span className="panel-kicker">RECENT ACTIVITY</span><h2>History</h2></div><ArrowDownToLine size={17} className="history-icon" /></div>
        {history.length ? <div className="history-list">{history.slice(0, 6).map((item) => <button className="history-row" key={item.id} onClick={() => selectHistory(item)}><span className="history-letter">{item.sign_language || "ASL"}</span><span className="history-copy"><strong lang={(item.sign_language || "ASL") === "JSL" ? "ja" : "en"}>{item.text}</strong><small>{item.sign_language || "ASL"} · {new Date(item.created_at).toLocaleString()}</small></span><span className="history-arrow">↗</span></button>)}</div> : <div className="empty-history"><div><ArrowDownToLine size={19} /></div><strong>No saved entries yet</strong><span>Confirmed ASL entries will be available here.</span></div>}
      </section>
    </div>
    <p className="studio-disclaimer"><CircleHelp size={15} /> Static ASL alphabet recognition is not full ASL translation. JSL is distinct and requires a separate trained recognition system.</p>
  </section>;
}

function ShieldIcon() { return <span className="privacy-check"><Check size={11} /></span>; }
