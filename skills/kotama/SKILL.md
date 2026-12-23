---
name: kotama
description: >-
  Work with Kotama projects, agents, tools, skills, and runs through the
  hosted Kotama MCP server. Use when the user asks to list, create, edit,
  validate, load, run, monitor, or debug Kotama agents, or to connect
  Antigravity to Kotama.
---

# Kotama

Kotama builds, deploys, and runs AI agents. This plugin connects Antigravity to the hosted Kotama MCP server.

## Connection

- Endpoint: `https://mcp.kotama.ai/mcp`
- Transport: a local bridge started by this plugin. It needs Node.js 20.18.1 or later.
- Tool names use an underscore here (`Projects_listProjects`). Kotama docs may show a dot (`Projects.listProjects`). They are the same tool.
- Auth: browser OAuth. There is no API key to paste for interactive use.
- Account and organization: https://platform.kotama.ai

A browser window opens for sign-in the first time the server starts. The user signs in, picks one organization, and approves the consent screen. To switch organization, the user deletes `~/.gemini/antigravity/plugin_data/kotama/auth` and restarts the server.

## First calls

1. `Meta_searchTools` with ordinary words such as `getOrganization listProjects`.
2. `Organizations_getOrganization` (no arguments).
3. `Projects_listProjects` (no arguments).
4. Ask which project to use, or create one with `Projects_createProject` if the list is empty.
5. Pass that `project_id` on every later project-scoped call.
6. Confirm the connection by listing the project's agents with `Agents_listAgents`.

If the user has no organization, tell them to create one at https://platform.kotama.ai and reconnect.

## Common workflows

Read `references/workflows.md` when you need the step order for authoring, running, or inspecting an agent.

- List agents in the authoring workspace: `Agents_listAgents`.
- Check a config before loading: `Agents_validateAgent`.
- Make agents runnable: `Agents_loadAgents`.
- Start a run: `Agents_startRun` (returns a run id immediately).
- Follow a run: `Runs_getRunStatus`. Prefer it over `Runs_getRun` while the run is live.
- Stop a live run: `Runs_cancelRun`. The current model or tool call finishes, then the run ends as `cancelled`.
- Continue a cancelled or approval-gated run: `Agents_resumeBatch`.

## Guardrails

- Do not invent tool names. Search first.
- Do not ask the user to paste secrets into chat.
- Confirm with the user before destructive tools, then pass the tool's `confirm` argument.
- Organization create, edit, delete, and member management are not available over MCP.
