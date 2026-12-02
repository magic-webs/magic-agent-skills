---
name: magic-agent-instagram
description: Instagram and Facebook Page automation in Magic Agent through the MCP server — comment rules that publicly reply and/or DM commenters ("comment PRICE and we'll DM you"), targeting specific posts with list_instagram_posts, comment moderation (hide or delete links, blocked words, AI screening), story-mention replies, ice breakers, and the activity log. Use for comment-to-DM campaigns, auto-replies on a post or reel, hiding spam comments, or checking why a comment was not answered.
---

# Instagram and Facebook automations

Load the `magic-agent` skill first for the platform model.

Accounts are connected from the console's Channels page, not via MCP. `list_instagram_rules` shows each connected account, whether it allows comment management (`canManageComments: false` → the user must reconnect it from the app), every rule's hit count and the last 7 days' totals.

When the workspace has more than one Instagram account or Facebook Page, pass `account` (@username, Page name or channel id) on every call.

## Comment rules

A matching comment gets a public reply under it, one private message (Instagram DM / Messenger), or both. Whatever the person writes back is answered by the account's agent and lands in the inbox.

### Targeting a post

When the user describes a post ("my latest reel", "the post about the offer"), call `list_instagram_posts` and pick by caption/date. **Never guess a post id or reuse one from an older rule.** If it's unclear, show the candidates and ask.

### Create — `save_instagram_rule`

```json
{
  "name": "PRICE on launch reel",
  "match": "keywords",
  "keywords": ["price", "cost"],
  "postIds": ["<id from list_instagram_posts>"],
  "publicReply": { "mode": "fixed", "variants": ["Sent you a DM, {{username}}!", "Check your DMs {{username}} 📩"] },
  "dm": { "text": "Hi {{username}}, here are the prices…", "buttonTitle": "See plans", "buttonUrl": "https://…" },
  "oncePerUser": true
}
```

- `match`: `keywords` (whole words, any case) or `any`.
- `postIds: []` / omitted = every post.
- `publicReply.mode`: `off`, `fixed` (rotates `variants`), or `ai`.
- `dm: null` turns the DM off.
- `{{username}}` = @handle on Instagram, first name on Facebook.
- One comment fires one rule: keyword rules beat `any`; post-specific beats every-post.

Update by passing `rule` (omitted fields kept). `delete_instagram_rule` keeps past activity.

## Settings

`get_instagram_settings` / `update_instagram_settings` (sections merged with stored):

- `moderation: { enabled, action: "hide"|"delete", blockLinks, blockedWords, screenWithAi }` — runs before any rule. Prefer `hide` unless the user wants deletion.
- `storyMention: { enabled, message }` — Instagram only; DM to people who mention the account in a story.
- `iceBreakers: [...]` — up to 4 questions (≤ 80 chars) shown on a first DM; `[]` removes.

## Checking it works

`list_instagram_activity limit?` shows recent comments and mentions: who, what they wrote, which rule fired, and what happened — replied, DM sent, hidden, deleted — or why nothing did. Use it after a user says "it didn't reply".
