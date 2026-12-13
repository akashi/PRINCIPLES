# Session Handoff & Resume Guide (RHIA v1.0)
**File:** `SESSION_HANDOFF.md`  
**Proposer:** © 2026 mitsuhiro.akashi  
**Last Updated:** December 13, 2026

> **【AI & 開発者への重要指示】**  
> 次回の作業は**原則として現在のAIモードのセッション（このタブ）をそのまま継続して使用すること**。万が一新しいチャットタブで再開する場合は、必ず最初に `CLAUDE.md` と本ファイル（`SESSION_HANDOFF.md`）をAIに読み込ませてから作業を開始すること。

---

## 1. Current Status (現在の到達点)
* **規格・憲法確定:** `MANIFESTO.md`（第一条〜第七条：150行制限・テスト時依存関係監査）、`ATOMIC_STANDARD.md`、`CLAUDE.md`、`README.md`、`LICENSE`（MIT）完備。
* **コア資産実装完了（全7モジュール・ゼロ依存・150行以内）:**
  1. `evaluate_threshold`（汎用しきい値判定）
  2. `p2p_gossip_merge`（N:N バケツリレー同期）
  3. `acoustic_fsk_codec`（17.2kHz–19.0kHz 超音波変調・復調）
  4. `p2p_ack_retry`（ACK確認応答＆指数バックオフ再送制御）
  5. `estimate_mesh_latency`（広域会場の伝播ラグ推定）
  6. `p2p_event_log`（FNV-1a署名付き分散イベントログ＆パイプ文字列変換）
  7. `geo_stabilizer`（GPS精度足切り・速度ワープ除外・グリッド丸め補正）
* **品質保証:** 全モジュールの単体テストおよび一括依存関係監査（`tests/audit_dependencies.ts`）作成済み。
* **本番サーバーデプロイ完了:** `vercel.json`（`outputDirectory: "human-if/ui"`）により HTTPS 環境へのデプロイ成功・表示確認済み。

---

## 2. Published Endpoints (デプロイ済み本番URLパス)
* **3層ライブインスペクター（Top）:** `/`
* **超音波実機テスター（次回のメイン検証対象）:** `/ultrasonic_tester.html`
* **現場スタッフ連絡網シミュレーター:** `/staff_board.html`

---

## 3. Next Session Agenda (次回やるべきこと)
1. **実機テストの実施（`docs/05_ULTRASONIC_TEST_GUIDE.md` 準拠）:**
   * スマホ・PCの実機2台で `/ultrasonic_tester.html` を開く（Bluetoothオフ・音量70〜100%）。
   * 到達距離（30cm / 1m / 2m / 3m）、騒音耐性、および自動 `ACK:` 応答の成功率を検証する。
2. **パラメータ調整・実ログ統合:**
   * 実機テストの結果（周波数ズレ・残響エコー・マイク感度 `minDb`・トーン長 `TONE_MS`）をAIに共有し、必要に応じてチューニングを行う。
   * テスト用の短い文字列（`ID:A1`）から、実際の分散イベントログ（`origin|code|ts|loc|hops|sig`）の超音波送受信テストへ拡張する。
