#!/usr/bin/env node
/**
 * Refreshes the `learning_commons` section of data/states.json from the open
 * Learning Commons Knowledge Graph JSONL exports (CC BY 4.0, no API key needed).
 *
 * Open CDN export URL pattern:
 *   https://cdn.learningcommons.org/knowledge-graph/<version>/exports/nodes.jsonl
 *   https://cdn.learningcommons.org/knowledge-graph/<version>/exports/relationships.jsonl
 *
 * Note: The Learning Commons REST API requires a free API key, while the CDN
 * JSONL exports above are open downloads. Learning Commons covers Math, ELA,
 * Science, and Social Studies only (no CS, technology, digital literacy, or AI
 * standards frameworks). This script extracts current frameworks for all four
 * core subjects and matches ELA and Social Studies statements against the
 * category regexes documented below.
 *
 * Preserves `cs_standards` and `ai_guidance` in data/states.json untouched.
 *
 * Usage:
 *   node tools/refresh-learning-commons.mjs [--version v1.18.0] [--data-date YYYY-MM-DD] [--local-dir ./exports] [--dry-run]
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

// Satchel Commons moved many CASE records off the bare satchelcommons.com host,
// so the Knowledge Graph's caseIdentifierURI values often return 404. This map
// (key "CFDocuments/<uuid>" or "CFItems/<uuid>") holds a verified working link
// for each record, falling back to the state agency's standards page.
const CASE_LINK_MAP_PATH = path.join(ROOT, "data", "case-link-map.json");
const CASE_LINK_MAP = fs.existsSync(CASE_LINK_MAP_PATH)
  ? JSON.parse(fs.readFileSync(CASE_LINK_MAP_PATH, "utf8"))
  : {};
function resolveCaseUrl(url) {
  const m = /\/ims\/case\/v1p0\/(CFDocuments|CFItems)\/([0-9a-f-]{36})$/i.exec(url || "");
  return (m && CASE_LINK_MAP[m[1] + "/" + m[2].toLowerCase()]) || url;
}

const DEFAULT_VERSION = "v1.18.0";
const BASE_CDN_URL = "https://cdn.learningcommons.org/knowledge-graph";
const CORE_SUBJECTS = new Set([
  "English Language Arts",
  "Mathematics",
  "Science",
  "Social Studies"
]);
const MATCH_SUBJECTS = new Set(["English Language Arts", "Social Studies"]);
const MAX_EXAMPLES_PER_CATEGORY = 3;

/**
 * Documented category regexes applied to current ELA and Social Studies
 * StandardsFrameworkItem descriptions from Learning Commons Knowledge Graph.
 *
 * Each entry lists:
 *  - subjects: which subjects are eligible for that category
 *  - regex: case-insensitive pattern matching statement descriptions
 */
const CATEGORY_RULES = {
  tech_production: {
    subjects: new Set(["English Language Arts"]),
    regex:
      /\b(?:use|using|utilize|employ|apply)\b[^.]{0,80}\b(?:technology|digital tools?|digital media|internet|keyboarding|multimedia|word processing)\b|\b(?:produce|publish|collaborate|update|create|present)\b[^.]{0,80}\b(?:technology|internet|digital(?:ly)?|online|multimedia|shared writing)\b/i
  },
  digital_research: {
    subjects: new Set(["English Language Arts"]),
    regex:
      /\b(?:print and digital|digital sources?|online sources?|digital reference|electronic sources?|internet sources?|search terms?|search engines?|credibility|reliability|plagiarism|citation|hyperlinks?|websites?)\b/i
  },
  media_literacy: {
    subjects: new Set(["English Language Arts", "Social Studies"]),
    regex:
      /\b(?:diverse media|digital media|mass media|social media|multimedia|visual(?:ly)?|media literacy|media formats?|news media|propaganda|bias in media|advertising|digital documentary|evaluate.{0,30}media)\b/i
  },
  technology_and_society: {
    subjects: new Set(["Social Studies"]),
    regex:
      /\b(?:technology|technological|digital technologies|internet|social media|communications? technology|information technology|automation|innovation|cyber|digital citizenship|online privacy)\b/i
  },
  ai: {
    subjects: new Set(["English Language Arts", "Social Studies"]),
    regex:
      /\b(?:artificial intelligence|generative ai|machine learning|large language models?|chatbots?|ai-generated|ai tools?)\b/i
  }
};

/**
 * Maps raw grade-level values from Learning Commons nodes (e.g., "KG", "K",
 * "01".."12", "9-10", "11-12", "HS") to the kit's five grade-band level keys:
 * K, 1-2, 3-5, 6-8, 9-12.
 */
function sanitizeDashes(str) {
  return String(str ?? "")
    .replace(/\s+[\u2013\u2014]\s+/g, ": ")
    .replace(/[\u2013\u2014]/g, "-");
}

function normalizeGradeLevels(rawLevels) {
  const bands = new Set();
  let list = [];
  if (Array.isArray(rawLevels)) {
    list = rawLevels;
  } else if (typeof rawLevels === "string") {
    const trimmed = rawLevels.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        list = Array.isArray(parsed) ? parsed : [trimmed];
      } catch {
        list = trimmed.replace(/[\[\]"']/g, "").split(/[,;\s]+/);
      }
    } else {
      list = trimmed.split(/[,;\s]+/);
    }
  }

  for (const token of list) {
    const t = String(token || "").trim().toUpperCase();
    if (!t) continue;
    if (t === "K" || t === "KG" || t === "KINDERGARTEN") {
      bands.add("K");
    } else if (/^0?[12]$/.test(t) || t === "1-2" || t === "K-2") {
      if (t === "K-2") bands.add("K");
      bands.add("1-2");
    } else if (/^0?[345]$/.test(t) || t === "3-5") {
      bands.add("3-5");
    } else if (/^0?[678]$/.test(t) || t === "6-8") {
      bands.add("6-8");
    } else if (
      /^(?:0?9|10|11|12)$/.test(t) ||
      t === "9-10" ||
      t === "11-12" ||
      t === "9-12" ||
      t === "HS" ||
      t === "HIGH SCHOOL"
    ) {
      bands.add("9-12");
    }
  }

  const order = ["K", "1-2", "3-5", "6-8", "9-12"];
  return order.filter((b) => bands.has(b));
}

function parseArgs(argv) {
  const opts = { version: DEFAULT_VERSION, dataDate: null, localDir: null, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--version" && argv[i + 1]) {
      opts.version = argv[++i];
    } else if (arg === "--data-date" && argv[i + 1]) {
      opts.dataDate = argv[++i];
    } else if (arg === "--local-dir" && argv[i + 1]) {
      opts.localDir = path.resolve(argv[++i]);
    } else if (arg === "--dry-run") {
      opts.dryRun = true;
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node tools/refresh-learning-commons.mjs [--version v1.18.0] [--data-date YYYY-MM-DD] [--local-dir ./exports] [--dry-run]"
      );
      process.exit(0);
    }
  }
  return opts;
}

async function openJsonlLineReader(filename, opts) {
  if (opts.localDir) {
    const filePath = path.join(opts.localDir, filename);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Local export file not found: ${filePath}`);
    }
    const stream = fs.createReadStream(filePath, { encoding: "utf8" });
    return readline.createInterface({ input: stream, crlfDelay: Infinity });
  }

  const url = `${BASE_CDN_URL}/${opts.version}/exports/${filename}`;
  console.log(`Streaming ${url} ...`);
  const res = await fetch(url);
  if (!res.ok || !res.body) {
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status} ${res.statusText}`);
  }
  const nodeStream = Readable.fromWeb(res.body);
  return readline.createInterface({ input: nodeStream, crlfDelay: Infinity });
}

function isCurrentAdoptedFramework(props) {
  if (!CORE_SUBJECTS.has(props.academicSubject)) return false;
  if (props.isCurrent !== undefined && props.isCurrent !== null && props.isCurrent !== "") {
    return String(props.isCurrent).toLowerCase() === "true";
  }
  const status = String(props.adoptionStatus || "").toLowerCase();
  if (status && status !== "adopted" && status !== "current") return false;
  return true;
}

function extractJurisdictionCode(props, stateNameToCode) {
  const j = String(props.jurisdiction || props.state || "").trim();
  if (!j) return null;
  if (j.length === 2 && /^[A-Z]{2}$/.test(j)) return j;
  return stateNameToCode.get(j.toLowerCase()) || null;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const statesFile = path.join(ROOT, "data", "states.json");
  const statesData = JSON.parse(fs.readFileSync(statesFile, "utf8"));

  const stateNameToCode = new Map();
  for (const s of statesData.states) {
    stateNameToCode.set(s.name.toLowerCase(), s.code);
    stateNameToCode.set(s.code.toLowerCase(), s.code);
  }
  stateNameToCode.set("washington, d.c.", "DC");
  stateNameToCode.set("washington, dc", "DC");

  // Pass 1: Stream nodes.jsonl to collect current frameworks and candidate items.
  const frameworksById = new Map();
  const frameworksByState = new Map(statesData.states.map((s) => [s.code, []]));
  const itemsById = new Map();

  const nodesReader = await openJsonlLineReader("nodes.jsonl", opts);
  for await (const line of nodesReader) {
    if (!line.trim()) continue;
    const node = JSON.parse(line);
    const labels = new Set(node.labels || (node.label ? [node.label] : []));
    const props = node.properties || node;
    const id = node.identifier || props.identifier;
    if (!id) continue;

    if (labels.has("StandardsFramework")) {
      const code = extractJurisdictionCode(props, stateNameToCode);
      if (!code || !isCurrentAdoptedFramework(props)) continue;
      const fw = {
        name: sanitizeDashes(props.name || ""),
        academicSubject: props.academicSubject,
        caseIdentifierURI: resolveCaseUrl(props.caseIdentifierURI || ""),
        caseIdentifierUUID: props.caseIdentifierUUID || "",
        identifier: id,
        adoptionStatus: props.adoptionStatus || "Adopted",
        license: props.license || "https://creativecommons.org/licenses/by/4.0/",
        attributionStatement: sanitizeDashes(props.attributionStatement || ""),
        author: sanitizeDashes(props.author || ""),
        stateCode: code
      };
      frameworksById.set(id, fw);
      frameworksByState.get(code).push(fw);
    } else if (labels.has("StandardsFrameworkItem")) {
      const subject = props.academicSubject || "";
      if (subject && !MATCH_SUBJECTS.has(subject)) continue;
      const text = sanitizeDashes(String(props.description || props.statement || "").trim());
      if (!text) continue;
      itemsById.set(id, {
        identifier: id,
        code: props.statementCode ? sanitizeDashes(props.statementCode) : null,
        levels: normalizeGradeLevels(props.normalizedGradeLevel || props.gradeLevel),
        subject,
        case_uri: resolveCaseUrl(props.caseIdentifierURI || ""),
        license: props.license || "https://creativecommons.org/licenses/by/4.0/",
        text,
        frameworkId: props.standardsFrameworkIdentifier || null
      });
    }
  }

  // Pass 2: Stream relationships.jsonl to map StandardsFrameworkItem -> StandardsFramework.
  const parentMap = new Map();
  const relReader = await openJsonlLineReader("relationships.jsonl", opts);
  for await (const line of relReader) {
    if (!line.trim()) continue;
    const rel = JSON.parse(line);
    const relType = rel.label || rel.type || "";
    const src = rel.source_identifier || rel.sourceIdentifier || rel.startNode;
    const tgt = rel.target_identifier || rel.targetIdentifier || rel.endNode;
    if (!src || !tgt) continue;

    if (relType === "hasChild" || relType === "hasStandard") {
      parentMap.set(tgt, src);
    } else if (relType === "isChildOf" || relType === "isPartOf") {
      parentMap.set(src, tgt);
    }
  }

  function resolveFramework(item) {
    if (item.frameworkId && frameworksById.has(item.frameworkId)) {
      return frameworksById.get(item.frameworkId);
    }
    let cur = item.identifier;
    const seen = new Set();
    while (cur && !seen.has(cur)) {
      seen.add(cur);
      const parent = parentMap.get(cur);
      if (!parent) break;
      if (frameworksById.has(parent)) return frameworksById.get(parent);
      cur = parent;
    }
    return null;
  }

  // Pass 3: Aggregate match_counts and up to 3 examples per category per state.
  const stateBuckets = new Map();
  for (const s of statesData.states) {
    stateBuckets.set(s.code, {
      match_counts: {},
      examples: {
        tech_production: [],
        digital_research: [],
        media_literacy: [],
        technology_and_society: [],
        ai: []
      }
    });
  }

  for (const item of itemsById.values()) {
    const fw = resolveFramework(item);
    if (!fw || !MATCH_SUBJECTS.has(fw.academicSubject)) continue;
    const subject = item.subject || fw.academicSubject;
    const bucket = stateBuckets.get(fw.stateCode);
    if (!bucket) continue;

    for (const [catKey, rule] of Object.entries(CATEGORY_RULES)) {
      if (!rule.subjects.has(subject)) continue;
      if (!rule.regex.test(item.text)) continue;

      const levels = item.levels.length > 0 ? item.levels : [];
      for (const lvl of levels) {
        const key = `${catKey}|${lvl}`;
        bucket.match_counts[key] = (bucket.match_counts[key] || 0) + 1;
      }

      if (bucket.examples[catKey].length < MAX_EXAMPLES_PER_CATEGORY) {
        bucket.examples[catKey].push({
          code: item.code,
          levels,
          subject,
          case_uri: item.case_uri,
          license: item.license,
          text: item.text
        });
      }
    }
  }

  // Merge refreshed learning_commons data while preserving cs_standards and ai_guidance.
  let totalMatched = 0;
  for (const s of statesData.states) {
    const fws = (frameworksByState.get(s.code) || []).map(({ stateCode, ...rest }) => rest);
    const bucket = stateBuckets.get(s.code);
    const stateTotal = Object.values(bucket.match_counts).reduce((a, b) => a + b, 0);
    totalMatched += stateTotal;

    s.learning_commons = {
      status: fws.length > 0 ? "aligned" : "not_found",
      frameworks: fws,
      match_counts: bucket.match_counts,
      examples: bucket.examples
    };
  }

  const today = new Date().toISOString().slice(0, 10);
  statesData.generated = today;
  statesData.sources.learning_commons.version = opts.dataDate
    ? `${opts.version} (data updated ${opts.dataDate})`
    : opts.version;
  statesData.sources.learning_commons.download = `${BASE_CDN_URL}/${opts.version}/exports/nodes.jsonl`;

  console.log(
    `Processed ${frameworksById.size} current frameworks across ${statesData.states.length} jurisdictions (${totalMatched} total category-level matches).`
  );

  if (opts.dryRun) {
    console.log("Dry run complete; data/states.json was not modified.");
    return;
  }

  fs.writeFileSync(statesFile, JSON.stringify(statesData, null, 2) + "\n", "utf8");
  console.log(`Updated learning_commons data in ${path.relative(ROOT, statesFile)}.`);
}

main().catch((err) => {
  console.error("Refresh failed:", err);
  process.exit(1);
});
