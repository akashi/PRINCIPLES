# Reusable & Human-Interface Architecture (RHIA)
**The Open Standard for AI-Orchestrated Atomic Modules & Offline Distributed Log Networks**  
**AI時代の再利用アーキテクチャおよびオフライン分散ログ標準規格**

**© 2026 mitsuhiro.akashi**

---

## What is RHIA? (概要)
**Reusable & Human-Interface Architecture (RHIA)** is an open software and communication standard designed for the AI era.
It separates systems into **Human-IF** (visual/declarative intent) and **Atomic Core** (zero-dependency, verified logic modules strictly under 150 lines) connected via a universal I/O protocol.

RHIAは、AI時代に最適化されたソフトウェアおよび自律通信の標準規格です。すべてのファイルを**150行以内**に制限し、テスト時の**依存関係監査（第七条）**を義務付けることで、AIのブラックボックス化を防ぎ、OSや中央サーバーに依存しない強靭なシステムを構築します。

---

## Primary Use Case: Equipment-Free Distributed Event Logs (主な用途：オフライン分散ログ基盤)
Rather than fragile real-time chat, RHIA's reference P2P stack focuses on **asynchronous, tamper-evident event logging** via proximity relay (Ultrasonic FSK & Gossip Mesh) without internet or base stations:
* **Tunnels, Underground & Disaster Zones:** Zero-infrastructure recording and relay of passage proofs, safety checks, and alerts.
* **Warehouse & Venue Flow Optimization:** Infrastructure-free bottleneck detection and worker routing analysis using hybrid location identifiers (`ANCHOR`, `MEET`, and stabilized `GPS`/`GRID` coordinates).

リアルタイム会話ではなく、**インターネットや基地局が一切ない環境での「自律的な分散イベントログ（通過記録・点検履歴・倉庫内の動線および詰まり分析）」**の記録とすれ違いバケツリレー伝播を主目的としています。

---

## Core Documents (規格ドキュメント一覧)
All specifications and rules strictly adhere to the **150-line limit per file**:
1. **[`MANIFESTO.md`](./MANIFESTO.md)** — The 7 foundational articles (including 150-line cap & mandatory dependency audit).
2. **[`ATOMIC_STANDARD.md`](./ATOMIC_STANDARD.md)** — The Universal Connector (`payload` / `config` / `trace`) protocol.
3. **[`CLAUDE.md`](./CLAUDE.md)** — Operational guardrails for AI agents (Google AI Mode, Claude Code, etc.).
4. **[`DIRECTORY_TEMPLATE.md`](./DIRECTORY_TEMPLATE.md)** — Standard 3-layer TypeScript directory structure.
5. **[`docs/06_DISTRIBUTED_LOG_SPEC.md`](./docs/06_DISTRIBUTED_LOG_SPEC.md)** — Tamper-evident distributed event log & hybrid location standard.

---

## Verified Atomic Core Modules (`atomic-core/`)
All core modules are 100% zero-dependency Pure TypeScript and pass automated dependency audits:
* `evaluate_threshold` — Generic rule & threshold evaluator.
* `p2p_gossip_merge` — N:N epidemic gossip synchronization & hop limiter.
* `acoustic_fsk_codec` — 17.2kHz–19.0kHz ultrasonic FSK tone encoder/decoder.
* `p2p_ack_retry` — ACK verification & randomized exponential backoff calculator.
* `estimate_mesh_latency` — Propagation lag estimator for large venues.
* `p2p_event_log` — FNV-1a signed event log generator, tamper verifier & wire codec.
* `geo_stabilizer` — GPS accuracy filter, teleport jump guard & grid snapper.

---

## License & Attribution
Proposed and maintained by **mitsuhiro.akashi** under the [MIT License](./LICENSE).
