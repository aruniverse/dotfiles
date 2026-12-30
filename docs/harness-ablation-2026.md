# 2026 Pi Harness Ablation

Empirical audit of all skills, MCP servers, and global `AGENTS.md` instructions accumulated over 2026, measured across **2,468 Pi sessions** (June–December 2026) and updated for late-2026 models (`gemini-4-neon`, `gpt-6.3-astra`, `claude-opus-5.5`) and mechanical extensions (`context-mode`, `poll-guard`, `saved-handoff`, `ponytail`).

## Model shift over 2026

- **Jun–Aug 2026:** `claude-sonnet-4.6`, `gpt-5.6-sol`
- **Sep–Nov 2026:** `gpt-6.1-sol`, `gpt-6.2-sol`, `claude-opus-5.5`
- **Dec 2026:** `gemini-4-neon` (default, 1M context), `gpt-6.3-astra`, `gemini-4-hydrogen` (`scout` subagent)

Many prose guardrails written mid-year to keep older models on track are now either native model behavior or mechanically enforced by extensions.

## 1. Skills ablation

- **Baseline:** 140 installed skills; **124 auto-loaded** into `<available_skills>` (~61.9 KB / **~15.5k tokens** on every session).
- **Usage:** Only **64 of 140** skills were ever read or invoked across 2,468 sessions. **43 skills** installed before Dec 2026 had **0** invocations; another **33** were installed in Dec 2026 with 0 invocations (mostly domain-specific PM/strategy skills or brand-new skills).
- **Key cuts & re-scoping:**
  - **Firecrawl (31 → 5 global + 4 PM-scoped):** Keep `firecrawl`, `firecrawl-scrape`, `firecrawl-search`, `firecrawl-parse`, `firecrawl-interact` globally (covering >95% of Firecrawl usage); move 4 market/competitive workflow skills into the PM workspace; cut the remaining 22 unused workflow, SDK-build, and CLI sub-skills (`agent`, `crawl`, `monitor`, `download`, `map`). Also note `pi-web-access` (`web_search`/`fetch_content`) handles most general search/fetch work.
  - **Matt Pocock skills (15 → 4):** Keep `diagnose` (49 sessions), `write-a-skill` (13), `tdd` (3), `prototype` (1). Cut 11: `caveman` (0 uses, superseded by `ponytail`), `handoff` (superseded by `saved-handoff` + `fresh-session-handoff`), `triage` (duplicates `issue-triage`), `writing-great-skills`, `setup-matt-pocock-skills`, and 6 unused slash-only skills.
  - **Obsidian skills (7 → 3):** Keep `defuddle` (42 sessions), `obsidian-markdown` (24), `obsidian-cli` (36 CLI calls). Cut 4: `json-canvas`, `obsidian-bases`, `obsidian-headless`, `knap`.
  - **Plannotator extras:** Keep `plannotator-visual-explainer` and `plannotator-setup-goal` alongside the core Plannotator CLI skills; cut `plannotator-compound` (0 uses since Jul 2026).
  - **PM / Strategy / Coaching packs (42 skills):** Move from global `~/.pi/agent/skills` + `~/.agents/skills` to project-scoped `<pm-workspace>/.agents/skills/` so coding sessions do not pay their system-prompt token cost while PM sessions keep full access.
  - **Double-discovery cleanup:** Pi scans both `~/.pi/agent/skills` and `~/.agents/skills`, so removals must delete from both locations.
- **Measured impact:** 124 auto-loaded global skills (~15.5k tokens/session) → **52 auto-loaded global skills (~6.0k tokens/session)** after pruning 39 dead skills, hiding `tldraw-offline` via `disable-model-invocation: true`, and moving 42 skills to the PM workspace — **58% fewer auto-loaded skills** and **~9.4k tokens saved per coding session**.

## 2. MCP server ablation

| Server | Calls (Sessions) | Last Used | Decision | Reason |
|---|---:|---|---|---|
| `playwright` | 1,621 (44) | Dec 2026 | **Keep & sync** | Primary automated/headless browser and WebGL test driver. Sync `lazy-keep-alive`, `--browser chromium`, and `--snapshot-mode none` into `config/pi/mcp.json`. |
| `chrome-devtools` | 883 (9) | Dec 2026 | **Keep & sync** | Pairs with Playwright on `127.0.0.1:9222` for CDP console, network, and performance traces. Zero startup overhead until called. |
| `aside` | 156 (4) | Dec 2026 | **Keep & sync** | Primary driver for signed-in browsing, research, and interactive QA (4 tools). |
| `aside-memory` | 8 (2) | Dec 2026 | **Keep & sync** | Read-only browser/context memory (4 tools); newly added. |
| `superlogical` | 81 (11) | Dec 2, 2026 | **Remove** | Rex community docs MCP used during initial setup; `rex` skill + web search cover occasional lookups. |
| `aside-computer-use` | 0 (0) | Never | **Remove** | Never invoked; unnecessary native macOS UI control surface. |

Machine-local or employer-specific MCP servers (such as M365/work search) and absolute Playwright profile paths stay outside this public repository and should be merged locally into `~/.pi/agent/mcp.json`.

## 3. Global `AGENTS.md` ablation

The user-authored portion of global `~/.pi/agent/AGENTS.md` (~3.9 KB, 15 bullets) was reduced by **~72%** into `config/pi/AGENTS.md` (~1.1 KB, 6 bullets):

| Previous section / rule | Decision | Why |
|---|---|---|
| **Scope:** Deliverable as stopping point | **Keep** | High signal; prevents over-investigating simple status/ID lookups. |
| **Scope:** Reuse verified facts / baseline diagnosis / filter large logs | **Cut** | Covered natively by current models, the `diagnose` skill, and `context-mode`. |
| **Session cost:** Keep tool output small | **Cut** | Enforced mechanically by `context-mode`. |
| **Session cost:** Never poll builds/tests with `sleep`/`tail`/`pgrep` | **Cut from prose → sync `poll-guard.ts`** | Already enforced mechanically by `config/pi/extensions/poll-guard.ts`. |
| **Session cost:** Manual 110-word fresh-session / 272k tier handoff guide | **Cut** | Automated by `config/pi/extensions/saved-handoff/index.ts` and documented in `fresh-session-handoff` skill. |
| **Session cost:** Pick cheaper models for bounded work | **Cut from prose → `settings.json`** | Expressed declaratively via `subagents.agentOverrides` (`scout` → `gemini-4-hydrogen:medium`) and model routing. |
| **Browser automation:** Playwright + CDP + screenshot sizing | **Revise** | Resolve conflict with `aside-browser` (Aside first for signed-in browsing; Playwright + CDP for headless tests/traces); keep non-obvious JPEG/500 KB `413` workaround; remove hardcoded home path. |
| **Cross-session coordination (`intercom`)** | **Trim (4 → 2 bullets)** | Tool schema already describes actions; keep only behavioral policy (check `list` before touching shared resources; answer asks promptly; do not open new Herdr panes unless asked). |
