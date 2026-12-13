# Project Roadmap & TODO List (RHIA v1.0)
**Architecture: Reusable & Human-Interface Architecture (© 2026 mitsuhiro.akashi)**

本リストは、RHIA規格の立ち上げからオフライン分散ログ・超音波メッシュ基盤の構築、および世界への標準化公開までのタスクを管理します（全ファイル150行以内）。

---

## Phase 1: 規格ドキュメントの整備（Foundation）
- [x] `MANIFESTO.md`（7箇条の思想宣言・150行制限・テスト時依存関係監査の明文化）
- [x] `ATOMIC_STANDARD.md`（統一入出力 `payload`/`config`/`trace` 規格）
- [x] `CLAUDE.md`（Google AIモード / Claude Code 共通ガードレール＆依存監査ルール）
- [x] `DIRECTORY_TEMPLATE.md`（TypeScript完全確定版・3層ディレクトリ構成）
- [x] `README.md`（分散イベントログ用途反映済みの玄関口・導入ガイド）
- [x] `LICENSE`（MIT License）および `.gitignore` の作成

---

## Phase 2: リファレンス実装＆3層実証（Core & Orchestrator）
- [x] `atomic-core/types.ts`（統一接続プロトコルの共通型定義）
- [x] `atomic-core/evaluate_threshold.ts` ＋ スキーマ ＋ 単体テスト
- [x] `orchestrator/router.ts` ＋ `tests/test_router.ts`（薄い自動配線ルーター）
- [x] `human-if/schemas/workflow.schema.json` ＋ `workflows/sample_rule.json`
- [x] `human-if/ui/index.html`（3層ライブインスペクターUI）

---

## Phase 3: OS非依存オフライン分散ログ＆超音波P2P基盤（Verified Assets）
- [x] `atomic-core/p2p_gossip_merge.ts` ＋ 単体テスト（N:N バケツリレー同期エンジン）
- [x] `atomic-core/acoustic_fsk_codec.ts` ＋ 単体テスト（17.2–19.0kHz 超音波変調・復調エンジン）
- [x] `atomic-core/p2p_ack_retry.ts` ＋ 単体テスト（混雑・妨害時のACK確認＆再送計算エンジン）
- [x] `atomic-core/estimate_mesh_latency.ts` ＋ 単体テスト（広域会場の伝播ラグ推定エンジン）
- [x] `docs/06_DISTRIBUTED_LOG_SPEC.md` ＋ `atomic-core/p2p_event_log.ts` ＋ 単体テスト（改ざん検知付き分散ログエンジン）
- [x] `atomic-core/geo_stabilizer.ts` ＋ 単体テスト（GPS精度足切り・ワープ除外・グリッド丸めエンジン）
- [x] `atomic-core/index.ts`（全7 Verified Asset の公開エントリーポイント統合）
- [x] `tests/audit_dependencies.ts`（第七条準拠・全7モジュール一括依存関係＆純粋性監査スイート）
- [x] `orchestrator/web_audio_adapter.ts`（ノイズ抑制無効化済み Web Audio API アダプター）
- [x] `human-if/ui/staff_board.html`（設備不要・現場スタッフ連絡網シミュレーターUI）
- [x] `human-if/ui/ultrasonic_tester.html` ＋ `docs/05_ULTRASONIC_TEST_GUIDE.md`（実機テスター＆手順書）

---

## Phase 4: 実機検証＆世界公開（Final Milestones）
- [ ] `docs/05_ULTRASONIC_TEST_GUIDE.md` の手順でスマホ・PCの実機2台を使い、超音波の到達距離・ACK応答を検証する
- [ ] GitHub にパブリックリポジトリ（例：`rhia-standard`）を作成し、規格と全7 Verified Asset を世界へ公開する
