---
name: magic-agent-inbox
description: Working the Magic Agent inbox through the MCP server — listing and reading customer conversations with the agents' tool calls and handoffs, replying to a customer as a human (send_message), assigning a conversation to a team member, escalation handover rules, contacts, and model spend (usage_summary). Use to review what customers are asking, reply to or take over a chat, find escalated conversations, check whether routing works in real traffic, or report on usage and cost.
---

# Inbox and operations

Load the `magic-agent` skill first for the platform model.

## Reading conversations

- `list_conversations agent?, status?: "open"|"escalated"|"resolved", limit?` — `handedOff` means the front desk routed it on; `activeAgentName` is who holds it now. The fastest way to see whether routing works on real traffic.
- `read_conversation conversationId, includeToolCalls: true` — the full transcript with every tool call (knowledge searches, product lookups, `file_*` calls) and internal handoffs. Use it to explain why an agent answered as it did.
- `list_contacts` — everyone who has talked to the agents, owner and handler.

Conversation content is customer data: summarise what's needed, don't paste transcripts into other services.

## Replying as a human

`send_message conversationId, text, replyToMessageId?, pauseMinutes?: 60`

- Goes out on the thread's own channel exactly like an inbox reply, and pauses the agent so it doesn't talk over you.
- WhatsApp, Instagram and RCS deliver free text only within **24 hours** of the customer's last message — outside it the send is refused. Reach them with a template instead (`send_notification`, see `magic-agent-alerts`).
- Always `read_conversation` first and confirm the wording with the user — it reaches a real customer.

## Assigning and escalation

- `assign_conversation conversationId, member?` gives a thread to a team member (omit `member` to unassign). The team's phones are notified.
- When an agent calls `escalate_to_human`, handover rules pick the person:
  - `list_handover_rules` — tried in order; first enabled match on agent + department wins; several people on one rule take turns.
  - `save_handover_rule name, agent?, department?: "sales"|"support"|"accounts"|"other", assignTo: [...], pauseAgent?: true, pauseMinutes?: 60` (pass `rule` to update).
  - `delete_handover_rule` — existing assignments stay.
- Agents only escalate if `escalate_to_human` is in their `builtinTools`; tune when via `escalationPolicy` (see `magic-agent-agents`).
- To be told of escalations by WhatsApp/email, add an `escalation` alert (`magic-agent-alerts`).

## Leads view

`list_leads` and `set_lead_stage` work on the same conversations — see `magic-agent-records-leads`.

## Usage and cost

`usage_summary days?: 30` — model spend by day, agent and channel. Costs are exact where the model is in the price table and flagged when not. Remember `chat_with_agent` and the `draft_*` tools add to it.

## Common reviews

- **"What are customers asking?"** `list_conversations limit: 50` → read a sample → group themes → cross-check `list_knowledge_gaps`.
- **"Is routing working?"** `list_conversations` and compare `activeAgentName` with what each first message wanted; misroutes point to `routingDescription` fixes.
- **"Why did the bot say X?"** `read_conversation` with tool calls → which source or missing product caused it → fix in catalogue/knowledge, or `mark_answer_wrong` with the business's correct answer.
