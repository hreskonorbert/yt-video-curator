# Codebase Map

## Entry points

- [Web server](../../web/server.mjs) serves the application, private API, and health endpoint. [Compose](../../compose.yaml) builds the service from a checkout. [Pasteable Compose](../../compose.coolify.yaml) builds from the public GitHub branch. Both use the [Dockerfile](../../Dockerfile).
- [Extension manifest](../../extension/manifest.json) registers the toolbar action.
- [Popup](../../extension/popup.html) opens [curator preferences](../../extension/options.html) and links to YouTube Help.
- [Settings module](../../extension/options.mjs) reads and updates local preferences. [Video link parser](../../extension/video-link.mjs) is covered by [Node tests](../../tests/video-link.test.mjs).
- [Sample feed](../../extension/preview.html) runs the fixture UI. [Feed decisions](../../extension/feed-preview.mjs) resolve references and apply format exclusions and title matching. [Semantic adapter](../../extension/semantic-preview.mjs) compares candidates with the built-in browser model when available.

## Major areas

- [Queue logic](../../web/curator.mjs) validates preferences and filters assessments. [Provider adapters](../../web/providers.mjs) handle Gemini video evaluation and YouTube public search. The [web UI](../../web/public/index.html) renders results and opens watch links.
- [Project brief](../../PROJECT.md) and [feed-tuning plan](../../tasks/feed-tuning.md) describe the current product direction. The [initial research](../research.md), [local-filtering plan](../../tasks/plan.md), and [fixture checklist](../../tasks/todo.md) document the prototype.
- [Template validation workflow](../../.github/workflows/validate-agent-template.yml) checks the agent files and their skill frontmatter.
- `.agents/` contains vendored agent skills and shared references.

## External boundaries

The popup links to YouTube Help, and saved video links open only when clicked. The manifest grants local storage and declares no host permissions or content scripts.

The sample feed uses bundled [fixture data](../../extension/feed-fixtures.mjs). An explicitly requested AI comparison uses the browser's built-in model, which the browser may download.
