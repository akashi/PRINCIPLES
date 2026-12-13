# The Reusable & Human-Interface Architecture Manifesto
**A Standard Development Paradigm for the AI Era**  
**宣言：AI時代の標準開発アーキテクチャ**

---

I hereby declare the foundational principles of a new development paradigm optimized for the AI era.
By decomposing logic into verified, atomic units (Atomic Core) and isolating the Human Interface (Human-IF) to achieve complete visual clarity, we establish the standard for true No-Code—enabling anyone to assemble resilient systems effortlessly and without fear of breaking them.

私はここに、AI時代に最適化された新しい開発手法の原則を宣言する。
ロジックをテスト済みの「最小原子（Atomic Core）」へと分解して資産化し、
人類とのインターフェース（Human-IF）を切り出して設計を完全に可視化することで、
誰もが迷わず、壊れず、自在にシステムを組み立てられる「真のノーコード」の標準を築く。

---

## Article I: Isolation and Visualization of the Human Interface (Human-IF)
### 第一条：人類とのIF・可視化の宣言

Intent and architectural flow shall be decoupled from raw code and exposed as a dedicated Human Interface (Human-IF), making the entire design completely visible.
Freed from the complexities of underlying implementation, humans shall grasp inputs, outputs, and rules intuitively, assembling systems declaratively.

設計の意図と流れは、コードではなく「人類とのインターフェース（Human-IF）」として切り出し、完全に可視化する。
人間は実装の複雑さから解放され、入出力とルールの全体像を直感的に捉え、宣言的にシステムを組み立てる。

---

## Article II: Atomic Core and Zero-Friction Invocation
### 第二条：最小原子と摩擦ゼロの呼び出し

Core logic shall be completely decoupled from UI and specific applications, engineered as single-responsibility atomic units (Atomic Core).
Internal complexity shall be strictly encapsulated, building an unshakeable standard foundation that executes reliably through concise, zero-friction APIs.

コアロジックはUIや特定アプリから完全に切り離し、単一責務を持つ「最小原子（Atomic Core）」として設計する。
内部の複雑さは完全に隠蔽し、誰が呼んでも短い命令（API）で確実に動作する「揺るがない標準基盤」を積み上げる。

---

## Article III: Verified Assets and AI Orchestration
### 第三条：テスト済み資産とAIオーケストレーション

Modules that pass comprehensive unit testing shall be safeguarded as Verified Assets.
Rather than tasking AI with writing fragile logic from scratch, AI shall act as an orchestrator—selecting and wiring together verified components to achieve supreme quality and unprecedented velocity.

単体テストを通過したモジュールは「確定済み資産」として保護する。
AIにはゼロから不安定なコードを書かせるのではなく、確定済み部品を正しく選び、繋ぎ合わせる「配線（Orchestration）」を担わせることで、極限の品質と開発速度を両立する。

---

## Article IV: Transparency and Verifiability
### 第四条：透明性と検証可能性の宣言

To eliminate the anxiety of black-box execution, every process shall provide mechanisms to trace and verify why a specific outcome was reached.
Regardless of domain expertise, developers and users alike shall experience architecture and behavior they can fully inspect, trust, and understand.

ブラックボックス化による不安を排除するため、すべての処理において「なぜその結果になったか」をトレース・検証できる仕組みを備える。
専門知識の有無にかかわらず、設計と挙動に確かな納得と信頼を持てる開発体験を実現する。

---

## Article V: Standardization and Sovereignty
### 第五条：標準化と主権の宣言

This architecture is not a fleeting workaround; it shall be refined, shared with the world, and established as a next-generation development standard and platform.
Simultaneously, it shall reject excessive external dependencies and loss of data sovereignty, preserving the strength to run autonomously, swiftly, and securely in local environments.

このアーキテクチャは一過性の工夫ではなく、次世代の開発標準・プラットフォームとして磨き上げ、世に問う。
同時に、外部への過度な依存やデータの主権喪失を避け、ローカル環境でも軽快かつ自律的に動く強さを守り抜く。

---

## Article VI: Granularity and the 150-Line Constraint
### 第六条：ファイル粒度と150行制限の宣言

Every specification document and code file generated or maintained within this architecture shall be strictly bounded to a maximum of **150 lines**.
If any file exceeds 150 lines, it shall be immediately decomposed into smaller, cohesive modules or sub-specifications—ensuring optimal AI context processing, zero truncation, and effortless human comprehension.

本アーキテクチャにおいて生成・管理されるすべての仕様書およびコードファイルは、**1ファイルあたり最大150行以内**に厳格に制限する。
150行を超える場合は即座に責務やフェーズごとに分割管理し、AIのコンテキスト最適化・出力欠損の防止・人間の直感的な可読性を常に維持する。

---

## Article VII: Mandatory Dependency Audit During Testing
### 第七条：テスト時の依存関係チェックの宣言

Verification testing shall not only validate functional accuracy, but MUST also audit and confirm **zero hidden dependencies**.
Every `atomic-core` module shall be verified to be free of external packages, environment-specific APIs (`window`, `node:*`, timers), and cross-module coupling—guaranteeing true portability across any platform or language.

単体テストおよび検証プロセスにおいては、ロジックの動作精度だけでなく**「隠れた依存関係がゼロであることの監査（Dependency Audit）」**を必須とする。
すべての `atomic-core` モジュールが外部パッケージ、環境固有API（`window` や `node:*`、タイマー等）、他モジュールへの密結合を一切持たないことをテスト時に証明し、あらゆる環境への完全な移植性を保証する。

---

**Declared on:** December 13, 2026  
**© 2026 mitsuhiro.akashi**
