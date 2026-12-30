# Restore public skills

Pi packages install their own bundled skills. Other public skills should be installed selectively rather than pulling entire collections into the global prompt. Pi discovers both `~/.pi/agent/skills/` and `~/.agents/skills/` globally, plus project-local `.agents/skills/` directories when working inside a project.

## Global skills (curated after Dec 2026 ablation)

Keep the global skill list small (~40–50 auto-loaded skills) so every session does not pay thousands of system-prompt tokens for niche workflows.

| Source | Skills to keep globally | Skip / do not bulk-install |
|---|---|---|
| [kepano/obsidian-skills](https://github.com/kepano/obsidian-skills) | `defuddle`, `obsidian-markdown`, `obsidian-cli` | `json-canvas`, `obsidian-bases`, `obsidian-headless`, `knap` |
| [mattpocock/skills](https://github.com/mattpocock/skills) | `diagnose`, `write-a-skill`, `tdd`, `prototype` | `caveman` (superseded by `ponytail`), `handoff` (superseded by `saved-handoff`), `triage` (duplicates `issue-triage`), `writing-great-skills`, `setup-matt-pocock-skills`, and unused slash-only skills |
| [kitlangton/stack](https://github.com/kitlangton/stack) | `stack` | — |
| [backnotprop/plannotator](https://github.com/backnotprop/plannotator) | `plannotator-visual-explainer`, `plannotator-setup-goal` (plus Plannotator CLI skills `plannotator`, `plannotator-annotate`, `plannotator-review`, `plannotator-last`) | `plannotator-compound` |
| [plannotator/write-better](https://github.com/plannotator/write-better) | `write-better` | — |
| [anthropics/skills](https://github.com/anthropics/skills) | `frontend-design` | — |
| [firecrawl/cli](https://github.com/firecrawl/cli) | `firecrawl`, `firecrawl-scrape`, `firecrawl-search`, `firecrawl-parse`, `firecrawl-interact` | `firecrawl-agent`, `firecrawl-crawl`, `firecrawl-monitor`, all `firecrawl/firecrawl-workflows` (16), and all `firecrawl/skills` SDK-build skills (5) |

After installing Node, inspect upstream content and install only the selected skills interactively:

```sh
npx skills add kepano/obsidian-skills -g
npx skills add mattpocock/skills -g
npx skills add kitlangton/stack -g
npx skills add backnotprop/plannotator -g
npx skills add plannotator/write-better -g
npx skills add anthropics/skills -g
```

## Project-scoped and slash-only skills

- **Scope domain-specific skill packs to their workspace** (`<project>/.agents/skills/`). For example, PM/strategy/coaching frameworks (Porter's Five Forces, alignment coaching, Tufte, etc.) belong inside the PM workspace rather than global `~/.pi/agent/skills/`, so coding sessions do not pay their system-prompt token cost.
- **Hide rare skills from automatic model selection** by adding `disable-model-invocation: true` to `SKILL.md` frontmatter. They stay invocable via `/skill:<name>` at zero prompt cost.
- **Avoid duplicate directories**: Pi scans both `~/.pi/agent/skills/` and `~/.agents/skills/`. Removing a skill only from `~/.pi/agent/skills/` does not disable it if a copy still lives in `~/.agents/skills/`.

Rex, Aside, and Herdr integrations should be regenerated through their respective tools (`rex-setup-skills`, `aside`, Herdr setup). Do not copy private skills, employer-specific workflows, broken extension symlinks, credentials, or absolute paths into this repository.

See [2026 Harness Ablation](harness-ablation-2026.md) for the empirical usage data behind these cuts.
