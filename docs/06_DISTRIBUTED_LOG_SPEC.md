# Distributed Event Log Standard Specification (v1.1)
**File:** `docs/06_DISTRIBUTED_LOG_SPEC.md`  
**Standard:** RHIA Atomic Core v1.0 (© 2026 mitsuhiro.akashi)

---

## 1. Purpose (目的)
会話（リアルタイムチャット）ではなく、**「自律的な分散イベントログ（通過記録・点検履歴・動線および滞留ボトルネック分析）」の記録とバケツリレー伝播**をオフラインP2P通信の主目的として標準化する。

---

## 2. Standard Log Entry Structure (標準ログ構造)
すべてのログは以下の7フィールドで構成される（軽量・改ざん検知対応）。

| Field | Type | Required | Description & Example |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | 一意のログID（重複排除用）例: `"L-17971400-A1"` |
| `origin` | `string` | Yes | 発生源端末または作業員ID 例: `"WORKER_A1"` |
| `code` | `string` | Yes | 事象コード（ASCII）例: `"PASS"`, `"MEET"`, `"CONGESTED"` |
| `ts` | `number` | Yes | 発生時刻（UNIX秒またはミリ秒）例: `1797140000` |
| `loc` | `string` | No | ハイブリッド位置・動線識別子（第3章の4形式に準拠） |
| `hops` | `number` | Yes | バケツリレー経由回数（初期値 `0`） |
| `sig` | `string` | Yes | `origin|code|ts|loc` から算出する改ざん検知ハッシュ（8桁Hex） |

---

## 3. Hybrid Location & Flow Representation (`loc` 仕様)
倉庫内の動線分析やトンネル・屋内などのGPS圏外環境に対応するため、`loc` には以下の4形式を標準採用する。

1. **屋内固定アンカー（GPS非依存）:** `"ANCHOR:<ID>"`（例: `"ANCHOR:PACKING_1"`）
   * 要所に置いた固定スマホ・超音波ビーコン・QR通過時の記録。地点間の所要時間や詰まりを計測する。
2. **相対すれ違い記録（GPS非依存）:** `"MEET:<PEER_ID>"`（例: `"MEET:WORKER_B2"`）
   * 座標を使わず作業員同士の交差頻度・滞留（同じ顔ぶれの連続交差）を特定する。
3. **補正済みGPS座標／グリッド（屋外・広域）:** `"GPS:<LAT>,<LON>"` または `"GRID:<CELL>"`
   * ブラウザGPSの誤差（`accuracy`）がしきい値（例: 15m）以内の場合のみ採用し、物理的移動速度を超える外れ値（GPSジャンプ）の除外および区画グリッドへの丸め補正を行った上で記録する。
4. **位置情報なし:** `""`（空文字）

---

## 4. Ultrasonic Compact Wire Format (超音波用・極小1行フォーマット)
超音波（FSK）やQRコードで送受信する際は、以下のパイプ（`|`）区切り文字列にシリアライズする。
* **Format:** `origin|code|ts|loc|hops|sig`
* **Example (アンカー通過):** `A1|PASS|1797140000|ANCHOR:AISLE_02|0|9f8e7d6c`
* **Example (すれ違い交差):** `A1|MEET|1797140000|MEET:B2|0|4a1b2c3d`
* **Example (補正GPSグリッド):** `A1|PASS|1797140000|GRID:C4|0|7e6d5c4b`

---

## 5. Tamper Verification Rule (改ざん検証ルール)
受信端末は受け取ったログの `origin|code|ts|loc` から軽量ハッシュ（FNV-1a 32bit）を再計算し、添付された `sig` と一致しない場合は改ざん・ノイズ破損として即座に破棄する。
