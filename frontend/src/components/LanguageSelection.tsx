import { Check, Languages } from "lucide-react";
import type { SignLanguage } from "../types/api";
import { signLanguageConfig } from "../services/signLanguage";

interface LanguageSelectionProps {
  value: SignLanguage;
  aslAvailable: boolean;
  backendConnected: boolean;
  onChange: (language: SignLanguage) => void;
}

export function LanguageSelection({
  value,
  aslAvailable,
  backendConnected,
  onChange,
}: LanguageSelectionProps) {
  const aslStatus = !backendConnected
    ? "Backend unavailable"
    : aslAvailable
      ? "Recognition ready"
      : "Model unavailable";

  return (
    <fieldset className="language-selection" aria-describedby="language-selection-description">
      <legend>
        <Languages size={15} aria-hidden="true" />
        Recognition language
      </legend>
      <p id="language-selection-description" className="language-selection-description">
        Choose the independent sign language and output context.
      </p>
      <div className="language-selection-grid">
        {(["ASL", "JSL"] as const).map((language) => {
          const config = signLanguageConfig[language];
          const selected = value === language;
          const available = language === "ASL" ? backendConnected && aslAvailable : false;
          const status = language === "ASL" ? aslStatus : "Recognition unavailable";

          return (
            <label
              className={`language-card language-card-${language.toLowerCase()}${selected ? " is-selected" : ""}`}
              key={language}
              data-language={language}
            >
              <input
                type="radio"
                name="sign-language"
                value={language}
                checked={selected}
                onChange={() => onChange(language)}
              />
              <span className="language-card-identity" aria-hidden="true">
                {language === "ASL" ? (
                  <span className="asl-signal">
                    <span className="asl-signal-core">A</span>
                    <span className="asl-signal-ring" />
                  </span>
                ) : (
                  <span className="jsl-signal">
                    <span>手</span>
                    <span>話</span>
                  </span>
                )}
              </span>
              <span className="language-card-copy">
                <span className="language-card-heading">
                  <span>
                    <strong>{config.label}</strong>
                    <small>{config.shortLabel}</small>
                  </span>
                  <span className={`language-selection-indicator${selected ? " is-selected" : ""}`}>
                    {selected && <Check size={12} strokeWidth={3} aria-hidden="true" />}
                  </span>
                </span>
                <span className="language-card-output">Output language · {config.outputLanguage}</span>
                <span className={`language-card-status${available ? " is-ready" : " is-unavailable"}`}>
                  <span aria-hidden="true" />
                  {status}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
