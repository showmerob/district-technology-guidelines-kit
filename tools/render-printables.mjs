#!/usr/bin/env node
/**
 * Render PDF and PNG previews for every printables/*.html card using headless Microsoft Edge.
 * Run from the repository root: node tools/render-printables.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const EDGE_BIN = "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge";
if (!fs.existsSync(EDGE_BIN)) {
  console.error(`Microsoft Edge binary not found at: ${EDGE_BIN}`);
  process.exit(1);
}

const printDir = path.join(ROOT, "printables");
const htmlFiles = fs
  .readdirSync(printDir)
  .filter((f) => f.endsWith(".html"))
  .sort();

console.log(`Rendering ${htmlFiles.length} printable cards to PDF and PNG...`);

for (const file of htmlFiles) {
  const base = file.replace(/\.html$/, "");
  const htmlAbs = path.join(printDir, file);
  const pdfAbs = path.join(printDir, `${base}.pdf`);
  const pngAbs = path.join(printDir, `${base}.png`);
  const fileUrl = `file://${htmlAbs}`;

  execFileSync(
    EDGE_BIN,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--run-all-compositor-stages-before-draw",
      "--no-pdf-header-footer",
      "--print-to-pdf-no-header",
      `--print-to-pdf=${pdfAbs}`,
      fileUrl
    ],
    { stdio: "pipe" }
  );

  execFileSync(
    EDGE_BIN,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--window-size=900,1160",
      "--hide-scrollbars",
      `--screenshot=${pngAbs}`,
      fileUrl
    ],
    { stdio: "pipe" }
  );

  console.log(`  rendered ${base}.pdf and ${base}.png`);
}

console.log("All printables rendered.");
