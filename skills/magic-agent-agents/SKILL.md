---
name: magic-agent-agents
description: Designing, configuring, routing and debugging Magic Agent AI agents through the MCP server — create_agent, update_agent, draft_agent, get_agent, ensure_front_desk, chat_with_agent, the welcome menu, tone, rules, guardrails, builtin tools, record-book tools and custom HTTP tools. Use when an agent needs creating or changing, the front desk routes to the wrong agent, an agent says something wrong, or the user wants to test how a bot replies.
---

# Agents

Load the `magic-agent` skill first for the platform model.

## Anatomy of an agent

| Field | What it does |
| --- | --- |
| `name` / `botName` / `role` | Internal name / name customers see / title it introduces itself with |
| `routingDescription` | The only line the front desk reads when choosing a specialist. Write a **condition**: "Hand over to me when the customer asks about home loans, EMIs or partner banks." Not a job description. |
| `status` | `draft` (no traffic) → `active` → `paused`. Only active agents receive handoffs. |
| `acceptsHandoff` | `false` removes it from every routing roster |
| `workingHours` | `{ days: [1..6], from: "09:00", to: "18:00" }` in workspace time (0 = Sunday); `null` removes. A specialist outside its hours gets no handoffs and its conversations fall back to the front desk. The front desk still answers. |
| `awayMessage` | Front desk only: sent before its reply outside its `workingHours`, at most once per 12 hours per conversation |
| `objective`, `jobDescription` | Goal, and step-by-step: how it opens, what it collects, how it closes |
| `greeting` | First line when it takes over |
| `rules` / `guardrails` | Hard "always" / "never" instructions. **Each replaces the whole list.** |
| `tone` | Partial object, merged with stored: `formality`, `emoji`, `responseLength`, `languages`, `mirrorUserLanguage`, `humanVoice`, `traits`, `avoid` |
| `escalationPolicy` | When to call `escalate_to_human` |
| `builtinTools` | Replaces the whole list. Keys: `search_knowledge`, `search_products`, `get_product_requirements`, `save_contact_detail`, `escalate_to_human`, `transfer_to_agent`, `rich_messages`, `schedule_callback` (schedule, list and cancel messages to the customer at a later local time), `appointments` (book from the opening hours in `save_booking_settings`) |
| `records` | Record books this agent may file into, by name; gives it `file_/find_/update_<handle>`. Replaces the whole list. |
| `knowledgeEnabled`, `knowledgeTopK` | Retrieval on/off and depth |
| `promptOverride` | Appended verbatim to the system prompt — last resort |
| `model`, `temperature`, `maxSteps`, `historyLimit` | Model settings; `model` is admin-only |

## Creating one

1. `list_agents` — don't duplicate an existing role.
2. `create_agent` with at least `name`, `botName`, `role`, `routingDescription`, `jobDescription`. Or `draft_agent brief: "…"` (costs tokens) — be specific about what it must collect and never say.
3. `get_agent` — read the compiled prompt.
4. If it collects something, switch on the record book: `update_agent records: ["Site visit"]`.
5. `update_agent status: "active"`.
6. Test through the front desk (below).

The front desk cannot be set to draft and always keeps `transfer_to_agent`. It cannot be deleted while a channel points at it.

## Changing one safely

- Always `get_agent` first. For list fields (`rules`, `guardrails`, `builtinTools`, `records`) send the existing items plus your change.
- Prefer a workspace `fact` or a knowledge source over an agent rule when the information is shared by every agent.
- Prices and product claims belong in the catalogue, not in rules — agents won't quote prices from prompts.

## Testing with `chat_with_agent`

- Point at the **front desk** to test routing; read `handoffPath`.
- Point at a specialist directly only to test its own behaviour.
- Same `agent` continues the same thread by default; `restart: true` wipes it; `session` picks a specific thread.
- `tester: "Tester 2"` etc. per separate session — it shows in the real inbox. Never name it after MCP or AI.
- Each call runs the real engine (retrieval, catalogue, tools, filing) and costs tokens. A test that files a record files a real record — mention it to the user.

## Debugging wrong behaviour

| Symptom | Check |
| --- | --- |
| Front desk never hands over | Specialist `status` active? `routingDescription` set and phrased as a condition? `acceptsHandoff` not false? Two specialists with overlapping conditions? |
| "I can't discuss that product" | Product missing from `list_products`, or archived |
| Won't quote a price | Product has no `price` — that is by design |
| Makes things up / says "team will follow up" | `list_knowledge_gaps`; source not `ready`; `knowledgeEnabled` off; source scoped to another agent |
| Doesn't file the order/booking | Book `active`? In the agent's `records`? Required fields unanswered? |
| Real conversation went wrong | `list_conversations` → `read_conversation includeToolCalls: true` — shows tool calls and handoffs |

Fix wrong answers at the source: `mark_answer_wrong` with `correctAnswer` (from the business, never invented), or `answer_knowledge_gap`.

## Scheduled tasks

`list_agent_tasks`, `save_agent_task`, `delete_agent_task`: jobs an agent runs on its own — "send me a morning summary at 9". At the set time it reads the workspace (recent conversations, orders, lead stages, the next week's appointments) and posts a short report to its chat in the mobile app, with a push and an optional `email`. It only reads and reports; it never messages customers or changes anything, so a task that asks it to "follow up with everyone" just produces a report.

- `repeat` is `daily`, `weekly` (with `days`, 0 is Sunday) or `monthly` (with `dayOfMonth` 1–28); `time` is `HH:MM` in the workspace timezone.
- Pass `task` (title or id) to replace one; `paused: true` keeps it without running. At most 10 per agent.
- `list_agent_tasks` shows `nextRun`, `lastResult` and `lastError` — check it after the first run.

## Welcome menu

`get_welcome_menu` / `update_welcome_menu`: what the front desk sends instead of an AI reply when a chat opens with only a greeting. Up to 3 options are WhatsApp buttons; 4–10 become a list behind `buttonText`. Titles cut to 20 chars, descriptions to 72. `options: []` keeps buttons following the live agents.

## Custom tools

Give agents an HTTP call to the business's own system, or a lookup over `products`/`orders`/`contacts`:

`list_custom_tools` first, then `create_custom_tool` with snake_case `name`, a model-facing `description` ("what it does and when to use it" — this drives selection), `parameters`, and `http: { method, urlTemplate, headers, bodyTemplate }` or `dbQuery`. It starts as `draft`; `update_custom_tool status: "enabled"` hands it to the model. Scope with `agent`. Test via `chat_with_agent` with a message that should trigger it, then `read_conversation` to see the call.
