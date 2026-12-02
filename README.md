# Magic Agent skills

Agent Skills that teach an AI assistant to operate a Magic Agent workspace efficiently through the Magic Agent MCP server: how the platform fits together, the order of operations that works, and which calls are billed or irreversible.

| Skill | Covers |
| --- | --- |
| [magic-agent](skills/magic-agent/SKILL.md) | Platform model, calling conventions, cost and safety, which skill to load next. Full tool reference in [references/tools.md](skills/magic-agent/references/tools.md). |
| [magic-agent-workspace-setup](skills/magic-agent-workspace-setup/SKILL.md) | Setting up a workspace end to end and auditing what is missing |
| [magic-agent-agents](skills/magic-agent-agents/SKILL.md) | Agents, front desk routing, tone and rules, testing, debugging, welcome menu, custom tools |
| [magic-agent-catalogue-knowledge](skills/magic-agent-catalogue-knowledge/SKILL.md) | Catalogue, file uploads, knowledge base, knowledge gaps |
| [magic-agent-records-leads](skills/magic-agent-records-leads/SKILL.md) | Record books, webhooks, orders, Razorpay links, lead pipeline and tags |
| [magic-agent-alerts](skills/magic-agent-alerts/SKILL.md) | WhatsApp and email alerts on events |
| [magic-agent-marketing](skills/magic-agent-marketing/SKILL.md) | Marketing templates, greetings, events, birthdays, contacts |
| [magic-agent-instagram](skills/magic-agent-instagram/SKILL.md) | Instagram and Facebook comment rules and moderation |
| [magic-agent-inbox](skills/magic-agent-inbox/SKILL.md) | Conversations, human replies, assignment, handover rules, usage |
| [magic-agent-admin](skills/magic-agent-admin/SKILL.md) | Platform administration (admin sign-in only) |

## Connect the MCP server

The skills assume the Magic Agent MCP server is connected:

- **claude.ai** — Customize → Connectors → Add custom connector, with the URL issued from **Workspace settings → Connect an AI assistant** (one company) or **Platform console → MCP connector** (admin, every workspace).
- **Claude Code / Claude Desktop** — run `magic-agent-web/mcp/server.mjs` over stdio. See `magic-agent-web/mcp/README.md`.

The connector URL is the credential. Anyone holding it acts as that account.

## Install the skills

### Claude Code — as a plugin (recommended)

```
/plugin marketplace add magic-webs/magic-agent-skills
/plugin install magic-agent@magic-agent-skills
```

Restart Claude Code and check `/skills`. Update later with `/plugin marketplace update magic-agent-skills`. Bump `version` in `.claude-plugin/plugin.json` and `marketplace.json` when releasing changes, so installs pick them up.

### Claude Code — by copying

Copy the folders in `skills/` into `~/.claude/skills/` (every project) or `<project>/.claude/skills/` (one project).

### claude.ai

Turn on **Settings → Capabilities → Code execution and file creation**, then zip each folder in `skills/` (the folder itself at the zip root) and upload it under **Settings → Capabilities → Skills**:

```powershell
Get-ChildItem -Directory skills\magic-agent* | ForEach-Object {
  Compress-Archive -Path $_.FullName -DestinationPath "$($_.Name).zip" -Force
}
```

### Claude API / Agent SDK

Upload each folder in `skills/` as a skill and attach it to the agent alongside the MCP server.

Install `magic-agent` together with any of the others; each focused skill tells the model to load it first.

## Keeping the tool reference current

`skills/magic-agent/references/tools.md` is generated from the MCP server's tool definitions. After changing tools in `magic-agent-web/mcp/src/tools`, regenerate it:

```bash
node scripts/generate-tool-reference.mjs            # expects ../magic-agent-web
node scripts/generate-tool-reference.mjs <path-to-magic-agent-web>
```

When a tool's behaviour changes, update the workflow in the matching skill too — the reference lists arguments, the skills carry the order of operations and the gotchas.
