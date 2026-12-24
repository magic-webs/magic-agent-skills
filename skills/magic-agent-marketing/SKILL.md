---
name: magic-agent-marketing
description: Running the Magic Agent marketing desk through the MCP server — WhatsApp marketing templates and Meta approval (draft_marketing_template, save_marketing_template, apply_marketing_template, check_marketing_template_status), festival and one-off greetings (schedule_greeting), the business's own events with automatic reminders (save_marketing_event), birthday wishes, test sends, the marketing calendar, and importing or exporting WhatsApp contacts. Use for Diwali or festival wishes, offers, event or launch reminders, birthday messages, "send a WhatsApp to all my customers", or a contact CSV import.
---

# Marketing desk

Load the `magic-agent` skill first for the platform model.

Every send goes to **every WhatsApp contact** as a Meta-approved template, and is billed per message. Each message is written into the contact's conversation, so replies continue in the inbox.

`get_marketing_overview` first: whether the desk exists, the sending number, contact count, birthday settings, sendable template count.

## The order that always works

1. **Template** — `draft_marketing_template occasion, eventTitle?, notes?` (writes name+body, does not save, costs tokens) → `save_marketing_template`.
2. **Submit** — `apply_marketing_template template` (a real submission to Meta; needs the channel's WABA ID).
3. **Wait** — `check_marketing_template_status` (also runs every 30 min) until `list_marketing_templates` shows `canSend: true`. Minutes to a day.
4. **Test** — `send_marketing_test to, template | entryId` to the user's own number.
5. **Schedule** — `schedule_greeting`, `save_marketing_event` or `update_birthday_wishes`.

Without a sendable template, greetings and reminders are saved as **drafts** and do not go out.

## Templates

`save_marketing_template` (pass `template` to edit; omitted fields keep their value):

- `occasion`: `festival` | `birthday` | `event` | `offer` | `general`. An `event` template must contain `{{message}}`.
- Built-in variables: `{{name}}`, `{{business}}`, `{{event}}`; for event reminders `{{date}}`, `{{venue}}`, `{{message}}`.
- Any other lowercase `{{word}}` is custom — give it a realistic value in `examples` (Meta reviews with it).
- Body < 1,024 chars. Meta rejects a body that **starts or ends with a variable** or has **two variables side by side**.
- Optional `header` (text) or `headerMedia` (image ≤ 5 MB JPG/PNG or video ≤ 16 MB MP4), `footer` (≤ 60 chars, no variables), up to 10 `buttons`: `quick_reply`, ≤ 2 `url`, ≤ 1 `phone`, labels ≤ 25 chars. A quick reply labelled "Stop messages" unsubscribes the tapper.
- Carousel: pass `cards`, 2–10 of `{media: {type, url}, body, buttons}`. Every card needs the same kind of media (public `url`), text ≤ 160 chars with no variables, and 1–2 buttons of the same types in the same order. No `header`, `footer` or outer `buttons`. `cards` replaces them all, so to change one send every card, reusing the media urls from `list_marketing_templates`; `cards: null` makes it a standard template again. `cardRatio`: `square` | `portrait` | `landscape`.
- `category` defaults to `marketing` (billing rate follows it).

Status in `list_marketing_templates`: `NOT_APPLIED` → apply; `PENDING` → wait; `REJECTED` → read the reason, fix, re-apply; `CHANGED` → edited after approval, stops sending until re-applied.

`delete_marketing_template` only deletes it here; scheduled entries on it go back to draft.

## Greetings (one day, one message)

`list_marketing_calendar from?, to?` shows the next 30 days (max 62): scheduled entries, contacts' birthdays, preset festivals (marked `added` if already scheduled).

`schedule_greeting title, date: "YYYY-MM-DD", sendHour?: 9, template, festival?: "<preset key>"`. `title` fills `{{event}}`. Pass `entry` to change one not yet sent.

## Events (reminders before, on and after)

For a launch, workshop, open house or sale:

`save_marketing_event title, date, startTime?, venue?, details, offer?, link?, template, sendHour?: 10, reminders?`

- `reminders` default: `three_days_before`, `day_before`, `on_the_day`, `day_after` (also `week_before`).
- The desk writes each reminder's line from `details` immediately; `offer` is only repeated as given.
- `list_marketing_events` shows each reminder's time, status, line and `entryId`.
- Edit a line: `set_event_reminder_message event, reminder, message` (1–2 sentences, no greeting/sign-off, no line breaks). Regenerate: `rewrite_event_reminders` (costs tokens).
- Skip one: `delete_calendar_entry entryId`. Delete the event: `delete_marketing_event` (sent ones stay as history).

## Birthdays

`update_birthday_wishes enabled: true, template, hour`. Contacts need a `birthday` on file.

## Sending now

`send_calendar_entry_now entryId` sends to every contact immediately — **confirm with the user first**; it cannot be recalled.

## Contacts

- `add_marketing_contacts contacts: [{ phone, name?, birthday?, email?, company? }], countryCode?: "91", consent: true`. To import a CSV, read it and pass its rows. Only pass `consent: true` when the user confirms these people agreed to WhatsApp messages — messaging people who didn't gets the number restricted. Existing contacts are not duplicated; invalid numbers come back in `invalid`.
- `export_contacts format: "csv"|"json"` — same CSV shape the dashboard imports.
