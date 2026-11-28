# Implementation checklist

For current work, see the [feed-tuning implementation sequence](feed-tuning.md#implementation-sequence). This checklist records the separate local filtering prototype.

The unpacked extension is in `extension/`.

## Local filtering

- [x] **0. Save video examples and the Shorts preference.** Accept individual watch, share, Shorts, and live links. Verify local persistence, duplicate handling, independent positive and negative examples, removal, and no network request when saving.
- [x] **1. Preview and reset on a synthetic feed.** Activate for one fixture tab, preview known matches, apply the filter, and restore cards. Verified repeated activation, reload, unrelated cards, and simulating new arrivals with **Load more sample cards**. Dependency: starter extension.
- [ ] **2. Confirm live-site feasibility.** Review YouTube’s applicable terms and supported interactions, inspect the visible Home layout manually across relevant states, and record a go/no-go decision and permitted surface. If the interaction cannot proceed, choose the separate curation fallback. Dependency: none.
- [ ] **3. Save and edit user rules.** Add channel allow and block rules and title phrases. Verify precedence, local persistence, input validation, resetting preferences, and fail-open behavior when channel identity is ambiguous. Dependency: 1.
- [ ] **4. Integrate the approved Home surface.** Limit activation to exact origin and Home path, recognize organic cards conservatively, and handle added or reused cards. Verify scope, unsupported layouts, clean-profile network behavior, account controls and route changes. Dependencies: 2 and 3.
- [ ] **5. Run a rules-only pilot.** Measure unwanted-card removal and false hides, gather user-approved examples for evaluation, and check the guide to YouTube feedback. Dependency: 4.
- [x] **Wire the Shorts preference into the sample feed.** Recognize both individual Shorts and shelves in the fixture batches, including new arrivals. Verified that short regular uploads stay eligible, changing the setting restores Shorts until the next Apply, and reveal works. Dependencies: 0 and 1. Live Home coverage depends on 4.
- [x] **Resolve reference metadata on fixtures.** Join a saved video ID to fixture metadata, preserve user-entered titles, and show which link-only references are waiting for metadata. Verified an ID with fixture metadata participates in matching and an unresolved ID abstains. Dependencies: 0 and 1. Live lookup requires an approved metadata source.
- [ ] **Optional RPA feasibility spike.** If task 2 permits automation and the extension route is technically unsuitable, verify on a localhost fixture that a temporary browser supports review-only curation, origin and route restrictions, and cleanup without touching a signed-in account. Dependencies: 1 and 2.

## Model evaluation

- [x] **Prototype a title baseline and on-device AI preview on fixtures.** Keep model judgments out of the visibility path, validate constrained outputs, and discard stale responses. Browser integration uses a test double when Chrome’s model is unavailable. Native inference quality remains part of task 7.
- [ ] **6. Build the benchmark.** Define preference profiles, label and split the dataset, and score the rules baseline. Verify per-label counts, channel or topic leakage risks, and reproducible metrics. Dependencies: 3 and pilot examples from 5 when available.
- [ ] **7. Compare local semantic matching.** Score candidate topics and styles against labeled positive and negative references. Verify opposite preferences, conflicts, missing metadata, unsupported hardware, timeouts, and uncertain or malformed responses. Measure multilingual embeddings against the baseline, with Gemini Nano optional. Dependencies: 6 and fixture metadata resolution.
- [ ] **8. Compare hosted classifiers if justified.** Run Jev and OpenAI’s Decisions API on the approved benchmark subset with project-owned test preferences. Pin versions and report calibration, latency, cost, and data handling. Dependency: 7 and approval for any credential or billing action.
- [ ] **9. Trial the qualifying approach in preview.** Show positive matches with their closest references and flag unavailable reference metadata. Verify rule precedence, confirm that untrusted card text remains inert, and keep stale or ambiguous matches visible. Keep the semantic path in preview if the gates are unmet. Dependencies: 5 and 7, plus 8 if needed.
