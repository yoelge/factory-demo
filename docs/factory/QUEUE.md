# Factory queue snapshot

The operational queue lives in GitHub issue labels. This file is a reviewable snapshot
written by `factory-triage` and reported by `/factory`; implementation routines query
GitHub directly.

An unmerged update to this file must never block a later routine from seeing work. Durable
run evidence lives in one file per run under `docs/factory/runs/`.

**Dispositions**

| Disposition | Next stage |
|---|---|
| `ready-to-implement` | factory-implement picks it up |
| `ready-to-spec` | human runs factory-spec |
| `needs-info` | parked, question is on the issue |
| `wait-to-implement` | parked, blocker named below |
| `awaiting-review` | PR open, human owns it |
| `done` | merged by a human |

The corresponding live labels use the `factory:` prefix, for example
`factory:ready-to-implement` and `factory:awaiting-review`. The live issue also carries a
`factory-handoff:v1` comment with the fields needed by implementation.

---

## FQ-1: Add a persistent light and dark theme toggle
- disposition: ready-to-implement
- source: https://github.com/yoelge/factory-demo/issues/1
- last_triaged: 2026-12-23
- repro: not-attempted (feature request; no theme code exists in `app/`, `components/`, or `lib/`)
- files_expected: app/layout.tsx, app/globals.css, components/theme-toggle.tsx, lib/theme.ts, lib/theme.test.ts
- load_bearing: false
- gate_level: full
- done_when: a new `lib/theme.test.ts` fails without the change and passes with it, covering (a) no stored or an invalid value resolves to the system preference, (b) a stored light/dark choice overrides the system preference, and (c) an explicit choice is persisted; `gates.sh full` reports `FACTORY_GATES` status=GREEN; and manual checks at 375px and 1440px confirm the header control is keyboard operable with an accessible name and visible focus, both navigation links remain usable, and a reload shows no flash of the wrong theme
- confidence: high
- notes: Vitest runs in the `node` environment and only includes `*.test.ts`, so keep resolution and persistence in a plain `lib/theme.ts` with injected storage. Adding jsdom or a theme package would touch load-bearing `package.json` and must stop the run. `app/globals.css` also has hard-coded colors that need checking in dark mode, not only the `:root` variables.

---
