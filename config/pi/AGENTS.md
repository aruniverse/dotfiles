## Scope

- Treat the requested deliverable as the stopping point. For a link, status, or ID, verify it and return it without starting a separate investigation.

## Browser automation

- Prefer Aside (`aside` MCP and the `aside-browser` skill) first for signed-in browsing, research, and interactive QA.
- Use `playwright` + `chrome-devtools` MCP (`http://127.0.0.1:9222`) for headless/automated browser tests and DevTools inspection (console, network, performance traces). Start or navigate with `playwright` first so Chrome listens on port 9222.
- Keep screenshots small to avoid `413 Request Entity Too Large` context errors: capture at 1x scale, prefer `format: "jpeg"` with `quality: 80` (especially for 3D/WebGL viewports), and downscale images over 500 KB before `read` (`sips -s format jpeg -s formatOptions 80 -Z 1400 <in> --out <out.jpg>`).

## Cross-session coordination (`intercom`)

- Before touching another repo, worktree, or shared local resource (ports, browser instance, builds), check `intercom({ action: "list" })` or `list-cwd` to see if another live Pi session already owns it.
- Keep messages concise with concrete paths, commits, and the exact question. Answer inbound asks promptly, and do not open new Herdr panes (`openProjectPaneIfMissing: true`) unless asked.
