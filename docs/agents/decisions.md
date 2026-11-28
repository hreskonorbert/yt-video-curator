# Decision Log

## 2026-11-28 — Prioritize a written goal and a watch queue

- **Status** — Current product direction. The earlier local-filtering prototype remains available.
- **Decision** — Evaluate videos against a plain-language goal, recommend videos the user can choose to watch, and evaluate whether regular Home improves. Keep playback and account feedback user-initiated.
- **Evidence** — [Feed-tuning plan](../../tasks/feed-tuning.md) and [YouTube’s recommendation guidance](https://support.google.com/youtube/answer/16089387?hl=en).

## 2026-11-28 — Personalize with video examples and a separate Shorts control

- **Status** — Preferences implemented. Feed decisions are planned.
- **Decision** — Store positive and negative examples in local extension storage. Treat Shorts as an explicit reversible format filter and use examples for user-specific topic and style matching.
- **Evidence** — [Preferences page](../../extension/options.html) and [implementation plan](../../tasks/plan.md).

## 2026-11-28 — Start with a permission-free Chromium extension

- **Status** — Adopted for initialization. Live-site access and model choices remain open.
- **Decision** — Use a dependency-free Manifest V3 starter and target reversible local presentation changes. Keep official account feedback user-operated. Establish a rules baseline before selecting a classifier.
- **Evidence** — [Platform and model research](../research.md), [starter manifest](../../extension/manifest.json), and [implementation plan](../../tasks/plan.md).
