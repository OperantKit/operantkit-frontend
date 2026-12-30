# Pages and API routes

:jp: [日本語版](../ja/pages.md)

## Pages

| Page | What it does now |
|---|---|
| `/sim` | An operant chamber in the browser. Click the lever to respond. FR 5, FR 10, FI 15 s, VI 10 s, and VI 30 s are decided by [contingency-rs](https://github.com/OperantKit/contingency-rs) compiled to WebAssembly; the page counts responses and reinforcers, plays a feeder sound, and draws the cumulative record. The VR, DRL, DRH, DRO, and CONC buttons under the chamber only preview the chamber drawing. |
| `/session-live` | A live cumulative record of a session running elsewhere, read from [session-visualizer](https://github.com/OperantKit/session-visualizer) at `http://127.0.0.1:8765/events` (change it with `NEXT_PUBLIC_SESSION_VISUALIZER_URL`). It only reads; it never sends anything back to the session. Counts and the record cover the session only, with time 0 at its start, and the label of the current phase (such as habituation) is shown. With a server that does not report the session separately, they cover the whole record. |
| `/cumulative-recorder` | A cumulative recorder driven from the keyboard. It needs a backend at `http://127.0.0.1:8765` that is not published in the OperantKit organization; without it, the page shows no data. Counts, rate, and the record cover the session only, as on `/session-live`. |
| `/data` | A table, a cumulative record, and a response-rate chart of **mock data**: about ten minutes of random events generated when the server starts, unrelated to any schedule or session. |
| `/settings` | A form for FR, VR, FI, VI, and EXT conditions. Saving keeps the values in the server's memory only; nothing runs them. |
| `/login`, `/register`, `/profile` | Mock accounts. Any non-empty user name and password is accepted, and the name is kept in the browser's local storage. There is no real authentication. |
| `/` | The unmodified Next.js starter page. The sidebar links (Dashboard, Experiments, Subjects, Data Analysis) do not lead anywhere yet. |

## API routes

| Route | What it returns |
|---|---|
| `GET /api/data` | The mock session data shown on `/data` |
| `GET /api/settings` | The settings currently held in memory (the defaults after each restart) |
| `POST /api/settings` | Replaces the settings in memory; they are lost when the server stops |

Neither route reads or writes any OperantKit package or file.

## Tests and screenshots

```bash
npm run lint
npx tsc --noEmit
npx playwright install chromium   # once
npm test                          # Playwright end-to-end tests
```

`npm test` does not modify tracked files. To regenerate the README images in `docs/assets/screenshots/`, run this separately. It serves a production build and captures five pages at scale 2. On `/sim` it presses the lever on FI 15-s for about a minute first. `session-live-connected.png` is not part of it: that one was captured by hand with session-visualizer following a log of a simulated subject on FI 60-s.

```bash
npm run screenshots
```
