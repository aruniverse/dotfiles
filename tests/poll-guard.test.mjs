import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";
import vm from "node:vm";

const source = stripTypeScriptTypes(
  readFileSync(new URL("../config/pi/extensions/poll-guard.ts", import.meta.url), "utf8"),
)
  .replace("export function isPollingCommand", "globalThis.isPollingCommand = function isPollingCommand")
  .replace("export default function", "globalThis.install = function");

function setup() {
  const handlers = {};
  const context = vm.createContext({});
  vm.runInContext(source, context);
  context.install({
    on: (event, handler) => { handlers[event] = handler; },
  });
  return { handlers, isPollingCommand: context.isPollingCommand };
}

test("detects pure polling commands while allowing bounded log reads and real work", () => {
  const { isPollingCommand } = setup();
  assert.equal(isPollingCommand("sleep 5"), true);
  assert.equal(isPollingCommand("tail -f build.log"), true);
  assert.equal(isPollingCommand("tail --follow build.log"), true);
  assert.equal(isPollingCommand("pgrep node"), true);
  assert.equal(isPollingCommand("ps aux | grep foo"), true);
  assert.equal(isPollingCommand("tail -n 20 build.log"), false);
  assert.equal(isPollingCommand("sleep 1 && vitest run"), false);
  assert.equal(isPollingCommand("sleep 1 && pytest -q"), false);
  assert.equal(isPollingCommand("git commit -m 'test'"), false);
});

test("blocks the 3rd consecutive polling tool call and resets after real work", () => {
  const { handlers } = setup();
  handlers.agent_start();

  assert.equal(handlers.tool_call({ toolName: "bash", input: { command: "sleep 5" } }), undefined);
  assert.equal(handlers.tool_call({ toolName: "ctx_execute", input: { code: "pgrep vite" } }), undefined);
  const blocked = handlers.tool_call({ toolName: "bash", input: { command: "tail -f out.log" } });
  assert.equal(blocked?.block, true);
  assert.match(blocked?.reason ?? "", /3rd consecutive polling command/);

  assert.equal(handlers.tool_call({ toolName: "bash", input: { command: "tail -n 20 out.log" } }), undefined);
  assert.equal(handlers.tool_call({ toolName: "bash", input: { command: "sleep 5" } }), undefined);
});
