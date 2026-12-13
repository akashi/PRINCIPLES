# Standard Project Directory Template
**Architecture: Reusable & Human-Interface Architecture (© 2026 mitsuhiro.akashi)**

新規プロジェクト立ち上げ時の標準ディレクトリ構成テンプレートです。すべてのファイルは**150行以内**で管理します。

---

## 1. Directory Structure (Text Tree)

```text
project-root/
├── MANIFESTO.md               # アーキテクチャ宣言書（憲法）
├── CLAUDE.md                  # AI運用ルール（Google AIモード / Claude Code共通）
├── README.md                  # プロジェクト概要・クイックスタート（150行以内）
│
├── docs/                      # 仕様書・設計ドキュメント（すべて150行以内で分割管理）
│   ├── 00_OVERVIEW.md         # 全体要件・ゴール定義
│   ├── 01_HUMAN_IF_SPEC.md    # 人類インターフェース（入出力・画面・設定）仕様
│   └── 02_CORE_MODULES.md     # 最小原子（Atomic Core）モジュール一覧とI/O定義
│
├── human-if/                  # 【第1層】人類インターフェース層（可視化・宣言領域）
│   ├── schemas/               # 入出力データの型・構造定義（JSON Schema等）
│   ├── workflows/             # 宣言的な処理フロー・ルール設定ファイル（JSON/YAML）
│   └── ui/                    # 画面表示・ノーコード操作UI（ロジックは一切書かない）
│
├── orchestrator/              # 【第2層】AIオーケストレーション層（配線・結合領域）
│   ├── router.*               # human-ifの宣言を読み取り、coreを呼び出す薄い配線コード
│   └── tracer.*               # 実行過程・判断根拠のログ収集（透明性の担保）
│
├── atomic-core/               # 【第3層】確定済みコアロジック層（再利用可能な最小原子）
│   ├── index.*                # 外部・他アプリからimportするための公開APIエントリーポイント
│   ├── [module_a].*           # 単一責務の最小モジュールA（UI依存ゼロ・150行以内）
│   └── [module_b].*           # 単一責務の最小モジュールB（UI依存ゼロ・150行以内）
│
└── tests/                     # 単体テスト群（Verified Assetの品質保証）
    ├── test_[module_a].*      # module_aの独立単体テスト（正常系・境界値・異常系）
    └── test_[module_b].*      # module_bの独立単体テスト
```

---

## 2. Layer Rules & Constraints

| Directory | Role (責務) | Strict Rule (厳守ルール) |
| :--- | :--- | :--- |
| **`human-if/`** | 人間が設計・操作する入口 | 計算ロジック禁止。設定データと表示のみを置く。 |
| **`orchestrator/`** | 宣言とロジックの接続（配線） | 複雑な分岐・計算禁止。`atomic-core` を繋ぐだけにする。 |
| **`atomic-core/`** | 汎用・再利用可能な計算エンジン | UI・フレームワーク依存ゼロ。他PJへそのまま移植可能にする。 |
| **`tests/`** | コアロジックの品質保証 | テスト通過済みの `atomic-core` ファイルは原則書き換えない。 |

---

## 3. New Project Initialization Checklist
- [ ] ルートに `MANIFESTO.md` と `CLAUDE.md` を配置する
- [ ] `docs/00_OVERVIEW.md` に目的と入出力の全体像を150行以内で書く
- [ ] `human-if/` で人間が扱う入出力フォーマットを先に確定させる
- [ ] `atomic-core/` に最小単位のロジックを1つずつ実装し、`tests/` で検証する
