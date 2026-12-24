# Magic Agent MCP — tool reference

Generated from `magic-agent-web/mcp/src/tools` by `scripts/generate-tool-reference.mjs`. Do not edit by hand.

Every tool also takes an optional `workspace` slug (omitted below). `[read-only]` tools change nothing; `[destructive]` tools cannot be undone.

## Context

### `whoami` [read-only]

The account this server is signed in as, and the workspaces it can reach. Start here when unsure of scope.

### `list_workspaces` [read-only]

Every workspace this account can reach, with counts.

### `get_workspace` [read-only]

The workspace profile: company details, locale, currency, webhook, and the facts injected into every agent prompt.

### `update_workspace`

Change the company profile. Everything here reaches every agent's system prompt, so it is the cheapest way to make all of them more accurate at once. Omitted fields are left alone.

| Argument | Type | Notes |
| --- | --- | --- |
| name | `string` |  |
| ownerName | `string` | Who runs the workspace, as they want to be addressed. Used when an agent speaks to the operator rather than a customer — the spoken introduction greets this name. Send an empty string to clear it. |
| tagline | `string` |  |
| description | `string` |  |
| industry | `string` |  |
| website | `string` |  |
| supportEmail | `string` |  |
| supportPhone | `string` |  |
| address | `string` |  |
| locale | `string` | e.g. en-GB |
| timezone | `string` | e.g. Europe/London |
| currency | `string` | ISO code, e.g. GBP |
| webhookUrl | `string` | Where record, escalation and Magic app events are POSTed |
| facts | `{ key: string, value: string }[]` | Replaces the whole list. Arbitrary company facts every agent may state — opening hours, delivery areas, lead times. |

### `set_workspace_logo`

Replace the company logo shown in the console, the web chat and emails. Pass one image (PNG, JPG, WebP, GIF or SVG, up to 2 MB) as a fileKey, url or contentBase64 — it is copied into the workspace's logo storage. Pass clear: true instead to go back to the Magic Agent mark.

| Argument | Type | Notes |
| --- | --- | --- |
| url | `string` | Public address of the file to download |
| contentBase64 | `string` | The file's bytes, base64-encoded. Only for small files; use create_upload_url for anything over a few KB. |
| fileKey | `string` | The fileKey from create_upload_url, after the file has been PUT to its uploadUrl |
| filename | `string` | e.g. 'logo.png'. Required with contentBase64 or fileKey; defaults to the URL's last segment. |
| clear | `boolean` | Remove the logo instead of setting one |

### `get_welcome_menu` [read-only]

The message and buttons the front desk sends, instead of an AI reply, when a customer opens a chat (first message, or after 12 hours of quiet) with only a greeting or no clear request. 'effective' is what goes out now; empty saved options mean the buttons come from the live agents.

### `update_welcome_menu`

Replace the welcome menu. Up to 3 options go out as WhatsApp reply buttons, 4–10 as a list behind buttonText. Titles are cut to 20 characters, descriptions (list only) to 72. Pass options: [] to keep the buttons following the live agents, and an empty body for the default greeting. Pictures are set in the console and kept for options whose title stays the same; when every option has one, the menu goes out as an image carousel.

| Argument | Type | Notes |
| --- | --- | --- |
| **enabled** | `boolean` |  |
| **body** | `string` | The message above the buttons; empty for the default |
| header | `string` |  |
| footer | `string` |  |
| buttonText | `string` | List button label, for 4 or more options |
| **options** | `{ title: string, description?: string }[]` |  |

## Agents

### `list_agents` [read-only]

Every agent in the workspace. The front desk is the one with kind 'router'; the rest are specialists it routes to.

### `get_agent` [read-only]

One agent's full configuration, plus the system prompt exactly as the model will receive it and the colleagues it can hand over to. Read this before changing an agent — the compiled prompt shows what is actually reaching the model.

| Argument | Type | Notes |
| --- | --- | --- |
| **agent** | `string` | Agent name, customer-facing name, or id |

### `create_agent`

Create a specialist agent. It starts as a draft and receives no traffic until its status is active — set routingDescription so the front desk knows when to hand over, then activate it with update_agent. Creating the first agent also provisions the workspace's front desk.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` | Internal name, e.g. 'Sales qualifier' |
| botName | `string` | The name customers see, e.g. 'Priya' |
| gender | `"male" \| "female"` | Which the botName reads as. Presentation only — clients use it to pick an avatar; nothing in the prompt or routing reads it. |
| role | `string` | e.g. 'AI Sales Consultant' |
| routingDescription | `string` | 'Hand over to me when…' — the one line the front desk reads when choosing who deals with a conversation. Write a condition, not a job description. |
| objective | `string` |  |
| jobDescription | `string` | Step by step: how it opens, what it collects, how it closes |
| greeting | `string` |  |
| rules | `string[]` | Hard 'always' instructions |
| guardrails | `string[]` | Hard 'never' instructions |
| escalationPolicy | `string` |  |
| model | `string` | Admin only; everyone else gets the default, anthropic/claude-haiku-5.5 |
| builtinTools | `"search_knowledge" \| "search_products" \| "get_product_requirements" \| "save_contact_detail" \| "escalate_to_human" \| "transfer_to_agent" \| "rich_messages" \| "schedule_callback" \| "appointments"[]` | Defaults to a sensible set including transfer_to_agent |

### `update_agent`

Change any part of an agent. Omitted fields are left alone. Set status to 'active' to put it into the front desk's roster. The front desk itself cannot be paused into a draft and always keeps transfer_to_agent.

| Argument | Type | Notes |
| --- | --- | --- |
| **agent** | `string` | Agent name, customer-facing name, or id |
| name | `string` |  |
| botName | `string` |  |
| gender | `"male" \| "female"` | Which the botName reads as. Picks the client's avatar. |
| role | `string` |  |
| routingDescription | `string` |  |
| acceptsHandoff | `boolean` | False takes the agent out of every routing roster |
| workingHours | `{ days: integer[], from: string, to: string } \| null` | When this agent works. Outside it a specialist gets no handoffs and its conversations go back to the front desk; the front desk keeps answering but sends awayMessage first. null removes the hours. |
| awayMessage | `string` | Front desk only: sent before its reply outside its workingHours, at most once every 12 hours per conversation. Empty string removes it. |
| objective | `string` |  |
| jobDescription | `string` |  |
| greeting | `string` |  |
| tone | `{ traits?: string[], avoid?: string[], formality?: "casual" \| "neutral" \| "formal", emoji?: "none" \| "sparing" \| "expressive", responseLength?: "short" \| "medium" \| "detailed", languages?: string[], mirrorUserLanguage?: boolean, humanVoice?: boolean }` | Partial tone. Anything omitted keeps the agent's current setting — the stored value is a complete object, so it is merged here before saving. |
| rules | `string[]` | Replaces the whole list |
| guardrails | `string[]` | Replaces the whole list |
| escalationPolicy | `string` |  |
| promptOverride | `string` | Appended to the system prompt verbatim |
| model | `string` |  |
| temperature | `number` |  |
| maxSteps | `integer` | Tool-loop budget |
| historyLimit | `integer` |  |
| knowledgeEnabled | `boolean` |  |
| knowledgeTopK | `integer` |  |
| builtinTools | `"search_knowledge" \| "search_products" \| "get_product_requirements" \| "save_contact_detail" \| "escalate_to_human" \| "transfer_to_agent" \| "rich_messages" \| "schedule_callback" \| "appointments"[]` | Replaces the whole list |
| records | `string[]` | Which record books this agent may file into, by name — ['Membership']. Replaces the whole list; [] takes them all away. Each one gives the agent file_/find_/update_ tools named after it, plus the details to collect. Use list_record_books to see what exists. |
| status | `"draft" \| "active" \| "paused"` |  |

### `delete_agent` [destructive]

Permanently delete an agent, with its conversations, channels, agent-scoped knowledge and agent-scoped tools. The front desk cannot be deleted while a channel still points at it.

| Argument | Type | Notes |
| --- | --- | --- |
| **agent** | `string` | Agent name, customer-facing name, or id |

### `draft_agent`

Have the platform's own model write a whole agent configuration — persona, tone, rules, guardrails, tools — from a paragraph describing the job. Uses the workspace's description, facts and catalogue as context, and costs tokens against the workspace. Review with get_agent, then activate.

| Argument | Type | Notes |
| --- | --- | --- |
| **brief** | `string` | What this agent should do, in a sentence or two. Be specific about what it must collect and what it must never say. |

### `ensure_front_desk`

Provision the workspace's default bot — the front desk that answers first on every channel and routes each conversation to the right agent. Idempotent. With repointChannels it also sends the existing channels through it, which changes how live WhatsApp numbers behave.

| Argument | Type | Notes |
| --- | --- | --- |
| repointChannels | `boolean` | Point every existing channel at the front desk. Default false. |

### `chat_with_agent`

Send a message as a test customer and get the agent's real reply — the same engine WhatsApp and the website widget use, so knowledge retrieval, catalogue lookups, tools and routing all run. Point it at the front desk to test routing: handoffPath shows which agents the message passed through. The thread shows in the inbox under a tester name — "Tester 1" by default; give each separate session its own ("Tester 2", "Tester 3"…) and never name it after MCP. Costs model tokens against the workspace.

| Argument | Type | Notes |
| --- | --- | --- |
| **agent** | `string` | Which agent receives the message. Use the front desk to test routing. |
| **message** | `string` | What the customer says |
| tester | `string` | Name the test customer appears under in the inbox, like "Tester 1". Defaults to "Tester 1". Only takes effect on a new session. |
| session | `string` | Conversation to continue. Defaults to one per agent, so repeated calls carry on the same thread. |
| restart | `boolean` | Wipe the thread first and start from a clean conversation |

## Agent tasks

### `list_agent_tasks` [read-only]

An agent's scheduled tasks: what each asks for, when it repeats, when it runs next, and its last report or error.

| Argument | Type | Notes |
| --- | --- | --- |
| **agent** | `string` | Agent name or id |

### `save_agent_task`

Create a scheduled task for an agent, or replace one (pass `task`). The agent reads the workspace's conversations, orders and appointments at that time and posts a short report to its chat in the app, with a push notification and an optional email. It only reads and reports. At most 10 tasks per agent.

| Argument | Type | Notes |
| --- | --- | --- |
| **agent** | `string` | Agent name or id |
| task | `string` | Existing task title or id, to replace it |
| **title** | `string` |  |
| **prompt** | `string` | What the agent should report on |
| **repeat** | `"daily" \| "weekly" \| "monthly"` |  |
| **time** | `string` | HH:MM, workspace local time |
| days | `integer[]` | Weekly: 0 is Sunday |
| dayOfMonth | `integer` | Monthly: 1 to 28 |
| email | `string` | Also email each report here |
| paused | `boolean` |  |

### `delete_agent_task` [destructive]

Remove one of an agent's scheduled tasks.

| Argument | Type | Notes |
| --- | --- | --- |
| **agent** | `string` | Agent name or id |
| **task** | `string` | Task title or id |

## Catalogue

### `list_products` [read-only]

The catalogue: products, services, and brochures or other documents with their files. Agents refuse to discuss anything not listed here, and never quote a price a product does not carry.

| Argument | Type | Notes |
| --- | --- | --- |
| search | `string` |  |
| category | `string` |  |
| kind | `"product" \| "service" \| "brochure" \| "other"` | Only entries of this kind |

### `create_product`

Add a product, service, brochure or other document to the catalogue. For a product or service, set requirementFields to the questions an agent must ask before it can take an order — that is what turns a chat into a complete enquiry. For a brochure, pass its PDF in files; agents send it when a customer asks.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` |  |
| currency | `string` | Defaults to the workspace currency when a price is given |
| kind | `"product" \| "service" \| "brochure" \| "other"` | product or service to sell; brochure or other for a document agents send rather than sell (price list, menu, spec sheet). Defaults to product. |
| sku | `string` |  |
| category | `string` | Defaults to 'General' |
| description | `string` |  |
| price | `number` | Leave unset and agents are told never to quote — the team quotes manually. |
| unit | `string` | What the price is per, e.g. 'per 1000' |
| requirementFields | `{ key: string, label: string, type: "text" \| "number" \| "select" \| "boolean" \| "date", required: boolean, options?: string[], example?: string }[]` | The spec questions an agent must collect before it can record an order for this product. |
| attributes | `{ key: string, value: string }[]` | Extra facts an agent may state — lead time, minimum order |
| imageUrls | `string[]` | Image addresses linked as they are. The first image overall is the catalogue thumbnail. |
| exampleSpec | `string` |  |
| notes | `string` | Internal — never shown to customers |
| tags | `string[]` |  |
| imageFiles | `{ url?: string, contentBase64?: string, fileKey?: string, filename?: string, alt?: string }[]` | Images copied into storage, each a url to download, a fileKey from create_upload_url, or contentBase64 for a small file, with filename, up to 25 MB. They come before imageUrls, so the first is the thumbnail. |
| files | `{ url?: string, contentBase64?: string, fileKey?: string, filename?: string }[]` | PDFs or documents agents can send — a brochure, price list or spec sheet. Each is a url to download, a fileKey from create_upload_url, or contentBase64 for a small file, with filename, up to 25 MB. |

### `update_product`

Change a catalogue entry. Omitted fields are left alone; arrays replace the whole list, except files, which change through addFiles and removeFiles, and addImages, which appends. Omitting price therefore keeps the price it has — use clearPrice to take it off.

| Argument | Type | Notes |
| --- | --- | --- |
| **product** | `string` | Product name, SKU, slug or id |
| name | `string` |  |
| currency | `string` |  |
| status | `"active" \| "archived"` |  |
| clearPrice | `boolean` | Remove the price, so agents stop quoting it and take the enquiry instead. There is no value of price that means 'none', which is why this is its own flag. |
| kind | `"product" \| "service" \| "brochure" \| "other"` | product or service to sell; brochure or other for a document agents send rather than sell (price list, menu, spec sheet). Defaults to product. |
| sku | `string` |  |
| category | `string` | Defaults to 'General' |
| description | `string` |  |
| price | `number` | Leave unset and agents are told never to quote — the team quotes manually. |
| unit | `string` | What the price is per, e.g. 'per 1000' |
| requirementFields | `{ key: string, label: string, type: "text" \| "number" \| "select" \| "boolean" \| "date", required: boolean, options?: string[], example?: string }[]` | The spec questions an agent must collect before it can record an order for this product. |
| attributes | `{ key: string, value: string }[]` | Extra facts an agent may state — lead time, minimum order |
| imageUrls | `string[]` | Image addresses linked as they are. The first image overall is the catalogue thumbnail. |
| exampleSpec | `string` |  |
| notes | `string` | Internal — never shown to customers |
| tags | `string[]` |  |
| addImages | `{ url?: string, contentBase64?: string, fileKey?: string, filename?: string, alt?: string }[]` | Images to add after the current ones (or after imageUrls, when given), each a url to download, a fileKey from create_upload_url, or contentBase64 for a small file, with filename, up to 25 MB |
| addFiles | `{ url?: string, contentBase64?: string, fileKey?: string, filename?: string }[]` | Files to attach, each a url to download, a fileKey from create_upload_url, or contentBase64 for a small file, with filename, up to 25 MB |
| removeFiles | `string[]` | Filenames of attached files to delete |

### `delete_product` [destructive]

Permanently delete a catalogue entry and its uploaded images and files. Archiving with update_product status:'archived' is usually better — it keeps the record and stops agents offering it.

| Argument | Type | Notes |
| --- | --- | --- |
| **product** | `string` | Product name, SKU, slug or id |

### `import_products`

Create or update many catalogue entries at once, matched by name. An entry already in the catalogue is updated rather than duplicated. Omitting imageUrls on an existing entry keeps the images it already has. Files are not imported — attach them with create_product or update_product.

| Argument | Type | Notes |
| --- | --- | --- |
| **products** | `{ name: string, currency?: string, kind?: "product" \| "service" \| "brochure" \| "other", sku?: string, category?: string, description?: string, price?: number, unit?: string, requirementFields?: { key: string, label: string, type: "text" \| "number" \| "select" \| "boolean" \| "date", required: boolean, options?: string[], example?: string }[], attributes?: { key: string, value: string }[], imageUrls?: string[], exampleSpec?: string, notes?: string, tags?: string[] }[]` |  |

### `draft_catalogue`

Have the platform's own model draft a starter catalogue from the workspace's industry and description, including the spec questions for each product. Costs tokens against the workspace. Review with list_products afterwards — it is a starting point, not a price list.

| Argument | Type | Notes |
| --- | --- | --- |
| brief | `string` | Extra steer, e.g. 'focus on large-format print' |

## Records

### `list_record_books` [read-only]

Every kind of record this workspace keeps — memberships, appointments, site visits — with how many have been filed and which tool names each one gives an agent. Only 'active' books are handed to agents; 'draft' is editable but collects nothing.

### `create_record_book`

Define something this business collects: a membership, an appointment, a quotation. Name it in the singular — the tool the agents get is named after it, so 'Membership' becomes file_membership. Starts as a draft; set status 'active' and switch it on for an agent with update_agent's `records` before anything is collected.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` | Singular, as one of them is spoken about: 'Membership' |
| pluralName | `string` | For headings and the prompt. Defaults to name + 's'. |
| purpose | `string` | Model-facing 'file one of these when…'. This is what decides when the tool gets called, so write it as an instruction. |
| fields | `{ key: string, label: string, type: "text" \| "number" \| "select" \| "boolean" \| "date", required: boolean, options?: string[], example?: string }[]` | The details to collect. Every required one must be answered before a record can be filed — the agent is told to go back and ask rather than invent. |
| stages | `string[]` | What one moves through after filing: ['Requested','Confirmed','Attended']. The first is where a new one starts. Omit for a thing that simply happened. |
| referencePrefix | `string` | 'MEM' makes references read MEM-H4K82Q. Derived from the name if omitted. |
| referenceStyle | `"random" \| "serial"` | 'random' reads MEM-H4K82Q; 'serial' counts up 1, 2, 3 with no prefix. Default 'random'. |
| allowLookup | `boolean` | Agents get find_<name>, so a customer can ask about an existing one. Default true. |
| allowUpdate | `boolean` | Agents get update_<name>, for rescheduling and cancelling. Default true. |
| status | `"draft" \| "active" \| "archived"` |  |

### `update_record_book`

Change what a record collects, what stages it moves through, or whether it is live. Renaming it does NOT rename the agents' tools — the handle is fixed at creation so a rename cannot retire a tool an agent's job description mentions.

| Argument | Type | Notes |
| --- | --- | --- |
| **book** | `string` | Record book name, plural name, handle or id |
| name | `string` |  |
| pluralName | `string` |  |
| purpose | `string` |  |
| fields | `{ key: string, label: string, type: "text" \| "number" \| "select" \| "boolean" \| "date", required: boolean, options?: string[], example?: string }[]` | Replaces the whole list |
| stages | `string[]` | Replaces the whole list. The first is where a new record starts. |
| tableColumns | `string[]` | The columns the records page shows, in order; every other detail stays in the record's own view. Field keys, plus #serial, #reference, #about, #phone, #email, #company, #stage and #filed. An empty list restores the default. |
| referencePrefix | `string` |  |
| referenceStyle | `"random" \| "serial"` | Applies to records filed from now on. |
| allowLookup | `boolean` |  |
| allowUpdate | `boolean` |  |
| status | `"draft" \| "active" \| "archived"` | 'active' collects; 'draft' is handed to no agent; 'archived' keeps the records readable and stops new ones. |

### `delete_record_book` [destructive]

Permanently delete a record book AND every record filed into it, its destinations and its delivery history. Agents lose the tools it gave them. Cannot be undone — archive it instead if the records still matter.

| Argument | Type | Notes |
| --- | --- | --- |
| **book** | `string` | Record book name, plural name, handle or id |

### `list_records` [read-only]

What has actually been collected into one record book — the memberships registered, the appointments booked. Newest first.

| Argument | Type | Notes |
| --- | --- | --- |
| **book** | `string` | Record book name, plural name, handle or id |
| stage | `string` | Only records at this stage |
| search | `string` | Matches the reference, the person and any collected detail |
| limit | `integer` |  |

### `list_record_webhooks` [read-only]

Where one record book's events are POSTed as they happen, and how the last delivery to each went. The workspace's own webhook receives every event too — these are additional destinations.

| Argument | Type | Notes |
| --- | --- | --- |
| **book** | `string` | Record book name, plural name, handle or id |

### `create_record_webhook`

POST this record book's events to another system as JSON — a membership system, Zapier, a Slack relay. With a secret set, each delivery carries an X-Magic-Signature HMAC of the body, the same scheme the workspace webhook uses.

| Argument | Type | Notes |
| --- | --- | --- |
| **book** | `string` | Record book name, plural name, handle or id |
| **name** | `string` | What it is, for the team: 'Zapier', 'Membership system' |
| **url** | `string` | https:// endpoint to POST to |
| secret | `string` | Signs the body as X-Magic-Signature: sha256=… |
| headers | `{ key: string, value: string }[]` | Extra headers, for an endpoint wanting a bearer token or API key |
| events | `"filed" \| "updated" \| "stage_changed"[]` | Which moments to send. 'filed' is a new record; 'updated' is a detail changing; 'stage_changed' is a move between stages. Defaults to ['filed'] on create. |

### `update_record_webhook`

Change where a record book's events go, which events it gets, or switch it off without deleting it.

| Argument | Type | Notes |
| --- | --- | --- |
| **book** | `string` | Record book name, plural name, handle or id |
| **webhook** | `string` | Destination name or id |
| name | `string` |  |
| url | `string` |  |
| secret | `string` | Pass an empty string to remove the signature |
| headers | `{ key: string, value: string }[]` | Replaces the whole list |
| events | `"filed" \| "updated" \| "stage_changed"[]` | Replaces the whole list |
| enabled | `boolean` |  |

### `delete_record_webhook` [destructive]

Stop sending this record book's events to one destination, permanently. Filed records are untouched.

| Argument | Type | Notes |
| --- | --- | --- |
| **book** | `string` | Record book name, plural name, handle or id |
| **webhook** | `string` | Destination name or id |

### `test_record_webhook`

Send one worked example to a destination now — a realistic record built from the book's own fields, flagged `test: true`. Reports what the endpoint answered.

| Argument | Type | Notes |
| --- | --- | --- |
| **book** | `string` | Record book name, plural name, handle or id |
| **webhook** | `string` | Destination name or id |

### `set_record_inbound_url`

Switch a record book's own incoming URL on or off, and optionally set where each value in the posted body goes. Another system POSTs JSON or a form to it and each call files a record. Mapped paths go where the mapping says; any key without one is matched by name: keys matching the book's field keys or labels fill those fields, name/phone/email/company fill the person, stage and notes set those, and anything else is kept as an extra. Returns the URL.

| Argument | Type | Notes |
| --- | --- | --- |
| **book** | `string` | Record book name, plural name, handle or id |
| **enabled** | `boolean` |  |
| mapping | `{ path: string, target: string }[]` | Replaces the book's saved mapping when given; an empty list clears it |

### `rotate_record_inbound_url` [destructive]

Replace a record book's incoming URL with a new one, when the old one has leaked. The old URL stops working at once.

| Argument | Type | Notes |
| --- | --- | --- |
| **book** | `string` | Record book name, plural name, handle or id |

## Appointments

### `get_booking_settings` [read-only]

The opening hours, appointment length, gap, bookings per slot, notice, how far ahead, reminders and address that appointment booking uses. Workspaces that never saved any get the defaults (Mon–Sat 09:00–18:00, 30-minute slots, reminders a day and an hour before).

### `save_booking_settings`

Replace the booking settings. Omitted fields keep their current value. Times are the workspace's local time.

| Argument | Type | Notes |
| --- | --- | --- |
| hours | `{ days: integer[], from: string, to: string }[]` | Blocks of opening hours; replaces the whole list |
| slotMinutes | `integer` |  |
| bufferMinutes | `integer` |  |
| capacity | `integer` | Bookings that may share one time |
| minNoticeMinutes | `integer` |  |
| maxDaysAhead | `integer` |  |
| reminders | `"60" \| "180" \| "1440" \| "2880"[]` | Minutes before the start: 2880, 1440, 180 or 60 |
| location | `string` | Address shown in reminders; empty removes it |

### `list_appointments` [read-only]

Appointments agents have booked, soonest first for upcoming and latest first for past. Each has an id for set_appointment_status.

| Argument | Type | Notes |
| --- | --- | --- |
| status | `"booked" \| "completed" \| "no_show" \| "cancelled"` | Defaults to booked |
| past | `boolean` | True for ones that have already started |
| limit | `integer` |  |

### `set_appointment_status`

Mark an appointment done, a no-show, cancelled, or booked again. Anything but booked stops its reminders.

| Argument | Type | Notes |
| --- | --- | --- |
| **appointment** | `string` | Appointment id from list_appointments |
| **status** | `"booked" \| "completed" \| "no_show" \| "cancelled"` |  |

## Payments

### `get_payment_settings` [read-only]

Whether the workspace has Razorpay connected, in live or test mode, its webhook URL and when Razorpay last reported a payment. Keys are connected from the Integrations page, never here.

### `list_payment_links` [read-only]

Razorpay payment links sent from the workspace, newest first, with amount, status (created = open, paid, partially_paid, expired, cancelled), the customer and the order reference they pay for.

| Argument | Type | Notes |
| --- | --- | --- |
| status | `"created" \| "partially_paid" \| "paid" \| "expired" \| "cancelled"` |  |
| limit | `integer` |  |

### `create_payment_link`

Create a Razorpay payment link in the workspace's own account. Pass an order reference (e.g. ORD-0012) to match the payment to that record — the amount can then be left out to charge its total, and the record moves to the paid stage once it is paid. Razorpay also texts and emails the link to the customer when the workspace has that switched on.

| Argument | Type | Notes |
| --- | --- | --- |
| **description** | `string` | What it pays for, as the customer will see it |
| amount | `number` | In rupees, e.g. 1499.5. Optional with an order reference that has a total. |
| reference | `string` | Order or record reference |
| customerName | `string` |  |
| customerPhone | `string` |  |
| customerEmail | `string` |  |
| expiresInHours | `integer` |  |

## Knowledge

### `list_knowledge` [read-only]

What agents can retrieve from. A source scoped to an agent is private to it; an unscoped one is available to every agent in the workspace. Status must reach 'ready' before it is searchable.

### `add_knowledge`

Add a policy, FAQ, spec sheet or web page to the knowledge base. It is chunked and embedded in the background, so it becomes searchable a few seconds later — check list_knowledge for status 'ready'. This takes text; to upload a PDF or other file use upload_knowledge_file. For a web page, do not hand over the bare URL: fetch the page yourself, keep its readable content (headings, prose, prices, FAQs — no navigation, footers or scripts), and save that as kind text with the page's address in url.

| Argument | Type | Notes |
| --- | --- | --- |
| **title** | `string` | How this source is labelled in citations |
| **kind** | `"text" \| "faq"` | text for prose and web pages, faq for question/answer pairs |
| **content** | `string` | The text itself. For a web page, the page's content as you fetched it, as plain text or markdown. |
| url | `string` | The address the content was taken from, kept on the source for citations. It is not fetched. |
| agent | `string` | Scope this source to one agent. Omit to make it available to every agent. |
| tags | `string[]` |  |

### `upload_knowledge_file`

Upload a PDF (or a .txt, .md, .csv, .json or .html file) to the knowledge base, the same as the dashboard's file upload: the file is stored, its text is extracted, chunked and embedded in the background. Pass url, a public address the file is downloaded from; fileKey with filename, after uploading the file through create_upload_url with destination 'knowledge'; or contentBase64 with filename for a small file. A missing upload shows as status 'failed'. Scanned image-only PDFs have no text to extract — use add_knowledge with the text instead. Check list_knowledge for status 'ready'.

| Argument | Type | Notes |
| --- | --- | --- |
| url | `string` | Public address of the file to download |
| contentBase64 | `string` | The file's bytes, base64-encoded. Only for small files; use create_upload_url for anything over a few KB. |
| fileKey | `string` | The fileKey from create_upload_url, after the file has been PUT to its uploadUrl |
| filename | `string` | e.g. 'Brochure 2026.pdf'. Required with contentBase64 or fileKey; defaults to the URL's last segment. |
| title | `string` | How the source is labelled in citations. Defaults to the filename. |
| agent | `string` | Scope this source to one agent. Omit to make it available to every agent. |
| tags | `string[]` |  |

### `list_knowledge_gaps` [read-only]

What the knowledge base needs fixing: questions an agent could not answer (kind unanswered — repeats are grouped, so askCount says how often it came up) and agent replies the team marked as wrong (kind wrong_answer, with the reply in wrongReply). Fix either with answer_knowledge_gap, most asked first.

| Argument | Type | Notes |
| --- | --- | --- |
| status | `"open" \| "answered" \| "dismissed"` | Defaults to open. answered means fixed. |
| kind | `"unanswered" \| "wrong_answer"` |  |

### `answer_knowledge_gap`

Add the answer to an open knowledge gap. It is saved as an FAQ knowledge source, so every agent (or the one named) answers it from now on, and the gap is marked answered. For a wrong answer it is saved as a correction, which agents follow over any other source that disagrees. Only write an answer the business has actually given you — never make one up.

| Argument | Type | Notes |
| --- | --- | --- |
| **gap** | `string` | Gap id, or its question text |
| **answer** | `string` | The answer, as the agent should give it |
| question | `string` | A clearer wording of the question, if the stored one needs it |
| agent | `string` | Make the answer private to one agent. Omit for every agent. |

### `mark_answer_wrong`

Flag one of an agent's replies as wrong, by its message id from read_conversation. It shows as a wrong answer in the knowledge gaps, linked to the knowledge sources the reply was built from. Pass correctAnswer to fix it in the same call — saved as a correction FAQ that overrides what disagrees with it. Only use an answer the business has actually given you.

| Argument | Type | Notes |
| --- | --- | --- |
| **message** | `string` | The agent reply's message id, from read_conversation |
| note | `string` | What was wrong with it |
| correctAnswer | `string` |  |
| question | `string` | The question the correction answers. Defaults to the customer message the reply was answering. |
| agent | `string` | Make the correction private to one agent. Omit for every agent. |

### `dismiss_knowledge_gap`

Mark a gap as not worth answering — spam, or not something the business does. Later asks of the same question stay dismissed.

| Argument | Type | Notes |
| --- | --- | --- |
| **gap** | `string` | Gap id, or its question text |

### `delete_knowledge` [destructive]

Permanently delete a source and everything embedded from it. Agents stop being able to retrieve it immediately.

| Argument | Type | Notes |
| --- | --- | --- |
| **source** | `string` | Source title or id |

## Uploads

### `create_upload_url`

Get a signed address to upload a file directly, for anything too big to pass as contentBase64 — a brochure, price list, photo or document the user attached. PUT the file's bytes to uploadUrl within 15 minutes (the curl field is the exact command), then pass { fileKey, filename } to the tool named in useWith. Call it once per file. The upload host must be reachable from wherever the PUT runs.

| Argument | Type | Notes |
| --- | --- | --- |
| **destination** | `"catalogue" \| "knowledge"` | catalogue for product files and images; knowledge for the knowledge base |
| **filename** | `string` | The file's name with its extension, e.g. 'Datasheet.pdf' |

## Channels

### `list_channels` [read-only]

Where the workspace is reachable. Web channels come with the embed snippet to paste into a site; WhatsApp channels come with the callback URL to configure in Meta; RCS channels with the callback URL to give the RCS provider; Telegram channels with the bot's t.me link (its webhook is set automatically); Instagram channels are connected from the Channels page. Access tokens are never returned.

### `create_channel`

Add a website widget, or connect a WhatsApp number, an RCS sender or a Telegram bot. Point it at the front desk unless you specifically want one agent to answer everything on it without routing. A web channel needs intake — ask the user which they want — and is live immediately; a WhatsApp one starts paused until its callback URL is configured in Meta; an RCS one is live once its callback URL is set with the provider; a Telegram one goes live by itself once Telegram accepts the bot token (check list_channels for lastError).

| Argument | Type | Notes |
| --- | --- | --- |
| **type** | `"web" \| "whatsapp" \| "rcs" \| "telegram"` |  |
| **name** | `string` | e.g. 'Homepage chat' or 'Sales line' |
| agent | `string` | Who answers here. Defaults to the front desk. |
| intake | `"chat" \| "form"` | Web only, required: how the widget gets the visitor's name and number. chat asks for them inside the conversation; form shows a sign-in page before the chat opens. |
| widget | `{ icon?: "chat" \| "chat-dots" \| "sparkles" \| "bot" \| "headset" \| "smile" \| "help", color?: string, position?: "bottom-left" \| "bottom-right", size?: "small" \| "medium" \| "large", animation?: "none" \| "pulse" \| "bounce" \| "wiggle" \| "breathe", label?: string, teaser?: string, autoOpenSeconds?: number }` | Web only: how the chat button looks on the website. Omitted fields keep their current value. |
| phoneNumberId | `string` | WhatsApp only, required |
| accessToken | `string` | WhatsApp and RCS, required |
| botToken | `string` | Telegram only, required: the token from @BotFather |
| wabaId | `string` |  |
| businessId | `string` |  |
| displayPhoneNumber | `string` | WhatsApp or RCS: the number customers see |
| apiBaseUrl | `string` | WhatsApp: change only when sending through a BSP proxy. RCS: defaults to https://crmapi.com.bot/api/v1 |
| apiVersion | `string` |  |

### `update_channel`

Rename a channel, repoint it at a different agent, or take it live / pause it. On a website widget, change how its chat button looks (widget). A paused channel silently ignores inbound messages. On a WhatsApp channel, also change its connection — the WABA ID notification templates sync from, the display number, a new access token. On an RCS channel, the access token, sender number or API base URL; on a Telegram channel, a new bot token (the webhook is re-registered). Omitted connection fields keep their stored value.

| Argument | Type | Notes |
| --- | --- | --- |
| **channel** | `string` | Channel name or id |
| name | `string` |  |
| agent | `string` | Who answers here |
| status | `"active" \| "paused"` |  |
| intake | `"chat" \| "form"` | Web only: chat asks for name and number inside the conversation; form shows a sign-in page first |
| widget | `{ icon?: "chat" \| "chat-dots" \| "sparkles" \| "bot" \| "headset" \| "smile" \| "help", color?: string, position?: "bottom-left" \| "bottom-right", size?: "small" \| "medium" \| "large", animation?: "none" \| "pulse" \| "bounce" \| "wiggle" \| "breathe", label?: string, teaser?: string, autoOpenSeconds?: number }` | Web only: how the chat button looks on the website. Omitted fields keep their current value. |
| wabaId | `string` | WhatsApp only: the business account id. Needed to sync templates. |
| displayPhoneNumber | `string` | WhatsApp or RCS |
| phoneNumberId | `string` | WhatsApp only |
| accessToken | `string` | WhatsApp or RCS: omit to keep the stored one |
| botToken | `string` | Telegram only: omit to keep the stored one |
| apiBaseUrl | `string` | WhatsApp or RCS |
| apiVersion | `string` | WhatsApp only |

### `delete_channel` [destructive]

Permanently delete a channel. A website widget stops loading, and a WhatsApp number, RCS sender or Telegram bot stops being answered.

| Argument | Type | Notes |
| --- | --- | --- |
| **channel** | `string` | Channel name or id |

## Custom tools

### `list_custom_tools` [read-only]

Tools defined for this workspace, beyond the builtin ones. Only 'enabled' tools are given to the model. A tool scoped to an agent is private to it.

### `create_custom_tool`

Give agents a new capability: an HTTP request to your own system, or a lookup against this workspace's own products / orders / contacts. The description is what drives the model's decision to call it, so write it as 'what this does and when to use it'. Starts as a draft — set status 'enabled' to hand it to the model.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` | snake_case identifier the model calls |
| **description** | `string` | Model-facing. This is what drives tool selection. |
| whenToUse | `string` |  |
| displayName | `string` |  |
| **kind** | `"http" \| "db_query"` |  |
| parameters | `{ name: string, type: "string" \| "number" \| "boolean", description: string, required: boolean, enumValues?: string[] }[]` |  |
| agent | `string` | Scope to one agent. Omit for the whole workspace. |
| status | `"draft" \| "enabled" \| "disabled"` |  |
| http | `{ method: "GET" \| "POST" \| "PUT" \| "PATCH" \| "DELETE", urlTemplate: string, headers?: { key: string, value: string }[], bodyTemplate?: string, timeoutMs?: number }` |  |
| dbQuery | `{ table: "products" \| "orders" \| "contacts", searchParam?: string, limit: integer }` |  |

### `update_custom_tool`

Change a custom tool. Set status 'enabled' to give it to the model, 'disabled' to take it away without deleting it.

| Argument | Type | Notes |
| --- | --- | --- |
| **tool** | `string` | Tool name or id |
| description | `string` |  |
| whenToUse | `string` |  |
| displayName | `string` |  |
| parameters | `{ name: string, type: "string" \| "number" \| "boolean", description: string, required: boolean, enumValues?: string[] }[]` |  |
| status | `"draft" \| "enabled" \| "disabled"` |  |

### `delete_custom_tool` [destructive]

Permanently delete a custom tool.

| Argument | Type | Notes |
| --- | --- | --- |
| **tool** | `string` | Tool name or id |

## Operations

### `list_conversations` [read-only]

Recent threads. 'handedOff' means the front desk routed it on, and activeAgentName is whoever holds it now — the fastest way to see whether routing is working in the real world.

| Argument | Type | Notes |
| --- | --- | --- |
| agent | `string` | Only threads that arrived at this agent |
| status | `"open" \| "escalated" \| "resolved"` |  |
| limit | `integer` |  |

### `read_conversation` [read-only]

The full transcript of one thread, including the tool calls the agent made and the internal handoffs between agents. Use it to work out why an agent answered the way it did.

| Argument | Type | Notes |
| --- | --- | --- |
| **conversationId** | `string` | From list_conversations |
| includeToolCalls | `boolean` | Default true |

### `send_message`

Replies to the customer in an existing thread, exactly as a reply typed in the inbox: it goes out on the thread's own channel (WhatsApp, Instagram, RCS, Telegram, or the web chat) and keeps the agent quiet for a while so it does not talk over you. WhatsApp, Instagram and RCS only deliver a free-text message within 24 hours of the customer's last message — outside it the send is refused. Read the thread with read_conversation first.

| Argument | Type | Notes |
| --- | --- | --- |
| **conversationId** | `string` | From list_conversations |
| **text** | `string` | What the customer receives |
| replyToMessageId | `string` | A message id from read_conversation, to quote it |
| pauseMinutes | `integer` | How long the agent stays quiet afterwards. Default 60 |

### `list_contacts` [read-only]

Everyone who has talked to the agents, with who owns them and who is handling them.

### `list_orders` [read-only]

Orders in the workspace's Orders record book, in the old order shape: the reference as orderNumber, the stage as status. list_records on the Orders book shows the same rows with every field.

| Argument | Type | Notes |
| --- | --- | --- |
| status | `"new" \| "quoted" \| "confirmed" \| "in_progress" \| "completed" \| "cancelled"` |  |
| limit | `integer` |  |

### `usage_summary` [read-only]

What the workspace has spent on model calls, by day, agent and channel. Costs are exact where the model is in the price table and flagged when it is not.

| Argument | Type | Notes |
| --- | --- | --- |
| days | `integer` | Default 30 |

## Team

### `list_team_members` [read-only]

The people on the workspace's team (human agents), inactive ones included: name, role, email, phone, note and status. For AI agents use list_agents.

### `add_team_member`

Adds a person to the team, so conversations and handover rules can be assigned to them. Active and away members each use a human seat on the plan; it fails when none is free. This does not give them a login or send an invite: the workspace admin does that with Generate login on the Team page.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` |  |
| role | `string` | Job title, such as 'Sales manager'. Default 'Team'. Does not set permissions |
| email | `string` | Used for their login if one is generated later |
| phone | `string` | With country code |
| note | `string` |  |
| status | `"active" \| "away" \| "inactive"` | Default active |

### `update_team_member`

Changes a team member's details or status. Anything omitted is kept. Away skips them in handover rules; inactive also stops their login working and frees their seat. Changing the email changes what they sign in with, if they have a login. The admin cannot be set to inactive.

| Argument | Type | Notes |
| --- | --- | --- |
| **member** | `string` | Team member name, email or id |
| name | `string` |  |
| role | `string` | Job title. Does not set permissions |
| email | `string` | Empty string clears it |
| phone | `string` | Empty string clears it |
| note | `string` | Empty string clears it |
| status | `"active" \| "away" \| "inactive"` |  |

### `remove_team_member` [destructive]

Removes a person from the team for good: their login and open sessions end, their conversations become unassigned, and they leave every handover rule (a rule left with nobody is turned off). Replies they sent stay. To keep them on the list, set them inactive with update_team_member instead. The admin cannot be removed.

| Argument | Type | Notes |
| --- | --- | --- |
| **member** | `string` | Team member name, email or id |

## Handover

### `assign_conversation`

Gives a thread to a human agent on the team, or takes it off whoever has it when member is omitted. The thread gets a note saying who assigned it, and the team's phones are told.

| Argument | Type | Notes |
| --- | --- | --- |
| **conversationId** | `string` | From list_conversations |
| member | `string` | Team member name or id. Omit to unassign |

### `list_handover_rules` [read-only]

The rules that assign an escalated conversation to a person, in the order they are tried. The first enabled rule matching the escalating agent and department wins; several people on one rule take turns.

### `save_handover_rule`

Creates a rule, or updates the one named by `rule`. When an agent escalates with escalate_to_human, the first matching rule assigns the conversation to its people and, with pauseAgent, stops the agent replying for pauseMinutes.

| Argument | Type | Notes |
| --- | --- | --- |
| rule | `string` | Name or id of the rule to update. Omit to create |
| **name** | `string` |  |
| agent | `string` | Only escalations by this agent. Omit for any |
| department | `"sales" \| "support" \| "accounts" \| "other"` | Only this department. Omit for any |
| **assignTo** | `string[]` | Team member names or ids; several take turns |
| pauseAgent | `boolean` | Default true |
| pauseMinutes | `integer` | Default 60 |
| enabled | `boolean` | Default true |

### `delete_handover_rule` [destructive]

Removes a handover rule. Conversations it already assigned keep their assignee.

| Argument | Type | Notes |
| --- | --- | --- |
| **rule** | `string` | Name or id of the rule |

## Leads

### `get_follow_up_timing` [read-only]

When the follow-up desk messages a customer who has gone quiet: the workspace's own schedule, or the standard timing.

### `set_follow_up_timing`

Set when the follow-up desk messages a customer who stays silent, as one to three waits in hours. [2, 3] sends the 1st 2 hours after the last message and the 2nd 3 hours after the 1st. Each wait is at least 1 hour and together they are at most 23, because WhatsApp stops free-form messages after 24. Replaces the whole schedule. They stop when the customer replies or the lead is won or lost, and the desk still skips one that is not worth sending.

| Argument | Type | Notes |
| --- | --- | --- |
| **hours** | `number[] \| null` | Hours to wait before each follow-up, in order. Null goes back to the standard timing. |

### `list_lead_stages` [read-only]

The workspace's lead pipeline in order: each stage's description (what the follow-up desk files a quiet conversation against), whether it is open or a terminal won/lost stage, and how many leads sit there now.

### `seed_default_lead_stages`

Adds the standard seven-stage pipeline (New enquiry → Qualified → Details collected → Quoted → Negotiating → Won / Lost). Only acts on a workspace with no stages at all; one that already has any is left untouched.

### `create_lead_stage`

Add a stage to the pipeline. Write the description as a test the follow-up desk can apply to a transcript — 'a site visit has been booked for a date' — not a label, because that description is the only thing it matches conversations against.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` | Short, e.g. 'Site visit booked' |
| **description** | `string` | What must be true of a conversation to belong here |
| outcome | `"open" \| "won" \| "lost"` | Default 'open' |
| after | `string` | Put it after this stage (name or id), or 'start'. Omit to add it at the end. |

### `update_lead_stage`

Rename a stage, rewrite what belongs in it, change whether it is open/won/lost, or move it. Leads already filed there stay filed there.

| Argument | Type | Notes |
| --- | --- | --- |
| **stage** | `string` | Stage name or id |
| name | `string` |  |
| description | `string` |  |
| outcome | `"open" \| "won" \| "lost"` | 'open' for a stage still in progress. 'won' and 'lost' are terminal: the follow-up desk never nudges a lead filed there. |
| after | `string` | Move it after this stage (name or id), or 'start'. |

### `reorder_lead_stages`

Set the whole pipeline order at once. Pass every stage, first to last; a missing or repeated one is refused rather than guessed at.

| Argument | Type | Notes |
| --- | --- | --- |
| **order** | `string[]` | Every stage name (or id), in the order they should run |

### `delete_lead_stage` [destructive]

Remove a stage. Leads filed there become unfiled — nothing is lost — and the follow-up desk refiles them the next time each conversation goes quiet. Cannot be undone.

| Argument | Type | Notes |
| --- | --- | --- |
| **stage** | `string` | Stage name or id |

### `list_lead_tags` [read-only]

The workspace's own labels for leads, with how many leads carry each. A tag with a description is also applied by the follow-up desk when it reviews a conversation; one without is applied by hand only.

### `create_lead_tag`

Add a label for leads — a type of enquiry, a priority, a source. Give it a description, written as a test against a transcript, if the follow-up desk should apply it on its own.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` |  |
| color | `"slate" \| "red" \| "orange" \| "amber" \| "green" \| "teal" \| "sky" \| "violet" \| "pink"` |  |
| description | `string` | When the follow-up desk should apply it. Omit for a hand-only tag. |

### `update_lead_tag`

Rename a tag, change its colour, or change when the follow-up desk applies it. Pass description '' to make it hand-only.

| Argument | Type | Notes |
| --- | --- | --- |
| **tag** | `string` | Tag name or id |
| name | `string` |  |
| color | `"slate" \| "red" \| "orange" \| "amber" \| "green" \| "teal" \| "sky" \| "violet" \| "pink"` |  |
| description | `string` |  |

### `delete_lead_tag` [destructive]

Remove a tag and take it off every lead that carries it. Cannot be undone.

| Argument | Type | Notes |
| --- | --- | --- |
| **tag** | `string` | Tag name or id |

### `set_lead_tags`

Replace one conversation's tags. Tags set this way are pinned: the follow-up desk stops changing this lead's tags. Pass an empty list to clear them.

| Argument | Type | Notes |
| --- | --- | --- |
| **conversationId** | `string` | From list_leads or list_conversations |
| **tags** | `string[]` | Tag names or ids |

### `list_leads` [read-only]

Conversations as leads: which stage each is filed at, the follow-up desk's reason, whether a person pinned it there by hand, and how many follow-ups it has been sent. Newest activity first.

| Argument | Type | Notes |
| --- | --- | --- |
| stage | `string` | Only leads at this stage (name or id), or 'unfiled' |
| limit | `integer` |  |

### `set_lead_stage`

Move one conversation to a stage by hand. It is pinned there: the follow-up desk will not refile it on its next review. Pass stage 'none' to unfile it and hand the decision back to the desk.

| Argument | Type | Notes |
| --- | --- | --- |
| **conversationId** | `string` | From list_leads or list_conversations |
| **stage** | `string` | Stage name or id, or 'none' to unfile |
| note | `string` | Why it belongs there — shown beside the lead |

## Notifications

### `get_notification_settings` [read-only]

Where alerts go out from — the WhatsApp number and the email sender — whether each is ready, and the catalogue an alert is written against: every event, the {{path}} variables each one offers, the record book fields ({{record.details.<key>}}), and teammates with a phone or email.

### `update_notification_settings`

Set where alerts go out from. WhatsApp: which channel sends (its business account is what templates sync from) and the country code put in front of numbers typed without one. Email: the sender name (shown as '<name> via Magic Agent'; empty uses the workspace name) and the Reply-to address. Omitted fields are left alone; an empty string clears one.

| Argument | Type | Notes |
| --- | --- | --- |
| whatsappChannel | `string` | Channel name or id to send from. 'default' goes back to the first live one. |
| defaultCountryCode | `string` | Digits only: '91' for India |
| fromName | `string` | Sender name shown before 'via Magic Agent' |
| replyTo | `string` | Where replies to alert emails go |

### `send_test_email`

One plain email with the saved sender name and Reply-to, to prove email alerts arrive. Reports why it did not send, if it did not.

| Argument | Type | Notes |
| --- | --- | --- |
| **to** | `string` | Email address to send it to |

### `sync_whatsapp_templates`

Pull every template from the sending number's WhatsApp business account — approved, pending and rejected. Templates are created and approved in WhatsApp Manager; this only reads them. Needs the channel's WABA ID (set it with update_channel if the sync says it is missing).

### `list_whatsapp_templates` [read-only]

The synced templates of the sending number, with their text and every blank a send has to fill — the slot keys an alert's params use. Only 'sendable' ones (approved, and of a shape an alert can fill) can be used.

| Argument | Type | Notes |
| --- | --- | --- |
| status | `"approved" \| "all"` | Default 'approved' |
| search | `string` | Matches the name or the body |

### `list_email_templates` [read-only]

The emails this workspace has written for its alerts, with the {{variables}} each uses.

### `create_email_template`

Write an email an alert can send. Subject and body take {{path}} variables from the event — {{record.person.name}}, {{record.reference}}, {{record.details.items}}, {{workspace.name}}; see get_notification_settings for each event's list. In 'html' the body is sent as written and inserted values are escaped; in 'text' line breaks are kept.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` |  |
| **subject** | `string` |  |
| **body** | `string` |  |
| format | `"text" \| "html"` | Default 'text' |

### `update_email_template`

Change an email's name, subject, body or format. Omitted fields keep their current value.

| Argument | Type | Notes |
| --- | --- | --- |
| **template** | `string` | Email template name or id |
| name | `string` |  |
| subject | `string` |  |
| body | `string` |  |
| format | `"text" \| "html"` |  |

### `delete_email_template` [destructive]

Delete an email template. Refused while an alert still sends it — point the alert elsewhere first.

| Argument | Type | Notes |
| --- | --- | --- |
| **template** | `string` | Email template name or id |

### `list_notification_alerts` [read-only]

Every alert: what it listens for, what it sends to whom, how many went out, and why the last one failed if it did. Incoming-webhook alerts carry their URL and the fields of the sample body it captured — the first call, until capture_alert_sample asks for a new one.

### `create_notification_alert`

Send a WhatsApp template or an email whenever an event happens. For WhatsApp: sync templates first, then pass whatsappTemplate and one param per blank (slot keys from list_whatsapp_templates), each filled with text and/or {{path}} variables. For email: pass emailTemplate. Record events can be narrowed to one book and one stage. An 'inbound' alert gets its own URL, returned here, for another system to POST to. Test it with test_notification_alert.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` |  |
| **event** | `"record_filed" \| "record_updated" \| "record_stage_changed" \| "escalation" \| "knowledge_gap" \| "inbound"` | record_filed / record_updated / record_stage_changed: a record book event — an order taken is record_filed on the Orders book. escalation: an agent handed a conversation to a person. knowledge_gap: an agent could not answer a question from the knowledge base. inbound: another system POSTs to the alert's own URL. |
| book | `string` | Record events only: record book name, handle or id. Omit for every book. |
| stage | `string` | Record events only, with a book: fire only at this stage (the stage moved to, for stage_changed) |
| **channel** | `"whatsapp" \| "email"` |  |
| whatsappTemplate | `string` | Synced template name |
| whatsappLanguage | `string` | Only when the template is synced in more than one language |
| params | `{ key: string, value: string }[]` | One per template blank: key is the slot from list_whatsapp_templates ('body:1', 'header:1', 'header:media', 'button:0' — a bare '1' means 'body:1'), value is text and/or {{path}} placeholders. |
| emailTemplate | `string` | Email template name or id |
| **recipients** | `string[]` | Who it goes to. Each entry is a number with country code, an email, a {{path}} placeholder, or 'customer' for the event's own customer. WhatsApp alerts take numbers, email alerts take addresses. |
| enabled | `boolean` | Default true |

### `update_notification_alert`

Change an alert. Omitted fields keep their value. Changing the template drops the old params unless new ones are passed; switching channel needs new recipients. book/stage 'any' clears the filter.

| Argument | Type | Notes |
| --- | --- | --- |
| **alert** | `string` | Alert name or id |
| name | `string` |  |
| enabled | `boolean` |  |
| event | `"record_filed" \| "record_updated" \| "record_stage_changed" \| "escalation" \| "knowledge_gap" \| "inbound"` | record_filed / record_updated / record_stage_changed: a record book event — an order taken is record_filed on the Orders book. escalation: an agent handed a conversation to a person. knowledge_gap: an agent could not answer a question from the knowledge base. inbound: another system POSTs to the alert's own URL. |
| book | `string` |  |
| stage | `string` |  |
| channel | `"whatsapp" \| "email"` |  |
| whatsappTemplate | `string` |  |
| whatsappLanguage | `string` |  |
| params | `{ key: string, value: string }[]` | Replaces the whole list |
| emailTemplate | `string` |  |
| recipients | `string[]` | Replaces the whole list |

### `delete_notification_alert` [destructive]

Stop an alert for good. Its send log is kept. To pause one instead, update_notification_alert with enabled: false.

| Argument | Type | Notes |
| --- | --- | --- |
| **alert** | `string` | Alert name or id |

### `rotate_alert_url` [destructive]

Issue a new URL for an incoming-webhook alert. The old one stops working at once, so the other system has to be updated.

| Argument | Type | Notes |
| --- | --- | --- |
| **alert** | `string` | Alert name or id |

### `capture_alert_sample`

An incoming-webhook alert maps its fields from the first body its URL received, and keeps it. This makes the next call replace it, so fields the other system has started sending can be mapped; list_notification_alerts shows them once it arrives. cancel: true stops waiting.

| Argument | Type | Notes |
| --- | --- | --- |
| **alert** | `string` | Alert name or id |
| cancel | `boolean` | Stop waiting for a new sample |

### `test_notification_alert`

Send a saved alert once, with made-up details built from the record book's own fields (or the sample an incoming webhook captured), to one number or address instead of its recipients. Reports what the provider answered. A WhatsApp test is a real, billed message.

| Argument | Type | Notes |
| --- | --- | --- |
| **alert** | `string` | Alert name or id |
| **to** | `string` | A number with country code, or an email, matching the alert's channel |

### `send_notification`

Send one saved template to one person, now, outside any alert. WhatsApp: whatsappTemplate plus a literal value per blank in params. Email: emailTemplate plus values for its {{variables}} (key is the variable's path, e.g. 'record.person.name'). WhatsApp sends are billed.

| Argument | Type | Notes |
| --- | --- | --- |
| **channel** | `"whatsapp" \| "email"` |  |
| **to** | `string` |  |
| whatsappTemplate | `string` |  |
| whatsappLanguage | `string` |  |
| params | `{ key: string, value: string }[]` | One per template blank: key is the slot from list_whatsapp_templates ('body:1', 'header:1', 'header:media', 'button:0' — a bare '1' means 'body:1'), value is text and/or {{path}} placeholders. |
| emailTemplate | `string` |  |
| values | `{ key: string, value: string }[]` | Email only: variable path to value |

### `list_notification_activity` [read-only]

What alerts actually sent, newest first — including sends that were skipped or failed, with the reason: no number on the record, a template not approved, the provider refusing it.

| Argument | Type | Notes |
| --- | --- | --- |
| alert | `string` | Only this alert's sends |
| status | `"sent" \| "not_sent" \| "all"` | Default 'all' |
| limit | `integer` |  |

## Marketing

### `get_marketing_overview` [read-only]

The marketing desk at a glance: whether it exists, the WhatsApp number it sends from, how many WhatsApp contacts it reaches, the birthday-wish settings, and how many templates can send.

### `list_marketing_templates` [read-only]

Every marketing template, with where Meta's review of it stands. Only canSend: true templates deliver; NOT_APPLIED ones need apply_marketing_template, PENDING ones are waiting on Meta, REJECTED ones carry the reason, CHANGED ones were edited after approval and need applying again.

### `draft_marketing_template`

Have the marketing desk write a template in the company's voice. Returns name and body without saving — pass them to save_marketing_template. Costs tokens against the workspace.

| Argument | Type | Notes |
| --- | --- | --- |
| **occasion** | `"festival" \| "birthday" \| "event" \| "offer" \| "general"` | 'event' is the template an event's reminders go out with: it must carry {{message}}, the line the desk writes for each reminder. |
| eventTitle | `string` | The festival or event, e.g. 'Diwali' |
| notes | `string` | Anything to say: an offer, a language, a tone. Offers are only ever repeated as given. |

### `save_marketing_template`

Create a template, or change one when `template` names it (omitted fields keep their value). Variables are written {{name}}, {{business}}, {{event}}, and for an event's reminders {{date}}, {{venue}} and {{message}}. Any other lowercase word in braces, like {{city}} or {{course_name}}, is a custom variable: give each one a value in `examples` — Meta reviews the template with it, and it is sent wherever a campaign does not fill it from the contact. Optional header — plain text, or an image or video through headerMedia — and footer (plain text, 60 characters, no variables) and up to 10 buttons: quick replies, at most 2 website links and 1 call button, labels up to 25 characters. A quick reply labelled "Stop messages" unsubscribes whoever taps it. For a carousel, pass `cards`: 2 to 10 swipeable cards under the body, each with its own image or video, text and buttons; a carousel has no header, footer or buttons outside its cards. Saving does not submit it: apply_marketing_template does. Editing the text or parts of an approved template stops it sending until the change is applied.

| Argument | Type | Notes |
| --- | --- | --- |
| template | `string` | Name or id of the template to change; omit to create |
| name | `string` |  |
| occasion | `"festival" \| "birthday" \| "event" \| "offer" \| "general"` | 'event' is the template an event's reminders go out with: it must carry {{message}}, the line the desk writes for each reminder. |
| body | `string` | Under 1,024 characters. Meta rejects a body that starts or ends with a variable, or puts two side by side. |
| examples | `{ variable: string, value: string }[]` | A realistic value for each custom variable in the body, e.g. [{variable:'city', value:'Pune'}]. Replaces the saved list. |
| category | `"marketing" \| "utility" \| "authentication"` | What Meta approves it as, and so what every send is billed at. Default marketing. |
| languageCode | `string` | Meta's code: 'en', 'hi', 'en_US'. Default 'en'. |
| metaTemplateName | `string` | Only to link a template already approved elsewhere. apply_marketing_template sets it otherwise. |
| header | `string` | A bold line above the body. Empty string removes it. |
| headerMedia | `{ type: "image" \| "video", url: string } \| null` | An image (JPG or PNG, up to 5 MB) or video (MP4, up to 16 MB) shown above the body in place of a text header. null removes it. |
| footer | `string` | A small grey line under the body. Empty string removes it. |
| buttons | `any[]` | Replaces every button; [] removes them. Each is {type:'quick_reply', text}, {type:'url', text, url} or {type:'phone', text, phone}. |
| cards | `{ media: { type: "image" \| "video", url: string }, body: string, buttons: any[] }[] \| null` | Makes it a carousel. 2 to 10 cards, each {media:{type, url}, body, buttons}: the same kind of media on every card (JPG or PNG up to 5 MB, or MP4 up to 16 MB), body up to 160 characters with no variables, and 1 or 2 buttons whose types and order match on every card (labels and links may differ). Replaces every card, so to change one, send them all, reusing the media urls list_marketing_templates returns. null turns it back into a standard template. |
| cardRatio | `"square" \| "portrait" \| "landscape"` | The shape of every card's media: square 1:1, portrait 4:5 or landscape 1.91:1. Default square. |

### `apply_marketing_template`

Submit a saved template to Meta for review, through the panel the workspace's WhatsApp number is connected through — with a realistic sample for every variable, which Meta requires. A template approved before and edited since is applied as an edit of the same Meta template. It sends only once Meta approves it: poll check_marketing_template_status. A real submission to Meta.

| Argument | Type | Notes |
| --- | --- | --- |
| **template** | `string` | Template name or id |

### `check_marketing_template_status`

Read Meta's current decision on every applied template from the panel, and record it. The platform also does this every half hour on its own.

### `delete_marketing_template` [destructive]

Delete a template here. Anything scheduled on it goes back to draft, and birthday wishes on it switch off. It is not deleted from Meta.

| Argument | Type | Notes |
| --- | --- | --- |
| **template** | `string` | Template name or id |

### `list_marketing_events` [read-only]

The business's own events — launches, workshops, sales — each with its reminders: when each sends, its status, and the line the desk wrote for it (message). Each reminder's entryId works with send_calendar_entry_now and delete_calendar_entry.

### `save_marketing_event`

Create an event, or change one when `event` names it (omitted fields keep their value; an empty string clears an optional one). Saving lays its reminders on the calendar at sendHour in the workspace's timezone, skipping any whose moment has passed, and the marketing desk writes each reminder's own line from the details straight away — read them with list_marketing_events. Reminders are scheduled only with a template that can send; without one they are drafts. Every reminder goes to every WhatsApp contact.

| Argument | Type | Notes |
| --- | --- | --- |
| event | `string` | Title or id of the event to change; omit to create |
| title | `string` |  |
| date | `string` | YYYY-MM-DD, the workspace's local date |
| startTime | `string` | HH:MM, 24-hour |
| venue | `string` |  |
| details | `string` | What is happening, for whom, what to expect — the desk writes every reminder from this |
| offer | `string` | Only ever repeated as given |
| link | `string` |  |
| template | `string` | Template name or id, or 'none'. Usually the one with occasion 'event'. |
| sendHour | `integer` | Local hour reminders go at. Default 10. |
| reminders | `"week_before" \| "three_days_before" \| "day_before" \| "on_the_day" \| "day_after"[]` | Which to send. Default three_days_before, day_before, on_the_day, day_after. |

### `set_event_reminder_message`

Replace the line the desk wrote for one of an event's reminders with your own. It goes out as the template's {{message}}: one or two sentences, no greeting or sign-off (the template has those), no line breaks.

| Argument | Type | Notes |
| --- | --- | --- |
| **event** | `string` | Event title or id |
| **reminder** | `"week_before" \| "three_days_before" \| "day_before" \| "on_the_day" \| "day_after"` |  |
| **message** | `string` |  |

### `rewrite_event_reminders`

Have the desk write the lines again from the event's details — every reminder still to go, or just one. Replaces any hand-written line. Costs tokens.

| Argument | Type | Notes |
| --- | --- | --- |
| **event** | `string` | Event title or id |
| reminder | `"week_before" \| "three_days_before" \| "day_before" \| "on_the_day" \| "day_after"` | Omit for all of them |

### `delete_marketing_event` [destructive]

Delete an event and every reminder still to go. Reminders that already went out stay on the calendar as the record of what was sent.

| Argument | Type | Notes |
| --- | --- | --- |
| **event** | `string` | Event title or id |

### `list_marketing_calendar` [read-only]

What is on the calendar between two dates (at most 62 days): greetings and event reminders with their status, contacts' birthdays, and preset festivals — marked added when already scheduled. Defaults to the next 30 days.

| Argument | Type | Notes |
| --- | --- | --- |
| from | `string` | YYYY-MM-DD, default today |
| to | `string` | YYYY-MM-DD, default 30 days on |

### `schedule_greeting`

Put a one-off greeting on the calendar — a festival, an offer, an anniversary — sent to every WhatsApp contact at sendHour in the workspace's timezone. With a template that can send it is scheduled; without one it is a draft. Pass `entry` to change one not yet sent. For an event with reminders before and after, use save_marketing_event instead.

| Argument | Type | Notes |
| --- | --- | --- |
| entry | `string` | entryId to change; omit to create |
| **title** | `string` | Fills {{event}} in the template |
| **date** | `string` | YYYY-MM-DD |
| sendHour | `integer` | Default 9 |
| template | `string` | Template name or id; omit for a draft |
| festival | `string` | A preset festival's key from list_marketing_calendar, so it is not suggested again |

### `send_calendar_entry_now`

Send a greeting or an event reminder straight away instead of at its hour — to every WhatsApp contact, as real, billed template messages. Needs a template that can send.

| Argument | Type | Notes |
| --- | --- | --- |
| **entryId** | `string` | From list_marketing_calendar or list_marketing_events |

### `send_marketing_test`

Send one greeting, event reminder or template to a single WhatsApp number, exactly as a customer would get it — to check it before everyone does. A reminder with no line yet gets one written first. A real template message, billed at its rate, but not counted as a send of the entry, so that number still gets the real one. It shows in that contact's chat when the number is a contact's; a number nobody has on file is not made a contact. Needs a template Meta has approved.

| Argument | Type | Notes |
| --- | --- | --- |
| **to** | `string` | WhatsApp number. Without a country code the workspace's default is added (+91 unless set). |
| entryId | `string` | A greeting or reminder, from list_marketing_calendar or list_marketing_events |
| template | `string` | Or a template name or id on its own, sent with sample values |

### `delete_calendar_entry` [destructive]

Take a greeting off the calendar, or skip one of an event's reminders. Not while it is sending.

| Argument | Type | Notes |
| --- | --- | --- |
| **entryId** | `string` | From list_marketing_calendar or list_marketing_events |

### `update_birthday_wishes`

Switch the standing birthday wish on or off, and set the template and the local hour it goes at. Every WhatsApp contact whose birthday is today gets it once. Omitted fields keep their value.

| Argument | Type | Notes |
| --- | --- | --- |
| enabled | `boolean` |  |
| template | `string` | Template name or id — needed to switch on |
| hour | `integer` |  |

### `add_marketing_contacts`

Add WhatsApp contacts — one, or a whole imported list: to import a CSV, read it and pass its rows here. Stored the way an inbound message would store them, so a reply lands on the same contact and shows in the inbox. Someone already on file is not duplicated; their empty name, birthday, email or company are filled in. Numbers that are not valid WhatsApp numbers come back in `invalid`.

| Argument | Type | Notes |
| --- | --- | --- |
| **contacts** | `{ phone: string, name?: string, birthday?: string, email?: string, company?: string }[]` |  |
| countryCode | `string` | Put in front of numbers written without one. Default 91 (India). |
| **consent** | `true` | Confirms these people agreed to get WhatsApp messages from the business. Messaging people who did not gets the number reported and restricted. |

### `export_contacts` [read-only]

Every WhatsApp contact, as the same CSV the dashboard imports (name, phone, birthday, email, company) or as JSON rows.

| Argument | Type | Notes |
| --- | --- | --- |
| format | `"csv" \| "json"` | Default csv |

## Social (Instagram and Facebook)

### `list_instagram_rules` [read-only]

The comment rules on the workspace's Instagram accounts and Facebook Pages, with how often each fired, and the last 7 days' totals (comments, public replies, DMs, moderated, story mentions). Also says whether each account allows comment management — one connected before it was added must be reconnected from the app.

### `list_instagram_posts` [read-only]

The account's most recent posts, newest first, with the id a comment rule targets, caption, type, when it was posted and its link. Call this whenever someone means a post by description — 'my latest post', 'the reel about the offer' — and never guess a post id.

| Argument | Type | Notes |
| --- | --- | --- |
| account | `string` | The Instagram @username, the Facebook Page name, or the channel id. Omit when the workspace has one such account. |

### `save_instagram_rule`

When a comment on an Instagram account or Facebook Page matches, reply publicly under it, send the commenter one private message (an Instagram DM or a Messenger message), or both. A comment fires one rule: keyword rules before 'any', and rules for chosen posts before rules for every post. {{username}} in a reply or DM becomes the commenter's @handle on Instagram, or their first name on Facebook. Whatever they write back is answered by the account's agent. Pass `rule` to update an existing one; omitted fields keep their stored value.

| Argument | Type | Notes |
| --- | --- | --- |
| account | `string` | The Instagram @username, the Facebook Page name, or the channel id. Omit when the workspace has one such account. |
| rule | `string` | Id or name of the rule to update. Omit to create. |
| name | `string` |  |
| enabled | `boolean` |  |
| match | `"any" \| "keywords"` |  |
| keywords | `string[]` | Whole words, any case |
| postIds | `string[]` | Instagram media ids or Facebook post ids to limit the rule to, from list_instagram_posts. Empty means every post. |
| publicReply | `{ mode: "off" \| "fixed" \| "ai", variants?: string[] }` |  |
| dm | `{ text: string, buttonTitle?: string, buttonUrl?: string } \| null` | null turns the DM off |
| oncePerUser | `boolean` | Answer each person's first matching comment only |

### `delete_instagram_rule` [destructive]

Removes a comment rule. Its past activity stays in the log.

| Argument | Type | Notes |
| --- | --- | --- |
| **rule** | `string` | Id or name of the rule |

### `get_instagram_settings` [read-only]

An Instagram account's or Facebook Page's comment moderation (hide or delete links, blocked words, AI screening). For Instagram, also its reply to story mentions and its ice breaker questions.

| Argument | Type | Notes |
| --- | --- | --- |
| account | `string` | The Instagram @username, the Facebook Page name, or the channel id. Omit when the workspace has one such account. |

### `update_instagram_settings`

Change any of: comment moderation (Instagram or Facebook), and, for Instagram only, the DM sent to people who mention the account in their story ({{username}} becomes their handle), and up to four ice breaker questions shown to someone opening a DM for the first time. Sections left out keep their stored value; moderation and storyMention are merged with what is stored.

| Argument | Type | Notes |
| --- | --- | --- |
| account | `string` | The Instagram @username, the Facebook Page name, or the channel id. Omit when the workspace has one such account. |
| moderation | `{ enabled?: boolean, action?: "hide" \| "delete", blockLinks?: boolean, blockedWords?: string[], screenWithAi?: boolean }` |  |
| storyMention | `{ enabled?: boolean, message?: string }` |  |
| iceBreakers | `string[]` | Questions, up to 80 characters each. [] removes them. |

### `list_instagram_activity` [read-only]

The latest Instagram and Facebook comments and story mentions the automations saw, newest first: who, what they wrote, which rule fired, and what was done — replied, DM sent, hidden or deleted — or why nothing was.

| Argument | Type | Notes |
| --- | --- | --- |
| limit | `integer` | Default 25 |

## Platform administration (admin sign-in only)

### `create_workspace`

Onboard a new company. This is the first step for a new customer: the workspace holds its own agents, catalogue, knowledge and channels, and nothing is shared with any other workspace. Fill in description, industry and facts properly — they reach every agent's system prompt, so a well-described workspace produces better agents before any of them is configured. Follow with create_user to give the owner an email login, or issue_workspace_password for a login under the workspace slug.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` | The company name. The slug is derived from it. |
| ownerName | `string` | Who runs the company, as they want to be addressed. Agents greet this name when they speak to the operator. |
| tagline | `string` |  |
| description | `string` | What the company does, in the words an agent should use |
| industry | `string` |  |
| website | `string` |  |
| supportEmail | `string` |  |
| supportPhone | `string` |  |
| address | `string` |  |
| locale | `string` | Default en-GB |
| timezone | `string` | Default Europe/London |
| currency | `string` | Default GBP |
| webhookUrl | `string` |  |
| facts | `{ key: string, value: string }[]` | Company facts every agent may state — hours, delivery areas |

### `issue_workspace_password`

Generate the company's own login for a workspace and return it. The password is shown exactly once and only ever stored hashed, so pass it on immediately — there is no way to read it again, only to issue a new one. Doing this revokes every live session for that workspace and requires the company to change the password on first sign-in. The username is the workspace slug.

### `create_user`

Add a customer's own login, as on the Users page of the admin console. The person signs in with their email and password and owns every workspace listed, switching between them from the sidebar. The workspaces must already exist — create_workspace first for a new company. Leave password out to have a strong one generated; it is returned once and only its hash is kept, so pass it on immediately. No email is sent to the person. Fails if the email already has a login — check with list_users.

| Argument | Type | Notes |
| --- | --- | --- |
| **email** | `string` | The email they sign in with |
| name | `string` | The person's name |
| **workspaces** | `string[]` | Slugs of the workspaces they own. Required — no default. |
| password | `string` | At least 12 characters. Omit to generate one. |

### `list_users` [read-only]

Customers' own logins, newest first: email, name, the workspaces each one owns, whether two-factor is on, whether they have a passkey, and when and on what (web, iOS or Android) they last signed in. A platform team member without full access sees only the users they created. Company logins issued with issue_workspace_password are separate — see workspace_access_report.

| Argument | Type | Notes |
| --- | --- | --- |
| search | `string` | Match part of an email or name |

### `set_workspace_access`

Revoke a company's ability to sign in, or restore it. Revoking drops its live sessions immediately and locks it out on the very next request, without touching any data — its agents keep answering customers. Use it to suspend an account rather than delete_workspace.

| Argument | Type | Notes |
| --- | --- | --- |
| **status** | `"active" \| "revoked"` |  |

### `set_workspace_status`

Archive a workspace or bring it back. Archiving blocks the company's sign-in and marks the workspace inactive, while keeping every record. Reversible, and the right move when a customer leaves — delete_workspace is not.

| Argument | Type | Notes |
| --- | --- | --- |
| **status** | `"active" \| "archived"` |  |

### `delete_workspace` [destructive]

Permanently delete a workspace and everything in it: agents, catalogue, knowledge base and its embeddings, uploaded files, channels, custom tools, contacts, conversations and orders. There is no undo and no export. Prefer set_workspace_status 'archived', which keeps the records. Requires the workspace's exact name as confirmation.

| Argument | Type | Notes |
| --- | --- | --- |
| **confirmName** | `string` | The workspace's exact name, as a deliberate confirmation that this is the right one. |

### `workspace_access_report` [read-only]

Across every workspace: whether a password has been issued, whether it is active or revoked, whether the company has changed it yet, and when it last signed in. The quickest way to find a customer who was set up but never handed their login.

### `platform_usage` [read-only]

Platform-wide model spend, broken down by workspace, with the previous period for comparison. Admin-only; use usage_summary for one workspace.

| Argument | Type | Notes |
| --- | --- | --- |
| days | `integer` | Default 30 |

### `broadcast_platform_notification`

Tell workspace owners about something platform-wide — a product update, a new feature, an offer or a service notice — by app push (also lands in the mobile app's bell), email and SMS. Each person gets one copy per channel however many workspaces they own; archived workspaces are never included. Offers carry an unsubscribe link and skip anyone who used it. Without sendAt it goes out immediately; with sendAt it is scheduled. Set draft to true to only save it for review in the admin console under Notifications. Confirm the audience and wording with the operator before sending — a sent notification cannot be recalled.

| Argument | Type | Notes |
| --- | --- | --- |
| **title** | `string` | Push title and email heading, ideally under 65 characters |
| **message** | `string` | The message. Shown on the lock screen and used for email and SMS unless overridden |
| **category** | `"update" \| "feature" \| "offer" \| "notice"` |  |
| **channels** | `"push" \| "email" \| "sms"[]` | Which channels to send on |
| audience | `"all" \| "stages" \| "workspaces"` | Default all active workspaces |
| stages | `"account_setup" \| "development" \| "testing" \| "feedback" \| "live" \| "custom"[]` | With audience stages |
| workspaces | `string[]` | Workspace slugs, with audience workspaces |
| emailSubject | `string` |  |
| emailBody | `string` | A longer email version; blank lines start paragraphs |
| emailHtml | `string` | The email body as HTML instead of emailBody; placed inside the branded layout, scripts and forms removed |
| smsText | `string` | Must fit the registered DLT template |
| link | `string` | https link for the button and push tap |
| linkLabel | `string` |  |
| sendAt | `string` | ISO date-time to schedule instead of sending now |
| draft | `boolean` |  |

### `list_platform_notifications` [read-only]

The notifications sent, scheduled or drafted for customers, newest first, with how many were sent and failed on each channel.

| Argument | Type | Notes |
| --- | --- | --- |
| limit | `integer` | Default 20 |

## Flows (platform team)

### `list_flows` [read-only]

The workspace's button flows: name, whether each is on, how many steps it has and what starts it. Platform team only.

### `get_flow` [read-only]

One flow in full: its steps, the connections between them, triggers and the offer-to-continue settings. Read it before update_flow. Platform team only.

| Argument | Type | Notes |
| --- | --- | --- |
| **flow** | `string` | Flow name or id |

### `create_flow`

Create a button flow, optionally with its whole graph. A flow needs exactly one 'start' step, connected to the first step; every message button needs an edge leaving through its option id; conditions leave through 'yes' and 'no'. Steps without x/y are laid out left to right. It is created off; pass activate to turn it on once it has nothing left to fix. Platform team only.

| Argument | Type | Notes |
| --- | --- | --- |
| **name** | `string` |  |
| description | `string` | Notes for the team |
| nodes | `{ id: string, type: "start" \| "message" \| "ask" \| "condition" \| "action" \| "ai" \| "human" \| "flow" \| "end", label?: string, text?: string, header?: string, footer?: string, options?: { id: string, title: string, description?: string }[], listButton?: string, linkUrl?: string, linkText?: string, field?: string, validate?: "text" \| "number" \| "email" \| "phone" \| "date", condition?: { kind: "field" \| "tag" \| "hours" \| "channel", field?: string, op?: "is_set" \| "not_set" \| "equals" \| "contains", value?: string, days?: integer[], from?: string, to?: string }, action?: "tag" \| "field" \| "record", tag?: string, value?: string, recordBook?: string, values?: { key: string, value: string }[], agent?: string, note?: string, department?: "sales" \| "support" \| "accounts" \| "other", goToFlow?: string, x?: number, y?: number }[]` | Omit for a starter flow: Start → one welcome message |
| edges | `{ source: string, handle?: string, target: string }[]` |  |
| triggers | `{ keywords?: string[], intent?: string, onGreeting?: boolean, aiCanStart?: boolean, ads?: "none" \| "any" \| "listed", adIds?: string[] }` |  |
| resume | `{ enabled: boolean, text?: string, yes?: string, no?: string }` |  |
| activate | `boolean` |  |

### `update_flow`

Change a flow. Anything omitted is kept. Passing nodes replaces every step, and passing edges replaces every connection, so send the whole graph from get_flow with your changes. Triggers merge field by field. A flow that is on must stay free of issues. Platform team only.

| Argument | Type | Notes |
| --- | --- | --- |
| **flow** | `string` | Flow name or id |
| name | `string` |  |
| description | `string` |  |
| nodes | `{ id: string, type: "start" \| "message" \| "ask" \| "condition" \| "action" \| "ai" \| "human" \| "flow" \| "end", label?: string, text?: string, header?: string, footer?: string, options?: { id: string, title: string, description?: string }[], listButton?: string, linkUrl?: string, linkText?: string, field?: string, validate?: "text" \| "number" \| "email" \| "phone" \| "date", condition?: { kind: "field" \| "tag" \| "hours" \| "channel", field?: string, op?: "is_set" \| "not_set" \| "equals" \| "contains", value?: string, days?: integer[], from?: string, to?: string }, action?: "tag" \| "field" \| "record", tag?: string, value?: string, recordBook?: string, values?: { key: string, value: string }[], agent?: string, note?: string, department?: "sales" \| "support" \| "accounts" \| "other", goToFlow?: string, x?: number, y?: number }[]` |  |
| edges | `{ source: string, handle?: string, target: string }[]` |  |
| triggers | `{ keywords?: string[], intent?: string, onGreeting?: boolean, aiCanStart?: boolean, ads?: "none" \| "any" \| "listed", adIds?: string[] }` |  |
| resume | `{ enabled: boolean, text?: string, yes?: string, no?: string }` |  |

### `set_flow_status`

Turn a flow on ('active') or off ('paused'). It cannot be turned on while it has issues — get_flow and update_flow show them. Platform team only.

| Argument | Type | Notes |
| --- | --- | --- |
| **flow** | `string` | Flow name or id |
| **status** | `"active" \| "paused" \| "draft"` |  |

### `duplicate_flow`

Copy a flow as a new draft, without its attachments. Platform team only.

| Argument | Type | Notes |
| --- | --- | --- |
| **flow** | `string` | Flow name or id |

### `delete_flow` [destructive]

Delete a flow and its attachments. Customers part-way through it are answered by the AI from their next message. Cannot be undone — set_flow_status 'paused' keeps it. Platform team only.

| Argument | Type | Notes |
| --- | --- | --- |
| **flow** | `string` | Flow name or id |
