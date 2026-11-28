# Architecture

## Current runtime

The single-service web app uses Node’s HTTP server and requires app credentials. Coolify terminates HTTPS and routes to container port 3000. The browser saves the goal locally, and the server keeps provider keys in environment variables. Optional YouTube search returns candidate IDs, and Gemini receives bounded, opt-in public video requests. The server returns canonical YouTube watch links.

Chromium loads the toolbar popup and preferences page from bundled HTML, CSS, and modules. Extension pages set `chrome.storage.local` access to trusted extension contexts. They store examples under `example:<videoId>` with direction, optional title, and save time, and store the format preference under `hideShorts`. Entries have independent keys so edits to different references do not overwrite each other. The extension has no account session logic. See [manifest](../../extension/manifest.json) and [settings module](../../extension/options.mjs).

The bundled sample feed runs as an extension page. It reads local settings and resolves references against its static metadata. Its title baseline and optional model produce suggestions. Only the explicit Shorts decision can hide a fixture card. Mode and model results are held in memory and a change to the comparison inputs cancels outstanding work.

## Proposed boundaries

For the current [feed-tuning direction](../../tasks/feed-tuning.md), keep candidate discovery and video evaluation independent of account activity. A ranked queue can open a standard watch link on user action. Supported public discovery and any optional hosted evaluator would operate outside the extension's account context.

The earlier [local-filtering plan](../../tasks/plan.md) describes a separate browser-page adapter for reading recognized Home cards and applying reversible presentation changes.
