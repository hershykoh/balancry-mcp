# Balancry MCP Server (`balancry-mcp`)

Zero-dependency stdio-to-Streamable-HTTP bridge for **[Balancry](https://balancry.com/mcp-personal-finance)** — a calm household budgeting and personal finance MCP server (**16 tools**) for **Claude Desktop**, **Claude Code**, **Cursor**, **Windsurf**, and any MCP client.

- **Try instantly with zero signup** via the built-in read-only synthetic demo sandbox (`bcr_demo_readonly_sandbox_v1`).
- **Real households:** Connect directly over Streamable HTTP (`https://balancry.com/mcp`) using **OAuth 2.1 + PKCE (`S256`)** or a 90-day TOTP-MFA Bearer token from Balancry Settings.
- **Official MCP Registry:** `com.balancry/balancry`
- **AI Catalog / Server Card:** `https://balancry.com/.well-known/ai-catalog.json` · `https://balancry.com/mcp/server-card`

---

## Glama MCP Server

[![hershykoh/balancry-mcp MCP server](https://glama.ai/mcp/servers/hershykoh/balancry-mcp/badges/score.svg)](https://glama.ai/mcp/servers/hershykoh/balancry-mcp)

- **Glama Connector (Verified & Healthy, 16 tools indexed):** [glama.ai/mcp/connectors/com.balancry/balancry](https://glama.ai/mcp/connectors/com.balancry/balancry)
- **Glama Server Listing (`balancry-mcp`, pending review):** [glama.ai/mcp/servers/hershykoh/balancry-mcp](https://glama.ai/mcp/servers/hershykoh/balancry-mcp)

Browse all 16 tools, schemas, and safety annotations, check quality score, and test online using [MCP Inspector](https://glama.ai/mcp/inspector).

---

## Quick Start

### Option 1: Direct Remote Streamable HTTP (Recommended)

Connect any modern MCP client straight to `https://balancry.com/mcp`:

```json
{
  "mcpServers": {
    "balancry": {
      "url": "https://balancry.com/mcp"
    }
  }
}
```

Clients supporting MCP OAuth 2.1 + PKCE (RFC 9728 / RFC 8414 / Dynamic Client Registration) will discover `https://balancry.com/.well-known/oauth-protected-resource` automatically and prompt you to sign in and approve scopes (`mcp:read` default, optional `mcp:write`).

To test immediately with synthetic sample data (no account, zero DB access, writes blocked):

```json
{
  "mcpServers": {
    "balancry-demo": {
      "url": "https://balancry.com/mcp",
      "headers": {
        "Authorization": "Bearer bcr_demo_readonly_sandbox_v1"
      }
    }
  }
}
```

### Option 2: Local `stdio` Bridge via `npx`

Works with clients that prefer `stdio` (Claude Desktop, Cursor, MCP Inspector):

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

Replace `BALANCRY_MCP_TOKEN` with your personal `bcr_live_...` token from Balancry Settings to query your real household. If `BALANCRY_MCP_TOKEN` is omitted, the bridge defaults to the read-only synthetic sandbox.

### Claude Code CLI

```bash
claude mcp add --transport http balancry https://balancry.com/mcp
```

### Gemini CLI Extension

Install directly from GitHub via the official Gemini CLI Extensions workflow:

```bash
gemini extensions install https://github.com/hershykoh/balancry-mcp
```

Leave the optional `BALANCRY_MCP_TOKEN` setting blank to try the built-in read-only synthetic demo sandbox, or provide your `bcr_live_...` token from Balancry Settings. You can also connect directly over Streamable HTTP in `~/.gemini/settings.json` using `"httpUrl": "https://balancry.com/mcp"`.

---

## Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `BALANCRY_MCP_URL` | `https://balancry.com/mcp` | Hosted Streamable HTTP MCP endpoint |
| `BALANCRY_MCP_TOKEN` | `bcr_demo_readonly_sandbox_v1` | Bearer token (`bcr_demo_readonly_sandbox_v1` or `bcr_live_...`) |

---

## Available Tools (16)

| Tool | Safety Hint | Description |
| :--- | :--- | :--- |
| `balancry_summary` | Read-only | Ready to Assign, Cash on Hand, Total Debt, Net Worth, and Cash Runway days |
| `get_budget` | Read-only | Zero-based budget categories, targets, assigned, activity, and available balances |
| `list_accounts` | Read-only | Checking, savings, credit card, loan, and investment accounts with working/posted balances |
| `list_transactions` | Read-only | Recent household transactions with payee, category, date, and amount |
| `list_debts` | Read-only | Debts with APRs, minimum payments, and 0% promo expiration dates |
| `simulate_debt_payoff` | Read-only | Compare Avalanche, Snowball, and Minimum-Only payoff schedules |
| `get_recovery_coach_plan` | Read-only | 5-Gate Paycheck Priority plan, Four Walls health, telemetry, and safe-to-spend routing |
| `get_income_summary` | Read-only | Monthly real income, spending, excluded transfers, and 6-month cash flow trend |
| `auto_categorize_transactions` | Dry-run default | 4-layer auto-categorizer (`apply: true` requires write scope) |
| `verify_email_authorizations` | Dry-run default | Audit gas-pump pre-auth holds & pending alerts vs. settled charges (`apply: true` requires write scope) |
| `assign_category` | Write | Assign dollars to a budget envelope for a month |
| `tag_income_transaction` | Write | Label a positive inflow with an income stream |
| `apply_coach_to_budget` | Write | Sync the 5-Gate Coach plan into Budget envelopes |
| `manage_transfer_or_cash_move` | Write | Pair transfers, partial splits, same-money exclusions, and ATM cash moves |
| `set_budget_start_date` | Destructive | Set or clear the Fresh Start budget cutoff date |
| `merge_categories` | Destructive | Merge one budget envelope into another and archive the source |

---

## Security

- Strictly zero money-movement tools.
- Hosted server supports **OAuth 2.1 with PKCE (`S256`)**, RFC 7591 Dynamic Client Registration, short-lived 1-hour access tokens with rotating 30-day refresh tokens, replay revocation, and 60 req/min per-token rate limiting.
- Synthetic demo sandbox token `bcr_demo_readonly_sandbox_v1` returns hardcoded sample household data with zero database queries and blocks all write operations.
- Privacy Policy: https://balancry.com/privacy · Security: https://balancry.com/security

---

## Development

```bash
npm test
```

## License

MIT — see [LICENSE](./LICENSE). This repository contains only the MIT-licensed open-source stdio-to-HTTP bridge; the hosted Balancry backend is operated at `https://balancry.com`.
