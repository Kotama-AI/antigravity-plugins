#!/usr/bin/env node
// Antigravity drops MCP tools whose names do not match ^[a-zA-Z0-9_-]{1,64}$.
// Kotama tools are named Category.operation. This bridge sits between
// Antigravity (stdio) and the hosted Kotama MCP server (through mcp-remote,
// which also handles browser OAuth), and presents Category_operation instead.
import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";

const URL_ = process.env.KOTAMA_MCP_URL || "https://mcp.kotama.ai/mcp";
const MCP_REMOTE = "mcp-remote@0.19.1";
// Kotama requires this header on every request, including the first one.
const PROTOCOL = "2025-11-25";

const toRemote = new Map(); // Category_operation -> Category.operation
const pending = new Map(); // request id -> { method, tool, protocolVersion }

const safe = (name) => name.replace(/[^a-zA-Z0-9_-]/g, "_");
const DOTTED = /\b[A-Z][A-Za-z]*\.[a-z][A-Za-z]*\b/g;

// Rewrites tool names in prose. Once the tool list is known, only real names change.
function rewriteText(text) {
  const known = new Set(toRemote.values());
  return text.replace(DOTTED, (m) => (known.size === 0 || known.has(m) ? safe(m) : m));
}

function rewriteDeep(value) {
  if (typeof value === "string") return rewriteText(value);
  if (Array.isArray(value)) return value.map(rewriteDeep);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rewriteDeep(v)]));
  }
  return value;
}

function remoteName(name) {
  // The fallback covers a call made before this process has seen the tool list.
  return toRemote.get(name) ?? name.replace(/^([A-Z][A-Za-z]*)_/, "$1.");
}

function fromClient(msg) {
  if (!msg.method) return msg;
  const entry = { method: msg.method };
  if (msg.method === "tools/call" && msg.params?.name) {
    entry.tool = remoteName(msg.params.name);
    msg.params.name = entry.tool;
  } else if (msg.method === "initialize" && msg.params) {
    entry.protocolVersion = msg.params.protocolVersion;
    msg.params.protocolVersion = PROTOCOL;
  }
  if (msg.id !== undefined) pending.set(msg.id, entry);
  return msg;
}

function fromServer(msg) {
  if (msg.method || msg.id === undefined) return msg;
  const entry = pending.get(msg.id);
  pending.delete(msg.id);
  if (!entry || !msg.result) return msg;
  if (entry.method === "initialize") {
    // Antigravity asked for this version, so answer with it.
    if (entry.protocolVersion) msg.result.protocolVersion = entry.protocolVersion;
    if (msg.result.instructions) {
      msg.result.instructions = msg.result.instructions
        .replace(/Category\.operation/g, "Category_operation")
        .replace(DOTTED, safe);
    }
  } else if (entry.method === "tools/list") {
    const tools = msg.result.tools ?? [];
    for (const t of tools) toRemote.set(safe(t.name), t.name);
    for (const t of tools) {
      t.name = safe(t.name);
      if (t.description) t.description = rewriteText(t.description);
    }
  } else if (entry.tool === "Meta.searchTools") {
    // Search results name tools to call next. Other results are user data: leave them alone.
    msg.result = rewriteDeep(msg.result);
  }
  return msg;
}

function pipe(input, output, transform) {
  createInterface({ input, crlfDelay: Infinity }).on("line", (line) => {
    if (!line.trim()) return;
    let out = line;
    try {
      const msg = JSON.parse(line);
      out = JSON.stringify(Array.isArray(msg) ? msg.map(transform) : transform(msg));
    } catch {
      if (output === process.stdout) return void process.stderr.write(line + "\n");
    }
    output.write(out + "\n");
  });
}

const command = [
  "npx", "-y", MCP_REMOTE, `"${URL_}"`,
  "--transport", "http-only",
  "--header", `MCP-Protocol-Version:${PROTOCOL}`,
  "--auth-timeout", "280",
].join(" ");

const win = process.platform === "win32";
// npx is a .cmd file on Windows, so it needs a shell.
const child = spawn(command, {
  shell: true,
  detached: !win,
  windowsHide: true,
  stdio: ["pipe", "pipe", "inherit"],
  env: {
    ...process.env,
    ...(process.env.PLUGIN_DATA && { MCP_REMOTE_CONFIG_DIR: `${process.env.PLUGIN_DATA}/auth` }),
  },
});

let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  if (win) spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { windowsHide: true });
  else try { process.kill(-child.pid, "SIGTERM"); } catch {}
  process.exit(code);
}

child.on("error", (e) => { console.error(`kotama bridge: ${e.message}`); process.exit(1); });
child.on("exit", (code) => { if (!stopping) process.exit(code ?? 1); });
child.stdin.on("error", () => {});
process.stdin.on("end", () => stop(0));
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));

pipe(process.stdin, child.stdin, fromClient);
pipe(child.stdout, process.stdout, fromServer);
