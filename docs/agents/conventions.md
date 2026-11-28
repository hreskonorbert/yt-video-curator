# Project Conventions

## Structure

`extension/` is the unpacked extension root and contains its manifest and static assets. Keep research in `docs/` and planning in `tasks/`. Update agent memory when implementation changes these boundaries.

`web/` is the dependency-free Node service and `web/public/` holds its browser assets. Use `compose.yaml` for a Git-linked or local checkout and `compose.coolify.yaml` for Coolify’s paste editor. Keep their runtime settings aligned. Set local configuration with `.env.example` and keep real provider keys in environment variables.

## Verification

Follow [README](../../README.md) to load and smoke-test the extension. Run `node --test` to check behavior in the dependency-free modules. [Template CI](../../.github/workflows/validate-agent-template.yml) checks repository agent files. The extension has no build command.
