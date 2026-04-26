# 📄 PDF Reader (Mac local, private)

Claude Opus 4.7 で PDF を読み解くローカル専用 Web アプリ。

## セットアップ（初回のみ）

### 1. Anthropic API キーを取得

[https://console.anthropic.com](https://console.anthropic.com) でアカウント作成・API キー発行。クレジットも最初に $5-10 くらい入れておくと、PDF 数本試せる。

### 2. 環境変数を設定

```bash
cd ~/Projects/pdf-reader
echo 'ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxxxxxxxxxxxx' > .env.local
```

`sk-ant-api03-...` は自分の API キーに置き換えて。

## 起動

```bash
cd ~/Projects/pdf-reader
npm run dev
```

ブラウザで http://localhost:3000 を開く。

## 使い方

1. 「📎 PDFを選ぶ」でアップロード（最大 100 ページ / 32MB）
2. 下のテキストボックスに質問を入力
3. Cmd+Enter または「送信」ボタンで実行
4. AI が PDF を読んで回答

## 特徴

- **完全ローカル実行**: Mac から外部に PDF は出ない（Claude API 送信分のみ）
- **プロンプトキャッシュ**: 同じ PDF で複数質問すると 2 回目以降は高速・低コスト
- **Claude Opus 4.7 1M context**: 100 ページの書籍も丸ごと読める

## コスト目安

- 30 ページの定款 → 初回 $1-2、追加質問は $0.1 前後（キャッシュ利用）
- 200 ページの書籍 → 初回 $7-10、追加質問は $0.3 前後

## 停止

ターミナルで Ctrl+C。

## トラブル

- 「API error」: .env.local のキーを確認、クレジット残高を確認
- 「大きすぎ」: PDF が 32MB を超える場合は分割
- 「読み込み遅い」: PDF 大きいほど待ち時間増、100 ページで 30-60 秒
