#!/usr/bin/env bash
# headersHelper for the GitHub MCP server: reads the PAT from the project's .env
# at connect time and prints the auth header as JSON, so the token never lives in Claude's config.
set -euo pipefail
ENV_FILE="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/.." && pwd)}/.env"
token="$(grep -E '^(export +)?GITHUB_PERSONAL_ACCESS_TOKEN=' "$ENV_FILE" | tail -1 | cut -d= -f2- | tr -d '"'"'"' \r')"
[[ -n "$token" ]] || { echo "GITHUB_PERSONAL_ACCESS_TOKEN not found in $ENV_FILE" >&2; exit 1; }
jq -n --arg t "$token" '{Authorization: ("Bearer " + $t)}'
