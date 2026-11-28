# Implementation plan

The current direction is the [prompt-to-watch-queue plan](feed-tuning.md). The plan below records the earlier local filtering prototype and its remaining work.

## User experience

On desktop YouTube Home, the user opens the extension and selects **Preview**. Recognized organic video cards that match a rule are marked and a count is shown. The user can apply the filter, reveal all, or turn it off from the popup. **Reveal all** restores hidden cards and returns to preview. Newly loaded cards remain visible until the user applies filtering again. A channel allow rule wins over channel and topic block rules. Untouched or unrecognized cards remain visible. Filtering ends on leaving Home, reloading the page, or closing the tab. Returning to Home requires another activation.

**Reference videos.** Save pasted video links under **Show me more like this** or **Show me less like this**. A reference can have a title entered by the user. Normalize links by video ID, let a person update or remove an example, and save locally. An ID alone cannot describe a video's topic or style. For matching, use the supplied title, allowed metadata associated with a card the user has already loaded, or a supported and separately approved metadata lookup. Show which examples are still waiting for usable metadata. Preserve examples across sessions.

**Shorts.** When **Hide Shorts on Home** is enabled and filtering is applied, exclude recognized Shorts shelves and individual Shorts cards before model scoring. Use recognized format or route signals such as a `/shorts/` link, so a short-duration regular upload stays eligible. Turning the switch off makes Shorts eligible again. A user can keep a Shorts link as a reference for matching longer videos. Search, watch pages, and Shorts playback stay outside the Home MVP.

**Personalized matching.** Score positive and negative examples independently. A preference against spectacle, all-caps titles or exaggerated thumbnails is a user's preference about style. Another user can save those videos as positive examples. Start with title and channel evidence to surface related recommendations, and show why a card matched using the user's reference titles. Use a local visual or richer classifier only if evaluation shows title-based matching misses the style people care about and approved input sources are available. A close call, conflicting examples, or missing metadata leaves a card visible for manual review.

**Decision order.** A recognized Shorts format exclusion wins first. An explicit allowed channel wins among remaining cards, followed by explicit channel and title blocks. Semantic matching runs on the remaining candidates. Keep the normal order of original cards. In preview, surface positive matches in a separate local list of Home candidates. A later discovery feature would need a supported source of additional candidates. Use extension-owned markers so restoring a card leaves YouTube’s own visibility and layout state intact.

## Sequence

1. Verify activation, preview, and reveal against a synthetic feed. In parallel, review live-site applicability of the terms and inspect Home layouts manually. Record the decision before adding live-site access.
2. Connect the local example library and Shorts setting to the synthetic feed. Resolve reference IDs with fixture metadata and preview matches from a local semantic model. Compare topic and style matching with the keyword baseline before live integration.
3. Add explicit rules and a narrow adapter for eligible Home cards if the live-site interaction is supported. Verify navigation, scrolling, unknown layouts, and recovery. Run an explicitly activated rules-only pilot to establish how much unwanted content the rules remove and how often they hide a useful card.
4. Validate semantic results with labeled pilot examples where available. Consider a hosted Jev benchmark if the local shortlist misses enough desirable matches to justify it.
5. Trial a qualifying model in preview mode before any model-based hiding. Adopt an AI path only if it improves the curation outcome and fits the privacy and performance requirements.

If live-site use cannot proceed, keep the same decision engine for a separate curation page with user-provided video links and terms-compliant metadata sources, or retain the extension as a guide to native recommendation controls.

If the extension is technically unsuitable and the platform review permits automated reading, prototype a read-only RPA preview on localhost fixtures. Launch a visible temporary browser with its sandbox intact and a local controller using a process pipe. On user request, read bounded metadata from the allowlisted top-level origin and path into a local preview. Stop on off-scope navigation. Keep account interactions manual, leave profile and session exports disabled, and close the temporary context on exit. Before considering live use, verify that hostile fixtures cannot trigger clicks, navigation, downloads, or data export through the controller.

## Security and privacy

- Keep the preferences UI limited to the `storage` permission. Use `activeTab` and `scripting` for the pilot. Before injection, require exact HTTPS origin `https://www.youtube.com` and route path `/`. Limit execution to the top-level frame and isolated world. Detach observation and undo extension changes when navigating away. Verify all supported navigation paths, including browser back and forward.
- Avoid broad host access, cookies, history, debugger permissions, externally connectable messages, remote executable code, and imported browser sessions. Keep account actions in YouTube’s own UI. A classifier has no tools or ability to click, navigate, fetch URLs, or change settings.
- Treat titles and channel text as untrusted input. Cap their lengths, render with text APIs, validate message senders and payloads, and accept only fixed model labels and bounded scores. Recheck the active route, rule revision, and card identity before applying any asynchronous result. Missing metadata, invalid output, timeout, unsupported layouts, or stale results leave the card visible unless a valid explicit local rule already applies.
- Store rules locally, keep per-tab card state transient, and provide a clear-rules control. Restrict stored preferences to trusted extension contexts and supply the active content script with only the rule data it needs. Keep the MVP free of telemetry and outbound requests from feed processing. Evaluate hosted models only in an isolated benchmark with public or synthetic metadata, approved test preferences, and a credential outside the extension. Any future hosted feature would require separate opt-in and a new data-handling review.
- Test malicious titles posing as instructions, ambiguous card markup, unexpected navigation, stale decisions, spoofed or malformed messages, and outbound requests. Browser automation runs against controlled fixtures in clean profiles. Public distribution requires separate store and platform review.

## Model evaluation

**Inputs and labels.** Start with 200–300 manually labeled candidates and explicit reference sets. Include wanted, unwanted, and insufficient-information cases. Include pairs on the same topic with different presentation styles, similar styles across unrelated topics, and opposite user preferences for the same candidates. Include paraphrases, languages the pilot needs, Shorts links and shelves, and short regular videos. Keep public and synthetic data separate from personal feed samples. Split by channel and topic where feasible, tune only on the development split, and freeze candidate versions and thresholds before the held-out run.

**Comparisons.** Run rules alone, rules plus multilingual embeddings, and optionally Chrome’s built-in model on supported hardware. If hosted evaluation is justified, run Jev and OpenAI’s Decisions API on the same permitted subset. Use the same metadata and label definitions. Keep explicit user rules ahead of model judgments. Measure wanted matches in the top five suggestions, hide precision, false hides among wanted cards, unwanted-card recall, abstentions, breakdown by language and scenario, p95 decision latency, cold start, download size, and cloud cost when applicable. Evaluate Shorts detection separately from model performance.

**Proposed pilot gates.** For semantic hiding, target at least 95% hide precision and at most 2% of wanted cards hidden without an explicit rule. Require material recall gain over rules at that operating point, provisionally 10 percentage points, and p95 below one second for a warm batch of 20 cached-model card decisions. Require positive suggestions to beat a keyword baseline on wanted matches in the top five. Separately report model startup, availability, and uncertainty with all rates. If a gate is unmet, keep the affected semantic behavior in preview and continue evaluating it.

## Open decisions

- Resolve the scope of permissible live-page reading and presentation changes under YouTube’s terms before the first live pilot.
- Identify the pilot’s languages and lowest-spec test device before finalizing the evaluation set and performance budget.
- Use browser-native JavaScript, HTML, and CSS for the pilot. Revisit build tooling only if the selected testing or inference path needs it.
