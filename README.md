<p align="center">
  <img src="assets/logo.png" alt="Kotama" width="96" height="96" />
</p>

<h1 align="center">Kotama for Antigravity</h1>

<p align="center">
  Official Google Antigravity plugin for <a href="https://kotama.ai">Kotama</a>.
  Build, run, and inspect Kotama agents from Antigravity.
</p>

This repository is the public plugin package. It contains the Antigravity manifest, MCP configuration, a small local bridge, a bundled copy of [mcp-remote](https://github.com/punkpeye/mcp-remote) (see [licenses](vendor/THIRD_PARTY_LICENSES.txt)), skill, rules, and branding only. It does not include Kotama server source, credentials, API keys, or infrastructure configuration.

## What you get

- Hosted MCP server: `https://mcp.kotama.ai/mcp`, reached through a local bridge (`scripts/bridge.mjs`)
- Browser OAuth sign-in against your Kotama account
- A Kotama skill (`/kotama`) and always-on usage rules
- Starter prompts for listing projects, creating an agent, and running it

## Requirements

- [Antigravity](https://antigravity.google) App, CLI, or IDE
- [Node.js](https://nodejs.org) 20.18.1 or later, with `node` on your `PATH`
- A Kotama account and organization at [platform.kotama.ai](https://platform.kotama.ai)
- Network access to `https://mcp.kotama.ai`

Install the Antigravity CLI if needed:

```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

## Install from GitHub

```bash
agy plugin install https://github.com/Kotama-AI/antigravity-plugins
```

Install from a local checkout:

```bash
agy plugin install .
agy plugin list
agy plugin validate --strict .
```

In the Antigravity App, open **Plugins > Installed**, select **Kotama**, and use a starter prompt chip.

## Install from the Marketplace

After Kotama is listed as a partner plugin:

```bash
agy plugin install kotama@antigravity-plugins-partners
```

- [Open Kotama in Antigravity](antigravity://plugin/kotama?marketplace=antigravity-plugins-partners)
- [Marketplace card](https://antigravity.google/docs/marketplace/?plugin=kotama#browse-marketplace-plugins)

## Authentication

Interactive clients sign in with OAuth. There is no API key to paste.

1. Install and enable the plugin.
2. A browser window opens the first time the Kotama server starts.
3. Sign in at [platform.kotama.ai](https://platform.kotama.ai) with email or Google.
4. On the consent screen, pick one organization and click **Allow**. The connection can reach that organization only.
5. Your browser passes through a `localhost` address and ends on platform.kotama.ai. This is expected: it hands the sign-in to the plugin on your computer.

Do not paste a password, access token, or API key into chat. Sign-in tokens are stored on your machine in the plugin data folder, `~/.gemini/antigravity/plugin_data/kotama/auth`. To use a different organization, delete that folder and restart the Kotama server.

If you have no organization, create one at [platform.kotama.ai](https://platform.kotama.ai) and reconnect.

### Project API keys

The Kotama MCP server also accepts a project API key (`kt_proj_…`) as `X-API-Key` for automation. That path is for CI and scripts, not for this plugin's default interactive install. Mint keys in project settings. A project key is bound to one project.

## Use Kotama

After sign-in, ask Antigravity to work in Kotama, or run `/kotama`.

The agent should:

1. Call `Meta_searchTools` to find exact tool names.
2. Call `Organizations_getOrganization` and `Projects_listProjects`.
3. Pass `project_id` on later project-scoped calls.
4. Load agents with `Agents_loadAgents` before `Agents_startRun`.
5. Follow a run with `Runs_getRunStatus`.

Creating an organization and managing members stays in the studio.

## Example prompts

- List my Kotama projects and the agents in the first project.
- Create a Kotama agent that answers questions about our product docs.
- Start a run of my Kotama agent and summarize the result.
- Show recent failed runs in this Kotama project and the error for the latest one.
- Attach the Hugging Face MCP server to my researcher agent, then validate the agent.

## Troubleshooting

| Symptom | What to do |
| --- | --- |
| Plugin installed but Kotama tools are missing | Run `agy plugin list` and confirm `kotama` is enabled. Then open `/mcp` and restart the Kotama server. |
| Kotama server fails to start | Run `node -v` in a terminal. If it fails or shows a version below 20.18.1, install Node.js, then restart Antigravity. |
| Sign-in timed out | Restart the Kotama server from `/mcp` and complete the browser consent screen within 4 minutes. |
| No organization | Create one at [platform.kotama.ai](https://platform.kotama.ai), then reconnect. |
| Wrong organization | Delete `~/.gemini/antigravity/plugin_data/kotama/auth`, restart the Kotama server, then pick the other organization. |
| Validation fails locally | Run `agy plugin validate --strict .` from the repository root. |

## Validate

```bash
agy plugin validate --strict .
```

## Documentation

- [Connect an assistant](https://kotama.ai/docs/assistant)
- [Kotama docs](https://kotama.ai/docs)
- [Antigravity plugins](https://antigravity.google/docs/plugins/)
- [Build Antigravity plugins](https://antigravity.google/docs/build-plugins/)

## Security

See [SECURITY.md](SECURITY.md). Never commit credentials, tokens, or API keys to this repository.

## License

Proprietary. See [LICENSE](LICENSE). Kotama names and logos are trademarks of Kotama.
