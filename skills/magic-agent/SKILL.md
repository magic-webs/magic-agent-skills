---
name: magic-agent
description: Core guide to the Magic Agent platform and its MCP server (tools like whoami, list_agents, chat_with_agent, create_product, save_marketing_template). Load first whenever a task touches a Magic Agent workspace — its agents, front desk, catalogue, knowledge base, channels, record books, leads, alerts, marketing desk, Instagram rules or inbox — to learn how the pieces fit, the calling conventions, and which actions are billed or irreversible. Points to the focused magic-agent-* skills for each area.
---

# Magic Agent platform

Magic Agent runs AI agents that answer a business's customers on WhatsApp, Instagram, Facebook Messenger, Telegram, RCS and a website widget. The MCP server exposes the same operations as the web console (agent.magicwebs.ai), signed in as one account with exactly that account's permissions.

Tool names below are bare (`list_agents`). Your client may prefix them, e.g. `mcp__claude_ai_Magic_Agent__list_agents`.

## How the platform fits together

Configuration lands in the right place only if you hold this model:

- **Workspace** = one business. Nothing is shared between workspaces. Its profile and `facts` are injected into every agent's system prompt, so `update_workspace` is the cheapest way to improve every agent at once.
- **Front desk** (agent kind `router`) answers first on every channel and silently hands each conversation to a specialist. It is created with the first agent (`ensure_front_desk` is idempotent).
- **Specialists** receive handoffs only when `status: "active"` **and** they have a `routingDescription` ("hand over to me when…"). A draft agent, or one with no routing line, gets no traffic.
- **What agents may say** comes from three places: workspace profile/facts, the **catalogue** (agents refuse anything not in it and never quote a price that is not stored), and the **knowledge base** (searched per reply).
- **Record books** are what conversations collect: orders, site visits, appointments, memberships. Each book gives agents `file_<handle>`, `find_<handle>`, `update_<handle>` tools. Every workspace has an Orders book (handle `order`).
- **Follow-up desk** (kind `follow_up`) files each quiet conversation at a **lead stage** by matching the transcript to stage descriptions, and sends at most a couple of nudges.
- **Marketing desk** (kind `marketing`) sends greetings, birthday wishes and event reminders to every WhatsApp contact, always as Meta-approved templates.
- **Alerts** send a WhatsApp template or email when a record is filed/updated/moves stage, an agent escalates, a knowledge gap appears, or another system POSTs to the alert's URL.
- **The 24-hour rule**: WhatsApp, Instagram and RCS deliver free text only within 24 hours of the customer's last message. Everything outside it — marketing, alerts — must be an approved template.

## Calling conventions

- **Scope first.** Start with `whoami`. If the account reaches more than one workspace, pass `workspace: "<slug>"` on every call; never assume a default when writing.
- **Names, not ids.** Anything that names a thing (`agent`, `product`, `channel`, `book`, `stage`, `template`, `alert`, `rule`…) accepts a name, customer-facing name, SKU/handle, or id. An ambiguous name errors with the candidates — pick one and retry with its id.
- **Partial updates.** `update_*` tools leave omitted fields alone, but **arrays replace the whole list** (`facts`, `rules`, `guardrails`, `builtinTools`, `records`, `requirementFields`, `fields`, `stages`, `recipients`, `params`, `buttons`). Read the current value first and send the full list.
- **Read before write.** `get_agent` before `update_agent`; `list_*` before `create_*` to avoid duplicates.
- **Files.** Pass a public `url`, a small `contentBase64` with `filename`, or for anything larger than a few KB: `create_upload_url` → PUT the bytes with the returned `curl` → pass `{ fileKey, filename }` to the tool named in `useWith`.
- **Async work.** Knowledge sources embed in the background — poll `list_knowledge` until `ready`. Meta template reviews take minutes to days — poll `check_marketing_template_status`.

## Cost and safety

Confirm with the user before any of these:

| Kind | Tools |
| --- | --- |
| Real, billed messages to real people | `send_message`, `send_notification`, `test_notification_alert` (WhatsApp), `send_marketing_test`, `send_calendar_entry_now`, `broadcast_platform_notification` |
| Scheduled sends to every contact | `schedule_greeting`, `save_marketing_event` with a sendable template, `update_birthday_wishes` enabled |
| Submissions to Meta | `apply_marketing_template` |
| Model tokens on the workspace | `chat_with_agent`, `draft_agent`, `draft_catalogue`, `draft_marketing_template`, `rewrite_event_reminders` |
| Live-traffic changes | `update_channel` (repoint/pause), `ensure_front_desk` with `repointChannels`, `update_agent` status |
| Irreversible | every `delete_*`, `rotate_*` (old URL dies at once), `issue_workspace_password` (kills sessions) |

Prefer reversible options: archive a product (`update_product status: "archived"`), archive a record book, disable an alert (`enabled: false`), pause a channel, `set_workspace_status: "archived"` instead of `delete_workspace`.

Never invent business facts, prices, policies or answers to knowledge gaps. Ask the user, or leave it for the team.

## Verify, don't assume

After changing configuration, test it the way a customer would: `chat_with_agent` against the **front desk** and read `handoffPath` to see routing. Give each test session its own tester name ("Tester 1", "Tester 2"…), never one mentioning MCP. When an agent misbehaves, read `get_agent` — its compiled system prompt is what the model actually receives — and `read_conversation` with tool calls.

## Which skill next

| Task | Skill |
| --- | --- |
| Set up a new or empty workspace end to end | `magic-agent-workspace-setup` |
| Create, tune, route or debug agents | `magic-agent-agents` |
| Products, brochures, files, knowledge base, knowledge gaps | `magic-agent-catalogue-knowledge` |
| Record books, webhooks, orders, payments, lead pipeline, tags | `magic-agent-records-leads` |
| Alerts by WhatsApp template or email | `magic-agent-alerts` |
| Marketing templates, greetings, events, birthdays, contacts | `magic-agent-marketing` |
| Instagram / Facebook comment rules, moderation, story replies | `magic-agent-instagram` |
| Inbox: conversations, replying, assigning, team members, handover rules, usage | `magic-agent-inbox` |
| Platform admin: tenants, logins, broadcasts | `magic-agent-admin` |

Every tool's full arguments: [references/tools.md](references/tools.md).

The customer-facing user manual (Mintlify site `magicwebs`) explains each console screen if the user asks where something is in the UI.
