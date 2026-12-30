# Pi setup

Pi defaults to `~/.pi/agent/`; `PI_CODING_AGENT_DIR` can override that location. The dotfiles installer targets the default location and copies missing templates. It never replaces existing settings or MCP config, and it never links writable Pi files into this repo.

## Preferences and packages

`settings.json` records the default Pi profile's installed packages, dark theme, GitHub Copilot provider, and high thinking level. The default model is an account-dependent preference, not a bundled model. Choose an available model with `/model` if needed.

`@ff-labs/pi-fff` supplies file search and `@` autocomplete. Do not install the unscoped `pi-fff` alongside it: its startup editor replacement can take keyboard focus from `/resume`. If it is already installed, run `pi remove npm:pi-fff`, then restart Pi.

The Plannotator entry excludes its bundled skills because this setup installs them separately. Built-in MCP is disabled because `pi-mcp-adapter` loads the MCP configuration.

After merging settings, reconcile packages:

```sh
pi update --extensions
```

Start Pi and use `/login` to authenticate. No credentials or enabled-model/account inventories are included.

`extensions/auto-session-name.ts` is the custom extension from this machine. It makes an additional request to the active model with up to 500 characters of the first user message to name an unnamed session. It uses Pi's runtime authentication; no keys are stored in the extension. Omit it if you do not want that request or cost.

## Global instructions and guardrails

`AGENTS.md` is a minimal portable template for `~/.pi/agent/AGENTS.md` covering only rules that are not mechanically enforced by extensions (deliverable scope, Aside vs. Playwright/CDP browser split + JPEG screenshot sizing, and `intercom` etiquette). Tool-managed sections (such as the Plannotator Inbox block) and employer-specific rules stay local outside Git.

`extensions/poll-guard.ts` blocks a 3rd consecutive polling command (`sleep`, `tail -f/--follow`, `pgrep`, `ps`) in `bash` or `ctx_execute` while allowing bounded log reads (`tail -n`) and build/test commands, enforcing synchronous waits mechanically rather than through `AGENTS.md` prose.

See [2026 Harness Ablation](../../docs/harness-ablation-2026.md) for the empirical audit behind these cuts.

## Saved handoffs

`extensions/saved-handoff/index.ts` saves one short handoff in the local Pi session when an interactive session reaches 150,000 context tokens. It uses one bounded summary request to the active model, which can incur a cost. The extension records the estimate with the handoff and does not retry automatically. Session files and generated handoffs stay outside Git.

Before sending a text prompt in a session with at least 200,000 tokens after 30 minutes of inactivity, Pi offers **Continue here** or **Start fresh (keep draft)**. A fresh session stays in the same working directory and keeps the old session intact. Pi includes the saved handoff if available, restores your draft, and waits for you to send it.

Run `/reload` in open Pi sessions after installation. The extension requires Pi with the `agent_settled` event and `newSession` setup and callback support.

## Rex tab names

`extensions/rex-tab-name.ts` keeps the tab containing Pi named after the active Pi session. It syncs on startup, `/reload`, `/resume`, `/new`, `/name`, and automatic session naming. Unnamed sessions use `Pi`.

The extension requires a Pi version with the `session_info_changed` event and the `rex` CLI on `PATH`. It only runs in interactive Pi sessions with `REX_BLOCK` set. It does not rename the Rex workspace or change focus. Failures produce a warning without interrupting Pi.

After installing, run `/reload`, then `/name My task` to check the tab name. If multiple Pi instances share a split tab, the last session to sync sets that tab's name.

## Rex subagent popups

`extensions/rex-subagent-popups/index.ts` opens a floating, read-only inspector when a new `pi-subagents` background run starts. The inspector appears in the tab containing the parent Pi session without taking focus. It shows progress, tool activity, and results, and stays open after completion. Closing it does not stop or steer the child.

The extension requires the `rex` CLI on `PATH`, Rex's `session.new_layer` API, and `pi-subagents` installed in the active Pi profile. It uses that package's standalone `inspector-runner.mjs`; if the package moves this entrypoint, update the resolver. A missing dependency or failed Rex request produces a warning without interrupting the child.

After installation, run `/reload`. Popups are enabled by default. Use `/rex-subagents off`, `/rex-subagents on`, or `/rex-subagents status` to control them until the next reload. These commands do not close existing popups or change child execution.

Only Pi sessions with a UI and `REX_BLOCK` set open popups. Synchronous children and separate workflow engines are unchanged. Workflow containers do not open an extra popup; their background children use the same start-event integration. Grouped background runs share an inspector.

## Restore Pi after a Rex restart

`extensions/rex-native-resume/` backports the native OSC 7577 formatter/reporter from earendil-works/pi#12557. `config/rex/pi_resume.lua` opts Rex into known Pi commands and private session-file locations. Rex now handles restarting, process lifetime, and duplicate suppression; the custom Python registry and shell-prompt hook are removed.

Run `rex config reload` after adding the trust module to your local config, and `/reload` in existing Pi tabs before the next server restart. Plain `pi` uses the default work directory. `pi-work` and `pi-personal` preserve their profile with fixed in-process SDK entrypoints. A missing personal profile or unhandled per-run options do not fall back to another account. Existing extension recovery settings, including `pi-subagents` workflow auto-resume, are unchanged.

See [Rex/Pi session restore](../../docs/rex-pi-restore.md) for activation, private state, disabling, and the isolated restart test.

## Skills and integrations

Skills from packages above are installed with those packages. See [Restore public skills](../../docs/skills.md) for the separately installed collections already used on this machine and the commands to reinstall them. Review and select the skills you need; this repo does not vendor their content, private skills, or machine-specific lockfiles.

```sh
rex skill setup
rex skill status
```

The `rex-setup-skills` helper runs those commands after a Rex upgrade. Use Herdr's integration setup to regenerate its managed Pi extension rather than copying the generated file.

## Private files

Keep these outside Git:

- `auth.json`, `mcp-auth.json`, model/account stores, and trust state.
- Sessions, caches, generated runtime state, and Rex/Pi restore records or locks.
- MCP auth headers, private endpoints, environment values, and provider overrides containing secrets.

`mcp.json` includes portable, version-pinned entries for `aside`, `aside-memory`, `playwright` (`@playwright/mcp@0.0.83`), and `chrome-devtools` (`chrome-devtools-mcp@1.17.0` attached on `127.0.0.1:9222`). To enable CDP attachment on port `9222` and 1x screenshots, `install.sh` also copies `config/pi/playwright-config.json` to `~/.pi/agent/playwright-config.json`; pass `--config <home>/.pi/agent/playwright-config.json` (plus any local `--user-data-dir`/`--output-dir` flags) in your local `~/.pi/agent/mcp.json`. Work-only MCP servers also stay local. Merge manually when you already have an MCP configuration; do not replace or export your live file wholesale.
