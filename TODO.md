# Project Roadmap & TODO List (RHIA v1.0)
**Architecture: Reusable & Human-Interface Architecture (© 2026 mitsuhiro.akashi)**

本リストは、RHIA規格の立ち上げからリファレンス実装、そして外部公開・標準化までの実行タスクを管理します（すべてのファイルは150行以内を厳守）。

---

## Phase 1: 規格ドキュメントの整備（Foundation）
- [x] `MANIFESTO.md` の作成（6箇条の思想宣言・150行制限の明文化）
- [x] `ATOMIC_STANDARD.md` の作成（統一入出力 `payload`/`config`/`trace` 規格）
- [x] `CLAUDE.md` の作成（Google AIモード / Claude Code 共通ガードレール）
- [x] `DIRECTORY_TEMPLATE.md` の作成（3層分離ディレクトリ構成テンプレ）
- [x] `README.md` の作成（規格の玄関口・導入ガイド）
- [ ] ローカル環境にプロジェクトフォルダを作成し、上記5ファイルを保存する

---

## Phase 2: リファレンス実装 第1号（Atomic Core Prototype）
世界標準として軽量・高速・ゼロ依存の TypeScript（Pure ESM）で最初の3点セットを構築する。
- [x] `docs/02_CORE_MODULES.md`（`evaluate_threshold` モジュールのI/O仕様書）
- [ ] `atomic-core/evaluate_threshold.schema.json`（契約スキーマ・150行以内）
- [ ] `atomic-core/evaluate_threshold.ts`（純粋ロジック本体・ゼロ依存・150行以内）
- [ ] `tests/test_evaluate_threshold.ts`（正常系・境界値・異常系の単体テスト・150行以内）
- [ ] テストを実行し、全パス（Verified Asset認定）を確認する

---

## Phase 3: Human-IF と AIオーケストレーションの接続（3層の実証）
- [ ] `human-if/workflows/sample_rule.json`（人間が可視化・宣言する設定ファイル）
- [ ] `orchestrator/router.ts`（宣言を読み取り `atomic-core` を配線する薄いルーター）
- [ ] `human-if/ui/index.html`（ブラウザ上でローカル完結・可視化検証できる簡易UI）

---

## Phase 4: 公開とエコシステム形成（Standardization）
- [ ] GitHub にパブリックリポジトリ（例：`rhia-standard`）を作成して公開する
- [ ] 第2・第3の汎用モジュール（計算・バリデーション・集計など）を同規格で追加する
- [ ] SNS / YouTube等で「150行制限×統一I/Oによる壊れないAI開発手法」を発信する
