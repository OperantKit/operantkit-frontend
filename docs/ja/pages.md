# 画面と API ルート

:gb: [English](../en/pages.md)

## 画面

| ページ | 今の動作 |
|---|---|
| `/sim` | ブラウザ上のオペラント箱です。レバーをクリックすると反応になります。FR 5、FR 10、FI 15 秒、VI 10 秒、VI 30 秒は、WebAssembly にコンパイルした [contingency-rs](https://github.com/OperantKit/contingency-rs) が判定します。反応と強化子を数え、給餌器の音を鳴らし、累積記録を描きます。箱の下の VR・DRL・DRH・DRO・CONC のボタンは、箱の絵を切り替えて見せるだけです。 |
| `/session-live` | 別の場所で走っているセッションの累積記録を、[session-visualizer](https://github.com/OperantKit/session-visualizer) の `http://127.0.0.1:8765/events` から読んでその場で描きます (`NEXT_PUBLIC_SESSION_VISUALIZER_URL` で変更できます)。読むだけで、セッションへは何も送りません。反応と強化子の数、累積記録はセッションの分だけで、時間の 0 はセッションの開始です。馴化など、今のフェイズの名前も出します。セッションを分けて知らせないサーバでは、記録全体を出します。 |
| `/cumulative-recorder` | キーボードで操作する累積記録器です。`http://127.0.0.1:8765` のバックエンドが必要ですが、そのバックエンドは OperantKit の organization で公開されていません。無い場合、ページにはデータが出ません。反応と強化子の数、反応率、累積記録は、`/session-live` と同じくセッションの分だけです。 |
| `/data` | **作り物のデータ**の表・累積記録・反応率のグラフです。サーバ起動時に乱数で作った約 10 分ぶんのイベントで、どのスケジュールやセッションとも関係ありません。 |
| `/settings` | FR・VR・FI・VI・EXT の条件を入力するフォームです。保存しても値はサーバのメモリに置かれるだけで、何も実行されません。 |
| `/login`、`/register`、`/profile` | 見本のアカウント画面です。空でないユーザ名とパスワードなら何でも受け付け、ユーザ名をブラウザのローカルストレージに保存します。本当の認証はありません。 |
| `/` | Next.js の初期ページのままです。サイドバーのリンク (Dashboard、Experiments、Subjects、Data Analysis) はまだどこにもつながっていません。 |

## API ルート

| ルート | 返すもの |
|---|---|
| `GET /api/data` | `/data` に表示される作り物のセッションデータ |
| `GET /api/settings` | メモリにある現在の設定 (再起動のたびに既定値に戻る) |
| `POST /api/settings` | メモリ上の設定を置き換える。サーバを止めると消える |

どちらのルートも、OperantKit のパッケージやファイルを読み書きしません。

## 試験と画像の作り直し

```bash
npm run lint
npx tsc --noEmit
npx playwright install chromium   # once
npm test                          # Playwright end-to-end tests
```

`npm test` は追跡しているファイルを書き換えません。README の画像 (`docs/assets/screenshots/`) を作り直すときは、別に次を実行します。本番ビルドを立て、5 つの画面を 2 倍の解像度で撮ります。`/sim` では、先に FI 15-s で 1 分ほどレバーを押します。`session-live-connected.png` はこれに含まれません。session-visualizer が FI 60-s の模擬の被験体のログを追っているところを、手で撮ったものです。

```bash
npm run screenshots
```
