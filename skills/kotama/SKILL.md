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
- Transport: Streamable HTTP
- Auth: browser OAuth. There is no API key to paste for interactive use.
- Account and organization: https://platform.kotama.ai

If the MCP server shows Sign in required, tell the user to authenticate in Antigravity, sign in at https://platform.kotama.ai, pick one organization, and approve the consent screen. To switch organization, disconnect and connect again.

## First calls

1. `Meta.searchTools` with ordinary words such as `getOrganization listProjects`.
2. `Organizations.getOrganization` (no arguments).
3. `Projects.listProjects` (no arguments).
4. Ask which project to use, or create one with `Projects.createProject` if the list is empty.
5. Pass that `project_id` on every later project-scoped call.
6. Confirm the connection by listing the project's agents with `Agents.listAgents`.

If the user has no organization, tell them to create one at https://platform.kotama.ai and reconnect.

## Common workflows

Read `references/workflows.md` when you need the step order for authoring, running, or inspecting an agent.

- List agents in the authoring workspace: `Agents.listAgents`.
- Check a config before loading: `Agents.validateAgent`.
- Make agents runnable: `Agents.loadAgents`.
- Start a run: `Agents.startRun` (returns a run id immediately).
- Follow a run: `Runs.getRunStatus`. Prefer it over `Runs.getRun` while the run is live.
- Stop a live run: `Runs.cancelRun`. The current model or tool call finishes, then the run ends as `cancelled`.
- Continue a cancelled or approval-gated run: `Agents.resumeBatch`.

## Guardrails

- Do not invent tool names. Search first.
- Do not ask the user to paste secrets into chat.
- Confirm with the user before destructive tools, then pass the tool's `confirm` argument.
- Organization create, edit, delete, and member management are not available over MCP.
