---
name: magic-agent-records-leads
description: What Magic Agent conversations collect and where each customer has got to, through the MCP server — record books (orders, site visits, appointments, memberships) and their fields, stages, webhooks and inbound URLs; orders and Razorpay payment links; the lead pipeline the follow-up desk files into (lead stages and tags, set_lead_stage). Use when the business wants agents to collect or book something, send records to another system (Zapier, CRM), take payment, or change or read the sales pipeline.
---

# Records, payments and leads

Load the `magic-agent` skill first for the platform model.

## Record books

A record book defines something agents collect. Each one gives the agents switched on for it `file_<handle>`, `find_<handle>` (if `allowLookup`) and `update_<handle>` (if `allowUpdate`).

- Every workspace has **Orders** (handle `order`) for things sold out of the catalogue. Edit its fields and stages like any other book.
- A membership, site visit, callback, or a quotation for work not in the catalogue each get **their own book** — not Orders.
- Appointments at set times usually want **native appointments** instead of a book: `save_booking_settings` (opening hours, slot length, bookings per slot, reminders), then `appointments` in the agent's `builtinTools` gives it `find_free_slots`, `book_appointment`, `list_my_appointments`, `reschedule_appointment` and `cancel_appointment`. Reminders go to the customer before each one. `list_appointments` and `set_appointment_status` work the list. Use a book only when the business confirms each request by hand.

### Create one

1. `list_record_books` — check it doesn't exist.
2. `create_record_book`:
   - `name` singular ("Site visit" → `file_site_visit`). The handle is fixed at creation; renaming later does not rename tools.
   - `purpose`: model-facing "file one of these when…" — this decides when the tool is called.
   - `fields`: every `required` one must be answered before filing; agents go back and ask rather than invent.
   - `stages`: e.g. `["Requested", "Confirmed", "Attended", "Cancelled"]`; the first is where new ones start. Omit for one-off events.
   - `referencePrefix` (`SV` → `SV-H4K82Q`) or `referenceStyle: "serial"`.
3. `update_record_book status: "active"` (drafts collect nothing).
4. `update_agent records: [...existing, "Site visit"]` on each agent that should file it.
5. Test with `chat_with_agent` via the front desk, then `list_records book: "Site visit"`.

`update_record_book` `fields`/`stages` replace the whole list. `archived` keeps records readable and stops new ones; `delete_record_book` deletes every record — avoid.

### Sending records elsewhere

- **Outbound**: `create_record_webhook book, name, url, events: ["filed","updated","stage_changed"], secret?, headers?`. With a secret, deliveries carry `X-Magic-Signature: sha256=<HMAC of body>`. Then `test_record_webhook` sends a realistic `test: true` record and reports the response. `list_record_webhooks` shows last delivery status. The workspace `webhookUrl` already receives every event.
- **Inbound**: `set_record_inbound_url book, enabled: true, mapping?` returns a URL another system POSTs JSON/form data to; each call files a record. Unmapped keys match field keys/labels; `name/phone/email/company` fill the person. `rotate_record_inbound_url` if it leaks (old URL dies immediately).

### Orders

`list_orders` returns the Orders book in the legacy shape (`orderNumber`, `status`); `list_records book: "Orders"` shows every field.

## Payments (Razorpay)

Keys are connected in the console's Integrations page — never via MCP. `get_payment_settings` shows whether it is connected and live/test.

- `create_payment_link description, reference: "ORD-0012"` — with a reference that has a total, `amount` can be omitted. Amounts are in rupees.
- A paid link moves its record to the paid stage (Confirmed by default), notes it in the conversation, and fires the record's alerts.
- `list_payment_links status?` to check what's open/paid/expired.
- Agents get `create_payment_link` / `check_payment_status` when switched on for them.

## Lead pipeline

Every conversation is a lead. The follow-up desk reads it about an hour after it goes quiet, files it at the stage whose **description** matches the transcript, and sends at most a couple of nudges while the stage is `open`. Won/lost stages are never nudged.

- `set_follow_up_timing hours: [2, 3]` sends the 1st follow-up 2 hours after the last message and the 2nd 3 hours after the 1st. One to three waits, each at least 1 hour, 23 in total. `hours: null` goes back to the standard timing; `get_follow_up_timing` reads it.
- Empty pipeline: `seed_default_lead_stages`.
- `create_lead_stage name, description, outcome: "open"|"won"|"lost", after: "<stage>"|"start"`.
- Descriptions are **tests**, not labels: "A site visit has been booked for a specific date" — not "Site visit".
- Always keep at least one `won` and one `lost` stage, or customers who bought keep being chased.
- `update_lead_stage` (rename, re-describe, move with `after`); `reorder_lead_stages order: [every stage]` (missing or repeated names are refused).
- `delete_lead_stage` unfiles its leads; the desk refiles them later.

Reading and filing:

- `list_leads stage?: "<name>" | "unfiled"` — shows the desk's reason, pins and follow-up count.
- `set_lead_stage conversationId, stage, note` pins the lead; the desk stops refiling it. `stage: "none"` hands it back.

### Tags

- `create_lead_tag name, color, description?`. With a `description` (written as a transcript test) the desk applies it automatically; without, it is hand-only.
- `set_lead_tags conversationId, tags: [...]` replaces and pins that lead's tags; `[]` clears.
- `update_lead_tag description: ""` makes a tag hand-only. `delete_lead_tag` removes it from every lead.
