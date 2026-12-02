---
name: magic-agent-alerts
description: Setting up Magic Agent notification alerts through the MCP server — WhatsApp template or email messages sent automatically when a record or order is filed, updated or changes stage, an agent escalates, a knowledge gap appears, or another system POSTs to an incoming-webhook URL. Covers sync_whatsapp_templates, list_whatsapp_templates, email templates, {{path}} placeholders, create_notification_alert, test_notification_alert, send_notification and diagnosing sends with list_notification_activity. Use for "notify me / the customer / the team when…", order confirmation messages, or an alert that did not arrive.
---

# Alerts

Load the `magic-agent` skill first for the platform model.

An alert = **event** (+ optional book/stage filter) → **channel** (WhatsApp template or email) → **recipients**, with blanks filled from the event's payload by `{{path}}` placeholders.

## 1. Check the senders

`get_notification_settings` returns:
- whether the WhatsApp sender and email sender are ready,
- **every event and the `{{path}}` variables it offers**, record-book fields (`{{record.details.<key>}}`), and teammates with a phone or email.

Fix senders with `update_notification_settings`: `whatsappChannel`, `defaultCountryCode` (digits, `91`), `fromName` (shown as "<name> via Magic Agent"), `replyTo`. Prove email works with `send_test_email to`.

## 2a. WhatsApp: use an approved template

WhatsApp alerts reach people outside the 24-hour window, so they can only send **Meta-approved templates**, created in WhatsApp Manager (or via the marketing desk, see `magic-agent-marketing`).

1. `sync_whatsapp_templates` — needs the channel's WABA ID; if missing, `update_channel channel, wabaId`.
2. `list_whatsapp_templates` — only `sendable` ones work. Note each blank's slot key: `body:1`, `body:2`, `header:1`, `header:media`, `button:0` (a bare `1` means `body:1`).

## 2b. Email: write a template

`create_email_template name, subject, body, format: "text"|"html"` with `{{record.person.name}}`, `{{record.reference}}`, `{{record.details.items}}`, `{{workspace.name}}` etc. In `html`, inserted values are escaped.

## 3. Create the alert

```json
{
  "name": "Order confirmation to customer",
  "event": "record_filed",
  "book": "Orders",
  "channel": "whatsapp",
  "whatsappTemplate": "order_confirmation",
  "params": [
    { "key": "body:1", "value": "{{record.person.name}}" },
    { "key": "body:2", "value": "{{record.reference}}" }
  ],
  "recipients": ["customer"]
}
```

- Events: `record_filed` (an order taken is this, on Orders), `record_updated`, `record_stage_changed` (+ `stage` = stage moved to), `escalation`, `knowledge_gap`, `inbound`.
- Recipients: numbers with country code, emails, `{{path}}` placeholders, or `customer`. WhatsApp alerts take numbers; email alerts take addresses.
- Provide one param per template blank — use only variables the event offers.
- `inbound`: the response includes the alert's own URL for another system to POST to. Its fields are mapped from the first body received; `capture_alert_sample` takes a fresh sample. `rotate_alert_url` replaces a leaked URL.

## 4. Test and confirm

`test_notification_alert alert, to` sends once with made-up details to one number/address. **A WhatsApp test is a real, billed message** — confirm the number with the user.

## Changing and diagnosing

- `update_notification_alert`: changing the template drops old params unless new ones are passed; switching channel needs new recipients; `book`/`stage: "any"` clears the filter; `enabled: false` pauses.
- `list_notification_alerts` shows counts and the last failure reason.
- `list_notification_activity alert?, status: "not_sent"` explains skipped/failed sends: no number on the record, template not approved, provider refused.
- `delete_email_template` is refused while an alert uses it.

## One-off sends

`send_notification channel, to, whatsappTemplate + params` (literal values) or `emailTemplate + values` sends one message now, outside any alert. Billed on WhatsApp; confirm first.
