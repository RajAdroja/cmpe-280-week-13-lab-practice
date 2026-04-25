# CMPE 280 Week 13 — Lab Reflection

## Copilot Use Cases & RAG UI Integration

**Student:** Raja Droja  
**Date:** April 25, 2026  
**Course:** CMPE 280 — Web UI Design

---

## Part 1 Reflection: GitHub Copilot Hands-On

### Where Copilot Saved Time

Working through the login form (`Form.tsx`) with Copilot assistance highlighted several clear wins:

**Boilerplate acceleration** was the most immediate benefit. Generating the initial HTML form structure with `email`, `password`, and `submit` fields from a single comment (`// Create a login form with email + password + submit button`) took seconds instead of minutes. Copilot correctly inferred field `type` attributes, `name` attributes, and even suggested `autocomplete` values.

**Pattern completion** worked well for repetitive structures. Once I defined the first `<div className="field">` block for email, Copilot accurately completed the password field with the same structure — saving the cognitive overhead of copy-paste refactoring.

**CSS token generation:** When I had defined my CSS custom properties (e.g., `--color-primary`, `--space-4`), Copilot's completions correctly referenced them, demonstrating it can learn in-context style conventions.

### Where Human Intervention Was Critical

**Accessibility (a11y)** was the most significant area requiring full human ownership:

- Copilot's initial suggestions omitted `aria-describedby` linking error messages to inputs
- `role="alert"` for error messages was not suggested until explicitly prompted
- The `aria-invalid="true/false"` toggling based on touched+error state required my own logic
- The "skip to main content" link was entirely a human decision

**Ethical decisions about UX friction:** The choice to _not_ show errors before a field is touched (the `touched` state pattern) required understanding of user psychology. Copilot would have shown errors immediately on the empty form.

**State machine design:** Copilot did not reason about the `idle → loading → success/error` form submission lifecycle — it suggested a simple `isLoading` boolean. The richer state machine was a human design decision.

**Password strength scoring:** The scoring heuristics (what makes a password "Weak" vs. "Strong") require domain judgment. Copilot suggested regex patterns but did not reason about the UX implication of each threshold.

---

## Part 2 Reflection: RAG UI Integration

### Understanding the RAG Pipeline

The `useRAGQuery.ts` hook implements a simplified 4-stage RAG pipeline:

```
User Query → [EMBED] → [RETRIEVE] → [RANK] → [GENERATE] → Answer + Citations
```

**Key insight:** The value of RAG over a pure LLM is _grounding_ — the answer is constrained by verified, citable knowledge rather than hallucinated from training data. This is critical for campus information (SJSU policy changes, new programs) that post-dates a model's training cutoff.

### KB Extension: Founding Year (1857)

Adding the `sjsu-founding-year` KB entry demonstrated the power of RAG's modularity. No model retraining needed — just add a new entry with keywords `['1857', 'founding year', 'when founded']` and the retrieval system immediately answers "When was SJSU founded?" with clickable citations.

**Contrast with fine-tuning:** A fine-tuned LLM would require a full training run to incorporate this fact. RAG makes knowledge updates as simple as a database insert.

### Citations as a First-Class Feature

Rendering citations as expandable, clickable source cards (not just footnote text) changed the UX significantly:

- Users can **verify** answers before acting on them
- The **type badge** (official vs. Wikipedia) communicates source credibility
- The **confidence score** makes the model's uncertainty transparent

This aligns with AI literacy principles: the model should not be a black box.

### Campus Chatbot Sketch → Full Implementation

The group challenge to "sketch a campus chatbot UI" became a full implementation with:

- Chat bubbles with roles (user vs. assistant)
- Typing indicator with animated dots
- Suggestion chips for common queries
- Per-message source expansion
- Export to text for Canvas submission

---

## Part 3 Reflection: Ethics & Guardrails

### Case Analysis: Wrong Medical Answer

The scenario — a chatbot giving an incorrect medical answer — represents one of the highest-risk failure modes in AI-assisted systems. Even a well-intentioned answer about medication dosages or symptoms could cause serious harm if wrong.

### Guardrails Implemented

**1. Medical Disclaimer (always-on for health queries)**  
Triggered by the `isMedical` flag on KB entries. This guardrail activates regardless of confidence, because even a _correct_ medical answer can be misapplied. The ARIA `role="alert"` ensures screen reader users receive the warning.

**2. Retry / Rephrase (low confidence < 70%)**  
Rather than silently serving a poor answer, the UI surfaces the model's uncertainty score and invites the user to rephrase. This prevents "automation bias" — the tendency to trust AI output without questioning it. The retry button pre-fills the input to reduce friction.

**3. Escalate to Human (always available when guardrails are shown)**  
A modal with phone, chat, and email options for SJSU staff. The key design principle: the human escalation path should be **lower friction** than the AI path for high-stakes queries.

### Where Human Oversight Must Remain

Based on this lab, I identify five domains where AI should always have a human in the loop:

| Domain                              | Why AI Alone Is Insufficient                               |
| ----------------------------------- | ---------------------------------------------------------- |
| Medical advice                      | Individual variation, liability, irreversible consequences |
| Mental health crisis                | Empathy, emergency escalation, safety protocols            |
| Legal/financial decisions           | Jurisdiction-specific nuance, fiduciary duty               |
| Disability accommodations           | Legal compliance, individual dignity                       |
| Grade disputes / academic integrity | Institutional authority, due process                       |

**Core principle:** AI should _surface options and information_; humans should _make decisions with consequences_. The "augmented" in "augmented intelligence" means the human remains the primary agent.

---

## Summary

This lab demonstrated that Copilot is most valuable as a **syntax and boilerplate accelerator**, not as a design decision-maker. The highest-value contributions — accessibility, ethical UX patterns, state machine architecture, and guardrail design — all required human judgment.

RAG, meanwhile, showed that combining retrieval with generation gives AI systems a crucial property: **auditability**. When an AI can show its sources, users can evaluate rather than just accept its answers. This is the foundation of responsible AI deployment in educational settings.s
