# Kotama workflows

These steps use the hosted Kotama MCP server. Search for the exact tool name with `Meta_searchTools` before calling it.

## Inspect the workspace

1. `Organizations_getOrganization`
2. `Projects_listProjects`
3. `Agents_listAgents` with `project_id`

## Create and run an agent

1. `Models_listModels` and pick a model id.
2. `Agents_createAgent` with at least a name, model, and prompt.
3. `Agents_validateAgent`.
4. `Agents_loadAgents`.
5. `Agents_startRun`.
6. Poll `Runs_getRunStatus` until the run finishes, fails, or waits for approval.
7. Read the result with `Runs_getRun`.

## Attach capabilities

- Tools: `Catalog_listCatalogTools`, then `Tools_addAgentTool`.
- MCP servers for the agent: `Catalog_listCatalogMcp`, then `MCP_createMcp`.
- Skills: `Skills_listSkills` / `Skills_createSkill`, then `Skills_attachSkill`.

## Monitor

- Recent runs: `Monitor_listMonitorRuns`
- Failures: `Monitor_listMonitorRecentErrors`
- Token usage: `Monitor_getMonitorTokenUsage`
