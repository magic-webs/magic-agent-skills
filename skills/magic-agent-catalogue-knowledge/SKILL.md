---
name: magic-agent-catalogue-knowledge
description: Managing what Magic Agent agents know and sell through the MCP server — catalogue products, services and brochures (create_product, update_product, import_products, draft_catalogue), file and image uploads (create_upload_url), the knowledge base (add_knowledge, upload_knowledge_file) and fixing knowledge gaps and wrong answers (list_knowledge_gaps, answer_knowledge_gap, mark_answer_wrong). Use when adding products or prices, importing a price list or CSV, uploading a brochure or PDF, teaching agents a policy or FAQ, or when an agent could not answer or answered wrongly.
---

# Catalogue and knowledge

Load the `magic-agent` skill first for the platform model.

## Catalogue rules agents follow

- Agents refuse to discuss anything not in the catalogue.
- They quote only a stored `price`. No price → they take the enquiry and the team quotes. That is a valid choice, not a gap.
- `requirementFields` are the questions an agent must ask before it can file an order for that item — they are what turn a chat into a complete enquiry.
- `attributes` are extra statable facts (lead time, minimum order). `notes` are internal and never shown.
- `kind`: `product` or `service` to sell; `brochure` or `other` for a document agents **send** (price list, menu, spec sheet).

## Adding entries

- One item: `create_product` with `name`, `description`, `category`, `price`+`unit` (or none), `requirementFields`.
- Many items (from a spreadsheet or CSV the user gives): read it, map columns, call `import_products`. It matches by name, so re-running updates instead of duplicating. Files are not imported — attach them afterwards.
- Starter set: `draft_catalogue brief: "…"` (costs tokens). Review with `list_products` and correct prices with the user.

`requirementFields` example:

```json
[
  { "key": "quantity", "label": "How many do you need?", "type": "number", "required": true },
  { "key": "size", "label": "Which size?", "type": "select", "required": true, "options": ["A4", "A3", "A2"] },
  { "key": "delivery_date", "label": "When do you need it by?", "type": "date", "required": false }
]
```

## Updating

`update_product` leaves omitted fields alone; arrays replace (except files and images). Specifics:

- Remove a price: `clearPrice: true` (there is no "none" price value).
- Images: `addImages` appends; `imageUrls` replaces the linked list. The first image is the thumbnail.
- Files: `addFiles`, `removeFiles: ["filename.pdf"]`.
- Retire: `status: "archived"` — prefer this to `delete_product`, which also deletes uploads.

## Files and images

Each file is one of:

- `url` — a public address; it is downloaded and stored.
- `contentBase64` + `filename` — only for a few KB.
- `fileKey` + `filename` — for anything bigger or a file the user attached:
  1. `create_upload_url destination: "catalogue" | "knowledge", filename`
  2. Run the returned `curl` (PUT the bytes) within 15 minutes. The upload host must be reachable from where you run it.
  3. Pass `{ fileKey, filename }` to the tool named in `useWith`.

Up to 25 MB per file. Catalogue tools check the upload arrived and change nothing if it didn't.

## Knowledge base

| Content | Tool |
| --- | --- |
| Policy, prose, spec text | `add_knowledge kind: "text"` |
| Question/answer pairs | `add_knowledge kind: "faq"` |
| Web page | Fetch it yourself, keep readable content (no nav/footer/scripts), `add_knowledge kind: "text"` with the page address in `url` |
| PDF, .txt, .md, .csv, .json, .html | `upload_knowledge_file` (url / fileKey / contentBase64) |
| Scanned image-only PDF | No extractable text — transcribe and use `add_knowledge` |

- Omit `agent` to share with every agent; set it to make a source private to one.
- Embedding is async: poll `list_knowledge` until `ready` before testing. `failed` usually means the upload never arrived.
- `delete_knowledge` removes it from retrieval immediately.
- Put prices in the catalogue, not knowledge: agents only quote catalogue prices.

## Knowledge gaps and wrong answers

1. `list_knowledge_gaps` (open by default) — `unanswered` questions grouped with `askCount`, and `wrong_answer` replies the team flagged. Work most-asked first.
2. Get the real answer **from the user**. Never write one yourself.
3. `answer_knowledge_gap gap: "<id or question>", answer: "…"` — saved as an FAQ every agent uses (or one, with `agent`).
4. Spam or out-of-scope: `dismiss_knowledge_gap` (later repeats stay dismissed).

To flag a specific bad reply: find its message id with `read_conversation`, then `mark_answer_wrong message: "<id>", note, correctAnswer`. Corrections override any source that disagrees.

Verify with `chat_with_agent` asking the same question.
