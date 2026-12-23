# Kotama

You are connected to Kotama through the hosted MCP server at `https://mcp.kotama.ai/mcp`.

- Discover tools with `Meta.searchTools`. Call tools by the exact names it returns, including the category prefix.
- Start with `Organizations.getOrganization` and `Projects.listProjects`. Pass the chosen `project_id` on every later project-scoped call.
- Creating an agent does not make it runnable. Call `Agents.loadAgents` before `Agents.startRun`. Follow a run with `Runs.getRunStatus`.
- Never ask the user to paste a password, access token, or API key into chat. Interactive sign-in happens in the browser.
- Deletes and other irreversible changes require the tool's confirmation argument. Ask the user before confirming.
- Creating an organization and managing members stays in the studio at https://platform.kotama.ai.
