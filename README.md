# Marketing ROI Calculator

Turn spend and revenue assumptions into the metrics that actually decide whether a channel
scales: **CAC, LTV, payback period and the LTV:CAC ratio** — with instant visual feedback.

Built with **React 18 + TypeScript + Vite**. No dependencies beyond React; the chart is
hand-drawn.

## Features

- Computes CAC, margin-adjusted LTV, LTV:CAC, payback (months) and lifetime ROAS.
- Benchmark **verdict badges** (e.g. LTV:CAC ≥ 3 = healthy; payback ≤ 12mo = fast).
- Hand-built comparison bars showing how far LTV covers CAC (zero chart libraries).
- Currency switch (€ / $ / £), responsive layout, automatic dark mode.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build & preview

```bash
npm run build      # type-checks (tsc) then bundles with Vite -> dist/
npm run preview    # serve the production build locally
```

## Deploy

Push to GitHub and **Import** the repo on [Vercel](https://vercel.com/new) (it auto-detects
Vite: build `npm run build`, output `dist`). Or run `npm run build` and host the static `dist/`
folder anywhere (GitHub Pages, Netlify, Cloudflare Pages).

## Project structure

```
src/
├── lib.ts      # pure, framework-free logic (easy to unit-test)
├── App.tsx     # the UI
├── styles.css  # design tokens + light/dark theme
└── main.tsx    # React entry point
```

## License

MIT — see [LICENSE](./LICENSE). Built by Carl · [fallrep.com](https://fallrep.com)

