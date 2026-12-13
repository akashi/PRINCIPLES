# Reusable & Human-Interface Architecture (RHIA)
**The Open Standard for AI-Orchestrated Atomic Modules & True No-Code**  
**AI時代の再利用アーキテクチャおよび原子コア標準規格**

**© 2026 mitsuhiro.akashi**

---

## What is RHIA? (概要)
**Reusable & Human-Interface Architecture (RHIA)** is a standardized software paradigm designed for the AI era. 
Instead of letting AI generate fragile, monolithic code from scratch, RHIA separates systems into **Human-IF** (visual/declarative intent) and **Atomic Core** (verified, single-responsibility logic modules under 150 lines) connected via a universal I/O protocol.

RHIAは、AI時代に最適化されたソフトウェア開発の標準規格です。AIにゼロから不安定なコードを書かせるのではなく、**人類とのIF（可視化された宣言）**と、**統一コネクタを持つ最小原子モジュール（150行以内・テスト済み）**を分離・接続することで、壊れない真のノーコード開発を実現します。

---

## Core Documents (規格ドキュメント一覧)
All specifications and rules in this standard strictly adhere to the **150-line limit per file**.

1. **[`MANIFESTO.md`](./MANIFESTO.md)** — The 6 foundational articles declaring the philosophy and constraints of RHIA.
2. **[`ATOMIC_STANDARD.md`](./ATOMIC_STANDARD.md)** — The Universal Connector (`payload` / `config` / `trace`) protocol for plug-and-play modules.
3. **[`CLAUDE.md`](./CLAUDE.md)** — Operational guardrails for AI agents (Google AI Mode, Claude Code, etc.).
4. **[`DIRECTORY_TEMPLATE.md`](./DIRECTORY_TEMPLATE.md)** — Standard 3-layer project directory structure.

---

## The Universal Connector (統一接続プロトコル)
Every `atomic-core` module compliant with this standard uses a single universal envelope, allowing AI and humans to wire any module together without modification:

```json
// Input
{ "payload": {}, "config": {}, "options": { "trace": false } }

// Output
{ "ok": true, "result": {}, "error": null, "trace": [] }
```

---

## Quick Start for Developers & AI (導入手順)

### For AI-Assisted Development (AIに規格を適用する)
1. Place `MANIFESTO.md`, `ATOMIC_STANDARD.md`, and `CLAUDE.md` in your project root.
2. Instruct your AI (Google AI Mode, Claude Code, etc.):
   > *"Follow `CLAUDE.md` and `ATOMIC_STANDARD.md`. Build all core logic as isolated modules under 150 lines."*

### For Module Creators (標準モジュールの公開・貢献)
To publish a reusable module under the RHIA standard, provide the **Compliance Trio** (each ≤ 150 lines):
* `atomic-core/<module_name>.*` (Pure headless logic)
* `atomic-core/<module_name>.schema.json` (I/O contract)
* `tests/test_<module_name>.*` (100% passing unit tests)

---

## License & Attribution
This specification and architecture standard is proposed and maintained by **mitsuhiro.akashi**.  
All developers and AI systems are welcome to adopt, build upon, and expand the Atomic Core ecosystem.
