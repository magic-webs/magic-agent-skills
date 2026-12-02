---
name: magic-agent-workspace-setup
description: Step-by-step playbook for setting up a Magic Agent workspace from scratch or finishing a half-configured one through the MCP server — company profile and facts, first specialist agents and the front desk, catalogue, knowledge base, lead pipeline, a channel, and an end-to-end test with chat_with_agent. Use when onboarding a business, "set up my workspace", "get my bot live", or auditing what is missing.
---

# Setting up a workspace

Load the `magic-agent` skill first for the platform model and safety rules.

## 0. Audit what exists

Run these read-only calls together, then report what is missing before writing anything:

`whoami` · `get_workspace` · `list_agents` · `list_products` · `list_knowledge` · `list_lead_stages` · `list_channels` · `list_record_books`

A workspace is ready when it has: a described profile, at least one **active** specialist with a `routingDescription`, catalogue entries with descriptions (and prices where agents should quote), at least one `ready` knowledge source, a pipeline with a won and a lost stage, and a live channel pointing at the front desk.

## 1. Company profile — `update_workspace`

Collect from the user; never invent:

- `description`: two or three sentences in the words an agent should use. The most-read line in the whole setup.
- `industry`, `supportPhone` or `supportEmail`, `website`, `address`
- `currency` (ISO, e.g. `INR`), `timezone` (e.g. `Asia/Kolkata`), `locale` (e.g. `en-IN`). Defaults are GBP/London — fix them for Indian businesses.
- `ownerName`: how agents address the operator.
- `facts`: short statable lines — opening hours, delivery areas, payment terms, lead time, returns, service area, minimum order, warranty. **Replaces the whole list.**

Logo (console, web chat, emails): `set_workspace_logo` with a `url`, `fileKey` or small `contentBase64` (PNG/JPG/WebP/GIF/SVG, ≤ 2 MB).

## 2. Agents

For each job the business needs (sales, support, bookings, loans…):

1. `create_agent` with `name`, `botName`, `role`, and a `routingDescription` written as a condition: "Hand over to me when the customer wants to buy or price an apartment, villa or plot." Or `draft_agent` with a specific brief (costs tokens), then review with `get_agent`.
2. `update_agent` → `status: "active"`.

The first agent provisions the front desk and follow-up desk automatically. See `magic-agent-agents` for tone, rules and tools.

## 3. Catalogue

`create_product` per item, or `import_products` for many. For anything sold, set `requirementFields` — the questions an agent must ask before filing an order. Leave `price` unset when the team quotes manually. Brochures/price lists are `kind: "brochure"` with the PDF in `files`. `draft_catalogue` can start one from the profile (costs tokens; it is a starting point, not a price list). Details: `magic-agent-catalogue-knowledge`.

## 4. Knowledge base

`add_knowledge` for policies and FAQs (`kind: "faq"` for Q&A pairs), `upload_knowledge_file` for PDFs. For a web page, fetch it yourself and save the readable text with the address in `url`. Poll `list_knowledge` until each source is `ready`.

## 5. Record books (if the business collects more than orders)

Site visits, appointments, memberships, callbacks each get their own book: `create_record_book` (singular name, required `fields`, `stages`) → `update_record_book status: "active"` → `update_agent records: [...]` on the agents that should file it. See `magic-agent-records-leads`.

## 6. Lead pipeline

`seed_default_lead_stages` on an empty pipeline (New enquiry → Qualified → Details collected → Quoted → Negotiating → Won / Lost), then adapt descriptions to the business with `update_lead_stage`. Descriptions must be tests a reader could apply to a transcript.

## 7. Channel

- Website: `create_channel type: "web"` — ask the user whether intake is `chat` (asks name/number in the conversation) or `form` (sign-in page first). Live at once; `list_channels` returns the embed snippet.
- WhatsApp: needs `phoneNumberId`, `accessToken` (and `wabaId` for templates). Starts paused until the callback URL from `list_channels` is configured in Meta.
- Telegram: `botToken` from @BotFather; goes live by itself — check `list_channels` for `lastError`.
- Instagram/Facebook: connected from the console's Channels page, not here.

Leave `agent` unset so the channel points at the front desk.

## 8. Test end to end

`chat_with_agent agent: "Front desk"` with realistic customer messages, one per specialist's job, `tester: "Tester 1"`. Check:

- `handoffPath` reaches the right specialist.
- Prices quoted match the catalogue; unknown questions are not invented.
- An order or booking gets filed — confirm with `list_records`.

Use `restart: true` for a clean thread. Fix and re-test; then summarise what was configured and what the user still owes (WhatsApp callback in Meta, embed snippet on the site, missing prices).
