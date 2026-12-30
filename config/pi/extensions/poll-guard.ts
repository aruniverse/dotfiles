import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const MAX_CONSECUTIVE_POLLS = 2;
const POLL_RE = /\b(sleep\s+\d+|pgrep\b|tail\s+(?:-[a-zA-Z]*f|--follow)\b|ps\s+(?:-[a-zA-Z]*p|aux))\b/;
const WORK_RE = /\b(rushx|rush\s+build|vitest|mocha|pytest|cargo\b|go\s+test|npm\b|pnpm\b|make\b|unittest|node\s+--test|tsc\b|git\s+(?:commit|add|push)|playwright)\b/;

export function isPollingCommand(cmd: string): boolean {
	const trimmed = cmd.trim();
	return trimmed.length > 0 && POLL_RE.test(trimmed) && !WORK_RE.test(trimmed);
}

export default function (pi: ExtensionAPI) {
	let consecutivePolls = 0;

	pi.on("agent_start", () => {
		consecutivePolls = 0;
	});

	pi.on("tool_call", (event) => {
		const cmd = event.toolName === "bash" && typeof event.input?.command === "string"
			? event.input.command
			: event.toolName === "ctx_execute" && typeof event.input?.code === "string"
				? event.input.code
				: undefined;

		if (cmd !== undefined && isPollingCommand(cmd)) {
			consecutivePolls += 1;
			if (consecutivePolls > MAX_CONSECUTIVE_POLLS) {
				return {
					block: true,
					reason: "Blocked 3rd consecutive polling command (sleep/tail/pgrep/ps). Wait synchronously in one script with a timeout and print a concise summary (<=30 lines) instead of polling across turns.",
				};
			}
			return;
		}

		consecutivePolls = 0;
	});
}
