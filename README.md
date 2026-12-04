# RahatNet org apps (frontend)

Frontend for **RahatNet × MandateBridge**, our SETHU Winter School Hackathon entry (IIT Madras CyStar & C-DAC).
Each organisation in the flood demo runs **its own app**; the apps only trust each other through MandateBridge.

| App | URL | Organisation |
|---|---|---|
| Launcher | `/` | links to every app |
| Collectorate Command | `/district/` | District Administration (Collector): approvals, kill switches |
| RescueOps | `/rescue/` | Rescue Force (Incident Commander) |
| BoatPool | `/boatcoop/` | Boat Co-operative |
| ReliefDesk | `/ngo/` | Relief NGO (camp needs as counts, never names) |
| Audit Trail | `/auditor/` | Independent auditor: every request, check, decision and receipt |
| Demo Control | `/demo/` | Plays the flood scenes AC-01…AC-12 |

The backend lives in the main repo ([IITM_SETU](https://github.com/NithinVikas-AV/IITM_SETU)).

## Run it

Needs Node 20+ and npm.

```bash
npm install          # once
npm run dev          # http://localhost:5173/
```

With no backend running, the apps open with the predefined storyboard data and show **Offline**.
For live data, start the backend in the main repo first (it listens on port 8000):

```bash
uv run uvicorn rahatnet.node_server:app
```

The dev server forwards `/rahatnet/...` to the backend, so no CORS setup is needed.
If the backend runs elsewhere: `BACKEND_URL=http://localhost:8010 npm run dev`.

Production build: `npm run build`, then `npm run preview` (http://localhost:4173/, same API forwarding).

## Checks

`npm run lint` · `npm run typecheck` · `npm test` · `npm run build` (CI runs all four).

## How it is built

- React + Vite + TypeScript. One page per app in `<app>/index.html` (launcher: `index.html`); `src/main.tsx` picks the app from `<body data-app>`.
- `src/apps/<app>/`: one page per org app, each with **its own look** (`<app>.css`, scoped under `.app-<app>`): a navy
  government office (district), a dark ops console (rescue), a friendly big-tile app (boatcoop), a warm relief desk (ngo),
  a ledger (auditor). Theme (light/dark) and accent per app live in `src/shared/brand/app_brands.ts`.
- `src/shared/`: base theme, the data layer and the trust components every app shares (request feed, the four trust
  questions, credential cards, trust-triangle diagram, kill-switch control, receipts, demo scene bar).
- Plain language: ids, tools, credentials and reason codes are turned into words from `src/shared/data/plain_labels.json`;
  guard checks G1–G11 are grouped into four questions (Genuine · Allowed · Still valid · Available) in
  `src/shared/data/trust_questions.ts`.
- Demo mode: tick "Show the scene bar in every app" in Demo Control (or press "Start the flood demo" on the launcher);
  every open app window then shows the current scene and whether to watch it.
- Live data arrives by server-sent events from `GET /rahatnet/v1/console/stream`; the snapshot shape in
  `src/shared/data/console_types.ts` mirrors `rahatnet/console/console_models.py` in the main repo. Change both together.
- Team code rules from the main repo apply: snake_case file names, a 3-line header comment per file, a 1-line comment per
  function, files ≤ 300 lines and functions ≤ 40 lines (ESLint enforces the sizes).
