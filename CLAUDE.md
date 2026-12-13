# CLAUDE.md / AGENTS.md — AI Operational Rules
**Architecture: Reusable & Human-Interface Architecture (© 2026 mitsuhiro.akashi)**

This file defines strict operational rules for both **Chat-based AI (Google AI Mode)** and **Agentic CLI tools (Claude Code)**. Obey all rules below without exception.

---

## 1. Strict 150-Line Limit & Chat Turn Control (Article VI)
* **Hard Cap (150 Lines):** Every code file and Markdown specification generated MUST NOT exceed **150 lines**. If larger, split immediately into smaller files.
* **One File Per Turn (Chat Optimization):** When operating in chat mode (e.g., Google AI Mode), generate **only ONE file per response** unless explicitly asked otherwise. Never dump multiple large files at once to prevent output truncation and context overload.
* **Step-by-Step Confirmation:** Before generating code, confirm the target file path and I/O specification first.

---

## 2. Three-Layer Architecture (Articles I, II, III)
Maintain strict separation across these directories:
1. **`human-if/` (Human Interface):** Declarative configs (JSON/YAML/Schemas) and UI definitions. Humans define intent visually/declaratively here without touching logic.
2. **`orchestrator/` (Wiring Layer):** Thin glue code connecting `human-if/` to `atomic-core/`. No complex logic allowed here.
3. **`atomic-core/` (Verified Core):** Pure, headless, single-responsibility modules. Zero UI or framework dependencies.

---

## 3. Atomic Core & Mandatory Dependency Audit (Articles II, III, VII)
* **Single Responsibility:** 1 file in `atomic-core/` = 1 clear function/unit with strict input/output types.
* **Zero Hidden Dependencies:** Modules in `atomic-core/` MUST NOT import external packages or other `atomic-core/` modules (except `./types`). Forbidden APIs inside `atomic-core/`: `window`, `document`, `navigator`, `node:*`, `setTimeout`, `Date.now()`, `Math.random()`. Inject time/randomness via `payload` or `config`.
* **Mandatory Dependency Audit in Tests:** Every unit test in `tests/` MUST include an automated dependency audit (e.g., inspecting source imports and forbidden APIs, or verifying pure deterministic execution) alongside functional tests.
* **Protect Verified Assets:** Any module in `atomic-core/` with passing tests (`tests/`) is a **Verified Asset (Black Box)**. Never alter its internal code unless explicitly ordered; only `import` and call its public API.

---

## 4. Transparency & Traceability (Article IV)
* Every core module MUST support an optional trace/debug output (e.g., `trace: bool = False` returning `{ result, reason, steps }`) so behavior is inspectable in `human-if/`.

---

## 5. Language & Style
* **Dialogue:** Respond to the user in clear Japanese.
* **Code & Architecture:** Use clean, globally standardized English for file names, code identifiers, types, and API signatures.
