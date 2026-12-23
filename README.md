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
| [magic-agent-inbox](skills/magic-agent-inbox/SKILL.md) | Conversations, human replies, assignment, team members, handover rules, usage |
| [magic-agent-admin](skills/magic-agent-admin/SKILL.md) | Platform administration (admin sign-in only) |

Setting up takes two parts on every platform: **install the skills** (the know-how) and **connect the MCP server** (the tools). The skills do nothing without the connection.

Always install `magic-agent` together with any of the others; each focused skill tells the model to load it first.

## 1. Install the skills

### Any coding agent — skills CLI (recommended)

The [skills CLI](https://github.com/vercel-labs/skills) installs into Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, Windsurf and more, and keeps them updatable:

```bash
npx skills add magic-webs/magic-agent-skills                       # interactive: pick skills and agents
npx skills add magic-webs/magic-agent-skills --list                # see the skills without installing
npx skills add magic-webs/magic-agent-skills --skill '*' -a claude-code -g -y
```

| Flag | Meaning |
| --- | --- |
| `-a <agent>` | Target agent; repeat for several (`-a claude-code -a codex`), or `'*'` for all |
| `-g` | Install for your user (every project) instead of the current project |
| `--skill <name>` | Only these skills, e.g. `--skill magic-agent --skill magic-agent-marketing`; `'*'` for all |
| `--all` | Every skill to every agent, no prompts |
| `-y` | Skip prompts |

Update with `npx skills update`.

| Agent | `-a` id | Project folder | Global folder (`-g`) |
| --- | --- | --- | --- |
| Claude Code | `claude-code` | `.claude/skills/` | `~/.claude/skills/` |
| Codex | `codex` | `.agents/skills/` | `~/.agents/skills/` |
| Cursor | `cursor` | `.agents/skills/` | `~/.cursor/skills/` |
| GitHub Copilot | `github-copilot` | `.agents/skills/` | `~/.copilot/skills/` |
| Gemini CLI | `gemini-cli` | `.agents/skills/` | `~/.gemini/skills/` |
| Windsurf | `windsurf` | `.windsurf/skills/` | `~/.codeium/windsurf/skills/` |
| OpenCode | `opencode` | `.agents/skills/` | `~/.config/opencode/skills/` |
| Cline | `cline` | `.agents/skills/` | `~/.agents/skills/` |
| Roo Code | `roo` | `.roo/skills/` | `~/.roo/skills/` |
| Kiro CLI | `kiro-cli` | `.kiro/skills/` | `~/.kiro/skills/` |

While the repo is private, the CLI installs with your own git access (git credentials, `gh`, or SSH). Once it is public it is listed on [skills.sh](https://skills.sh) automatically as people install it.

### Claude Code — as a plugin

In the Claude Code terminal CLI (not available in the VS Code extension):

```
/plugin marketplace add magic-webs/magic-agent-skills
/plugin install magic-agent@magic-agent-skills
```

Restart and check `/skills`. Update with `/plugin marketplace update magic-agent-skills`. Skills installed this way are namespaced, e.g. `magic-agent:magic-agent-agents`.

### claude.ai (web and desktop)

1. **Settings → Capabilities** → turn on **Code execution and file creation**.
2. Zip each folder in `skills/` with the folder itself at the zip root (script below).
3. **Settings → Capabilities → Skills → Upload skill**, once per zip.

On Team and Enterprise plans an Owner can provision skills for the whole organisation.

### ChatGPT

Standalone skills work in the **ChatGPT desktop app** (availability depends on the plan).

1. Zip each folder in `skills/` (script below), or keep the folders unzipped.
2. **Skills → Create → Upload from your computer**, once per skill. Upload the whole folder, so `magic-agent/references/` comes with it.
3. In a Business or Enterprise workspace, an admin may first need to allow skill uploads, or can add them for everyone from the admin Skills page.

ChatGPT scans each upload before it becomes available.

### Codex (CLI and IDE extension)

```bash
npx skills add magic-webs/magic-agent-skills --skill '*' -a codex -g -y
```

Or copy the folders in `skills/` into `~/.agents/skills/` (all projects) or `.agents/skills/` in a repo.

### Claude API / Agent SDK

Upload each folder in `skills/` as a skill and attach the skills to the agent alongside the MCP server.

### OpenAI API

Upload each folder in `skills/` as its own skill bundle (one top-level folder with one `SKILL.md` per create call).

### Zipping the skills

PowerShell:

```powershell
Get-ChildItem -Directory skills\magic-agent* | ForEach-Object {
  Compress-Archive -Path $_.FullName -DestinationPath "$($_.Name).zip" -Force
}
```

macOS / Linux:

```bash
cd skills && for d in magic-agent*; do zip -rq "../$d.zip" "$d"; done
```

## 2. Connect the MCP server

Get a connector URL from the Magic Agent console:

- **Workspace settings → Connect an AI assistant** — one company's workspace.
- **Platform console → MCP connector** — administrator, every workspace and the platform tools.

It looks like `https://agent.magicwebs.ai/api/mcp/<token>`. **The URL is the credential**: anyone holding it acts as that account. Keep it out of committed files and shared chats, and rotate it from the same page if it leaks.

### claude.ai

**Customize → Connectors → "+" → Add custom connector**, paste the URL, leave the OAuth fields empty, **Add**. On Team and Enterprise an Owner adds it under **Organization settings → Connectors** first. Enable it in a chat from the tools menu.

### Claude Code

```bash
claude mcp add --transport http magic-agent https://agent.magicwebs.ai/api/mcp/<token>
```

Check with `claude mcp list`. For local development, `magic-agent-web/.mcp.json` already runs the server over stdio — see `magic-agent-web/mcp/README.md`.

### Claude Desktop

Add it as a custom connector the same way as claude.ai, or run the local stdio server as described in `magic-agent-web/mcp/README.md`.

### ChatGPT

Needs a plan with Developer mode (Plus, Pro, Business, Enterprise or Edu); some plans allow only read-only connectors.

1. **Settings → Apps & Connectors → Advanced** → turn on **Developer mode**. In a Business or Enterprise workspace an admin enables it first.
2. **Apps & Connectors → Create**: name `Magic Agent`, the connector URL, authentication **No authentication** (the token is in the URL).
3. Save, then enable the connector in the chat where you use it.

### Codex

```bash
codex mcp add magic-agent --url https://agent.magicwebs.ai/api/mcp/<token>
```

or in `~/.codex/config.toml`:

```toml
[mcp_servers.magic-agent]
url = "https://agent.magicwebs.ai/api/mcp/<token>"
```

### Cursor

`~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json`:

```json
{ "mcpServers": { "magic-agent": { "url": "https://agent.magicwebs.ai/api/mcp/<token>" } } }
```

### GitHub Copilot in VS Code

**MCP: Add Server → HTTP**, or in your user `mcp.json`:

```json
{ "servers": { "magic-agent": { "type": "http", "url": "https://agent.magicwebs.ai/api/mcp/<token>" } } }
```

Prefer the user-level file over `.vscode/mcp.json`, which is usually committed.

### Gemini CLI

`~/.gemini/settings.json`:

```json
{ "mcpServers": { "magic-agent": { "httpUrl": "https://agent.magicwebs.ai/api/mcp/<token>" } } }
```

### Windsurf

`~/.codeium/windsurf/mcp_config.json`:

```json
{ "mcpServers": { "magic-agent": { "serverUrl": "https://agent.magicwebs.ai/api/mcp/<token>" } } }
```

### Any other MCP client

Add a remote server using **Streamable HTTP** transport, the connector URL, and no authentication.

## 3. Check it works

Start a new chat and ask: *"Using Magic Agent, audit my workspace setup and tell me what is missing."* The agent should load the `magic-agent` and `magic-agent-workspace-setup` skills and call `whoami`, `get_workspace` and the `list_*` tools.

## Keeping the tool reference current

`skills/magic-agent/references/tools.md` is generated from the MCP server's tool definitions. After changing tools in `magic-agent-web/mcp/src/tools`, regenerate it:

```bash
node scripts/generate-tool-reference.mjs            # expects ../magic-agent-web
node scripts/generate-tool-reference.mjs <path-to-magic-agent-web>
```

When a tool's behaviour changes, update the workflow in the matching skill too — the reference lists arguments, the skills carry the order of operations and the gotchas. Bump `version` in `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` when releasing, so plugin installs pick up the change.
