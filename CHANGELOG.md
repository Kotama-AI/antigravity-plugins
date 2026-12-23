# Changelog

## 1.0.2

- Sign-in now ends on platform.kotama.ai instead of a localhost page.
- `mcp-remote` ships inside the plugin, so nothing is downloaded from npm when it starts. `npx` is no longer needed.

## 1.0.1

- Fix Kotama tools never reaching the agent. Antigravity rejects tool names that contain a dot, so a local bridge now presents `Projects.listProjects` as `Projects_listProjects`.
- The plugin now needs Node.js 20.18.1 or later. Existing users sign in once more after updating.

## 1.0.0

- Initial public release of the official Kotama plugin for Google Antigravity.
- Connects to the hosted Kotama MCP server at `https://mcp.kotama.ai/mcp`.
- Uses the existing Kotama browser OAuth flow.
- Bundles the Kotama skill, usage rules, starter prompts, and official logo.
