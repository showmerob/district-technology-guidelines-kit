#!/usr/bin/env node
/**
 * Verification script for District Technology Guidelines Kit.
 * Checks:
 *  1. Every .md file has a sibling .html file.
 *  2. Every printables/*.html has sibling .pdf and .png files.
 *  3. No broken relative href/src links in any .html file.
 *  4. No em dashes (\u2014), en dashes (\u2013), district names ("Wichita"), or forbidden tooling names.
 *  5. At least 3 Mermaid diagrams rendered across docs.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const errors = [];
let htmlCount = 0;
let mdCount = 0;
let mermaidCount = 0;

function walk(dirRel, out = []) {
  const abs = dirRel ? path.join(ROOT, ...dirRel.split("/")) : ROOT;
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const rel = dirRel ? `${dirRel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (rel === "tools/node_modules" || rel === "assets/vendor") continue;
      walk(rel, out);
    } else if (entry.isFile()) {
      out.push(rel);
    }
  }
  return out;
}

const allFiles = walk("");

// 1. Check .md -> .html parity (exclude tools/README.md)
for (const rel of allFiles) {
  if (rel.endsWith(".md") && !rel.startsWith("tools/")) {
    mdCount++;
    const sibling = rel.replace(/\.md$/, ".html");
    if (!fs.existsSync(path.join(ROOT, ...sibling.split("/")))) {
      errors.push(`Missing HTML sibling for ${rel}: expected ${sibling}`);
    }
  }
}

// 2. Check printables HTML -> PDF & PNG
for (const rel of allFiles) {
  if (rel.startsWith("printables/") && rel.endsWith(".html")) {
    const base = rel.replace(/\.html$/, "");
    for (const ext of [".pdf", ".png"]) {
      const target = base + ext;
      const abs = path.join(ROOT, ...target.split("/"));
      if (!fs.existsSync(abs) || fs.statSync(abs).size < 1000) {
        errors.push(`Missing or empty printable output: ${target}`);
      }
    }
  }
}

// 3. Check relative links in HTML files + Mermaid count
const attrRegex = /(?:href|src)="([^"]+)"/gi;
for (const rel of allFiles) {
  if (!rel.endsWith(".html")) continue;
  htmlCount++;
  const abs = path.join(ROOT, ...rel.split("/"));
  const text = fs.readFileSync(abs, "utf8");

  const mMatches = text.match(/<pre class="mermaid">/g);
  if (mMatches) mermaidCount += mMatches.length;

  let m;
  while ((m = attrRegex.exec(text)) !== null) {
    const raw = m[1];
    if (/^(?:https?:|mailto:|tel:|#|data:|javascript:)/i.test(raw)) continue;
    const clean = raw.split("#")[0].split("?")[0];
    if (!clean) continue;
    const resolved = path.resolve(path.dirname(abs), clean);
    if (!fs.existsSync(resolved)) {
      errors.push(`Broken link in ${rel}: "${raw}" -> ${path.relative(ROOT, resolved)}`);
    }
  }
}

// 4. Forbidden strings check (em dash, en dash, Wichita, tooling names)
const forbidden = [
  { name: "em dash (U+2014)", regex: /\u2014/ },
  { name: "en dash (U+2013)", regex: /\u2013/ },
  { name: "district name (Wichita)", regex: /\bwichita\b/i },
  { name: "tooling name (Antigravity)", regex: /\bantigravity\b/i },
  { name: "tooling name (Gemini)", regex: /\bgemini\b/i },
  { name: "tooling name (ChatGPT)", regex: /\bchatgpt\b/i },
  { name: "tooling name (Claude)", regex: /\bclaude\b/i }
];

const textExts = new Set([".md", ".html", ".json", ".svg", ".css", ".js", ".mjs", ".txt"]);
for (const rel of allFiles) {
  if (rel === "tools/check-site.mjs" || rel === "tools/package-lock.json") continue;
  const ext = path.extname(rel).toLowerCase();
  if (!textExts.has(ext) && rel !== "LICENSE") continue;
  const text = fs.readFileSync(path.join(ROOT, ...rel.split("/")), "utf8");
  for (const rule of forbidden) {
    if (rule.regex.test(text)) {
      errors.push(`Forbidden ${rule.name} found in ${rel}`);
    }
  }
}

if (mermaidCount < 3) {
  errors.push(`Expected at least 3 Mermaid diagrams, found ${mermaidCount}`);
}

console.log(`Checked ${mdCount} Markdown docs, ${htmlCount} HTML files, ${mermaidCount} Mermaid diagrams.`);
if (errors.length > 0) {
  console.error(`FAILED with ${errors.length} issue(s):`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
} else {
  console.log("ALL CHECKS PASSED.");
}
