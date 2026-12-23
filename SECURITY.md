# Security

This repository publishes the public Antigravity plugin for Kotama. It must never contain Kotama credentials, API keys, access tokens, or infrastructure configuration.

## Report a vulnerability

Report security issues privately through GitHub Security Advisories on this repository:

https://github.com/Kotama-AI/antigravity-plugins/security/advisories/new

Do not open a public issue for a vulnerability.

## Scope

In scope:

- Plugin manifest, MCP configuration, skill, and rules in this repository
- Accidental inclusion of secrets or internal Kotama material

Out of scope:

- The hosted Kotama MCP server and platform, except as needed to reproduce a plugin packaging issue
- Antigravity itself

## Safe use

- Sign in through the browser. Do not paste passwords, tokens, or API keys into chat.
- A project API key (`kt_proj_…`) is for automation only and must stay out of this repository.
