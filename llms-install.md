# Installing Balancry MCP in Cline

Balancry connects Cline to a household budgeting and personal finance MCP server (**16 tools**, read-only default, strictly zero money movement).

## Option 1: Direct Remote Streamable HTTP (Recommended)

Add the following to Cline's `cline_mcp_settings.json`:

```json
{
  "mcpServers": {
    "balancry": {
      "url": "https://balancry.com/mcp",
      "type": "streamableHttp",
      "headers": {
        "Authorization": "Bearer bcr_demo_readonly_sandbox_v1"
      }
    }
  }
}
```

- `bcr_demo_readonly_sandbox_v1` is a public, read-only **synthetic demo sandbox** with hardcoded sample household data (zero database queries, writes blocked). Works immediately with no account required.
- For your own real household, replace the header with a personal `bcr_live_...` Bearer token from Balancry Settings (`https://balancry.com/app`), or connect via **OAuth 2.1 + PKCE (`S256`)** (auto-discovered from `https://balancry.com/.well-known/oauth-protected-resource`).

## Option 2: Local `stdio` Bridge via `npx`

Requires Node.js 18+.

```json
{
  "mcpServers": {
    "balancry": {
      "command": "npx",
      "args": ["-y", "github:hershykoh/balancry-mcp"],
      "env": {
        "BALANCRY_MCP_TOKEN": "bcr_demo_readonly_sandbox_v1"
      }
    }
  }
}
```

## Verification Steps

1. Confirm the server initializes and exposes **16 tools** (`balancry_summary`, `list_accounts`, `get_budget`, `list_transactions`, `list_debts`, `simulate_debt_payoff`, `get_recovery_coach_plan`, `get_income_summary`, plus optional write/dry-run tools).
2. Call `balancry_summary` with `{}` — in demo mode it returns a sample household snapshot with `demo: true`.

## Links

- Website: https://balancry.com
- MCP Docs: https://balancry.com/mcp-personal-finance
- Privacy Policy: https://balancry.com/privacy
- Security: https://balancry.com/security
