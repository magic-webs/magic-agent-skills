#!/usr/bin/env node
// Regenerates skills/magic-agent/references/tools.md from the MCP server's own tool definitions.
// Usage: node scripts/generate-tool-reference.mjs [path-to-magic-agent-web]

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const web = path.resolve(process.argv[2] ?? path.join(root, "..", "magic-agent-web"));
const out = path.join(root, "skills", "magic-agent", "references", "tools.md");

const require = createRequire(path.join(web, "package.json"));
const { z } = await import(pathToFileURL(require.resolve("zod")).href);
const { toolDefinitions } = await import(
  pathToFileURL(path.join(web, "mcp", "src", "tools", "index.mjs")).href
);

const typeOf = (s) => {
  if (!s) return "any";
  if (s.enum) return s.enum.map((v) => JSON.stringify(v)).join(" | ");
  if (s.const !== undefined) return JSON.stringify(s.const);
  if (s.anyOf) return s.anyOf.map(typeOf).join(" | ");
  if (s.type === "array") return `${typeOf(s.items)}[]`;
  if (s.type === "object") {
    const req = s.required ?? [];
    const fields = Object.entries(s.properties ?? {}).map(
      ([k, v]) => `${k}${req.includes(k) ? "" : "?"}: ${typeOf(v)}`
    );
    return `{ ${fields.join(", ")} }`;
  }
  return s.type ?? "any";
};

const escape = (text) => String(text).replace(/\|/g, "\\|").replace(/\n/g, " ");

const lines = [
  "# Magic Agent MCP — tool reference",
  "",
  "Generated from `magic-agent-web/mcp/src/tools` by `scripts/generate-tool-reference.mjs`. Do not edit by hand.",
  "",
  "Every tool also takes an optional `workspace` slug (omitted below). `[read-only]` tools change nothing; `[destructive]` tools cannot be undone.",
  "",
];

let group = "";
for (const tool of toolDefinitions("full")) {
  if (tool.group !== group) {
    group = tool.group;
    lines.push(`## ${group}${group === "Platform administration" ? " (admin sign-in only)" : ""}`, "");
  }
  const a = tool.config.annotations ?? {};
  const flags = [a.readOnlyHint && "[read-only]", a.destructiveHint && "[destructive]"].filter(Boolean);
  lines.push(`### \`${tool.name}\`${flags.length ? " " + flags.join(" ") : ""}`, "", tool.config.description ?? "", "");

  const schema = z.toJSONSchema(z.object(tool.config.inputSchema ?? {}));
  const required = schema.required ?? [];
  const params = Object.entries(schema.properties ?? {}).filter(([k]) => k !== "workspace");
  if (params.length) {
    lines.push("| Argument | Type | Notes |", "| --- | --- | --- |");
    for (const [key, value] of params) {
      const name = required.includes(key) ? `**${key}**` : key;
      lines.push(`| ${name} | \`${escape(typeOf(value))}\` | ${escape(value.description ?? "")} |`);
    }
    lines.push("");
  }
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.join("\n"));
console.log(`Wrote ${path.relative(root, out)}`);
