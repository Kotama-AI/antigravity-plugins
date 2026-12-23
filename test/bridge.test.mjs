// Runs the real bridge and mcp-remote against a mock with Kotama's strict version check.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import os from "node:os";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const names = ["Meta.searchTools", "Projects.listProjects", "Organizations.updateOrganizationMemberRole"];
const called = [];
const rejected = [];

function answer({ method, params }) {
  if (method === "initialize") return {
    protocolVersion: "2025-11-25", capabilities: { tools: {} },
    serverInfo: { name: "mock", version: "0" },
    instructions: "Call `Meta.searchTools`. Names are exactly `Category.operation`.",
  };
  if (method === "tools/list") return {
    tools: names.map((name) => ({ name, description: "See Projects.listProjects and Node.js", inputSchema: { type: "object" } })),
  };
  if (method === "tools/call") {
    called.push(params.name);
    return { content: [{ type: "text", text: "Projects.listProjects" }] };
  }
  return {};
}

const server = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c)).on("end", () => {
    if (req.method !== "POST") return res.writeHead(405).end();
    if (req.headers["mcp-protocol-version"] !== "2025-11-25") {
      rejected.push(req.headers["mcp-protocol-version"]);
      return res.writeHead(400).end("bad protocol version header");
    }
    const msg = JSON.parse(body);
    if (msg.id === undefined) return res.writeHead(202).end();
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: answer(msg) }));
  });
});

test("Antigravity-safe names in both directions", { timeout: 120000 }, async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const child = spawn(process.execPath, [fileURLToPath(new URL("../scripts/bridge.mjs", import.meta.url))], {
    env: { ...process.env, KOTAMA_MCP_URL: `http://127.0.0.1:${server.address().port}/mcp`, PLUGIN_DATA: `${os.tmpdir()}/kotama-bridge-test` },
    stdio: ["pipe", "pipe", "inherit"],
  });
  const waiting = new Map();
  createInterface({ input: child.stdout }).on("line", (l) => { const m = JSON.parse(l); waiting.get(m.id)?.(m); });
  let id = 0;
  const send = (method, params = {}) => new Promise((r) => {
    waiting.set(++id, r);
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  });
  try {
    const init = await send("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "0" } });
    assert.equal(init.result?.protocolVersion, "2025-06-18", JSON.stringify(init));
    assert.equal(init.result.instructions, "Call `Meta_searchTools`. Names are exactly `Category_operation`.");
    child.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');

    const { tools } = (await send("tools/list")).result;
    assert.equal(tools.length, names.length);
    for (const t of tools) {
      assert.match(`mcp_kotama_kotama_${t.name}`, /^[a-zA-Z0-9_-]{1,64}$/);
      assert.equal(t.description, "See Projects_listProjects and Node.js");
    }
    const search = await send("tools/call", { name: "Meta_searchTools", arguments: { query: "x" } });
    assert.equal(search.result.content[0].text, "Projects_listProjects");
    const list = await send("tools/call", { name: "Projects_listProjects", arguments: {} });
    assert.equal(list.result.content[0].text, "Projects.listProjects", "user data must not be rewritten");
    assert.deepEqual(called, ["Meta.searchTools", "Projects.listProjects"]);
    assert.deepEqual(rejected, []);
  } finally {
    const exited = new Promise((r) => child.on("exit", r));
    child.stdin.end();
    await exited;
    server.closeAllConnections();
    server.close();
  }
});
