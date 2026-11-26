# FIELD SIGNAL

**RESILIENT OPERATIONS / INTERACTIVE ENGINEERING DEMO**

[![Launch the interactive studio](docs/launch-studio.svg)](https://sandeepariyar.github.io/FIELD-SIGNAL-Resilient-Operations-Studio/)
[![Explore SIGNAL / SYSTEM](docs/design-system.svg)](https://sandeepariyar.github.io/FIELD-SIGNAL-Resilient-Operations-Studio/design-system/index.html)
[![Open the project briefing](docs/project-briefing.svg)](https://sandeepariyar.github.io/FIELD-SIGNAL-Resilient-Operations-Studio/info/index.html)

| LIVE PREVIEW | PROJECT STATUS | IMPLEMENTATION |
| :--- | :--- | :--- |
| [Operations Studio](https://sandeepariyar.github.io/FIELD-SIGNAL-Resilient-Operations-Studio/) | Simulation only / no live infrastructure | React 19 · TypeScript · MapLibre · Canvas |
| [Design System Explorer](https://sandeepariyar.github.io/FIELD-SIGNAL-Resilient-Operations-Studio/design-system/index.html) | Shared tokens + interactive components | Vite · Vitest · SVG / CSS |
| [Interactive Project Briefing](https://sandeepariyar.github.io/FIELD-SIGNAL-Resilient-Operations-Studio/info/index.html) | Nordic operations UI | Accessible state and keyboard patterns |

> This repository publishes the complete reproducible alpha. **Start with the live Studio** to explore map selection, evidence, comparison and replay. The information screen uses the same visual language and has direct buttons for the actual product, design system and source.

**Resilient Operations Studio** is an independent, civilian geospatial UX and engineering demonstration. It explores trustworthy incident investigation: map context, source freshness, modeled link-health comparison and synchronized replay.

> **Simulation only.** All asset locations, identities, telemetry, incidents, review decisions and inference scores are fictional. The locally bundled regional map is based on OpenFreeMap/OpenMapTiles/OpenStreetMap geographic data. This is not an operational system and has no relationship to NestOS or NestAI.

## Alpha 0.1: implemented

- React 19 + TypeScript + Vite, responsive Nordic-industrial workspace.
- Locally bundled MapLibre/OpenStreetMap vector basemap centered on Lapland (318 tiles at zoom levels 4–9; about 18.5 MB of tile data) and three geographically positioned **fictional** field sources.
- Coordinate-only fallback if the vector renderer cannot initialize; the map's regional assets no longer require external map requests.
- Data lens controls: Situation, Data Trust and Replay.
- Deterministic incident timeline from `12:00` through `12:30`, including an interrupted relay at `12:24`.
- Source selection synchronized between map, inspector and evidence list.
- Two-scale Canvas signal chart with a common simulated link-health index, reading age, uncertainty shading and event markers.
- Replay controls, scrubbing, speed selection, source-isolation comparison and simulated review state.
- Keyboard controls and `prefers-reduced-motion` support.
- Domain tests for timing, source freshness and link-health invariants.
- SIGNAL / SYSTEM v1.0: a source-shared design-token and control layer with a live interactive `/design-system/index.html` explorer (variants, loading/disabled states, freshness and evidence specimens, review controls, and synthetic chart modes).

## Start locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Build and test:

```bash
npm test
npm run build
```

## GitHub Pages preview

The public preview is built by `.github/workflows/deploy-pages.yml` on pushes to `main`. It runs tests, builds all three entry points with a GitHub Pages subpath and deploys the `dist` folder. The private Site build still uses `/`, so its existing URL stays unaffected.

- [Operations workspace](https://sandeepariyar.github.io/FIELD-SIGNAL-Resilient-Operations-Studio/)
- [SIGNAL / SYSTEM component explorer](https://sandeepariyar.github.io/FIELD-SIGNAL-Resilient-Operations-Studio/design-system/index.html)
- [Studio-style project information](https://sandeepariyar.github.io/FIELD-SIGNAL-Resilient-Operations-Studio/info/index.html)

All map tile, sprite and font requests use the configured Vite base path. No external tile API key is needed for the bundled Northern Finland region.

## Interaction model

The operator, Leena, investigates relay `R-03` when its observation stream stops at `12:24`. The neighboring sources `A-12` and `B-04` continue reporting. Selecting a source highlights its last-known location, status and readings. The evidence panel explains a **simulated, tentative** link-failure assessment, and the chart can isolate the stale source for comparison.

Keyboard shortcuts when focus is outside controls:

| Key | Action |
| --- | --- |
| Space | Play / pause replay |
| Left / Right | Shift by 15 seconds |
| 1 / 2 / 3 | Situation / Data Trust / Replay lens |
| ? | Help dialog |

## Architecture

```text
src/domain/simulation.ts    typed, deterministic source and incident model
src/components/MapScene   MapLibre vector map and coordinate-only fallback
public/map                 Bundled regional tiles, style, fonts, sprites and attribution
src/map/download-region.mjs  Bounded map-data download helper
src/components/SignalExplorer  Canvas time-series comparison and replay
src/components/Inspector  Evidence, simulated assessment and review
src/App.tsx                Shared replay/selection/lens state
src/design-system/tokens.css      Shared semantic tokens (app + explorer)
src/design-system/primitives.css  Shared framework-neutral styles
src/design-system/components.tsx  Typed React controls reused by the app
src/design-system/model.ts       Fictional state specimens and null-data rules
src/design-system/Explorer.tsx   Interactive live component explorer
design-system/index.html        Independent static design-system entry
src/styles.css                 Product-specific layout and motion
```

The module boundaries are deliberately aligned for later extraction to shared packages and independently deployed feature modules. They are **not yet micro-frontends**.

## Next engineering slices

1. Replace the in-memory replay clock with an explicit typed streaming contract and reconnectable local WebSocket service.
2. Introduce Web Worker processing and deck.gl for measured large-source rendering performance.
3. Add versioned offline cache management and a durable event-history store beyond the packaged regional basemap.
4. Add source provenance, source-quality evidence calculations and comparison history.
5. Add component contract tests, browser-level interaction tests, performance measurements and screenshots from a tested build.

## Design intent

The visual system favors low-chrome matte slate surfaces, clear typography, trustworthy status semantics, careful whitespace, and non-decorative motion. A calm map-first layout supports fast situation scanning; color is reserved for data states. Transitions emphasize explicit operator actions and respect reduced-motion preferences.

No alerts, data, or user decisions are transmitted outside the browser in this alpha. Map assets are served from this demo's own site origin, with required attribution retained.
