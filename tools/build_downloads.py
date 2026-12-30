#!/usr/bin/env python3
"""
Editable download generator for District Technology Guidelines Kit.

Generates:
  - downloads/word/<slug>.docx      (editable Word templates with plain-language blanks)
  - downloads/pdf/<slug>.pdf        (clean print-ready PDFs via headless Microsoft Edge)
  - downloads/excel/<slug>.xlsx     (if any templates/*.csv files exist)
  - downloads/district-technology-guidelines-kit-starter-word-kit.zip
  - downloads/district-technology-guidelines-kit-ai-prompt-bundle.zip

Run from repository root:
  uv run --with python-docx --with openpyxl python3 tools/build_downloads.py
"""

from __future__ import annotations

import csv
import html as html_lib
import json
import re
import subprocess
import tempfile
import zipfile
from pathlib import Path
from typing import Any

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_COLOR_INDEX
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Inches, Pt, RGBColor
import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill

ROOT = Path(__file__).resolve().parent.parent
DOWNLOADS_DIR = ROOT / "downloads"
WORD_DIR = DOWNLOADS_DIR / "word"
PDF_DIR = DOWNLOADS_DIR / "pdf"
EXCEL_DIR = DOWNLOADS_DIR / "excel"

REPO_SLUG = "district-technology-guidelines-kit"
KIT_TITLE = "District Technology Guidelines Kit"
EDGE_BIN = Path("/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge")

CORE_TEMPLATES = [
    ("docs/staff-guidelines.md", "staff-guidelines", False),
    ("docs/student-guidelines.md", "student-guidelines", False),
    ("docs/family-faq.md", "family-faq", False),
    ("docs/board-policy-template.md", "board-policy-template", False),
    ("docs/board-memo-template.md", "board-memo-template", False),
    ("docs/scope-and-sequence.md", "scope-and-sequence", True),
    ("docs/screen-time-by-grade-band.md", "screen-time-by-grade-band", True),
    ("docs/implementation-roadmap.md", "implementation-roadmap", False),
    ("docs/family-guide-kindergarten.md", "family-guide-kindergarten", False),
    ("docs/family-guide-grades-1-2.md", "family-guide-grades-1-2", False),
    ("docs/family-guide-grades-3-5.md", "family-guide-grades-3-5", False),
    ("docs/family-guide-grades-6-8.md", "family-guide-grades-6-8", False),
    ("docs/family-guide-grades-9-12.md", "family-guide-grades-9-12", False),
]

SAMPLE_DOCS = [
    ("docs/sample-staff-guidelines.md", "sample-staff-guidelines", False),
]

PLACEHOLDER_MAP = {
    "DISTRICT_NAME": "[Your district name]",
    "DISTRICT_SHORT_NAME": "[Short district name]",
    "SCHOOL_YEAR": "[School year]",
    "EFFECTIVE_DATE": "[Effective date]",
    "REVIEW_DATE": "[Annual review date]",
    "CONTACT_EMAIL": "[Contact email]",
    "PRIVACY_CONTACT_EMAIL": "[Privacy contact email]",
    "TECH_SUPPORT_URL": "[Tech support web address]",
    "APPROVED_TOOLS_URL": "[Approved tools web address]",
    "REPORTING_CHANNEL": "[Concern reporting form or contact]",
    "PARENTAL_CONTROLS_URL": "[Family controls and opt-out web address]",
    "BOARD_NAME": "[Board name]",
    "BOARD_POLICY_NUMBER": "[Policy number]",
    "PERSONAL_DEVICE_POLICY_NUMBER": "[Personal device policy number]",
    "BOARD_MEETING_DATE": "[Board meeting date]",
    "SUPERINTENDENT_NAME": "[Superintendent name]",
    "MEMO_AUTHOR_NAME": "[Memo author name and title]",
    "STATE_AGENCY_NAME": "[State education agency name]",
    "STUDENT_HANDBOOK_POLICY": "[Student handbook policy reference]",
    "EMPLOYEE_HANDBOOK_POLICY": "[Employee handbook policy reference]",
    "CONSULTATION_FAMILY_DATE": "[Family consultation date]",
    "CONSULTATION_STAFF_DATE": "[Staff review date]",
    "CONSULTATION_STUDENT_DATE": "[Student review date]",
    "LEGAL_REVIEW_DATE": "[Legal review date]",
}

# Colors matching the Deep Teal documentation theme
TEAL_HEX = "0F766E"
TEAL_DARK_HEX = "115E59"
TEAL_BG_HEX = "F0FDFA"
SLATE_TEXT_RGB = RGBColor(0x1F, 0x29, 0x37)
TEAL_RGB = RGBColor(0x0F, 0x76, 0x6E)
MUTED_RGB = RGBColor(0x4B, 0x55, 0x63)
AMBER_RGB = RGBColor(0x92, 0x40, 0x0E)
WHITE_RGB = RGBColor(0xFF, 0xFF, 0xFF)


def sanitize_dashes(text: str) -> str:
    """Remove any em dash or en dash characters to uphold repo standing rules."""
    text = re.sub(r"\s+[\u2013\u2014]\s+", ": ", text)
    text = text.replace("\u2014", "-").replace("\u2013", "-")
    return text


def replace_placeholders(text: str) -> str:
    """Convert {{TOKEN}} placeholders (with or without backticks) into plain-language blanks."""

    def _sub(match: re.Match[str]) -> str:
        token = match.group(1)
        if token in PLACEHOLDER_MAP:
            return PLACEHOLDER_MAP[token]
        words = token.lower().replace("_", " ")
        return f"[Your {words}]"

    text = re.sub(r"`\{\{([A-Z0-9_]+)\}\}`", _sub, text)
    text = re.sub(r"\{\{([A-Z0-9_]+)\}\}", _sub, text)
    text = text.replace("`{{...}}`", "[Your ...]")
    text = text.replace("{{...}}", "[Your ...]")
    # Replace technical references to data/levels.json in templates with plain language where needed
    text = text.replace("(`data/levels.json`)", "(organized by your district's grade bands)")
    return sanitize_dashes(text)


def md_cell_escape(text: str) -> str:
    return sanitize_dashes(str(text or "")).replace("|", "\\|").replace("\n", " ").strip()


def format_sources_text(source_ids: list[str], catalog: dict[str, Any]) -> str:
    labels = [catalog[sid]["label"] for sid in source_ids if sid in catalog]
    if not labels:
        return ""
    return f" (Sources: {'; '.join(labels)})"


def expand_level_markers_to_md(md_text: str, levels: list[dict[str, Any]], crosswalk: dict[str, Any]) -> str:
    """Expand <!-- levels:... --> markers into complete, readable Markdown."""
    cat = crosswalk.get("sourceCatalog", {})

    def render_quality_test() -> str:
        return "\n".join(f"{i + 1}. {q}" for i, q in enumerate(crosswalk["qualityTest"]))

    def render_use_frame() -> str:
        rows = ["| Category | Classroom Standard |", "| :--- | :--- |"]
        for u in crosswalk["useFrame"]:
            rows.append(f"| **{md_cell_escape(u['category'])}** | {md_cell_escape(u['description'])} |")
        return "\n".join(rows)

    def render_staff_tables() -> str:
        blocks = []
        for lvl in levels:
            st = crosswalk["levels"][lvl["id"]]["staffTable"]
            lines = [
                f"### {lvl['name']}: {lvl['subtitle']} ({lvl['ages']})",
                "",
                "| Guideline | What This Looks Like |",
                "| :--- | :--- |",
                f"| **Daily Use** | {md_cell_escape(st['dailyUse'])} |",
                f"| **Acceptable Uses** | {md_cell_escape(st['acceptableUses'])} |",
                f"| **{md_cell_escape(st['teacherRoleLabel'])}** | {md_cell_escape(st['teacherRole'])} |",
            ]
            if st.get("screensDown"):
                lines.append(f"| **Screens Down** | {md_cell_escape(st['screensDown'])} |")
            lines.append(f"| **Digital Citizenship** | {md_cell_escape(st['digitalCitizenship'])} |")
            lines.append(f"| **Key Principle** | **{md_cell_escape(st['keyPrinciple'])}** |")
            blocks.append("\n".join(lines))
        return "\n\n".join(blocks)

    def render_examples_table() -> str:
        rows = ["| Grade Band | High-Quality Example | Why It Works |", "| :--- | :--- | :--- |"]
        for lvl in levels:
            ex = crosswalk["levels"][lvl["id"]]["highQualityExample"]
            rows.append(
                f"| **{md_cell_escape(lvl['name'])}** | {md_cell_escape(ex['example'])} | {md_cell_escape(ex['whyItWorks'])} |"
            )
        return "\n".join(rows)

    def render_digcit_table() -> str:
        rows = [
            "| Grade Band | Key Focus Areas (4 Pillars) | Classroom Integration Ideas |",
            "| :--- | :--- | :--- |",
        ]
        for r in crosswalk["digitalCitizenshipTable"]:
            ideas = f"{md_cell_escape(r['classroomIdeas'])} (Common Sense mapping: {md_cell_escape(r['commonSenseMapping'])})"
            rows.append(f"| **{md_cell_escape(r['band'])}** | {md_cell_escape(r['focusAreas'])} | {ideas} |")
        return "\n".join(rows)

    def render_accounts_table() -> str:
        rows = [
            "| Grade Band | Account Access, Communication, and Filtering Tier (Kit Default, Set Locally) |",
            "| :--- | :--- |",
        ]
        for lvl in levels:
            d = crosswalk["levels"][lvl["id"]]
            src = format_sources_text(d["sources"].get("accountsAndFiltering", []), cat)
            rows.append(
                f"| **{md_cell_escape(lvl['name'])}** ({md_cell_escape(lvl['ages'])}) | {md_cell_escape(d['accountsAndFiltering'] + src)} |"
            )
        return "\n".join(rows)

    def render_ai_levels() -> str:
        rows = ["| Assignment AI Level | Expectation |", "| :--- | :--- |"]
        for a in crosswalk["aiUseLevels"]:
            rows.append(f"| **Level {md_cell_escape(a['level'])}: {md_cell_escape(a['title'])}** | {md_cell_escape(a['summary'])} |")
        return "\n".join(rows)

    def render_legend() -> str:
        lines = []
        for lvl in levels:
            lines.append(f"- **{lvl['name']} ({lvl['ages']}):** {lvl['subtitle']} - {lvl['summary']}")
        return "\n".join(lines)

    def render_crosswalk_table() -> str:
        rows = [
            "| Grade Band | School-Day Rhythm | Device Model & Take-Home | Home Screen Guidance | Accounts & Filtering | Digital Citizenship | AI Use Ladder | Supervision & Wellness |",
            "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
        ]
        for lvl in levels:
            d = crosswalk["levels"][lvl["id"]]
            band_cell = f"**{lvl['name']}** ({lvl['subtitle']}, {lvl['ages']})"
            rows.append(
                "| "
                + " | ".join(
                    [
                        md_cell_escape(band_cell),
                        md_cell_escape(d["screenTimeRhythm"]),
                        md_cell_escape(f"{d['deviceModel']} {d['takeHome']}"),
                        md_cell_escape(d["screenTimeHome"]),
                        md_cell_escape(d["accountsAndFiltering"]),
                        md_cell_escape(d["digitalCitizenship"]),
                        md_cell_escape(d["aiUse"]),
                        md_cell_escape(f"{d['supervision']} {d['supervisionWellness']}"),
                    ]
                )
                + " |"
            )
        pd = crosswalk["personalDeviceRule"]
        rows.append(
            f"| **All Grade Bands (Constant Rule)** | **Personal Devices:** {md_cell_escape(pd['summary'])} {md_cell_escape(pd['kansasDetail'])} | Applies K-12 | Applies K-12 | Applies K-12 | Applies K-12 | Applies K-12 | Applies K-12 |"
        )
        return "\n".join(rows)

    def render_skills_grid() -> str:
        headers = ["Category", "Skill / Competency", "ISTE Students", "Common Sense Topic"] + [
            lvl["shortName"] for lvl in levels
        ]
        rows = [
            "| " + " | ".join(headers) + " |",
            "| " + " | ".join([":---"] * 4 + [":---:"] * len(levels)) + " |",
        ]
        for grp in crosswalk["skillsGrid"]:
            for row in grp["rows"]:
                vals = [
                    md_cell_escape(grp["group"]),
                    md_cell_escape(row["skill"]),
                    md_cell_escape(row["iste"]),
                    md_cell_escape(row["cs"]),
                ] + [row.get(lvl["id"]) or "-" for lvl in levels]
                rows.append("| " + " | ".join(vals) + " |")
        return "\n".join(rows)

    def render_scope() -> str:
        blocks = []
        for lvl in levels:
            sc = crosswalk["levels"][lvl["id"]]["scope"]
            lines = [
                f"### {lvl['name']}: {lvl['subtitle']} ({lvl['ages']})",
                "",
                f"**ISTE Alignment:** {sc['isteFocus']}",
                "",
                f"**Common Sense Digital Literacy & Well-Being Topics:** {sc['commonSenseTopics']}",
                "",
            ]
            for g in sc["learningGoals"]:
                lines.append(f"- {g}")
            blocks.append("\n".join(lines))
        return "\n\n".join(blocks)

    def render_student_sections() -> str:
        blocks = []
        for lvl in levels:
            d = crosswalk["levels"][lvl["id"]]
            lines = [
                f"### {lvl['name']}: {lvl['subtitle']} ({lvl['ages']})",
                "",
                d["studentSummary"],
                "",
                f"**Daily habits for {lvl['name']}:**",
                "",
            ]
            for h in d["studentHabits"]:
                lines.append(f"- {h}")
            lines.extend(
                [
                    "",
                    f"**AI expectation:** {d['quickRef']['aiRule']}",
                    "",
                    f"**Need help?** {d['studentHelp']}",
                ]
            )
            blocks.append("\n".join(lines))
        return "\n\n".join(blocks)

    def render_family_links() -> str:
        lines = []
        for lvl in levels:
            lines.append(f"- **{lvl['name']} ({lvl['grades']}, {lvl['ages']}):** {lvl['summary']}")
        return "\n".join(lines)

    replacements = {
        r"<!--\s*levels:quality-test\s*-->": render_quality_test,
        r"<!--\s*levels:use-frame\s*-->": render_use_frame,
        r"<!--\s*levels:staff-tables\s*-->": render_staff_tables,
        r"<!--\s*levels:examples-table\s*-->": render_examples_table,
        r"<!--\s*levels:digcit-table\s*-->": render_digcit_table,
        r"<!--\s*levels:accounts-table\s*-->": render_accounts_table,
        r"<!--\s*levels:ai-levels\s*-->": render_ai_levels,
        r"<!--\s*levels:legend\s*-->": render_legend,
        r"<!--\s*levels:table\s*-->": render_crosswalk_table,
        r"<!--\s*levels:skills-grid\s*-->": render_skills_grid,
        r"<!--\s*levels:scope\s*-->": render_scope,
        r"<!--\s*levels:student-sections\s*-->": render_student_sections,
        r"<!--\s*levels:family-links\s*-->": render_family_links,
    }

    out = md_text
    for pattern, fn in replacements.items():
        if re.search(pattern, out):
            out = re.sub(pattern, lambda _m, f=fn: f(), out)
    return out


def prepare_markdown_for_document(raw_md: str, levels: list[dict[str, Any]], crosswalk: dict[str, Any]) -> str:
    """Expand level markers, replace placeholders, strip raw Mermaid/SVG embeds for clean print docs."""
    md = expand_level_markers_to_md(raw_md, levels, crosswalk)
    md = replace_placeholders(md)
    # Remove raw mermaid code fences (diagram description paragraphs remain right below)
    md = re.sub(r"```mermaid\s*[\s\S]*?```", "", md)
    # Remove raw HTML <img> tags pointing to local SVGs
    md = re.sub(r"<img\s+[^>]*>", "", md)
    # Remove technical sentence about generated directly from data/levels.json in staff/student/crosswalk docs
    md = re.sub(
        r"They are generated directly from `data/levels\.json` and `data/crosswalk\.json` so your district can edit levels once and keep every staff table synchronized\.",
        "Edit the grade bands and local details below to match your district's schools.",
        md,
    )
    md = re.sub(
        r"The table below is generated directly from `data/levels\.json` and `data/crosswalk\.json`\.",
        "Review and adapt the grade-band rows below to match your district's schools.",
        md,
    )
    md = re.sub(
        r"These sections are generated directly from `data/levels\.json` and `data/crosswalk\.json`\.",
        "Edit the grade-band sections below to match your district's schools.",
        md,
    )
    md = re.sub(
        r"The summary below is generated from `data/levels\.json` and `data/crosswalk\.json`\.",
        "Adapt the grade-band learning goals below to match your district's curriculum.",
        md,
    )
    return sanitize_dashes(md)


# ---------------------------------------------------------------------------
# Lightweight Markdown parser -> block AST for clean DOCX and HTML rendering
# ---------------------------------------------------------------------------

def parse_md_blocks(md_text: str) -> list[dict[str, Any]]:
    lines = md_text.splitlines()
    blocks: list[dict[str, Any]] = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        if re.match(r"^-{3,}$|^\*{3,}$", stripped):
            blocks.append({"type": "hr"})
            i += 1
            continue

        # Headings
        hm = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if hm:
            blocks.append({"type": "heading", "level": len(hm.group(1)), "text": hm.group(2).strip()})
            i += 1
            continue

        # Fenced code block
        if stripped.startswith("```"):
            code_lines = []
            i += 1
            while i < n and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            if i < n:
                i += 1
            blocks.append({"type": "code", "text": "\n".join(code_lines)})
            continue

        # Blockquote
        if stripped.startswith(">"):
            q_lines = []
            while i < n and lines[i].strip().startswith(">"):
                q_lines.append(re.sub(r"^>\s?", "", lines[i].strip()))
                i += 1
            blocks.append({"type": "quote", "text": " ".join(x for x in q_lines if x)})
            continue

        # Markdown table
        if "|" in stripped and i + 1 < n and re.match(r"^\|?[\s:|-]+\|[\s:|-]*$", lines[i + 1].strip()):
            def split_row(r: str) -> list[str]:
                r = r.strip()
                if r.startswith("|"):
                    r = r[1:]
                if r.endswith("|"):
                    r = r[:-1]
                # Split on unescaped pipes
                cells = re.split(r"(?<!\\)\|", r)
                return [c.replace("\\|", "|").strip() for c in cells]

            headers = split_row(lines[i])
            i += 2
            rows = []
            while i < n and lines[i].strip() and "|" in lines[i]:
                rows.append(split_row(lines[i]))
                i += 1
            blocks.append({"type": "table", "headers": headers, "rows": rows})
            continue

        # Unordered list
        if re.match(r"^[-*]\s+", stripped):
            items = []
            while i < n and re.match(r"^\s*[-*]\s+", lines[i]):
                item_text = re.sub(r"^\s*[-*]\s+", "", lines[i]).strip()
                # Convert markdown task checkbox markers cleanly
                item_text = re.sub(r"^\[\s\]\s+", "[ ] ", item_text)
                items.append(item_text)
                i += 1
            blocks.append({"type": "ul", "items": items})
            continue

        # Ordered list
        if re.match(r"^\d+\.\s+", stripped):
            items = []
            while i < n and re.match(r"^\s*\d+\.\s+", lines[i]):
                item_text = re.sub(r"^\s*\d+\.\s+", "", lines[i]).strip()
                i += 1
                # Capture indented sub-bullets under numbered items
                sub_parts = []
                while i < n and re.match(r"^\s{2,}[-*]\s+", lines[i]):
                    sub_parts.append(re.sub(r"^\s*[-*]\s+", "", lines[i]).strip())
                    i += 1
                if sub_parts:
                    item_text = item_text + " " + " ".join(sub_parts)
                items.append(item_text)
            blocks.append({"type": "ol", "items": items})
            continue

        # Paragraph (collect consecutive text lines)
        p_lines = []
        while i < n:
            cur = lines[i].strip()
            if (
                not cur
                or cur.startswith("#")
                or cur.startswith(">")
                or cur.startswith("```")
                or re.match(r"^-{3,}$|^\*{3,}$", cur)
                or re.match(r"^[-*]\s+", cur)
                or re.match(r"^\d+\.\s+", cur)
                or ("|" in cur and i + 1 < n and re.match(r"^\|?[\s:|-]+\|[\s:|-]*$", lines[i + 1].strip()))
            ):
                break
            p_lines.append(cur)
            i += 1
        blocks.append({"type": "p", "text": " ".join(p_lines)})

    return blocks


# Inline token parsing for bold, italic, links, inline code, and [Your ...] blanks
BLANK_RE = re.compile(r"(\[[A-Z][^\]\n]{1,60}\])")


def strip_md_links_for_word(text: str) -> str:
    """Turn [Label](url) into clean readable text (keeping external URLs if helpful or just Label)."""
    def _repl(m: re.Match[str]) -> str:
        label = m.group(1)
        url = m.group(2)
        if url.startswith("http://") or url.startswith("https://"):
            return label
        return label

    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", _repl, text)


def tokenize_inline(text: str) -> list[tuple[str, bool, bool, bool]]:
    """
    Return list of (segment_text, bold, italic, is_blank).
    """
    text = strip_md_links_for_word(text)
    # Remove inline backticks cleanly
    text = re.sub(r"`([^`]+)`", r"\1", text)
    tokens: list[tuple[str, bool, bool, bool]] = []

    pattern = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|\[[A-Z][^\]\n]{1,60}\]|\[ \])")
    pos = 0
    for m in pattern.finditer(text):
        if m.start() > pos:
            tokens.append((text[pos:m.start()], False, False, False))
        part = m.group(0)
        if part.startswith("**") and part.endswith("**"):
            inner = part[2:-2]
            # Check if inner contains a [Blank]
            subpos = 0
            for bm in BLANK_RE.finditer(inner):
                if bm.start() > subpos:
                    tokens.append((inner[subpos:bm.start()], True, False, False))
                tokens.append((bm.group(0), True, False, True))
                subpos = bm.end()
            if subpos < len(inner):
                tokens.append((inner[subpos:], True, False, False))
        elif part.startswith("*") and part.endswith("*"):
            tokens.append((part[1:-1], False, True, False))
        elif part == "[ ]":
            tokens.append(("[ ]", False, False, False))
        else:
            # Friendly blank like [Your district name]
            tokens.append((part, True, False, True))
        pos = m.end()
    if pos < len(text):
        tokens.append((text[pos:], False, False, False))
    return tokens


# ---------------------------------------------------------------------------
# Word (.docx) builder
# ---------------------------------------------------------------------------

def set_cell_shading(cell: Any, fill_hex: str) -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)


def set_cell_margins(cell: Any, top: int = 80, bottom: int = 80, left: int = 110, right: int = 110) -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for side, val in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        node = OxmlElement(f"w:{side}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tcMar.append(node)
    tcPr.append(tcMar)


def set_table_borders(table: Any, border_color: str = "CBD5E1") -> None:
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="{border_color}"/>'
        f'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="{TEAL_HEX}"/>'
        f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="{border_color}"/>'
        f'<w:left w:val="single" w:sz="4" w:space="0" w:color="{border_color}"/>'
        f'<w:right w:val="single" w:sz="4" w:space="0" w:color="{border_color}"/>'
        f'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="{border_color}"/>'
        f"</w:tblBorders>"
    )
    tblPr.append(borders)


def add_inline_runs(paragraph: Any, text: str, base_size: float = 10.5, base_color: RGBColor = SLATE_TEXT_RGB, force_bold: bool = False) -> None:
    for seg, is_bold, is_italic, is_blank in tokenize_inline(text):
        run = paragraph.add_run(seg)
        run.font.name = "Calibri"
        run.font.size = Pt(base_size)
        run.bold = is_bold or force_bold
        run.italic = is_italic
        if is_blank:
            run.font.color.rgb = AMBER_RGB
            run.font.highlight_color = WD_COLOR_INDEX.YELLOW
        else:
            run.font.color.rgb = base_color


def add_callout_box(doc: Document, text: str, fill_hex: str = TEAL_BG_HEX, accent_hex: str = TEAL_HEX) -> None:
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_shading(cell, fill_hex)
    set_cell_margins(cell, top=110, bottom=110, left=160, right=140)
    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        f'<w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        f'<w:left w:val="single" w:sz="24" w:space="0" w:color="{accent_hex}"/>'
        f"</w:tcBorders>"
    )
    tcPr.append(borders)
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.18
    add_inline_runs(p, text, base_size=10.0)
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_before = Pt(0)
    spacer.paragraph_format.space_after = Pt(6)


def build_docx(blocks: list[dict[str, Any]], out_path: Path, landscape: bool = False, is_sample: bool = False) -> None:
    doc = Document()

    section = doc.sections[0]
    if landscape:
        section.orientation = WD_ORIENT.LANDSCAPE
        section.page_width = Inches(11.0)
        section.page_height = Inches(8.5)
        section.top_margin = Inches(0.6)
        section.bottom_margin = Inches(0.6)
        section.left_margin = Inches(0.6)
        section.right_margin = Inches(0.6)
    else:
        section.orientation = WD_ORIENT.PORTRAIT
        section.page_width = Inches(8.5)
        section.page_height = Inches(11.0)
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.8)
        section.right_margin = Inches(0.8)

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = SLATE_TEXT_RGB

    # Footer
    footer_p = section.footer.paragraphs[0]
    footer_p.paragraph_format.space_before = Pt(4)
    frun = footer_p.add_run(f"Adapted from {KIT_TITLE} (CC BY 4.0) - Customize for your district before adoption.")
    frun.font.name = "Calibri"
    frun.font.size = Pt(8.5)
    frun.font.color.rgb = MUTED_RGB

    # Top instruction note
    if is_sample:
        add_callout_box(
            doc,
            "**Completed Sample (Fictional District):** This is a filled-in example for Oak Ridge Public Schools showing what a finished Staff Technology Guidelines document looks like. Do not adopt it as-is; use the blank editable staff-guidelines.docx template for your district.",
            fill_hex="FFFBEB",
            accent_hex="B45309",
        )
    else:
        add_callout_box(
            doc,
            "**How to use this editable template:** Replace every highlighted [Your ...] blank with your district's information, review any item labeled Kit default (set locally) with your team, delete this tip box when finished, and save your district copy. Using Google Docs? Upload this .docx file to Google Drive, right-click it, and choose Open with > Google Docs.",
            fill_hex=TEAL_BG_HEX,
            accent_hex=TEAL_HEX,
        )

    for block in blocks:
        btype = block["type"]

        if btype == "heading":
            lvl = block["level"]
            p = doc.add_paragraph()
            p.paragraph_format.keep_with_next = True
            if lvl == 1:
                p.paragraph_format.space_before = Pt(4)
                p.paragraph_format.space_after = Pt(8)
                add_inline_runs(p, block["text"], base_size=18.0, base_color=TEAL_RGB, force_bold=True)
            elif lvl == 2:
                p.paragraph_format.space_before = Pt(14)
                p.paragraph_format.space_after = Pt(5)
                pPr = p._p.get_or_add_pPr()
                pBdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="6" w:space="3" w:color="CBD5E1"/></w:pBdr>')
                pPr.append(pBdr)
                add_inline_runs(p, block["text"], base_size=13.5, base_color=TEAL_RGB, force_bold=True)
            else:
                p.paragraph_format.space_before = Pt(10)
                p.paragraph_format.space_after = Pt(4)
                add_inline_runs(p, block["text"], base_size=11.5, base_color=SLATE_TEXT_RGB, force_bold=True)

        elif btype == "p":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(6)
            p.paragraph_format.line_spacing = 1.18
            add_inline_runs(p, block["text"], base_size=10.5)

        elif btype == "quote":
            add_callout_box(doc, block["text"], fill_hex="F8FAFC", accent_hex=TEAL_HEX)

        elif btype == "ul":
            for item in block["items"]:
                p = doc.add_paragraph(style="List Bullet")
                p.paragraph_format.space_before = Pt(0)
                p.paragraph_format.space_after = Pt(3)
                p.paragraph_format.line_spacing = 1.15
                add_inline_runs(p, item, base_size=10.2)

        elif btype == "ol":
            for idx, item in enumerate(block["items"], start=1):
                p = doc.add_paragraph()
                p.paragraph_format.left_indent = Inches(0.25)
                p.paragraph_format.first_line_indent = Inches(-0.2)
                p.paragraph_format.space_before = Pt(0)
                p.paragraph_format.space_after = Pt(4)
                p.paragraph_format.line_spacing = 1.15
                num_run = p.add_run(f"{idx}. ")
                num_run.font.name = "Calibri"
                num_run.font.size = Pt(10.2)
                num_run.bold = True
                num_run.font.color.rgb = TEAL_RGB
                add_inline_runs(p, item, base_size=10.2)

        elif btype == "table":
            headers = block["headers"]
            rows = block["rows"]
            ncols = len(headers)
            if ncols == 0:
                continue
            tbl = doc.add_table(rows=1 + len(rows), cols=ncols)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_table_borders(tbl)

            font_sz = 8.5 if ncols >= 6 else 9.5

            # Header row
            hdr_row = tbl.rows[0]
            trPr = hdr_row._tr.get_or_add_trPr()
            trPr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))
            trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
            for c_idx, h_text in enumerate(headers):
                cell = hdr_row.cells[c_idx]
                set_cell_shading(cell, TEAL_HEX)
                set_cell_margins(cell, top=80, bottom=80, left=90, right=90)
                p = cell.paragraphs[0]
                p.paragraph_format.space_before = Pt(0)
                p.paragraph_format.space_after = Pt(0)
                add_inline_runs(p, h_text, base_size=font_sz, base_color=WHITE_RGB, force_bold=True)

            # Data rows
            for r_idx, row_vals in enumerate(rows):
                row = tbl.rows[r_idx + 1]
                r_trPr = row._tr.get_or_add_trPr()
                r_trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
                fill = "F8FAFC" if r_idx % 2 == 1 else "FFFFFF"
                for c_idx in range(ncols):
                    val = row_vals[c_idx] if c_idx < len(row_vals) else ""
                    cell = row.cells[c_idx]
                    set_cell_shading(cell, fill)
                    set_cell_margins(cell, top=65, bottom=65, left=90, right=90)
                    p = cell.paragraphs[0]
                    p.paragraph_format.space_before = Pt(0)
                    p.paragraph_format.space_after = Pt(0)
                    p.paragraph_format.line_spacing = 1.12
                    add_inline_runs(p, val, base_size=font_sz)

            spacer = doc.add_paragraph()
            spacer.paragraph_format.space_before = Pt(0)
            spacer.paragraph_format.space_after = Pt(6)

        elif btype == "hr":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(6)
            pPr = p._p.get_or_add_pPr()
            pBdr = parse_xml(f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="4" w:space="1" w:color="CBD5E1"/></w:pBdr>')
            pPr.append(pBdr)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(out_path))


# ---------------------------------------------------------------------------
# Clean print-ready HTML -> PDF via headless Microsoft Edge
# ---------------------------------------------------------------------------

def render_inline_html(text: str) -> str:
    """Render inline markdown (links, bold, italic, code, [Your ...] blanks) to clean HTML."""
    # Escape first, then restore safe inline patterns
    # Handle links [label](url) carefully
    parts = []
    pos = 0
    link_re = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")

    def format_plain(chunk: str) -> str:
        s = html_lib.escape(chunk)
        s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
        s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
        s = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", s)
        s = re.sub(
            r"(\[[A-Z][^\]\n]{1,60}\])",
            r'<span class="blank">\1</span>',
            s,
        )
        return s

    for m in link_re.finditer(text):
        if m.start() > pos:
            parts.append(format_plain(text[pos:m.start()]))
        label_html = format_plain(m.group(1))
        url = m.group(2)
        if url.startswith("http://") or url.startswith("https://"):
            parts.append(f'<a href="{html_lib.escape(url, quote=True)}">{label_html}</a>')
        else:
            parts.append(label_html)
        pos = m.end()
    if pos < len(text):
        parts.append(format_plain(text[pos:]))
    return "".join(parts)


def build_print_html(blocks: list[dict[str, Any]], title: str, landscape: bool = False, is_sample: bool = False) -> str:
    page_size = "letter landscape" if landscape else "letter portrait"
    body_parts = []

    if is_sample:
        body_parts.append(
            '<div class="tip-box tip-box--sample">'
            "<strong>Completed Sample (Fictional District):</strong> This is a filled-in example for Oak Ridge Public Schools showing what a finished Staff Technology Guidelines document looks like. Do not adopt it as-is; use the blank editable template for your district."
            "</div>"
        )
    else:
        body_parts.append(
            '<div class="tip-box">'
            "<strong>How to use this template:</strong> Replace every highlighted <span class=\"blank\">[Your ...]</span> blank with your district's information and review items labeled <strong>Kit default (set locally)</strong> with your team. Need an editable file? Download the matching Word (.docx) version or open it in Google Docs."
            "</div>"
        )

    for block in blocks:
        btype = block["type"]
        if btype == "heading":
            lvl = min(max(block["level"], 1), 4)
            body_parts.append(f"<h{lvl}>{render_inline_html(block['text'])}</h{lvl}>")
        elif btype == "p":
            body_parts.append(f"<p>{render_inline_html(block['text'])}</p>")
        elif btype == "quote":
            body_parts.append(f"<blockquote><p>{render_inline_html(block['text'])}</p></blockquote>")
        elif btype == "ul":
            lis = "".join(f"<li>{render_inline_html(x)}</li>" for x in block["items"])
            body_parts.append(f"<ul>{lis}</ul>")
        elif btype == "ol":
            lis = "".join(f"<li>{render_inline_html(x)}</li>" for x in block["items"])
            body_parts.append(f"<ol>{lis}</ol>")
        elif btype == "table":
            ths = "".join(f"<th>{render_inline_html(h)}</th>" for h in block["headers"])
            row_html = []
            for row in block["rows"]:
                tds = "".join(
                    f"<td>{render_inline_html(row[i] if i < len(row) else '')}</td>"
                    for i in range(len(block["headers"]))
                )
                row_html.append(f"<tr>{tds}</tr>")
            table_cls = "wide-table" if len(block["headers"]) >= 6 else ""
            body_parts.append(
                f'<table class="{table_cls}"><thead><tr>{ths}</tr></thead><tbody>{"".join(row_html)}</tbody></table>'
            )
        elif btype == "hr":
            body_parts.append("<hr>")

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{html_lib.escape(title)}</title>
  <style>
    @page {{ size: {page_size}; margin: 0.6in; }}
    * {{ box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
    body {{
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Calibri, Arial, sans-serif;
      font-size: 10pt;
      line-height: 1.45;
      color: #1F2937;
      margin: 0;
    }}
    h1 {{
      font-size: 18pt;
      color: #0F766E;
      margin: 0 0 10px;
      line-height: 1.2;
      break-after: avoid;
    }}
    h2 {{
      font-size: 13pt;
      color: #0F766E;
      margin: 18px 0 7px;
      padding-bottom: 3px;
      border-bottom: 1.5px solid #CBD5E1;
      break-after: avoid;
    }}
    h3 {{
      font-size: 11pt;
      color: #111827;
      margin: 13px 0 5px;
      break-after: avoid;
    }}
    p {{ margin: 0 0 8px; }}
    ul, ol {{ margin: 0 0 9px; padding-left: 20px; }}
    li {{ margin-bottom: 4px; }}
    a {{ color: #0F766E; text-decoration: underline; }}
    code {{
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.88em;
      background: #F1F5F9;
      padding: 1px 4px;
      border-radius: 3px;
    }}
    .blank {{
      background: #FEF3C7;
      color: #78350F;
      border: 1px solid #D97706;
      border-radius: 3px;
      padding: 0 3px;
      font-weight: 700;
    }}
    .tip-box {{
      background: #F0FDFA;
      border: 1px solid #99F6E4;
      border-left: 5px solid #0F766E;
      border-radius: 6px;
      padding: 10px 12px;
      margin-bottom: 14px;
      font-size: 9.5pt;
      break-inside: avoid;
    }}
    .tip-box--sample {{
      background: #FFFBEB;
      border-color: #FDE68A;
      border-left-color: #B45309;
    }}
    blockquote {{
      margin: 10px 0;
      padding: 8px 12px;
      background: #F8FAFC;
      border-left: 4px solid #0F766E;
      border-radius: 0 5px 5px 0;
      break-inside: avoid;
    }}
    blockquote p:last-child {{ margin-bottom: 0; }}
    table {{
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0 14px;
      font-size: 9pt;
    }}
    table.wide-table {{
      font-size: 7.8pt;
      line-height: 1.3;
    }}
    thead {{ display: table-header-group; }}
    tr {{ break-inside: avoid; }}
    th {{
      background: #0F766E;
      color: #FFFFFF;
      font-weight: 700;
      text-align: left;
      padding: 6px 8px;
      border: 1px solid #0F766E;
      vertical-align: bottom;
    }}
    td {{
      padding: 6px 8px;
      border: 1px solid #CBD5E1;
      vertical-align: top;
    }}
    tbody tr:nth-child(even) td {{
      background: #F8FAFC;
    }}
    hr {{
      border: 0;
      border-top: 1px solid #CBD5E1;
      margin: 14px 0;
    }}
    .doc-footer {{
      margin-top: 18px;
      padding-top: 8px;
      border-top: 1px solid #CBD5E1;
      font-size: 8.5pt;
      color: #4B5563;
    }}
  </style>
</head>
<body>
{"".join(body_parts)}
<div class="doc-footer">Adapted from {KIT_TITLE} (CC BY 4.0). Customize for your district before adoption.</div>
</body>
</html>
"""


def render_pdf_with_edge(html_path: Path, pdf_path: Path) -> None:
    if not EDGE_BIN.exists():
        raise FileNotFoundError(f"Microsoft Edge binary not found at: {EDGE_BIN}")
    pdf_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        str(EDGE_BIN),
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--run-all-compositor-stages-before-draw",
        "--no-pdf-header-footer",
        "--print-to-pdf-no-header",
        f"--print-to-pdf={pdf_path}",
        f"file://{html_path}",
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


# ---------------------------------------------------------------------------
# Excel (.xlsx) builder (only if templates/*.csv exist)
# ---------------------------------------------------------------------------

def build_excel_from_csvs() -> list[Path]:
    templates_dir = ROOT / "templates"
    if not templates_dir.exists():
        return []
    csv_files = sorted(templates_dir.glob("*.csv"))
    if not csv_files:
        return []
    EXCEL_DIR.mkdir(parents=True, exist_ok=True)
    created: list[Path] = []
    header_fill = PatternFill(start_color=TEAL_HEX, end_color=TEAL_HEX, fill_type="solid")
    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    body_font = Font(name="Calibri", size=10.5, color="1F2937")

    for csv_path in csv_files:
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = csv_path.stem[:31]
        with csv_path.open("r", encoding="utf-8-sig", newline="") as fh:
            reader = csv.reader(fh)
            for r_idx, row in enumerate(reader, start=1):
                for c_idx, val in enumerate(row, start=1):
                    cell = ws.cell(row=r_idx, column=c_idx, value=replace_placeholders(val))
                    cell.alignment = Alignment(wrap_text=True, vertical="top")
                    if r_idx == 1:
                        cell.fill = header_fill
                        cell.font = header_font
                    else:
                        cell.font = body_font
        ws.freeze_panes = "A2"
        for col in ws.columns:
            max_len = max((len(str(c.value or "")) for c in col), default=10)
            ws.column_dimensions[col[0].column_letter].width = min(max(max_len + 4, 14), 48)
        out_xlsx = EXCEL_DIR / f"{csv_path.stem}.xlsx"
        wb.save(str(out_xlsx))
        created.append(out_xlsx)
    return created


# ---------------------------------------------------------------------------
# ZIP bundle builders
# ---------------------------------------------------------------------------

AI_BUNDLE_README = """DISTRICT TECHNOLOGY GUIDELINES KIT - AI PROMPT BUNDLE
=====================================================

WHAT IS IN THIS ZIP
- All 13 core district templates as ready-to-upload Markdown (.md) text files,
  with grade-band tables expanded and plain-language [Your ...] blanks ready to edit.

DATA PRIVACY CAUTIONS (READ FIRST)
1. Use only a district-approved education or enterprise AI account (not a personal consumer account).
2. NEVER upload or paste student personally identifiable information (PII), IEP or 504 records,
   staff personal data, incident reports, or confidential vendor contracts.
3. Confirm data-use and model-training settings with your district IT or privacy lead.
4. Humans review all output: check every draft against your state's requirements, verified sources,
   and district legal counsel before sharing or adopting.

HOW TO USE IN 5 MINUTES
1. Unzip this folder on your computer.
2. Upload 1 to 3 relevant files (for example, staff-guidelines.md or board-policy-template.md)
   to your district-approved AI assistant.
3. Copy and paste one of the starter prompts below and fill in your local details (no PII).

----------------------------------------------------------------------
PROMPT 1: CUSTOMIZE STAFF TECHNOLOGY GUIDELINES
----------------------------------------------------------------------
Using ONLY the uploaded staff-guidelines.md file, tailor a plain-language Staff Technology Guidelines draft for our school district.

Our local context (no student or staff names):
- State: [Your state]
- Grade-band setup: [e.g., K, 1-2, 3-5, 6-8, 9-12 or your local building groupings]
- Device setup: [e.g., shared carts K-5, school-day laptops 6-8, take-home 9-12]

Keep all [Your ...] blanks intact, preserve the IEP/504/EL/medical access exception, list any local choices our team must still confirm, and never invent laws, citations, or statistics.

----------------------------------------------------------------------
PROMPT 2: TAILOR A ONE-PAGE FAMILY GUIDE
----------------------------------------------------------------------
Using ONLY the uploaded family-guide file for our target grade band, adapt this into a warm, one-page handout families can read in 2 minutes.

Our local context (no PII):
- Target grade band: [e.g., Grades 3-5]
- Take-home device rule for this band: [e.g., devices stay at school overnight]

Keep the six one-pager headings intact, keep all [Your ...] blanks intact, use plain everyday language suitable for translation, and flag any items our district needs to confirm.

----------------------------------------------------------------------
PROMPT 3: CHECK OUR EXISTING DRAFT AGAINST THE KIT
----------------------------------------------------------------------
Using ONLY the uploaded kit templates, compare our anonymized local draft pasted below against the nine technology domains.

Return a short table showing: (1) Domain or Requirement, (2) Status (Covered, Partial, or Missing), and (3) One concrete fix we should review with our team and legal counsel. Do not invent laws or citations.

[Paste your anonymized local draft here with all personal names removed.]

----------------------------------------------------------------------
PROMPT 4: DRAFT A SHORT BOARD SUMMARY MEMO
----------------------------------------------------------------------
Using ONLY the uploaded board-memo-template.md and board-policy-template.md files, draft a concise two-page superintendent memo introducing our proposed Instructional Technology Policy to the school board.

Our local context (no PII):
- State: [Your state]
- Target board vote date: [Month and year]
- Stakeholder input planned: [e.g., parent survey, teacher workgroup, legal review]

Keep all [Your ...] blanks intact, include a short Legal Counsel Review checklist at the end, and flag anything our leadership team must verify directly.

----------------------------------------------------------------------
License: Written content CC BY 4.0. Full kit and no-AI Word templates are in the repository.
"""


def main() -> None:
    levels_data = json.loads((ROOT / "data" / "levels.json").read_text(encoding="utf-8"))
    crosswalk_data = json.loads((ROOT / "data" / "crosswalk.json").read_text(encoding="utf-8"))
    levels = levels_data["levels"]

    WORD_DIR.mkdir(parents=True, exist_ok=True)
    PDF_DIR.mkdir(parents=True, exist_ok=True)

    starter_docx_paths: list[Path] = []
    ai_bundle_md: list[tuple[str, str]] = []

    with tempfile.TemporaryDirectory(prefix="dtgk-pdf-") as tmp_dir_str:
        tmp_dir = Path(tmp_dir_str)

        # 1. Core editable templates (Word + PDF + expanded MD for AI bundle)
        for rel_path, slug, is_landscape in CORE_TEMPLATES:
            src_path = ROOT / rel_path
            raw_md = src_path.read_text(encoding="utf-8")
            prepared_md = prepare_markdown_for_document(raw_md, levels, crosswalk_data)
            blocks = parse_md_blocks(prepared_md)

            title = slug.replace("-", " ").title()
            for b in blocks:
                if b["type"] == "heading" and b["level"] == 1:
                    title = b["text"]
                    break

            docx_out = WORD_DIR / f"{slug}.docx"
            build_docx(blocks, docx_out, landscape=is_landscape, is_sample=False)
            starter_docx_paths.append(docx_out)

            tmp_html = tmp_dir / f"{slug}.html"
            tmp_html.write_text(
                build_print_html(blocks, title=title, landscape=is_landscape, is_sample=False),
                encoding="utf-8",
            )
            pdf_out = PDF_DIR / f"{slug}.pdf"
            render_pdf_with_edge(tmp_html, pdf_out)

            ai_bundle_md.append((f"{slug}.md", prepared_md))
            print(f"  built {slug}.docx and {slug}.pdf")

        # 2. Completed sample document (Word + PDF, kept separate from blank starter ZIP)
        for rel_path, slug, is_landscape in SAMPLE_DOCS:
            src_path = ROOT / rel_path
            if not src_path.exists():
                continue
            raw_md = src_path.read_text(encoding="utf-8")
            prepared_md = prepare_markdown_for_document(raw_md, levels, crosswalk_data)
            blocks = parse_md_blocks(prepared_md)

            title = "Completed Sample: Oak Ridge Public Schools Staff Technology Guidelines"
            docx_out = WORD_DIR / f"{slug}.docx"
            build_docx(blocks, docx_out, landscape=is_landscape, is_sample=True)

            tmp_html = tmp_dir / f"{slug}.html"
            tmp_html.write_text(
                build_print_html(blocks, title=title, landscape=is_landscape, is_sample=True),
                encoding="utf-8",
            )
            pdf_out = PDF_DIR / f"{slug}.pdf"
            render_pdf_with_edge(tmp_html, pdf_out)
            print(f"  built {slug}.docx and {slug}.pdf (sample)")

    # 3. Optional Excel workbooks from templates/*.csv
    excel_files = build_excel_from_csvs()

    # 4. Starter Word ZIP (ONLY the 13 main core .docx files, flat at ZIP root)
    starter_zip_path = DOWNLOADS_DIR / f"{REPO_SLUG}-starter-word-kit.zip"
    with zipfile.ZipFile(starter_zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for docx_file in starter_docx_paths:
            zf.write(docx_file, arcname=docx_file.name)

    # 5. AI Prompt Bundle ZIP (13 expanded core Markdown templates + README-AI-PROMPTS.txt)
    ai_zip_path = DOWNLOADS_DIR / f"{REPO_SLUG}-ai-prompt-bundle.zip"
    with zipfile.ZipFile(ai_zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("README-AI-PROMPTS.txt", sanitize_dashes(AI_BUNDLE_README))
        for fname, content in ai_bundle_md:
            zf.writestr(fname, content)

    print(
        f"Done: {len(starter_docx_paths)} core .docx/.pdf pairs, "
        f"{len(excel_files)} Excel workbook(s), "
        f"{starter_zip_path.name}, and {ai_zip_path.name}."
    )



def check_drive_copy_mapping() -> None:
    """Warn when a downloadable template has no Google Drive copy mapped.

    The Google Docs and Google Sheets copy links come from
    data/google-drive-copies.json. Completed sample documents are not hosted in Drive.
    """
    import json

    mapping_path = ROOT / "data" / "google-drive-copies.json"
    if not mapping_path.exists():
        print("WARNING: data/google-drive-copies.json is missing; no Google Drive copy links can be built.")
        return
    mapping = json.loads(mapping_path.read_text(encoding="utf-8"))
    docs = set((mapping.get("docs") or {}).keys())
    sheets = set((mapping.get("sheets") or {}).keys())
    word_dir = DOWNLOADS_DIR / "word"
    excel_dir = DOWNLOADS_DIR / "excel"
    word = {p.stem for p in word_dir.glob("*.docx") if not p.stem.startswith("sample-")} if word_dir.exists() else set()
    excel = {p.stem for p in excel_dir.glob("*.xlsx")} if excel_dir.exists() else set()
    problems = []
    for slug in sorted(word - docs):
        problems.append(f"Word template '{slug}' has no Google Doc ID in data/google-drive-copies.json")
    for slug in sorted(excel - sheets):
        problems.append(f"Excel tracker '{slug}' has no Google Sheet ID in data/google-drive-copies.json")
    for slug in sorted(docs - word):
        problems.append(f"Google Doc mapping '{slug}' has no matching downloads/word/{slug}.docx")
    for slug in sorted(sheets - excel):
        problems.append(f"Google Sheet mapping '{slug}' has no matching downloads/excel/{slug}.xlsx")
    for kind in ("docs", "sheets"):
        for slug, entry in (mapping.get(kind) or {}).items():
            if not (entry or {}).get("id"):
                problems.append(f"Mapping '{slug}' has an empty Drive ID")
    if problems:
        for p in problems:
            print(f"WARNING: {p}")
        print("WARNING: Update the Drive copies and data/google-drive-copies.json (see AGENTS.md).")
    else:
        print(f"Google Drive copy mapping OK: {len(docs)} Docs and {len(sheets)} Sheets mapped.")

if __name__ == "__main__":
    main()
    check_drive_copy_mapping()
