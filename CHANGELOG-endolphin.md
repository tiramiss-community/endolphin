# endolphin Changelog

endolphin 固有の変更を記録する。本家 Misskey 由来の変更は upstream 所有の `CHANGELOG.md` を参照（fork では手編集しない）。

書式は本家 `CHANGELOG.md` に倣い、`### General` / `### Client` / `### Server` の下に
`- <Feat|Enhance|Fix|Remove>: <概要>` を 1 行で追記する（機能削除は `Remove:`）。

## Unreleased

### General

- Enhance: MFM パーサーを互換実装の `@tiramiss-community/mfm.alt.js` 0.1.0 に置き換え

- Fix: 2026.11.0 の最低動作要件に合わせて distroless のビルド用 Node.js を更新し、fork のバージョン・追従元情報を正式版へ同期
- Fix: 2026.11.0-beta.1 取り込み後の Docker 起動スクリプト欠落と distroless の起動方式・共有ライブラリ配置を修正
- Fix: 本家の Node.js 22 サポート終了に合わせて開発コンテナと Playwright CI の Node.js を更新
- Fix: 2026.11.0-beta.1 取り込み後の backend unit test の実行設定・DB 後片付けの待機時間と連合テストの設定生成を修正
- Enhance: Docker の復元手順にバックアップ世代の明示指定、退避情報の表示、新規環境と手動復旧の確認事項を追加
- Enhance: systemd の復元手順にバックアップ世代の明示指定、退避情報の表示、新規環境と手動復旧の確認事項を追加
- Fix: Ubuntu 26.04 の systemd 構築ガイドを TCP とファイアウォールの構成に修正し、Unix socket 経由でログインが失敗する問題を回避
- Feat: 利用者・サーバー運用者向けの Endolphin ドキュメントサイトを追加
- Enhance: systemd / Docker のバックアップ・復元手順を運用ガイドに追加
- Feat: endolphin fork の基盤を整備（fork メタデータ / upstream 追従フロー / changelog 分離 / fork policy）
- Enhance: ブランディング方針を確定（アプリ識別名のみ Endolphin 化 / 連合自己申告・内部識別子・プラットフォーム prose は温存）し、ビジュアル資産の差し替え口台帳 `docs/endolphin/branding.md` を整備（資産実体・テーマ色 `#86b300` は当面温存）
- Remove: Games 削除（Phase 1）で孤児化していたゲームエンジンのサブパッケージ `misskey-reversi` / `misskey-bubble-game` を撤去（workspace / Dockerfile / CI / vite / 各 package.json 依存 / dev・clean スクリプト / 連合テスト compose の参照も除去）。併せて `GlobalEventService` の死にコードと化していた reversi ストリームのイベント型・publish メソッドを撤去（`ReversiGame` entity / `ReversiGameDetailed` 型 / reversi endpoint スタブは互換のため温存）
- Feat: フロント e2e / LLM 駆動の基盤として fork 所有の Playwright 環境を追加（`playwright/` 一式 / compose で test 用 postgres・redis をライフサイクル管理 / 専用 CI workflow `test-frontend-e2e-playwright.yml`、ローカル実行も対応）。基幹 happy-path（signup / signin / ノート投稿→TL 反映 / ドライブアップロード / フォロー / 設定画面）のスイートを同梱。LLM 駆動の Playwright MCP は Claude Code の既存プラグイン経由で利用（project `.mcp.json` は二重登録回避のため同梱しない）。upstream の cypress・start:test は無改変で流用（詳細は `docs/endolphin/playwright-e2e.md`）
- Feat: Playwright e2e に Stage 2（削除コントラクト回帰）と Stage 3（fork 自作の低 churn 画面）のスイートを追加。Stage 2 = 削除機能（gallery / pages / achievements / Games / favorites / ads / charts / chat 等）のルートが not-found に落ちること・ナビ/プロフィールタブに導線が残っていないこと・read API がスタブ空（`[]`/`null`/`{}`/空チャート/NO_SUCH_*）/write API が `FEATURE_REMOVED`(410) を返すこと・削除後も基幹（投稿→TL）が回ることを機械保証（`playwright/tests/removed/`）。Stage 3 = デッキ多カラム UI（P1 で守る UX アフォーダンス：カラム追加導線と追加動作）・fork 固有の about ページ（`/about-misskey` の Endolphin/Misskey 2 タブ）・設定サブセットの死活を固定（`playwright/tests/fork/`）。スタブ契約検証ヘルパ（`callApi` / `expectFeatureRemoved`）を fixtures に追加
- Enhance: Playwright e2e に探索セッション用ヘルパ `pnpm -C playwright explore` を追加（Stage 4）。`test` と同じ compose（pg/redis）+ 無改変 `start:test` を起動して `:61812` を保持し、Ctrl-C で `start:test` 停止 + `docker compose down -v` まで自動撤去する（既に `:61812` が起動済なら再利用し撤去しない / `PW_SKIP_COMPOSE=1` で compose スキップ）。対話的な Playwright MCP（`browser_*`）/ codegen 探索向け。spec の実行は従来どおり `pnpm -C playwright test` が webServer + globalTeardown で起動/終了を自前にやるためこのヘルパは不要＝探索セッション専用
- Remove: upstream 専用 / fork 無用の GitHub Actions ワークフローを削除（misskey-js の npm publish / Storybook Chromatic publish / release-manager 連携 2 本 / リリースレビュー依頼 / テスト環境デプロイ）。判断指針は `docs/endolphin/fork-policy.md` の「GitHub Actions / CI 方針」に記録（upstream sync で衝突しても削除を維持）
- Change: Docker イメージの公開先を `misskey/misskey`（upstream Docker Hub）から `ghcr.io/tiramiss-community/endolphin`（認証はビルトイン `GITHUB_TOKEN`）へ付け替え。`docker-develop.yml` が develop push で `:develop`、`docker.yml` が git タグ push でバージョンタグを publish する（guard も fork リポジトリへ反転）
- Enhance: Docker runtime image を `pnpm deploy` ベースに変更し、ランタイムの pnpm / curl と不要な workspace copy を削減。Debian 版と distroless 版の healthcheck を `healthcheck.mjs` に統一
- Enhance: `changelog-check` ワークフローの検査対象を upstream 所有の `CHANGELOG.md` から fork の `CHANGELOG-endolphin.md` へ付け替え（fork PR の changelog 追記を構造チェック。チェッカ本体は無改変）
- Enhance: Docker イメージをさらに軽量化（Debian 約1.22GB→約922MB / distroless 約834MB→約728MB）。(1) `pnpm deploy` 後も `@sentry/server-utils` の optional `vite` peer 経由で runtime に残っていたビルドツール（vite / rolldown / esbuild / sass / lightningcss、約77MB）を両イメージから prune（バックエンドランタイムは未参照）。(2) Debian 版の ffmpeg を apt（コーデック依存閉包込みで約400MB）から BtbN 配布の LGPL v3 static ビルド（ffmpeg / ffprobe のみ・`$TARGETARCH` で amd64/arm64 選択・SHA256 pin）へ置換し、LGPL v3 ライセンス全文と source offer をイメージに同梱。distroless は既存の lddtree トリムの方が小さいため ffmpeg は据え置き
- Fix: distroless イメージの ffmpeg/ffprobe が全 libav* 共有ライブラリを読めず動作不能だった問題を修正（`Dockerfile.distroless` の lddtree トレース複製で、lddtree が報告する SONAME シンボリックリンク（例 `libavdevice.so.59` → `libavdevice.so.59.7.100`）を `cp -a` がリンクのまま複製し実体ファイルが欠落＝dangling していた。`cp -aL` で実体を解決して複製する）。動画サムネ生成は失敗を `DriveService` が握り潰す（`thumbnailUrl=null` になりアップロード自体は成功する）ため従来は無症状だった。Debian 版（BtbN static）は影響なし
- Enhance: Playwright e2e にメディアアップロードの接合点（クライアント前処理 → サーバ処理）検証を追加（`playwright/tests/core/media-upload.spec.ts` / `playwright/fixtures/media/`）。静止画=クライアントが WebP に圧縮（`type` が `image/webp`）/ アニメ GIF=圧縮スキップで原本維持（`image/gif`）/ 動画=サーバ ffmpeg のサムネ生成を `thumbnailUrl` 付与と実配信で確認。併せて Docker ランタイム同梱 ffmpeg/ffprobe を Debian・distroless 両イメージで検証する smoke スクリプト `scripts/docker-ffmpeg-smoke.sh`（バイナリ存在 / PATH 解決 / 実サンプルの decode・probe）を追加
- Feat: upstream 追従を自動化する運用スクリプト群 `.endolphin/`（ルート workspace から独立した tsx + yargs CLI）を追加。`sync-upstream`（upstream develop を `origin/upstream/develop` ブランチへミラー）と `fetch-releases`（upstream の正式リリースのタグを `upstream/<version>` として origin に作成。例 `upstream/2026.6.0`）を 6 時間ごとに実行する GitHub Actions ワークフロー `endolphin-sync-upstream.yml` を同梱（upstream は readonly、書き込みは origin のみ）。旧 `scripts/sync-upstream.mjs`（手動 basedOn 追跡ヘルパ）は撤去し fork-policy / README の追従手順を更新
- Enhance: Federation test の外側 runner を追加し、`pnpm --filter backend test:fed` で証明書・設定生成、Docker Compose 起動、tester 実行、失敗時ログ出力（サービス絞り込み対応）、compose 終了、DB/Redis ボリューム掃除までローカル/CI共通で自動化
- Fix: 2026.12.1 の JS 分割に合わせて言語間の共有ファイル数の検査基準を更新し、distroless ビルド用の Node.js を最低要件の 24.24.0 に更新

### Client
- Fix: 2026.11.0-beta.1 取り込み時に再混入した削除済み訪問者チャートへの参照を除去
- Fix: 非ログイン時トップページのスクロールバーがドラッグ操作でスクロールできない問題を修正
- Remove: About ページのイースターエッグ（ロゴクリックで絵文字が物理落下するアニメーション）と物理エンジン `matter-js` を削除
- Remove: お気に入り (favorites) 機能の UI（一覧ページ / ナビ項目 / ノートメニュー / データエクスポート項目）を削除
- Remove: ギャラリー (gallery) 機能の UI（一覧/投稿/編集ページ / ナビ項目 / プロフィールタブ）を削除
- Remove: Games（リバーシ / バブルゲーム / クリッカー / ゲームハブ）の UI（各ページ / ナビ項目 / クリッカーウィジェット）を削除
- Remove: ページ (Pages) 機能の UI（一覧/閲覧ページ / ページエディタ / ナビ項目 / プロフィールタブ）を削除
- Remove: 実績 (achievements) 機能の UI（実績ページ / ナビ項目 / プロフィールタブ）を削除し、実績獲得処理を無効化（通知の表示互換は維持）
- Remove: 埋め込みコード生成 UI（ノート/ユーザー/クリップ/タグの「埋め込み」メニューとコード生成ダイアログ）を削除
- Remove: チャート (charts) 機能の UI（`MkChart` / インスタンス統計 `MkInstanceStats` / About のチャートタブ / インスタンス情報のチャートタブ / 管理ダッシュボードのチャートセクション（Stats・Active users・Federation・Ap requests・New users）/ 管理ユーザー詳細のチャート / ユーザーのアクティビティチャート / アクティビティウィジェット / 訪問者ダッシュボードのアクティブユーザーチャート / ドライブ設定のチャート）を削除（ヒートマップ / リテンション / キュー監視チャート / ミニチャート等の Chart.js 共有部品は維持）
- Remove: 初回チュートリアル（タイムラインチュートリアル）を削除（`MkTutorialDialog` 一式 / インスタンスメニューの起動項目）
- Enhance: 初期設定ウィザードをフォロー提案・プッシュ通知許可のみに簡素化（プロフィール / プライバシー編集ステップとチュートリアル誘導を撤去し 6 → 4 ページに）
- Fix: チャート削除後に管理ダッシュボード (`/admin`) に残っていたヒートマップセクション（`overview.heatmap.vue` / `MkFoldableSection#Heatmap`）を除去
- Fix: チャート削除後に残っていたインスタンスメニューの「チャート」項目（`/about#charts` への dead link）を除去
- Remove: 管理画面の DB ダッシュボード（`/admin/database`）とナビ項目を削除
- Remove: 管理概要のリテンション分析セクションと専用コンポーネント（`MkRetentionHeatmap` / `MkRetentionLineChart`）を削除（アクティビティヒートマップは維持）
- Remove: 広告枠（タイムライン / ストリーミング TL / Play の広告表示）・広告管理画面（`/admin/ads`）・広告一覧ページ（`/ads`）・`MkAd` コンポーネント・管理設定の広告配信フォームを削除
- Remove: チャット（DM / グループ）の UI を削除（全チャット画面 `/chat*` / `MkChatHistories` / `WidgetChat` / デッキの chat 列 / ナビ・ユーザーメニューの導線 / 設定のチャット項目（読み取り既読化・送信者名表示・Enter送信・chatScope・チャット音）/ チャット招待通知の表示分岐 / ロールポリシーエディタの chatAvailability 項目）。通知種別自体は互換のため温存
- Enhance: about ページの wordmark を Misskey → Endolphin に変更
- Feat: about ページを Endolphin / Misskey の 2 タブ構成に再編（`PageWithHeader` の既存タブ機構を使用）。Endolphin タブは概要・ソースコード（GitHub）・「Endolphin プロジェクトメンバー」（@samunohito）と Misskey タブへの導線を表示、Misskey タブは従来の about 内容（ソース / 翻訳 / 寄付 / プロジェクトメンバー / Special thanks / 支援者）を踏襲（locale キー `_aboutMisskey.aboutEndolphin` / `endolphinProjectMembers` / `learnAboutMisskey` を追加）
- Enhance: フロントエンドのビルド成果物 (`built/_frontend_vite_/`) を軽量化（サポート言語は不変）。`LocaleInliner` が言語非依存チャンクを推移閉包まで含めて判定し、安全な部分集合（約 104 チャンク）を `scripts/` に 1 本化して各言語ディレクトリへの重複コピーを廃止（locale 固有チャンク内の参照は静的/動的 import を `../scripts/` へ、`__vite__mapDeps` リテラルは `scripts/` 据え置きへ向け直す）
- Enhance: 全 JS チャンクを Brotli (quality 11) で事前圧縮した `.js.br` を生成し、既定では元 `.js` を削除（ビルドターゲット safari18.2 / chrome130 / firefox132 はすべて Brotli 対応で、JS チャンクは常にブラウザが `Accept-Encoding: br` 付きで取得するため）。`loader/boot.js`（HTML インライン展開）と `mockServiceWorker.js` は元 `.js` を温存。環境変数 `FRONTEND_KEEP_RAW_JS=true` で元 `.js` をフォールバック用に残すことも可能。成果物は約 181MB → 約 53MB に縮小

### Server
- Fix: Docker イメージで起動時に必要な js-yaml のリンクが欠落し、設定ファイルの変換に失敗する問題を修正
- Enhance: `/vite/` 静的配信（`built/_frontend_vite_/`）に `@fastify/static` の `preCompressed` を有効化し、`Accept-Encoding: br` 対応クライアントへ事前生成した `.js.br` を `Content-Encoding: br` で配信（`Content-Type` は元 `.js` 由来・キャッシュヘッダ維持）。既定では元 `.js` を削除するため Brotli 非対応クライアントが JS チャンクを直接要求すると 404 になるが、対象ブラウザは全て Brotli 対応のため実害はない（フォールバック用に元 `.js` を残すには frontend ビルド時に `FRONTEND_KEEP_RAW_JS=true` を指定）
- Enhance: アプリ識別名のフォールバックを Misskey → Endolphin に変更（PWA manifest 静的値 / document `<title>`・`og:*`・`application-name` メタ / OpenSearch / error・CLI・BIOS・flush・info-card view の見出し・メタ / 全 HTML 先頭コメントの挨拶 / `instanceName`・`title` フォールバック）。連合 nodeinfo `software.name`・User-Agent・内部識別子・テーマ色 `#86b300` は互換のため温存。runtime はインスタンス設定（`meta.name` 等）が従来どおり優先
- Remove: お気に入り (favorites) 機能の write API を無効化し read API は空を返すよう変更（`notes/favorites/create`・`notes/favorites/delete`・`i/export-favorites` は `FEATURE_REMOVED` を返却、`i/favorites` は空配列を返却。endpoint 登録と型は互換のため維持）。関連の `NoteFavoriteEntityService` / お気に入りエクスポート処理を削除
- Remove: ギャラリー (gallery) 機能の write API を無効化し read API は空を返すよう変更（endpoint 登録と型は互換のため維持、web ルートと GalleryPost/GalleryLike の packing service を削除）
- Remove: Games（リバーシ / バブルゲーム）の write API を無効化し read API は空を返すよう変更（endpoint 登録と型は互換のため維持、ReversiService・リバーシ streaming channel・web ルート・packing service を削除）
- Remove: ページ (Pages) 機能の write API を無効化し read API は空を返すよう変更（endpoint 登録と型は互換のため維持、PageService・PageLike の packing service・web ルートを削除。pinnedPage 表示は維持）
- Remove: 実績 (achievements) の獲得 API（i/claim-achievement）を無効化し read API は空を返すよう変更（endpoint 登録と型は互換のため維持、AchievementService を削除。achievementEarned 通知型とカラムは inert 保持）
- Remove: 埋め込み配信を撤去（`packages/frontend-embed` パッケージ・backend の `/embed/*`・`/embed.js`・`/embed_vite` ルート・埋め込み asset 配信機構を削除し、workspace / Dockerfile / CI / clean スクリプトの参照も除去）
- Remove: チャート (charts) 機能を削除（12 チャートサービスクラス・`ChartManagementService`・`ChartLoggerService`・tick/clean/resync の定期ジョブとプロセッサ・各サービスに散在する集計フック（`*Chart.update()` 等）を撤去）。read API（`charts/*`）は登録・型を維持したまま空チャートを返すスタブに変更。`getJsonSchema` とチャート entity 定義は型・DB 互換のため温存（破壊的 migration なし）
- Enhance: チャート削除に伴い `stats` と nodeinfo のノート数・ユーザー数を、チャート集計から DB の直接カウント（クエリキャッシュ付き）に変更（fediverse 統計サイト等が参照する公開面の数値精度を維持）。大規模インスタンスでの COUNT コストは issue #3 で追跡
- Remove: 管理 DB 統計 API（`admin/get-index-stats`・`admin/get-table-stats`）を空返却スタブに変更（endpoint 登録と型は互換のため維持。e2e の汎用 admin 認証フィクスチャ互換のため 200 を維持）
- Remove: リテンション分析を削除（公開 read API `retention` は空配列を返すスタブに変更、`aggregateRetention` 定期ジョブと `AggregateRetentionProcessorService` を撤去。endpoint 登録・型・`retention_aggregation` entity / migration は互換のため温存）
- Remove: 広告・プロモ配信を撤去（`admin/ad/{create,update,delete}`・`admin/promo/create` は `FEATURE_REMOVED` を返却、`admin/ad/list` は空配列・`promo/read` は no-op を返却。`MetaEntityService` の `ads` 配信を常に空配列に置換。endpoint 登録・型・`MetaDetailed.ads`/`notesPerOneAd` 型・`ad`/`promo_note`/`promo_read` entity は互換のため温存）
- Remove: チャット（DM / グループ）の業務サービス・ストリーミングを撤去（`ChatService`・chat-user/chat-room streaming channel を削除、chat/* 25 endpoint は登録維持のままスタブ化（write は `FEATURE_REMOVED` 410 / read は空配列 / `messages/show`・`rooms/show` は not-found を throw）、`drive/files/attached-chat-messages` は空配列スタブ）。`UserEntityService` の `canChat`/`hasUnreadChatMessages` を静的 false に置換（`chatScope` はパススルー温存）。`ChatEntityService`（招待通知 packing 用）・5 entity・6 migration・JSON-schema・misskey-js 型・`chatRoomInvitationReceived` 通知種別・`chatAvailability` ロールポリシーは互換のため温存（破壊的 migration なし）
- Fix: Redis pub/sub のチャンネル名が `config.host` を直接参照しており、複数インスタンスで 1 つの Redis を共有し `redis.prefix`（`redisForPubsub.prefix`）で名前空間分離している運用で pub/sub だけ分離されない問題を修正（`GlobalEventService.publish` と `GlobalModule` の `$redisForSub` を `config.redisForPubsub.prefix` 参照に変更。`prefix` 未設定時は従来どおり `host` にフォールバックするため既定動作は変わらない）
- Enhance: URL プレビューの要約ライブラリを summaly から互換実装の chiramiss（`@tiramiss-community/chiramiss`、npm alias で差し替え）に変更。同一 URL の取得共有と短期キャッシュ・`<head>` 中心の軽量パース・ブラウザ準拠の文字コード判定により URL プレビュー取得を軽量化（プライベート IP の遮断は従来どおり backend の HTTP agent が担う）。既定の User-Agent も `ChiramissBot/<version>` に変更
