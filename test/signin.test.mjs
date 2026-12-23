// Full OAuth sign-in through the bridge against a mock Kotama, without opening a browser.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { mkdtempSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

let base;
let tokensIssued = 0;
const json = (res, code, body, headers = {}) =>
  res.writeHead(code, { "content-type": "application/json", ...headers }).end(JSON.stringify(body));

const server = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c)).on("end", () => {
    const url = new URL(req.url, base);
    if (url.pathname.startsWith("/.well-known/oauth-protected-resource"))
      return json(res, 200, { resource: `${base}/mcp`, authorization_servers: [base], bearer_methods_supported: ["header"] });
    if (url.pathname.startsWith("/.well-known/"))
      return json(res, 200, {
        issuer: base, authorization_endpoint: `${base}/authorize`, token_endpoint: `${base}/token`,
        registration_endpoint: `${base}/register`, response_types_supported: ["code"],
        grant_types_supported: ["authorization_code", "refresh_token"],
        token_endpoint_auth_methods_supported: ["none"], code_challenge_methods_supported: ["S256"],
      });
    if (url.pathname === "/register")
      return json(res, 201, { ...JSON.parse(body), client_id: "client-1", token_endpoint_auth_method: "none" });
    if (url.pathname === "/authorize") {
      const back = new URL(url.searchParams.get("redirect_uri"));
      back.searchParams.set("code", "code-1");
      back.searchParams.set("state", url.searchParams.get("state"));
      return res.writeHead(302, { location: back.href }).end();
    }
    if (url.pathname === "/token") {
      tokensIssued++;
      return json(res, 200, { access_token: "access-1", refresh_token: "refresh-1", token_type: "bearer", expires_in: 3600 });
    }
    if (req.method !== "POST") return res.writeHead(405).end();
    if (req.headers["mcp-protocol-version"] !== "2025-11-25") return json(res, 400, { error: "version" });
    if (req.headers.authorization !== "Bearer access-1")
      return json(res, 401, { error: "invalid_token" }, {
        "www-authenticate": `Bearer resource_metadata="${base}/.well-known/oauth-protected-resource/mcp"`,
      });
    const msg = JSON.parse(body);
    if (msg.id === undefined) return res.writeHead(202).end();
    json(res, 200, { jsonrpc: "2.0", id: msg.id, result: msg.method === "tools/list"
      ? { tools: [{ name: "Meta.searchTools", inputSchema: { type: "object" } }] }
      : { protocolVersion: "2025-11-25", capabilities: { tools: {} }, serverInfo: { name: "mock", version: "0" } } });
  });
});

// Starts the bridge, lists tools, and returns the final browser URL if a sign-in was requested.
async function session(dataDir) {
  const child = spawn(process.execPath, [
    "--import", new URL("./no-browser.mjs", import.meta.url).href,
    fileURLToPath(new URL("../scripts/bridge.mjs", import.meta.url)),
  ], {
    env: {
      ...process.env, KOTAMA_MCP_URL: `${base}/mcp`, PLUGIN_DATA: dataDir,
      NODE_OPTIONS: `--import ${new URL("./no-browser.mjs", import.meta.url).href}`,
    },
    stdio: ["pipe", "pipe", "pipe"],
  });
  let landing;
  let log = "";
  createInterface({ input: child.stderr }).on("line", (line) => {
    log += line + "\n";
    const link = line.match(/http:\/\/\S*\/authorize\?\S+/)?.[0];
    if (!link || landing) return;
    // Play the browser: follow Allow to localhost, then stop at the landing redirect.
    landing = (async () => {
      const callback = (await fetch(link, { redirect: "manual" })).headers.get("location");
      const done = await fetch(callback, { redirect: "manual" });
      return { callback, status: done.status, location: done.headers.get("location") };
    })();
  });
  const waiting = new Map();
  createInterface({ input: child.stdout }).on("line", (l) => { const m = JSON.parse(l); waiting.get(m.id)?.(m); });
  const send = (id, method, params = {}) => new Promise((resolve, reject) => {
    waiting.set(id, resolve);
    child.once("exit", (code) => reject(new Error(`bridge exited ${code}\n${log}`)));
    setTimeout(() => reject(new Error(`no answer to ${method}\n${log}`)), 25000).unref();
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  });
  try {
    await send(1, "initialize", { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "t", version: "0" } });
    const { result } = await send(2, "tools/list");
    return { tools: result.tools.map((t) => t.name), landing: await landing };
  } finally {
    const exited = new Promise((r) => child.on("exit", r));
    child.stdin.end();
    await exited;
  }
}

test("sign-in lands on Kotama and is remembered", { timeout: 60000 }, async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
  const dataDir = mkdtempSync(path.join(os.tmpdir(), "kotama-signin-"));
  try {
    const first = await session(dataDir);
    assert.deepEqual(first.tools, ["Meta_searchTools"]);
    assert.match(first.landing.callback, /^http:\/\/(localhost|127\.0\.0\.1):\d+\/oauth\/callback\?/);
    assert.ok([302, 303, 307].includes(first.landing.status), `status ${first.landing.status}`);
    assert.equal(first.landing.location, "https://platform.kotama.ai/");

    const second = await session(dataDir);
    assert.deepEqual(second.tools, ["Meta_searchTools"]);
    assert.equal(second.landing, undefined, "a saved sign-in must not ask again");
    assert.equal(tokensIssued, 1);
  } finally {
    server.closeAllConnections();
    server.close();
    rmSync(dataDir, { recursive: true, force: true, maxRetries: 5 });
  }
});
