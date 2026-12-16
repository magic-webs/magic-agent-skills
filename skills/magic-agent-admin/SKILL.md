---
name: magic-agent-admin
description: Magic Agent platform administration through the MCP server, for an admin sign-in only — onboarding a new company (create_workspace, create_user, issue_workspace_password), creating and listing end users, suspending, archiving or deleting tenants, auditing which customers have logged in (workspace_access_report), platform-wide model spend, and broadcasting push/email/SMS notifications to workspace owners. Use when managing customer accounts across the platform rather than configuring one workspace.
---

# Platform administration

Load the `magic-agent` skill first for the platform model.

These tools work only for an **administrator** sign-in. Signed in as a workspace they fail with "Administrator access required"; through a company's connector token they are not listed at all. Check with `whoami`.

The tenant-level tools (`issue_workspace_password`, `set_workspace_access`, `set_workspace_status`, `delete_workspace`) **require an explicit `workspace` slug** and never use a default. Confirm the slug with `list_workspaces` before calling.

## Onboarding a company

1. `create_workspace name, ownerName, description, industry, supportPhone/supportEmail, website, address, locale, timezone, currency, facts`. Defaults are en-GB / Europe/London / GBP — set `en-IN`, `Asia/Kolkata`, `INR` for Indian businesses. A well-described workspace produces better agents before any are configured.
2. Give them a login. `create_user email, name, workspaces: ["<slug>"]` for a person who signs in with their email (see End users), or `issue_workspace_password workspace: "<slug>"` — returns the password **once** (stored hashed). Username is the slug. Hand it to the operator immediately; the company must change it on first sign-in.
3. Continue with `magic-agent-workspace-setup`, passing `workspace` on every call.

Re-issuing a password revokes every live session for that workspace.

## End users

A user is a customer's own email login, the same as **Users** in the admin console. One user can own several workspaces.

- `list_users search?, workspace?` — check here first; an email can only have one login.
- `create_user email, name?, workspaces: ["<slug>", …], password?` — the workspaces must exist. Leave `password` out to generate one. It is returned **once** and nothing is emailed, so hand it to the operator immediately.

Changing a user's workspaces, resetting their password and removing them are done in the admin console.

## Suspending and removing

| Need | Tool | Reversible |
| --- | --- | --- |
| Block sign-in, agents keep answering | `set_workspace_access status: "revoked"` | Yes (`active`) |
| Customer left; keep data | `set_workspace_status status: "archived"` | Yes (`active`) |
| Erase everything | `delete_workspace confirmName: "<exact name>"` | **No** — no undo, no export |

Always prefer archive. Only delete on an explicit, specific request, and repeat back what will be lost (agents, catalogue, knowledge and embeddings, files, channels, tools, contacts, conversations, orders) before calling.

## Reporting

- `workspace_access_report` — per workspace: password issued, active/revoked, changed yet, last sign-in. Finds customers set up but never handed their login.
- `platform_usage days?: 30` — model spend by workspace vs. the previous period.
- `list_platform_notifications` — broadcasts sent, scheduled or drafted, with per-channel sent/failed counts.

## Broadcasting to workspace owners

`broadcast_platform_notification title, message, category: "update"|"feature"|"offer"|"notice", channels: ["push","email","sms"], audience?: "all"|"stages"|"workspaces", stages?, workspaces?, emailSubject?, emailBody?|emailHtml?, smsText?, link?, linkLabel?, sendAt?, draft?`

- A sent notification **cannot be recalled**. Default to `draft: true`, show the user the audience and wording, and send only on their go-ahead.
- `smsText` must fit the registered DLT template.
- Offers carry an unsubscribe link and skip those who used it. Archived workspaces are never included. Each owner gets one copy per channel.
