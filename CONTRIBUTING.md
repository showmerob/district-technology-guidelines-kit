# Contributing

Contributions from K-12 educators, administrators, instructional technology directors, school librarians, counselors, parents, students, and policy practitioners are welcome.

## How to Suggest Changes

- **Small fixes:** Open a pull request for typos, broken links, unclear phrasing, or formatting fixes.
- **Substantive updates:** Open an issue first to describe the gap or proposed change, such as a new state spotlight example, an accessibility improvement, or a crosswalk update.
- **District adaptations:** If you adapted the kit for your own district, keep district-specific details in your own fork. Share back only improvements that work for any K-12 district.

## What Good Contributions Look Like

- Grounded in real K-12 school practice (classroom routines, device logistics, family communication, board adoption, student wellness).
- Every factual claim, statutory requirement, or research citation is backed by a verified public source listed in [docs/sources.md](docs/sources.md). Recommendations that are not mandated by law or a cited framework are labeled **Kit default (set locally)**.
- Easy to print, skim, and adapt without special software.
- Consistent across related files. When updating grade-band content, edit `data/levels.json` and `data/crosswalk.json` first and re-run `node tools/build-site.mjs` so all generated tables, quick-reference pages, and printables stay in sync.

## Style Rules

Follow these rules in every file:

1. **Plain, warm, practitioner voice.** Write like a clear, helpful colleague. Use short paragraphs and everyday words.
2. **Keep everything district-neutral.** Never include the name of a specific school district, real school, real employee, or vendor endorsement. Use standard placeholders like `{{DISTRICT_NAME}}` and `{{EFFECTIVE_DATE}}`. State-level regulatory spotlights (such as Kansas) should be clearly marked as replaceable by other states.
3. **Summarize third-party frameworks rather than copying text.** Never copy proprietary or non-commercial framework text verbatim (including CoSN member or CC BY-NC-SA materials). Paraphrase and link to the official source.
4. **No em dashes or en dashes.** Do not use em dash or en dash characters anywhere. Use commas, colons, parentheses, or "to" for ranges (for example, "K to 2" or "ages 3 to 5"). Standard hyphens are fine in compound terms (such as "K-12", "bell-to-bell", or "one-page").
5. **Accessible by default.** Provide meaningful `alt` text on images, text descriptions beneath every Mermaid diagram, and clear column headers in tables.
6. **Keep printable cards to one page.** If you edit a printable card layout or level copy, confirm the PDF and PNG still fit cleanly on one US Letter page.

## Google Docs and Google Sheets Copies

Template pages include a "Make a Google Docs copy" button. Each button opens the matching native Google Doc in the shared Google Drive folder [K-12 Toolkits Editable Templates](https://drive.google.com/drive/folders/1jZ1i-xzju28hl9Fc5HghKKdTjDM1gt_P), where a visitor can save a personal copy.

The mapping from each template to its Drive file ID lives in `data/google-drive-copies.json`, and `tools/build-site.mjs` reads it when it builds the pages.

Keep the Drive copies in sync: whenever a template changes, update the matching Google Doc or Google Sheet in that folder (for example, upload the rebuilt Word or Excel file and replace the contents, keeping the same file so its ID and link stay the same). If a Drive file is replaced with a new ID, update `data/google-drive-copies.json` and rebuild the site with `node tools/build-site.mjs`.

Coding agents should follow the same rule in AGENTS.md. `tools/build_downloads.py` warns when a downloadable template has no Drive ID mapped.

If a change alters the steps, buttons, page layout, or wording shown in the walkthrough video, flag that the walkthrough video needs a refresh. The refreshed video must be approved before it replaces the published one.

## License Agreement

By submitting a contribution to this repository, you agree that your written content is licensed under CC BY 4.0 (see [LICENSE-CONTENT.md](LICENSE-CONTENT.md)) and any code, templates, or HTML are licensed under the MIT License (see [LICENSE](LICENSE)).
