# operantkit-frontend

:jp: [日本語版 README](README.ja.md)

**This time, you press the lever.** An operant chamber in the browser, where you can feel a schedule of reinforcement for yourself.

<p align="center"><img src="docs/assets/screenshots/sim.png" width="820" alt="Operant chamber in the browser on FI 15 s, with 76 responses and 4 reinforcers. The cumulative record goes flat after each reinforcer and gets steeper toward the next"></p>

<p align="center"><i>About a minute on FI 15 s. Rest after a reinforcer and press faster as the next one gets near, and your record takes this shape.</i></p>

- **Learn a schedule with your hands.** Do you keep pressing on FR, and start to wait on FI? Your own record will tell you.
- **The line grows with every press.** Press once, and you see what a cumulative record draws.
- **The decisions are real.** Behind the picture runs contingency-rs, the engine used in experiments.
- **It can show a running experiment.** On another page, the cumulative record of a session in progress keeps moving.

## Press your way through FR, FI, and VI

The chamber is at `/sim`. Choose one of five schedules.

| Choose | What you find |
|---|---|
| FR 5, FR 10 | Food depends on how many times you press |
| FI 15-s | Until 15 seconds have passed, no amount of pressing helps |
| VI 10-s, VI 30-s | You cannot tell when it will come |

In a class, spend the same two minutes on FI 15-s and on VI 10-s, then compare each other's records.

## Show a session in progress

<p align="center"><img src="docs/assets/screenshots/session-live-connected.png" width="720" alt="The live page, connected, with 380 responses and 10 reinforcers, a cumulative record, and the times of the reinforcers"></p>

`/session-live` keeps drawing the record it receives from [session-visualizer](https://github.com/OperantKit/session-visualizer). The page only reads. Nothing is sent back to the session.

## Get started

You need Node.js 24, npm, and Rust with [wasm-pack](https://rustwasm.github.io/wasm-pack/). The engine is built from contingency-rs, so clone both repositories into this layout.

```bash
mkdir -p core softwares   # in an empty folder
git clone https://github.com/OperantKit/contingency-rs core/contingency-rs
git clone https://github.com/OperantKit/operantkit-frontend softwares/operantkit-frontend
cd softwares/operantkit-frontend
npm run wasm:build   # builds the engine; the first time takes several minutes
npm ci
npm run dev
```

Then open <http://localhost:3000/sim>. Use `localhost`, not `127.0.0.1`: on `127.0.0.1` the chamber does not start.

| Behind the page | Package |
|---|---|
| Decide when to reinforce, inside the browser | [contingency-rs →](https://github.com/OperantKit/contingency-rs) |
| Send the record of a running session to the page | [session-visualizer →](https://github.com/OperantKit/session-visualizer) |

## Good to know

- The working pages are `/sim` and `/session-live`. The others are mock-ups: the numbers on `/data` are made up, and nothing runs the values you save on `/settings`. [List of pages and API routes →](docs/en/pages.md)
- The VR, DRL, DRH, DRO, and CONC buttons under the chamber change its picture only. No schedule runs behind them.
- The chamber takes its times from the browser. Do not use it where timing matters.

## More

- [Tests, and how to retake the screenshots](docs/en/pages.md#tests-and-screenshots)
- [Notes for AI coding agents](AGENTS.md)

MIT License. See [LICENSE](LICENSE).
