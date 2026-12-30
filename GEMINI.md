# Balancry Personal Finance MCP Extension

You have access to the **Balancry** household budgeting and personal finance MCP server (16 tools, **strictly zero money movement**).

## What Balancry Does
- Computes **real available checking cash** minus pending gas-pump pre-auth holds and debit holds.
- Filters **Fidelity Cash Management (`SPAXX`)** core sweep noise while keeping real dividends.
- Tracks **Unified Envelopes & Bills** with zero-based monthly budgeting.
- Generates **5-Gate Paycheck Priority** plans via the Recovery Coach.
- Models **debt payoff** comparisons (Avalanche, Snowball, Minimum-Only).

## Demo Sandbox vs. Personal Household Mode
- If `BALANCRY_MCP_TOKEN` is left blank (or set to `bcr_demo_readonly_sandbox_v1`), the bridge connects to Balancry's **read-only synthetic demo sandbox** with hardcoded sample data and zero database access. Write operations are blocked in demo mode.
- To query your own household, create a personal Bearer token (`bcr_live_...`) in Balancry Settings at `https://balancry.com/app` and configure it in the extension's `BALANCRY_MCP_TOKEN` setting.

## Safety Rules
- **Default to read-only tools:** `balancry_summary`, `list_accounts`, `get_budget`, `list_transactions`, `list_debts`, `simulate_debt_payoff`, `get_recovery_coach_plan`, and `get_income_summary`.
- **Keep audits in dry-run mode:** `auto_categorize_transactions` and `verify_email_authorizations` default to `apply: false`. Only pass `apply: true` when the user explicitly asks to persist changes and uses a write-enabled token.
- **Confirm before writes or destructive actions:** `assign_category`, `tag_income_transaction`, `apply_coach_to_budget`, `manage_transfer_or_cash_move`, `set_budget_start_date`, and `merge_categories` require explicit user intent and `mcp:write` scope.

## Example Prompts
- "Summarize my Balancry cash on hand, Ready to Assign, and runway days."
- "Compare Avalanche vs. Snowball debt payoff with an extra $200/month."
- "Show my 5-Gate Paycheck Priority plan and which envelopes are short."
- "Run a dry-run audit for pending gas pump pre-auth holds and duplicate alerts."
- "Break down my real monthly income vs. excluded transfers over the past 6 months."
