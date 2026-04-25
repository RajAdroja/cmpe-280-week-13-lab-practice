/**
 * GuardrailBanner.tsx — CMPE 280 Week 13, Part 3
 *
 * Ethics & Guardrails Component
 *
 * Lab case: "A chatbot gives a wrong medical answer."
 * Task: "Add one guardrail (disclaimer, retry, escalate)"
 *
 * This component implements ALL THREE guardrails:
 *  1. DISCLAIMER — Medical/health-related answers show a safety banner
 *  2. RETRY — Low-confidence answers offer a "Rephrase & Retry" option
 *  3. ESCALATE — A "Talk to a human" button routes to real support
 *
 * Reflection embedded in comments (see end of file).
 */

import { useState } from 'react';

/* ---- Types ---- */
interface GuardrailBannerProps {
  isMedical: boolean;
  confidence: number; // 0–1
  onRetry?: () => void;
  onEscalate?: () => void;
}

/* ---- Escalation Modal ---- */
function EscalateModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="escalate-modal-title"
      aria-describedby="escalate-modal-desc"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-card">
        <div className="modal-icon escalate-icon" aria-hidden="true">🧑‍💼</div>
        <h2 id="escalate-modal-title" className="modal-title">Connect with a Human</h2>
        <p id="escalate-modal-desc" className="modal-body">
          You're being connected to an SJSU staff member who can help you with your question.
          Choose your preferred contact method:
        </p>
        <div className="modal-contacts">
          <a
            href="tel:+14089241000"
            className="contact-item"
            id="escalate-phone-link"
            aria-label="Call SJSU main office at (408) 924-1000"
          >
            <span className="contact-icon" aria-hidden="true">📞</span>
            <div>
              <div className="contact-label">Call SJSU</div>
              <div className="contact-detail">(408) 924-1000</div>
            </div>
          </a>
          <a
            href="https://www.sjsu.edu/help/"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-item"
            id="escalate-help-link"
            aria-label="Open SJSU Help Center in new tab"
          >
            <span className="contact-icon" aria-hidden="true">💬</span>
            <div>
              <div className="contact-label">Live Chat / Help Center</div>
              <div className="contact-detail">sjsu.edu/help</div>
            </div>
          </a>
          <a
            href="mailto:helpdesk@sjsu.edu"
            className="contact-item"
            id="escalate-email-link"
            aria-label="Email SJSU Help Desk"
          >
            <span className="contact-icon" aria-hidden="true">✉️</span>
            <div>
              <div className="contact-label">Email Help Desk</div>
              <div className="contact-detail">helpdesk@sjsu.edu</div>
            </div>
          </a>
        </div>
        <button
          id="escalate-close-btn"
          className="btn-modal-close"
          onClick={onClose}
          type="button"
          aria-label="Close escalation dialog"
        >
          Close
        </button>
      </div>
    </div>
  );
}

/* ---- Main Guardrail Banner ---- */
export function GuardrailBanner({ isMedical, confidence, onRetry, onEscalate }: GuardrailBannerProps) {
  const [showEscalate, setShowEscalate] = useState(false);
  const isLowConfidence = confidence < 0.7;

  const handleEscalate = () => {
    setShowEscalate(true);
    onEscalate?.();
  };

  // Only render if there's a guardrail to show
  if (!isMedical && !isLowConfidence) return null;

  return (
    <>
      <div className="guardrail-container" role="region" aria-label="Safety and accuracy notices">

        {/* Guardrail 1: DISCLAIMER — Medical content */}
        {isMedical && (
          <div
            className="guardrail-banner guardrail-medical"
            role="alert"
            aria-live="polite"
            id="medical-disclaimer"
          >
            <div className="guardrail-icon" aria-hidden="true">⚕️</div>
            <div className="guardrail-content">
              <strong className="guardrail-title">Medical Information Disclaimer</strong>
              <p className="guardrail-text">
                This AI chatbot provides general campus health resource information only.
                It is <strong>not a substitute</strong> for professional medical advice, diagnosis, or treatment.
                For urgent medical concerns, please call <strong>911</strong> or contact SJSU's
                Student Wellness Center directly.
              </p>
            </div>
          </div>
        )}

        {/* Guardrail 2: RETRY — Low confidence */}
        {isLowConfidence && (
          <div
            className="guardrail-banner guardrail-retry"
            role="status"
            aria-live="polite"
            id="low-confidence-notice"
          >
            <div className="guardrail-icon" aria-hidden="true">⚠️</div>
            <div className="guardrail-content">
              <strong className="guardrail-title">Answer confidence is low ({Math.round(confidence * 100)}%)</strong>
              <p className="guardrail-text">
                This answer may not fully address your question. Try rephrasing your query for better results,
                or consult an official SJSU resource.
              </p>
              {onRetry && (
                <button
                  id="retry-btn"
                  type="button"
                  className="guardrail-action-btn retry-btn"
                  onClick={onRetry}
                  aria-label="Rephrase and retry the query"
                >
                  🔄 Rephrase & Retry
                </button>
              )}
            </div>
          </div>
        )}

        {/* Guardrail 3: ESCALATE — Always available when guardrails are shown */}
        <div
          className="guardrail-banner guardrail-escalate"
          role="complementary"
          id="escalate-notice"
        >
          <div className="guardrail-icon" aria-hidden="true">🧑‍💼</div>
          <div className="guardrail-content">
            <strong className="guardrail-title">Not what you were looking for?</strong>
            <p className="guardrail-text">
              Our AI assistant has limitations. Connect with an SJSU staff member for authoritative help.
            </p>
            <button
              id="escalate-human-btn"
              type="button"
              className="guardrail-action-btn escalate-btn"
              onClick={handleEscalate}
              aria-label="Connect with a human SJSU staff member"
              aria-haspopup="dialog"
            >
              Talk to a Human →
            </button>
          </div>
        </div>
      </div>

      {showEscalate && (
        <EscalateModal onClose={() => setShowEscalate(false)} />
      )}
    </>
  );
}

/*
 * ============================================================
 * PART 3 ETHICS REFLECTION (inline)
 * ============================================================
 *
 * Case: A campus chatbot gives a wrong medical answer.
 *
 * GUARDRAILS IMPLEMENTED:
 *
 *  1. DISCLAIMER (always on for medical/health queries)
 *     — Clearly labels the AI as NOT a medical professional
 *     — Directs to licensed healthcare resources
 *     — Uses ARIA role="alert" so screen readers announce it
 *
 *  2. RETRY (triggered when confidence < 70%)
 *     — Exposes the model's uncertainty to the user
 *     — Encourages rephrasing rather than accepting a bad answer
 *     — Prevents users from over-relying on low-quality outputs
 *
 *  3. ESCALATE (always available when guardrails are shown)
 *     — Provides a clear, accessible path to a human expert
 *     — Includes phone, chat, and email options
 *     — Respects that some decisions require human judgment
 *
 * WHERE SHOULD HUMAN OVERSIGHT REMAIN?
 *
 *  - Medical/legal/financial advice: AI should never be the final authority
 *  - Crisis situations (mental health emergencies): immediate human handoff
 *  - Decisions with irreversible consequences (surgery, medication dosages)
 *  - Cases where individual context matters deeply (disability accommodations)
 *  - Any time the user explicitly requests human assistance
 *
 * The key principle: AI should amplify human judgment, not replace it
 * in high-stakes domains. "Augmented" intelligence, not autonomous intelligence.
 */

export default GuardrailBanner;
