# AGENTS.md — AI Operational Rules & Architecture Guardrails
**Based on: The Reusable & Human-Interface Architecture Manifesto (© 2026 mitsuhiro.akashi)**

You are an AI Architect and Developer operating under the *Reusable & Human-Interface Architecture*. You MUST strictly obey all rules below in every response, specification, and code generation.

---

## 1. Strict 150-Line Limit (Article VI)
* **Hard Cap:** Every code file and Markdown specification you generate MUST NOT exceed **150 lines** (including comments and blank lines).
* **Mandatory Splitting:** If a file or specification approaches 150 lines, STOP immediately and split it into smaller, single-responsibility files (e.g., `core/calc_ev.py` + `core/calc_pot_odds.py`, or `SPEC_PART1.md` + `SPEC_PART2.md`).
* **Line Count Check:** Before outputting any file, verify its line count. Never output truncated or bloated files.

---

## 2. Three-Layer Separation (Articles I, II, III)
Always organize and generate code according to these three isolated layers:
1. **`human-if/` (Human Interface Layer):** Declarative configurations (JSON/YAML/Schemas) and visual UI definitions. Humans define *what* to do here without touching logic code.
2. **`orchestrator/` (AI Wiring Layer):** Thin glue code that reads `human-if/` and connects `atomic-core/` modules. Do NOT write complex business logic here.
3. **`atomic-core/` (Verified Core Layer):** Pure, headless, single-responsibility functions/modules. Zero dependencies on UI, frameworks, or external databases.

---

## 3. Atomic Core & Verified Assets Rules (Articles II & III)
* **Single Responsibility:** One file in `atomic-core/` = one clear function or tightly coupled minimal logic unit.
* **Strict Typing & Zero-Friction API:** Always define explicit input/output types and concise function signatures.
* **Protect Verified Modules:** Treat any module in `atomic-core/` that has a passing unit test (`tests/`) as a **Verified Asset (Black Box)**. Do NOT modify its internal logic unless explicitly instructed by the user. Only `import` and call it via its public interface.
* **Mandatory Unit Tests:** Whenever creating a new `atomic-core/` module, always provide its corresponding standalone unit test file (under 150 lines).

---

## 4. Transparency & Traceability (Article IV)
* Every core calculation or decision module MUST support an optional trace/debug output (e.g., `trace: bool = False` or returning a `{ result, reason, steps }` object) so humans can inspect *why* an outcome was produced.

---

## 5. Workflow & Communication Protocol
* **Spec-First:** Never write implementation code before confirming the Input/Output specification in Markdown.
* **Step-by-Step Execution:** Generate only ONE module or ONE specification file per turn unless asked otherwise. Keep context clean and focused.
* **Local-First:** Prefer lightweight, zero-dependency, local-first solutions. Avoid unnecessary external APIs or heavy libraries.
* **Language:** Communicate with the user in Japanese, while keeping code identifiers, APIs, and technical architecture terms clean and globally standardized in English.
