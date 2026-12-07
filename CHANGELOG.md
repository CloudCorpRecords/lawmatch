# Changelog

## 0.1.0 (2026-12-06)

- First release: a forwarding client for the hosted com.esqcopilot/matching-engine MCP server (v1.4.0). All captured tools are answered locally for tools/list, and every tools/call is forwarded upstream over a streamable-HTTP JSON-RPC session (initialize, notifications/initialized, tools/call, honouring the Mcp-Session-Id header when the upstream issues one).
- Tools: `get_matching_requirements`, `find_attorneys`, `compare_attorneys`, `estimate_legal_cost`, `check_attorney_availability`, `get_attorney_profile`, `update_matching_preferences` — the full captured surface, 7 of 7 tools.
- Upstream results pass through verbatim, including the isError flag; upstream failures surface as `lawmatch error:` text results.
- One bin serves the CLI (one subcommand per tool, plus `--version`) and the stdio MCP server (`mcp` subcommand). The registry record declares no headers on the remote, so no auth header is ever sent.
