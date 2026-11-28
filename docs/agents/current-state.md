# Current State

## Working capabilities

The standalone Node web app opens a private watch queue from a plain-language goal. It accepts manual candidate links, supports optional Gemini video assessment and YouTube candidate lookup, and uses user-initiated playback links. [Compose](../../compose.yaml) packages it for Coolify. The earlier Manifest V3 extension still has local preferences and a bundled sample feed. See [README](../../README.md).

## Active work

The [self-hosted watch queue](../../tasks/feed-tuning.md#self-hosted-site) runs locally. Authenticated live provider tests and evaluation against the viewer’s regular Home feed remain open. No VPS deployment has been made.

## Known issues and risks

Actual recommendation outcomes and model quality on curator-specific labels are unresolved. The YouTube Data API lookup retrieves candidate IDs only. Model evaluation uses the documented public-video input rather than scoring Data API metadata.

## Verification status

Run `node --test` for the dependency-free tests. Podman Compose built and started a healthy service and verified authentication and a manual queue inside the container. Brave verified the web workflow with simulated providers, a responsive viewport, and browser-local goal storage. No credentialed provider call or Coolify deployment has been tested.

## Next review trigger

Refresh after the first prompt-to-queue slice or the first labeled model evaluation.
