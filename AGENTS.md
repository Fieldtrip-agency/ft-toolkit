<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

## Design references

The owner's visual references for the UI kit live on the owner's machine, outside the repo: `~/Projects/inbeat/ft-toolkit/.demo/reference/` (gitignored), with `index.txt` describing each image. The Fieldtrip brand book (palette, type, card rules, illustration) is the "Fieldtrip - Brand" Figma export the owner keeps locally. Read the references before colour or layout work on `packages/ui`, and keep `index.txt` in step when images are added. They are evidence, not rules: the approved rules are in `packages/ui/DESIGN.md`, which wins when they disagree. When a reference is missing for how something should look, ask the owner for one instead of guessing.
