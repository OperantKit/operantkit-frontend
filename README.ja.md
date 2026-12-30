# operantkit-frontend

:gb: [English README](README.md)

**レバーを押すのは、あなたです。** ブラウザの中のオペラント箱で、強化スケジュールを自分の手で体験できます。

<p align="center"><img src="docs/assets/screenshots/sim.png" width="820" alt="ブラウザ上のオペラント箱。FI 15 秒で 76 回反応して強化子が 4 回。右下の累積記録は、強化子の後に平らになり、次に向かって急になる"></p>

<p align="center"><i>FI 15 秒で 1 分ほど。強化子の後に休み、次が近づくと速く押すと、累積記録はこの形になります。</i></p>

- **スケジュールを、体で覚えられます。** FR では止まらず押し、FI では待つようになるか。自分の記録で確かめられます。
- **反応するたびに、線が伸びます。** 累積記録が何を描いているのか、押せば分かります。
- **判定は本物です。** 裏で動くのは、実験で使うのと同じ contingency-rs のエンジンです。
- **走っている実験も映せます。** 別の画面では、進行中のセッションの累積記録が動き続けます。

## FR、FI、VI を押し比べる

箱は `/sim` にあります。スケジュールは次の 5 つから選びます。

| 選ぶもの | 押してみると |
|---|---|
| FR 5、FR 10 | 押した回数で餌が出る |
| FI 15-s | 15 秒経つまでは、いくら押しても出ない |
| VI 10-s、VI 30-s | いつ出るか、読めない |

授業なら、同じ 2 分を FI 15-s と VI 10-s で過ごしてから、互いの記録を見比べてください。

## 進行中のセッションを映す

<p align="center"><img src="docs/assets/screenshots/session-live-connected.png" width="720" alt="ライブ表示の画面。接続中の表示、反応 380 回、強化子 10 回、累積記録と強化子の時刻"></p>

`/session-live` は、[session-visualizer](https://github.com/OperantKit/session-visualizer) から受け取った記録を描き続けます。画面は読むだけで、セッションには何も送りません。

## 始める

Node.js 24、npm、Rust と [wasm-pack](https://rustwasm.github.io/wasm-pack/) が要ります。エンジンを contingency-rs から作るので、2 つのリポジトリをこの配置に clone します。

```bash
mkdir -p core softwares   # in an empty folder
git clone https://github.com/OperantKit/contingency-rs core/contingency-rs
git clone https://github.com/OperantKit/operantkit-frontend softwares/operantkit-frontend
cd softwares/operantkit-frontend
npm run wasm:build   # builds the engine; the first time takes several minutes
npm ci
npm run dev
```

起動したら <http://localhost:3000/sim> を開きます。`127.0.0.1` ではなく `localhost` を使ってください。`127.0.0.1` では箱が動き始めません。

| 裏で働くもの | パッケージ |
|---|---|
| ブラウザの中で強化を判定する | [contingency-rs →](https://github.com/OperantKit/contingency-rs) |
| 走っているセッションの記録を画面へ送る | [session-visualizer →](https://github.com/OperantKit/session-visualizer) |

## 知っておくこと

- 働く画面は `/sim` と `/session-live` です。ほかの画面は見本で、`/data` の数値は作り物、`/settings` に保存した値では何も走りません。[画面と API ルートの一覧 →](docs/ja/pages.md)
- 箱の下にある VR・DRL・DRH・DRO・CONC のボタンで変わるのは、箱の絵だけです。後ろでスケジュールは動いていません。
- 時刻はブラウザの時計で測ります。時間の精度が要る用途には使わないでください。

## さらに詳しく

- [試験と、画像の作り直し](docs/ja/pages.md#試験と画像の作り直し)
- [AI のコーディングエージェント向けの案内](AGENTS.md)

MIT ライセンスです。[LICENSE](LICENSE) を参照してください。
