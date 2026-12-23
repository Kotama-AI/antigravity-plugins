# Kotama workflows

These steps use the hosted Kotama MCP server. Search for the exact tool name with `Meta.searchTools` before calling it.

## Inspect the workspace

1. `Organizations.getOrganization`
2. `Projects.listProjects`
3. `Agents.listAgents` with `project_id`

## Create and run an agent

1. `Models.listModels` and pick a model id.
2. `Agents.createAgent` with at least a name, model, and prompt.
3. `Agents.validateAgent`.
4. `Agents.loadAgents`.
5. `Agents.startRun`.
6. Poll `Runs.getRunStatus` until the run finishes, fails, or waits for approval.
7. Read the result with `Runs.getRun`.

## Attach capabilities

- Tools: `Catalog.listCatalogTools`, then `Tools.addAgentTool`.
- MCP servers for the agent: `Catalog.listCatalogMcp`, then `MCP.createMcp`.
- Skills: `Skills.listSkills` / `Skills.createSkill`, then `Skills.attachSkill`.

## Monitor

- Recent runs: `Monitor.listMonitorRuns`
- Failures: `Monitor.listMonitorRecentErrors`
- Token usage: `Monitor.getMonitorTokenUsage`
