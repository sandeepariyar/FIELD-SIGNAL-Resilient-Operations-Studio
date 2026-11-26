# SIGNAL / SYSTEM v1.0

An interactive, source-shared design system for the **FIELD SIGNAL** civilian incident-analysis simulation.

Live route: `/design-system/index.html` (and `/design-system` when the host supports directory redirects). The explorer deliberately lives alongside the operations app. It is not a separate branded framework, Figma export or production component library.

## Layer model

| Layer | Code | Role |
| --- | --- | --- |
| Semantic foundations | `src/design-system/tokens.css` | Surfaces, typography, 4px spacing, state colors, focus, geometry and reduced-motion durations |
| Reusable CSS contracts | `src/design-system/primitives.css` | Action buttons, status badges, segmented groups, evidence rows and sensor-state marks |
| React primitives | `src/design-system/components.tsx` | `SignalButton`, `SignalStatus`, `SignalSegmented` typed APIs |
| Operational state specimens | `src/design-system/model.ts` | Deterministic, fictional examples with independent observation age, modeled health and confidence |
| Product patterns | `src/components/` and `src/styles.css` | Map controls, evidence inspector, incident callouts, replay and the synchronised time-series explorer |
| Explorer | `src/design-system/Explorer.tsx` and `explorer.css` | Interactive examples, usage explanations, specimen settings and a synthetic chart |

Both entrypoints load the *same* `tokens.css` and `primitives.css`. The operations UI already consumes `SignalSegmented` for lenses, `SignalButton` for review and peer comparison, `SignalStatus` for source state, and `.fs-evidence-row` for evidence selection. No duplication of product logic is necessary.

## Semantic contracts

Status colors are accompanied by text and iconography. `live`, `delayed`, `stale`, `offline`, and `unknown` describe the **reporting state**, not proof of remote equipment health. A stale source can retain a last-known observation and a modeled link-health estimate. An offline source must not invent a numerical health measurement. An unknown source must not invent its last observation time.

Confidence and review are independent of reporting state. `MEDIUM · 68%` is an illustrative rule-based confidence specimen and never a clinical or statistical validation claim. The specimen chart draws an explicit gap when no modeled values are available.

## Component usage

```tsx
import { SignalButton, SignalStatus, SignalSegmented } from './design-system/components';

<SignalButton variant="primary" onClick={markReviewed}>Mark reviewed</SignalButton>
<SignalStatus state="stale" />
<SignalSegmented
  label="Data lens"
  value={lens}
  onChange={setLens}
  options={[{ value: 'situation', label: 'Situation' }, { value: 'trust', label: 'Data trust' }]}
/>
```

Native buttons retain keyboard activation and disabled semantics. Segmented items expose `aria-pressed`. The component lab provides disabled/loading examples, local click feedback and compact density. The explorer can copy CSS token references and component usage snippets; clipboard availability depends on browser permission/context.

## Testing and limits

- `npm test` checks domain invariants, bundled map artifacts and design-system source-sharing/fixture contracts.
- `npm run build` emits both `dist/index.html` and `dist/design-system/index.html`.
- The explorer is a demonstration of reusable decisions, not a claim of WCAG certification or production conformance. It needs formal automated and assistive-technology audits before production use.
- No telemetry or reviews are sent to an external system. All displayed operational measurements and incidents are synthetic.
- Motion respects `prefers-reduced-motion`. Accessibility and contrast should be checked in context, especially on physical hardware and bright daylight.

## Design principles

1. Make evidence freshness, inference, and operator decisions explicit and separately legible.
2. Use color as one cue among icons, labels and numeric context.
3. Keep critical actions stable across different source states.
4. Keep density adjustable, spacing predictable and motion subdued.
5. Share tokens and primitives between the living product and specimens, rather than creating a disconnected gallery.
