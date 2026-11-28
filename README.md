# AI Project Template

A technology-, model-, and OS-agnostic starting point for projects developed with any coding agent. It provides shared agent instructions, focused reusable skills, durable project-memory templates, and lightweight setup checks without choosing a programming language, framework, operating system, or agent product.

## Create a project

1. On GitHub, mark this repository as a template and choose **Use this template** for each new project.
2. Clone the newly created repository, not this template repository.
3. Replace the `<!-- Project name. -->` placeholder under `## Name` in `PROJECT.md`.
4. Complete `PROJECT.md`, then add or scaffold the actual application.
5. When the repo still has only the baseline skills, the agent should ask what kind of project this is, search online for well-established matching skills, and vendor those that fit. Follow **Project skills** in `AGENTS.md`. Never invent a skill; reuse existing ones only.
6. After the repository contains enough implementation to inspect, ask the coding agent in use to refresh project memory. Follow the **Project memory refresh** section in `AGENTS.md`. You can also ask it to review skills again as the codebase changes.

The refresh reviews the codebase, architecture, conventions, current state, decisions, and lessons learned, then updates only the relevant files in `docs/agents/` with verified, durable facts. It will not invent decisions or lessons when the evidence is absent.

## Agent-skill baseline

The template vendors five broadly useful workflows from [Superpowers](https://github.com/obra/superpowers) at upstream commit [`b36e0829c6d0140e93cfef2ca599b1b07d4a7797`](https://github.com/obra/superpowers/commit/b36e0829c6d0140e93cfef2ca599b1b07d4a7797) (v6.3.0, MIT): test-driven development, systematic debugging, completion verification, and giving and receiving code review. It also vendors `spec-driven-development`, `planning-and-task-breakdown`, `context-engineering`, `incremental-implementation`, and `git-workflow-and-versioning` from [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) at [`d2c37ef6225dd8726cdd369a8030307f48592d26`](https://github.com/addyosmani/agent-skills/commit/d2c37ef6225dd8726cdd369a8030307f48592d26), plus the matching shared Definition of Done reference. Together, they cover requirements, planning, focused context, incremental delivery, and version-control discipline. For explicit security work, it vendors stack-agnostic `security-threat-model` from [openai/skills](https://github.com/openai/skills) at [`49f948faa9258a0c61caceaf225e179651397431`](https://github.com/openai/skills/commit/49f948faa9258a0c61caceaf225e179651397431). The deliberately small baseline keeps day-to-day pairing lightweight and self-contained; the template itself remains domain- and technology-neutral. The included source files and references are retained under `.agents/`; update them only by reviewing and vendoring a newer upstream release.

In a project created from this template, ask the agent to follow **Project skills** in `AGENTS.md`: it should ask what the project is, search for well-established public skills, and vendor matches. Ask it again when the stack or codebase changes. Never invent a skill.

## Requirements

The template itself has no language, framework, agent-CLI, or OS-specific tooling dependencies. Windows, macOS, and Linux can use it without bash, perl, or a product-specific CLI.

## Project memory

Ask the coding agent in use to refresh project memory after meaningful structural changes, completed investigations, releases, or changes in project direction—not on every commit. The workflow lives in `AGENTS.md`.

Project memory is version-controlled documentation, not a substitute for source code or tests. Leave unknown sections blank rather than allowing an agent to guess.

## Structure

```text
.
├── AGENTS.md                  Shared instructions for any coding agent
├── PROJECT.md                 Human-owned project brief
├── .agents/skills/            Reusable, focused agent workflows
├── docs/agents/               Evidence-based durable project memory
└── .github/workflows/          Automated template validation
```

## Design principles

- Keep the foundation technology-neutral, model-agnostic, and OS-agnostic.
- Discover commands and conventions from each real project.
- Keep preferences in `AGENTS.md`, workflows in skills, and verified facts in `docs/agents/`.
- Keep the template free of domain- and technology-specific skills; add them only in projects that need them, and only by vendoring existing established skills.
- Keep project memory concise, current, and evidence-based.

## Maintenance

After changing the template's agent setup, follow **Template validation** in `AGENTS.md`, or rely on GitHub Actions. The workflow checks required files, skill frontmatter, and placeholders on pushes and pull requests.
