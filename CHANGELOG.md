# Changelog

## 1.0.1

- Fix Kotama tools never reaching the agent. Antigravity rejects tool names that contain a dot, so a local bridge now presents `Projects.listProjects` as `Projects_listProjects`.
- The plugin now needs Node.js 20.18.1 or later. Existing users sign in once more after updating.

## 1.0.0

- Initial public release of the official Kotama plugin for Google Antigravity.
- Connects to the hosted Kotama MCP server at `https://mcp.kotama.ai/mcp`.
- Uses the existing Kotama browser OAuth flow.
- Bundles the Kotama skill, usage rules, starter prompts, and official logo.
