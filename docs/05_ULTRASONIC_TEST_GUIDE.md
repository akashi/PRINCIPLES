# Ultrasonic P2P Real-Device Testing Guide
**File:** `docs/05_ULTRASONIC_TEST_GUIDE.md`  
**Standard:** RHIA Architecture v1.0 (© 2026 mitsuhiro.akashi)

本ドキュメントは、`human-if/ui/ultrasonic_tester.html` を用いてPCおよびスマートフォン実機で超音波P2P通信（送受信および自動ACK応答）を検証するための手順書です。

---

## 1. Prerequisites (ブラウザのマイク許可ルール)
ブラウザのセキュリティ仕様上、マイク入力（`getUserMedia`）を有効にするには以下のいずれかの環境で開く必要があります（`file://` 直開きではマイクがブロックされます）。
* **PC単体テスト:** `http://localhost:8000`
* **スマホ実機テスト（iOS / Android）:** **`https://`（暗号化通信）** でのアクセスが必須

---

## 2. Starting Local Server (ローカルサーバー起動手順)

### Pattern A: PC単体での動作確認
プロジェクトルートでターミナルを開き、以下のいずれかを実行します。
```bash
# Python を使う場合
python -m http.server 8000

# Node.js を使う場合
npx serve . -p 8000
```
起動後、ブラウザで `http://localhost:8000/human-if/ui/ultrasonic_tester.html` を開きます。

### Pattern B: スマホ実機2台でのテスト（VS Code ポート転送）
1. Pattern A と同様にローカルサーバー（ポート `8000`）を起動します。
2. VS Code 下部パネルの **「ポート（PORTS）」タブ** を開き、**「ポートの転送」** に `8000` を入力します。
3. 発行されたURLの公開範囲を右クリックして **「パブリック（Public）」** に変更します。
4. 発行された `https://〜.devtunnels.ms/human-if/ui/ultrasonic_tester.html` を2台のスマホのブラウザで開きます。

---

## 3. Real-Device Verification Steps (実機送受信テスト手順)

1. **端末の準備（重要）:**
   * 両端末の **Bluetoothイヤホン・ヘッドセットをオフ** にする（接続中は空間に音が出ません）。
   * 両端末の **メディア音量を 70%〜100%** に設定する。
2. **受信側（端末B）の待機:**
   * **「🎤 マイク聴取開始 (Listen)」** をタップし、マイク権限を許可する。
   * 「受信時に自動で ACK 応答音を鳴らし返す」にチェックを入れる。
3. **送信側（端末A）の発信:**
   * 端末Aと端末Bの **底面（スピーカー・マイク部）を 30cm〜1m の距離で向かい合わせる**。
   * 入力欄に `ID:A1` が入っていることを確認し、**「送信」** をタップする。
4. **成功判定:**
   * 約3秒後、端末Bに `📩 受信成功: "ID:A1"` が表示される。
   * 直後に端末Bが自動で `🔊 送信完了: "ACK:ID:A1"` を鳴らし返し、端末Aに `📩 受信成功: "ACK:ID:A1"` が表示されれば成功。

---

## 4. Troubleshooting (トラブルシューティング)
* **全く反応しない場合:** Bluetooth機器の接続解除、メディア音量の引き上げ、および端末底面同士が向き合っているかを確認してください。
* **騒音環境でのテスト:** まずは静かな室内・30cmで成功させてから、徐々に距離（1m → 2m → 3m）を離して限界値を計測してください。
