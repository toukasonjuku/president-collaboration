# 那須学長と語る HALLOWEEN PARTY

2026年10月28日に岡山大学で開催されたイベントの案内・紹介サイトです。HTML、CSS、JavaScriptで構成しています。

[公開サイト](https://okayama-u-halloween.momoshita.jp/)

## LPを改修したいとき

[LPを直したいとき](docs/first-edit.md) に、Geminiへの頼み方、Windowsでのプレビュー、PRの出し方をまとめています。

## 編集するファイル

| 場所 | 内容 |
| --- | --- |
| [`index.html`](index.html) | トップページ。イベント概要、プログラム、参加案内、FAQなど。 |
| [`groups/`](groups/) | 発表団体・発表者の紹介とページ固有のスタイル。 |
| [`staff/`](staff/) | 発表者・運営者の一覧とページ固有のスタイル。 |
| [`assets/`](assets/) | 共通ナビゲーションとフッターのスタイル。 |
| [`images/`](images/) | 写真やイラストなど。団体写真は `groups/`、登壇者写真は `speakers/`。 |
| [`robots.txt`](robots.txt)、[`sitemap.xml`](sitemap.xml) | 検索エンジン向けの設定。 |

トップページ固有のスタイルとスクリプトは `index.html` にあります。共通ナビゲーションとフッターの文言・リンクを変える場合は、3ページそれぞれのHTMLにある記述を確認してください。`groups/groups.css` は運営者一覧でも読み込まれます。

## 手元で表示する

Python 3が入っている環境で、リポジトリのルートから実行します。ビルドや依存パッケージのインストールは不要です。

```sh
python3 -m http.server --bind 127.0.0.1 8000
```

ブラウザで [トップ](http://127.0.0.1:8000/)、[発表団体紹介](http://127.0.0.1:8000/groups/)、[運営者一覧](http://127.0.0.1:8000/staff/) を開きます。`/assets/` などのルート相対パスを使っているため、ブラウザからHTMLファイルを直接開く代わりに、このサーバー経由で確認します。終了は `Ctrl+C` です。

## PRから公開まで

1. `main` から作業ブランチを作り、変更を入れます。
2. PRに変更の目的、変更したページ、確認結果を書きます。見た目が変わる場合はスクリーンショットを添えます。
3. PRに Cloudflare Pages のプレビューが出たら、対象ページをスマホ幅とPC幅で開き、文言、リンク、画像を確認します。共通ナビゲーションやフッターを更新した場合は3ページとも確認します。
4. `main` へのマージ後は、Cloudflare Pages の **Deployments** でマージ後のコミットが **Production** にデプロイされたことを確認し、[公開サイト](https://okayama-u-halloween.momoshita.jp/)で変更箇所を開きます。

## デプロイとドメイン

| 項目 | 設定 |
| --- | --- |
| GitHub | `toukasonjuku/president-collaboration` |
| Cloudflare アカウント／Pages プロジェクト | 桃下村塾／`president-collaboration` |
| 本番ブランチ | `main` |
| Pages のURL | `https://president-collaboration.pages.dev/` |
| 独自ドメイン | `okayama-u-halloween.momoshita.jp` |
| DNS管理 | お名前.com。対象サブドメインの `CNAME` は `president-collaboration.pages.dev`。 |

配信するファイルはリポジトリ直下にあります。Pages の設定を再作成するときは、フレームワークを `None`、ビルドコマンドを `exit 0`、出力ディレクトリを `.` にします。GitHub の接続手順は [Cloudflare Pages の公式ガイド](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/)を参照してください。

公開URLに変更が見えないときは、**Deployments** の本番コミット、**Custom domains** の `Active` 表示、Pages のURLと独自ドメインでの表示を順に確認します。[`vercel.json`](vercel.json) は旧Vercel向けの設定です。GitHub Pages の実行結果は GitHub Pages 側の配信状況を示します。
